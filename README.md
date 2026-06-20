# mailexodus

Landing site, public migration pages, CLI package, MCP server, and agent skill for mailexodus.

mailexodus helps teams migrate between email platforms without rebuilding every flow by hand. It reads platform APIs, normalizes contacts, segments, templates, and automations into a portable schema, then renders a destination plan. Sequenzy is supported as a first-class destination, but the project is intentionally platform-agnostic.

## App

```bash
pnpm install
pnpm dev
pnpm build
```

Key routes:

- `/` landing page
- `/migrations` migration page index
- `/migrate/klaviyo/sequenzy` and the rest of the generated source/destination matrix

## Package

The npm package lives in `packages/mailexodus`.

```bash
pnpm --filter mailexodus pack
node packages/mailexodus/bin/mailexodus.js adapters
node packages/mailexodus/bin/mailexodus.js migrate --from klaviyo --to sequenzy --dry-run
```

It exposes:

- CLI: `mailexodus`
- MCP server: `mailexodus-mcp`
- Skill: `packages/mailexodus/skill/SKILL.md`

## Publish

```bash
pnpm --filter mailexodus publish --access public
```

The package name `mailexodus` was available on npm when checked during setup.

## Deploy

```bash
vercel --prod
```

The app is a standard Next App Router project and should deploy as the repository root. See `docs/deploy.md` for the full release checklist.
