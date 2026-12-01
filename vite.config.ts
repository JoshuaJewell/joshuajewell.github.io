import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { readFileSync, existsSync } from "node:fs";
import { projects } from "./src/data/projects";
import { artCells } from "./src/data/artGrid";
import { notes } from "./src/data/notes";
import { legalPages } from "./src/data/legal";

const TEMPLATE = path.resolve(__dirname, "project.html");
const ART_TEMPLATE = path.resolve(__dirname, "art.html");
const NOTE_TEMPLATE = path.resolve(__dirname, "note.html");
const LEGAL_TEMPLATE = path.resolve(__dirname, "legal.html");
const NOW_TEMPLATE = path.resolve(__dirname, "now.html");
const NOT_FOUND_TEMPLATE = path.resolve(__dirname, "404.html");

// Projects with their own href (eg. the art gallery) skip the generic
// README-backed project page entirely, so there's nothing to build here.
const pagedProjects = projects.filter((p) => !p.href);

// Shared by every route family below: each exposes a fixed template under
// one or more virtual build paths, and rewrites matching dev requests to
// that same template. The families differ only in their template, their
// list of virtual paths, and how a request URL is matched.
function virtualPagePlugin(
  name: string,
  template: string,
  virtualPaths: string[],
  devMatch: (url: string) => boolean
): Plugin {
  const virtual = new Set(virtualPaths);
  const devUrl = `/${path.basename(template)}`;

  return {
    name,

    // Dev: serve the template for matching routes
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        // Match on the path alone, so "/proj/x/?ref=y" is the same page as "/proj/x/".
        if (req.url && devMatch(req.url.split(/[?#]/)[0])) {
          req.url = devUrl;
        }
        next();
      });
    },

    // Build: expose each virtual path as a resolvable module
    resolveId(id) {
      return virtual.has(id) ? id : null;
    },
    load(id) {
      return virtual.has(id) ? readFileSync(template, "utf-8") : null;
    },
  };
}

function projectPages(): Plugin {
  return virtualPagePlugin(
    "project-pages",
    TEMPLATE,
    pagedProjects.map((p) => `proj/${p.slug}/index.html`),
    (url) => {
      const m = url.match(/^\/proj\/([^/?#]+)\/?$/);
      return !!m && pagedProjects.some((p) => p.slug === m[1]);
    }
  );
}

// The base /art/ page (undefined cell) shares the same virtual-module scheme
// as the individual /art/:cell pages below it, just at the empty-segment path.
function artPagePath(cell?: string) {
  return `art/${cell ? cell + "/" : ""}index.html`;
}

function artPages(): Plugin {
  return virtualPagePlugin(
    "art-pages",
    ART_TEMPLATE,
    [undefined, ...artCells].map((c) => artPagePath(c)),
    (url) => {
      const m = url.match(/^\/art(?:\/([^/?#]+))?\/?$/);
      return !!m && (!m[1] || artCells.includes(m[1] as (typeof artCells)[number]));
    }
  );
}

function notePages(): Plugin {
  return virtualPagePlugin(
    "note-pages",
    NOTE_TEMPLATE,
    notes.map((n) => `notes/${n.slug}/index.html`),
    (url) => {
      const m = url.match(/^\/notes\/([^/?#]+)\/?$/);
      return !!m && notes.some((n) => n.slug === m[1]);
    }
  );
}

function legalPagePlugin(): Plugin {
  return virtualPagePlugin(
    "legal-pages",
    LEGAL_TEMPLATE,
    legalPages.map((p) => `${p.slug}/index.html`),
    (url) => {
      const m = url.match(/^\/([^/?#]+)\/?$/);
      return !!m && legalPages.some((p) => p.slug === m[1]);
    }
  );
}

function nowPagePlugin(): Plugin {
  return virtualPagePlugin("now-page", NOW_TEMPLATE, ["now/index.html"], (url) =>
    /^\/now\/?$/.test(url)
  );
}

// Dev-only: mirrors how a static host (eg. Cloudflare Pages) falls back to
// 404.html for any path nothing else claimed. Must run after every other
// route plugin's pre-hook has had a chance to rewrite req.url to a real
// template (project.html, art.html, note.html, legal.html, now.html) or
// leave "/" alone, so it stays last in the plugins array below.
const KNOWN_TEMPLATE_PATHS = new Set([
  "/",
  "/index.html",
  "/project.html",
  "/art.html",
  "/note.html",
  "/legal.html",
  "/now.html",
]);

function notFoundFallback(): Plugin {
  return {
    name: "not-found-fallback",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== "GET" || !req.headers.accept?.includes("text/html")) {
          next();
          return;
        }
        const url = (req.url ?? "/").split("?")[0];
        if (KNOWN_TEMPLATE_PATHS.has(url) || path.extname(url)) {
          next();
          return;
        }
        try {
          const html = await server.transformIndexHtml(
            req.url ?? "/",
            readFileSync(NOT_FOUND_TEMPLATE, "utf-8")
          );
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html");
          res.end(html);
        } catch {
          next();
        }
      });
    },

    // Preview-only: sirv (vite preview's static server) has no notion of
    // Cloudflare Pages' "fall back to /404.html" convention, so it would
    // otherwise show a bare, unstyled 404 for any dead link. The "post hook"
    // return here doesn't reliably run after sirv's own file resolution (it
    // doesn't in practice), so this checks the dist output itself for a real
    // match rather than trusting middleware order.
    configurePreviewServer(server) {
      const distDir = path.resolve(__dirname, "dist");
      return () => {
        server.middlewares.use((req, res, next) => {
          if (req.method !== "GET" || !req.headers.accept?.includes("text/html")) {
            next();
            return;
          }
          const url = (req.url ?? "/").split("?")[0];
          const candidates = [url, `${url}${url.endsWith("/") ? "" : "/"}index.html`, `${url}.html`];
          if (candidates.some((c) => existsSync(path.join(distDir, c)))) {
            next();
            return;
          }
          try {
            const html = readFileSync(path.join(distDir, "404.html"), "utf-8");
            res.statusCode = 404;
            res.setHeader("Content-Type", "text/html");
            res.end(html);
          } catch {
            next();
          }
        });
      };
    },
  };
}

export default defineConfig({
  // This is a genuine multi-page site, not an SPA: without this, Vite's
  // default SPA fallback serves index.html for any unmatched path, and
  // notFoundFallback() below never gets a turn.
  appType: "mpa",
  plugins: [
    react(),
    projectPages(),
    artPages(),
    notePages(),
    legalPagePlugin(),
    nowPagePlugin(),
    notFoundFallback(),
  ],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        notFound: NOT_FOUND_TEMPLATE,
        ...Object.fromEntries(
          pagedProjects.map((p) => [`proj-${p.slug}`, `proj/${p.slug}/index.html`])
        ),
        ...Object.fromEntries(
          [undefined, ...artCells].map((c) => [`art${c ? "-" + c : ""}`, artPagePath(c)])
        ),
        ...Object.fromEntries(
          notes.map((n) => [`note-${n.slug}`, `notes/${n.slug}/index.html`])
        ),
        ...Object.fromEntries(
          legalPages.map((p) => [`legal-${p.slug}`, `${p.slug}/index.html`])
        ),
        // Built twice, at /now.html and /now/index.html, so the page resolves
        // whichever way a given static host treats an extensionless path.
        now: "now/index.html",
        nowFlat: NOW_TEMPLATE,
      },
    },
  },
});