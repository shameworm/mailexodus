#!/usr/bin/env node
import { dryRunMigration, listAdapters, planMigration, portableSchema } from "../lib/index.js";

const args = process.argv.slice(2);
const command = args[0] || "help";
const options = parseOptions(args.slice(1));

try {
  if (command === "adapters") {
    printJson(listAdapters());
  } else if (command === "schema") {
    printJson(portableSchema);
  } else if (command === "plan") {
    printJson(planMigration(requiredRoute(options)));
  } else if (command === "migrate") {
    const route = requiredRoute(options);
    const result = dryRunMigration(route);

    if (options.commit) {
      result.mode = "commit-preview";
      result.ok = false;
      result.note =
        "This preview package does not write to provider APIs yet. Remove this guard when real adapter credentials are wired.";
    }

    printJson(result);
  } else {
    printHelp();
    process.exit(command === "help" || command === "--help" || command === "-h" ? 0 : 1);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

function requiredRoute(parsed) {
  return {
    from: parsed.from,
    to: parsed.to,
  };
}

function parseOptions(values) {
  const parsed = {};

  for (let index = 0; index < values.length; index += 1) {
    const item = values[index];

    if (item === "--dry-run") {
      parsed.dryRun = true;
    } else if (item === "--commit") {
      parsed.commit = true;
    } else if (item.startsWith("--")) {
      const key = item.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      const next = values[index + 1];
      parsed[key] = next && !next.startsWith("--") ? next : true;
      if (parsed[key] === next) {
        index += 1;
      }
    }
  }

  return parsed;
}

function printJson(value) {
  console.log(JSON.stringify(value, null, 2));
}

function printHelp() {
  console.log(`mailexodus

Usage:
  mailexodus adapters
  mailexodus schema
  mailexodus plan --from klaviyo --to sequenzy
  mailexodus migrate --from klaviyo --to sequenzy --dry-run

MCP:
  mailexodus-mcp
`);
}
