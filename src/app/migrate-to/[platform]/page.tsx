import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MigrateToArticle } from "@/components/platform-article";
import { SiteFooter, SiteNav } from "@/components/site-shell";
import { getToPlatform, toPlatforms } from "@/lib/migrations";

type Props = {
  params: Promise<{
    platform: string;
  }>;
};

export function generateStaticParams() {
  return toPlatforms.map((platform) => ({ platform: platform.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform: slug } = await params;
  const platform = getToPlatform(slug);

  if (!platform) {
    return { title: "Migration destination not found" };
  }

  const description = `Move into ${platform.name} without rebuilding by hand. mailexodus normalizes your current platform into a portable schema and shows what maps cleanly into ${platform.name} before you commit.`;

  return {
    title: `Migrate to ${platform.name}`,
    description,
    alternates: { canonical: `/migrate-to/${platform.slug}` },
    openGraph: {
      title: `Migrate to ${platform.name} with mailexodus`,
      description,
    },
  };
}

export default async function MigrateToPage({ params }: Props) {
  const { platform: slug } = await params;
  const platform = getToPlatform(slug);

  if (!platform) {
    notFound();
  }

  return (
    <>
      <SiteNav />
      <MigrateToArticle platform={platform} />
      <SiteFooter />
    </>
  );
}
