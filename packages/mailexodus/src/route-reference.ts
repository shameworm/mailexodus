type ProviderCoverage = {
  slug: string;
  name: string;
  mode?: string;
  supportedGroups: string[];
  sourceNeedsReview?: string[];
  destinationGroups?: string[];
  destinationNeedsReview?: string[];
  docs: string;
  connect: string;
  retrievable: string;
  mapping: string;
  limitations: string;
  destinationLimitations?: string;
};

const canonicalGroups = [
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

export type MigrationSupport = "migrate" | "review" | "blocked" | "manual";

export type EndpointReference = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  purpose: string;
  scopes?: string[];
  docs: string;
  notes?: string[];
};

export type ObjectMigrationReference = {
  group: string;
  support: MigrationSupport;
  decision: string;
  source: {
    provider: string;
    objects: string[];
    read: EndpointReference[];
    notes: string[];
  };
  destination: {
    provider: string;
    objects: string[];
    write: EndpointReference[];
    notes: string[];
  };
  mapping: string[];
  review: string[];
};

export type RouteReference = {
  referenceVersion: "/v1";
  from: string;
  to: string;
  lastVerified: string;
  sourceAuth: string[];
  destinationAuth: string[];
  objectReferences: ObjectMigrationReference[];
  blocked: ObjectMigrationReference[];
  manualAlways: string[];
  sourceDocs: string[];
  destinationDocs: string[];
};

const KLAVIYO_API = "https://developers.klaviyo.com/en/reference";
const MAILCHIMP_API = "https://mailchimp.com/developer/marketing/api";
const VERIFIED = "2026-06-22";
const DEFAULT_PARTIAL_REVIEW_GROUPS = ["campaigns", "templates", "automations", "segments", "suppressions"];

function endpoint(
  method: EndpointReference["method"],
  path: string,
  purpose: string,
  docs: string,
  scopes?: string[],
  notes?: string[],
): EndpointReference {
  return { method, path, purpose, docs, scopes, notes };
}

type CanonicalGroup = (typeof canonicalGroups)[number];
type EndpointTemplate = `${EndpointReference["method"]} ${string}`;
type ProviderEndpointTemplate = {
  sourceAuth?: string[];
  destinationAuth?: string[];
  docs?: string[];
  read: Partial<Record<CanonicalGroup, EndpointTemplate[]>>;
  write: Partial<Record<CanonicalGroup, EndpointTemplate[]>>;
  notes?: Partial<Record<CanonicalGroup, string[]>>;
};

const providerEndpointTemplates: Record<string, ProviderEndpointTemplate> = {
  "active-campaign": {
    docs: ["https://developers.activecampaign.com/reference/overview"],
    read: {
      subscribers: ["GET /api/3/contacts"],
      lists: ["GET /api/3/lists", "GET /api/3/contactLists"],
      tags: ["GET /api/3/tags", "GET /api/3/contactTags"],
      "custom fields": ["GET /api/3/fields", "GET /api/3/fieldValues"],
      campaigns: ["GET /api/3/campaigns", "GET /api/3/messages"],
      automations: ["GET /api/3/automations", "GET /api/3/automationLists"],
    },
    write: {
      subscribers: ["POST /api/3/contact/sync", "POST /api/3/contacts"],
      lists: ["POST /api/3/lists", "POST /api/3/contactLists"],
      tags: ["POST /api/3/tags", "POST /api/3/contactTags"],
      "custom fields": ["POST /api/3/fields", "POST /api/3/fieldValues"],
      campaigns: ["POST /api/3/campaigns", "POST /api/3/messages"],
      automations: ["POST /api/3/automations"],
    },
  },
  aweber: {
    docs: ["https://api.aweber.com/"],
    read: {
      subscribers: ["GET /1.0/accounts/{account_id}/lists/{list_id}/subscribers"],
      lists: ["GET /1.0/accounts/{account_id}/lists"],
      segments: ["GET /1.0/accounts/{account_id}/lists/{list_id}/segments"],
      tags: ["GET /1.0/accounts/{account_id}/lists/{list_id}/subscribers?ws.op=find&tag={tag}"],
      "custom fields": ["GET /1.0/accounts/{account_id}/lists/{list_id}/custom_fields"],
      campaigns: ["GET /1.0/accounts/{account_id}/lists/{list_id}/broadcasts", "GET /1.0/accounts/{account_id}/lists/{list_id}/followups"],
      suppressions: ["GET /1.0/accounts/{account_id}/lists/{list_id}/subscribers?status=unsubscribed"],
    },
    write: {
      subscribers: ["POST /1.0/accounts/{account_id}/lists/{list_id}/subscribers"],
      lists: ["POST /1.0/accounts/{account_id}/lists"],
      segments: ["POST /1.0/accounts/{account_id}/lists/{list_id}/segments"],
      tags: ["PATCH /1.0/accounts/{account_id}/lists/{list_id}/subscribers/{subscriber_id}"],
      "custom fields": ["POST /1.0/accounts/{account_id}/lists/{list_id}/custom_fields"],
      campaigns: ["POST /1.0/accounts/{account_id}/lists/{list_id}/broadcasts"],
      suppressions: ["PATCH /1.0/accounts/{account_id}/lists/{list_id}/subscribers/{subscriber_id}"],
    },
  },
  beehiiv: {
    docs: ["https://developers.beehiiv.com/"],
    read: {
      subscribers: ["GET /v2/publications/{publication_id}/subscriptions"],
      lists: ["GET /v2/publications/{publication_id}/subscription_tags"],
      segments: ["GET /v2/publications/{publication_id}/segments"],
      tags: ["GET /v2/publications/{publication_id}/subscription_tags"],
      "custom fields": ["GET /v2/publications/{publication_id}/custom_fields"],
      campaigns: ["GET /v2/publications/{publication_id}/posts"],
    },
    write: {
      subscribers: ["POST /v2/publications/{publication_id}/subscriptions"],
      lists: ["POST /v2/publications/{publication_id}/subscription_tags"],
      segments: ["POST /v2/publications/{publication_id}/segments"],
      tags: ["POST /v2/publications/{publication_id}/subscription_tags"],
      "custom fields": ["POST /v2/publications/{publication_id}/custom_fields"],
      campaigns: ["POST /v2/publications/{publication_id}/posts"],
    },
  },
  "benchmark-email": {
    docs: ["https://apidocs.benchmarkemail.com/#/overview"],
    read: {
      subscribers: ["GET /v3/Contacts"],
      lists: ["GET /v3/ContactLists"],
      tags: ["GET /v3/Contacts/{contact_id}/Tags"],
      "custom fields": ["GET /v3/ContactFields"],
      suppressions: ["GET /v3/Contacts?status=unsubscribed", "GET /v3/Contacts?status=bounced"],
      campaigns: ["GET /v3/Emails"],
      templates: ["GET /v3/Templates"],
    },
    write: {
      subscribers: ["POST /v3/Contacts", "PUT /v3/Contacts/{contact_id}"],
      lists: ["POST /v3/ContactLists"],
      tags: ["POST /v3/Contacts/{contact_id}/Tags"],
      "custom fields": ["POST /v3/ContactFields"],
      suppressions: ["PUT /v3/Contacts/{contact_id}"],
      campaigns: ["POST /v3/Emails"],
      templates: ["POST /v3/Templates"],
    },
  },
  brevo: {
    docs: ["https://developers.brevo.com/"],
    read: {
      subscribers: ["GET /v3/contacts"],
      lists: ["GET /v3/contacts/lists"],
      segments: ["GET /v3/contacts/segments"],
      "custom fields": ["GET /v3/contacts/attributes"],
      suppressions: ["GET /v3/smtp/blockedContacts", "GET /v3/contacts"],
      campaigns: ["GET /v3/emailCampaigns"],
      templates: ["GET /v3/smtp/templates"],
    },
    write: {
      subscribers: ["POST /v3/contacts", "PUT /v3/contacts/{identifier}"],
      lists: ["POST /v3/contacts/lists"],
      segments: ["POST /v3/contacts/segments"],
      "custom fields": ["POST /v3/contacts/attributes"],
      suppressions: ["POST /v3/smtp/blockedContacts"],
      campaigns: ["POST /v3/emailCampaigns"],
      templates: ["POST /v3/smtp/templates"],
    },
  },
  buttondown: {
    docs: ["https://docs.buttondown.com/api-introduction"],
    read: {
      subscribers: ["GET /v1/subscribers"],
      lists: ["GET /v1/newsletters"],
      tags: ["GET /v1/tags"],
      "custom fields": ["GET /v1/subscribers"],
      suppressions: ["GET /v1/subscribers?type=unsubscribed"],
      campaigns: ["GET /v1/emails"],
      automations: ["GET /v1/emails?email_type=automation"],
    },
    write: {
      subscribers: ["POST /v1/subscribers"],
      lists: ["POST /v1/newsletters"],
      tags: ["POST /v1/tags"],
      "custom fields": ["PATCH /v1/subscribers/{subscriber_id}"],
      suppressions: ["PATCH /v1/subscribers/{subscriber_id}"],
      campaigns: ["POST /v1/emails"],
      automations: ["POST /v1/emails"],
    },
  },
  campaigner: {
    docs: ["https://api.campaigner.com/docs/", "https://api.campaigner.com/docs/openapi.json"],
    read: {
      subscribers: ["GET /contacts"],
      lists: ["GET /mailinglists"],
      segments: ["GET /segments/static", "GET /segments/dynamic"],
      "custom fields": ["GET /customfields"],
      suppressions: ["GET /contacts?status=unsubscribed", "GET /contacts?status=bounced"],
    },
    write: {
      subscribers: ["POST /contacts", "PUT /contacts/{contact_id}"],
      lists: ["POST /mailinglists"],
      segments: ["POST /segments/static", "POST /segments/dynamic"],
      "custom fields": ["POST /customfields"],
      suppressions: ["PUT /contacts/{contact_id}"],
    },
  },
  "campaign-monitor": {
    docs: ["https://www.campaignmonitor.com/api/v3-3/getting-started/"],
    read: {
      subscribers: ["GET /lists/{list_id}/active.json"],
      lists: ["GET /clients/{client_id}/lists.json"],
      segments: ["GET /lists/{list_id}/segments.json", "GET /segments/{segment_id}/active.json"],
      "custom fields": ["GET /lists/{list_id}/customfields.json"],
      suppressions: ["GET /clients/{client_id}/suppressionlist.json"],
      campaigns: ["GET /clients/{client_id}/campaigns.json"],
      templates: ["GET /clients/{client_id}/templates.json"],
    },
    write: {
      subscribers: ["POST /subscribers/{list_id}.json"],
      lists: ["POST /clients/{client_id}/lists.json"],
      segments: ["POST /lists/{list_id}/segments.json"],
      "custom fields": ["POST /lists/{list_id}/customfields.json"],
      suppressions: ["POST /clients/{client_id}/suppress.json"],
      campaigns: ["POST /campaigns/{client_id}.json"],
      templates: ["POST /templates/{client_id}.json"],
    },
  },
  "constant-contact": {
    docs: ["https://developer.constantcontact.com/api_guide/index.html"],
    read: {
      subscribers: ["GET /v3/contacts"],
      lists: ["GET /v3/contact_lists"],
      tags: ["GET /v3/contact_tags"],
      "custom fields": ["GET /v3/contact_custom_fields"],
      segments: ["GET /v3/segments"],
      suppressions: ["GET /v3/contacts?status=unsubscribed"],
      campaigns: ["GET /v3/emails"],
    },
    write: {
      subscribers: ["POST /v3/contacts", "PUT /v3/contacts/{contact_id}"],
      lists: ["POST /v3/contact_lists"],
      tags: ["POST /v3/contact_tags"],
      "custom fields": ["POST /v3/contact_custom_fields"],
      segments: ["POST /v3/segments"],
      suppressions: ["PUT /v3/contacts/{contact_id}"],
      campaigns: ["POST /v3/emails"],
    },
  },
  "customer-io": {
    docs: ["https://customer.io/docs/api/app/", "https://customer.io/docs/api/track/"],
    read: {
      subscribers: ["GET /v1/api/customers"],
      segments: ["GET /v1/api/segments"],
      suppressions: ["GET /v1/api/suppression_list"],
      campaigns: ["GET /v1/api/campaigns", "GET /v1/api/newsletters", "GET /v1/api/broadcasts"],
      automations: ["GET /v1/api/campaigns/{campaign_id}/actions"],
      templates: ["GET /v1/api/transactional"],
    },
    write: {
      subscribers: ["PUT /api/v1/customers/{customer_id}", "POST /v1/api/customers"],
      segments: ["POST /v1/api/segments"],
      suppressions: ["POST /v1/api/suppression_list"],
      campaigns: ["POST /v1/api/broadcasts"],
      automations: ["POST /v1/api/campaigns"],
      templates: ["POST /v1/api/transactional"],
    },
  },
  drip: {
    docs: ["https://developer.drip.com/"],
    read: {
      subscribers: ["GET /v2/{account_id}/subscribers"],
      lists: ["GET /v2/{account_id}/campaigns"],
      tags: ["GET /v2/{account_id}/tags"],
      "custom fields": ["GET /v2/{account_id}/custom_field_identifiers"],
      campaigns: ["GET /v2/{account_id}/broadcasts", "GET /v2/{account_id}/campaigns"],
      automations: ["GET /v2/{account_id}/workflows"],
    },
    write: {
      subscribers: ["POST /v2/{account_id}/subscribers"],
      lists: ["POST /v2/{account_id}/campaigns"],
      tags: ["POST /v2/{account_id}/tags", "POST /v2/{account_id}/subscribers/{subscriber_id}/tags"],
      "custom fields": ["POST /v2/{account_id}/subscribers"],
      campaigns: ["POST /v2/{account_id}/broadcasts"],
      automations: ["POST /v2/{account_id}/workflows"],
    },
  },
  emailoctopus: {
    docs: ["https://emailoctopus.com/api-documentation"],
    read: {
      subscribers: ["GET /api/1.6/lists/{list_id}/contacts"],
      lists: ["GET /api/1.6/lists"],
      tags: ["GET /api/1.6/lists/{list_id}/tags"],
      "custom fields": ["GET /api/1.6/lists/{list_id}"],
      suppressions: ["GET /api/1.6/lists/{list_id}/contacts?status=unsubscribed"],
      campaigns: ["GET /api/1.6/campaigns"],
    },
    write: {
      subscribers: ["POST /api/1.6/lists/{list_id}/contacts"],
      lists: ["POST /api/1.6/lists"],
      tags: ["POST /api/1.6/lists/{list_id}/contacts/{contact_id}"],
      "custom fields": ["PUT /api/1.6/lists/{list_id}/contacts/{contact_id}"],
      suppressions: ["PUT /api/1.6/lists/{list_id}/contacts/{contact_id}"],
      campaigns: ["POST /api/1.6/campaigns"],
    },
  },
  flodesk: {
    docs: ["https://developers.flodesk.com/"],
    read: {
      subscribers: ["GET /v1/subscribers"],
      segments: ["GET /v1/segments"],
      "custom fields": ["GET /v1/custom-fields"],
    },
    write: {
      subscribers: ["POST /v1/subscribers", "PATCH /v1/subscribers/{subscriber_id}"],
      segments: ["POST /v1/segments"],
      "custom fields": ["POST /v1/custom-fields"],
    },
  },
  getresponse: {
    docs: ["https://apidocs.getresponse.com/v3", "https://apireference.getresponse.com/"],
    read: {
      subscribers: ["GET /v3/contacts"],
      lists: ["GET /v3/campaigns"],
      segments: ["GET /v3/search-contacts"],
      tags: ["GET /v3/tags"],
      "custom fields": ["GET /v3/custom-fields"],
      suppressions: ["GET /v3/suppression-lists"],
      campaigns: ["GET /v3/newsletters"],
      automations: ["GET /v3/workflows"],
    },
    write: {
      subscribers: ["POST /v3/contacts"],
      lists: ["POST /v3/campaigns"],
      segments: ["POST /v3/search-contacts"],
      tags: ["POST /v3/tags"],
      "custom fields": ["POST /v3/custom-fields"],
      suppressions: ["POST /v3/suppression-lists"],
      campaigns: ["POST /v3/newsletters"],
      automations: ["POST /v3/workflows"],
    },
  },
  ghost: {
    docs: ["https://docs.ghost.org/admin-api"],
    read: {
      subscribers: ["GET /ghost/api/admin/members/"],
      lists: ["GET /ghost/api/admin/newsletters/"],
      tags: ["GET /ghost/api/admin/labels/"],
      suppressions: ["GET /ghost/api/admin/members/?filter=status:free,status:comped"],
      campaigns: ["GET /ghost/api/admin/posts/?filter=email_only:true"],
    },
    write: {
      subscribers: ["POST /ghost/api/admin/members/"],
      lists: ["POST /ghost/api/admin/newsletters/"],
      tags: ["POST /ghost/api/admin/labels/"],
      suppressions: ["PUT /ghost/api/admin/members/{member_id}/"],
      campaigns: ["POST /ghost/api/admin/posts/"],
    },
  },
  hubspot: {
    docs: ["https://developers.hubspot.com/docs/api/overview"],
    read: {
      subscribers: ["GET /crm/v3/objects/contacts"],
      lists: ["GET /crm/v3/lists"],
      segments: ["GET /crm/v3/lists?listType=dynamic"],
      "custom fields": ["GET /crm/v3/properties/contacts"],
      suppressions: ["GET /communication-preferences/v3/status/email/{emailAddress}"],
      campaigns: ["GET /marketing/v3/emails"],
    },
    write: {
      subscribers: ["POST /crm/v3/objects/contacts", "PATCH /crm/v3/objects/contacts/{contact_id}"],
      lists: ["POST /crm/v3/lists"],
      segments: ["POST /crm/v3/lists"],
      "custom fields": ["POST /crm/v3/properties/contacts"],
      suppressions: ["POST /communication-preferences/v3/unsubscribe"],
      campaigns: ["POST /marketing/v3/emails"],
    },
  },
  listmonk: {
    docs: ["https://listmonk.app/docs/apis/apis/"],
    read: {
      subscribers: ["GET /api/subscribers"],
      lists: ["GET /api/lists"],
      "custom fields": ["GET /api/subscribers"],
      suppressions: ["GET /api/subscribers?blocklisted=true"],
      campaigns: ["GET /api/campaigns"],
      templates: ["GET /api/templates"],
    },
    write: {
      subscribers: ["POST /api/subscribers", "PUT /api/subscribers/{subscriber_id}"],
      lists: ["POST /api/lists"],
      "custom fields": ["PUT /api/subscribers/{subscriber_id}"],
      suppressions: ["PUT /api/subscribers/{subscriber_id}/blocklist"],
      campaigns: ["POST /api/campaigns"],
      templates: ["POST /api/templates"],
    },
  },
  kit: {
    docs: ["https://developers.kit.com/"],
    read: {
      subscribers: ["GET /v4/subscribers"],
      lists: ["GET /v4/forms"],
      tags: ["GET /v4/tags"],
      "custom fields": ["GET /v4/custom_fields"],
      campaigns: ["GET /v4/broadcasts"],
      automations: ["GET /v4/sequences"],
    },
    write: {
      subscribers: ["POST /v4/subscribers"],
      lists: ["POST /v4/forms"],
      tags: ["POST /v4/tags", "POST /v4/tags/{tag_id}/subscribers"],
      "custom fields": ["POST /v4/custom_fields"],
      campaigns: ["POST /v4/broadcasts"],
      automations: ["POST /v4/sequences"],
    },
  },
  klaviyo: {
    sourceAuth: [
      "Use a Klaviyo private API key with profiles:read, lists:read, segments:read, campaigns:read, templates:read, and flows:read.",
      "Send Authorization: Klaviyo-API-Key <key> plus a current revision header.",
    ],
    destinationAuth: [
      "Use a Klaviyo private API key with write scopes for the object types approved by the dry-run report.",
      "Write drafts/disabled resources first; do not activate campaigns or flows during import.",
    ],
    docs: ["https://developers.klaviyo.com/en/reference/api_overview"],
    read: {
      subscribers: ["GET https://a.klaviyo.com/api/profiles?additional-fields[profile]=subscriptions"],
      lists: ["GET https://a.klaviyo.com/api/lists", "GET https://a.klaviyo.com/api/lists/{id}/profiles"],
      segments: ["GET https://a.klaviyo.com/api/segments", "GET https://a.klaviyo.com/api/segments/{id}/profiles"],
      "custom fields": ["GET https://a.klaviyo.com/api/profiles"],
      suppressions: ["GET https://a.klaviyo.com/api/profiles?additional-fields[profile]=subscriptions"],
      campaigns: ["GET https://a.klaviyo.com/api/campaigns?filter=equals(messages.channel,'email')"],
      templates: ["GET https://a.klaviyo.com/api/templates?additional-fields[template]=definition"],
      automations: ["GET https://a.klaviyo.com/api/flows", "GET https://a.klaviyo.com/api/flows/{id}/flow-actions"],
    },
    write: {
      subscribers: ["POST https://a.klaviyo.com/api/profile-import"],
      lists: ["POST https://a.klaviyo.com/api/lists", "POST https://a.klaviyo.com/api/lists/{id}/relationships/profiles"],
      segments: ["POST https://a.klaviyo.com/api/segments"],
      "custom fields": ["PATCH https://a.klaviyo.com/api/profiles/{id}"],
      suppressions: ["POST https://a.klaviyo.com/api/profile-suppression-bulk-create-jobs"],
      campaigns: ["POST https://a.klaviyo.com/api/campaigns"],
      templates: ["POST https://a.klaviyo.com/api/templates"],
      automations: ["POST https://a.klaviyo.com/api/flows"],
    },
    notes: {
      campaigns: [
        "Campaign writes require Klaviyo-specific audience/message/template relationship mapping; generic draft shells are review-only until that mapping is explicit.",
      ],
      templates: [
        "Template migration requires portable HTML/text. Preserve Klaviyo editor definitions as metadata and review/rebuild native blocks before writing.",
      ],
      automations: [
        "Flow writes require encoded definition, temporary IDs, action/message relationships, and disabled-state handling; generic automation payloads are not safe.",
      ],
    },
  },
  loops: {
    docs: ["https://loops.so/docs/api-reference"],
    read: {
      subscribers: ["GET /v1/contacts/find"],
      lists: ["GET /v1/lists"],
      segments: ["GET /v1/audience-segments?perPage=10"],
      "custom fields": ["GET /v1/contacts/properties"],
      campaigns: ["GET /v1/campaigns?perPage=10"],
      templates: ["GET /v1/transactional-emails?perPage=10"],
    },
    write: {
      subscribers: ["POST /v1/contacts/create", "PUT /v1/contacts/update"],
      "custom fields": ["PUT /v1/contacts/update"],
      campaigns: ["POST /v1/campaigns"],
      templates: ["POST /v1/transactional-emails"],
    },
    notes: {
      subscribers: ["Find Contact requires email or userId and is not a full subscriber export endpoint."],
      lists: ["Mailing list inventory is readable, but live validation returned 405 for POST /v1/lists; do not claim list creation/import until a supported write route is confirmed."],
      segments: ["Audience segment listing is useful for inventory; review filter parity before recreating in another platform."],
      campaigns: ["Loops content API endpoints are beta; create drafts and review before activation."],
      templates: ["Loops transactional email endpoints are beta; review LMX/content parity before activation."],
    },
  },
  mailchimp: {
    docs: ["https://mailchimp.com/developer/marketing/api/"],
    read: {
      subscribers: ["GET /lists/{list_id}/members"],
      lists: ["GET /lists"],
      tags: ["GET /lists/{list_id}/tag-search", "GET /lists/{list_id}/members/{subscriber_hash}/tags"],
      segments: ["GET /lists/{list_id}/segments", "GET /lists/{list_id}/segments/{segment_id}/members"],
      "custom fields": ["GET /lists/{list_id}/merge-fields"],
      suppressions: ["GET /lists/{list_id}/members?status=unsubscribed", "GET /lists/{list_id}/members?status=cleaned"],
      campaigns: ["GET /campaigns", "GET /campaigns/{campaign_id}/content"],
      templates: ["GET /templates", "GET /templates/{template_id}/default-content"],
      automations: ["GET /automations", "GET /customer-journeys/journeys"],
    },
    write: {
      subscribers: ["PUT /lists/{list_id}/members/{subscriber_hash}", "PATCH /lists/{list_id}/members/{subscriber_hash}"],
      lists: ["POST /lists"],
      tags: ["POST /lists/{list_id}/members/{subscriber_hash}/tags"],
      segments: ["POST /lists/{list_id}/segments", "POST /lists/{list_id}/segments/{segment_id}/members"],
      "custom fields": ["POST /lists/{list_id}/merge-fields"],
      suppressions: ["PATCH /lists/{list_id}/members/{subscriber_hash}"],
      campaigns: ["POST /campaigns", "PUT /campaigns/{campaign_id}/content"],
      templates: ["POST /templates"],
    },
    notes: {
      templates: [
        "Template create accepts Classic HTML templates. Provider-native block definitions must be rendered or rebuilt before writing.",
      ],
      automations: ["Mailchimp can trigger an existing Customer Journey step, but it does not expose full journey graph import."],
    },
  },
  mailersend: {
    docs: ["https://developers.mailersend.com/api/v1"],
    read: {
      subscribers: ["GET /v1/recipients"],
      suppressions: ["GET /v1/suppressions"],
      templates: ["GET /v1/templates"],
    },
    write: {
      subscribers: ["POST /v1/recipients"],
      suppressions: ["POST /v1/suppressions"],
      templates: ["POST /v1/templates"],
    },
  },
  mailerlite: {
    docs: ["https://developers.mailerlite.com/docs"],
    read: {
      subscribers: ["GET /api/subscribers"],
      lists: ["GET /api/groups"],
      segments: ["GET /api/segments"],
      "custom fields": ["GET /api/fields"],
      suppressions: ["GET /api/subscribers?filter[status]=unsubscribed"],
      campaigns: ["GET /api/campaigns"],
      automations: ["GET /api/automations"],
    },
    write: {
      subscribers: ["POST /api/subscribers"],
      lists: ["POST /api/groups"],
      segments: ["POST /api/segments"],
      "custom fields": ["POST /api/fields"],
      suppressions: ["POST /api/subscribers/{subscriber_id}/forget", "PATCH /api/subscribers/{subscriber_id}"],
      campaigns: ["POST /api/campaigns"],
      automations: ["POST /api/automations"],
    },
  },
  mailgun: {
    docs: ["https://documentation.mailgun.com/docs/mailgun/api-reference/"],
    read: {
      subscribers: ["GET /v3/lists/{mailing_list}/members"],
      lists: ["GET /v3/lists"],
      "custom fields": ["GET /v3/lists/{mailing_list}/members/{member_address}"],
      suppressions: ["GET /v3/{domain}/suppressions/unsubscribes", "GET /v3/{domain}/suppressions/bounces", "GET /v3/{domain}/suppressions/complaints"],
      templates: ["GET /v3/{domain}/templates"],
    },
    write: {
      subscribers: ["POST /v3/lists/{mailing_list}/members"],
      lists: ["POST /v3/lists"],
      "custom fields": ["PUT /v3/lists/{mailing_list}/members/{member_address}"],
      suppressions: ["POST /v3/{domain}/suppressions/unsubscribes", "POST /v3/{domain}/suppressions/bounces", "POST /v3/{domain}/suppressions/complaints"],
      templates: ["POST /v3/{domain}/templates"],
    },
  },
  mailjet: {
    docs: ["https://dev.mailjet.com/email/reference/overview/"],
    read: {
      subscribers: ["GET /v3/REST/contact"],
      lists: ["GET /v3/REST/contactslist"],
      "custom fields": ["GET /v3/REST/contactmetadata"],
      suppressions: ["GET /v3/REST/contact?IsExcludedFromCampaigns=true"],
      campaigns: ["GET /v3/REST/campaign"],
      templates: ["GET /v3/REST/template"],
    },
    write: {
      subscribers: ["POST /v3/REST/contact", "POST /v3/REST/contactslist/{list_id}/managemanycontacts"],
      lists: ["POST /v3/REST/contactslist"],
      "custom fields": ["POST /v3/REST/contactmetadata"],
      suppressions: ["PUT /v3/REST/contact/{contact_id}"],
      campaigns: ["POST /v3/REST/campaign"],
      templates: ["POST /v3/REST/template"],
    },
  },
  mailtrap: {
    docs: ["https://api-docs.mailtrap.io/"],
    read: {
      subscribers: ["GET /api/accounts/{account_id}/contacts"],
      lists: ["GET /api/accounts/{account_id}/contact_lists"],
      "custom fields": ["GET /api/accounts/{account_id}/contact_fields"],
      suppressions: ["GET /api/accounts/{account_id}/suppressions"],
      templates: ["GET /api/accounts/{account_id}/email_templates"],
    },
    write: {
      subscribers: ["POST /api/accounts/{account_id}/contacts"],
      lists: ["POST /api/accounts/{account_id}/contact_lists"],
      "custom fields": ["POST /api/accounts/{account_id}/contact_fields"],
      suppressions: ["POST /api/accounts/{account_id}/suppressions"],
      templates: ["POST /api/accounts/{account_id}/email_templates"],
    },
  },
  mautic: {
    docs: ["https://developer.mautic.org/"],
    read: {
      subscribers: ["GET /api/contacts"],
      lists: ["GET /api/segments"],
      segments: ["GET /api/segments"],
      tags: ["GET /api/tags"],
      "custom fields": ["GET /api/fields/contact"],
      suppressions: ["GET /api/contacts/{contact_id}/dnc"],
      campaigns: ["GET /api/emails"],
      templates: ["GET /api/emails"],
      automations: ["GET /api/campaigns"],
    },
    write: {
      subscribers: ["POST /api/contacts/new", "PATCH /api/contacts/{contact_id}/edit"],
      lists: ["POST /api/segments/new"],
      segments: ["POST /api/segments/new"],
      tags: ["POST /api/tags/new"],
      "custom fields": ["POST /api/fields/contact/new"],
      suppressions: ["POST /api/contacts/{contact_id}/dnc/add"],
      campaigns: ["POST /api/emails/new"],
      templates: ["POST /api/emails/new"],
      automations: ["POST /api/campaigns/new"],
    },
  },
  moosend: {
    docs: ["https://moosend.com/api/"],
    read: {
      subscribers: ["GET /v3/lists/{mailing_list_id}/subscribers/{format}"],
      lists: ["GET /v3/lists/{format}"],
      segments: ["GET /v3/lists/{mailing_list_id}/segments/{format}"],
      tags: ["GET /v3/lists/{mailing_list_id}/subscribers/{format}"],
      "custom fields": ["GET /v3/lists/{mailing_list_id}/customfields/{format}"],
      campaigns: ["GET /v3/campaigns/{format}"],
    },
    write: {
      subscribers: ["POST /v3/subscribers/{mailing_list_id}/subscribe.{format}"],
      lists: ["POST /v3/lists/create.{format}"],
      segments: ["POST /v3/lists/{mailing_list_id}/segments/create.{format}"],
      tags: ["POST /v3/subscribers/{mailing_list_id}/update.{format}"],
      "custom fields": ["POST /v3/lists/{mailing_list_id}/customfields/create.{format}"],
      campaigns: ["POST /v3/campaigns/create.{format}"],
    },
  },
  omnisend: {
    docs: ["https://api-docs.omnisend.com/"],
    read: {
      subscribers: ["GET /v5/contacts"],
      tags: ["GET /v5/contacts"],
      "custom fields": ["GET /v5/contacts"],
      segments: ["GET /v3/segments"],
      campaigns: ["GET /v3/campaigns"],
      templates: ["GET /v3/templates"],
    },
    write: {
      subscribers: ["POST /v5/contacts", "PATCH /v5/contacts/{contact_id}"],
      tags: ["PATCH /v5/contacts/{contact_id}"],
      "custom fields": ["PATCH /v5/contacts/{contact_id}"],
      segments: ["POST /v3/segments"],
      campaigns: ["POST /v3/campaigns"],
      templates: ["POST /v3/templates"],
    },
  },
  postmark: {
    docs: ["https://postmarkapp.com/developer/api/overview"],
    read: {
      suppressions: ["GET /message-streams/{stream_id}/suppressions"],
      templates: ["GET /templates"],
    },
    write: {
      suppressions: ["POST /message-streams/{stream_id}/suppressions"],
      templates: ["POST /templates"],
    },
  },
  resend: {
    docs: ["https://resend.com/docs/api-reference/introduction"],
    read: {
      subscribers: ["GET /audiences/{audience_id}/contacts"],
      segments: ["GET /audiences/{audience_id}/segments"],
      tags: ["GET /audiences/{audience_id}/contacts"],
      "custom fields": ["GET /audiences/{audience_id}/contacts"],
      campaigns: ["GET /broadcasts"],
      templates: ["GET /templates"],
      automations: ["GET /automations"],
    },
    write: {
      subscribers: ["POST /audiences/{audience_id}/contacts", "PATCH /audiences/{audience_id}/contacts/{contact_id}"],
      segments: ["POST /audiences/{audience_id}/segments"],
      tags: ["PATCH /audiences/{audience_id}/contacts/{contact_id}"],
      "custom fields": ["PATCH /audiences/{audience_id}/contacts/{contact_id}"],
      campaigns: ["POST /broadcasts"],
      templates: ["POST /templates"],
      automations: ["POST /automations"],
    },
  },
  sender: {
    docs: ["https://www.sender.net/api/"],
    read: {
      subscribers: ["GET /v2/subscribers"],
      lists: ["GET /v2/groups"],
      segments: ["GET /v2/segments"],
      "custom fields": ["GET /v2/custom-fields"],
      campaigns: ["GET /v2/campaigns"],
      automations: ["GET /v2/automations"],
    },
    write: {
      subscribers: ["POST /v2/subscribers", "PATCH /v2/subscribers/{subscriber_id}"],
      lists: ["POST /v2/groups"],
      segments: ["POST /v2/segments"],
      "custom fields": ["POST /v2/custom-fields"],
      campaigns: ["POST /v2/campaigns"],
      automations: ["POST /v2/automations"],
    },
  },
  sendpulse: {
    docs: ["https://sendpulse.com/integrations/api"],
    read: {
      subscribers: ["GET /addressbooks/{book_id}/emails"],
      lists: ["GET /addressbooks"],
      "custom fields": ["GET /addressbooks/{book_id}/variables"],
      suppressions: ["GET /blacklist"],
      campaigns: ["GET /campaigns"],
    },
    write: {
      subscribers: ["POST /addressbooks/{book_id}/emails"],
      lists: ["POST /addressbooks"],
      "custom fields": ["POST /addressbooks/{book_id}/variables"],
      suppressions: ["POST /blacklist"],
      campaigns: ["POST /campaigns"],
    },
  },
  sendgrid: {
    docs: ["https://www.twilio.com/docs/sendgrid/api-reference"],
    read: {
      subscribers: ["GET /v3/marketing/contacts"],
      lists: ["GET /v3/marketing/lists"],
      segments: ["GET /v3/marketing/segments"],
      "custom fields": ["GET /v3/marketing/field_definitions"],
      suppressions: ["GET /v3/suppression/unsubscribes", "GET /v3/suppression/bounces", "GET /v3/suppression/spam_reports"],
      campaigns: ["GET /v3/marketing/singlesends"],
      templates: ["GET /v3/designs", "GET /v3/templates"],
      automations: ["GET /v3/marketing/automations"],
    },
    write: {
      subscribers: ["PUT /v3/marketing/contacts"],
      lists: ["POST /v3/marketing/lists"],
      segments: ["POST /v3/marketing/segments"],
      "custom fields": ["POST /v3/marketing/field_definitions"],
      suppressions: ["POST /v3/asm/suppressions/global", "DELETE /v3/asm/suppressions/global/{email}"],
      campaigns: ["POST /v3/marketing/singlesends"],
      templates: ["POST /v3/designs", "POST /v3/templates"],
      automations: ["POST /v3/marketing/automations"],
    },
  },
  "shopify-email": {
    docs: ["https://shopify.dev/docs/api/admin-graphql"],
    read: {
      subscribers: ["POST /admin/api/{version}/graphql.json query customers"],
      segments: ["POST /admin/api/{version}/graphql.json query segments"],
      tags: ["POST /admin/api/{version}/graphql.json query customers.tags"],
      "custom fields": ["POST /admin/api/{version}/graphql.json query customer.metafields"],
      suppressions: ["POST /admin/api/{version}/graphql.json query customer.emailMarketingConsent"],
    },
    write: {
      subscribers: ["POST /admin/api/{version}/graphql.json mutation customerCreate/customerUpdate"],
      segments: ["POST /admin/api/{version}/graphql.json mutation segmentCreate"],
      tags: ["POST /admin/api/{version}/graphql.json mutation tagsAdd/tagsRemove"],
      "custom fields": ["POST /admin/api/{version}/graphql.json mutation metafieldsSet"],
      suppressions: ["POST /admin/api/{version}/graphql.json mutation customerEmailMarketingConsentUpdate"],
    },
  },
  "zoho-campaigns": {
    docs: ["https://www.zoho.com/campaigns/help/developers/"],
    read: {
      subscribers: ["GET /api/v1.1/listsubdetails"],
      lists: ["GET /api/v1.1/getmailinglists"],
      segments: ["GET /api/v1.1/getsegments"],
      "custom fields": ["GET /api/v1.1/getcustomfields"],
      campaigns: ["GET /api/v1.1/recentcampaigns"],
      automations: ["GET /api/v1.1/getworkflows"],
    },
    write: {
      subscribers: ["POST /api/v1.1/json/listsubscribe", "POST /api/v1.1/json/listsubupdate"],
      lists: ["POST /api/v1.1/json/createlist"],
      segments: ["POST /api/v1.1/json/createsegment"],
      "custom fields": ["POST /api/v1.1/json/createcustomfield"],
      campaigns: ["POST /api/v1.1/json/createcampaign"],
      automations: ["POST /api/v1.1/json/createworkflow"],
    },
  },
  sequenzy: {
    docs: ["Sequenzy API and workspace operations"],
    read: {
      subscribers: ["GET /api/v1/subscribers"],
      lists: ["GET /api/v1/lists"],
      tags: ["GET /api/v1/tags"],
      segments: ["GET /api/v1/segments"],
      "custom fields": ["GET /api/v1/subscribers"],
      campaigns: ["GET /api/v1/campaigns"],
      templates: ["GET /api/v1/templates"],
      automations: ["GET /api/v1/sequences"],
    },
    write: {
      subscribers: ["POST add_subscriber", "PATCH update_subscriber"],
      lists: ["POST create_list", "POST add_subscribers_to_list"],
      tags: ["POST create_tag"],
      segments: ["POST create_segment"],
      "custom fields": ["PATCH update_subscriber.customAttributes"],
      suppressions: ["PATCH update_subscriber.status"],
      campaigns: ["POST create_campaign"],
      templates: ["POST create_template"],
      automations: ["POST create_sequence", "POST insert_sequence_step"],
    },
    notes: {
      suppressions: ["No standalone suppression export route is registered; use subscriber status only after review."],
      automations: [
        "Use Sequenzy MCP create_sequence or insert_sequence_step for sequence writes; raw REST sequence creation does not preserve delays. Keep sequences in draft and review branch logic before activation.",
      ],
    },
  },
};

function operationEndpoints(
  provider: ProviderCoverage,
  group: CanonicalGroup,
  mode: "read" | "write",
): EndpointReference[] {
  const template = providerEndpointTemplates[provider.slug];
  const operations = template?.[mode]?.[group] ?? [];
  const docs = template?.docs?.[0] ?? provider.docs;

  return operations.map((operation) => {
    const [method, ...pathParts] = operation.split(" ");
    const path = pathParts.join(" ");
    const verb = mode === "read" ? "Read" : "Write or stage";
    return endpoint(
      method as EndpointReference["method"],
      path,
      `${verb} ${group} ${mode === "read" ? "from" : "in"} ${provider.name}.`,
      docs,
      undefined,
      template?.notes?.[group],
    );
  });
}

function providerDocs(provider: ProviderCoverage): string[] {
  return providerEndpointTemplates[provider.slug]?.docs ?? [provider.docs];
}

function providerAuth(provider: ProviderCoverage, mode: "source" | "destination"): string[] {
  const template = providerEndpointTemplates[provider.slug];
  return mode === "source"
    ? [...(template?.sourceAuth ?? []), provider.connect]
    : [...(template?.destinationAuth ?? []), provider.connect];
}

function sourceReviewGroups(provider: ProviderCoverage): Set<string> {
  const review = new Set(provider.sourceNeedsReview ?? []);

  if (provider.mode === "Partial automated adapter") {
    for (const group of DEFAULT_PARTIAL_REVIEW_GROUPS) {
      review.add(group);
    }
  }

  return review;
}

const klaviyoRead = {
  profiles: endpoint(
    "GET",
    "https://a.klaviyo.com/api/profiles?additional-fields[profile]=subscriptions",
    "Read profiles, consent, custom properties, suppression timestamps, and subscription state.",
    `${KLAVIYO_API}/get_profiles`,
    ["profiles:read"],
    ["Use cursor pagination. Request subscriptions so suppression and marketing consent travel with the profile."],
  ),
  lists: endpoint(
    "GET",
    "https://a.klaviyo.com/api/lists",
    "Read Klaviyo lists.",
    `${KLAVIYO_API}/get_lists`,
    ["lists:read"],
  ),
  listProfiles: endpoint(
    "GET",
    "https://a.klaviyo.com/api/lists/{id}/profiles?additional-fields[profile]=subscriptions",
    "Read list membership and member profile data.",
    `${KLAVIYO_API}/get_profiles_for_list`,
    ["lists:read", "profiles:read"],
  ),
  segments: endpoint(
    "GET",
    "https://a.klaviyo.com/api/segments",
    "Read saved segments.",
    `${KLAVIYO_API}/get_segments`,
    ["segments:read"],
  ),
  segmentProfiles: endpoint(
    "GET",
    "https://a.klaviyo.com/api/segments/{id}/profiles?additional-fields[profile]=subscriptions",
    "Snapshot segment membership for review or static import.",
    `${KLAVIYO_API}/get_profiles_for_segment`,
    ["segments:read", "profiles:read"],
  ),
  tags: endpoint(
    "GET",
    "https://a.klaviyo.com/api/tags",
    "Read Klaviyo tags used on lists, segments, campaigns, and flows.",
    `${KLAVIYO_API}/get_tags`,
    ["tags:read"],
  ),
  campaigns: endpoint(
    "GET",
    "https://a.klaviyo.com/api/campaigns?filter=equals(messages.channel,'email')",
    "Read email campaigns. Klaviyo requires a channel filter.",
    `${KLAVIYO_API}/get_campaigns`,
    ["campaigns:read"],
  ),
  templates: endpoint(
    "GET",
    "https://a.klaviyo.com/api/templates?additional-fields[template]=definition",
    "Read templates, including drag-and-drop definitions where available.",
    `${KLAVIYO_API}/get_templates`,
    ["templates:read"],
  ),
  template: endpoint(
    "GET",
    "https://a.klaviyo.com/api/templates/{id}?additional-fields[template]=definition",
    "Read a single template with HTML/text/definition detail.",
    `${KLAVIYO_API}/get_template`,
    ["templates:read"],
  ),
  flows: endpoint(
    "GET",
    "https://a.klaviyo.com/api/flows",
    "Read flow inventory and high-level trigger/status metadata.",
    `${KLAVIYO_API}/get_flows`,
    ["flows:read"],
  ),
  flowActions: endpoint(
    "GET",
    "https://a.klaviyo.com/api/flows/{id}/flow-actions",
    "Read actions inside a flow, such as time delays and send-email steps.",
    `${KLAVIYO_API}/get_actions_for_flow`,
    ["flows:read"],
  ),
  flowMessages: endpoint(
    "GET",
    "https://a.klaviyo.com/api/flow-actions/{id}/flow-messages",
    "Read messages associated with a flow action.",
    `${KLAVIYO_API}/get_flow_action_messages`,
    ["flows:read"],
  ),
  flowMessageTemplate: endpoint(
    "GET",
    "https://a.klaviyo.com/api/flow-messages/{id}/template",
    "Read the template linked to a flow message.",
    `${KLAVIYO_API}/get_template_for_flow_message`,
    ["templates:read"],
  ),
};

const mailchimpWrite = {
  lists: endpoint(
    "GET",
    "/lists",
    "Find the destination audience, or confirm whether a new audience is needed.",
    `${MAILCHIMP_API}/lists/`,
  ),
  addList: endpoint("POST", "/lists", "Create a new audience if the migration requires one.", `${MAILCHIMP_API}/lists/`),
  memberUpsert: endpoint(
    "PUT",
    "/lists/{list_id}/members/{subscriber_hash}",
    "Add or update a contact by lowercase MD5 email hash.",
    `${MAILCHIMP_API}/lists/`,
  ),
  memberPatch: endpoint(
    "PATCH",
    "/lists/{list_id}/members/{subscriber_hash}",
    "Update contact status, merge fields, tags, or marketing permissions.",
    `${MAILCHIMP_API}/lists/`,
  ),
  mergeFields: endpoint("POST", "/lists/{list_id}/merge-fields", "Create merge fields for Klaviyo custom properties.", `${MAILCHIMP_API}/lists/`),
  tags: endpoint(
    "POST",
    "/lists/{list_id}/members/{subscriber_hash}/tags",
    "Apply Klaviyo tags to a Mailchimp audience member.",
    `${MAILCHIMP_API}/lists/`,
  ),
  interestCategories: endpoint(
    "POST",
    "/lists/{list_id}/interest-categories",
    "Create Mailchimp interest categories when Klaviyo lists need group-style organization.",
    `${MAILCHIMP_API}/lists/`,
  ),
  interests: endpoint(
    "POST",
    "/lists/{list_id}/interest-categories/{interest_category_id}/interests",
    "Create interests inside an interest category.",
    `${MAILCHIMP_API}/lists/`,
  ),
  segments: endpoint("POST", "/lists/{list_id}/segments", "Create a saved segment or static segment.", `${MAILCHIMP_API}/lists/`),
  segmentMembers: endpoint(
    "POST",
    "/lists/{list_id}/segments/{segment_id}/members",
    "Add a member to a static segment.",
    `${MAILCHIMP_API}/lists/`,
  ),
  segmentBatch: endpoint(
    "POST",
    "/lists/{list_id}/segments/{segment_id}",
    "Batch add or remove members for a static segment.",
    `${MAILCHIMP_API}/lists/`,
  ),
  templates: endpoint("POST", "/templates", "Create a Classic template from Klaviyo HTML.", `${MAILCHIMP_API}/templates/`),
  campaigns: endpoint("POST", "/campaigns", "Create a draft campaign shell.", `${MAILCHIMP_API}/campaigns/`),
  campaignContent: endpoint(
    "PUT",
    "/campaigns/{campaign_id}/content",
    "Set draft campaign HTML/plain-text/template content.",
    `${MAILCHIMP_API}/campaigns/`,
  ),
  journeyTrigger: endpoint(
    "POST",
    "/customer-journeys/journeys/{journey_id}/steps/{step_id}/actions/trigger",
    "Trigger an existing Customer Journey API step for a contact.",
    `${MAILCHIMP_API}/customer-journeys-journeys-steps-actions/`,
    undefined,
    ["This triggers a prebuilt journey step. It does not create or import a full automation graph."],
  ),
};

const klaviyoToMailchimp: RouteReference = {
  referenceVersion: "/v1",
  from: "klaviyo",
  to: "mailchimp",
  lastVerified: VERIFIED,
  sourceAuth: [
    "Create a Klaviyo private API key with profiles:read, lists:read, segments:read, campaigns:read, templates:read, and flows:read.",
    "Send Authorization: Klaviyo-API-Key <key>, accept: application/vnd.api+json, and a current revision header.",
  ],
  destinationAuth: [
    "Use a Mailchimp Marketing API key or OAuth token with audience, campaign, template, and automation-flow permissions for the target account.",
    "Use the account data center in the base URL: https://<dc>.api.mailchimp.com/3.0.",
  ],
  sourceDocs: [
    `${KLAVIYO_API}/api_overview`,
    `${KLAVIYO_API}/get_profiles`,
    `${KLAVIYO_API}/get_lists`,
    `${KLAVIYO_API}/get_segments`,
    `${KLAVIYO_API}/get_campaigns`,
    `${KLAVIYO_API}/get_templates`,
    `${KLAVIYO_API}/get_flows`,
  ],
  destinationDocs: [
    `${MAILCHIMP_API}/lists/`,
    `${MAILCHIMP_API}/campaigns/`,
    `${MAILCHIMP_API}/templates/`,
    `${MAILCHIMP_API}/customer-journeys-journeys-steps-actions/`,
  ],
  manualAlways: [
    "Sender reputation, domain authentication, and warmup do not migrate. Rebuild SPF, DKIM, DMARC, tracking domains, and warmup in Mailchimp.",
    "Historical reporting, revenue attribution, A/B test history, and already-running automation state remain in Klaviyo.",
    "Do not send or activate imported Mailchimp campaigns, segments, or journeys until counts and suppression handling are reviewed.",
  ],
  objectReferences: [
    {
      group: "subscribers",
      support: "migrate",
      decision: "Read Klaviyo profiles and upsert Mailchimp audience members.",
      source: {
        provider: "Klaviyo",
        objects: ["profiles", "subscriptions", "list memberships", "segment memberships"],
        read: [klaviyoRead.profiles, klaviyoRead.lists, klaviyoRead.listProfiles],
        notes: [
          "Use profile email as the identity key. Keep Klaviyo profile id as externalId metadata.",
          "Request subscription fields so unsubscribed/suppressed contacts are not reactivated accidentally.",
        ],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["audience member", "merge fields", "marketing permissions"],
        write: [mailchimpWrite.lists, mailchimpWrite.mergeFields, mailchimpWrite.memberUpsert, mailchimpWrite.memberPatch],
        notes: [
          "Subscriber hash is the MD5 of lowercase email.",
          "Set status/status_if_new from Klaviyo consent. Do not convert suppressed profiles to subscribed.",
        ],
      },
      mapping: [
        "Klaviyo profile.id -> Mailchimp member external_id or note/merge field.",
        "Klaviyo email, phone_number, first_name, last_name -> Mailchimp email_address, merge_fields, sms/phone merge field if used.",
        "Klaviyo properties -> Mailchimp merge fields. Create missing merge fields first; flatten nested JSON to namespaced strings.",
        "Klaviyo subscriptions.email.marketing state -> Mailchimp status, marketing_permissions, and suppression review.",
      ],
      review: ["Confirm GDPR/marketing permission fields per audience before setting subscribed status."],
    },
    {
      group: "lists",
      support: "review",
      decision: "Klaviyo lists can become Mailchimp audiences, interests, tags, or static segments depending on account strategy.",
      source: {
        provider: "Klaviyo",
        objects: ["lists", "list profile membership"],
        read: [klaviyoRead.lists, klaviyoRead.listProfiles],
        notes: ["Klaviyo can have many lists. Mailchimp accounts often work best with one primary audience."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["audience", "interest category", "interest", "static segment"],
        write: [mailchimpWrite.lists, mailchimpWrite.addList, mailchimpWrite.interestCategories, mailchimpWrite.interests, mailchimpWrite.segments],
        notes: ["Do not create many Mailchimp audiences automatically unless the user approves that audience architecture."],
      },
      mapping: [
        "Primary Klaviyo list -> selected Mailchimp audience.",
        "Additional Klaviyo lists -> interests or static segments when using one-audience Mailchimp architecture.",
        "List membership -> interest membership, segment membership, or audience membership depending on chosen strategy.",
      ],
      review: ["Ask the user whether Mailchimp should use one audience with interests/tags or multiple audiences."],
    },
    {
      group: "segments",
      support: "review",
      decision: "Klaviyo segment membership can move; segment logic must be reviewed before recreation in Mailchimp.",
      source: {
        provider: "Klaviyo",
        objects: ["segments", "segment profile membership"],
        read: [klaviyoRead.segments, klaviyoRead.segmentProfiles],
        notes: ["Klaviyo segment definitions may depend on event history, predictive fields, ecommerce properties, or flow state."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["saved segment", "static segment", "segment members"],
        write: [mailchimpWrite.segments, mailchimpWrite.segmentMembers, mailchimpWrite.segmentBatch],
        notes: ["Static segments can be recreated from membership. Dynamic rule parity is not guaranteed."],
      },
      mapping: [
        "Klaviyo segment.id/name -> Mailchimp segment name plus source metadata.",
        "Segment member emails -> Mailchimp static segment members.",
        "Klaviyo rule/query -> sourceQuery metadata and manual Mailchimp rule translation when possible.",
      ],
      review: ["Flag any segment that uses event history, revenue, predictive analytics, or ecommerce data as manual rule rebuild."],
    },
    {
      group: "custom fields",
      support: "migrate",
      decision: "Klaviyo profile properties can become Mailchimp merge fields.",
      source: {
        provider: "Klaviyo",
        objects: ["profile properties"],
        read: [klaviyoRead.profiles],
        notes: ["Infer field names and scalar types from sampled profiles before creating Mailchimp merge fields."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["merge fields", "member merge_fields"],
        write: [mailchimpWrite.mergeFields, mailchimpWrite.memberUpsert, mailchimpWrite.memberPatch],
        notes: ["Mailchimp merge tags have naming and type constraints. Keep an original-field-name mapping table."],
      },
      mapping: [
        "Scalar Klaviyo properties -> Mailchimp merge fields.",
        "Arrays/objects -> JSON string or reviewed flattening strategy.",
        "Reserved Mailchimp fields -> prefixed custom merge fields to avoid collisions.",
      ],
      review: ["Review high-cardinality, nested, or sensitive fields before writing."],
    },
    {
      group: "suppressions",
      support: "review",
      decision: "Suppression state can be preserved as Mailchimp member status, but reasons and list-level suppressions need review.",
      source: {
        provider: "Klaviyo",
        objects: ["profile subscriptions", "email suppression data", "list suppressions"],
        read: [klaviyoRead.profiles, klaviyoRead.listProfiles, klaviyoRead.segmentProfiles],
        notes: ["Klaviyo exposes suppression-related data in the profile subscriptions object when requested."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["member status", "marketing permissions", "tags/notes for suppression reason"],
        write: [mailchimpWrite.memberUpsert, mailchimpWrite.memberPatch],
        notes: ["Mailchimp does not expose a direct import of every Klaviyo suppression reason. Preserve reason in metadata/tag/note if needed."],
      },
      mapping: [
        "Klaviyo unsubscribed/user-suppressed -> Mailchimp unsubscribed or non-subscribed, depending on consent policy.",
        "Hard bounce/invalid/spam reason -> do not mark subscribed; preserve as suppression metadata.",
        "List-specific suppression -> Mailchimp interest/segment-level review because audience status may be global.",
      ],
      review: ["Suppression import should run before any campaign or journey is activated."],
    },
    {
      group: "campaigns",
      support: "review",
      decision: "Klaviyo campaigns can be recreated as Mailchimp draft campaigns; historical sends and analytics stay in Klaviyo.",
      source: {
        provider: "Klaviyo",
        objects: ["campaigns", "campaign messages", "campaign templates"],
        read: [klaviyoRead.campaigns, klaviyoRead.templates, klaviyoRead.template],
        notes: ["Klaviyo requires a channel filter for campaign listing. Fetch linked message/template content before writing drafts."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["draft campaign", "campaign content", "template"],
        write: [mailchimpWrite.templates, mailchimpWrite.campaigns, mailchimpWrite.campaignContent],
        notes: ["Create drafts only. Never call send/schedule during migration."],
      },
      mapping: [
        "Klaviyo campaign name/subject/preheader -> Mailchimp campaign settings.",
        "Klaviyo HTML/text/template -> Mailchimp template or campaign content.",
        "Klaviyo audience targeting -> reviewed Mailchimp audience/segment selection.",
      ],
      review: ["Review merge tags, product blocks, coupons, and unsubscribe/footer content in each draft."],
    },
    {
      group: "templates",
      support: "review",
      decision: "Klaviyo HTML templates can become Mailchimp Classic templates; native editor parity needs review.",
      source: {
        provider: "Klaviyo",
        objects: ["templates", "template definitions", "template HTML/text"],
        read: [klaviyoRead.templates, klaviyoRead.template],
        notes: ["Use additional-fields[template]=definition to capture SYSTEM_DRAGGABLE definitions when available."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["Classic templates"],
        write: [mailchimpWrite.templates],
        notes: ["Mailchimp template create supports Classic templates. Drag-and-drop/native blocks may not round-trip."],
      },
      mapping: [
        "Klaviyo CODE/USER_DRAGGABLE HTML -> Mailchimp template HTML.",
        "Klaviyo SYSTEM_DRAGGABLE definition -> preserve as metadata and render/rebuild if no HTML parity exists.",
        "Klaviyo variables/blocks -> Mailchimp merge tags and reviewed content blocks.",
      ],
      review: ["Run Litmus/manual preview checks for responsive behavior and unsubscribe/footer compliance."],
    },
  ],
  blocked: [
    {
      group: "automations",
      support: "blocked",
      decision: "Klaviyo flows can be inventoried, but Mailchimp does not expose a general API to create/import full Customer Journey automation graphs.",
      source: {
        provider: "Klaviyo",
        objects: ["flows", "flow actions", "flow messages", "flow message templates"],
        read: [klaviyoRead.flows, klaviyoRead.flowActions, klaviyoRead.flowMessages, klaviyoRead.flowMessageTemplate],
        notes: ["This is enough to inventory triggers, delays, branches, and email content for a rebuild plan."],
      },
      destination: {
        provider: "Mailchimp",
        objects: ["existing Customer Journey API trigger step only"],
        write: [mailchimpWrite.journeyTrigger],
        notes: [
          "The trigger endpoint can fire a contact into an already-built journey step.",
          "It does not create journeys, branches, waits, or email graph structure from Klaviyo flow JSON.",
        ],
      },
      mapping: [
        "Klaviyo flow/action/message graph -> manual rebuild checklist.",
        "Flow emails -> Mailchimp templates/campaign drafts for reuse.",
        "Trigger and branch conditions -> notes for a human to rebuild in Mailchimp Customer Journey builder.",
      ],
      review: ["Keep Klaviyo flows live until rebuilt, tested, and activated in Mailchimp."],
    },
  ],
};

const routeReferences: Record<string, RouteReference> = {
  "klaviyo->mailchimp": klaviyoToMailchimp,
};

export function getRouteReference(fromSlug: string, toSlug: string): RouteReference | undefined {
  return routeReferences[`${fromSlug}->${toSlug}`];
}

export function buildRouteReference(from: ProviderCoverage, to: ProviderCoverage): RouteReference {
  const exact = getRouteReference(from.slug, to.slug);
  if (exact) {
    return exact;
  }

  const importable = new Set(to.destinationGroups ?? to.supportedGroups);
  const review = new Set(to.destinationNeedsReview ?? []);
  const sourceReview = sourceReviewGroups(from);
  const objectReferences = canonicalGroups
    .filter((group) => from.supportedGroups.includes(group) && importable.has(group))
    .map((group): ObjectMigrationReference => {
      const sourceRead = operationEndpoints(from, group, "read");
      const destinationWrite = operationEndpoints(to, group, "write");
      const hasEndpointGap = sourceRead.length === 0 || destinationWrite.length === 0;
      const needsSourceReview = sourceReview.has(group);
      const needsDestinationReview = review.has(group);

      return {
        group,
        support: needsSourceReview || needsDestinationReview || hasEndpointGap ? "review" : "migrate",
        decision: hasEndpointGap
          ? `${from.name} and ${to.name} coverage allows ${group}, but one side needs endpoint verification before writes.`
          : needsSourceReview || needsDestinationReview
            ? `${from.name} and ${to.name} expose ${group}, but this route requires review before writes or activation.`
          : `${from.name} exposes ${group}; ${to.name} exposes destination endpoints for ${group}.`,
        source: {
          provider: from.name,
          objects: [group],
          read: sourceRead,
          notes: [
            ...(sourceRead.length === 0 ? [`No endpoint-level source read is registered for ${group}; verify ${from.name} docs before promising automation.`] : []),
            from.limitations,
          ].filter(Boolean),
        },
        destination: {
          provider: to.name,
          objects: [group],
          write: destinationWrite,
          notes: [
            ...(destinationWrite.length === 0 ? [`No endpoint-level destination write is registered for ${group}; keep as staged/manual until verified.`] : []),
            to.destinationLimitations ?? to.limitations,
          ].filter(Boolean),
        },
        mapping: [from.mapping, to.mapping],
        review: [
          ...(needsSourceReview ? [`Review ${group} exported from ${from.name}; this source coverage is partial or permission-dependent.`] : []),
          ...(needsDestinationReview ? [`Review ${group} before activation in ${to.name}.`] : []),
          ...(hasEndpointGap ? [`Endpoint coverage for ${group} is incomplete; do not execute writes until confirmed.`] : []),
        ],
      };
    });

  const blocked = canonicalGroups
    .filter((group) => from.supportedGroups.includes(group) && !importable.has(group))
    .map((group): ObjectMigrationReference => ({
      group,
      support: "blocked",
      decision: `${to.name} does not expose ${group} import/write support in mailexodus coverage.`,
      source: {
        provider: from.name,
        objects: [group],
        read: operationEndpoints(from, group, "read"),
        notes: [from.limitations].filter(Boolean),
      },
      destination: {
        provider: to.name,
        objects: [],
        write: [],
        notes: [`No destination endpoint is registered for ${group}.`],
      },
      mapping: [`Keep ${group} in the manual rebuild report.`],
      review: [`Confirm current ${to.name} API support before promising ${group} migration.`],
    }));

  return {
    referenceVersion: "/v1",
    from: from.slug,
    to: to.slug,
    lastVerified: VERIFIED,
    sourceAuth: providerAuth(from, "source"),
    destinationAuth: providerAuth(to, "destination"),
    objectReferences,
    blocked,
    manualAlways: [
      "Sender reputation, authentication, warmup, historical analytics, A/B tests, and in-flight automation state do not migrate.",
    ],
    sourceDocs: providerDocs(from),
    destinationDocs: providerDocs(to),
  };
}

export function findObjectReference(reference: RouteReference, group: string): ObjectMigrationReference | undefined {
  return [...reference.objectReferences, ...reference.blocked].find((item) => item.group === group);
}

export function summarizeEndpoints(endpoints: EndpointReference[]): string {
  if (endpoints.length === 0) {
    return "No API endpoint registered; keep this item in the manual rebuild plan.";
  }

  return endpoints.map((item) => `${item.method} ${item.path} (${item.purpose})`).join(" ");
}
