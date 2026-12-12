import { describe, expect, it } from "vitest";
import { CONCEPT_IDS } from "@/lib/domain/types";
import { aidFamily } from "@/lib/conceptAids";

describe("concept visual aids", () => {
  it("groups every concept into a visual family", () => {
    expect(aidFamily("add-sub-fractions")).toBe("fractions");
    expect(aidFamily("equivalent-fractions")).toBe("fractions");
    expect(aidFamily("mul-div-fractions")).toBe("fractions");
    expect(aidFamily("factors-multiples")).toBe("factors");
    expect(aidFamily("ratios-unit-rates")).toBe("ratios");
    expect(aidFamily("proportions-percents")).toBe("ratios");
    expect(aidFamily("frac-dec-percent")).toBe("ratios");
    expect(aidFamily("place-value-decimals")).toBe("decimals");
    expect(aidFamily("decimal-operations")).toBe("decimals");
    expect(aidFamily("area-volume")).toBe("measure");
    expect(aidFamily("intro-algebra")).toBe("measure");
    expect(aidFamily("order-of-operations")).toBe("measure");
    expect(new Set(CONCEPT_IDS.map(aidFamily)).size).toBe(5);
  });
});
