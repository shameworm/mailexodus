import { createEmptyManifest, portableSchema, schemaVersion } from "./schema.js";
import {
  canonicalGroups,
  getCoverageMatrix,
  getDestinationCoverage,
  getDestinationGroups,
  getDestinationNeedsReview,
  getProviderCoverage,
  providerCoverage,
} from "./provider-coverage.js";
import { buildRouteReference } from "./route-reference.js";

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
      read: provider.slug !== "other",
      write: provider.slug !== "other",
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
    destinationGroups: getDestinationGroups(provider),
    read: provider.slug !== "other",
    write: provider.slug !== "other",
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
    destinationCoverage: getDestinationCoverage(provider),
  };
}

export function getCoverageOverview() {
  return providerCoverage.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    mode: provider.mode,
    coverage: getCoverageMatrix(provider),
    destinationCoverage: getDestinationCoverage(provider),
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

  const source = getProviderInfo(from);
  const destination = getProviderCoverage(to);

  if (!destination || !adapters[to]?.write) {
    throw new Error(`The ${to} adapter cannot be used as a concrete destination. Run mailexodus adapters for slugs.`);
  }

  const destinationGroups = getDestinationGroups(destination);
  const destinationNeedsReview = getDestinationNeedsReview(destination);
  const routeReference = buildRouteReference(source, destination);
  const destinationCannotImport = canonicalGroups
    .filter((group) => source.supportedGroups.includes(group) && !destinationGroups.includes(group))
    .map((group) => `${destination.name} cannot import ${group} through its exposed API.`);

  return {
    from,
    to,
    source,
    destination: {
      ...destination,
      canImport: destinationGroups,
      needsReview: destinationNeedsReview,
      cannotImport: source.supportedGroups.filter((group) => !destinationGroups.includes(group)),
    },
    stages: [
      "authenticate source",
      `read supported source groups: ${source.supportedGroups.join(", ")}`,
      `confirm destination import groups: ${destinationGroups.join(", ")}`,
      "normalize into the mailexodus portable schema",
      "render destination objects and review notes",
      "write only after dry-run report is approved",
    ],
    routeReference,
    manualReview: [...source.coverage.cannotMigrate, ...destinationCannotImport],
    writes:
      "mailexodus returns an agent playbook and dry-run report only. The agent performs destination writes after approval.",
  };
}

export function dryRunMigration(input: RouteInput) {
  const plan = planMigration(input);
  const manifest = createEmptyManifest({ from: plan.from, to: plan.to });
  const destinationGroups = new Set(plan.destination.canImport);
  const destinationReview = new Set(plan.destination.needsReview);
  const routeReview = new Set(
    plan.routeReference.objectReferences
      .filter((object) => object.support !== "migrate")
      .map((object) => object.group),
  );

  manifest.report.moved = plan.source.coverage.canMigrate
    .filter((group) => destinationGroups.has(group) && !destinationReview.has(group) && !routeReview.has(group))
    .map((group) => `${group}: planned`);
  manifest.report.partial = Array.from(new Set([
    ...plan.source.coverage.needsReview.filter((group) => destinationGroups.has(group)),
    ...plan.source.coverage.canMigrate.filter(
      (group) => destinationGroups.has(group) && (destinationReview.has(group) || routeReview.has(group)),
    ),
  ]));
  manifest.report.skipped = [
    ...plan.source.coverage.cannotMigrate,
    ...plan.source.coverage.canMigrate
      .filter((group) => !destinationGroups.has(group))
      .map((group) => `${plan.destination.name} cannot import ${group} through its exposed API.`),
  ];
  manifest.report.manualReview = plan.manualReview;

  return {
    ok: true,
    mode: "dry-run",
    plan,
    routeReference: plan.routeReference,
    manifest,
  };
}

export { buildPlaybook } from "./playbook.js";
export { buildRouteReference, getRouteReference } from "./route-reference.js";
export { createEmptyManifest, portableSchema, schemaVersion };

function assertSupported(slug: string | undefined, role: string): PlatformSlug {
  const provider = slug ? getProviderCoverage(slug) : undefined;

  if (!provider) {
    throw new Error(`Unsupported ${role} platform: ${slug || "(missing)"}. Run mailexodus adapters.`);
  }

  return provider.slug;
}

export { getCoverageMatrix, getProviderCoverage, providerCoverage };
