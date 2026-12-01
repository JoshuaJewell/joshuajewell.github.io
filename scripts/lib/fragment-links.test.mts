import { describe, expect, it } from "vitest";
import { unified } from "unified";
import rehypeParse from "rehype-parse";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import { resolveClobberedFragments } from "./fragment-links.mts";

// Same order as scripts/fetch-readmes.mts: sanitise, slug, then resolve.
async function render(html: string) {
  const file = await unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeSanitize)
    .use(rehypeSlug)
    .use(resolveClobberedFragments)
    .use(rehypeStringify)
    .process(html);
  return String(file);
}

describe("resolveClobberedFragments", () => {
  it("points an Asciidoctor table-of-contents link at the sanitised heading id", async () => {
    const out = await render('<a href="#_status">Status</a><h2 id="_status">Status</h2>');
    expect(out).toContain('id="user-content-_status"');
    expect(out).toContain('href="#user-content-_status"');
  });

  it("leaves links to ids that rehypeSlug added (unprefixed) alone", async () => {
    const out = await render('<a href="#install">Install</a><h2>Install</h2>');
    expect(out).toContain('id="install"');
    expect(out).toContain('href="#install"');
  });

  it("leaves links whose target does not exist at all alone", async () => {
    const out = await render('<a href="#nowhere">x</a>');
    expect(out).toContain('href="#nowhere"');
  });

  it("matches percent-encoded fragments", async () => {
    const out = await render('<a href="#caf%C3%A9">x</a><h2 id="café">Café</h2>');
    expect(out).toContain('href="#user-content-caf%C3%A9"');
  });
});
