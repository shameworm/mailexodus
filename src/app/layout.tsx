import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mailexodus.com"),
  title: {
    default: "mailexodus — agent playbooks for email platform migration",
    template: "%s | mailexodus",
  },
  description:
    "Free, open source skill, CLI, and MCP server for planning email platform migrations. Check source exports, destination imports, and manual-review gaps before your agent writes.",
  keywords: [
    "email migration",
    "migrate email platform",
    "klaviyo migration",
    "mailchimp migration",
    "email automation migration",
    "open source",
    "MCP server",
    "Sequenzy",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "mailexodus — agent playbooks for email platform migration",
    description:
      "Generate a migration playbook that checks what the source can export, what the destination can import, and what needs manual review.",
    type: "website",
    url: "https://mailexodus.com",
    siteName: "mailexodus",
  },
  twitter: {
    card: "summary_large_image",
    title: "mailexodus — agent playbooks for email platform migration",
    description:
      "Free, open source migration playbooks for agents. Check source exports and destination imports before you move.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a181b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
