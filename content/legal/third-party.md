This site doesn't run any analytics, advertising, or tracking scripts of its own. Here's everything that does touch a third party when you browse it.

## Embedded on every page

- **The Green Web Foundation** — a badge in the footer verifying green hosting, loaded live from app.greenweb.org.
- **Creative Commons** — the CC BY-SA licence badge, loaded from licensebuttons.net.
- **W3C** — the WCAG 2.2 AA conformance badge, loaded from w3.org.

Loading any of these makes a direct request to that provider, the same as any embedded image, and they may log the request the way any web server does.

## Embedded on some project pages

Several project pages render each repository's own README, fetched from GitHub at build time and shown largely as-is. Some of those READMEs embed badges from services I don't control, most commonly Shields.io, Codecov, and the OpenSSF Scorecard, occasionally a visitor-count badge. These are the project author's choices (usually mine, sometimes a collaborator's), not something this site adds independently, but they're worth knowing about since they load whenever that specific page does.

## Linked, not embedded

The site links out to GitHub, ORCID, LinkedIn, Google Scholar, academic publishers (via DOI), and client.rdap.org for domain verification. None of these load anything into the page itself, you only reach them if you click through, and once you do, you're on their site under their terms.

## Hosting

The files that make up this site are served as static assets via Cloudflare, which, like virtually any host, may briefly retain standard request logs (IP address, user agent, requested path) for operational and security purposes. I don't layer any separate analytics on top of that.

*Last updated: 7 August 2026.*
