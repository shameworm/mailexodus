import Link from "next/link";
import {
  CopyCommand,
  GitHubStars,
  HeroTerminal,
  PipelineSignature,
  Reveal,
  StatNumber,
} from "@/components/landing-interactions";
import { MigrationPlanner } from "@/components/migration-planner";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { featuredFromSlugs, getPlatform, platforms } from "@/lib/migrations";
import { canonicalGroups } from "@/lib/provider-coverage";

const command = "npx mailexodus@latest migrate --from klaviyo --dry-run";
const sourceCount = platforms.filter(
  (platform) => platform.slug !== "sequenzy" && platform.slug !== "other",
).length;

export default function Home() {
  const featuredFrom = featuredFromSlugs
    .map((slug) => getPlatform(slug))
    .filter((platform): platform is NonNullable<typeof platform> => Boolean(platform));

  return (
    <>
      <SiteNav />
      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <div className="badge-row">
                <span className="badge">
                  <span className="b-dot" /> free forever
                </span>
                <span className="badge">
                  <span className="b-dot amber" /> open source · MIT
                </span>
                <span className="badge">
                  <span className="b-dot" /> platform agnostic
                </span>
              </div>
              <h1>
                leave your email platform. take the <span className="glow">flows</span> with you.
              </h1>
              <p className="lede">
                Migrate contacts, segments, templates, and the automations everyone swears
                you&apos;ll lose &mdash; straight over your old platform&apos;s API.{" "}
                <b>Not a checklist. A command.</b>
              </p>

              <div className="cli-row">
                <div className="cli">
                  <span className="prompt">$</span>
                  <code>
                    mailexodus migrate <span className="flag">--from</span>{" "}
                    <span className="arg">klaviyo</span> <span className="flag">--dry-run</span>
                  </code>
                  <CopyCommand command={command} />
                </div>
              </div>
              <div className="cli-row">
                <a className="btn-primary" href="#planner">
                  see what moves <span>→</span>
                </a>
                <a className="btn-ghost" href="https://github.com/Sequenzy/mailexodus">
                  star on github <GitHubStars />
                </a>
              </div>
              <p className="supports">
                <b>reads from:</b> klaviyo · customer.io · mailchimp · activecampaign · brevo ·
                mailerlite · hubspot · {sourceCount - 7}+ more
              </p>
            </div>

            <HeroTerminal />
          </div>
        </section>

        <section className="stats-band">
          <div className="wrap">
            <div className="stats">
              <div className="stat">
                <div>
                  <StatNumber value={sourceCount} suffix="+" />
                </div>
                <div className="l">source adapters</div>
              </div>
              <div className="stat">
                <div>
                  <StatNumber value={canonicalGroups.length} />
                </div>
                <div className="l">object types normalized</div>
              </div>
              <div className="stat">
                <div>
                  <StatNumber value={1} />
                </div>
                <div className="l">open portable schema</div>
              </div>
              <div className="stat">
                <div>
                  <span className="n">
                    <span className="u">$</span>0
                  </span>
                </div>
                <div className="l">forever, MIT licensed</div>
              </div>
            </div>
          </div>
        </section>

        <section className="pipeline-band">
          <div className="wrap">
            <Reveal>
              <PipelineSignature />
            </Reveal>
          </div>
        </section>

        <section className="block" id="why">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">// the difference</span>
              <h2>everyone hands you a pdf. this moves your stuff.</h2>
              <p className="body-lg">
                The category ships migration &ldquo;tools&rdquo; that are really checklists. Export
                this, rebuild that, good luck with the automations.{" "}
                <b>
                  mailexodus reads your old platform&apos;s API, normalizes everything to one open
                  schema, and writes it into the new one.
                </b>{" "}
                The parts that can be automated, are.
              </p>
            </Reveal>
            <Reveal className="wedge-grid" delay={80}>
              <div className="wcard old">
                <span className="tag">the usual</span>
                <h3>migration checklist.pdf</h3>
                <p>
                  A 40-item list and a weekend of copy-paste. Your flows get rebuilt by hand, from
                  screenshots, hoping every branch survived.
                </p>
              </div>
              <div className="wcard new">
                <span className="tag">mailexodus</span>
                <h3>one command</h3>
                <p>
                  Pulls contacts, fields, segments, templates, and flow definitions over APIs.
                  Rebuilds them in the destination and returns a report of exactly what moved.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="block tight" id="planner">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow mint">// the migration helper</span>
              <h2>see your migration before you run it.</h2>
              <p className="body-lg">
                Pick where you&apos;re leaving. mailexodus maps that provider&apos;s real API surface
                to one portable schema and shows you exactly what moves cleanly, what a human should
                review, and what stays behind. <b>A live dry-run &mdash; no signup, no writes.</b>
              </p>
            </Reveal>
            <Reveal delay={60}>
              <MigrationPlanner />
            </Reveal>
          </div>
        </section>

        <section className="block" id="moves">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow mint">// honesty</span>
              <h2>what moves, and what doesn&apos;t.</h2>
              <p className="body-lg">
                No tool can move everything, and anyone who says otherwise is selling you the
                checklist. Here&apos;s the real line.
              </p>
            </Reveal>
            <Reveal className="moves-grid" delay={80}>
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
            </Reveal>
            <Reveal>
              <p className="moves-foot">
                You see exactly what transferred and what needs review.{" "}
                <b>Before you commit, not after.</b>
              </p>
            </Reveal>
          </div>
        </section>

        <section className="block" id="how">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">// how it works</span>
              <h2>three steps. one schema in the middle.</h2>
            </Reveal>
            <Reveal className="steps" delay={80}>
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
            </Reveal>
          </div>
        </section>

        <section className="block" id="schema">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow mint">// the standard</span>
              <h2>one open schema for portable email automation.</h2>
            </Reveal>
            <Reveal className="schema-grid" delay={60}>
              <div>
                <p className="body-lg">
                  The hard part was never reading flows. It&apos;s that every platform models them
                  differently. Klaviyo triggers on metrics, Customer.io on events, Mailchimp on
                  lists.{" "}
                  <b>
                    mailexodus defines a normalized shape every adapter reads into and writes out of.
                  </b>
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
            </Reveal>
          </div>
        </section>

        <section className="block" id="run">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">// two ways to run it</span>
              <h2>a command, or an agent.</h2>
            </Reveal>
            <Reveal className="ways" delay={80}>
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
            </Reveal>
          </div>
        </section>

        <section className="block" id="platforms">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">// adapters</span>
              <h2>bring your old tool.</h2>
              <p className="body-lg">
                Read-side adapters available or in progress. Destination adapters use the same
                portable schema, so new write targets can be added without rewriting every source.
              </p>
            </Reveal>
            <Reveal className="chips" delay={60}>
              {platforms.map((platform) => (
                <Link className="chip" href="/migrations" key={platform.slug}>
                  {platform.name.toLowerCase()}
                </Link>
              ))}
              <a className="chip pr" href="https://github.com/Sequenzy/mailexodus/issues/new">
                your tool? open a pr →
              </a>
            </Reveal>
          </div>
        </section>

        <section className="block" id="routes">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow mint">// migration pages</span>
              <h2>pick the platform you&apos;re leaving.</h2>
              <p className="body-lg">
                Every supported source has its own page — real API coverage, adapter notes, and a
                live dry-run you can run against any destination. Plus an alternatives guide for each.
              </p>
            </Reveal>
            <Reveal className="migration-grid" delay={80}>
              {featuredFrom.map((platform) => (
                <Link
                  className="migration-card"
                  href={`/migrate-from/${platform.slug}`}
                  key={platform.slug}
                >
                  <span className="route">/migrate-from/{platform.slug}</span>
                  <h3>Migrate from {platform.name}</h3>
                  <p>
                    {platform.mode} — move {platform.supportedGroups.slice(0, 4).join(", ")}, and
                    more, with an explicit can/cannot-migrate report.
                  </p>
                </Link>
              ))}
            </Reveal>
            <Reveal>
              <div className="text-links">
                <Link href="/migrations">see every migrate-from &amp; migrate-to page →</Link>
                <Link href="/alternatives/klaviyo">read a sample alternatives page →</Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="block" id="faq">
          <div className="wrap">
            <Reveal>
              <span className="eyebrow">// questions</span>
              <h2>the things you&apos;re actually wondering.</h2>
            </Reveal>
            <Reveal className="faq" delay={60}>
              <Faq q="Is mailexodus really free?">
                Yes. It&apos;s open source under the MIT license and runs on your own machine. There
                is no account, no paywall, and no &ldquo;contact sales&rdquo; to get a migration
                report. Sequenzy sponsors the project as the first write destination, but the CLI,
                the schema, and every source adapter are free to use and fork.
              </Faq>
              <Faq q="Does my subscriber data leave my computer?">
                A dry run inspects your source provider and produces a report locally &mdash; nothing
                is written anywhere. Use read-only API keys for inspection, and only add destination
                write scopes when you&apos;ve reviewed the report and run <code>--commit</code>{" "}
                yourself.
              </Faq>
              <Faq q="What happens to my deliverability and sender reputation?">
                It stays behind, because it has to. Reputation is earned per-platform and can&apos;t
                be exported by anyone. mailexodus is explicit about this: plan domain authentication
                and a warmup window, and keep the old platform live until the new one is trusted.
              </Faq>
              <Faq q="Can it actually move my automations and flows?">
                Where the source API exposes them, yes &mdash; triggers, delays, conditional splits,
                and sends are normalized into the portable schema. Branch logic that an API
                won&apos;t fully reveal is flagged as <b>needs review</b> rather than silently
                dropped, so you activate it deliberately.
              </Faq>
              <Faq q="Which platforms can I migrate between?">
                {sourceCount}+ sources today &mdash; Klaviyo, Mailchimp, Customer.io, ActiveCampaign,
                Brevo, MailerLite, HubSpot, and more. Sequenzy is the live write target; other
                destinations receive the normalized schema handoff while their write adapters land.
                Run the planner above for any pair.
              </Faq>
              <Faq q="Can an AI agent run the migration for me?">
                Yes. mailexodus ships as an MCP server and a bundled agent skill. An agent can list
                adapters, inspect coverage, generate the dry-run report, and stage the exact command
                &mdash; then hand it to you for approval before anything is committed.
              </Faq>
            </Reveal>
          </div>
        </section>

        <section className="finale" id="get">
          <div className="wrap wrap-narrow">
            <Reveal>
              <span className="eyebrow">// it&apos;s free, it&apos;s yours</span>
              <h2>stop being held hostage by an export button.</h2>
              <p className="lede">
                Your audience, your automations, your years of work. Take them with you &mdash; in
                one command.
              </p>
              <div className="cli-row">
                <div className="cli">
                  <span className="prompt">$</span>
                  <code>npx mailexodus@latest migrate --dry-run</code>
                  <CopyCommand command="npx mailexodus@latest migrate --dry-run" />
                </div>
              </div>
              <div className="cli-row">
                <a className="btn-primary" href="https://github.com/Sequenzy/mailexodus">
                  star on github <GitHubStars /> <span>→</span>
                </a>
                <a className="btn-ghost" href="https://www.npmjs.com/package/mailexodus">
                  npm package
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function Step({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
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

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="faq-item">
      <summary>
        {q}
        <span className="q-mark" aria-hidden="true" />
      </summary>
      <div className="faq-a">{children}</div>
    </details>
  );
}
