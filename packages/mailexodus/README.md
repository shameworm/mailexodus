# mailexodus

Open source CLI and MCP server for migrating email platforms through a portable automation schema.

The implementation is TypeScript in `src/` and builds to `dist/` for npm.

```bash
npx mailexodus@latest adapters
npx mailexodus@latest coverage
npx mailexodus@latest info klaviyo
npx mailexodus@latest plan --from klaviyo --to sequenzy
npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run
```

## CLI

- `mailexodus adapters` lists supported read/write adapters.
- `mailexodus coverage` prints every provider's exact can-migrate, needs-review, and cannot-migrate groups.
- `mailexodus info klaviyo` prints detailed coverage for one provider.
- `mailexodus schema` prints the portable schema.
- `mailexodus plan --from klaviyo --to sequenzy` returns migration stages and manual review risks.
- `mailexodus migrate --from klaviyo --to sequenzy --dry-run` returns a safe report.

The preview package intentionally blocks real provider writes until production adapters and credential handling are wired.
Current preview write output targets the first destination adapter. Use `coverage` or `info` before planning because each source provider exposes a different mix of subscribers, lists, tags, segments, custom fields, suppressions, campaigns, templates, and automations.

## Development

```bash
pnpm --filter mailexodus build
```

## MCP

Run the stdio MCP server:

```bash
npx -p mailexodus@latest mailexodus-mcp
```

Tools exposed:

- `list_adapters`
- `provider_info`
- `coverage_overview`
- `plan_migration`
- `dry_run_migration`
- `show_schema`

## Skill

The bundled skill is in `skill/SKILL.md`. Copy or reference it from agents that should plan email platform migrations with mailexodus.
