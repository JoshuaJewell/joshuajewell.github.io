import { writeFile, readFile, mkdir } from "node:fs/promises";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";
import { projects } from "../src/data/projects";
import rehypeParse from "rehype-parse";
import { createRequire } from "node:module";
import type { Root, Element } from "hast";
import { resolveClobberedFragments } from "./lib/fragment-links.mts";

const require = createRequire(import.meta.url);
const asciidoctor = require("@asciidoctor/core");

const TOKEN = process.env.GITHUB_TOKEN;
const OUT_PATH = "src/data/readmes.json";

const FORCE = process.argv.includes("--force");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7);

type Entry = {
  html: string;
  fetchedAt: string;
  headingsNormalized?: boolean;
  altEnsured?: boolean;
  fragmentsResolved?: boolean;
};

class RateLimit extends Error {
  hint: string;
  constructor(repo: string, res: Response) {
    super(`${repo}: rate limited`);
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    this.hint = reset
      ? `resets ${new Date(reset * 1000).toLocaleTimeString()}. Set GITHUB_TOKEN for 5,000/hr.`
      : "set GITHUB_TOKEN for 5,000/hr.";
  }
}

// Both formats converge here: repo-relative links resolved, then sanitised
// and slugged under the same constraints, before each stringifies its own way.
// unified's Processor generics don't unify across the two differently-shaped
// chains (remark-based vs rehype-parse-based) that call this; typing it
// precisely isn't worth the churn.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function sanitiseAndSlug(processor: any, repo: string, branch: string) {
  return processor
    .use(rewriteRelative(repo, branch))
    .use(normalizeReadmeHeadings)
    .use(ensureImgAlt)
    .use(rehypeSanitize, schema)
    .use(rehypeSlug)
    .use(resolveClobberedFragments);
}

async function renderAsciiDoc(adoc: string, repo: string, branch: string) {
  // Asciidoctor emits full HTML; feed it back through the same sanitise and
  // rewrite passes so both formats end up under identical constraints.
  // This build of @asciidoctor/core is WASM-backed, so convert() is async.
  // "secure" blocks include:: and local-file embedding; READMEs need neither.
  const html = (await asciidoctor.convert(adoc, {
    safe: "secure",
    attributes: { showtitle: false, icons: "font" },
  })) as string;

  return sanitiseAndSlug(unified().use(rehypeParse, { fragment: true }), repo, branch)
    .use(rehypeStringify)
    .process(html);
}

// Applies only the passes a cached entry hasn't had yet: heading normalisation
// is not idempotent (h2 -> h3 -> h4), so re-running it on an entry that already
// has it would demote every heading again.
async function normalizeCachedHtml(entry: Entry) {
  return unified()
    .use(rehypeParse, { fragment: true })
    .use([
      ...(entry.headingsNormalized ? [] : [normalizeReadmeHeadings]),
      ...(entry.altEnsured ? [] : [ensureImgAlt]),
      ...(entry.fragmentsResolved ? [] : [resolveClobberedFragments]),
    ])
    .use(rehypeStringify)
    .process(entry.html);
}

// One request per repo. The /readme response carries the default branch inside
// download_url, so there's no need to hit /repos/{repo} separately for it.
async function fetchReadme(repo: string) {
  const res = await fetch(`https://api.github.com/repos/${repo}/readme`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });

  if (res.status === 404) return null;
  if (res.status === 403 || res.status === 429) throw new RateLimit(repo, res);
  if (!res.ok) throw new Error(`${repo}: ${res.status} ${res.statusText}`);

  const json = await res.json();
  // GitHub omits base64 content (encoding: "none") for files over 1MB,
  // returning content: "" instead; decoding that unchecked would silently
  // cache an empty README as a successful fetch.
  if (json.encoding !== "base64") {
    throw new Error(`${repo}: unexpected encoding "${json.encoding}" (README likely over the 1MB inline-content limit)`);
  }
  const md = Buffer.from(json.content, "base64").toString("utf-8");
  const branch = new URL(json.download_url).pathname.split("/")[3];
  return { md, branch, name: json.name as string };
}

// Rewrite repo-relative image srcs and link hrefs to absolute GitHub URLs.
function rewriteRelative(repo: string, branch: string) {
  const raw = `https://raw.githubusercontent.com/${repo}/${branch}/`;
  const blob = `https://github.com/${repo}/blob/${branch}/`;
  const isRelative = (u: string) =>
    !/^([a-z]+:)?\/\//i.test(u) && !u.startsWith("#") && !u.startsWith("mailto:");

  // Strips a leading "./" (current-dir) or a single leading "/" (repo-root)
  // anchor so both forms resolve under the base's own path instead of a bare
  // leading "/" wiping out raw/blob's repo+branch path per WHATWG URL rules.
  const toBaseRelative = (u: string) => u.replace(/^\.?\//, "");

  return () => (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      const p = node.properties ?? {};
      if (node.tagName === "img" && typeof p.src === "string" && isRelative(p.src)) {
        p.src = new URL(toBaseRelative(p.src), raw).href;
      }
      if (node.tagName === "a" && typeof p.href === "string" && isRelative(p.href)) {
        p.href = new URL(toBaseRelative(p.href), blob).href;
      }
    });
  };
}

function normalizeReadmeHeadings() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (!/^h[1-6]$/.test(node.tagName)) return;
      const rank = Number(node.tagName.slice(1));
      node.tagName = `h${Math.min(rank + 1, 6)}`;
    });
  };
}

// GitHub READMEs routinely embed badges as `![](url)`, with no alt text at
// all. Without an alt attribute a screen reader falls back to announcing the
// image's URL; an explicit empty alt correctly marks it as decorative instead.
function ensureImgAlt() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "img") return;
      if (typeof node.properties.alt !== "string") {
        node.properties.alt = "";
      }
    });
  };
}

// GitHub READMEs use raw HTML for badges, <details>, and alignment. Allow it, narrowly.
// rehypeSlug runs after sanitisation because the sanitiser strips ids; swapping the
// order silently breaks any table-of-contents anchors in the source.
const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    img: [...(defaultSchema.attributes?.img ?? []), "align", "width", "height"],
    div: [...(defaultSchema.attributes?.div ?? []), "align"],
    p: [...(defaultSchema.attributes?.p ?? []), "align"],
  },
  tagNames: [...(defaultSchema.tagNames ?? []), "details", "summary"],
};

function render(md: string, repo: string, branch: string) {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw);

  return sanitiseAndSlug(processor, repo, branch)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(md);
}

let cache: Record<string, Entry> = {};
try {
  cache = JSON.parse(await readFile(OUT_PATH, "utf-8"));
} catch {
  // No cache yet, or it's unreadable. Either way, start clean.
}

const out: Record<string, Entry> = { ...cache };
let failed = false;
let fetchesRateLimited = false;

for (const project of projects) {
  if (!project.repo) continue;
  if (ONLY && project.slug !== ONLY) continue;
  if (!FORCE && !ONLY && out[project.slug]) {
    const cached = out[project.slug];
    if (!cached.headingsNormalized || !cached.altEnsured || !cached.fragmentsResolved) {
      const file = await normalizeCachedHtml(cached);
      out[project.slug] = {
        ...cached,
        html: String(file),
        headingsNormalized: true,
        altEnsured: true,
        fragmentsResolved: true,
      };
    }
    console.log(`cached: ${project.repo}`);
    continue;
  }
  if (fetchesRateLimited) {
    console.warn(`skipped fetch after rate limit: ${project.repo}`);
    continue;
  }

  try {
    const result = await fetchReadme(project.repo);
    if (result === null) {
      console.warn(`no README: ${project.repo}`);
      continue;
    }

    const file = result.name.toLowerCase().endsWith(".adoc")
      ? await renderAsciiDoc(result.md, project.repo, result.branch)
      : await render(result.md, project.repo, result.branch);
    out[project.slug] = {
      html: String(file),
      fetchedAt: new Date().toISOString(),
      headingsNormalized: true,
      altEnsured: true,
      fragmentsResolved: true,
    };
    console.log(`ok: ${project.repo}`);
  } catch (err) {
    if (err instanceof RateLimit) {
      console.error(`rate limited at ${project.repo}; ${err.hint}`);
      fetchesRateLimited = true;
      continue;
    }
    failed = true;
    console.error(`failed: ${project.repo}: ${(err as Error).message}`);
  }
}

// Written even on partial failure, so a mid-run rate limit doesn't discard
// the repos that already succeeded.
await mkdir("src/data", { recursive: true });
await writeFile(OUT_PATH, JSON.stringify(out, null, 2));

// A non-rate-limit failure (bad response, decode error, etc.) always fails
// the build. A rate limit without a token is probably just the 60/hr ceiling
// and the cache is good enough to build from; with a token it's unexpected
// (a bad token, or the secondary rate limit) and should stop CI too.
if (failed || (fetchesRateLimited && TOKEN)) process.exitCode = 1;
