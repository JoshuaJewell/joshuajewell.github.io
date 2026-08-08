import { projects, LICENSES, type LicenseId } from "./data/projects";
import { notes } from "./data/notes";
import { legalPages } from "./data/legal";
import { person } from "./data/site";
import { ExternalLink } from "./components/SiteFooter";
import { ProjectMeta } from "./components/ProjectMeta";
import { SiteShell } from "./components/SiteShell";

const areas = [
  "Applied research and prototyping",
  "Human-centred software systems",
  "Open knowledge and reproducibility",
  "Technical writing for specialist and general audiences",
];

const publications: {
  title: string;
  italicTerms: string[];
  date: string;
  venue: string;
  url?: string;
  license?: LicenseId;
  keywords: string[];
  credit: string[];
  authors: string[];
}[] = [
  {
    title: "Gut protist diversity in Eurasian beavers (Castor fiber) revealed by metabarcoding",
    italicTerms: ["Castor fiber"],
    date: "2026-06-08",
    venue: "International Journal for Parasitology: Parasites and Wildlife",
    url: "https://doi.org/10.1016/j.ijppaw.2026.101270",
    license: "CC-BY-NC-ND",
    keywords: [
      "Amplicon sequencing",
      "18S-V4",
      "Giardia intestinalis",
      "Cryptosporidium spp.",
      "Microsporidia",
      "Blastocystis",
      "Intestinal protists",
    ],
    credit: ["Investigation", "Visualization", "Writing – review & editing"],
    authors: [
      "Kandaurova, E.",
      "Novák, J.",
      "Náhlovský, J.",
      "Perglerová, A.",
      "Jewell, J.B.",
      "Vorel, A.",
      "Munclinger, P.",
      "Tůmová, P.",
      "Hampl, V.",
    ],
  },
];

// Bibliographic-style join: commas throughout, "and" before the last name,
// with an Oxford comma only when there are three or more names ("A and B",
// but "A, B, and C").
function joinAuthors(authors: string[]) {
  return authors
    .map((author, i) => {
      if (i === 0) return author;
      const isLast = i === authors.length - 1;
      if (!isLast) return ", " + author;
      return (authors.length > 2 ? ", and " : " and ") + author;
    })
    .join("");
}

// Wraps taxon names (or any other terms that call for italics) in <em>, e.g. species binomials in a title.
function italicise(text: string, terms: string[]) {
  if (!terms.length) return text;
  const pattern = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).map((part, i) => (terms.includes(part) ? <em key={i}>{part}</em> : part));
}

const credentials = [
  {
    label: "Current work",
    value: "Student Ambassador at the Royal Veterinary College",
  },
  {
    label: "Education",
    value:
      "Animal Biology, Behaviour, Welfare and Ethics, Royal Veterinary College, 2027.",
  },
  {
    label: "Affiliations",
    value: "Fellow of the Royal Society of Arts. Member of the Royal Institution.",
  },
  {
    label: "Availability",
    value: "Research collaboration, invited talks, peer review, and editorial work.",
  },
];

const profiles = [
  { label: "ORCID", href: "https://orcid.org/0009-0007-0289-9741" },
  { label: "GitHub", href: "https://github.com/JoshuaJewell" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/joshua-jewell" },
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=DVYUrPkAAAAJ",
  },
];

function SectionHeader({ id, kicker, title }: { id: string; kicker: string; title: string }) {
  return (
    <div className="section-kicker">
      <p>{kicker}</p>
      <h2 id={id}>{title}</h2>
    </div>
  );
}

export default function App() {
  return (
    <SiteShell>
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="hero-main">
            <div className="hero-title-block">
              <p className="pretitle">Personal archive and professional index</p>
              <h1 id="hero-title">
                <span className="name-line">Joshua Jewell</span>
              </h1>
            </div>

            <div className="hero-copy">
              <p className="lead">{person.role}</p>
              <p>
                An index of my selected work, research notes, writing, credentials,
                and profile links.
              </p>
              <div className="hero-actions" aria-label="Primary actions">
                <a className="button-primary" href={`mailto:${person.email}`}>
                  Email {person.name}
                </a>
                <a className="button-secondary" href="#projects">
                  Review selected work
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="content-section" aria-labelledby="work-title">
          <SectionHeader
            id="work-title"
            kicker="01 / Overview"
            title="Work, interests, and working method"
          />
          <div className="two-column">
            <p className="measure">
              {person.name} works across research, software, and documentation.
            </p>
            <ul className="rule-list" aria-label="Areas of interest">
              {areas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="projects" className="content-section" aria-labelledby="projects-title">
          <SectionHeader
            id="projects-title"
            kicker="02 / Selected records"
            title="Projects, research, and case studies"
          />
          <div className="records">
            {projects.map((project) => (
              <article className="record-row" key={project.code}>
                <div className="record-meta">
                  <ProjectMeta project={project} />
                </div>
                <div className="record-main">
                  <h3>
                    <a href={project.href ?? `/proj/${project.slug}/`}>{project.title}</a>
                  </h3>
                  <p>{project.summary}</p>
                  <ul aria-label={`Links for ${project.title}`}>
                    <li>
                      <a href={project.href ?? `/proj/${project.slug}/`}>Project page</a>
                    </li>
                    {project.repo && (
                      <li>
                        <ExternalLink href={`https://github.com/${project.repo}`}>
                          {project.repo}
                        </ExternalLink>
                      </li>
                    )}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="publications" className="content-section" aria-labelledby="publications-title">
          <SectionHeader
            id="publications-title"
            kicker="03 / Publications"
            title="Formal and citable publications"
          />
          <div className="records" role="list">
            {publications.map((item) => (
              <article className="record-row" role="listitem" key={item.title}>
                <div className="record-meta">
                  <time dateTime={item.date}>{item.date}</time>
                  {item.keywords.map((keyword) => (
                    <span key={keyword}>{keyword}</span>
                  ))}
                  {item.license && (
                    <ExternalLink href={LICENSES[item.license].href}>
                      {LICENSES[item.license].label}
                    </ExternalLink>
                  )}
                </div>
                <div className="record-main">
                  <h3>{italicise(item.title, item.italicTerms)}</h3>
                  <p className="pub-authors">{joinAuthors(item.authors)}</p>
                  <p className="pub-venue">{item.venue}</p>
                  <p className="pub-credit">CRediT: {item.credit.join(", ")}.</p>
                  {item.url && (
                    <ul aria-label={`Links for ${item.title}`}>
                      <li>
                        <ExternalLink href={item.url}>{item.url.replace(/^https?:\/\//, "")}</ExternalLink>
                      </li>
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="notes" className="content-section" aria-labelledby="notes-title">
          <SectionHeader
            id="notes-title"
            kicker="04 / Notes"
            title="Essays, reading notes, and informal writing"
          />
          <div className="publication-table" role="list">
            {notes.map((item) => (
              <article className="note-row" role="listitem" key={item.slug}>
                <time dateTime={item.date}>{item.date}</time>
                <h3>
                  <a href={`/notes/${item.slug}/`}>{item.title}</a>
                </h3>
              </article>
            ))}
          </div>
        </section>

        <section
          id="credentials"
          className="content-section"
          aria-labelledby="credentials-title"
        >
          <SectionHeader
            id="credentials-title"
            kicker="05 / Background"
            title="Experience, education, and affiliations"
          />
          <dl className="credential-list">
            {credentials.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="profiles"
          className="content-section compact-section"
          aria-labelledby="profiles-title"
        >
          <SectionHeader
            id="profiles-title"
            kicker="06 / Profiles"
            title="External profiles and repositories"
          />
          <ul className="profile-links">
            {profiles.map((profile) => (
              <li key={profile.label}>
                <ExternalLink href={profile.href}>{profile.label}</ExternalLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="contact-section" aria-labelledby="contact-title">
          <div>
            <p className="section-number">07 / Contact</p>
            <h2 id="contact-title">Collaboration and correspondence</h2>
          </div>
          <div className="contact-copy">
            <p>
              For collaboration, commissioned writing, responsible disclosure, verification, or corrections.
            </p>
            <a
              className="button-primary"
              href={`mailto:${person.email}?subject=Website%20inquiry`}
            >
              {person.email}
            </a>
          </div>
        </section>

        <section
          id="verification"
          className="content-section final-section"
          aria-labelledby="verification-title"
        >
          <SectionHeader
            id="verification-title"
            kicker="08 / Governance"
            title="Legal, ethical, accessibility, and verification pages"
          />
          <div className="governance-grid">
            {legalPages.map((page) => (
              <article key={page.slug}>
                <h3>{page.title}</h3>
                <p>{page.summary}</p>
                <a href={`/${page.slug}/`}>Read the {page.title.toLowerCase()}</a>
              </article>
            ))}
          </div>
        </section>
    </SiteShell>
  );
}
