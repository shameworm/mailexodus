import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyCommand } from "@/components/landing-interactions";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { allMigrationPairs, getMigrationPair } from "@/lib/migrations";

type Props = {
  params: Promise<{
    from: string;
    to: string;
  }>;
};

export function generateStaticParams() {
  return allMigrationPairs.map((pair) => ({
    from: pair.from.slug,
    to: pair.to.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { from, to } = await params;
  const pair = getMigrationPair(from, to);

  if (!pair) {
    return {
      title: "Migration not found",
    };
  }

  return {
    title: pair.title,
    description: pair.description,
    openGraph: {
      title: `${pair.title} with mailexodus`,
      description: pair.description,
    },
  };
}

export default async function MigrationPage({ params }: Props) {
  const { from, to } = await params;
  const pair = getMigrationPair(from, to);

  if (!pair) {
    notFound();
  }

  const dryRunCommand = `npx mailexodus@latest migrate --from ${pair.from.slug} --to ${pair.to.slug} --dry-run`;
  const commitCommand = `npx mailexodus@latest migrate --from ${pair.from.slug} --to ${pair.to.slug} --commit`;

  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <span className="eyebrow">{"// migration path"}</span>
            <h1>
              migrate from <span className="accent">{pair.from.name}</span> to {pair.to.name}.
            </h1>
            <p className="lede">
              {pair.description} mailexodus reads {pair.from.name}, normalizes the graph, and renders
              a {pair.to.name} plan you can inspect before committing.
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
          <div className="wrap">
            <span className="eyebrow mint">{"// route plan"}</span>
            <h2>what this migration cares about.</h2>
            <div className="pair-grid">
              <div className="report-card">
                <span className="label">source</span>
                <h3>{pair.from.name}</h3>
                <p>{pair.from.angle}.</p>
              </div>
              <div className="report-card">
                <span className="label">destination</span>
                <h3>{pair.to.name}</h3>
                <p>{pair.to.angle}.</p>
              </div>
            </div>

            <div className="moves-grid">
              <div className="mcol yes">
                <div className="mhead">{"-> adapter checks"}</div>
                <ul>
                  {pair.proof.map((item) => (
                    <li key={item}>
                      <span className="mk">+</span>
                      <div>{item}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mcol no">
                <div className="mhead">manual review</div>
                <ul>
                  <li>
                    <span className="mk">x</span>
                    <div>
                      Sender reputation, warmup, and provider-specific authentication still need a
                      human rollout plan.
                    </div>
                  </li>
                  <li>
                    <span className="mk">x</span>
                    <div>
                      Historical analytics and contacts already mid-automation remain in{" "}
                      {pair.from.name}.
                    </div>
                  </li>
                  <li>
                    <span className="mk">x</span>
                    <div>
                      Destination-only design blocks may need template cleanup after HTML import.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow">{"// dry run first"}</span>
            <h2>run the report before writing anything.</h2>
            <p className="body-lg">
              mailexodus is designed to show the migration boundary before it mutates the
              destination. Use the dry-run report to review counts, skipped objects, partial flow
              branches, and Sequenzy-specific sequence output when Sequenzy is the target.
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
                <code>{commitCommand}</code>
                <CopyCommand command={commitCommand} />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
