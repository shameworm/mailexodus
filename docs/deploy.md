# Release checklist

## GitHub

Target public repository:

```text
https://github.com/Sequenzy/mailexodus
```

If the repository does not exist yet:

```bash
gh repo create Sequenzy/mailexodus --public --source=. --remote=origin --push
```

If `origin` already points somewhere else, update it after confirming the target:

```bash
git remote set-url origin git@github.com:Sequenzy/mailexodus.git
```

## Vercel

Deploy the Next app from the repository root:

```bash
vercel --prod
```

Recommended production domain:

```text
mailexodus.com
```

## npm

Publish the CLI/MCP/skill package:

```bash
pnpm --filter mailexodus publish --access public
```

Smoke test after publish:

```bash
npx mailexodus@latest adapters
npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run
```

## Agent setup

Use the bundled skill at:

```text
packages/mailexodus/skill/SKILL.md
```

Use the MCP server command:

```bash
npx mailexodus@latest mailexodus-mcp
```
