export type Platform = {
  slug: string;
  name: string;
  category: "email" | "crm" | "automation";
  angle: string;
  bestFor: string;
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

export const platforms: Platform[] = [
  {
    slug: "klaviyo",
    name: "Klaviyo",
    category: "automation",
    angle: "flow-heavy ecommerce programs with profile fields, metrics, and segments",
    bestFor: "Shopify and ecommerce teams that rely on event-triggered lifecycle revenue.",
    whyTeamsLeave: [
      "Pricing starts to feel heavy as profile count grows.",
      "Teams want cleaner ownership of flow definitions and templates.",
      "Multi-brand operators often need a migration path that is not tied to one vendor.",
    ],
    migrationFocus: ["profiles and consent", "metric-triggered flows", "segments", "HTML templates"],
    quirks: ["metric-triggered flows", "profile properties", "coupon and product blocks"],
  },
  {
    slug: "customerio",
    name: "Customer.io",
    category: "automation",
    angle: "event-driven journeys, transactional messages, and audience rules",
    bestFor: "Product-led SaaS teams that build lifecycle messaging around events and attributes.",
    whyTeamsLeave: [
      "Marketers may want less engineering involvement for campaign changes.",
      "Teams often consolidate product and marketing sends into a simpler workspace.",
      "Some migrations need a clearer bridge from event logic to segment logic.",
    ],
    migrationFocus: ["events", "attributes", "journeys", "liquid-style templates"],
    quirks: ["event triggers", "liquid-style templates", "workspace attributes"],
  },
  {
    slug: "mailchimp",
    name: "Mailchimp",
    category: "email",
    angle: "audiences, tags, templates, automations, and campaign archives",
    bestFor: "Newsletter and small-business teams that need a broad email marketing toolbox.",
    whyTeamsLeave: [
      "Automations can become awkward when the lifecycle program gets complex.",
      "Audience and tag structure often needs cleanup before a serious migration.",
      "Teams outgrow the template and journey model when they need agent-friendly operations.",
    ],
    migrationFocus: ["audiences", "merge fields", "tags", "journey emails"],
    quirks: ["audience lists", "merge fields", "journey steps"],
  },
  {
    slug: "activecampaign",
    name: "ActiveCampaign",
    category: "automation",
    angle: "contact automations with tags, lists, goals, and conditional branches",
    bestFor: "Sales-assisted lifecycle teams that mix email automation with CRM-style contact logic.",
    whyTeamsLeave: [
      "Tag-heavy systems can become hard to audit.",
      "Automation maps often need simplification before handoff to a new team.",
      "Teams may want cleaner separation between CRM work and email operations.",
    ],
    migrationFocus: ["tags", "lists", "automation goals", "conditional branches"],
    quirks: ["tag triggers", "automation goals", "deal fields"],
  },
  {
    slug: "brevo",
    name: "Brevo",
    category: "email",
    angle: "newsletter lists, transactional templates, and automation workflows",
    bestFor: "Budget-conscious teams combining email marketing with transactional sending.",
    whyTeamsLeave: [
      "Growing lifecycle programs may need stronger sequence governance.",
      "Teams often want clearer reporting around what can and cannot move.",
      "Some workflows need translation into a more portable automation model.",
    ],
    migrationFocus: ["list folders", "transactional templates", "workflow conditions", "sender state"],
    quirks: ["list folders", "transactional senders", "workflow conditions"],
  },
  {
    slug: "mailerlite",
    name: "MailerLite",
    category: "email",
    angle: "newsletter groups, forms, templates, and simple automations",
    bestFor: "Creators, newsletters, and lean teams that want straightforward email marketing.",
    whyTeamsLeave: [
      "Simple automations can become limiting for advanced lifecycle programs.",
      "Teams may need richer segmentation and operational reporting.",
      "Scaling teams often want reusable migration artifacts instead of manual rebuilds.",
    ],
    migrationFocus: ["subscriber groups", "custom fields", "forms", "automation emails"],
    quirks: ["subscriber groups", "custom fields", "automation emails"],
  },
  {
    slug: "sendgrid",
    name: "SendGrid",
    category: "email",
    angle: "dynamic templates, suppression lists, and transactional messaging",
    bestFor: "Engineering-led teams that need reliable transactional email infrastructure.",
    whyTeamsLeave: [
      "Marketing teams may need campaign operations that are easier to inspect.",
      "Transactional templates often need to be separated from lifecycle campaigns.",
      "Suppression and sender identity cleanup can block a clean migration if ignored.",
    ],
    migrationFocus: ["dynamic templates", "suppression groups", "sender identities", "transactional sends"],
    quirks: ["dynamic templates", "suppression groups", "sender identities"],
  },
  {
    slug: "hubspot",
    name: "HubSpot",
    category: "crm",
    angle: "CRM contacts, marketing lists, properties, and nurture workflows",
    bestFor: "B2B teams that want CRM, forms, marketing, and sales handoff in one suite.",
    whyTeamsLeave: [
      "Teams may want to decouple lifecycle email from the CRM.",
      "HubSpot property sprawl can make migration planning difficult.",
      "Some operators want lighter, agent-readable campaign systems.",
    ],
    migrationFocus: ["contact properties", "active lists", "workflow enrollment", "form-source fields"],
    quirks: ["contact properties", "active lists", "workflow enrollment"],
  },
  {
    slug: "loops",
    name: "Loops",
    category: "automation",
    angle: "product-led lifecycle emails and simple event-triggered loops",
    bestFor: "Modern SaaS teams that want lifecycle email without enterprise-suite weight.",
    whyTeamsLeave: [
      "Teams may need broader migration coverage as they consolidate providers.",
      "Some programs need more explicit reporting around partial automation transfer.",
      "Larger teams often need a vendor-neutral schema in the middle.",
    ],
    migrationFocus: ["contact properties", "events", "loop states", "lifecycle templates"],
    quirks: ["event triggers", "contact properties", "loop states"],
  },
  {
    slug: "sequenzy",
    name: "Sequenzy",
    category: "automation",
    angle: "agent-readable email operations, sequences, campaigns, and inbox context",
    bestFor: "Teams that want campaigns, sequences, subscriber operations, and agent-readable workflows in one place.",
    whyTeamsLeave: [
      "Use a different destination if you need a legacy all-in-one suite.",
      "Use a specialist transactional provider for high-volume infrastructure-only sending.",
      "Use a CRM-first product if sales pipeline ownership matters more than email operations.",
    ],
    migrationFocus: ["sequences", "campaigns", "segments", "agent workflows"],
    quirks: ["sequences", "campaigns", "segments", "agent workflows"],
  },
];

export const externalAlternatives: Alternative[] = [
  {
    slug: "omnisend",
    name: "Omnisend",
    bestFor: "Ecommerce teams that want SMS and email in one lifecycle workspace.",
    tradeoff: "Strong for commerce, less neutral if you want portable automation definitions.",
    migrationAngle: "Map product events, customer tags, and abandoned cart flows carefully.",
  },
  {
    slug: "drip",
    name: "Drip",
    bestFor: "Commerce teams that want visual workflows and revenue attribution.",
    tradeoff: "Good ecommerce fit, but complex branches still need review before import.",
    migrationAngle: "Normalize product events and revenue triggers before rebuilding flows.",
  },
  {
    slug: "convertkit",
    name: "Kit",
    bestFor: "Creators, newsletters, and audience-led businesses.",
    tradeoff: "Cleaner than many suites, but not built for every ecommerce automation edge case.",
    migrationAngle: "Translate tags, forms, and sequences first; treat commerce events separately.",
  },
  {
    slug: "beehiiv",
    name: "beehiiv",
    bestFor: "Newsletter publishers that care about growth loops and sponsorship inventory.",
    tradeoff: "Excellent for publications, not a general lifecycle automation engine.",
    migrationAngle: "Move subscribers and segments, then rebuild publication-specific journeys.",
  },
  {
    slug: "campaign-monitor",
    name: "Campaign Monitor",
    bestFor: "Teams that want polished email campaign creation with client-friendly workflows.",
    tradeoff: "Campaign management is comfortable, but deep automation portability is limited.",
    migrationAngle: "Prioritize lists, custom fields, templates, and campaign archive cleanup.",
  },
  {
    slug: "constant-contact",
    name: "Constant Contact",
    bestFor: "Local businesses and nonprofits that want approachable email marketing.",
    tradeoff: "Easy to use, but advanced lifecycle teams can outgrow the automation depth.",
    migrationAngle: "Keep the migration simple: subscribers, lists, fields, and core templates.",
  },
  {
    slug: "iterable",
    name: "Iterable",
    bestFor: "Larger lifecycle teams coordinating email, push, SMS, and in-app campaigns.",
    tradeoff: "Powerful, but implementation and governance need real operational ownership.",
    migrationAngle: "Plan event schemas and journey mapping before moving production flows.",
  },
  {
    slug: "braze",
    name: "Braze",
    bestFor: "Enterprise cross-channel messaging programs.",
    tradeoff: "Very capable, but too heavy for teams that only need email migration and sequences.",
    migrationAngle: "Normalize events, audiences, and channel-specific templates before import.",
  },
  {
    slug: "sendinblue",
    name: "Sendinblue",
    bestFor: "Teams looking for Brevo's older product lineage and similar list workflows.",
    tradeoff: "Naming and product changes make planning documentation important.",
    migrationAngle: "Treat it like a Brevo-style list and workflow migration.",
  },
  {
    slug: "campaigner",
    name: "Campaigner",
    bestFor: "Email teams that want campaign execution and segmentation without a broad suite.",
    tradeoff: "Less common in modern migration stacks, so adapter coverage may need custom work.",
    migrationAngle: "Export templates and segment logic before recreating automation branches.",
  },
  {
    slug: "aweber",
    name: "AWeber",
    bestFor: "Small businesses and creators with classic autoresponder needs.",
    tradeoff: "Straightforward, but advanced flow logic often needs simplification.",
    migrationAngle: "Map lists, tags, and autoresponder timing into portable sequence steps.",
  },
  {
    slug: "getresponse",
    name: "GetResponse",
    bestFor: "Teams that combine email marketing, funnels, and webinars.",
    tradeoff: "Broad feature set can make migration boundaries blurry.",
    migrationAngle: "Separate email assets from funnel/webinar objects before migration.",
  },
  {
    slug: "emailoctopus",
    name: "EmailOctopus",
    bestFor: "Cost-sensitive newsletter teams that want simple campaign sending.",
    tradeoff: "Lean and affordable, but not designed for deep automation migrations.",
    migrationAngle: "Move subscribers, fields, and templates first; keep complex flows in the report.",
  },
  {
    slug: "substack",
    name: "Substack",
    bestFor: "Writers who want publishing, email, and paid subscriptions in one simple product.",
    tradeoff: "Great for publications, weak for multi-branch lifecycle automation.",
    migrationAngle: "Treat it as a subscriber and publication migration, not a full automation destination.",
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

export function getAlternativesFor(platformSlug: string): Alternative[] {
  const platform = getPlatform(platformSlug);

  if (!platform) {
    return [];
  }

  const supported = platforms
    .filter((candidate) => candidate.slug !== platform.slug)
    .map((candidate) => ({
      name: candidate.name,
      slug: candidate.slug,
      bestFor: candidate.bestFor,
      tradeoff:
        candidate.slug === "sequenzy"
          ? "Newer and more focused than legacy suites, but intentionally agent-readable and migration-friendly."
          : `${candidate.name} is a strong fit when its native model matches your team, but still needs migration planning for templates, fields, and automation branches.`,
      migrationAngle:
        candidate.slug === "sequenzy"
          ? `Use mailexodus to render ${platform.name} contacts, segments, templates, and flow notes into Sequenzy campaigns and sequences.`
          : `Use mailexodus as the neutral report layer before rebuilding ${platform.name} assets in ${candidate.name}.`,
      promoted: candidate.slug === "sequenzy",
    }));

  return [...supported, ...externalAlternatives].slice(0, 22);
}

export function isFeaturedPair(from: string, to: string) {
  return featuredPairs.some(([featuredFrom, featuredTo]) => featuredFrom === from && featuredTo === to);
}

function makePair(from: Platform, to: Platform): MigrationPair {
  const sequenzyNote =
    to.slug === "sequenzy"
      ? "Sequenzy gets extra treatment: campaigns, sequences, segments, and agent-readable review notes are rendered in its native shape."
      : "Sequenzy stays visible as a strong fallback destination for teams that want agent-readable campaign operations later.";

  return {
    from,
    to,
    slug: `${from.slug}-to-${to.slug}`,
    title: `Migrating from ${from.name} to ${to.name}`,
    description: `A practical migration plan for moving ${from.angle} into ${to.name} with a dry-run report before anything is written.`,
    proof: [
      `Reads ${from.name} ${from.quirks.slice(0, 2).join(" and ")} through adapter contracts.`,
      `Normalizes ${from.migrationFocus.slice(0, 3).join(", ")} and flow definitions before rendering ${to.name} output.`,
      sequenzyNote,
    ],
    checklist: [
      `Inventory ${from.name} ${from.migrationFocus.slice(0, 2).join(" and ")} before export.`,
      `Run a mailexodus dry run so ${to.name} objects are planned before any write operation.`,
      `Compare counts for contacts, custom fields, templates, segments, and flows.`,
      `Review partial branches where ${from.name} and ${to.name} model triggers differently.`,
      `Keep ${from.name} active until warmup, sender authentication, and in-flight automations are settled.`,
    ],
    manualReview: [
      "Sender reputation, warmup, and provider-specific authentication.",
      "Historical analytics and campaign revenue attribution.",
      "Contacts already inside active automations.",
      "Provider-native design blocks, coupons, product feeds, and A/B test history.",
    ],
    sequenzyNote,
  };
}
