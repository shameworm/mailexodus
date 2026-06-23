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

type JsonRpcMessage = {
  jsonrpc?: "2.0";
  id?: string | number | null;
  method?: string;
  params?: {
    name?: string;
    arguments?: RouteInput & {
      provider?: string;
    };
  };
};

let buffer = Buffer.alloc(0);

process.stdin.on("data", (chunk: Buffer) => {
  buffer = Buffer.concat([buffer, chunk]);
  drainMessages();
});

function drainMessages() {
  while (true) {
    const headerEnd = buffer.indexOf("\r\n\r\n");

    if (headerEnd === -1) {
      return;
    }

    const header = buffer.slice(0, headerEnd).toString("utf8");
    const match = /Content-Length: (\d+)/i.exec(header);

    if (!match) {
      buffer = buffer.slice(headerEnd + 4);
      continue;
    }

    const length = Number(match[1]);
    const bodyStart = headerEnd + 4;
    const bodyEnd = bodyStart + length;

    if (buffer.length < bodyEnd) {
      return;
    }

    const body = buffer.slice(bodyStart, bodyEnd).toString("utf8");
    buffer = buffer.slice(bodyEnd);
    handleMessage(JSON.parse(body) as JsonRpcMessage);
  }
}

function handleMessage(message: JsonRpcMessage) {
  if (message.id === undefined || message.id === null) {
    return;
  }

  try {
    if (message.method === "initialize") {
      respond(message.id, {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: {},
        },
        serverInfo: {
          name: "mailexodus",
          version: "1.0.0",
        },
      });
    } else if (message.method === "tools/list") {
      respond(message.id, {
        tools: [
          {
            name: "list_adapters",
            description: "List email platform adapters and whether they can read or write.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
          {
            name: "plan_migration",
            description: "Create a high-level migration plan (stages) between two supported platforms.",
            inputSchema: routeSchema(),
          },
          {
            name: "migration_playbook",
            description:
              "Step-by-step agent playbook with endpoint-level route reference: how to authenticate, what to read from the source, how to map each object type, which destination endpoints can write it, and which objects are blocked or manual. mailexodus guides; the agent performs the calls.",
            inputSchema: routeSchema(),
          },
          {
            name: "route_reference",
            description:
              "Endpoint-level reference for a source-to-destination route, including API paths, scopes, docs, mappings, review items, and blocked objects.",
            inputSchema: routeSchema(),
          },
          {
            name: "provider_info",
            description: "Return exact provider coverage: what can migrate, what needs review, and what cannot migrate.",
            inputSchema: providerSchema(),
          },
          {
            name: "coverage_overview",
            description: "Return exact coverage summaries for every supported provider.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
          {
            name: "dry_run_migration",
            description: "Generate a safe dry-run migration report without writing provider data.",
            inputSchema: routeSchema(),
          },
          {
            name: "show_schema",
            description: "Return the portable mailexodus automation schema.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
        ],
      });
    } else if (message.method === "tools/call") {
      callTool(message.id, message.params || {});
    } else {
      error(message.id, -32601, `Unknown method: ${message.method}`);
    }
  } catch (toolError) {
    error(message.id, -32000, toolError instanceof Error ? toolError.message : String(toolError));
  }
}

function callTool(id: string | number, params: NonNullable<JsonRpcMessage["params"]>) {
  const args = params.arguments || {};
  let result: unknown;

  if (params.name === "list_adapters") {
    result = listAdapters();
  } else if (params.name === "provider_info") {
    result = getProviderInfo(String(args.provider || args.from || ""));
  } else if (params.name === "coverage_overview") {
    result = getCoverageOverview();
  } else if (params.name === "plan_migration") {
    result = planMigration(args);
  } else if (params.name === "migration_playbook") {
    result = buildPlaybook(args.from, args.to);
  } else if (params.name === "route_reference") {
    const from = getProviderInfo(String(args.from || ""));
    const to = getProviderInfo(String(args.to || ""));
    result = buildRouteReference(from, to);
  } else if (params.name === "dry_run_migration") {
    result = dryRunMigration(args);
  } else if (params.name === "show_schema") {
    result = portableSchema;
  } else {
    throw new Error(`Unknown tool: ${params.name}`);
  }

  respond(id, {
    content: [
      {
        type: "text",
        text: JSON.stringify(result, null, 2),
      },
    ],
  });
}

function providerSchema() {
  return {
    type: "object",
    required: ["provider"],
    properties: {
      provider: {
        type: "string",
        description: "Provider slug, for example klaviyo, active-campaign, customer-io, or mailchimp.",
      },
    },
  };
}

function routeSchema() {
  return {
    type: "object",
    required: ["from", "to"],
    properties: {
      from: {
        type: "string",
        description: "Source platform slug, for example klaviyo or mailchimp.",
      },
      to: {
        type: "string",
        description: "Destination platform slug, for example sequenzy or customerio.",
      },
    },
  };
}

function respond(id: string | number, result: unknown) {
  write({
    jsonrpc: "2.0",
    id,
    result,
  });
}

function error(id: string | number, code: number, message: string) {
  write({
    jsonrpc: "2.0",
    id,
    error: {
      code,
      message,
    },
  });
}

function write(payload: unknown) {
  const body = JSON.stringify(payload);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(body, "utf8")}\r\n\r\n${body}`);
}
