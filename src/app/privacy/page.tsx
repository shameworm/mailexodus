import type { Metadata } from "next";
import { SiteFooter, SiteNav } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for mailexodus, the email platform migration CLI, MCP server, and website.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <span className="eyebrow">{"// privacy"}</span>
            <h1>privacy policy.</h1>
            <p className="lede">
              mailexodus is designed around local dry runs, explicit reports, and minimal data
              collection. This page explains what the website and tools do with migration data.
            </p>
          </div>
        </section>
        <section className="block">
          <div className="wrap article-grid">
            <aside className="toc-card">
              <span className="label">policy</span>
              <a href="#data">data</a>
              <a href="#migration">migration runs</a>
              <a href="#providers">providers</a>
              <a href="#contact">contact</a>
            </aside>
            <article className="article-copy">
              <span className="eyebrow mint" id="data">{"// data"}</span>
              <h2>website data.</h2>
              <p>
                The public website serves documentation, migration pages, and package links. It may
                receive normal hosting logs from Vercel such as request URL, IP-derived region,
                user agent, timestamp, and response status. We do not need account credentials or
                subscriber files to browse the site.
              </p>

              <span className="eyebrow mint" id="migration">{"// migration runs"}</span>
              <h2>migration data.</h2>
              <p>
                The CLI and MCP server are built for local execution. A dry run should inspect your
                source provider and produce a report before any destination write. Do not paste API
                keys, subscriber exports, or provider credentials into public issues or chats.
              </p>
              <p>
                When you run mailexodus locally, provider data is processed in your environment
                unless you explicitly wire a hosted service or destination workflow. The project
                aims to keep subscriber records, consent state, tags, segments, templates, and flow
                reports under your control.
              </p>

              <span className="eyebrow mint" id="providers">{"// providers"}</span>
              <h2>provider credentials.</h2>
              <p>
                Provider API keys are used only for the providers you connect. Permission scopes
                should be read-only for dry runs. Destination write scopes should be added only
                after reviewing the report and approving a commit run.
              </p>
              <p>
                Sender reputation, historical analytics, live automation state, and provider-native
                private assets are not portable and should be reviewed inside the original provider.
              </p>

              <span className="eyebrow mint" id="contact">{"// contact"}</span>
              <h2>contact.</h2>
              <p>
                For privacy questions, open an issue in the public repository or contact the
                Sequenzy team through the usual Sequenzy support channel.
              </p>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
