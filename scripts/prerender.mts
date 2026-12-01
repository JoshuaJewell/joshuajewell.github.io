import { readFile, writeFile } from "node:fs/promises";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { projects } from "../src/data/projects";
import { ProjectPage } from "../src/pages/Project";
import { ArtPage } from "../src/pages/Art";
import { ART_TITLE, artCells } from "../src/data/artGrid";
import { notes } from "../src/data/notes";
import { NotePage } from "../src/pages/Note";
import { legalPages } from "../src/data/legal";
import { LegalPage } from "../src/pages/Legal";
import { nowPage } from "../src/data/now";
import { NowPage } from "../src/pages/Now";
import { NotFoundPage } from "../src/pages/NotFound";
import App from "../src/App";
import { replaceMarkerOnce } from "./lib/html-markers.mts";

const SITE = "https://joshuajewell.dev";
const SOCIAL_IMAGE = `${SITE}/social-preview.png`;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Truncate for the meta description; search engines cut around 160 anyway.
const truncate = (s: string) =>
  s.length > 160 ? s.slice(0, 157).replace(/\s+\S*$/, "") + "…" : s;

// Flipped whenever a page fails to build or fails to prerender, so a partial
// or total failure across the dozens of generated pages actually fails the
// build instead of shipping silently broken SEO markup.
let anyFailure = false;

// Applies one replacement and warns (without throwing) if the marker it
// targets wasn't found, so a page missing just one of the three markers is
// caught instead of only the "nothing at all matched" case. Checks whether
// the pattern matches directly, rather than comparing before/after text,
// since a matched-and-replaced value that happens to equal the original
// (eg. a page whose static title already equals its computed title) would
// otherwise look identical to a marker that was never found at all.
function replaceMarker(html: string, path: string, marker: string, search: string | RegExp, replacement: string) {
  const replaced = replaceMarkerOnce(html, search, replacement);
  if (replaced === null) {
    console.warn(`${marker} marker not found in ${path}`);
    anyFailure = true;
    return html;
  }
  return replaced;
}

async function prerender(
  path: string,
  markup: string,
  title: string,
  description: string,
  urlPath: string
) {
  let template: string;
  try {
    template = await readFile(path, "utf-8");
  } catch {
    console.warn(`no built page for ${path}, skipping`);
    anyFailure = true;
    return false;
  }

  const safeTitle = escape(title);
  const safeDescription = escape(description);
  const url = `${SITE}${urlPath}`;

  const head = `  <meta name="description" content="${safeDescription}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Joshua Jewell" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SOCIAL_IMAGE}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDescription}" />
  <meta name="twitter:image" content="${SOCIAL_IMAGE}" />
  </head>`;

  let html = template;
  html = replaceMarker(html, path, "<title>", /<title>.*?<\/title>/, `<title>${safeTitle}</title>`);
  html = replaceMarker(html, path, "</head>", "</head>", head);
  html = replaceMarker(html, path, '<div id="root">', '<div id="root"></div>', `<div id="root">${markup}</div>`);

  await writeFile(path, html);
  return true;
}

let count = 0;

for (const project of projects) {
  if (project.href) continue;
  const markup = renderToString(createElement(ProjectPage, { slug: project.slug }));
  const ok = await prerender(
    `dist/proj/${project.slug}/index.html`,
    markup,
    `${project.title} — Joshua Jewell`,
    truncate(project.summary),
    `/proj/${project.slug}/`
  );
  if (ok) {
    console.log(`prerendered: ${project.slug}`);
    count++;
  }
}

console.log(`${count} project page(s) prerendered`);

let artCount = 0;

for (const cell of [undefined, ...artCells]) {
  const markup = renderToString(createElement(ArtPage, { cell }));
  const description = cell
    ? `Detail ${cell} of the drawing "${ART_TITLE}" by Joshua Jewell.`
    : `The full drawing "${ART_TITLE}" by Joshua Jewell, divided into a zoomable 4x8 grid.`;

  const ok = await prerender(
    `dist/art/${cell ? cell + "/" : ""}index.html`,
    markup,
    cell ? `${cell} — ${ART_TITLE} — Joshua Jewell` : `${ART_TITLE} — Joshua Jewell`,
    truncate(description),
    `/art/${cell ? cell + "/" : ""}`
  );
  if (ok) {
    console.log(`prerendered: art/${cell ?? ""}`);
    artCount++;
  }
}

console.log(`${artCount} art page(s) prerendered`);

let noteCount = 0;

for (const note of notes) {
  const markup = renderToString(createElement(NotePage, { slug: note.slug }));
  const ok = await prerender(
    `dist/notes/${note.slug}/index.html`,
    markup,
    `${note.title} — Joshua Jewell`,
    truncate(note.summary),
    `/notes/${note.slug}/`
  );
  if (ok) {
    console.log(`prerendered: notes/${note.slug}`);
    noteCount++;
  }
}

console.log(`${noteCount} note page(s) prerendered`);

let legalCount = 0;

for (const page of legalPages) {
  const markup = renderToString(createElement(LegalPage, { slug: page.slug }));
  const ok = await prerender(
    `dist/${page.slug}/index.html`,
    markup,
    `${page.title} — Joshua Jewell`,
    truncate(page.summary),
    `/${page.slug}/`
  );
  if (ok) {
    console.log(`prerendered: ${page.slug}`);
    legalCount++;
  }
}

console.log(`${legalCount} legal page(s) prerendered`);

const nowMarkup = renderToString(createElement(NowPage));
for (const nowDistPath of [`dist/${nowPage.slug}.html`, `dist/${nowPage.slug}/index.html`]) {
  const ok = await prerender(
    nowDistPath,
    nowMarkup,
    `${nowPage.title} — Joshua Jewell`,
    truncate(nowPage.summary),
    `/${nowPage.slug}/`
  );
  if (ok) {
    console.log(`prerendered: ${nowDistPath}`);
  }
}

const homepageMarkup = renderToString(createElement(App));
const homepageOk = await prerender(
  "dist/index.html",
  homepageMarkup,
  "Joshua Jewell",
  "Joshua Jewell's site: work, research, writing, credentials, contact, etc.",
  "/"
);
if (homepageOk) {
  console.log("prerendered: homepage");
}

const notFoundMarkup = renderToString(createElement(NotFoundPage));
const notFoundOk = await prerender(
  "dist/404.html",
  notFoundMarkup,
  "Not found — Joshua Jewell",
  "The page you're after isn't here. Nothing else on the site moved either.",
  "/404.html"
);
if (notFoundOk) {
  console.log("prerendered: 404");
}

if (anyFailure) process.exitCode = 1;
