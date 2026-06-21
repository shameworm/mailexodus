import { getCoverageMatrix, getProviderCoverage, providerCoverage } from "@/lib/provider-coverage";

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
    read: provider.slug !== "sequenzy",
    write: provider.slug !== "other",
  }));
}

export function providerInfo(slug: string) {
  const provider = requireProvider(slug, "source");
  return { ...provider, coverage: getCoverageMatrix(provider) };
}

export function coverageOverview() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    coverage: getCoverageMatrix(provider),
  }));
}

export function planMigration(input: Route) {
  const from = requireProvider(input.from, "source");
  const to = requireProvider(input.to, "destination");
  if (from.slug === to.slug) {
    throw new Error("Source and destination must be different platforms.");
  }
  const coverage = getCoverageMatrix(from);
  return {
    from: from.slug,
    to: to.slug,
    source: { ...from, coverage },
    stages: [
      "authenticate source",
      `read supported source groups: ${from.supportedGroups.join(", ")}`,
      "normalize into the mailexodus portable schema",
      "render destination objects and review notes",
      "write only after the dry-run report is approved",
    ],
    manualReview: coverage.cannotMigrate,
  };
}

export function dryRunMigration(input: Route) {
  const plan = planMigration(input);
  const coverage = plan.source.coverage;
  return {
    ok: true,
    mode: "dry-run",
    schemaVersion: SCHEMA_VERSION,
    from: plan.from,
    to: plan.to,
    report: {
      moved: coverage.canMigrate,
      partial: coverage.needsReview,
      skipped: coverage.cannotMigrate,
      manualReview: plan.manualReview,
    },
  };
}
