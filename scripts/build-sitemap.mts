import { writeFile, mkdir } from "node:fs/promises";
import { projects } from "../src/data/projects";
import { artCells } from "../src/data/artGrid";
import { notes } from "../src/data/notes";
import { legalPages } from "../src/data/legal";
import { nowPage } from "../src/data/now";

const BASE = "https://joshuajewell.dev";

// Projects with their own href (eg. the art gallery) are covered by that href
// below, not by the generic /proj/:slug route.
const pagedProjects = projects.filter((p) => !p.href);

const urls = [
  "/",
  ...pagedProjects.map((p) => `/proj/${p.slug}/`),
  "/art/",
  ...artCells.map((c) => `/art/${c}/`),
  ...notes.map((n) => `/notes/${n.slug}/`),
  ...legalPages.map((p) => `/${p.slug}/`),
  `/${nowPage.slug}/`,
];

const body = urls.map((u) => `  <url>\n    <loc>${BASE}${u}</loc>\n  </url>`).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

await mkdir("public", { recursive: true });
await writeFile("public/sitemap.xml", xml);
console.log(`sitemap.xml written with ${urls.length} URLs`);
