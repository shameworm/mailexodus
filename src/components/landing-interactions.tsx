"use client";

import { useEffect, useRef, useState } from "react";

const GITHUB_REPO = "Sequenzy/mailexodus";

function reducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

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
    <button className={`copy-btn ${copied ? "done" : ""}`} onClick={copy} type="button" aria-label="Copy command">
      {copied ? "copied" : "copy"}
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
    if (reducedMotion()) {
      setShown(true);
      return;
    }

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
      setDisplay(value);
      return;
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

const HERO_COMMAND = "npx mailexodus@latest migrate --from klaviyo --to sequenzy --dry-run";

const HERO_LINES: TermLine[] = [
  { html: `<span class="dim">→ klaviyo: authenticated, reading source…</span>`, pause: 360 },
  { html: `<span class="ok">  ✓ 41,892 subscribers · 18 lists · 9 segments</span>` },
  { html: `<span class="ok">  ✓ 26 templates · 12 campaigns · 7 flows</span>`, pause: 300 },
  { html: `<span class="dim">→ normalizing to portable schema</span> <span class="vl">v0.1</span><span class="ok"> ✓</span>` },
  { html: `<span class="dim">→ rendering sequenzy objects…</span> <span class="ok">staged ✓</span>`, pause: 320 },
  { html: `&nbsp;` },
  { html: `<span class="head">dry-run report</span>  <span class="dim">(0 writes)</span>` },
  { html: `<span class="ok">  moved   </span><span class="dim"> subscribers, lists, segments, fields,</span>` },
  { html: `<span class="dim">           tags, suppressions, campaigns, templates</span>` },
  { html: `<span class="warn">  review  </span><span class="dim"> 7 flows — branch logic before activation</span>` },
  { html: `<span class="bad">  skipped </span><span class="dim"> sender reputation, open/click history</span>`, pause: 220 },
  { html: `&nbsp;` },
  { html: `<span class="ok">✓ report ready.</span> <span class="dim">review, then run with</span> <span class="vl">--commit</span>` },
];

export function HeroTerminal() {
  const [typed, setTyped] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const typing = typed < HERO_COMMAND.length;
  const done = revealed >= HERO_LINES.length;

  useEffect(() => {
    if (reducedMotion()) {
      setTyped(HERO_COMMAND.length);
      setRevealed(HERO_LINES.length);
      return;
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
        <span className="tb-title">mailexodus — sample dry-run</span>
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

export function PipelineSignature() {
  const names = ["klaviyo", "mailchimp", "activecampaign", "customer.io", "brevo", "hubspot"];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion()) {
      return;
    }

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % names.length);
    }, 2200);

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
