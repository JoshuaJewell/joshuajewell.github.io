import { describe, expect, it } from "vitest";
import { replaceMarkerOnce } from "./html-markers.mts";

const template = '<html><body><div id="root"></div></body></html>';

describe("replaceMarkerOnce", () => {
  it("inserts markup containing $ patterns literally", () => {
    const markup = "<code>echo $$</code> <code>printf $'\\t'</code> $& $`";
    const out = replaceMarkerOnce(template, '<div id="root"></div>', `<div id="root">${markup}</div>`);
    expect(out).toBe(`<html><body><div id="root">${markup}</div></body></html>`);
  });

  it("works with a regex search too", () => {
    const out = replaceMarkerOnce("<title>Old</title>", /<title>.*?<\/title>/, "<title>A $' B</title>");
    expect(out).toBe("<title>A $' B</title>");
  });

  it("returns null when the marker is missing", () => {
    expect(replaceMarkerOnce(template, "</head>", "x")).toBeNull();
  });
});
