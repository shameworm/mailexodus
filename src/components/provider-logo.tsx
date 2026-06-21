"use client";

import { useEffect, useState } from "react";
import { getLogoDomain, logoSources } from "@/lib/logos";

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

  // reset the fallback chain when the provider changes (logos are reused across renders)
  useEffect(() => {
    setTier(0);
  }, [slug]);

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
