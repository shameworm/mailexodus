import {
  canonicalGroups,
  getCoverageMatrix,
  getDestinationCoverage,
  getDestinationGroups,
  getDestinationNeedsReview,
  getProviderCoverage,
  providerCoverage,
} from "@/lib/provider-coverage";
import {
  buildRouteReference as makeRouteReference,
  findObjectReference,
  summarizeEndpoints,
} from "../../packages/mailexodus/src/route-reference";

export const SCHEMA_VERSION = "0.1.0";

export const portableSchema = {
  version: SCHEMA_VERSION,
  objects: {
    profile: ["email", "phone", "consent", "customFields", "tags", "timestamps"],
    segment: ["name", "rules", "sourceExpression", "destinationExpression"],
    template: ["name", "subject", "preheader", "html", "text", "assets"],
    flow: ["name", "trigger", "steps", "status", "notes"],
  },
  flowSteps: ["wait", "send", "split", "tag", "webhook", "exit"],
} as const;

type Route = { from?: string; to?: string };

function requireProvider(slug: string | undefined, role: string) {
  const provider = slug ? getProviderCoverage(slug) : undefined;
  if (!provider) {
    throw new Error(`Unsupported ${role} platform: ${slug || "(missing)"}. Call list_adapters for slugs.`);
  }
  return provider;
}

export function listAdapters() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    supportedGroups: provider.supportedGroups,
    destinationGroups: getDestinationGroups(provider),
    read: provider.slug !== "other",
    write: provider.slug !== "other",
  }));
}

export function providerInfo(slug: string) {
  const provider = requireProvider(slug, "source");
  return {
    ...provider,
    coverage: getCoverageMatrix(provider),
    destinationCoverage: getDestinationCoverage(provider),
  };
}

export function coverageOverview() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    coverage: getCoverageMatrix(provider),
    destinationCoverage: getDestinationCoverage(provider),
  }));
}

export function planMigration(input: Route) {
  const from = requireProvider(input.from, "source");
  const to = requireProvider(input.to, "destination");
  if (from.slug === to.slug) {
    throw new Error("Source and destination must be different platforms.");
  }
  const coverage = getCoverageMatrix(from);
  const destinationGroups = getDestinationGroups(to);
  const routeReference = makeRouteReference(from, to);
  const destinationCannotImport = canonicalGroups
    .filter((group) => from.supportedGroups.includes(group) && !destinationGroups.includes(group))
    .map((group) => `${to.name} cannot import ${group} through its exposed API.`);
  return {
    from: from.slug,
    to: to.slug,
    source: { ...from, coverage },
    destination: {
      ...to,
      canImport: destinationGroups,
      needsReview: getDestinationNeedsReview(to),
      cannotImport: canonicalGroups.filter((group) => !destinationGroups.includes(group)),
    },
    stages: [
      "authenticate source",
      `read supported source groups: ${from.supportedGroups.join(", ")}`,
      `confirm destination import groups: ${destinationGroups.join(", ")}`,
      "normalize into the mailexodus portable schema",
      "render destination objects and review notes",
      "write only after the dry-run report is approved",
    ],
    routeReference,
    manualReview: [...coverage.cannotMigrate, ...destinationCannotImport],
  };
}

export function dryRunMigration(input: Route) {
  const plan = planMigration(input);
  const coverage = plan.source.coverage;
  const destinationGroups = new Set(plan.destination.canImport);
  const destinationReview = new Set(plan.destination.needsReview);
  const routeReview = new Set(
    plan.routeReference.objectReferences
      .filter((object) => object.support !== "migrate")
      .map((object) => object.group),
  );
  const moved = coverage.canMigrate.filter(
    (group) => destinationGroups.has(group) && !destinationReview.has(group) && !routeReview.has(group),
  );
  const partial = Array.from(new Set([
    ...coverage.needsReview.filter((group) => destinationGroups.has(group)),
    ...coverage.canMigrate.filter(
      (group) => destinationGroups.has(group) && (destinationReview.has(group) || routeReview.has(group)),
    ),
  ]));
  const skipped = [
    ...coverage.cannotMigrate,
    ...coverage.canMigrate
      .filter((group) => !destinationGroups.has(group))
      .map((group) => `${plan.destination.name} cannot import ${group} through its exposed API.`),
  ];
  return {
    ok: true,
    mode: "dry-run",
    schemaVersion: SCHEMA_VERSION,
    from: plan.from,
    to: plan.to,
    routeReference: plan.routeReference,
    report: {
      moved,
      partial,
      skipped,
      manualReview: plan.manualReview,
    },
  };
}

// How each canonical object maps into Sequenzy + which destination calls to make.
const CANONICAL: Record<string, { shape: string; map: string; sequenzyWrite: string }> = {
  subscribers: {
    shape: "MigrationCanonicalSubscriber",
    map: "Provider record ID → externalId, normalize email, split names, map active/unsubscribed/bounced status, provider fields → customAttributes, attach listExternalIds + tags.",
    sequenzyWrite:
      "Upsert with add_subscriber (email, status, customAttributes), then add_subscribers_to_list for memberships. Use search_subscribers to dedupe.",
  },
  lists: {
    shape: "MigrationCanonicalList",
    map: "Provider list ID (or stable address) → externalId, preserve name + description, record memberships by list ID.",
    sequenzyWrite: "create_list per list, then add_subscribers_to_list to attach members.",
  },
  tags: {
    shape: "MigrationCanonicalTag",
    map: "Dedupe by normalized tag name; preserve casing in the display name.",
    sequenzyWrite: "create_tag per unique tag, then apply on add_subscriber / update_subscriber.",
  },
  segments: {
    shape: "MigrationCanonicalSegment",
    map: "Preserve name, externalId, and the provider query/filter in sourceQuery or metadata.",
    sequenzyWrite:
      "create_segment with translated rules; if a query can't be translated, store sourceQuery and rebuild by hand (flag for review).",
  },
  "custom fields": {
    shape: "customAttributes on the subscriber",
    map: "Keep scalar string/number/boolean/null; flatten nested when clear, else JSON-stringify into a namespaced attribute.",
    sequenzyWrite: "Write as customAttributes on each subscriber — there is no separate field resource.",
  },
  suppressions: {
    shape: "MigrationCanonicalSuppression",
    map: "unsubscribe→unsubscribe, group unsubscribe→group_unsubscribe, hard bounce→bounce, complaint→spam_report, block→block, invalid→invalid, unknown→other.",
    sequenzyWrite:
      "Apply BEFORE any send: set unsubscribed/bounced status via update_subscriber (or remove_subscriber). Never email a suppressed address.",
  },
  campaigns: {
    shape: 'MigrationCanonicalContentItem (type: "campaign")',
    map: "Preserve subject, preview text, HTML when available, timestamps, parent/list metadata.",
    sequenzyWrite: "Recreate as drafts: create_template for the body, then create_campaign. Do not auto-send.",
  },
  templates: {
    shape: 'MigrationCanonicalContentItem (type: "template")',
    map: "Preserve name, subject, HTML/text body, editor metadata.",
    sequenzyWrite: "create_template per template.",
  },
  automations: {
    shape: 'MigrationCanonicalContentItem (type: "automation_email")',
    map: "Preserve parent workflow id/name; step timing + conditions → metadata. Inventory-only when the provider exposes summaries.",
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

export function buildPlaybook(input: Route) {
  const from = requireProvider(input.from, "source");
  const to = requireProvider(input.to, "destination");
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
  const routeReference = makeRouteReference(from, to);

  const steps = canonicalGroups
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
    canonicalSchema: "Call show_schema for the portable shapes (profile, segment, template, flow).",
  };
}

export function buildRouteReference(input: Route) {
  const from = requireProvider(input.from, "source");
  const to = requireProvider(input.to, "destination");
  if (from.slug === to.slug) {
    throw new Error("Source and destination must be different platforms.");
  }
  return makeRouteReference(from, to);
}
