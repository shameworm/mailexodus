"use client";

import { useEffect, useState } from "react";

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button className={`copy-btn ${copied ? "done" : ""}`} onClick={copy} type="button">
      {copied ? "copied" : "copy"}
    </button>
  );
}

export function PipelineSignature() {
  const names = ["klaviyo", "mailchimp", "activecampaign", "customer.io", "brevo"];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % names.length);
    }, 2400);

    return () => window.clearInterval(interval);
  }, [names.length]);

  return (
    <div className="pipeline">
      <div className="pl-node source">
        <Graph />
        <div className="pl-label">
          your old tool
          <br />
          <span className="name">{names[index]}</span>
        </div>
      </div>

      <Stream />

      <div className="pl-hub">
        <div className="hub-core">
          <span className="t">mailexodus</span>
          open schema
        </div>
        <div className="pl-label muted-label">read · normalize · render</div>
      </div>

      <Stream out />

      <div className="pl-node dest">
        <Graph dest />
        <div className="pl-label">
          your new tool
          <br />
          <span className="name">rebuilt, intact</span>
        </div>
      </div>
    </div>
  );
}

function Stream({ out = false }: { out?: boolean }) {
  return (
    <div className={`stream ${out ? "out" : "in"}`} aria-hidden="true">
      <div className="rail" />
      {[0, 1, 2, 3].map((item) => (
        <div
          className="pkt"
          key={item}
          style={
            {
              "--dur": `${2.45 + item * 0.18}s`,
              "--delay": `${-(item * 0.62) - (out ? 0.4 : 0)}s`,
              "--drift": `${item % 2 === 0 ? 8 : -8}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Graph({ dest = false }: { dest?: boolean }) {
  return (
    <svg className={`graph ${dest ? "dest" : ""}`} viewBox="0 0 128 118" aria-hidden="true">
      <path className="ln" d="M64 22 V40 M64 58 V72 M64 90 L40 104 M64 90 L88 104" />
      <rect className="nd" x="46" y="8" width="36" height="16" />
      <rect className="glyph" x="61.5" y="13.5" width="5" height="5" />
      <rect className="nd" x="48" y="40" width="32" height="16" />
      <rect className="glyph" x="58" y="46" width="12" height="3" />
      <rect className="nd" x="46" y="72" width="36" height="16" />
      <path className="glyph" d="M54 78 h20 l-10 7 z" />
      <rect className="nd" x="22" y="104" width="30" height="13" />
      <rect className="nd" x="76" y="104" width="30" height="13" />
    </svg>
  );
}
