import { nowPage } from "../data/now";
import nowContent from "../data/now.json";
import { RecordDetail } from "../components/RecordDetail";
import type { ContentMap } from "../utils/content";

export function NowPage() {
  const body = (nowContent as ContentMap)[nowPage.slug];

  return (
    <RecordDetail
      backHref="/#verification"
      title={nowPage.title}
      meta={<span>Updated {nowPage.updated}</span>}
      summary={nowPage.summary}
      bodyHtml={body?.html}
      emptyBodyMessage="This page hasn't been written yet."
    />
  );
}
