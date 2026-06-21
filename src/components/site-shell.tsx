"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function BrandMark() {
  return (
    <svg className="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#071316" />
      <path
        d="M5.5 10.4C5.5 7.7 7.7 5.5 10.4 5.5H21.2L17.8 8.9H10.7C9.5 8.9 8.9 9.5 8.9 10.7V21.3C8.9 22.5 9.5 23.1 10.7 23.1H16.5L13.1 26.5H10.4C7.7 26.5 5.5 24.3 5.5 21.6V10.4Z"
        fill="#f3a83f"
      />
      <path
        d="M22.1 5.5H23.6C26.3 5.5 28.5 7.7 28.5 10.4V21.6C28.5 24.3 26.3 26.5 23.6 26.5H20.9L17.5 23.1H23.3C24.5 23.1 25.1 22.5 25.1 21.3V10.7C25.1 9.5 24.5 8.9 23.3 8.9H18.7L22.1 5.5Z"
        fill="#63d8b2"
      />
      <path d="M16.1 15.3H22.8V12.2L28.6 17L22.8 21.8V18.7H16.1Z" fill="#63d8b2" />
      <rect x="10.4" y="12.2" width="13.1" height="9.5" rx="1.2" fill="#f1ece2" />
      <path
        d="M10.8 13.7L17.1 18.7C17.7 19.2 18.3 19.2 18.9 18.7L23.1 15.4"
        stroke="#071316"
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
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
