import { createEmptyManifest, portableSchema, schemaVersion } from "./schema.js";

export type Adapter = {
  read: boolean;
  write: boolean;
  notes: string[];
};

export type RouteInput = {
  from?: string;
  to?: string;
};

export const platforms = [
  "klaviyo",
  "customerio",
  "mailchimp",
  "activecampaign",
  "brevo",
  "mailerlite",
  "sendgrid",
  "hubspot",
  "loops",
  "sequenzy",
] as const;

export type PlatformSlug = (typeof platforms)[number];

export const adapters: Record<PlatformSlug, Adapter> = {
  klaviyo: { read: true, write: false, notes: ["metric-triggered flows", "profile properties"] },
  customerio: { read: true, write: true, notes: ["event-triggered journeys", "liquid templates"] },
  mailchimp: { read: true, write: true, notes: ["audiences", "merge fields", "journeys"] },
  activecampaign: { read: true, write: false, notes: ["tags", "automation goals"] },
  brevo: { read: true, write: true, notes: ["lists", "transactional templates"] },
  mailerlite: { read: true, write: true, notes: ["groups", "simple automations"] },
  sendgrid: { read: true, write: true, notes: ["dynamic templates", "suppression groups"] },
  hubspot: { read: true, write: false, notes: ["CRM properties", "active lists"] },
  loops: { read: true, write: true, notes: ["event triggers", "contact properties"] },
  sequenzy: { read: true, write: true, notes: ["campaigns", "sequences", "agent-readable reports"] },
};

export function listAdapters() {
  return Object.entries(adapters).map(([slug, adapter]) => ({ slug, ...adapter }));
}

export function planMigration(input: RouteInput) {
  const from = assertSupported(input.from, "source");
  const to = assertSupported(input.to, "destination");

  if (from === to) {
    throw new Error("Source and destination must be different platforms.");
  }

  if (!adapters[from].read) {
    throw new Error(`The ${from} adapter cannot read yet.`);
  }

  if (!adapters[to].write) {
    throw new Error(`The ${to} adapter cannot write yet. Use --to sequenzy or another write adapter.`);
  }

  return {
    from,
    to,
    stages: [
      "authenticate source",
      "read profiles, consent, fields, segments, templates, and flows",
      "normalize into the mailexodus portable schema",
      "render destination objects",
      "write only after dry-run report is approved",
    ],
    manualReview: [
      "sender reputation and domain authentication",
      "historical analytics",
      "contacts already inside active automations",
      "provider-specific template blocks",
    ],
    sequenzy:
      to === "sequenzy"
        ? "Sequenzy output includes campaigns, sequences, segments, and agent-readable review notes."
        : "Sequenzy can also be used as a destination when you want agent-readable email operations.",
  };
}

export function dryRunMigration(input: RouteInput) {
  const plan = planMigration(input);
  const manifest = createEmptyManifest({ from: plan.from, to: plan.to });

  manifest.report.moved = [
    "profiles: planned",
    "custom fields: planned",
    "segments: planned",
    "templates: planned",
    "flows: planned where source APIs expose full definitions",
  ];
  manifest.report.partial = ["provider-native design blocks", "A/B test variants"];
  manifest.report.skipped = ["sender reputation", "historical analytics", "mid-flight automation state"];
  manifest.report.manualReview = plan.manualReview;

  return {
    ok: true,
    mode: "dry-run",
    plan,
    manifest,
  };
}

export { createEmptyManifest, portableSchema, schemaVersion };

function assertSupported(slug: string | undefined, role: string): PlatformSlug {
  if (!slug || !isPlatformSlug(slug)) {
    throw new Error(`Unsupported ${role} platform: ${slug || "(missing)"}. Run mailexodus adapters.`);
  }

  return slug;
}

function isPlatformSlug(slug: string): slug is PlatformSlug {
  return platforms.includes(slug as PlatformSlug);
}
