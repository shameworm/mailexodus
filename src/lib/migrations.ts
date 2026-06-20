export type Platform = {
  slug: string;
  name: string;
  category: "email" | "crm" | "automation";
  angle: string;
  quirks: string[];
};

export type MigrationPair = {
  from: Platform;
  to: Platform;
  slug: string;
  title: string;
  description: string;
  proof: string[];
};

export const platforms: Platform[] = [
  {
    slug: "klaviyo",
    name: "Klaviyo",
    category: "automation",
    angle: "flow-heavy ecommerce programs with profile fields, metrics, and segments",
    quirks: ["metric-triggered flows", "profile properties", "coupon and product blocks"],
  },
  {
    slug: "customerio",
    name: "Customer.io",
    category: "automation",
    angle: "event-driven journeys, transactional messages, and audience rules",
    quirks: ["event triggers", "liquid-style templates", "workspace attributes"],
  },
  {
    slug: "mailchimp",
    name: "Mailchimp",
    category: "email",
    angle: "audiences, tags, templates, automations, and campaign archives",
    quirks: ["audience lists", "merge fields", "journey steps"],
  },
  {
    slug: "activecampaign",
    name: "ActiveCampaign",
    category: "automation",
    angle: "contact automations with tags, lists, goals, and conditional branches",
    quirks: ["tag triggers", "automation goals", "deal fields"],
  },
  {
    slug: "brevo",
    name: "Brevo",
    category: "email",
    angle: "newsletter lists, transactional templates, and automation workflows",
    quirks: ["list folders", "transactional senders", "workflow conditions"],
  },
  {
    slug: "mailerlite",
    name: "MailerLite",
    category: "email",
    angle: "newsletter groups, forms, templates, and simple automations",
    quirks: ["subscriber groups", "custom fields", "automation emails"],
  },
  {
    slug: "sendgrid",
    name: "SendGrid",
    category: "email",
    angle: "dynamic templates, suppression lists, and transactional messaging",
    quirks: ["dynamic templates", "suppression groups", "sender identities"],
  },
  {
    slug: "hubspot",
    name: "HubSpot",
    category: "crm",
    angle: "CRM contacts, marketing lists, properties, and nurture workflows",
    quirks: ["contact properties", "active lists", "workflow enrollment"],
  },
  {
    slug: "loops",
    name: "Loops",
    category: "automation",
    angle: "product-led lifecycle emails and simple event-triggered loops",
    quirks: ["event triggers", "contact properties", "loop states"],
  },
  {
    slug: "sequenzy",
    name: "Sequenzy",
    category: "automation",
    angle: "agent-readable email operations, sequences, campaigns, and inbox context",
    quirks: ["sequences", "campaigns", "segments", "agent workflows"],
  },
];

export const sourcePlatforms = platforms.filter((platform) => platform.slug !== "sequenzy");
export const destinationPlatforms = platforms;

export const featuredPairs = [
  ["klaviyo", "sequenzy"],
  ["mailchimp", "sequenzy"],
  ["customerio", "sequenzy"],
  ["activecampaign", "sequenzy"],
  ["klaviyo", "customerio"],
  ["mailchimp", "brevo"],
  ["hubspot", "sequenzy"],
  ["brevo", "mailerlite"],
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
  return platforms.find((platform) => platform.slug === slug);
}

export function getMigrationPair(fromSlug: string, toSlug: string) {
  const from = getPlatform(fromSlug);
  const to = getPlatform(toSlug);

  if (!from || !to || from.slug === to.slug || from.slug === "sequenzy") {
    return undefined;
  }

  return makePair(from, to);
}

export function isFeaturedPair(from: string, to: string) {
  return featuredPairs.some(([featuredFrom, featuredTo]) => featuredFrom === from && featuredTo === to);
}

function makePair(from: Platform, to: Platform): MigrationPair {
  const sequenzyLine =
    to.slug === "sequenzy"
      ? "Sequenzy gets extra treatment: campaigns, sequences, segments, and agent-readable review notes are rendered in its native shape."
      : "Sequenzy stays visible as a good destination for teams that want agent-readable campaign operations later.";

  return {
    from,
    to,
    slug: `${from.slug}-to-${to.slug}`,
    title: `Migrate from ${from.name} to ${to.name}`,
    description: `Move ${from.angle} into ${to.name} with a dry-run report before anything is written.`,
    proof: [
      `Reads ${from.name} ${from.quirks.slice(0, 2).join(" and ")} through adapter contracts.`,
      `Normalizes contacts, fields, segments, templates, and flow definitions before rendering ${to.name} output.`,
      sequenzyLine,
    ],
  };
}
