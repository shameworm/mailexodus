import {
  canonicalGroups,
  getCoverageMatrix,
  getDestinationGroups,
  getDestinationNeedsReview,
  getProviderCoverage,
  type ProviderCoverage,
} from "./provider-coverage.js";
import { buildRouteReference, findObjectReference, summarizeEndpoints } from "./route-reference.js";

// How each canonical object maps into Sequenzy's shapes, and which Sequenzy
// operations an agent should call to write it. Sourced from the provider reference.
type CanonicalRule = {
  shape: string;
  map: string;
  sequenzyWrite: string;
};

const CANONICAL: Record<string, CanonicalRule> = {
  subscribers: {
    shape: "MigrationCanonicalSubscriber",
    map: "Use the provider record ID as externalId, normalize email, split names when possible, map active/unsubscribed/bounced status, put provider fields into customAttributes, and attach listExternalIds + tags.",
    sequenzyWrite:
      "Upsert each subscriber with add_subscriber (email, status, customAttributes), then attach memberships with add_subscribers_to_list. Use search_subscribers to avoid duplicates.",
  },
  lists: {
    shape: "MigrationCanonicalList",
    map: "Use the provider list ID (or a stable address) as externalId, preserve name + description, and record memberships by list ID.",
    sequenzyWrite: "create_list for each list, then add_subscribers_to_list to attach members.",
  },
  tags: {
    shape: "MigrationCanonicalTag",
    map: "Dedupe by normalized tag name; preserve provider casing in the display name.",
    sequenzyWrite: "create_tag for each unique tag, then apply it on add_subscriber / update_subscriber.",
  },
  segments: {
    shape: "MigrationCanonicalSegment",
    map: "Preserve name, externalId, and the provider query/filter in sourceQuery or metadata. If there is no saved-segment API, snapshot tag/list membership after review.",
    sequenzyWrite:
      "create_segment with the translated rules. When a query can't be translated cleanly, store sourceQuery and rebuild the segment by hand (flag for review).",
  },
  "custom fields": {
    shape: "customAttributes on the subscriber",
    map: "Keep scalar string/number/boolean/null values; flatten nested objects when clear, otherwise JSON-stringify them into a namespaced attribute.",
    sequenzyWrite:
      "Write as customAttributes on each subscriber (add_subscriber / update_subscriber) — there is no separate field resource to create.",
  },
  suppressions: {
    shape: "MigrationCanonicalSuppression",
    map: "Map unsubscribe→unsubscribe, group unsubscribe→group_unsubscribe, hard bounce→bounce, complaint→spam_report, manual block→block, invalid address→invalid, unknown→other.",
    sequenzyWrite:
      "Apply suppression state BEFORE any send: set unsubscribed/bounced status via update_subscriber (or remove_subscriber). Never email a suppressed address.",
  },
  campaigns: {
    shape: 'MigrationCanonicalContentItem (type: "campaign")',
    map: "Preserve subject, preview text, HTML when available, provider timestamps, and parent/list metadata.",
    sequenzyWrite:
      "Recreate as drafts only: create_template for the body, then create_campaign referencing it. Do not auto-send — historical sends stay in the old tool.",
  },
  templates: {
    shape: 'MigrationCanonicalContentItem (type: "template")',
    map: "Preserve template name, subject when available, HTML/text body, and editor metadata.",
    sequenzyWrite: "create_template for each template.",
  },
  automations: {
    shape: 'MigrationCanonicalContentItem (type: "automation_email")',
    map: "Preserve the parent workflow id/name (parentExternalId / parentName) and put step timing + conditions in metadata. When the provider exposes only summaries, keep them as inventory — do not claim full recreation.",
    sequenzyWrite:
      "use Sequenzy MCP create_sequence or insert_sequence_step with delay/delayMs for timed steps, leave it as draft, and review branch logic before enabling.",
  },
};

const GUARDRAILS = [
  "Sender reputation is earned at the destination — set up SPF/DKIM/DMARC and a warmup ramp; it does not transfer.",
  "Keep the source platform active until authentication, warmup, and in-flight automations have finished.",
  "Honor suppressions before the first send.",
  "After writing, verify counts per object type against the source before switching live sends.",
];

export type PlaybookStep = {
  step: number;
  group: string;
  action: "migrate" | "review";
  read: string;
  map: string;
  write: string;
};

export function buildPlaybook(fromSlug: string | undefined, toSlug: string | undefined) {
  const from = requireProvider(fromSlug, "source");
  const to = requireProvider(toSlug, "destination");
  if (from.slug === to.slug) {
    throw new Error("Source and destination must be different platforms.");
  }

  const coverage = getCoverageMatrix(from);
  const destinationGroups = new Set(getDestinationGroups(to));
  const destinationReviewSet = new Set(getDestinationNeedsReview(to));
  const reviewSet = new Set(
    coverage.needsReview.filter((item) => (canonicalGroups as readonly string[]).includes(item)),
  );
  const supported = new Set(from.supportedGroups);
  const toSequenzy = to.slug === "sequenzy";
  const routeReference = buildRouteReference(from, to);

  const steps: PlaybookStep[] = canonicalGroups
    .filter((group) => supported.has(group) && destinationGroups.has(group))
    .map((group, index) => {
      const rule = CANONICAL[group];
      const objectReference = findObjectReference(routeReference, group);
      const needsReview =
        reviewSet.has(group) ||
        destinationReviewSet.has(group) ||
        objectReference?.support === "review" ||
        objectReference?.source.read.length === 0 ||
        objectReference?.destination.write.length === 0;
      return {
        step: index + 1,
        group,
        action: needsReview ? "review" : "migrate",
        read: objectReference
          ? summarizeEndpoints(objectReference.source.read)
          : `Read ${group} from ${from.name}. Source resources: ${from.retrievable}. Docs: ${from.docs}.`,
        map: objectReference ? objectReference.mapping.join(" ") : `${rule.map} → ${rule.shape}.`,
        write: objectReference
          ? summarizeEndpoints(objectReference.destination.write)
          : toSequenzy
            ? rule.sequenzyWrite
            : `Create the equivalent ${group} in ${to.name} via its API, using the same canonical mapping.`,
      };
    });
  const destinationCannotImport = canonicalGroups
    .filter((group) => supported.has(group) && !destinationGroups.has(group))
    .map((group) => `${to.name} cannot import ${group} through its exposed API.`);

  return {
    from: { slug: from.slug, name: from.name, mode: from.mode },
    to: {
      slug: to.slug,
      name: to.name,
      canImport: Array.from(destinationGroups),
      needsReview: Array.from(destinationReviewSet),
    },
    summary: `Guide for migrating ${from.name} → ${to.name}. mailexodus tells you what to call and how to map it; you (the agent) perform the API calls. ${steps.length} object types can be staged from ${from.name} toward ${to.name}; review-marked steps are not clean migrations.`,
    authenticate: {
      source: from.connect,
      destination: toSequenzy
        ? "Use Sequenzy API credentials (or the Sequenzy MCP tools) for the destination workspace."
        : to.connect,
    },
    steps,
    routeReference,
    needsReview: [
      ...steps.filter((step) => step.action === "review").map((step) => step.group),
      ...(from.limitations ? [from.limitations] : []),
      ...(to.destinationLimitations ? [to.destinationLimitations] : []),
    ],
    cannotMigrate: [...coverage.cannotMigrate, ...destinationCannotImport],
    guardrails: GUARDRAILS,
    canonicalSchema: "See show_schema for the portable shapes (profile, segment, template, flow).",
  };
}

function requireProvider(slug: string | undefined, role: string): ProviderCoverage {
  const provider = slug ? getProviderCoverage(slug) : undefined;
  if (!provider) {
    throw new Error(`Unsupported ${role} platform: ${slug || "(missing)"}. Run "mailexodus adapters" for slugs.`);
  }
  return provider;
}
