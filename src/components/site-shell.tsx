import Link from "next/link";

export function SiteNav() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link className="brand" href="/">
          <span className="dot" />
          <span>mailexodus</span>
        </Link>
        <nav className="nav-links">
          <Link href="/#how">how it works</Link>
          <Link href="/#moves">what moves</Link>
          <Link href="/#schema">open schema</Link>
          <Link href="/migrations">migrations</Link>
          <Link className="nav-cta" href="/#get">
            get it
          </Link>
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
          <p className="foot-note">
            Built by the people behind <b>Sequenzy</b>. It migrates to any destination, including
            ones that are not us. No lock-in means no lock-in.
          </p>
          <nav className="foot-links">
            <a href="https://github.com/Sequenzy/mailexodus">github</a>
            <Link href="/#schema">schema</Link>
            <a href="https://www.npmjs.com/package/mailexodus">npm</a>
            <a href="https://sequenzy.com">sequenzy</a>
            <Link href="/privacy">privacy</Link>
            <Link href="/terms">terms</Link>
            <a href="https://github.com/Sequenzy/mailexodus/blob/main/LICENSE">MIT license</a>
          </nav>
        </div>
        <div className="foot-brand">mailexodus</div>
      </div>
    </footer>
  );
}
