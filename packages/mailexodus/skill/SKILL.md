---
name: mailexodus
description: Guides an AI agent through migrating email-platform data into a new tool. Use when a user wants to move contacts, lists, segments, tags, custom fields, suppressions, templates, campaigns, or automations between platforms such as Klaviyo, Mailchimp, Customer.io, ActiveCampaign, Brevo, MailerLite, HubSpot, SendGrid, Sequenzy, or others. mailexodus tells you what to call and how to map it; you perform the API reads and writes.
---

# mailexodus

mailexodus is a **migration guide for agents — not a migrator.** It tells you exactly
what to call and how to map it; **you (the agent) perform the API reads and writes
yourself.** It never moves data on its own.

## Workflow

1. Resolve the source + destination slugs: `mailexodus adapters`.
2. Get the playbook: `mailexodus guide --from <source> --to <destination>`
   (or the `migration_playbook` MCP tool). It returns:
   - `authenticate` — how to obtain source + destination credentials.
   - `steps[]` — for each object type: `read` (which source API to call),
     `map` (canonical shape + mapping rule), `write` (which destination call to make —
     e.g. Sequenzy `add_subscriber`, `create_list`, `create_segment`, `create_tag`,
     `create_template`, `create_campaign`, `create_sequence`).
   - `needsReview` — exposed, but verify before activating.
   - `cannotMigrate` — do NOT promise these (sender reputation, historical analytics,
     in-flight contacts, A/B history, provider-only assets, unsupported objects).
   - `guardrails` — warmup, suppressions, keep the source live, verify counts.
3. Execute each step yourself, in order, using the source + destination APIs (for a
   Sequenzy destination you may use the Sequenzy MCP tools).
4. Verify counts per object type against the source. Honor suppressions before any send.

## Commands

```bash
npx mailexodus@latest adapters
npx mailexodus@latest info klaviyo
npx mailexodus@latest guide --from klaviyo --to sequenzy
npx mailexodus@latest schema
```

## MCP

Tools: `list_adapters`, `provider_info`, `coverage_overview`, `plan_migration`,
`migration_playbook`, `dry_run_migration`, `show_schema`.

- Local (stdio): `mailexodus-mcp`
- Remote (hosted): `https://mailexodus.com/api/mcp`

## Rules

- Stay read-only on the source. Confirm with the user before any destination write.
- Never email a suppressed address; apply suppression state first.
- Treat `cannotMigrate` items as out of scope — say so plainly rather than faking them.
- Migrate as drafts/disabled; let the user review and activate.
