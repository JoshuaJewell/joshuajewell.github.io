import { ExternalLink } from "../components/SiteFooter";
import { SiteShell } from "../components/SiteShell";
import { RecordNotFound } from "../components/RecordDetail";
import { LICENSES } from "../data/projects";
import {
  ART_TITLE,
  ART_LICENSE,
  ART_IMAGE,
  artCells,
  artDetails,
  artPhotos,
  isArtCell,
} from "../data/artGrid";

export function ArtPage({ cell }: { cell?: string }) {
  const activeCell = cell !== undefined && isArtCell(cell) ? cell : undefined;
  const index = activeCell ? artCells.indexOf(activeCell) : -1;
  const prev = index > 0 ? artCells[index - 1] : undefined;
  const next = index !== -1 && index < artCells.length - 1 ? artCells[index + 1] : undefined;

  if (cell !== undefined && !activeCell) {
    return (
      <RecordNotFound
        backHref="/art/"
        message="No detail matches that address."
        backLabel="Return to the full picture."
      />
    );
  }

  return (
    <SiteShell mainClassName="site-body project-page art-page">
        <p className="pretitle">
          <a href="/#projects">← Index</a>
        </p>
        <h1 className="project-title">{ART_TITLE}</h1>

        {activeCell ? (
          <div className="art-detail">
            <div className={`art-frame art-frame-${activeCell}`}>
              <img
                className={`art-image-${activeCell}`}
                src={ART_IMAGE}
                alt={`Detail ${activeCell} of the drawing "${ART_TITLE}".`}
              />
            </div>
            <div className="art-info">
              <div className="record-meta">
                <span className="record-code">{activeCell}</span>
              </div>
              <h2 className="art-detail-title">{artDetails[activeCell].title}</h2>
              <p className="art-description">{artDetails[activeCell].description}</p>
              <nav className="art-nav" aria-label="Adjacent details">
                {prev && (
                  <a href={`/art/${prev}/`}>
                    <span aria-hidden="true">← </span>
                    {prev}
                  </a>
                )}
                <a href="/art/">Full picture</a>
                {next && (
                  <a href={`/art/${next}/`}>
                    {next}
                    <span aria-hidden="true"> →</span>
                  </a>
                )}
              </nav>
            </div>
          </div>
        ) : (
          <>
            <div className="record-meta">
              <ExternalLink href={LICENSES[ART_LICENSE].href}>{LICENSES[ART_LICENSE].label}</ExternalLink>
            </div>
            <p className="lead">
              Either the whole thing is 32,000 words, else each individual picture only tells
              31.25 words each&hellip;
            </p>
            <p>An A0 drawing divided into a 4x8 grid of A5 details. Select a square to zoom in and read its note.</p>
            <div className="art-frame art-frame-full">
              <img src={ART_IMAGE} alt={`The full drawing "${ART_TITLE}", divided into a 4x8 grid of details.`} />
              <div className="art-grid-overlay art-grid-overlay-calibrated">
                {artCells.map((c) => (
                  <a key={c} href={`/art/${c}/`} aria-label={`Zoom into detail ${c}`}>
                    <span aria-hidden="true">{c}</span>
                  </a>
                ))}
              </div>
            </div>

            <nav className="art-detail-list" aria-label="All details in 32,000 Words">
              <h2 className="sr-only">All details</h2>
              <ul>
                {artCells.map((c) => (
                  <li key={c}>
                    <a href={`/art/${c}/`}>
                      <span className="record-code">{c}</span>
                      <span>{artDetails[c].title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <h2 className="art-detail-title art-photos-title">Unexpected arrangements</h2>
            <p>A few photos of the physical pages, folded and stacked in ways that weren't planned.</p>
            <div className="art-photos">
              {artPhotos.map((photo) => (
                <figure key={photo.src}>
                  <img src={photo.src} alt={photo.alt} loading="lazy" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
    </SiteShell>
  );
}
