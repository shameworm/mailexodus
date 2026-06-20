import Link from "next/link";
import { CopyCommand } from "@/components/landing-interactions";
import type { MigrationPair } from "@/lib/migrations";
import { getCoverageMatrix } from "@/lib/provider-coverage";

export function MigrationArticle({ pair }: { pair: MigrationPair }) {
  const dryRunCommand = `npx mailexodus@latest migrate --from ${pair.from.slug} --to ${pair.to.slug} --dry-run`;
  const commitCommand = `npx mailexodus@latest migrate --from ${pair.from.slug} --to ${pair.to.slug} --commit`;
  const coverage = getCoverageMatrix(pair.from);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">{"// migration guide"}</span>
          <h1>
            migrating from <span className="accent">{pair.from.name}</span> to {pair.to.name}.
          </h1>
          <p className="lede">
            {pair.description} This page is written for operators who need a real migration plan,
            not another export checklist.
          </p>
          <div className="cli-row">
            <div className="cli">
              <span className="prompt">$</span>
              <code>{dryRunCommand}</code>
              <CopyCommand command={dryRunCommand} />
            </div>
          </div>
        </div>
      </section>

      <section className="block">
        <div className="wrap article-grid">
          <aside className="toc-card">
            <span className="label">guide</span>
            <a href="#fit">when this move makes sense</a>
            <a href="#moves">what moves</a>
            <a href="#plan">migration plan</a>
            <a href="#script">script it</a>
          </aside>

          <article className="article-copy">
            <span className="eyebrow mint" id="fit">
              {"// fit"}
            </span>
            <h2>when {pair.from.name} to {pair.to.name} makes sense.</h2>
            <p>
              {pair.from.name} is best when you want {pair.from.bestFor.toLowerCase()} Moving to{" "}
              {pair.to.name} makes sense when the destination model is a better fit for the way your
              team now runs campaigns, sequences, and lifecycle operations.
            </p>
            <p>
              The risky part is not usually the CSV export. It is the automation graph: triggers,
              delays, conditional branches, template references, list membership, and consent
              state. mailexodus puts a portable schema in the middle so those objects can be
              inspected before they become {pair.to.name} objects.
            </p>

            <span className="eyebrow mint" id="moves">
              {"// transfer boundary"}
            </span>
            <h2>exactly what can and cannot migrate.</h2>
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
              <div className="mcol yes">
                <div className="mhead">needs review</div>
                <ul>
                  {(coverage.needsReview.length ? coverage.needsReview : ["provider limitations still need final operator review"]).map((item) => (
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
            <div className="report-card callout">
              <span className="label">source adapter</span>
              <h3>{pair.from.mode}</h3>
              <p>{pair.from.mapping}</p>
              <p>{pair.from.limitations}</p>
            </div>

            <span className="eyebrow mint" id="plan">
              {"// plan"}
            </span>
            <h2>a practical migration sequence.</h2>
            <ol className="number-list">
              {pair.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>

            <div className="report-card callout">
              <span className="label">destination note</span>
              <h3>{pair.to.slug === "sequenzy" ? "first write adapter" : "planned destination adapter"}</h3>
              <p>{pair.destinationNote}</p>
            </div>

            <span className="eyebrow mint" id="script">
              {"// script"}
            </span>
            <h2>promote the script, not a services engagement.</h2>
            <p>
              Start with the dry run. It gives you a migration report with moved, partial, skipped,
              and manual-review objects. When the report looks right, wire credentials and run the
              commit path from a controlled machine.
            </p>
            <div className="ways">
              <div className="way">
                <span className="wt">inspect</span>
                <h3>dry-run report</h3>
                <p>{dryRunCommand}</p>
              </div>
              <div className="way">
                <span className="wt">write</span>
                <h3>commit after review</h3>
                <p>{commitCommand}</p>
              </div>
            </div>
            <div className="cli-row" style={{ marginTop: 34 }}>
              <div className="cli">
                <span className="prompt">$</span>
                <code>{dryRunCommand}</code>
                <CopyCommand command={dryRunCommand} />
              </div>
            </div>
            <div className="text-links">
              <Link href={`/alternatives/${pair.from.slug}`}>
                compare {pair.from.name} alternatives →
              </Link>
              <Link href="/migrations">browse every migration page →</Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
