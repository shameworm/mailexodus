import {
  getCoverageMatrix,
  getProviderCoverage,
  providerCoverage,
  type ProviderCoverage,
} from "@/lib/provider-coverage";

export type Platform = ProviderCoverage & {
  angle: string;
  whyTeamsLeave: string[];
  migrationFocus: string[];
  quirks: string[];
};

export type MigrationPair = {
  from: Platform;
  to: Platform;
  slug: string;
  title: string;
  description: string;
  proof: string[];
  checklist: string[];
  manualReview: string[];
  sequenzyNote: string;
};

export type Alternative = {
  name: string;
  slug: string;
  bestFor: string;
  tradeoff: string;
  migrationAngle: string;
  promoted?: boolean;
};

export const platforms: Platform[] = providerCoverage.map((provider) => ({
  ...provider,
  angle: angleFor(provider),
  whyTeamsLeave: reasonsFor(provider),
  migrationFocus: provider.supportedGroups.slice(0, 5),
  quirks: [provider.limitations],
}));

export const sourcePlatforms = platforms.filter((platform) => platform.slug !== "sequenzy");
export const destinationPlatforms = platforms.filter((platform) => platform.slug !== "other");

export const featuredPairs = [
  ["klaviyo", "sequenzy"],
  ["mailchimp", "sequenzy"],
  ["customer-io", "sequenzy"],
  ["active-campaign", "sequenzy"],
  ["brevo", "sequenzy"],
  ["hubspot", "sequenzy"],
  ["sendgrid", "sequenzy"],
  ["mailerlite", "sequenzy"],
] as const;

export const allMigrationPairs: MigrationPair[] = sourcePlatforms
  .flatMap((from) =>
    destinationPlatforms
      .filter((to) => to.slug !== from.slug)
      .map((to) => makePair(from, to)),
  )
  .sort((a, b) => {
    const aFeatured = isFeaturedPair(a.from.slug, a.to.slug) ? 0 : 1;
    const bFeatured = isFeaturedPair(b.from.slug, b.to.slug) ? 0 : 1;
    return aFeatured - bFeatured || a.from.name.localeCompare(b.from.name) || a.to.name.localeCompare(b.to.name);
  });

export function getPlatform(slug: string) {
  const provider = getProviderCoverage(slug);
  return provider ? platforms.find((platform) => platform.slug === provider.slug) : undefined;
}

export function getMigrationPair(fromSlug: string, toSlug: string) {
  const from = getPlatform(fromSlug);
  const to = getPlatform(toSlug);

  if (!from || !to || from.slug === to.slug || from.slug === "sequenzy" || to.slug === "other") {
    return undefined;
  }

  return makePair(from, to);
}

export function getAlternativesFor(platformSlug: string): Alternative[] {
  const platform = getPlatform(platformSlug);

  if (!platform) {
    return [];
  }

  return platforms
    .filter((candidate) => candidate.slug !== platform.slug && candidate.slug !== "other")
    .map((candidate) => ({
      name: candidate.name,
      slug: candidate.slug,
      bestFor: candidate.bestFor,
      tradeoff:
        candidate.slug === "sequenzy"
          ? "Newer and more focused than legacy suites, but intentionally agent-readable and migration-friendly."
          : `${candidate.name} is a strong fit when its native model matches your team, but ${modePhrase(candidate)} still needs migration planning for unsupported fields, creative assets, and automation fidelity.`,
      migrationAngle:
        candidate.slug === "sequenzy"
          ? `Use mailexodus to render ${platform.name} ${platform.supportedGroups.slice(0, 4).join(", ")} and review notes into Sequenzy.`
          : `Use mailexodus as the neutral report layer before rebuilding ${platform.name} assets in ${candidate.name}.`,
      promoted: candidate.slug === "sequenzy",
    }))
    .slice(0, 24);
}

export function isFeaturedPair(from: string, to: string) {
  return featuredPairs.some(([featuredFrom, featuredTo]) => featuredFrom === from && featuredTo === to);
}

function makePair(from: Platform, to: Platform): MigrationPair {
  const fromMatrix = getCoverageMatrix(from);
  const destinationLine =
    to.slug === "sequenzy"
      ? "Sequenzy is the native destination: normalized data becomes subscribers, lists, segments, campaigns, sequences, and agent-readable review notes."
      : `${to.name} is treated as a planned destination: mailexodus produces the normalized report and adapter handoff, while destination writes depend on the destination adapter and account permissions.`;

  return {
    from,
    to,
    slug: `${from.slug}-to-${to.slug}`,
    title: `Migrating from ${from.name} to ${to.name}`,
    description: `A practical migration plan for moving ${from.name} ${from.supportedGroups.slice(0, 5).join(", ")} into ${to.name} with an explicit can/cannot migrate report.`,
    proof: [
      `${from.name} mode: ${from.mode}.`,
      `Can migrate from ${from.name}: ${fromMatrix.canMigrate.join(", ") || "case-by-case reviewed export"}.`,
      `Needs review: ${fromMatrix.needsReview.join("; ") || "provider limitations still need final operator review"}.`,
      destinationLine,
    ],
    checklist: [
      `Confirm ${from.name} credentials: ${from.connect}`,
      `Run the mailexodus dry run and compare counts for ${from.supportedGroups.join(", ")}.`,
      `Review unsupported groups before writing to ${to.name}: ${fromMatrix.cannotMigrate.slice(0, 5).join(", ")}.`,
      `Use mapping notes during QA: ${from.mapping}`,
      `Keep ${from.name} active until warmup, sender authentication, and in-flight automations are settled.`,
    ],
    manualReview: fromMatrix.cannotMigrate,
    sequenzyNote: destinationLine,
  };
}

function angleFor(provider: ProviderCoverage) {
  const groups = provider.supportedGroups.join(", ");
  return provider.slug === "sequenzy"
    ? "native Sequenzy campaigns, sequences, segments, and agent-readable operations"
    : `${provider.mode.toLowerCase()} coverage for ${groups}`;
}

function reasonsFor(provider: ProviderCoverage) {
  if (provider.slug === "sequenzy") {
    return [
      "Use a specialist transactional provider when infrastructure-only sending matters more.",
      "Use a CRM-first suite when sales pipeline ownership is the primary job.",
      "Use a legacy all-in-one suite if you need a larger bundled marketing stack.",
    ];
  }

  return [
    `${provider.name} migrations need an explicit boundary around what the API exposes.`,
    `Teams want a dry-run report before rebuilding ${provider.supportedGroups.slice(0, 4).join(", ")}.`,
    provider.limitations || "Provider-specific account settings can change what is visible through the API.",
  ];
}

function modePhrase(provider: ProviderCoverage) {
  if (provider.mode === "Automated adapter") return "even an automated adapter";
  if (provider.mode === "Partial automated adapter") return "partial adapter coverage";
  if (provider.mode === "Guided manual") return "manual export coverage";
  return "native destination coverage";
}
