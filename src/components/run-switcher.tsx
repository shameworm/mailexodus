"use client";

import { useState } from "react";
import { CopyCommand } from "@/components/landing-interactions";

type TabId = "cli" | "mcp" | "skill";

const MCP_CONFIG = `{
  "mcpServers": {
    "mailexodus": {
      "url": "https://mailexodus.com/api/mcp"
    }
  }
}`;

const MIGRATE_CMD = "npx mailexodus@latest guide --from klaviyo --to mailchimp";
const SKILL_INSTALL = "npx skills add Sequenzy/mailexodus";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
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
  {
    id: "skill",
    label: "agent skill",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
        <path d="M10 4h4v3a2 2 0 1 0 0 4v3h-4v-3a2 2 0 1 1 0-4V4ZM14 11h3a2 2 0 1 1-4 0M4 14v6h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const MCP_TOOLS = [
  "migration_playbook",
  "list_adapters",
  "provider_info",
  "coverage_overview",
  "plan_migration",
  "show_schema",
];

export function RunSwitcher() {
  const [tab, setTab] = useState<TabId>("cli");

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
              <h3>run it yourself</h3>
              <p>
                One command returns the full migration playbook — auth, per-object read → map →
                write, and what can&apos;t move. Your agent runs the calls; the CLI never writes.
              </p>
              <ul className="sp-feats">
                <li>zero install — runs with npx</li>
                <li>scriptable &amp; CI-friendly</li>
                <li>guides the agent, never writes blind</li>
              </ul>
            </div>
            <div className="sp-term">
              <div className="term-bar">
                <span className="tb-dot r" />
                <span className="tb-dot y" />
                <span className="tb-dot g" />
                <span className="tb-title">terminal</span>
                <CopyCommand command={MIGRATE_CMD} />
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
                read → map → write steps and the agent performs the calls.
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
              <h3>drop in an agent skill</h3>
              <p>
                An open skill repo. Add it to any agent that speaks skills and it learns the safe
                migration workflow — check coverage, dry-run, never write blind.
              </p>
              <ul className="sp-feats">
                <li>checks what can &amp; can&apos;t migrate first</li>
                <li>dry-runs before any write</li>
                <li>flags reputation &amp; analytics as manual</li>
              </ul>
            </div>
            <div className="sp-term">
              <div className="term-bar">
                <span className="tb-dot r" />
                <span className="tb-dot y" />
                <span className="tb-dot g" />
                <span className="tb-title">install the skill</span>
                <CopyCommand command={SKILL_INSTALL} />
              </div>
              <div className="term-body">
                <div className="term-line">
                  <span className="pr">$ </span>
                  <span className="cmd">npx skills add</span>{" "}
                  <span className="vl">Sequenzy/mailexodus</span>
                </div>
                <div className="term-line">
                  <span className="dim"># pulls the skill from the repo into your agent</span>
                </div>
                <div className="term-line">
                  <span className="pr">$ </span>
                  <span className="cmd">npx skills list</span>
                </div>
                <div className="term-line">
                  <span className="ok">  ✓ mailexodus</span>
                  <span className="dim"> — email platform migrations</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
