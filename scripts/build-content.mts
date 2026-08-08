import { writeFile, readFile, mkdir } from "node:fs/promises";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { notes } from "../src/data/notes";
import { legalPages } from "../src/data/legal";
import { nowPage } from "../src/data/now";

type Entry = { html: string };

// Both sets are authored locally, not fetched, so there's no rate limit or
// cache to worry about; every build just re-renders every file from scratch.
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    img: [...(defaultSchema.attributes?.img ?? []), "width", "height"],
  },
};

function render(md: string) {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize, schema)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(md);
}

async function buildSet(slugs: string[], contentDir: string, outPath: string) {
  const out: Record<string, Entry> = {};
  let failed = false;

  for (const slug of slugs) {
    const path = `${contentDir}/${slug}.md`;
    try {
      const md = await readFile(path, "utf-8");
      const file = await render(md);
      out[slug] = { html: String(file) };
      console.log(`ok: ${path}`);
    } catch (err) {
      failed = true;
      console.error(`missing or unreadable: ${path}: ${(err as Error).message}`);
    }
  }

  await mkdir("src/data", { recursive: true });
  await writeFile(outPath, JSON.stringify(out, null, 2));
  return failed;
}

// Each set reads its own directory and writes its own output file, so they
// have nothing to wait on each other for.
const [notesFailed, legalFailed, nowFailed] = await Promise.all([
  buildSet(notes.map((n) => n.slug), "content/notes", "src/data/notes.json"),
  buildSet(legalPages.map((p) => p.slug), "content/legal", "src/data/legal.json"),
  buildSet([nowPage.slug], "content/now", "src/data/now.json"),
]);

if (notesFailed || legalFailed || nowFailed) process.exitCode = 1;
