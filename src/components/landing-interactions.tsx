"use client";

import { useEffect, useRef, useState } from "react";
import { ProviderLogo } from "@/components/provider-logo";

const GITHUB_REPO = "Sequenzy/mailexodus";

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function CopyCommand({
  command,
  label = "copy",
  copiedLabel = "copied",
  ariaLabel = "Copy text",
}: {
  command: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
}) {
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
    <button className={`copy-btn ${copied ? "done" : ""}`} onClick={copy} type="button" aria-label={ariaLabel}>
      {copied ? copiedLabel : label}
    </button>
  );
}

/* ---- live github star count (degrades to nothing on failure) ---- */
function formatCount(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : `${value}`;
}

export function GitHubStars({ repo = GITHUB_REPO }: { repo?: string }) {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/repos/${repo}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.stargazers_count === "number") {
          setStars(data.stargazers_count);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [repo]);

  // Only surface the count once it's a real trust signal — never advertise "★ 0".
  if (stars === null || stars < 1) return null;
  return (
    <span className="gh-stars" aria-label={`${stars} GitHub stars`}>
      ★ {formatCount(stars)}
    </span>
  );
}

/* ---- scroll reveal ---- */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (reducedMotion()) return;

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

/* ---- animated count-up stat ---- */
export function StatNumber({
  value,
  prefix = "",
  suffix = "",
  unit = "",
  duration = 1400,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  unit?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (reducedMotion()) {
      const id = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(id);
    }

    const element = ref.current;
    if (!element) return;

    let raf = 0;
    let started = false;

    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * value));
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started) {
            started = true;
            run();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="n">
      {prefix}
      {display}
      {unit ? <span className="u">{unit}</span> : null}
      {suffix}
    </span>
  );
}

/* ---- animated hero terminal ---- */
type TermLine = { html: string; pause?: number };

const HERO_COMMAND = "Use mailexodus skill: Klaviyo → Mailchimp playbook";

const HERO_LINES: TermLine[] = [
  { html: `<span class="dim">→ klaviyo export surface…</span> <span class="ok">8 types exposed ✓</span>`, pause: 360 },
  { html: `<span class="ok">  ✓ subscribers · lists · segments · fields · suppressions</span>` },
  { html: `<span class="ok">  ✓ campaigns · templates · flows</span>`, pause: 300 },
  { html: `<span class="dim">→ normalizing to portable schema</span> <span class="vl">v0.1</span><span class="ok"> ✓</span>` },
  { html: `<span class="dim">→ mailchimp import surface…</span> <span class="warn">7 importable · 2 review · 1 blocked</span>`, pause: 320 },
  { html: `&nbsp;` },
  { html: `<span class="head">agent playbook</span>  <span class="dim">(0 writes)</span>` },
  { html: `<span class="ok">  import  </span><span class="dim"> subscribers, lists, fields, campaigns, templates</span>` },
  { html: `<span class="warn">  review  </span><span class="dim"> segments and suppression mapping</span>` },
  { html: `<span class="bad">  manual  </span><span class="dim"> customer journeys / automation graph</span>`, pause: 220 },
  { html: `&nbsp;` },
  { html: `<span class="ok">✓ skill + prompt ready.</span> <span class="dim">agent waits for approval</span>` },
];

export function HeroTerminal() {
  const [typed, setTyped] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const typing = typed < HERO_COMMAND.length;
  const done = revealed >= HERO_LINES.length;

  useEffect(() => {
    if (reducedMotion()) {
      const id = window.setTimeout(() => {
        setTyped(HERO_COMMAND.length);
        setRevealed(HERO_LINES.length);
      }, 0);
      return () => window.clearTimeout(id);
    }

    const timeouts: number[] = [];
    let cancelled = false;

    const startTyping = () => {
      let index = 0;
      const typeNext = () => {
        if (cancelled) return;
        index += 1;
        setTyped(index);
        if (index < HERO_COMMAND.length) {
          timeouts.push(window.setTimeout(typeNext, 24 + Math.round(index % 3) * 8));
        } else {
          timeouts.push(window.setTimeout(startStreaming, 420));
        }
      };
      timeouts.push(window.setTimeout(typeNext, 500));
    };

    const startStreaming = () => {
      let index = 0;
      const next = () => {
        if (cancelled) return;
        index += 1;
        setRevealed(index);
        if (index < HERO_LINES.length) {
          const pause = HERO_LINES[index - 1]?.pause ?? 120;
          timeouts.push(window.setTimeout(next, pause));
        }
      };
      next();
    };

    startTyping();

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="term" aria-hidden="true">
      <div className="term-bar">
        <span className="tb-dot r" />
        <span className="tb-dot y" />
        <span className="tb-dot g" />
        <span className="tb-title">mailexodus — sample playbook</span>
      </div>
      <div className="term-body">
        <div className="term-line">
          <span className="pr">$ </span>
          <span className="cmd">{HERO_COMMAND.slice(0, typed)}</span>
          {typing ? <span className="caret" /> : null}
        </div>
        {HERO_LINES.slice(0, revealed).map((line, index) => (
          <div className="term-line" key={index} dangerouslySetInnerHTML={{ __html: line.html }} />
        ))}
        {!typing && !done ? <span className="caret" /> : null}
      </div>
    </div>
  );
}

const PIPE_SOURCES = [
  { slug: "klaviyo", name: "Klaviyo" },
  { slug: "mailchimp", name: "Mailchimp" },
  { slug: "active-campaign", name: "ActiveCampaign" },
  { slug: "customer-io", name: "Customer.io" },
  { slug: "brevo", name: "Brevo" },
  { slug: "hubspot", name: "HubSpot" },
  { slug: "mailerlite", name: "MailerLite" },
  { slug: "drip", name: "Drip" },
];

const PIPE_DESTS = [
  { slug: "mailchimp", name: "Mailchimp" },
  { slug: "sequenzy", name: "Sequenzy" },
  { slug: "sendgrid", name: "SendGrid" },
  { slug: "brevo", name: "Brevo" },
  { slug: "hubspot", name: "HubSpot" },
  { slug: "omnisend", name: "Omnisend" },
  { slug: "klaviyo", name: "Klaviyo" },
  { slug: "mailerlite", name: "MailerLite" },
];

export function PipelineSignature() {
  const [src, setSrc] = useState(0);
  const [dst, setDst] = useState(0);

  useEffect(() => {
    if (reducedMotion()) return;

    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 1;
      if (tick % 2 === 0) {
        setSrc((current) => (current + 1) % PIPE_SOURCES.length);
      } else {
        setDst((current) => (current + 1) % PIPE_DESTS.length);
      }
    }, 1500);

    return () => window.clearInterval(interval);
  }, []);

  const source = PIPE_SOURCES[src];
  const dest = PIPE_DESTS[dst];

  return (
    <div className="pipeline">
      <div className="pl-node">
        <span className="pl-sub">migrating from</span>
        <div className="pl-card" key={`s-${src}`}>
          <span className="pl-tile">
            <ProviderLogo slug={source.slug} name={source.name} size={34} />
          </span>
          <span className="pl-name amber">{source.name}</span>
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
        <span className="pl-sub">into</span>
        <div className="pl-card" key={`d-${dst}`}>
          <span className="pl-tile">
            <ProviderLogo slug={dest.slug} name={dest.name} size={34} />
          </span>
          <span className={`pl-name ${dest.slug === "sequenzy" ? "mint" : "mint-dim"}`}>
            {dest.name}
            {dest.slug === "sequenzy" ? <span className="pl-star"> ★</span> : null}
          </span>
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
