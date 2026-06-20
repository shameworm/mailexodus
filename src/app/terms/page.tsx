import type { Metadata } from "next";
import { SiteFooter, SiteNav } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for mailexodus, the email platform migration CLI, MCP server, and website.",
};

export default function TermsPage() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="page-hero">
          <div className="wrap">
            <span className="eyebrow">{"// terms"}</span>
            <h1>terms of use.</h1>
            <p className="lede">
              mailexodus is open source migration tooling. These terms set practical expectations
              for using the website, CLI, MCP server, schema, and generated migration plans.
            </p>
          </div>
        </section>
        <section className="block">
          <div className="wrap article-grid">
            <aside className="toc-card">
              <span className="label">terms</span>
              <a href="#scope">scope</a>
              <a href="#migration">migration use</a>
              <a href="#limits">limits</a>
              <a href="#license">license</a>
            </aside>
            <article className="article-copy">
              <span className="eyebrow mint" id="scope">{"// scope"}</span>
              <h2>what these terms cover.</h2>
              <p>
                These terms apply to the mailexodus public website, documentation, generated
                migration pages, npm package, MCP server, and bundled agent skill. The open source
                code is provided under the repository license. Provider platforms, hosting
                providers, package registries, and source control platforms each have their own
                terms for their services.
              </p>

              <span className="eyebrow mint" id="migration">{"// migration use"}</span>
              <h2>migration responsibility.</h2>
              <p>
                You are responsible for the provider accounts, API keys, subscriber permissions,
                consent records, and destination configuration used with mailexodus. Run dry runs
                first, review the generated coverage report, and keep a backup of source exports
                before approving any write operation.
              </p>
              <p>
                mailexodus can help map portable objects such as contacts, lists, tags, segments,
                custom fields, campaigns, templates, and automations. It cannot transfer sender
                reputation, provider trust history, live queue state, historical analytics, billing
                contracts, or private provider-only assets.
              </p>

              <span className="eyebrow mint" id="limits">{"// limits"}</span>
              <h2>no production guarantee.</h2>
              <p>
                Migration plans and dry-run reports are provided for operational review. Provider
                APIs change, exports can be incomplete, and destination models may not support every
                source feature. Validate a sample migration before moving a full account.
              </p>
              <p>
                The website and tools are provided as-is. To the fullest extent allowed by law,
                mailexodus and its maintainers are not liable for lost data, interrupted campaigns,
                deliverability issues, provider account actions, or business losses from using or
                relying on the tooling.
              </p>

              <span className="eyebrow mint" id="license">{"// license"}</span>
              <h2>open source and contributions.</h2>
              <p>
                Code contributions, issues, and migration notes submitted to the public repository
                may be visible to others. Do not include API keys, subscriber data, private exports,
                or confidential campaign material in public contributions.
              </p>
              <p>
                For support, open a public issue for non-sensitive questions or use the contact
                channel listed by the project maintainers for private operational topics.
              </p>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
