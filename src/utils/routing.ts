// Strips a route prefix and any trailing slash (or "/index.html", which static
// hosts serve for the same page) from the current path, eg.
// slugFromPath("/notes/") on "/notes/on-having-a-note/" -> "on-having-a-note".
export function slugFromPath(prefix: string) {
  return window.location.pathname
    .replace(new RegExp(`^${prefix}`), "")
    .replace(/(^|\/)index\.html$/, "")
    .replace(/\/$/, "");
}
