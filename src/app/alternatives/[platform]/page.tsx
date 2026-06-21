import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyCommand } from "@/components/landing-interactions";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { fromPlatforms, getAlternativesFor, getPlatform } from "@/lib/migrations";
import { getCoverageMatrix } from "@/lib/provider-coverage";

type Props = {
  params: Promise<{
    platform: string;
  }>;
};

function isComparable(slug: string) {
  const platform = getPlatform(slug);
  return platform && platform.slug !== "sequenzy" && platform.slug !== "other"
    ? platform
    : undefined;
}

export function generateStaticParams() {
  return fromPlatforms.map((platform) => ({
    platform: platform.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform: slug } = await params;
  const platform = isComparable(slug);

  if (!platform) {
    return {
      title: "Alternatives not found",
    };
  }

  return {
    title: `21+ best ${platform.name} alternatives`,
    description: `Compare ${platform.name} alternatives and use mailexodus to plan a clean migration before rebuilding contacts, templates, segments, and flows.`,
  };
}

export default async function AlternativesPage({ params }: Props) {
  const { platform: slug } = await params;
  const platform = isComparable(slug);

  if (!platform) {
    notFound();
  }

  const alternatives = getAlternativesFor(platform.slug);
  const command = `npx mailexodus@latest info ${platform.slug}`;
  const coverage = getCoverageMatrix(platform);

  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <div className="crumbs">
              <Link href="/">home</Link>
              <span className="sep">/</span>
              <Link href="/migrations">migrations</Link>
              <span className="sep">/</span>
              <span>{platform.name} alternatives</span>
            </div>
            <span className="eyebrow">{"// alternatives"}</span>
            <h1>
              21+ best <span className="accent">{platform.name}</span> alternatives.
            </h1>
            <p className="lede">
              A practical comparison for teams leaving {platform.name}. The point is not just to
              pick another logo. It is to move contacts, templates, segments, and automations with a
              clear report before anything breaks.
            </p>
            <div className="cli-row">
              <div className="cli">
                <span className="prompt">$</span>
                <code>{command}</code>
                <CopyCommand command={command} />
              </div>
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap article-grid">
            <aside className="toc-card">
              <span className="label">shortlist</span>
              <a href="#quick-picks">quick picks</a>
              <a href="#coverage">migration coverage</a>
              <a href="#list">the list</a>
              <a href="#script">migration script</a>
            </aside>

            <article className="article-copy">
              <span className="eyebrow mint" id="quick-picks">
                {"// quick picks"}
              </span>
              <h2>what to choose instead of {platform.name}.</h2>
              <p>
                {platform.name} is strongest for teams that need {platform.bestFor.toLowerCase()}{" "}
                Teams usually start looking elsewhere when pricing, operations, or automation
                ownership no longer fit the business.
              </p>
              <div className="moves-grid">
                <div className="mcol yes">
                  <div className="mhead">why teams leave</div>
                  <ul>
                    {platform.whyTeamsLeave.map((item) => (
                      <li key={item}>
                        <span className="mk">+</span>
                        <div>{item}</div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mcol yes">
                  <div className="mhead">best first move</div>
                  <ul>
                    <li>
                      <span className="mk">+</span>
                      <div>
                        Run mailexodus against {platform.name} before you commit to a destination.
                      </div>
                    </li>
                    <li>
                      <span className="mk">+</span>
                      <div>Use the dry-run report to compare how each alternative handles your objects.</div>
                    </li>
                  </ul>
                </div>
              </div>

              <span className="eyebrow mint" id="coverage">
                {"// migration coverage"}
              </span>
              <h2>what the script can move from {platform.name}.</h2>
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

              <span className="eyebrow mint" id="list">
                {"// 21+ alternatives"}
              </span>
              <h2>the alternatives list.</h2>
              <div className="listicle">
                {alternatives.map((alternative, index) => (
                  <section className="alt-item" key={alternative.slug}>
                    <span className="alt-rank">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{alternative.name}</h3>
                      <p>
                        <b>Best for:</b> {alternative.bestFor}
                      </p>
                      <p>
                        <b>Tradeoff:</b> {alternative.tradeoff}
                      </p>
                      <p>
                        <b>Migration angle:</b> {alternative.migrationAngle}
                      </p>
                    </div>
                  </section>
                ))}
              </div>

              <span className="eyebrow mint" id="script">
                {"// script"}
              </span>
              <h2>use the script before you choose the replacement.</h2>
              <p>
                mailexodus is the neutral layer between {platform.name} and the destination. Run it
                once to see what moves cleanly, what becomes partial, and what needs manual review.
                That report is more useful than a feature comparison table because it is based on
                your actual account shape.
              </p>
              <div className="cli-row">
                <div className="cli">
                  <span className="prompt">$</span>
                  <code>{command}</code>
                  <CopyCommand command={command} />
                </div>
              </div>
              <div className="text-links">
                <Link href={`/migrate-from/${platform.slug}`}>
                  see the {platform.name} migration guide →
                </Link>
                <Link href="/#planner">try the migration planner →</Link>
              </div>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
