"use client";

import { useState } from "react";
import { CopyCommand } from "@/components/landing-interactions";
import { buildAgentPrompt } from "@/lib/agent-prompt";

type TabId = "cli" | "mcp" | "skill";

const MCP_CONFIG = `{
  "mcpServers": {
    "mailexodus": {
      "url": "https://mailexodus.com/api/mcp"
    }
  }
}`;

const AGENT_PROMPT = buildAgentPrompt(
  { slug: "klaviyo", name: "Klaviyo" },
  { slug: "mailchimp", name: "Mailchimp" },
);

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "skill",
    label: "agent skill",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
        <path d="M10 4h4v3a2 2 0 1 0 0 4v3h-4v-3a2 2 0 1 1 0-4V4ZM14 11h3a2 2 0 1 1-4 0M4 14v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "cli",
    label: "cli",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
        <path d="M5 7l4 4-4 4M12 17h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "mcp",
    label: "mcp server",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
        <path d="M12 3v6m0 0a3 3 0 1 0 0 6m0-6a3 3 0 1 1 0 6m0 0v6M5 8a3 3 0 1 0 0-2M19 8a3 3 0 1 1 0-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

const MCP_TOOLS = [
  "migration_playbook",
  "route_reference",
  "list_adapters",
  "provider_info",
  "coverage_overview",
  "plan_migration",
  "show_schema",
];

export function RunSwitcher() {
  const [tab, setTab] = useState<TabId>("skill");

  return (
    <div className="switcher">
      <div className="switch-tabs" role="tablist" aria-label="Ways to run mailexodus">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            role="tab"
            type="button"
            aria-selected={tab === entry.id}
            className={`switch-tab ${tab === entry.id ? "on" : ""}`}
            onClick={() => setTab(entry.id)}
          >
            {entry.icon}
            {entry.label}
          </button>
        ))}
      </div>

      <div className="switch-panel" key={tab} role="tabpanel">
        {tab === "cli" ? (
          <div className="sp-grid">
            <div className="sp-copy">
              <h3>inspect it yourself</h3>
              <p>
                One command returns the full migration playbook — auth, endpoint-level read → map →
                write, destination import limits, and what can&apos;t move. Your agent runs the
                calls; the CLI never writes.
              </p>
              <ul className="sp-feats">
                <li>zero install — runs with npx</li>
                <li>scriptable &amp; CI-friendly</li>
                <li>copies the agent prompt, not a write command</li>
              </ul>
            </div>
            <div className="sp-term">
              <div className="term-bar">
                <span className="tb-dot r" />
                <span className="tb-dot y" />
                <span className="tb-dot g" />
                <span className="tb-title">terminal</span>
                <CopyCommand
                  command={AGENT_PROMPT}
                  label="copy prompt"
                  ariaLabel="Copy mailexodus agent prompt"
                />
              </div>
              <div className="term-body">
                <div className="term-line">
                  <span className="pr">$ </span>npx mailexodus@latest <span className="cmd">adapters</span>
                </div>
                <div className="term-line">
                  <span className="pr">$ </span>npx mailexodus@latest <span className="cmd">info</span>{" "}
                  <span className="vl">klaviyo</span>
                </div>
                <div className="term-line">
                  <span className="pr">$ </span>npx mailexodus@latest <span className="cmd">reference</span>{" "}
                  <span className="fl">--from</span> <span className="vl">klaviyo</span>{" "}
                  <span className="fl">--to</span> <span className="vl">mailchimp</span>
                </div>
                <div className="term-line">
                  <span className="pr">$ </span>npx mailexodus@latest <span className="cmd">guide</span>{" "}
                  <span className="fl">--from</span> <span className="vl">klaviyo</span>{" "}
                  <span className="fl">--to</span> <span className="vl">mailchimp</span>
                </div>
                <div className="term-line">
                  <span className="dim"># → step-by-step playbook; your agent runs the calls</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "mcp" ? (
          <div className="sp-grid">
            <div className="sp-copy">
              <h3>hand it to an agent</h3>
              <p>
                A hosted, remote MCP server — nothing to install. Point any agent at{" "}
                <code>mailexodus.com/api/mcp</code>; <code>migration_playbook</code> returns the
                source export check, destination import check, endpoint-level read → map → write
                steps, and manual review items.
              </p>
              <div className="sp-tools">
                {MCP_TOOLS.map((tool) => (
                  <span className="sp-tool" key={tool}>
                    {tool}
                  </span>
                ))}
              </div>
            </div>
            <div className="sp-term">
              <div className="term-bar">
                <span className="tb-dot r" />
                <span className="tb-dot y" />
                <span className="tb-dot g" />
                <span className="tb-title">mcp.json</span>
                <CopyCommand command={MCP_CONFIG} />
              </div>
              <div className="code-card switch-code" aria-label="MCP server config">
                <span className="p">{"{"}</span>
                {"\n  "}
                <span className="s">&quot;mcpServers&quot;</span>: <span className="p">{"{"}</span>
                {"\n    "}
                <span className="s">&quot;mailexodus&quot;</span>: <span className="p">{"{"}</span>
                {"\n      "}
                <span className="s">&quot;url&quot;</span>:{" "}
                <span className="k">&quot;https://mailexodus.com/api/mcp&quot;</span>
                {"\n    "}
                <span className="p">{"}"}</span>
                {"\n  "}
                <span className="p">{"}"}</span>
                {"\n"}
                <span className="p">{"}"}</span>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "skill" ? (
          <div className="sp-grid">
            <div className="sp-copy">
              <h3>copy the skill prompt</h3>
              <p>
                Paste the skill and route into your agent. It checks what the source can export,
                what the destination can import, the exact endpoint reference, and where the API
                boundary forces a manual rebuild.
              </p>
              <ul className="sp-feats">
                <li>checks source export and destination import coverage</li>
                <li>returns source and destination endpoint references</li>
                <li>dry-runs before any destination write</li>
                <li>flags reputation, analytics, and API gaps as manual</li>
              </ul>
            </div>
            <div className="sp-term">
              <div className="term-bar">
                <span className="tb-dot r" />
                <span className="tb-dot y" />
                <span className="tb-dot g" />
                <span className="tb-title">skill + prompt</span>
                <CopyCommand
                  command={AGENT_PROMPT}
                  label="copy skill + prompt"
                  ariaLabel="Copy mailexodus skill prompt"
                />
              </div>
              <div className="term-body">
                <div className="term-line">
                  <span className="cmd">Use the mailexodus skill.</span>
                </div>
                <div className="term-line">
                  <span className="dim">Route: Klaviyo → Mailchimp</span>
                </div>
                <div className="term-line">
                  <span className="dim">Check source export + Mailchimp import support.</span>
                </div>
                <div className="term-line">
                  <span className="warn">Do not write until the dry-run report is approved.</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
