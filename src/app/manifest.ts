import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "mailexodus",
    short_name: "mailexodus",
    description: "Migrate email platforms without rebuilding every flow.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a181b",
    theme_color: "#0a181b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
