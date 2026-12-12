import type { ConceptId } from "@/lib/domain/types";

export type AidFamily = "fractions" | "factors" | "ratios" | "decimals" | "measure";

export function aidFamily(conceptId: ConceptId): AidFamily {
  switch (conceptId) {
    case "add-sub-fractions":
    case "equivalent-fractions":
    case "mul-div-fractions":
      return "fractions";
    case "factors-multiples":
      return "factors";
    case "ratios-unit-rates":
    case "proportions-percents":
    case "frac-dec-percent":
      return "ratios";
    case "place-value-decimals":
    case "decimal-operations":
      return "decimals";
    default:
      return "measure";
  }
}

export function aidLabel(conceptId: ConceptId): string {
  switch (aidFamily(conceptId)) {
    case "fractions":
      return "Fraction bars and pizza slices sharing a common denominator";
    case "factors":
      return "Factor pairs and a number line where multiples meet";
    case "ratios":
      return "Tape diagram beside a hundred grid";
    case "decimals":
      return "Base-ten place value blocks";
    default:
      return conceptId === "intro-algebra"
        ? "Balance scale"
        : conceptId === "order-of-operations"
          ? "Operation groups, multiply before adding"
          : "Labeled area grid";
  }
}
