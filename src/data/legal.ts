export type LegalPage = {
  title: string;
  slug: string;
  summary: string;
  updated: string;
};

export const legalPages: LegalPage[] = [
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    summary: "What data this site does and doesn't collect, and where it goes.",
    updated: "2026-08-07",
  },
  {
    title: "Third-Party Services",
    slug: "third-party",
    summary: "Every external service this site touches, embedded or linked.",
    updated: "2026-08-07",
  },
  {
    title: "Accessibility Statement",
    slug: "accessibility",
    summary: "This site's WCAG 2.2 AA target, what's in place, and how to report a barrier.",
    updated: "2026-08-07",
  },
  {
    title: "Disclaimer",
    slug: "disclaimer",
    summary: "Terms for using this site: accuracy, liability, and governing law.",
    updated: "2026-08-07",
  },
  {
    title: "Copyright Notice",
    slug: "copyright",
    summary: "Licensing for this site's content, separate from each project's own licence.",
    updated: "2026-08-07",
  },
  {
    title: "Responsible Disclosure",
    slug: "disclosure",
    summary: "How to report a security vulnerability, and what happens after you do.",
    updated: "2026-08-07",
  },
  {
    title: "Transparency Report",
    slug: "transparency",
    summary: "Government and law-enforcement data requests received: none so far.",
    updated: "2026-08-07",
  },
];
