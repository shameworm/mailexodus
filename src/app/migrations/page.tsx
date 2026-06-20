import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { allMigrationPairs, platforms } from "@/lib/migrations";

export const metadata: Metadata = {
  title: "Email platform migration pages",
  description:
    "Browse public mailexodus migration pages for Klaviyo, Customer.io, Mailchimp, ActiveCampaign, Brevo, MailerLite, HubSpot, Loops, Sequenzy, and more.",
};

export default function MigrationsPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <span className="eyebrow">{"// migration map"}</span>
            <h1>public pages for every useful move.</h1>
            <p className="lede">
              Pick a source and destination, or compare alternatives before you choose. Each page
              explains the migration angle, adapter notes, dry-run command, and what mailexodus can
              move through the open schema.
            </p>
            <div className="chips">
              {platforms.map((platform) => (
                <span className={platform.slug === "sequenzy" ? "chip pr" : "chip"} key={platform.slug}>
                  {platform.name.toLowerCase()}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow mint">{"// routes"}</span>
            <h2>migrating from X to Y pages</h2>
            <div className="migration-grid">
              {allMigrationPairs.map((pair) => (
                <Link className="migration-card" href={`/migrating-from/${pair.from.slug}/to/${pair.to.slug}`} key={pair.slug}>
                  <span className="route">
                    /migrating-from/{pair.from.slug}/to/{pair.to.slug}
                  </span>
                  <h3>{pair.title}</h3>
                  <p>{pair.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="block">
          <div className="wrap">
            <span className="eyebrow mint">{"// listicles"}</span>
            <h2>21+ best alternatives pages</h2>
            <div className="migration-grid">
              {platforms.map((platform) => (
                <Link className="migration-card" href={`/alternatives/${platform.slug}`} key={platform.slug}>
                  <span className="route">/alternatives/{platform.slug}</span>
                  <h3>21+ best {platform.name} alternatives</h3>
                  <p>
                    Compare replacements for {platform.name}, then run the mailexodus script to see
                    what will move cleanly before committing to a new platform.
                  </p>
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
