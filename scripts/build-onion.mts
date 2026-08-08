import { mkdir, readFile, readdir, rm, writeFile, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

// Every page's footer carries the same three badges, so every page's HTML
// differs from its clearnet counterpart and has to be rewritten; nothing
// else does. This writes ONLY the rewritten HTML plus the mirrored badge
// images into dist-onion/, rather than a full copy of dist/: the nginx onion
// vhost is expected to serve dist-onion/ first and fall back to the shared
// dist/ root for everything it doesn't have (JS/CSS bundles, favicons, the
// full-resolution art image, robots.txt, etc.), so those stay a single copy
// on disk shared by both vhosts instead of duplicated. dist/ itself is never
// touched, so the clearnet site keeps its live, up-to-date badges. CSP for
// the onion server is set at the nginx layer, not baked into the HTML here.
const SRC_DIR = "dist";
const OUT_DIR = "dist-onion";
const CACHE_DIR = "src/data/onion-badges";
const CACHE_MANIFEST = `${CACHE_DIR}/manifest.json`;

const FORCE = process.argv.includes("--force");

const EXT_BY_CONTENT_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/svg+xml": "svg",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/x-icon": "ico",
};

function extFromUrl(url: string) {
  const match = new URL(url).pathname.match(/\.(png|svg|jpe?g|gif|webp|ico)$/i);
  return match?.[1].toLowerCase().replace("jpeg", "jpg");
}

// The only HTML entity these badge URLs ever carry is an encoded "&" in a
// query string; decode just that rather than pulling in a full entity table.
function decodeAmp(s: string) {
  return s.replace(/&(?:amp|#x26|#38);/gi, "&");
}

async function findHtmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return findHtmlFiles(full);
      return entry.name.endsWith(".html") ? [full] : [];
    })
  );
  return nested.flat();
}

// Scoped to the two auto-loading contexts (<img src>, <link rel=preload
// as=image href>), never <a href>: a badge that's also a clickable link
// should still send the visitor to the live page when clicked.
const IMG_TAG_RE = /<img\b[^>]*>/g;
const LINK_TAG_RE = /<link\b[^>]*>/g;
const SRC_ATTR_RE = /\bsrc="(https?:\/\/[^"]+)"/;
const HREF_ATTR_RE = /\bhref="(https?:\/\/[^"]+)"/;

function collectExternalImageUrls(html: string) {
  const urls = new Set<string>();
  for (const tag of html.match(IMG_TAG_RE) ?? []) {
    const m = tag.match(SRC_ATTR_RE);
    if (m) urls.add(decodeAmp(m[1]));
  }
  for (const tag of html.match(LINK_TAG_RE) ?? []) {
    if (!tag.includes('rel="preload"') || !tag.includes('as="image"')) continue;
    const m = tag.match(HREF_ATTR_RE);
    if (m) urls.add(decodeAmp(m[1]));
  }
  return urls;
}

async function loadManifest(): Promise<Record<string, string>> {
  try {
    return JSON.parse(await readFile(CACHE_MANIFEST, "utf-8"));
  } catch {
    return {};
  }
}

async function mirrorUrl(url: string, manifest: Record<string, string>) {
  if (!FORCE && manifest[url] && existsSync(path.join(CACHE_DIR, manifest[url]))) {
    return;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const contentType = res.headers.get("content-type")?.split(";")[0];
  const ext = extFromUrl(url) ?? EXT_BY_CONTENT_TYPE[contentType ?? ""] ?? "bin";
  const file = `badge-${createHash("sha256").update(url).digest("hex").slice(0, 16)}.${ext}`;
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(path.join(CACHE_DIR, file), buf);
  manifest[url] = file;
}

function htmlEncodedVariants(url: string) {
  if (!url.includes("&")) return [url];
  return [url, url.split("&").join("&#x26;"), url.split("&").join("&amp;")];
}

function rewriteExternalUrls(html: string, manifest: Record<string, string>) {
  for (const [url, file] of Object.entries(manifest)) {
    for (const variant of htmlEncodedVariants(url)) {
      html = html.split(variant).join(`/badges/${file}`);
    }
  }
  return html;
}

let anyFailure = false;

await rm(OUT_DIR, { recursive: true, force: true });
await mkdir(OUT_DIR, { recursive: true });

const files = await findHtmlFiles(SRC_DIR);
const manifest = await loadManifest();

const htmlBySrcFile = new Map<string, string>();
const urls = new Set<string>();
for (const file of files) {
  const html = await readFile(file, "utf-8");
  htmlBySrcFile.set(file, html);
  for (const url of collectExternalImageUrls(html)) urls.add(url);
}

for (const url of urls) {
  try {
    await mirrorUrl(url, manifest);
    console.log(`mirrored: ${url}`);
  } catch (err) {
    anyFailure = true;
    console.error(`failed to mirror ${url}: ${(err as Error).message}`);
  }
}
await mkdir(CACHE_DIR, { recursive: true });
await writeFile(CACHE_MANIFEST, JSON.stringify(manifest, null, 2));

await mkdir(path.join(OUT_DIR, "badges"), { recursive: true });
for (const file of new Set(Object.values(manifest))) {
  await cp(path.join(CACHE_DIR, file), path.join(OUT_DIR, "badges", file));
}

for (const [srcFile, html] of htmlBySrcFile) {
  const outFile = path.join(OUT_DIR, path.relative(SRC_DIR, srcFile));
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, rewriteExternalUrls(html, manifest));
}

console.log(
  `onion build: ${files.length} page(s) rewritten, ${Object.keys(manifest).length} mirrored image(s)`
);
if (anyFailure) process.exitCode = 1;
