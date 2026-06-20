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
vercel --scope kol-s-team --prod
```

The repository also includes `vercel.json`:

```json
{
  "framework": "nextjs",
  "installCommand": "pnpm install --frozen-lockfile",
  "buildCommand": "pnpm build"
}
```

GitHub Actions deployment is available in `.github/workflows/deploy-vercel.yml` after these secrets are configured:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Recommended production domain:

```text
mailexodus.com
```

## npm

Publish the CLI/MCP/skill package:

```bash
pnpm --filter mailexodus publish --access public
```

GitHub Actions publishing is available in `.github/workflows/publish-npm.yml` after `NPM_TOKEN` is configured. It publishes with npm provenance.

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
npx -p mailexodus@latest mailexodus-mcp
```
