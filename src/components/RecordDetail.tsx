import { SiteShell } from "./SiteShell";

export function RecordDetail({
  backHref,
  title,
  meta,
  summary,
  extra,
  bodyHtml,
  emptyBodyMessage,
}: {
  backHref: string;
  title: string;
  meta: React.ReactNode;
  summary: string;
  extra?: React.ReactNode;
  bodyHtml?: string;
  emptyBodyMessage: string;
}) {
  return (
    <SiteShell mainClassName="site-body project-page">
      <p className="pretitle">
        <a href={backHref}>← Index</a>
      </p>
      <h1 className="project-title">{title}</h1>
      <div className="record-meta">{meta}</div>
      <p className="lead">{summary}</p>
      {extra}
      {bodyHtml ? (
        <div className="readme-body" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
      ) : (
        <p>{emptyBodyMessage}</p>
      )}
    </SiteShell>
  );
}

export function RecordNotFound({
  backHref,
  message,
  backLabel = "Return to the index.",
}: {
  backHref: string;
  message: string;
  backLabel?: string;
}) {
  return (
    <SiteShell mainClassName="site-body">
      <h1>Not found</h1>
      <p>
        {message} <a href={backHref}>{backLabel}</a>
      </p>
    </SiteShell>
  );
}
