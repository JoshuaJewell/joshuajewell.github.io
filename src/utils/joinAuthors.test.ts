import { describe, expect, it } from "vitest";
import { joinAuthors } from "./joinAuthors";

describe("joinAuthors", () => {
  it("returns a single name unchanged", () => {
    expect(joinAuthors(["Jewell, J.B."])).toBe("Jewell, J.B.");
  });

  it("joins two names with 'and' and no Oxford comma", () => {
    expect(joinAuthors(["Jewell, J.B.", "Vorel, A."])).toBe("Jewell, J.B. and Vorel, A.");
  });

  it("joins three or more names with commas and an Oxford comma before the last", () => {
    expect(joinAuthors(["Jewell, J.B.", "Vorel, A.", "Munclinger, P."])).toBe(
      "Jewell, J.B., Vorel, A., and Munclinger, P."
    );
  });
});
