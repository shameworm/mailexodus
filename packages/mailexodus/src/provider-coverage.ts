export type ProviderMode = "Automated adapter" | "Partial automated adapter" | "Guided manual" | "Native destination";

export type ProviderCoverage = {
  slug: string;
  name: string;
  mode: ProviderMode;
  category: "automation" | "commerce" | "crm" | "email" | "newsletter" | "transactional";
  supportedGroups: string[];
  sourceNeedsReview?: string[];
  destinationGroups?: string[];
  destinationNeedsReview?: string[];
  destinationLimitations?: string;
  docs: string;
  connect: string;
  retrievable: string;
  mapping: string;
  limitations: string;
  bestFor: string;
};

export const canonicalGroups = [
  "subscribers",
  "lists",
  "tags",
  "segments",
  "custom fields",
  "suppressions",
  "campaigns",
  "templates",
  "automations",
] as const;

export const universalCannotMigrate = [
  "sender reputation and domain warmup",
  "historical analytics, revenue attribution, and aggregate reporting",
  "contacts already mid-flight inside active automations",
  "A/B test results and provider-specific experiment history",
  "provider-native design blocks, product widgets, coupons, and private assets that are not exposed by API",
] as const;

export const providerCoverage = [
  {
    "slug": "active-campaign",
    "name": "ActiveCampaign",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "campaigns",
      "automations"
    ],
    "docs": "ActiveCampaign API (https://developers.activecampaign.com/reference/overview)",
    "connect": "In ActiveCampaign, open Settings, Developer, then copy your API URL and API key. Paste them separated by a pipe, for example https://account.api-us1.com|API_KEY. JSON with apiUrl and apiToken is also accepted",
    "retrievable": "contacts; lists; tags; custom fields; campaigns; automations",
    "mapping": "Contacts map to subscribers. Lists, tags, and custom fields map directly. Campaigns and automation emails map to draft content items",
    "limitations": "Some automation metadata depends on the account's API visibility",
    "bestFor": "ActiveCampaign teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "aweber",
    "name": "AWeber",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "tags",
      "custom fields",
      "campaigns",
      "suppressions"
    ],
    "docs": "AWeber API (https://api.aweber.com/)",
    "connect": "Create an AWeber OAuth access token with account.read, list.read, subscriber.read, and email.read scopes. Paste ACCOUNT_ID|ACCESS_TOKEN, or JSON with accountId and accessToken",
    "retrievable": "subscribers; lists; segments; tags; custom fields; broadcasts; follow-ups; unsubscribed and undeliverable subscriber status",
    "mapping": "Subscribers map to subscribers. Lists map to lists. Tags and custom fields map directly. Broadcasts and follow-ups map to campaigns when content is available",
    "limitations": "AWeber's newer automation campaign builder is not fully exposed by the public API",
    "bestFor": "AWeber email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "beehiiv",
    "name": "Beehiiv",
    "mode": "Partial automated adapter",
    "category": "newsletter",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "tags",
      "custom fields",
      "campaigns"
    ],
    "docs": "beehiiv API (https://developers.beehiiv.com/)",
    "connect": "Create a beehiiv API key with read access to publications, subscriptions, newsletter lists, segments, custom fields, and posts. Paste PUBLICATION_ID|API_KEY, or JSON with publicationId and apiKey",
    "retrievable": "publications; subscriptions; newsletter lists; segments; tags; custom fields; posts; automation metadata",
    "mapping": "Subscriptions map to subscribers. Newsletter lists map to lists. Segments map to segments. Posts map to campaign content",
    "limitations": "Automation email content can be partial",
    "bestFor": "Beehiiv publishers and newsletter teams moving subscribers, lists, segments, and campaign content."
  },
  {
    "slug": "benchmark-email",
    "name": "Benchmark Email",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "docs": "Benchmark Email API (https://apidocs.benchmarkemail.com/#/overview)",
    "connect": "Create a Benchmark Email API key with contacts:read, campaigns:read, and reports:read scopes. Paste the API key, or JSON with apiKey",
    "retrievable": "contact lists; contacts; segments; custom fields; campaign reports and details; autoresponders; unsubscribe and bounce status",
    "mapping": "Contact lists map to lists. Contacts map to subscribers. Fields map to custom attributes. Autoresponders map to automation emails if subject and body are returned",
    "limitations": "Some accounts require legacy API authentication",
    "bestFor": "Benchmark Email email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "brevo",
    "name": "Brevo",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "sourceNeedsReview": [
      "campaigns",
      "templates"
    ],
    "docs": "Brevo API (https://developers.brevo.com/)",
    "connect": "In Brevo, open SMTP & API, API keys, then create or copy a v3 API key with read access to contacts, lists, campaigns, and templates",
    "retrievable": "contacts; lists; segments; custom fields; suppressions; campaigns; templates",
    "mapping": "Contacts map to subscribers with attributes. Lists and filters map to lists or segments. Campaigns and templates map to content items",
    "limitations": "Campaign/template HTML is exposed, but full email document rendering can differ inside destination editors; visual preview review is required. Automation workflow export is not verified through the registered Brevo API route; rebuild automations manually until a supported workflow export surface is confirmed",
    "bestFor": "Brevo teams with subscriber data, campaigns, and templates that need a migration report before rebuild."
  },
  {
    "slug": "buttondown",
    "name": "Buttondown",
    "mode": "Partial automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "suppressions",
      "campaigns",
      "automations"
    ],
    "docs": "Buttondown API (https://docs.buttondown.com/api-introduction)",
    "connect": "Create a Buttondown API key with read access to subscribers, emails, tags, newsletters, and automations. Paste the API key, or JSON with apiKey",
    "retrievable": "subscribers; newsletters; tags; subscriber metadata; emails; suppression-like subscriber states",
    "mapping": "Subscriber metadata maps to custom attributes. Tags map to tags. Newsletters can map to lists. Emails map to campaigns",
    "limitations": "Template and automation coverage is limited and should not be treated as full export support",
    "bestFor": "Buttondown teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "campaigner",
    "name": "Campaigner",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions"
    ],
    "docs": "Campaigner REST API (https://www.campaigner.com/features/rest-api/); Campaigner API reference (https://api.campaigner.com/docs/); Campaigner OpenAPI spec (https://api.campaigner.com/docs/openapi.json)",
    "connect": "Create or copy a Campaigner IntegrationKey with read access to contacts, lists, segments, fields, and workflow metadata. Paste the key, or JSON with apiKey",
    "retrievable": "contacts; mailing lists; static and dynamic segment metadata; contact list memberships; custom fields; unsubscribe and bounce status fields on contacts; workflow summaries",
    "mapping": "Contacts map to subscribers using staticFields.email. MailingList records map to lists. StaticSegment and DynamicSegment records map to segment metadata and membership snapshots where contact memberships include them. Custom fields map to subscriber custom attributes. System/static unsubscribe and bounce fields map to suppression state when present",
    "limitations": "No documented campaign list/detail endpoint for fetching existing campaigns. No documented template list/detail/body endpoint. Workflow endpoints expose summaries, not full automation steps or email bodies. No first-class tag resource was found in the official API",
    "bestFor": "Campaigner email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "campaign-monitor",
    "name": "Campaign Monitor",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "docs": "Campaign Monitor API (https://www.campaignmonitor.com/api/v3-3/getting-started/)",
    "connect": "Create or copy a Campaign Monitor API key with client access. Paste CLIENT_ID|API_KEY, or JSON with clientId and apiKey",
    "retrievable": "subscribers; lists; segments; custom fields; suppression lists; campaigns; template metadata; journey metadata",
    "mapping": "Subscribers by list map to subscribers plus list memberships. Suppression list entries map to suppressions. Campaigns map to campaigns",
    "limitations": "Templates may expose only preview or screenshot metadata. Journeys do not reliably expose full email content",
    "bestFor": "Campaign Monitor email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "constant-contact",
    "name": "Constant Contact",
    "mode": "Automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "segments",
      "suppressions",
      "campaigns"
    ],
    "docs": "Constant Contact API (https://developer.constantcontact.com/api_guide/index.html)",
    "connect": "Paste a Constant Contact V3 access token with permission to read contacts, lists, tags, custom fields, segments, campaign content, and email status data",
    "retrievable": "contacts; lists; tags; custom fields; segments; suppressions; campaigns",
    "mapping": "Contacts map to subscribers. Contact lists map to lists. Tags and custom fields map directly. Campaign activities map to draft campaigns when HTML is available",
    "limitations": "OAuth token scope controls campaign and segment visibility",
    "bestFor": "Constant Contact email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "customer-io",
    "name": "Customer.io",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "segments",
      "suppressions",
      "campaigns",
      "automations",
      "templates"
    ],
    "docs": "Customer.io App API (https://customer.io/docs/api/app/)",
    "connect": "In Customer.io, create an App API key with read access to customers, segments, broadcasts, campaigns, newsletters, transactional messages, and suppressions",
    "retrievable": "customers; segments; suppressions; campaigns; broadcasts; newsletters; transactional messages",
    "mapping": "Customers map to subscribers and attributes. Broadcasts and newsletters map to campaigns. Campaign email actions map to automation emails. Transactional messages map to templates",
    "limitations": "Workflow reconstruction depends on campaign action visibility",
    "bestFor": "Customer.io teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "drip",
    "name": "Drip",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "campaigns",
      "automations"
    ],
    "docs": "Drip API (https://developer.drip.com/)",
    "connect": "In Drip, open User Settings, API Token, then paste a token with read access to subscribers, tags, custom fields, broadcasts, campaigns, and workflows",
    "retrievable": "subscribers; tags; custom fields; broadcasts; campaigns; workflows",
    "mapping": "Subscribers map to subscribers. Tags and custom fields map directly. Broadcast and campaign emails map to content items. Workflow email steps map to automation emails when bodies are available",
    "limitations": "List-like structure is inferred from tags and campaigns",
    "bestFor": "Drip teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "emailoctopus",
    "name": "EmailOctopus",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "suppressions",
      "campaigns"
    ],
    "docs": "EmailOctopus API (https://emailoctopus.com/api-documentation)",
    "connect": "Create an EmailOctopus API key with read access to lists, contacts, tags, campaigns, and reports. Paste the key, or JSON with apiKey",
    "retrievable": "lists; contacts; list tags; contact fields; campaign content; unsubscribed contact status",
    "mapping": "List contacts map to subscribers. Fields map to custom attributes. Tags map to tags. Campaigns map to campaign content",
    "limitations": "No standalone saved segment, template, or automation retrieval was verified",
    "bestFor": "EmailOctopus email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "flodesk",
    "name": "Flodesk",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "segments",
      "custom fields"
    ],
    "docs": "Flodesk API (https://developers.flodesk.com/)",
    "connect": "Create a Flodesk API key under account integrations. Paste the key, or JSON with apiKey",
    "retrievable": "subscribers; segments; subscriber custom fields",
    "mapping": "Subscribers map to subscribers. Segments map to segments. Custom fields map to custom attributes",
    "limitations": "Official docs do not expose campaign or template body export",
    "bestFor": "Flodesk email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "getresponse",
    "name": "GetResponse",
    "mode": "Partial automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "tags",
      "custom fields",
      "suppressions",
      "campaigns",
      "automations"
    ],
    "docs": "GetResponse API (https://apidocs.getresponse.com/v3); GetResponse API Reference (https://apireference.getresponse.com/)",
    "connect": "Create a GetResponse API key. Paste the key, or JSON with apiKey. MAX accounts may require a custom domain flow before import",
    "retrievable": "contacts; campaigns-as-lists; search contacts; tags; custom fields; newsletters; templates; suppression-like statuses; workflow metadata",
    "mapping": "GetResponse campaigns are contact lists and map to lists. Newsletters map to campaign content. Search contacts map to segments. Transactional templates map to templates",
    "limitations": "Workflows are partial unless email content is exposed",
    "bestFor": "GetResponse teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "ghost",
    "name": "Ghost",
    "mode": "Partial automated adapter",
    "category": "newsletter",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "suppressions",
      "campaigns"
    ],
    "docs": "Ghost Admin API (https://docs.ghost.org/admin-api)",
    "connect": "Create a Ghost custom integration. Paste ADMIN_API_URL|ADMIN_API_KEY, or JSON with baseUrl and adminApiKey",
    "retrievable": "members; newsletters; labels; email suppression status; posts; newsletter posts",
    "mapping": "Members map to subscribers. Newsletters map to lists. Labels map to tags. Newsletter posts map to campaign content",
    "limitations": "Saved segments, templates, and automations are not first-class export surfaces",
    "bestFor": "Ghost publishers and newsletter teams moving subscribers, lists, segments, and campaign content."
  },
  {
    "slug": "hubspot",
    "name": "HubSpot",
    "mode": "Automated adapter",
    "category": "crm",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns"
    ],
    "docs": "HubSpot API (https://developers.hubspot.com/docs/api/overview)",
    "connect": "Paste a HubSpot private app access token with read scopes for CRM contacts, lists, marketing email, and subscription preferences",
    "retrievable": "contacts; lists; active lists; custom properties; subscription preferences; marketing emails",
    "mapping": "Contacts map to subscribers. Static lists map to lists; active lists map to segments. Properties map to custom attributes. Marketing emails map to campaigns",
    "limitations": "Subscription preference mapping may require portal-specific rules",
    "bestFor": "HubSpot teams that need contact properties, lists, and CRM-adjacent marketing email mapped cleanly."
  },
  {
    "slug": "listmonk",
    "name": "Listmonk",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "docs": "Listmonk API (https://listmonk.app/docs/apis/apis/)",
    "connect": "Create a Listmonk API user/token with read permissions. Paste BASE_URL|USERNAME|ACCESS_TOKEN, or JSON with baseUrl, username, and apiKey",
    "retrievable": "subscribers; lists; subscriber attributes; blocklisted status; unsubscribed status; bounced status; campaigns; templates",
    "mapping": "Subscriber attribs map to custom attributes. Lists map to lists. SQL segmentation can map to segments only when the query is supplied or discovered. Campaigns and templates map to content items",
    "limitations": "No native automation export",
    "bestFor": "Listmonk email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "kit",
    "name": "Kit",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "custom fields",
      "campaigns",
      "automations"
    ],
    "docs": "Kit API (https://developers.kit.com/)",
    "connect": "In Kit, open Settings, Developer, API Keys, then copy your API key. Paste the API key here; do not use the API secret",
    "retrievable": "subscribers; forms; tags; custom fields; broadcasts; sequences",
    "mapping": "Subscribers map to subscribers. Forms and landing pages can become lists when used as acquisition buckets. Tags and fields map directly. Broadcasts and sequence emails map to content items",
    "limitations": "List semantics are reconstructed from forms, tags, and exports",
    "bestFor": "Kit teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "klaviyo",
    "name": "Klaviyo",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates",
      "automations"
    ],
    "sourceNeedsReview": [
      "campaigns",
      "templates",
      "automations"
    ],
    "destinationNeedsReview": [
      "campaigns",
      "templates",
      "automations"
    ],
    "docs": "Klaviyo API (https://developers.klaviyo.com/en/reference/api_overview)",
    "connect": "In Klaviyo, create a private API key with read access to profiles, lists, segments, campaigns, templates, flows, and suppressions",
    "retrievable": "profiles; lists; segments; custom properties; suppressions; campaigns; templates; flows",
    "mapping": "Profiles map to subscribers. Lists and segments map to their matching destination objects. Profile properties map to custom attributes. Campaigns, templates, and flow emails map to content items",
    "limitations": "Klaviyo campaign and template migration is safe only when portable HTML/text is available; native editor definitions and campaign message/template relationships may need rendering or rebuild. Campaign writes require Klaviyo-specific audience, message, and template relationship mapping. Flow writes require encoded definition/step mapping and must stay review-only until that shape is explicit.",
    "bestFor": "Klaviyo teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "loops",
    "name": "Loops",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "lists",
      "segments",
      "custom fields",
      "campaigns",
      "templates"
    ],
    "sourceNeedsReview": [
      "segments",
      "custom fields",
      "campaigns",
      "templates"
    ],
    "destinationGroups": [
      "subscribers",
      "custom fields",
      "campaigns",
      "templates"
    ],
    "destinationNeedsReview": [
      "custom fields",
      "campaigns",
      "templates"
    ],
    "docs": "Loops API (https://loops.so/docs/api-reference)",
    "connect": "In Loops, open Settings, API, then paste an API key with read access to mailing lists, audience segments, contact properties, campaigns, and transactional templates",
    "retrievable": "lists; audience segments; custom fields; campaigns; transactional templates",
    "mapping": "Mailing lists map to lists. Audience segments map to segment inventory for review. Contact properties map to custom fields. Campaigns map to campaigns. Transactional templates map to templates",
    "limitations": "Loops contact lookup requires an email or userId and is not a full subscriber export. Mailing list creation is not verified through the live API surface; content and workflow APIs can be beta or permission-dependent, so campaigns, templates, and segments require review before writes",
    "bestFor": "Loops email teams moving lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "mailchimp",
    "name": "Mailchimp",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates",
      "automations"
    ],
    "sourceNeedsReview": [
      "campaigns",
      "automations"
    ],
    "destinationGroups": [
      "subscribers",
      "lists",
      "tags",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "destinationNeedsReview": [
      "segments",
      "suppressions",
      "templates"
    ],
    "destinationLimitations": "Mailchimp can receive audiences, members, merge fields, tags, suppression state, campaigns, and Classic templates through its API. Template writes require normalized HTML and may reject provider-native blocks or definitions. Full Customer Journey and automation graph import is not exposed as a clean write surface, and segment rules should be reviewed before activation.",
    "docs": "Mailchimp Marketing API (https://mailchimp.com/developer/marketing/api/)",
    "connect": "In Mailchimp, open Profile, Extras, API keys, then create or copy an API key with access to audiences, campaigns, templates, and automations",
    "retrievable": "members; audiences; tags; segments; merge fields; suppressions; campaigns; templates; customer journeys",
    "mapping": "Audience members map to subscribers and list memberships. Merge fields map to custom attributes. Tags, segments, campaigns, templates, and journey emails map directly where possible",
    "limitations": "Journey reconstruction can require manual review",
    "bestFor": "Mailchimp teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "mailersend",
    "name": "MailerSend",
    "mode": "Partial automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "subscribers",
      "suppressions",
      "templates"
    ],
    "docs": "MailerSend API (https://developers.mailersend.com/api/v1)",
    "connect": "Create a MailerSend API token with recipients_read, suppressions_read, domains_read, and template access. Paste the token, or JSON with apiKey",
    "retrievable": "recipients; suppressions; templates",
    "mapping": "Recipients map to subscribers when email identity and consent state are sufficient. Suppressions map to suppression records. Templates map to transactional templates",
    "limitations": "Campaign, segment, list, and automation export were not verified",
    "bestFor": "MailerSend teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "mailerlite",
    "name": "MailerLite",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "automations"
    ],
    "sourceNeedsReview": [
      "campaigns",
      "automations"
    ],
    "destinationNeedsReview": [
      "suppressions",
      "automations"
    ],
    "docs": "MailerLite API (https://developers.mailerlite.com/docs)",
    "connect": "In MailerLite, open Integrations, API, then create or copy a token with read access to subscribers, groups, segments, fields, campaigns, automations, and suppressions",
    "retrievable": "subscribers; groups; segments; fields; suppressions; campaigns; automations",
    "mapping": "Groups map to lists. Segments map to segments. Fields map to custom attributes. Campaigns and automation emails map to content items",
    "limitations": "Campaign records may expose metadata and preview URLs without a portable HTML body; do not treat campaign content as clean unless direct HTML is available. Automation details may need review before enabling imported sequences",
    "bestFor": "MailerLite teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "mailgun",
    "name": "Mailgun",
    "mode": "Partial automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "subscribers",
      "lists",
      "custom fields",
      "suppressions",
      "templates"
    ],
    "docs": "Mailgun API (https://documentation.mailgun.com/docs/mailgun/api-reference/)",
    "connect": "Create a Mailgun private API key with read access to mailing lists, suppressions, and templates. Paste BASE_URL|DOMAIN|API_KEY, for example https://api.mailgun.net|mg.example.com|key, or JSON with baseUrl, domain, and apiKey",
    "retrievable": "mailing lists; list members; member vars; suppressions; templates",
    "mapping": "Mailing lists map to lists. Members map to subscribers. Member vars map to custom attributes. Suppressions map to suppression records. Templates map to transactional templates",
    "limitations": "Mailgun does not provide marketing campaign or automation export coverage",
    "bestFor": "Mailgun teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "mailjet",
    "name": "Mailjet",
    "mode": "Automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates"
    ],
    "docs": "Mailjet API (https://dev.mailjet.com/email/reference/overview/)",
    "connect": "In Mailjet, open Account Settings, REST API, then paste credentials in API_KEY:API_SECRET format",
    "retrievable": "contacts; lists; custom fields; suppressions; campaigns; templates",
    "mapping": "Contacts map to subscribers. Contact lists map to lists. Contact data maps to custom attributes. Campaigns and templates map to content items",
    "limitations": "Automation import is not part of current native coverage",
    "bestFor": "Mailjet email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "mailtrap",
    "name": "Mailtrap",
    "mode": "Partial automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "subscribers",
      "lists",
      "custom fields",
      "suppressions",
      "templates"
    ],
    "docs": "Mailtrap API (https://api-docs.mailtrap.io/)",
    "connect": "Create a Mailtrap API token with contacts, contact lists, contact fields, suppressions, and templates access. Paste the token, or JSON with apiKey",
    "retrievable": "contacts; contact exports; lists; custom fields; suppressions; templates",
    "mapping": "Contacts map to subscribers. Lists map to lists. Fields map to custom attributes. Templates map to templates",
    "limitations": "Campaign, segment, and automation retrieval were not verified",
    "bestFor": "Mailtrap teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "mautic",
    "name": "Mautic",
    "mode": "Automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "tags",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates",
      "automations"
    ],
    "docs": "Mautic API (https://developer.mautic.org/)",
    "connect": "Create Mautic API credentials. Paste BASE_URL|ACCESS_TOKEN, or JSON with baseUrl and accessToken. Basic-auth migrations should first exchange credentials for an access token",
    "retrievable": "contacts; segments; tags; custom fields; do-not-contact records; emails; templates; campaigns",
    "mapping": "Contacts map to subscribers. Segments map to segments. Do-not-contact records map to suppressions. Emails and templates map to content items. Campaign email steps map to automation emails when available",
    "limitations": "Self-hosted versions and plugins can change API shape",
    "bestFor": "Mautic teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "moosend",
    "name": "Moosend",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "tags",
      "custom fields",
      "campaigns"
    ],
    "docs": "Moosend API (https://moosend.com/api/)",
    "connect": "Create a Moosend API key with mailing list, subscriber, segment, custom field, and campaign read access. Paste the key, or JSON with apiKey",
    "retrievable": "subscribers; mailing lists; segments; custom fields; campaigns; unsubscribe and bounce status",
    "mapping": "Mailing lists map to lists. Subscribers map to subscribers. Segments map to segments. Campaigns map to campaign content",
    "limitations": "Standalone template and automation export were not verified",
    "bestFor": "Moosend email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "omnisend",
    "name": "Omnisend",
    "mode": "Automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "tags",
      "custom fields",
      "segments",
      "campaigns",
      "templates"
    ],
    "docs": "Omnisend API (https://api-docs.omnisend.com/)",
    "connect": "In Omnisend, open Store settings, API keys, then create or copy an API key with read access to contacts, segments, campaigns, and templates",
    "retrievable": "contacts; tags; custom fields; segments; campaigns; templates",
    "mapping": "Contacts map to subscribers. Tags and custom properties map directly. Segments map to segments. Campaigns and templates map to content items",
    "limitations": "Automation import is not part of current native coverage",
    "bestFor": "Omnisend email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "postmark",
    "name": "Postmark",
    "mode": "Partial automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "suppressions",
      "templates"
    ],
    "docs": "Postmark API (https://postmarkapp.com/developer/api/overview)",
    "connect": "Create a Postmark server token with suppression and template read access. Paste the server token, or JSON with serverToken",
    "retrievable": "suppressions; templates",
    "mapping": "Suppressions map to suppression records. Templates map to transactional templates",
    "limitations": "Postmark has no native marketing subscriber, list, segment, campaign, or automation export",
    "bestFor": "Postmark teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "resend",
    "name": "Resend",
    "mode": "Automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "subscribers",
      "segments",
      "tags",
      "custom fields",
      "campaigns",
      "templates",
      "automations"
    ],
    "docs": "Resend API (https://resend.com/docs/api-reference/introduction)",
    "connect": "In Resend, open API Keys, then create or copy a key with read access to audiences, contacts, broadcasts, templates, and automations",
    "retrievable": "contacts; segments; tags; custom fields; broadcasts; templates; automations",
    "mapping": "Audience contacts map to subscribers. Broadcasts map to campaigns. Templates map to templates. Tags and fields map directly when present",
    "limitations": "Some automation coverage is reconstructed from available metadata",
    "bestFor": "Resend teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "sender",
    "name": "Sender",
    "mode": "Partial automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "campaigns",
      "automations"
    ],
    "docs": "Sender API (https://www.sender.net/api/)",
    "connect": "Create a Sender API token with read access to subscribers, groups, segments, fields, campaigns, and workflows. Paste the token, or JSON with apiKey",
    "retrievable": "subscribers; groups; segments; custom fields; campaigns; workflows; unsubscribe and bounce status",
    "mapping": "Groups map to lists. Subscribers map to subscribers. Segments map to segments. Campaigns map to campaign content. Workflows map to automation drafts when steps are available",
    "limitations": "Tags and reusable templates were not verified as first-class export surfaces",
    "bestFor": "Sender teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "sendpulse",
    "name": "SendPulse",
    "mode": "Partial automated adapter",
    "category": "email",
    "supportedGroups": [
      "subscribers",
      "lists",
      "custom fields",
      "suppressions",
      "campaigns"
    ],
    "docs": "SendPulse API (https://sendpulse.com/integrations/api)",
    "connect": "Create SendPulse REST API credentials with address book, contacts, blacklist, campaign, and Automation360 read access. Paste CLIENT_ID|CLIENT_SECRET, or JSON with clientId and clientSecret. JSON with accessToken is also accepted",
    "retrievable": "address books; contacts; variables; tags; blacklist; campaigns; templates; Automation360 metadata",
    "mapping": "Address books map to lists. Contacts map to subscribers. Variables map to custom attributes. Blacklist entries map to suppressions. Campaigns and templates map to content items",
    "limitations": "Automation360 content may be partial and should be reviewed before import",
    "bestFor": "SendPulse email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "sendgrid",
    "name": "SendGrid",
    "mode": "Automated adapter",
    "category": "transactional",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates",
      "automations"
    ],
    "docs": "SendGrid API (https://www.twilio.com/docs/sendgrid/api-reference)",
    "connect": "In SendGrid, open Settings, API Keys, then create or copy a restricted API key with read access to Marketing Campaigns contacts, lists, designs, single sends, templates, automations, suppressions, and user profile details",
    "retrievable": "contacts; lists; segments; custom fields; suppressions; campaigns; templates; automations",
    "mapping": "Contacts map to subscribers. Lists and segments map to matching destination resources. Custom fields map to attributes. Campaigns, templates, and automation emails map to content items",
    "limitations": "Legacy and current Marketing Campaigns accounts may expose different endpoints",
    "bestFor": "SendGrid teams separating transactional templates and suppressions from lifecycle email operations."
  },
  {
    "slug": "shopify-email",
    "name": "Shopify Email",
    "mode": "Partial automated adapter",
    "category": "commerce",
    "supportedGroups": [
      "subscribers",
      "segments",
      "tags",
      "custom fields",
      "suppressions"
    ],
    "docs": "Shopify Admin API (https://shopify.dev/docs/api/admin-graphql)",
    "connect": "Create a Shopify Admin API custom app with read_customers and customer segment access. Paste SHOP.myshopify.com|ADMIN_API_ACCESS_TOKEN, or JSON with shop and accessToken",
    "retrievable": "customers; customer segments; tags; metafields; email marketing consent; suppression-like consent state",
    "mapping": "Customers with email marketing consent map to subscribers. Segments map to segments. Tags map to tags. Metafields map to custom attributes. Consent state maps to active or unsubscribed status",
    "limitations": "Shopify Email campaign HTML export is not reliably exposed through the Admin API",
    "bestFor": "Shopify Email teams with commerce contacts, audience segments, and lifecycle campaigns."
  },
  {
    "slug": "zoho-campaigns",
    "name": "Zoho Campaigns",
    "mode": "Partial automated adapter",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "segments",
      "custom fields",
      "campaigns",
      "automations"
    ],
    "docs": "Zoho Campaigns API (https://www.zoho.com/campaigns/help/developers/)",
    "connect": "Create a Zoho OAuth token with Campaigns contact, campaign, and workflow read scopes. Paste DATA_CENTER|ACCESS_TOKEN, for example com|TOKEN or eu|TOKEN, or JSON with dataCenter and accessToken",
    "retrievable": "lists; contacts; segments; custom fields; tags; campaign details; workflow metadata",
    "mapping": "Lists map to lists. Contacts map to subscribers. Segments map to segments. Fields map to custom attributes. Campaign details map to campaigns when body content is available",
    "limitations": "Raw campaign HTML and template retrieval are unclear in public docs. API rate limits require batching",
    "bestFor": "Zoho Campaigns teams with subscriber data, campaigns, and automation branches that need a migration report before rebuild."
  },
  {
    "slug": "other",
    "name": "Other",
    "mode": "Guided manual",
    "category": "email",
    "supportedGroups": [
      "reviewed case by case"
    ],
    "docs": "none specific in registry; review exports/API material case by case",
    "connect": "Enter the provider name and an API token. the maintainers can review the provider and help define a migration path",
    "retrievable": "reviewed case by case",
    "mapping": "Contacts map to subscribers when email identity is present. Lists, tags, segments, suppressions, and content are mapped after export shape review",
    "limitations": "No provider-specific guarantees until review is complete",
    "bestFor": "Other email teams moving subscribers, lists, segments, templates, and campaigns into a cleaner operating model."
  },
  {
    "slug": "sequenzy",
    "name": "Sequenzy",
    "mode": "Native destination",
    "category": "automation",
    "supportedGroups": [
      "subscribers",
      "lists",
      "tags",
      "segments",
      "custom fields",
      "campaigns",
      "templates",
      "automations"
    ],
    "destinationGroups": [
      "subscribers",
      "lists",
      "tags",
      "segments",
      "custom fields",
      "suppressions",
      "campaigns",
      "templates",
      "automations"
    ],
    "destinationNeedsReview": [
      "suppressions",
      "automations"
    ],
    "docs": "Sequenzy API and workspace operations",
    "connect": "Use Sequenzy API credentials or workspace connection once destination writes are enabled.",
    "retrievable": "campaigns; sequences; subscribers; lists; tags; segments; custom fields; inbox and agent workflow metadata",
    "mapping": "mailexodus renders normalized provider data into destination subscribers, lists, segments, campaigns, sequences, and review notes.",
    "limitations": "Standalone suppression export is not exposed through the registered Sequenzy API route; suppression state should be derived from subscriber status when available and reviewed before any send. External automations can be staged as draft Sequenzy sequences through Sequenzy MCP create_sequence/insert_sequence_step; raw REST sequence creation is email-only and does not preserve delays. Branch logic, delays, and activation must stay review-only.",
    "bestFor": "Teams that want campaigns, sequences, subscriber operations, and structured email workflows in one place."
  }
] as const satisfies readonly ProviderCoverage[];

export function getProviderCoverage(slug: string): ProviderCoverage | undefined {
  return providerCoverage.find((provider) => provider.slug === normalizeProviderSlug(slug));
}

export function normalizeProviderSlug(slug: string) {
  return providerAliases[slug] || slug;
}

export const providerAliases: Record<string, string> = {
  activecampaign: "active-campaign",
  customerio: "customer-io",
  convertkit: "kit",
  sendinblue: "brevo",
};

export function getDestinationGroups(provider: ProviderCoverage) {
  return provider.destinationGroups ?? provider.supportedGroups;
}

export function getDestinationNeedsReview(provider: ProviderCoverage) {
  return provider.destinationNeedsReview ?? [];
}

export function getSourceNeedsReview(provider: ProviderCoverage) {
  const review = new Set(provider.sourceNeedsReview ?? []);

  if (provider.mode === "Partial automated adapter") {
    for (const group of ["campaigns", "templates", "automations", "segments", "suppressions"]) {
      review.add(group);
    }
  }

  return canonicalGroups.filter((group) => provider.supportedGroups.includes(group) && review.has(group));
}

export function getDestinationCoverage(provider: ProviderCoverage) {
  const importable = new Set(getDestinationGroups(provider));
  return {
    canImport: canonicalGroups.filter((group) => importable.has(group)),
    needsReview: getDestinationNeedsReview(provider),
    cannotImport: canonicalGroups.filter((group) => !importable.has(group)),
    limitations: provider.destinationLimitations || provider.limitations,
  };
}

export function getCoverageMatrix(provider: ProviderCoverage) {
  const supported = new Set(provider.supportedGroups);
  const unsupportedGroups = canonicalGroups.filter((group) => !supported.has(group));

  return {
    canMigrate: canonicalGroups.filter((group) => supported.has(group)),
    needsReview: getSourceNeedsReview(provider),
    reviewNotes: provider.limitations ? [provider.limitations] : [],
    cannotMigrate: [...unsupportedGroups, ...universalCannotMigrate],
  };
}
