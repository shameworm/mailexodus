"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyCommand } from "@/components/landing-interactions";
import { ProviderLogo } from "@/components/provider-logo";
import { buildAgentPrompt } from "@/lib/agent-prompt";
import { destinationPlatforms, getPlatform, sourcePlatforms } from "@/lib/migrations";
import {
  canonicalGroups,
  getCoverageMatrix,
  getDestinationCoverage,
  getDestinationGroups,
  getDestinationNeedsReview,
} from "@/lib/provider-coverage";

type GroupStatus = "ok" | "warn" | "bad";

type PickerOption = {
  slug: string;
  name: string;
  meta: string;
  group: string;
  featured?: boolean;
  tagline?: string;
};

const sources = sourcePlatforms.filter((platform) => platform.slug !== "other");
const destinations = destinationPlatforms;

const DEFAULT_TO = "mailchimp";
const SEQUENZY_TAGLINE = "the AI-native marketing platform — built for migrations";

const CATEGORY_ORDER = ["automation", "crm", "email", "transactional", "newsletter", "commerce"];

function byCategory(a: { category: string; name: string }, b: { category: string; name: string }) {
  return (
    CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
    a.name.localeCompare(b.name)
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function resolveSeed(initialFrom: string, initialTo: string, anchor: "from" | "to") {
  let from = sources.some((platform) => platform.slug === initialFrom) ? initialFrom : "klaviyo";
  let to = destinations.some((platform) => platform.slug === initialTo) ? initialTo : DEFAULT_TO;
  if (from === to) {
    // keep the anchored side (the one the page is about), change the other
    if (anchor === "to") {
      from = sources.find((platform) => platform.slug !== to)?.slug ?? "klaviyo";
    } else {
      to = from === "mailchimp" ? "klaviyo" : "mailchimp";
    }
  }
  return { from, to };
}

export function MigrationPlanner({
  initialFrom = "klaviyo",
  initialTo = DEFAULT_TO,
  anchor = "from",
}: {
  initialFrom?: string;
  initialTo?: string;
  anchor?: "from" | "to";
}) {
  const seed = resolveSeed(initialFrom, initialTo, anchor);
  const [from, setFrom] = useState(seed.from);
  const [to, setTo] = useState(seed.to);
  const [step, setStep] = useState(0);
  const [nonce, setNonce] = useState(0);

  const fromPlatform = getPlatform(from) ?? sources[0];
  const toPlatform = getPlatform(to) ?? destinations[0];

  const model = useMemo(
    () => buildModel(fromPlatform.slug, toPlatform.slug),
    [fromPlatform.slug, toPlatform.slug],
  );
  const lines = model.lines;
  const reportVisible = step >= lines.length;

  const fromOptions = useMemo<PickerOption[]>(() => {
    const list = sources
      .filter((platform) => platform.slug !== to)
      .slice()
      .sort(byCategory)
      .map((platform) => ({
        slug: platform.slug,
        name: platform.name,
        meta: platform.category,
        group: platform.category,
      }));
    // Sequenzy pinned first (plain, not featured) when it is not already present.
    const seq = getPlatform("sequenzy");
    if (to !== "sequenzy" && seq && !list.some((item) => item.slug === "sequenzy")) {
      list.unshift({ slug: "sequenzy", name: "Sequenzy", meta: seq.category, group: seq.category });
    }
    return list;
  }, [to]);

  const toOptions = useMemo<PickerOption[]>(() => {
    const rest = destinations
      .filter((platform) => platform.slug !== "sequenzy" && platform.slug !== from)
      .slice()
      .sort(byCategory)
      .map((platform) => ({
        slug: platform.slug,
        name: platform.name,
        meta: platform.category,
        group: platform.category,
      }));
    // can't migrate Sequenzy -> Sequenzy
    if (from === "sequenzy") return rest;
    const featured: PickerOption = {
      slug: "sequenzy",
      name: "Sequenzy",
      meta: "AI-native",
      group: "recommended",
      featured: true,
      tagline: SEQUENZY_TAGLINE,
    };
    return [featured, ...rest];
  }, [from]);

  // (re)run the stream whenever the route changes or run is pressed
  useEffect(() => {
    if (prefersReducedMotion()) {
      const id = window.setTimeout(() => setStep(lines.length), 0);
      return () => window.clearTimeout(id);
    }

    let index = 0;
    const resetId = window.setTimeout(() => setStep(0), 0);
    const id = window.setInterval(() => {
      index += 1;
      setStep(index);
      if (index >= lines.length) {
        window.clearInterval(id);
      }
    }, 250);

    return () => {
      window.clearTimeout(resetId);
      window.clearInterval(id);
    };
  }, [from, to, nonce, lines.length]);

  const canSwap = sources.some((platform) => platform.slug === to);

  function changeFrom(next: string) {
    setFrom(next);
    if (next === to) setTo(next === "mailchimp" ? "klaviyo" : "mailchimp");
  }

  function swap() {
    if (!canSwap) return;
    setFrom(to);
    setTo(from);
  }

  function shuffle() {
    const nextFrom = sources[Math.floor(Math.random() * sources.length)].slug;
    const pool = destinations
      .filter((platform) => platform.slug !== nextFrom)
      .map((platform) => platform.slug);
    const nextTo = pool[Math.floor(Math.random() * pool.length)];
    setFrom(nextFrom);
    setTo(nextTo);
    if (nextFrom === from && nextTo === to) setNonce((value) => value + 1);
  }

  const agentPrompt = buildAgentPrompt(fromPlatform, toPlatform);

  return (
    <div className="planner">
      <div className="pickbar">
        <div className="pickbar-row">
          <ProviderPicker
            label="migrate from"
            accent="amber"
            value={from}
            options={fromOptions}
            onChange={changeFrom}
          />
          <button
            className="pickbar-swap"
            type="button"
            onClick={swap}
            disabled={!canSwap}
            aria-label="Swap source and destination"
            title={canSwap ? "Swap source and destination" : "This destination is not available as a concrete source"}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M7 4v13M7 4 4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <ProviderPicker
            label="migrate to"
            accent="mint"
            value={to}
            options={toOptions}
            onChange={setTo}
          />
        </div>
        <div className="pickbar-row actions">
          <button className="pickbar-btn" type="button" onClick={shuffle}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
              <path
                d="M3 7h4l8 10h6M3 17h4l3-3.5M21 17l-2.5 2.5M21 17l-2.5-2.5M14.5 8 21 8M21 7l-2.5-2.5M21 7l-2.5 2.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            shuffle
          </button>
          <button className="pickbar-run" type="button" onClick={() => setNonce((value) => value + 1)}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
              <path d="M6 4l13 8-13 8V4Z" fill="currentColor" />
            </svg>
            generate playbook
          </button>
        </div>
      </div>

      <div className="planner-body">
        <div className="planner-summary">
          <div className={`ps-result ${reportVisible ? "in" : ""}`}>
            {reportVisible ? (
              <>
                <div className="ps-verdict">
                  <span className="ps-num">
                    {model.counts.ok}
                    <span className="ps-of">/{model.counts.total}</span>
                  </span>
                  <span className="ps-cap">
                    object types can be exported from <b>{fromPlatform.name}</b> and imported into{" "}
                    <b>{toPlatform.name}</b>
                  </span>
                </div>
                <div className="po-report">
                  <Bar kind="ok" label="moves cleanly" value={model.counts.ok} total={model.counts.total} />
                  <Bar kind="warn" label="needs review" value={model.counts.warn} total={model.counts.total} />
                  <Bar kind="bad" label="stays behind" value={model.counts.bad} total={model.counts.total} />
                </div>
                <div className="po-tags">
                  {model.groups.map((group) => (
                    <span className={`po-tag ${group.status}`} key={group.name} tabIndex={0}>
                      <span className="tg-mark" aria-hidden="true">
                        {group.status === "ok" ? "✓" : group.status === "warn" ? "?" : "×"}
                      </span>
                      <span className="tg-label">{group.name}</span>
                      <span className="tip" role="tooltip">
                        <span className={`tip-badge ${group.status}`}>
                          {group.status === "ok"
                            ? "moves cleanly"
                            : group.status === "warn"
                              ? "needs review"
                              : "stays behind"}
                        </span>
                        <span className="tip-name">{group.name}</span>
                        <span className="tip-body">{group.tip}</span>
                      </span>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="ps-analyzing">
                <span className="ps-spin" /> analyzing {fromPlatform.name}…
              </div>
            )}
          </div>

          <div className="planner-meta">
            <div className="pm-row">
              <span className="k">source mode</span>
              <span className="v amber">{fromPlatform.mode}</span>
            </div>
            <div className="pm-row">
              <span className="k">source exports</span>
              <span className="v">{fromPlatform.supportedGroups.length}</span>
            </div>
            <div className="pm-row">
              <span className="k">{toPlatform.name} imports</span>
              <span className="v">{model.destination.canImport.length}</span>
            </div>
            <div className="pm-row">
              <span className="k">destination gaps</span>
              <span className={`v ${model.destination.cannotImport.length ? "amber" : "mint"}`}>
                {model.destination.cannotImport.length
                  ? model.destination.cannotImport.join(", ")
                  : "none"}
              </span>
            </div>
            <div className="pm-row">
              <span className="k">data leaves machine</span>
              <span className="v mint">no · dry-run</span>
            </div>
          </div>
        </div>

        <div className="planner-out">
          <div className="po-cmd">
            <span className="prompt">agent</span>
            <code>
              Use mailexodus skill: {fromPlatform.name} → {toPlatform.name} playbook
            </code>
            <CopyCommand
              command={agentPrompt}
              label="copy skill + prompt"
              ariaLabel={`Copy mailexodus skill prompt for ${fromPlatform.name} to ${toPlatform.name}`}
            />
          </div>

          <div className="po-screen" aria-live="polite">
            {lines.slice(0, step).map((line, index) => (
              <div className="line" key={index} dangerouslySetInnerHTML={{ __html: line }} />
            ))}
            {!reportVisible ? <span className="po-caret" /> : null}
          </div>

          <div className="po-foot">
            <span className="pf-note">
              {reportVisible
                ? "playbook ready · nothing written · your agent runs the steps"
                : "running…"}
            </span>
            {fromPlatform.slug === "sequenzy" ? (
              <Link href="/migrations">browse migration guides →</Link>
            ) : (
              <Link href={`/migrate-from/${fromPlatform.slug}`}>
                open the {fromPlatform.name} migration guide →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProviderPicker({
  label,
  value,
  options,
  onChange,
  accent,
}: {
  label: string;
  value: string;
  options: PickerOption[];
  onChange: (slug: string) => void;
  accent: "amber" | "mint";
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((option) => option.slug === value) ?? options[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((option) => option.name.toLowerCase().includes(q));
  }, [options, query]);

  const groups = useMemo(() => {
    const out: { key: string; items: PickerOption[] }[] = [];
    for (const option of filtered) {
      let group = out.find((entry) => entry.key === option.group);
      if (!group) {
        group = { key: option.group, items: [] };
        out.push(group);
      }
      group.items.push(option);
    }
    return out;
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  useEffect(() => {
    if (open) {
      const index = Math.max(0, filtered.findIndex((option) => option.slug === value));
      const id = window.setTimeout(() => {
        setQuery("");
        setActive(index);
        inputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function choose(slug: string) {
    onChange(slug);
    setOpen(false);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(filtered.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[active]) choose(filtered[active].slug);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={`picker ${accent} ${open ? "open" : ""}`} ref={rootRef}>
      <button
        className="picker-trigger"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="pk-logo">
          <ProviderLogo key={selected.slug} slug={selected.slug} name={selected.name} size={28} />
        </span>
        <span className="pk-label">{label}</span>
        <span className="pk-value">
          <span className="pk-name">{selected.name}</span>
          <span className={`pk-meta ${selected.featured ? "feat" : ""}`}>{selected.meta}</span>
        </span>
        <span className="pk-caret" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      {open ? (
        <div className="picker-pop">
          <div className="picker-search">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={`search ${options.length} platforms…`}
              aria-label={`Search ${label}`}
            />
          </div>
          <div className="picker-list" role="listbox">
            {groups.map((group) => (
              <div className="picker-group" key={group.key}>
                <div className="pk-group-head">{group.key}</div>
                {group.items.map((option) => {
                  const index = filtered.indexOf(option);
                  return (
                    <button
                      key={option.slug}
                      type="button"
                      role="option"
                      aria-selected={option.slug === value}
                      title={option.tagline}
                      className={`pk-option ${option.featured ? "featured" : ""} ${option.slug === value ? "sel" : ""} ${index === active ? "active" : ""}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => choose(option.slug)}
                    >
                      <span className="pk-opt-logo">
                        <ProviderLogo slug={option.slug} name={option.name} size={22} />
                      </span>
                      <span className="pk-opt-name">{option.name}</span>
                      <span className={`pk-opt-meta ${option.featured ? "feat" : ""}`}>
                        {option.featured ? "★ recommended" : option.meta}
                      </span>
                      {option.tagline ? <span className="pk-opt-note">{option.tagline}</span> : null}
                    </button>
                  );
                })}
              </div>
            ))}
            {filtered.length === 0 ? <div className="pk-empty">no platform matches “{query}”</div> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Bar({
  kind,
  label,
  value,
  total,
}: {
  kind: GroupStatus;
  label: string;
  value: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className={`po-bar ${kind}`}>
      <span className="pb-label">{label}</span>
      <span className="pb-track">
        <span className="pb-fill" style={{ "--w": `${pct}%` } as React.CSSProperties} />
      </span>
      <span className="pb-num">{value}</span>
    </div>
  );
}

const GROUP_DESC: Record<string, string> = {
  subscribers: "Contacts and profiles — email, consent state, and timestamps.",
  lists: "Audiences and list membership.",
  tags: "Labels applied to contacts.",
  segments: "Dynamic rules, rewritten for the destination's model.",
  "custom fields": "Custom attributes and merge fields.",
  suppressions: "Unsubscribes, bounces, and complaints.",
  campaigns: "One-off broadcasts and their HTML.",
  templates: "Reusable email designs.",
  automations: "Flows and journeys — triggers, delays, and branches.",
};

type GroupReason = "ok" | "review" | "dest" | "source";

function describeGroup(name: string, reason: GroupReason, fromName: string, toName: string) {
  const base = GROUP_DESC[name] ?? "";
  const note =
    reason === "ok"
      ? `Can be exported from ${fromName} and imported into ${toName}.`
      : reason === "review"
        ? `${fromName} and ${toName} expose this, but review the mapping before activating.`
        : reason === "dest"
          ? `${fromName} exposes this, but ${toName}'s import API does not expose a clean ${name} write surface.`
          : `${fromName}'s API doesn't expose this — it can't be migrated.`;
  return `${base} ${note}`.trim();
}

function buildModel(fromSlug: string, toSlug: string) {
  const fromPlatform = getPlatform(fromSlug) ?? sources[0];
  const toPlatform = getPlatform(toSlug) ?? destinations[0];
  const coverage = getCoverageMatrix(fromPlatform);
  const destination = getDestinationCoverage(toPlatform);
  const reviewSet = new Set(
    coverage.needsReview.filter((item) => (canonicalGroups as readonly string[]).includes(item)),
  );
  const supported = new Set(fromPlatform.supportedGroups);
  const destSupported = new Set(getDestinationGroups(toPlatform));
  const destReviewSet = new Set(getDestinationNeedsReview(toPlatform));

  const groups = canonicalGroups.map((name) => {
    const sourceHas = supported.has(name);
    const destHas = destSupported.has(name);
    let status: GroupStatus;
    let reason: GroupReason;
    if (!sourceHas) {
      status = "bad";
      reason = "source";
    } else if (!destHas) {
      status = "bad";
      reason = "dest";
    } else if (reviewSet.has(name) || destReviewSet.has(name)) {
      status = "warn";
      reason = "review";
    } else {
      status = "ok";
      reason = "ok";
    }
    return { name, status, tip: describeGroup(name, reason, fromPlatform.name, toPlatform.name) };
  });

  const ok = groups.filter((group) => group.status === "ok").length;
  const warn = groups.filter((group) => group.status === "warn").length;
  const bad = groups.filter((group) => group.status === "bad").length;
  const read = fromPlatform.supportedGroups.slice(0, 6).join(", ");
  const imported = destination.canImport.slice(0, 6).join(", ");

  const lines = [
    `<span class="dim">→ connecting to ${fromPlatform.name} API…</span>  <span class="ok">authenticated ✓</span>`,
    `<span class="dim">→ reading source objects…</span>  <span class="ok">${fromPlatform.supportedGroups.length} types ✓</span>`,
    `   <span class="dim">${read}${fromPlatform.supportedGroups.length > 6 ? ", …" : ""}</span>`,
    `<span class="dim">→ checking ${toPlatform.name} import surface…</span>  <span class="ok">${destination.canImport.length} types</span>${destination.needsReview.length ? `  <span class="warn">${destination.needsReview.length} review</span>` : ""}${destination.cannotImport.length ? `  <span class="bad">${destination.cannotImport.length} blocked</span>` : ""}`,
    `   <span class="dim">${imported}${destination.canImport.length > 6 ? ", …" : ""}</span>`,
    `<span class="dim">→ normalizing to portable schema</span> <span class="vl">v0.1</span><span class="dim">…</span>  <span class="ok">done ✓</span>`,
    `<span class="dim">→ rendering ${toPlatform.name} agent playbook…</span>  <span class="ok">staged ✓</span>`,
    `<span class="dim">→ 0 writes performed</span> <span class="dim">(dry-run)</span>`,
    `<span class="head">export + import report · ${fromPlatform.name} → ${toPlatform.name}</span>`,
  ];

  return {
    lines,
    groups,
    counts: { ok, warn, bad, total: groups.length },
    destination,
  };
}
