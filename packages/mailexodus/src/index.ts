import { createEmptyManifest, portableSchema, schemaVersion } from "./schema.js";
import { getCoverageMatrix, getProviderCoverage, providerCoverage } from "./provider-coverage.js";

export type Adapter = {
  read: boolean;
  write: boolean;
  notes: string[];
};

export type RouteInput = {
  from?: string;
  to?: string;
};

export const platforms = providerCoverage.map((provider) => provider.slug);

export type PlatformSlug = string;

export const adapters: Record<string, Adapter> = Object.fromEntries(
  providerCoverage.map((provider) => [
    provider.slug,
    {
      read: provider.slug !== "sequenzy",
      write: provider.slug === "sequenzy",
      notes: [provider.mode, ...provider.supportedGroups],
    },
  ]),
);

export function listAdapters() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    supportedGroups: provider.supportedGroups,
    read: provider.slug !== "sequenzy",
    write: provider.slug === "sequenzy",
  }));
}

export function getProviderInfo(slug: string) {
  const provider = getProviderCoverage(slug);

  if (!provider) {
    throw new Error(`Unsupported provider: ${slug}. Run mailexodus adapters.`);
  }

  return {
    ...provider,
    coverage: getCoverageMatrix(provider),
  };
}

export function getCoverageOverview() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    coverage: getCoverageMatrix(provider),
  }));
}

export function planMigration(input: RouteInput) {
  const from = assertSupported(input.from, "source");
  const to = assertSupported(input.to, "destination");

  if (from === to) {
    throw new Error("Source and destination must be different platforms.");
  }

  if (!adapters[from]?.read) {
    throw new Error(`The ${from} adapter cannot read yet.`);
  }

  if (!adapters[to]?.write) {
    throw new Error(`The ${to} adapter cannot write yet. Current preview write target is sequenzy; use info for source coverage.`);
  }

  const source = getProviderInfo(from);

  return {
    from,
    to,
    source,
    stages: [
      "authenticate source",
      `read supported source groups: ${source.supportedGroups.join(", ")}`,
      "normalize into the mailexodus portable schema",
      "render destination objects and review notes",
      "write only after dry-run report is approved",
    ],
    manualReview: source.coverage.cannotMigrate,
    sequenzy:
      to === "sequenzy"
        ? "Current preview output includes campaigns, sequences, segments, and review notes for the first write adapter."
        : "Other destination adapters can use the same portable schema once write support is implemented.",
  };
}

export function dryRunMigration(input: RouteInput) {
  const plan = planMigration(input);
  const manifest = createEmptyManifest({ from: plan.from, to: plan.to });

  manifest.report.moved = [
    ...plan.source.coverage.canMigrate.map((group) => `${group}: planned`),
  ];
  manifest.report.partial = plan.source.coverage.needsReview;
  manifest.report.skipped = plan.source.coverage.cannotMigrate;
  manifest.report.manualReview = plan.manualReview;

  return {
    ok: true,
    mode: "dry-run",
    plan,
    manifest,
  };
}

export { buildPlaybook } from "./playbook.js";
export { createEmptyManifest, portableSchema, schemaVersion };

function assertSupported(slug: string | undefined, role: string): PlatformSlug {
  const provider = slug ? getProviderCoverage(slug) : undefined;

  if (!provider) {
    throw new Error(`Unsupported ${role} platform: ${slug || "(missing)"}. Run mailexodus adapters.`);
  }

  return provider.slug;
}

export { getCoverageMatrix, getProviderCoverage, providerCoverage };
