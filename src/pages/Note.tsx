import { notes } from "../data/notes";
import notesContent from "../data/notes.json";
import { RecordDetail, RecordNotFound } from "../components/RecordDetail";
import type { ContentMap } from "../utils/content";

export function NotePage({ slug }: { slug: string }) {
  const note = notes.find((n) => n.slug === slug);
  if (!note) {
    return <RecordNotFound backHref="/#notes" message="No note matches that address." />;
  }

  const body = (notesContent as ContentMap)[slug];

  return (
    <RecordDetail
      backHref="/#notes"
      title={note.title}
      meta={<time dateTime={note.date}>{note.date}</time>}
      summary={note.summary}
      bodyHtml={body?.html}
      emptyBodyMessage="This note hasn't been written yet."
    />
  );
}
