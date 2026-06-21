import {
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

export type Alternative = {
  name: string;
  slug: string;
  bestFor: string;
  tradeoff: string;
  migrationAngle: string;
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

// Single-dimension page sets. "other" has no concrete coverage and is excluded.
// Sequenzy is the live write target shown only inside the interactive planner,
// never as its own marketing page, so it is excluded from both sets.
export const fromPlatforms = platforms.filter(
  (platform) => platform.slug !== "sequenzy" && platform.slug !== "other",
);
export const toPlatforms = platforms.filter(
  (platform) => platform.slug !== "sequenzy" && platform.slug !== "other",
);

export const featuredFromSlugs = [
  "klaviyo",
  "mailchimp",
  "customer-io",
  "active-campaign",
  "brevo",
  "hubspot",
] as const;

export function getPlatform(slug: string) {
  const provider = getProviderCoverage(slug);
  return provider ? platforms.find((platform) => platform.slug === provider.slug) : undefined;
}

export function getFromPlatform(slug: string) {
  const platform = getPlatform(slug);
  return platform && platform.slug !== "sequenzy" && platform.slug !== "other" ? platform : undefined;
}

export function getToPlatform(slug: string) {
  const platform = getPlatform(slug);
  return platform && platform.slug !== "sequenzy" && platform.slug !== "other" ? platform : undefined;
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
      tradeoff: `${candidate.name} handles ${candidate.supportedGroups.slice(0, 4).join(", ")} via ${candidate.mode.toLowerCase()}${candidate.limitations ? ` — ${candidate.limitations}` : ""}.`,
      migrationAngle: `Run mailexodus against your ${platform.name} account first: it reports which of ${platform.supportedGroups.slice(0, 3).join(", ")} move cleanly into ${candidate.name} and what needs review — before you rebuild anything.`,
    }))
    .slice(0, 24);
}

function angleFor(provider: ProviderCoverage) {
  const groups = provider.supportedGroups.join(", ");
  return provider.slug === "sequenzy"
    ? "native campaigns, sequences, segments, and review operations"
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
