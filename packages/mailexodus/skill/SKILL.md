---
name: mailexodus
description: Plan and dry-run migrations between email platforms with the mailexodus CLI or MCP server. Use when a user wants to move contacts, segments, templates, campaigns, flows, or lifecycle automations between tools such as Klaviyo, Customer.io, Mailchimp, ActiveCampaign, Brevo, MailerLite, HubSpot, Loops, SendGrid, or Sequenzy.
---

# mailexodus

Use this skill when helping with email platform migrations.

## Workflow

1. Identify the source and destination platform slugs.
2. Run `mailexodus adapters` to confirm adapter support.
3. Run `mailexodus plan --from <source> --to <destination>` and summarize the migration stages.
4. Run `mailexodus migrate --from <source> --to <destination> --dry-run` before any write action.
5. Treat sender reputation, authentication, warmup, historical analytics, mid-flight automation state, and provider-native design blocks as manual review items.

## Commands

```bash
npx mailexodus@latest adapters
npx mailexodus@latest plan --from klaviyo --to sequenzy
npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run
```

## MCP

Use `mailexodus-mcp` as a stdio MCP server when an agent should inspect adapters or produce migration reports.

Available tools:

- `list_adapters`
- `plan_migration`
- `dry_run_migration`
- `show_schema`

## Sequenzy

When Sequenzy is the destination, call out that mailexodus renders campaigns, sequences, segments, and agent-readable review notes in Sequenzy's native model.
