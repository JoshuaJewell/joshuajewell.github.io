import { SiteShell } from "../components/SiteShell";

export function NotFoundPage() {
  return (
    <SiteShell mainClassName="site-body project-page">
        <p className="pretitle">404</p>
        <h1 className="project-title">Not found</h1>
        <p className="lead">Most things are where they should be. This isn't one of them.</p>
        <p>
          Sooty isn't here either; he's somewhere else. The Iron Bridge is still in Shropshire,
          where it has been since 1779.
        </p>
        <p>
          <a href="/">← Back to the index</a>
        </p>
    </SiteShell>
  );
}
