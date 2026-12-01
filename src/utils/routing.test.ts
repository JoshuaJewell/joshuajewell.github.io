import { afterEach, describe, expect, it, vi } from "vitest";
import { slugFromPath } from "./routing";

function setPathname(pathname: string) {
  vi.stubGlobal("window", { location: { pathname } });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("slugFromPath", () => {
  it("strips the prefix and a trailing slash", () => {
    setPathname("/notes/on-having-a-note/");
    expect(slugFromPath("/notes/")).toBe("on-having-a-note");
  });

  it("strips the prefix with no trailing slash", () => {
    setPathname("/proj/paint-type");
    expect(slugFromPath("/proj/")).toBe("paint-type");
  });

  it("ignores an explicit index.html, as served by static hosts", () => {
    setPathname("/proj/paint-type/index.html");
    expect(slugFromPath("/proj/")).toBe("paint-type");
    setPathname("/art/index.html");
    expect(slugFromPath("/art/")).toBe("");
  });

  it("returns an empty string when only the prefix is present", () => {
    setPathname("/art/");
    expect(slugFromPath("/art/")).toBe("");
  });
});
