#!/usr/bin/env node
import { dryRunMigration, listAdapters, planMigration, portableSchema, type RouteInput } from "./index.js";

type JsonRpcMessage = {
  jsonrpc?: "2.0";
  id?: string | number | null;
  method?: string;
  params?: {
    name?: string;
    arguments?: RouteInput;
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
          version: "0.1.0",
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
            description: "Create a migration plan between two supported platforms.",
            inputSchema: routeSchema(),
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
  } else if (params.name === "plan_migration") {
    result = planMigration(args);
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
