import { person } from "../data/site";
import { legalPages } from "../data/legal";
import { nowPage } from "../data/now";

const siteLinks = [
  { label: "Contact", href: "/#contact" },
  { label: nowPage.title, href: `/${nowPage.slug}/` },
  ...legalPages.map((p) => ({ label: p.title, href: `/${p.slug}/` })),
  { label: "Archive index", href: "/#work" },
];

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="ext-mark" aria-hidden="true">
        ↗
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function SiteFooter() {
  return (
<footer className="site-footer" aria-labelledby="footer-title">
        <div className="footer-inner">
          <h2 id="footer-title" className="sr-only">
            Site footer
          </h2>
          <div className="footer-grid">
            <section id="footer-ethics" aria-labelledby="footer-license-title">
              <h3 id="footer-license-title">License and ethics</h3>
              <ul>
                <li>
                  © 2020-2026 Joshua Jewell.
                </li>
                <li>
                  <ExternalLink href="https://creativecommons.org/licenses/by-sa/4.0/">Licensed under Creative Commons Attribution-ShareAlike 4.0 International.</ExternalLink>
                </li>
                <li>
                  This site is, was, and always will be ethically powered by hamsters.
                </li>
              </ul>
            </section>

            <section id="footer-accessibility" aria-labelledby="footer-standards-title">
              <h3 id="footer-standards-title">Standards</h3>
              <ul className="footer-badges" aria-label="Standards and commitments">
                <li className="row badges-row">
                  <a href="https://www.thegreenwebfoundation.org/green-web-check/?url=joshuajewell.dev"><img decoding="async" src="https://app.greenweb.org/api/v3/greencheckimage/joshuajewell.dev?nocache=true" alt="This website runs on green hosting - verified by thegreenwebfoundation.org" width="200" height="95" /></a>
                  <div className="badge-stack">
                    <a href="/accessibility/"><img loading="lazy" decoding="async" width="88" height="31" src="https://www.w3.org/WAI/WCAG22/wcag2.2AA.png" alt="Level AA conformance, W3C WAI Web Content Accessibility Guidelines 2.2" /></a>
                    <a href="https://creativecommons.org/licenses/by-sa/4.0/"><img decoding="async" src="https://licensebuttons.net/l/by-sa/4.0/88x31.png" alt="Creative Commons Attribution-ShareAlike 4.0 International License" /></a>
                  </div>
                </li>
              </ul>
            </section>

            <section aria-labelledby="footer-site-title">
              <h3 id="footer-site-title">Site links</h3>
              <p className="footer-links">
                {siteLinks.map((link, i) => (
                  <span key={link.href}>
                    {i > 0 && <span aria-hidden="true">{" • "}</span>}
                    <a href={link.href}>{link.label}</a>
                  </span>
                ))}
              </p>
              <p className="footer-links">
                <a href="/sitemap.xml">sitemap.xml</a>
              </p>
            </section>

            <section id="footer-verify" aria-labelledby="footer-contact-title">
              <h3 id="footer-contact-title">Contact and verification</h3>
              <address>
                <a href={`mailto:${person.email}`}>{person.email}</a>
                <span>{person.location}</span>
                <span>*Domain registered since 26/07/2020. <ExternalLink href="https://client.rdap.org/?type=domain&object=joshuajewell.dev">Verify by RDAP.</ExternalLink></span>
              </address>
              <ul>
                <li>
                  <div className="footer-profile-row">
                    <ExternalLink href="https://github.com/JoshuaJewell">GitHub profile</ExternalLink>
                    <ExternalLink href="https://orcid.org/0009-0007-0289-9741">ORCID record</ExternalLink>
                  </div>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </footer>
  );
}
