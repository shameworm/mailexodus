import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MigrationArticle } from "@/components/migration-article";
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
    alternates: {
      canonical: `/migrating-from/${pair.from.slug}/to/${pair.to.slug}`,
    },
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

  return (
    <>
      <SiteNav />
      <MigrationArticle pair={pair} />
      <SiteFooter />
    </>
  );
}
