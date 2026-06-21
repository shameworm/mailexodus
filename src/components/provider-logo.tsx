"use client";

import { useState } from "react";
import { getLogoDomain, logoSources } from "@/lib/logos";

// Callers that swap `slug` on a persistent instance (e.g. a picker trigger) should
// pass `key={slug}` so the fallback chain resets via remount.
export function ProviderLogo({
  slug,
  name,
  size = 22,
}: {
  slug: string;
  name: string;
  size?: number;
}) {
  const domain = getLogoDomain(slug);
  const sources = domain ? logoSources(domain) : [];
  const [tier, setTier] = useState(0);

  const initial = (name.replace(/[^A-Za-z0-9]/g, "").charAt(0) || "?").toUpperCase();

  if (!domain || tier >= sources.length) {
    return (
      <span
        className="plogo plogo-mono"
        style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
        aria-hidden="true"
      >
        {initial}
      </span>
    );
  }

  return (
    <span className="plogo" style={{ width: size, height: size }} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={sources[tier]}
        width={size}
        height={size}
        alt=""
        loading="lazy"
        onError={() => setTier((value) => value + 1)}
      />
    </span>
  );
}
