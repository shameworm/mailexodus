import Link from "next/link";
import { CopyCommand } from "@/components/landing-interactions";
import { MigrationPlanner } from "@/components/migration-planner";
import { MigrationPlaybook } from "@/components/playbook-view";
import type { Platform } from "@/lib/migrations";
import { buildPlaybook } from "@/lib/mcp-tools";
import { getCoverageMatrix } from "@/lib/provider-coverage";

export function MigrateFromArticle({ platform }: { platform: Platform }) {
  const coverage = getCoverageMatrix(platform);
  const playbook = buildPlaybook({ from: platform.slug, to: "sequenzy" });
  const dryRun = `npx mailexodus@latest guide --from ${platform.slug} --to sequenzy`;
  const info = `npx mailexodus@latest info ${platform.slug}`;

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">home</Link>
            <span className="sep">/</span>
            <Link href="/migrations">migrations</Link>
            <span className="sep">/</span>
            <span>from {platform.name}</span>
          </div>
          <span className="eyebrow">{"// migrate from"}</span>
          <h1>
            leave <span className="accent">{platform.name}</span>. keep the work.
          </h1>
          <p className="lede">
            mailexodus reads {platform.name} over its API and normalizes{" "}
            {platform.supportedGroups.slice(0, 4).join(", ")} into one portable schema — so you move
            with a report, not a 40-item checklist.
          </p>
          <div className="cli-row">
            <div className="cli">
              <span className="prompt">$</span>
              <code>{dryRun}</code>
              <CopyCommand command={dryRun} />
            </div>
          </div>
        </div>
      </section>

      <section className="block tight">
        <div className="wrap">
          <span className="eyebrow mint">{"// try it"}</span>
          <h2>see what moves out of {platform.name}.</h2>
          <p className="body-lg">
            A live dry-run, computed from {platform.name}&apos;s real API surface. Pick any
            destination to compare — nothing is written.
          </p>
          <MigrationPlanner initialFrom={platform.slug} />
        </div>
      </section>

      <section className="block">
        <div className="wrap article-grid">
          <aside className="toc-card">
            <span className="label">guide</span>
            <a href="#why">why teams leave</a>
            <a href="#moves">what moves</a>
            <a href="#adapter">adapter notes</a>
            <a href="#playbook">the playbook</a>
            <a href="#run">run it</a>
          </aside>

          <article className="article-copy">
            <span className="eyebrow mint" id="why">
              {"// why teams leave"}
            </span>
            <h2>why teams leave {platform.name}.</h2>
            <ul className="check-list">
              {platform.whyTeamsLeave.map((reason) => (
                <li key={reason}>
                  <span className="mk">→</span>
                  <div>{reason}</div>
                </li>
              ))}
            </ul>

            <span className="eyebrow mint" id="moves">
              {"// transfer boundary"}
            </span>
            <h2>what mailexodus pulls from {platform.name}.</h2>
            <div className="coverage-board">
              <div className="mcol yes">
                <div className="mhead">can migrate</div>
                <ul>
                  {coverage.canMigrate.map((item) => (
                    <li key={item}>
                      <span className="mk">+</span>
                      <div>{item}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mcol review">
                <div className="mhead">needs review</div>
                <ul>
                  {(coverage.needsReview.length
                    ? coverage.needsReview
                    : ["provider limitations still need final operator review"]
                  ).map((item) => (
                    <li key={item}>
                      <span className="mk">?</span>
                      <div>{item}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mcol no">
                <div className="mhead">cannot migrate</div>
                <ul>
                  {coverage.cannotMigrate.map((item) => (
                    <li key={item}>
                      <span className="mk">x</span>
                      <div>{item}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="report-card callout" id="adapter">
              <span className="label">source adapter</span>
              <h3>{platform.mode}</h3>
              <p>{platform.mapping}</p>
              <p>{platform.limitations}</p>
            </div>

            <span className="eyebrow mint" id="playbook">
              {"// the playbook"}
            </span>
            <h2>how an agent migrates {platform.name} → Sequenzy.</h2>
            <p>
              This is exactly what mailexodus hands your agent: authenticate, then for each object
              type — read it from {platform.name}, map it to the portable schema, write it to the
              destination. mailexodus never writes; your agent does, with this report in hand.
            </p>
            <MigrationPlaybook playbook={playbook} />

            <span className="eyebrow mint" id="run">
              {"// run it"}
            </span>
            <h2>guide your agent, or follow it yourself.</h2>
            <p>
              Pull the full playbook from the CLI or the MCP server, then work the steps. Start by
              confirming credentials: <b>{platform.connect}</b>
            </p>
            <div className="ways">
              <div className="way">
                <span className="wt">inspect</span>
                <h3>provider coverage</h3>
                <p>{info}</p>
              </div>
              <div className="way">
                <span className="wt">guide</span>
                <h3>agent playbook</h3>
                <p>{dryRun}</p>
              </div>
            </div>
            <div className="cli-row" style={{ marginTop: 32 }}>
              <div className="cli">
                <span className="prompt">$</span>
                <code>{dryRun}</code>
                <CopyCommand command={dryRun} />
              </div>
            </div>
            <div className="text-links">
              <Link href={`/alternatives/${platform.slug}`}>
                compare {platform.name} alternatives →
              </Link>
              <Link href="/migrations">browse every migration page →</Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

export function MigrateToArticle({ platform }: { platform: Platform }) {
  const dryRun = `npx mailexodus@latest migrate --to ${platform.slug} --dry-run`;
  const info = `npx mailexodus@latest info ${platform.slug}`;

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">home</Link>
            <span className="sep">/</span>
            <Link href="/migrations">migrations</Link>
            <span className="sep">/</span>
            <span>to {platform.name}</span>
          </div>
          <span className="eyebrow">{"// migrate to"}</span>
          <h1>
            move to <span className="accent">{platform.name}</span> without rebuilding by hand.
          </h1>
          <p className="lede">
            mailexodus normalizes your current platform into one portable schema, ready to render
            into {platform.name} — contacts, segments, templates, and the automations a checklist
            would make you redo.
          </p>
          <div className="cli-row">
            <div className="cli">
              <span className="prompt">$</span>
              <code>{dryRun}</code>
              <CopyCommand command={dryRun} />
            </div>
          </div>
        </div>
      </section>

      <section className="block tight">
        <div className="wrap">
          <span className="eyebrow mint">{"// try it"}</span>
          <h2>bring your data into {platform.name}.</h2>
          <p className="body-lg">
            Pick the platform you&apos;re leaving and run a live dry-run. The report shows what maps
            cleanly into {platform.name}&apos;s model and what needs review — before you commit.
          </p>
          <MigrationPlanner initialTo={platform.slug} anchor="to" />
        </div>
      </section>

      <section className="block">
        <div className="wrap article-grid">
          <aside className="toc-card">
            <span className="label">guide</span>
            <a href="#fit">why {platform.name}</a>
            <a href="#receives">what it receives</a>
            <a href="#adapter">mapping notes</a>
            <a href="#plan">before you switch</a>
            <a href="#run">migrate it</a>
          </aside>

          <article className="article-copy">
            <span className="eyebrow mint" id="fit">
              {"// fit"}
            </span>
            <h2>when {platform.name} is the right move.</h2>
            <p>
              {platform.name} is a strong fit for teams that want {platform.bestFor.toLowerCase()}{" "}
              The migration risk is rarely the CSV — it is the automation graph: triggers, delays,
              branches, template references, and consent state. mailexodus puts a portable schema in
              the middle so those objects are inspected before they become {platform.name} objects.
            </p>

            <span className="eyebrow mint" id="receives">
              {"// inbound"}
            </span>
            <h2>what {platform.name} receives.</h2>
            <ul className="check-list">
              {platform.supportedGroups.map((group) => (
                <li key={group}>
                  <span className="mk">+</span>
                  <div>{group}</div>
                </li>
              ))}
            </ul>

            <div className="report-card callout" id="adapter">
              <span className="label">destination adapter</span>
              <h3>{platform.mode}</h3>
              <p>{platform.mapping}</p>
              <p>
                mailexodus renders your normalized source data straight into {platform.name}. Dry-run
                the report first, then commit when the counts look right.
              </p>
            </div>

            <span className="eyebrow mint" id="plan">
              {"// before you switch"}
            </span>
            <h2>plan the move to {platform.name}.</h2>
            <ol className="number-list">
              <li>
                Authenticate your sending domain in {platform.name} (SPF, DKIM, DMARC) and plan a
                warmup window — sender reputation is earned here, it does not transfer.
              </li>
              <li>
                Bring consent and suppression state across first, so unsubscribes and bounces are
                honored from the first send in {platform.name}.
              </li>
              <li>
                QA migrated templates and segments inside {platform.name}, and send seed tests
                before any live campaign.
              </li>
              <li>
                Keep your current platform active until in-flight automations finish and{" "}
                {platform.name} is warmed and trusted.
              </li>
            </ol>

            <span className="eyebrow mint" id="run">
              {"// migrate it"}
            </span>
            <h2>start with the dry run.</h2>
            <p>
              The dry run returns a report with moved, partial, skipped, and manual-review objects.
              When it looks right, wire credentials and run the commit path from a controlled
              machine.
            </p>
            <div className="ways">
              <div className="way">
                <span className="wt">inspect</span>
                <h3>destination coverage</h3>
                <p>{info}</p>
              </div>
              <div className="way">
                <span className="wt">dry-run</span>
                <h3>safe report</h3>
                <p>{dryRun}</p>
              </div>
            </div>
            <div className="cli-row" style={{ marginTop: 32 }}>
              <div className="cli">
                <span className="prompt">$</span>
                <code>{dryRun}</code>
                <CopyCommand command={dryRun} />
              </div>
            </div>
            <div className="text-links">
              <Link href={`/alternatives/${platform.slug}`}>
                compare {platform.name} alternatives →
              </Link>
              <Link href="/migrations">browse every migration page →</Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
