import { visit } from "unist-util-visit";
import type { Root, Element } from "hast";

// rehype-sanitize clobbers every id (and name) in a README to "user-content-<id>",
// so the README's own in-page links ("#_status", Asciidoctor's whole table of
// contents, raw-HTML anchors) would point at ids that no longer exist. Ids that
// rehypeSlug adds after sanitising are unprefixed and already match, so a link is
// only rewritten when its plain target is missing and the prefixed one exists.
const CLOBBER_PREFIX = "user-content-";

function decodeFragment(fragment: string) {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

export function resolveClobberedFragments() {
  return (tree: Root) => {
    const targets = new Set<string>();
    visit(tree, "element", (node: Element) => {
      const { id, name } = node.properties ?? {};
      if (typeof id === "string") targets.add(id);
      if (node.tagName === "a" && typeof name === "string") targets.add(name);
    });

    visit(tree, "element", (node: Element) => {
      const href = node.properties?.href;
      if (node.tagName !== "a" || typeof href !== "string" || !href.startsWith("#")) return;
      const raw = href.slice(1);
      const fragment = decodeFragment(raw);
      if (!fragment || targets.has(fragment)) return;
      if (targets.has(CLOBBER_PREFIX + fragment)) {
        node.properties.href = `#${CLOBBER_PREFIX}${raw}`;
      }
    });
  };
}
