import { describe, expect, it } from "vitest";
import { matchesExpected, parseSpokenMath } from "./mathParser";

describe("parseSpokenMath", () => {
  it("parses spoken fractions, including quarters", () => {
    const fourths = parseSpokenMath("three fourths");
    const quarters = parseSpokenMath("Three Quarters");
    expect(fourths).toMatchObject({
      type: "value",
      kind: "fraction",
      numerator: 3,
      denominator: 4,
      numeric: 0.75,
    });
    expect(quarters).toMatchObject({ numerator: 3, denominator: 4, numeric: 0.75 });
    expect(parseSpokenMath("3/4")).toMatchObject({ numerator: 3, denominator: 4 });
  });

  it("parses spoken decimals", () => {
    expect(parseSpokenMath("point seven five")).toMatchObject({
      type: "value",
      kind: "decimal",
      numeric: 0.75,
    });
    expect(parseSpokenMath("0.75")).toMatchObject({ kind: "decimal", numeric: 0.75 });
    expect(parseSpokenMath("zero point five")).toMatchObject({ numeric: 0.5 });
  });

  it("parses percents", () => {
    expect(parseSpokenMath("seventy five percent")).toMatchObject({
      kind: "percent",
      percent: 75,
      numeric: 0.75,
      display: "75%",
    });
    expect(parseSpokenMath("75%")).toMatchObject({ kind: "percent", percent: 75 });
  });

  it("parses mixed numbers", () => {
    expect(parseSpokenMath("two and a half")).toMatchObject({
      kind: "mixed",
      whole: 2,
      numerator: 1,
      denominator: 2,
      numeric: 2.5,
    });
    expect(parseSpokenMath("two and three fourths")).toMatchObject({
      whole: 2,
      numerator: 3,
      denominator: 4,
      numeric: 2.75,
    });
  });

  it("parses unknowns", () => {
    expect(parseSpokenMath("x equals six")).toMatchObject({
      kind: "equation",
      variable: "x",
      numeric: 6,
      display: "x = 6",
    });
    expect(parseSpokenMath("x = 6")).toMatchObject({ variable: "x", numeric: 6 });
  });

  it("recognizes hesitation, hints, and skips", () => {
    expect(parseSpokenMath("I don't know").type).toBe("dont_know");
    expect(parseSpokenMath("I'm not sure").type).toBe("dont_know");
    expect(parseSpokenMath("hint").type).toBe("hint");
    expect(parseSpokenMath("can I have a hint").type).toBe("hint");
    expect(parseSpokenMath("skip").type).toBe("skip");
  });

  it("matches equivalent forms against an expected answer", () => {
    expect(
      matchesExpected(parseSpokenMath("three fourths"), { value: 0.75 }),
    ).toBe(true);
    expect(
      matchesExpected(parseSpokenMath("four eighths"), {
        value: 0.5,
        fraction: { numerator: 4, denominator: 8 },
      }),
    ).toBe(true);
    expect(
      matchesExpected(parseSpokenMath("one half"), {
        value: 0.5,
        fraction: { numerator: 4, denominator: 8 },
      }),
    ).toBe(false);
    expect(
      matchesExpected(parseSpokenMath("seventy five percent"), { value: 75, unit: "percent" }),
    ).toBe(true);
    expect(
      matchesExpected(parseSpokenMath("x equals six"), { value: 6, variable: "x" }),
    ).toBe(true);
  });
});
