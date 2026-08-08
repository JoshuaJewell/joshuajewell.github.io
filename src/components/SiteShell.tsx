import { person } from "../data/site";
import { SiteFooter } from "./SiteFooter";

const navItems = [
  { href: "/#work", label: "Work" },
  { href: "/#projects", label: "Projects" },
  { href: "/#publications", label: "Publications" },
  { href: "/#notes", label: "Notes" },
  { href: "/#credentials", label: "Credentials" },
  { href: "/#contact", label: "Contact" },
  { href: "/#verification", label: "Verify" },
];

function SiteHeader() {
  return (
    <header className="site-header" aria-label="Primary">
      <a className="wordmark" href="/#top" aria-label="Joshua Jewell home">
        <span className="wordmark-mark" aria-hidden="true">
          {person.mark}
        </span>
        <strong className="wordmark-name">Joshua Jewell</strong>
      </a>
      <nav aria-label="Main navigation">
        <ul>
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function SiteShell({
  children,
  mainClassName = "site-body",
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  return (
    <div className="page-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className={mainClassName} tabIndex={-1}>
        {children}
      </main>
      <div className="footer-reveal-spacer" aria-hidden="true" />
      <SiteFooter />
    </div>
  );
}
