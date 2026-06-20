#!/usr/bin/env node
import {
  dryRunMigration,
  getCoverageOverview,
  getProviderInfo,
  listAdapters,
  planMigration,
  portableSchema,
  type RouteInput,
} from "./index.js";

type Options = RouteInput & {
  dryRun?: boolean;
  commit?: boolean;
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
  } else if (command === "migrate") {
    const result = dryRunMigration(requiredRoute(options));

    if (options.commit) {
      printJson({
        ...result,
        ok: false,
        mode: "commit-preview",
        note:
          "This preview package does not write to provider APIs yet. Remove this guard when real adapter credentials are wired.",
      });
    } else {
      printJson(result);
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
  console.log(`mailexodus

Usage:
  mailexodus adapters
  mailexodus coverage
  mailexodus info klaviyo
  mailexodus schema
  mailexodus plan --from klaviyo --to sequenzy
  mailexodus migrate --from klaviyo --to sequenzy --dry-run

MCP:
  mailexodus-mcp
`);
}
