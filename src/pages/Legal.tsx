import { legalPages } from "../data/legal";
import legalContent from "../data/legal.json";
import { RecordDetail, RecordNotFound } from "../components/RecordDetail";
import type { ContentMap } from "../utils/content";

export function LegalPage({ slug }: { slug: string }) {
  const page = legalPages.find((p) => p.slug === slug);
  if (!page) {
    return <RecordNotFound backHref="/#verification" message="No page matches that address." />;
  }

  const body = (legalContent as ContentMap)[slug];

  return (
    <RecordDetail
      backHref="/#verification"
      title={page.title}
      meta={<span>Updated {page.updated}</span>}
      summary={page.summary}
      bodyHtml={body?.html}
      emptyBodyMessage="This page hasn't been written yet."
    />
  );
}
