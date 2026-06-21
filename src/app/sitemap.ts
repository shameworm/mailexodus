import type { MetadataRoute } from "next";
import { fromPlatforms, toPlatforms } from "@/lib/migrations";

const base = "https://mailexodus.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/migrations`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
  ];

  const migrateFrom: MetadataRoute.Sitemap = fromPlatforms.map((platform) => ({
    url: `${base}/migrate-from/${platform.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const migrateTo: MetadataRoute.Sitemap = toPlatforms.map((platform) => ({
    url: `${base}/migrate-to/${platform.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const alternatives: MetadataRoute.Sitemap = fromPlatforms.map((platform) => ({
    url: `${base}/alternatives/${platform.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...migrateFrom, ...migrateTo, ...alternatives];
}
