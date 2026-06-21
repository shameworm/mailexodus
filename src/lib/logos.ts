// Provider → primary domain, used to fetch brand logos at runtime.
// ProviderLogo falls back gracefully (clearbit → favicon → monogram).
const DOMAINS: Record<string, string> = {
  "active-campaign": "activecampaign.com",
  aweber: "aweber.com",
  beehiiv: "beehiiv.com",
  "benchmark-email": "benchmarkemail.com",
  brevo: "brevo.com",
  buttondown: "buttondown.com",
  campaigner: "campaigner.com",
  "campaign-monitor": "campaignmonitor.com",
  "constant-contact": "constantcontact.com",
  "customer-io": "customer.io",
  drip: "drip.com",
  emailoctopus: "emailoctopus.com",
  flodesk: "flodesk.com",
  getresponse: "getresponse.com",
  ghost: "ghost.org",
  hubspot: "hubspot.com",
  listmonk: "listmonk.app",
  kit: "kit.com",
  klaviyo: "klaviyo.com",
  loops: "loops.so",
  mailchimp: "mailchimp.com",
  mailersend: "mailersend.com",
  mailerlite: "mailerlite.com",
  mailgun: "mailgun.com",
  mailjet: "mailjet.com",
  mailtrap: "mailtrap.io",
  mautic: "mautic.org",
  moosend: "moosend.com",
  omnisend: "omnisend.com",
  postmark: "postmarkapp.com",
  resend: "resend.com",
  sender: "sender.net",
  sendpulse: "sendpulse.com",
  sendgrid: "sendgrid.com",
  "shopify-email": "shopify.com",
  "zoho-campaigns": "zoho.com",
  sequenzy: "sequenzy.com",
};

export function getLogoDomain(slug: string): string | undefined {
  return DOMAINS[slug];
}

export function logoSources(domain: string): string[] {
  // Google's favicon service resolves reliably and returns a real brand mark for
  // known domains; monogram fallback handles the rare miss.
  return [`https://www.google.com/s2/favicons?domain=${domain}&sz=64`];
}
