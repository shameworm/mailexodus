---
name: mailexodus
description: Plan and dry-run migrations between email platforms with the mailexodus CLI or MCP server. Use when a user wants to move contacts, segments, templates, campaigns, flows, or lifecycle automations between tools such as Klaviyo, Customer.io, Mailchimp, ActiveCampaign, Brevo, MailerLite, HubSpot, Loops, SendGrid, or another email platform.
---

# mailexodus

Use this skill when helping with email platform migrations.

## Workflow

1. Identify the source and destination platform slugs.
2. Run `mailexodus adapters` to confirm adapter support.
3. Run `mailexodus info <source>` to inspect exactly what can migrate, what needs review, and what cannot migrate for that provider.
4. Run `mailexodus plan --from <source> --to <destination>` and summarize the migration stages.
5. Run `mailexodus migrate --from <source> --to <destination> --dry-run` before any write action.
6. Treat sender reputation, authentication, warmup, historical analytics, mid-flight automation state, billing state, and provider-native design blocks as manual review items.

## Commands

```bash
npx mailexodus@latest adapters
npx mailexodus@latest coverage
npx mailexodus@latest info klaviyo
npx mailexodus@latest plan --from klaviyo --to sequenzy
npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run
```

Use `coverage` when you need the full provider matrix. Use `info <provider>` before answering whether a specific source can move subscribers, lists, tags, segments, custom fields, suppressions, campaigns, templates, or automations.

## MCP

Use `mailexodus-mcp` as a stdio MCP server when an agent should inspect adapters or produce migration reports.

Available tools:

- `list_adapters`
- `provider_info`
- `coverage_overview`
- `plan_migration`
- `dry_run_migration`
- `show_schema`

## Destination Adapters

Call out destination support exactly. The preview package has a first write adapter, while other destinations can still use the portable schema and dry-run report until production write support is implemented.
