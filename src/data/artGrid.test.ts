import { describe, expect, it } from "vitest";
import { artCells, isArtCell } from "./artGrid";

describe("isArtCell", () => {
  it("accepts every generated cell", () => {
    for (const cell of artCells) {
      expect(isArtCell(cell)).toBe(true);
    }
  });

  it("rejects a column outside A-D", () => {
    expect(isArtCell("Z1")).toBe(false);
  });

  it("rejects a row outside 1-8", () => {
    expect(isArtCell("A9")).toBe(false);
  });

  it("rejects an empty or malformed string", () => {
    expect(isArtCell("")).toBe(false);
    expect(isArtCell("A1x")).toBe(false);
  });
});
