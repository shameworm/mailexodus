import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MigrateFromArticle } from "@/components/platform-article";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { fromPlatforms, getFromPlatform } from "@/lib/migrations";

type Props = {
  params: Promise<{
    platform: string;
  }>;
};

export function generateStaticParams() {
  return fromPlatforms.map((platform) => ({ platform: platform.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform: slug } = await params;
  const platform = getFromPlatform(slug);

  if (!platform) {
    return { title: "Migration source not found" };
  }

  const description = `Move contacts, segments, templates, and automations off ${platform.name} with mailexodus — a free, open-source skill, CLI, and MCP server that checks source exports, destination imports, and manual-review gaps.`;

  return {
    title: `Migrate from ${platform.name}`,
    description,
    alternates: { canonical: `/migrate-from/${platform.slug}` },
    openGraph: {
      title: `Migrate from ${platform.name} with mailexodus`,
      description,
    },
  };
}

export default async function MigrateFromPage({ params }: Props) {
  const { platform: slug } = await params;
  const platform = getFromPlatform(slug);

  if (!platform) {
    notFound();
  }

  return (
    <>
      <SiteNav />
      <MigrateFromArticle platform={platform} />
      <SiteFooter />
    </>
  );
}
