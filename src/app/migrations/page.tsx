import type { Metadata } from "next";
import Link from "next/link";
import { MigrationPlanner } from "@/components/migration-planner";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { fromPlatforms, toPlatforms } from "@/lib/migrations";
import { getDestinationGroups } from "@/lib/provider-coverage";

export const metadata: Metadata = {
  title: "Email platform migrations",
  description:
    "Plan migrations from or to Klaviyo, Customer.io, Mailchimp, ActiveCampaign, Brevo, MailerLite, HubSpot, and more. Compare source exports, destination imports, and review gaps.",
};

export default function MigrationsPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <div className="crumbs">
              <Link href="/">home</Link>
              <span className="sep">/</span>
              <span>migrations</span>
            </div>
            <span className="eyebrow">{"// migration map"}</span>
            <h1>every migration, one schema.</h1>
            <p className="lede">
              Choose where you&apos;re coming from and where you&apos;re going. mailexodus shows what
              moves cleanly, what needs review, and what stays behind — computed live from source
              export coverage and destination import coverage.
            </p>
          </div>
        </section>

        <section className="block tight">
          <div className="wrap">
            <MigrationPlanner />
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow mint">{"// migrate from"}</span>
            <h2>leave any platform.</h2>
            <p className="body-lg">
              Each source page carries its real coverage — what the API exposes, what needs review,
              and what destination gaps can block the route.
            </p>
            <div className="migration-grid">
              {fromPlatforms.map((platform) => (
                <Link className="migration-card" href={`/migrate-from/${platform.slug}`} key={platform.slug}>
                  <span className="route">/migrate-from/{platform.slug}</span>
                  <h3>Migrate from {platform.name}</h3>
                  <p>
                    {platform.mode} · {platform.supportedGroups.slice(0, 4).join(", ")}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow mint">{"// migrate to"}</span>
            <h2>move into a new model.</h2>
            <p className="body-lg">
              Normalize your current platform into the portable schema, then render it into a new
              destination&apos;s shape only where that destination exposes a safe import surface.
            </p>
            <div className="migration-grid">
              {toPlatforms.map((platform) => (
                <Link className="migration-card" href={`/migrate-to/${platform.slug}`} key={platform.slug}>
                  <span className="route">/migrate-to/{platform.slug}</span>
                  <h3>Migrate to {platform.name}</h3>
                  <p>
                    {platform.category} · imports {getDestinationGroups(platform).slice(0, 4).join(", ")}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow mint">{"// alternatives"}</span>
            <h2>compare before you commit.</h2>
            <p className="body-lg">
              Weighing replacements? Each listicle pairs the shortlist with a real migration plan.
            </p>
            <div className="migration-grid">
              {fromPlatforms.map((platform) => (
                <Link className="migration-card" href={`/alternatives/${platform.slug}`} key={platform.slug}>
                  <span className="route">/alternatives/{platform.slug}</span>
                  <h3>21+ best {platform.name} alternatives</h3>
                  <p>Compare replacements for {platform.name}, then run the script before you switch.</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
