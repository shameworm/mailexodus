import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://mailexodus.com/sitemap.xml",
    host: "https://mailexodus.com",
  };
}
