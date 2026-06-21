"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function BrandMark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" stroke="rgba(241,236,226,0.18)" strokeWidth="2" />
      <path d="M8 11h7c3.3 0 6 2.7 6 6s-2.7 6-6 6H8" stroke="#f3a83f" strokeWidth="3" strokeLinecap="square" />
      <path d="M13 17h12" stroke="#63d8b2" strokeWidth="3" strokeLinecap="square" />
      <path d="M21 12l5 5-5 5" stroke="#63d8b2" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap">
        <div className="nav-inner">
          <Link className="brand" href="/" onClick={() => setOpen(false)}>
            <BrandMark />
            <span>mailexodus</span>
          </Link>
          <nav className="nav-links">
            <Link href="/#planner">try it</Link>
            <Link href="/#how">how it works</Link>
            <Link href="/#moves">what moves</Link>
            <Link href="/migrations">migrations</Link>
            <Link href="/#faq">faq</Link>
            <Link className="nav-cta" href="/#get">
              get it
            </Link>
          </nav>
          <button
            className="nav-toggle"
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
        <nav className={`nav-mobile ${open ? "open" : ""}`} onClick={() => setOpen(false)}>
          <Link href="/#planner">try it</Link>
          <Link href="/#how">how it works</Link>
          <Link href="/#moves">what moves</Link>
          <Link href="/#schema">open schema</Link>
          <Link href="/migrations">migrations</Link>
          <Link href="/#faq">faq</Link>
          <Link href="/#get">get it</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand-col">
            <Link className="brand" href="/">
              <BrandMark />
              <span>mailexodus</span>
            </Link>
            <p className="foot-note">
              Open source migration tooling for email teams. Inspect the source, run dry reports,
              and keep a portable schema between platforms.
            </p>
          </div>
          <div className="foot-col">
            <h4>Product</h4>
            <nav>
              <Link href="/#planner">migration helper</Link>
              <Link href="/#how">how it works</Link>
              <Link href="/#schema">open schema</Link>
              <Link href="/migrations">migrations</Link>
            </nav>
          </div>
          <div className="foot-col">
            <h4>Resources</h4>
            <nav>
              <a href="https://github.com/Sequenzy/mailexodus">github</a>
              <a href="https://www.npmjs.com/package/mailexodus">npm package</a>
              <Link href="/alternatives/klaviyo">alternatives guides</Link>
              <a href="https://sequenzy.com">sequenzy</a>
            </nav>
          </div>
          <div className="foot-col">
            <h4>Legal</h4>
            <nav>
              <Link href="/privacy">privacy</Link>
              <Link href="/terms">terms</Link>
              <a href="https://github.com/Sequenzy/mailexodus/blob/main/LICENSE">MIT license</a>
            </nav>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} mailexodus · free &amp; open source</span>
          <span className="legal">
            <span>read · normalize · render</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
