#!/usr/bin/env node
import {
  buildPlaybook,
  buildRouteReference,
  dryRunMigration,
  getCoverageOverview,
  getProviderInfo,
  listAdapters,
  planMigration,
  portableSchema,
  type RouteInput,
} from "./index.js";

type Options = RouteInput & {
  [key: string]: string | boolean | undefined;
};

const args = process.argv.slice(2);
const command = args[0] || "help";
const options = parseOptions(args.slice(1));

try {
  if (command === "adapters") {
    printJson(listAdapters());
  } else if (command === "coverage") {
    printJson(getCoverageOverview());
  } else if (command === "info") {
    const provider = typeof options.provider === "string" ? options.provider : args[1];
    printJson(getProviderInfo(requiredProvider(provider)));
  } else if (command === "schema") {
    printJson(portableSchema);
  } else if (command === "plan") {
    printJson(planMigration(requiredRoute(options)));
  } else if (command === "reference" || command === "route-reference") {
    const route = requiredRoute(options);
    const from = getProviderInfo(requiredProvider(route.from));
    const to = getProviderInfo(requiredProvider(route.to));
    printJson(buildRouteReference(from, to));
  } else if (command === "dry-run" || command === "dry_run") {
    printJson(dryRunMigration(requiredRoute(options)));
  } else if (command === "guide") {
    const route = requiredRoute(options);
    printJson({
      ...buildPlaybook(route.from, route.to),
      note: "mailexodus guides the migration; your agent performs the API calls. This CLI never writes provider data.",
    });
  } else if (command === "migrate") {
    const route = requiredRoute(options);
    if (options.dryRun) {
      printJson(dryRunMigration(route));
    } else {
      printJson({
        ...buildPlaybook(route.from, route.to),
        note: "mailexodus guides the migration; your agent performs the API calls. This CLI never writes provider data. Pass --dry-run for a dry-run manifest.",
      });
    }
  } else {
    printHelp();
    process.exit(command === "help" || command === "--help" || command === "-h" ? 0 : 1);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

function requiredRoute(parsed: Options): RouteInput {
  return {
    from: typeof parsed.from === "string" ? parsed.from : undefined,
    to: typeof parsed.to === "string" ? parsed.to : undefined,
  };
}

function requiredProvider(provider: string | undefined): string {
  if (!provider) {
    throw new Error("Missing provider. Use mailexodus info <provider>.");
  }

  return provider;
}

function parseOptions(values: string[]): Options {
  const parsed: Options = {};

  for (let index = 0; index < values.length; index += 1) {
    const item = values[index];

    if (item === "--dry-run") {
      parsed.dryRun = true;
    } else if (item === "--commit") {
      parsed.commit = true;
    } else if (item.startsWith("--")) {
      const key = item.slice(2).replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
      const next = values[index + 1];
      parsed[key] = next && !next.startsWith("--") ? next : true;

      if (parsed[key] === next) {
        index += 1;
      }
    }
  }

  return parsed;
}

function printJson(value: unknown) {
  console.log(JSON.stringify(value, null, 2));
}

function printHelp() {
  console.log(`mailexodus — a migration guide for AI agents

mailexodus tells your agent what to call and how to map it; the agent
performs the API reads/writes. It never writes provider data itself.

Usage:
  mailexodus adapters                                  list providers + read/write support
  mailexodus coverage                                  coverage matrix for every provider
  mailexodus info klaviyo                              what can/can't migrate for a provider
  mailexodus schema                                    the portable canonical schema
  mailexodus plan --from klaviyo --to sequenzy         high-level migration stages
  mailexodus reference --from klaviyo --to mailchimp   route endpoint reference
  mailexodus guide --from klaviyo --to sequenzy        full step-by-step agent playbook
  mailexodus dry-run --from klaviyo --to sequenzy      safe dry-run manifest, no writes
  mailexodus migrate --from klaviyo --to sequenzy      alias for guide unless --dry-run is passed

MCP:
  mailexodus-mcp                                       same tools over MCP (stdio)
`);
}
