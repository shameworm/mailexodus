import {
  buildPlaybook,
  buildRouteReference,
  coverageOverview,
  dryRunMigration,
  listAdapters,
  planMigration,
  portableSchema,
  providerInfo,
} from "@/lib/mcp-tools";

export const dynamic = "force-dynamic";

const PROTOCOL_VERSION = "2024-11-05";
const SERVER_INFO = { name: "mailexodus", version: "1.0.0" };

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, mcp-session-id, mcp-protocol-version, authorization",
  "Access-Control-Max-Age": "86400",
};

const routeSchema = {
  type: "object",
  required: ["from", "to"],
  properties: {
    from: { type: "string", description: "Source platform slug, e.g. klaviyo or mailchimp." },
    to: { type: "string", description: "Destination platform slug, e.g. sequenzy or mailchimp." },
  },
};

const TOOLS = [
  {
    name: "list_adapters",
    description: "List every email platform adapter and whether it can read or write.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "provider_info",
    description: "Exact provider coverage: what can migrate, what needs review, and what cannot migrate.",
    inputSchema: {
      type: "object",
      required: ["provider"],
      properties: {
        provider: { type: "string", description: "Provider slug, e.g. klaviyo, mailchimp, active-campaign." },
      },
    },
  },
  {
    name: "coverage_overview",
    description: "Coverage summaries for every supported provider.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "plan_migration",
    description: "Create a high-level migration plan (stages) between two supported platforms.",
    inputSchema: routeSchema,
  },
  {
    name: "migration_playbook",
    description:
      "Step-by-step agent playbook with endpoint-level route reference: how to authenticate, what to read from the source, how to map each object type, which destination endpoints can write it, and which objects are blocked or manual. mailexodus guides; the agent performs the calls.",
    inputSchema: routeSchema,
  },
  {
    name: "route_reference",
    description:
      "Endpoint-level reference for a source-to-destination route, including API paths, scopes, docs, mappings, review items, and blocked objects.",
    inputSchema: routeSchema,
  },
  {
    name: "dry_run_migration",
    description: "Generate a safe dry-run migration report without writing provider data.",
    inputSchema: routeSchema,
  },
  {
    name: "show_schema",
    description: "Return the portable mailexodus automation schema.",
    inputSchema: { type: "object", properties: {} },
  },
];

type JsonRpc = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: { name?: string; arguments?: Record<string, unknown> };
};

function ok(id: JsonRpc["id"], result: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function err(id: JsonRpc["id"], code: number, message: string) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function toolResult(value: unknown) {
  return { content: [{ type: "text", text: JSON.stringify(value, null, 2) }] };
}

function callTool(name: string | undefined, args: Record<string, unknown>) {
  switch (name) {
    case "list_adapters":
      return listAdapters();
    case "provider_info":
      return providerInfo(String(args.provider ?? args.from ?? ""));
    case "coverage_overview":
      return coverageOverview();
    case "plan_migration":
      return planMigration({ from: str(args.from), to: str(args.to) });
    case "migration_playbook":
      return buildPlaybook({ from: str(args.from), to: str(args.to) });
    case "route_reference":
      return buildRouteReference({ from: str(args.from), to: str(args.to) });
    case "dry_run_migration":
      return dryRunMigration({ from: str(args.from), to: str(args.to) });
    case "show_schema":
      return portableSchema;
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function str(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function handle(message: JsonRpc) {
  const { id, method, params } = message;

  if (method === "initialize") {
    return ok(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: SERVER_INFO,
      instructions:
        "mailexodus plans and dry-runs migrations between email platforms. Use list_adapters and provider_info to check coverage, route_reference or migration_playbook for endpoint-level route guidance, then dry_run_migration before any write.",
    });
  }

  if (method === "tools/list") {
    return ok(id, { tools: TOOLS });
  }

  if (method === "ping") {
    return ok(id, {});
  }

  if (method === "tools/call") {
    try {
      return ok(id, toolResult(callTool(params?.name, params?.arguments ?? {})));
    } catch (error) {
      return ok(id, {
        isError: true,
        content: [{ type: "text", text: error instanceof Error ? error.message : String(error) }],
      });
    }
  }

  return err(id ?? null, -32601, `Unknown method: ${method ?? "(none)"}`);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(err(null, -32700, "Parse error"), { status: 400, headers: CORS });
  }

  const batch = Array.isArray(body);
  const messages = (batch ? body : [body]) as JsonRpc[];
  const responses = messages
    .filter((message) => message && message.id !== undefined && message.id !== null)
    .map(handle);

  // notifications only (e.g. notifications/initialized) → 202, no body
  if (responses.length === 0) {
    return new Response(null, { status: 202, headers: CORS });
  }

  return Response.json(batch ? responses : responses[0], {
    headers: { ...CORS, "content-type": "application/json" },
  });
}

export async function GET() {
  return new Response("mailexodus MCP — POST JSON-RPC to this endpoint.", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS" },
  });
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
