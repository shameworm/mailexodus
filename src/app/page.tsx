import Link from "next/link";
import { CopyCommand, PipelineSignature } from "@/components/landing-interactions";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { allMigrationPairs, platforms } from "@/lib/migrations";
import { getCoverageMatrix, getProviderCoverage } from "@/lib/provider-coverage";

const command = "npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run";

export default function Home() {
  const featured = allMigrationPairs.slice(0, 8);
  const klaviyo = getProviderCoverage("klaviyo");
  const landingCoverage = klaviyo ? getCoverageMatrix(klaviyo) : undefined;

  return (
    <>
      <SiteNav />
      <main id="top">
        <section className="hero">
          <div className="wrap">
            <span className="eyebrow">{"// free · open source · platform agnostic"}</span>
            <h1>
              leave your email platform. take the <span className="glow">flows</span> with you.
            </h1>
            <p className="lede">
              Automated migration between email tools. Contacts, segments, templates, and the
              automations everyone tells you you&apos;ll lose. <b>Not a checklist. A command.</b>
            </p>

            <div className="cli-row">
              <div className="cli">
                <span className="prompt">$</span>
                <code>
                  mailexodus migrate <span className="flag">--from</span>{" "}
                  <span className="arg">klaviyo</span> <span className="flag">--to</span>{" "}
                  <span className="arg">sequenzy</span>
                </code>
                <CopyCommand command={command} />
              </div>
            </div>
            <div className="cli-row">
              <a className="btn-primary" href="#get">
                get started <span>→</span>
              </a>
              <a className="btn-ghost" href="https://github.com/Sequenzy/mailexodus">
                star on github
              </a>
            </div>
            <p className="supports">
              <b>reads from:</b> klaviyo · customer.io · mailchimp · activecampaign · brevo ·
              mailerlite · hubspot · and more
            </p>
          </div>
        </section>

        <section className="pipeline-band">
          <div className="wrap">
            <PipelineSignature />
          </div>
        </section>

        <section className="block" id="coverage">
          <div className="wrap">
            <span className="eyebrow mint">{"// coverage"}</span>
            <h2>migrate from where, to where.</h2>
            <p className="body-lg">
              mailexodus reads provider APIs into one canonical shape, then renders a migration
              report before any write happens. The source-side coverage is explicit, so operators
              know what is portable and what still needs review.
            </p>
            <div className="moves-grid">
              <div className="mcol yes">
                <div className="mhead">migrate from</div>
                <ul>
                  {platforms
                    .filter((platform) => platform.slug !== "sequenzy" && platform.slug !== "other")
                    .slice(0, 12)
                    .map((platform) => (
                      <li key={platform.slug}>
                        <span className="mk">+</span>
                        <div>
                          <b>{platform.name}</b>
                          <span className="sub">{platform.mode}</span>
                        </div>
                      </li>
                    ))}
                </ul>
                <div className="text-links">
                  <Link href="/migrations">see every source →</Link>
                </div>
              </div>
              <div className="mcol yes">
                <div className="mhead">migrate to</div>
                <ul>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>Sequenzy</b>
                      <span className="sub">first write adapter for campaigns, sequences, segments, and review notes</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">?</span>
                    <div>
                      <b>Other providers</b>
                      <span className="sub">planned adapter handoff through the canonical schema</span>
                    </div>
                  </li>
                </ul>
                <div className="cli-row" style={{ marginTop: 24 }}>
                  <div className="cli">
                    <span className="prompt">$</span>
                    <code>npx mailexodus@latest coverage</code>
                    <CopyCommand command="npx mailexodus@latest coverage" />
                  </div>
                </div>
              </div>
            </div>
            {landingCoverage ? (
              <div className="coverage-board" style={{ marginTop: 18 }}>
                <div className="mcol yes">
                  <div className="mhead">can migrate from Klaviyo</div>
                  <ul>
                    {landingCoverage.canMigrate.map((item) => (
                      <li key={item}>
                        <span className="mk">+</span>
                        <div>{item}</div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mcol yes">
                  <div className="mhead">needs review</div>
                  <ul>
                    {landingCoverage.needsReview.map((item) => (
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
                    {landingCoverage.cannotMigrate.slice(0, 7).map((item) => (
                      <li key={item}>
                        <span className="mk">x</span>
                        <div>{item}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="block" id="why">
          <div className="wrap">
            <span className="eyebrow">{"// the difference"}</span>
            <h2>everyone hands you a pdf. this moves your stuff.</h2>
            <p className="body-lg">
              The category ships migration “tools” that are really checklists. Export this,
              rebuild that, good luck with the automations.{" "}
              <b>
                mailexodus reads your old platform&apos;s API, normalizes everything to one open
                schema, and writes it into the new one.
              </b>{" "}
              The parts that can be automated, are.
            </p>
            <div className="wedge-grid">
              <div className="wcard old">
                <span className="tag">{"// the usual"}</span>
                <h3>migration checklist.pdf</h3>
                <p>
                  A 40-item list and a weekend of copy-paste. Your flows get rebuilt by hand, from
                  screenshots, hoping every branch survived.
                </p>
              </div>
              <div className="wcard new">
                <span className="tag">{"// mailexodus"}</span>
                <h3>one command</h3>
                <p>
                  Pulls contacts, fields, segments, templates, and flow definitions over APIs.
                  Rebuilds them in the destination and returns a report of exactly what moved.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="block" id="moves">
          <div className="wrap">
            <span className="eyebrow mint">{"// honesty"}</span>
            <h2>what moves, and what doesn&apos;t.</h2>
            <p className="body-lg">
              No tool can move everything, and anyone who says otherwise is selling you the
              checklist. Here&apos;s the real line.
            </p>
            <div className="moves-grid">
              <div className="mcol yes">
                <div className="mhead">→ moves cleanly</div>
                <ul>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>subscribers and profiles</b>
                      <span className="sub">with consent state and timestamps preserved</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>custom fields, lists, groups, and tags</b>
                    </div>
                  </li>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>segments as rules</b>
                      <span className="sub">rewritten for the destination&apos;s model</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>HTML templates and campaigns</b>
                    </div>
                  </li>
                  <li>
                    <span className="mk">+</span>
                    <div>
                      <b>flows</b>
                      <span className="sub">
                        triggers, delays, conditional splits, and sends where APIs expose them
                      </span>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="mcol no">
                <div className="mhead">− stays behind</div>
                <ul>
                  <li>
                    <span className="mk">×</span>
                    <div>
                      <b>sender reputation</b>
                      <span className="sub">it is earned at the new platform, not exported</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">×</span>
                    <div>
                      <b>historical analytics</b>
                      <span className="sub">opens, clicks, and revenue history live in old tools</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">×</span>
                    <div>
                      <b>contacts mid-flight</b>
                      <span className="sub">people currently inside an automation finish it there</span>
                    </div>
                  </li>
                  <li>
                    <span className="mk">×</span>
                    <div>
                      <b>A/B test history and provider-only assets</b>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
            <p className="moves-foot">
              You see exactly what transferred and what needs review. <b>Before you commit, not after.</b>
            </p>
          </div>
        </section>

        <section className="block" id="how">
          <div className="wrap">
            <span className="eyebrow">{"// how it works"}</span>
            <h2>three steps. one schema in the middle.</h2>
            <div className="steps">
              <Step number="01" title="read">
                Pull contacts, fields, segments, templates, and flow definitions straight from the
                source platform&apos;s API. Dry-run locally before writing anything.
              </Step>
              <Step number="02" title="normalize">
                Map every platform to one portable schema. A welcome series is a welcome series,
                whatever tool drew the boxes.
              </Step>
              <Step number="03" title="render">
                Write the normalized graph into the destination and produce a report: moved, partial,
                skipped, and manual review.
              </Step>
            </div>
          </div>
        </section>

        <section className="block" id="schema">
          <div className="wrap">
            <span className="eyebrow mint">{"// the standard"}</span>
            <h2>one open schema for portable email automation.</h2>
            <div className="schema-grid">
              <div>
                <p className="body-lg">
                  The hard part was never reading flows. It&apos;s that every platform models them
                  differently. Klaviyo triggers on metrics, Customer.io on events, Mailchimp on
                  lists. <b>mailexodus defines a normalized shape every adapter reads into and writes out of.</b>
                </p>
                <div className="schema-links">
                  <a href="https://github.com/Sequenzy/mailexodus/tree/main/packages/mailexodus/lib">
                    read the schema →
                  </a>
                  <a href="https://github.com/Sequenzy/mailexodus/issues/new">
                    contribute an adapter →
                  </a>
                </div>
              </div>
              <div className="code-card" aria-label="Normalized flow schema example">
                <span className="c"># a flow, normalized</span>
                {"\n"}
                <span className="k">flow</span>:
                {"\n"}  <span className="p">name</span>: <span className="s">&quot;welcome series&quot;</span>
                {"\n"}  <span className="p">trigger</span>:
                {"\n"}    <span className="p">on</span>: <span className="s">subscribed</span>
                {"\n"}  <span className="p">steps</span>:
                {"\n"}    - <span className="k">wait</span>: <span className="s">2d</span>
                {"\n"}    - <span className="k">send</span>: <span className="s">&quot;email_01&quot;</span>
                {"\n"}    - <span className="k">split</span>:
                {"\n"}        <span className="p">if</span>: <span className="s">opened</span>
              </div>
            </div>
          </div>
        </section>

        <section className="block" id="run">
          <div className="wrap">
            <span className="eyebrow">{"// two ways to run it"}</span>
            <h2>a command, or an agent.</h2>
            <div className="ways">
              <div className="way">
                <span className="wt">cli</span>
                <h3>run it yourself</h3>
                <p>
                  One command from your terminal. Scriptable, CI-friendly, no dashboard. Dry-run
                  first, then commit when the report looks right.
                </p>
              </div>
              <div className="way">
                <span className="wt">mcp</span>
                <h3>hand it to an agent</h3>
                <p>
                  Ships as an MCP server. Point an agent at it to inspect adapters, plan the
                  migration, flag gaps, and prepare the command you approve.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="block" id="platforms">
          <div className="wrap">
            <span className="eyebrow">{"// adapters"}</span>
            <h2>bring your old tool.</h2>
            <p className="body-lg">
              Read-side adapters available or in progress. Destination adapters use the same
              portable schema, so new write targets can be added without rewriting every source.
            </p>
            <div className="chips">
              {platforms.map((platform) => (
                <Link className="chip" href="/migrations" key={platform.slug}>
                  {platform.name.toLowerCase()}
                </Link>
              ))}
              <a className="chip pr" href="https://github.com/Sequenzy/mailexodus/issues/new">
                your tool? open a pr →
              </a>
            </div>
          </div>
        </section>

        <section className="block" id="routes">
          <div className="wrap">
            <span className="eyebrow mint">{"// public migration pages"}</span>
            <h2>popular paths are already mapped.</h2>
            <p className="body-lg">
              Each route explains the source quirks, destination mapping, dry-run report, and the
              unsupported objects that need operator review. There are also listicles for teams
              comparing alternatives before they migrate.
            </p>
            <div className="migration-grid">
              {featured.map((pair) => (
                <Link className="migration-card" href={`/migrating-from/${pair.from.slug}/to/${pair.to.slug}`} key={pair.slug}>
                  <span className="route">
                    /migrating-from/{pair.from.slug}/to/{pair.to.slug}
                  </span>
                  <h3>{pair.title}</h3>
                  <p>{pair.description}</p>
                </Link>
              ))}
            </div>
            <div className="text-links">
              <Link href="/migrations">see every migration page →</Link>
              <Link href="/alternatives/klaviyo">read a sample alternatives page →</Link>
            </div>
          </div>
        </section>

        <section className="finale" id="get">
          <div className="wrap">
            <span className="eyebrow">{"// it's free, it's yours"}</span>
            <h2>stop being held hostage by an export button.</h2>
            <div className="cli-row">
              <div className="cli">
                <span className="prompt">$</span>
                <code>npx mailexodus@latest migrate --dry-run</code>
                <CopyCommand command="npx mailexodus@latest migrate --dry-run" />
              </div>
            </div>
            <div className="cli-row">
              <a className="btn-primary" href="https://github.com/Sequenzy/mailexodus">
                star on github
              </a>
              <a className="btn-ghost" href="https://www.npmjs.com/package/mailexodus">
                npm package →
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Step({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <div className="step">
      <span className="num">{number}</span>
      <h3>
        <span className="accent">{title}</span>
      </h3>
      <p>{children}</p>
    </div>
  );
}
