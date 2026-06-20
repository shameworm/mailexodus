import type { Metadata } from "next";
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
    default: "mailexodus - migrate email platforms without rebuilding every flow",
    template: "%s | mailexodus",
  },
  description:
    "Open source CLI and MCP server for migrating contacts, segments, templates, and automations between email platforms.",
  openGraph: {
    title: "mailexodus",
    description:
      "Leave your email platform and take contacts, segments, templates, and flows with you.",
    type: "website",
  },
  icons: {
    icon: "/mailexodus-logo.svg",
  },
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
