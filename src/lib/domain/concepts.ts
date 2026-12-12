import type { ConceptId, ConceptRuntime, MasteryStatus } from "./types";
import { CONCEPT_IDS } from "./types";

export type ConceptMeta = {
  id: ConceptId;
  title: string;
  short: string;
  layer: number;
  summary: string;
  prerequisites: readonly ConceptId[];
};

export const CONCEPTS: Record<ConceptId, ConceptMeta> = {
  "place-value-decimals": {
    id: "place-value-decimals",
    title: "Place Value & Decimals",
    short: "Place Value",
    layer: 0,
    summary: "Tenths, hundredths, and which decimal is larger.",
    prerequisites: [],
  },
  "order-of-operations": {
    id: "order-of-operations",
    title: "Order of Operations",
    short: "PEMDAS",
    layer: 0,
    summary: "Multiply and divide before you add and subtract.",
    prerequisites: [],
  },
  "factors-multiples": {
    id: "factors-multiples",
    title: "Factors, Multiples & Primes",
    short: "Factors",
    layer: 0,
    summary: "Factors, multiples, GCF, LCM, and prime numbers.",
    prerequisites: [],
  },
  "equivalent-fractions": {
    id: "equivalent-fractions",
    title: "Equivalent & Simplified Fractions",
    short: "Equivalent",
    layer: 1,
    summary: "Same amount, different name, and simplest form.",
    prerequisites: ["factors-multiples"],
  },
  "add-sub-fractions": {
    id: "add-sub-fractions",
    title: "Adding & Subtracting Fractions",
    short: "Add & Subtract",
    layer: 2,
    summary: "Common denominators, then add or subtract the parts.",
    prerequisites: ["equivalent-fractions"],
  },
  "mul-div-fractions": {
    id: "mul-div-fractions",
    title: "Multiplying & Dividing Fractions",
    short: "Multiply & Divide",
    layer: 2,
    summary: "Multiply straight across. Dividing flips the second fraction.",
    prerequisites: ["equivalent-fractions"],
  },
  "decimal-operations": {
    id: "decimal-operations",
    title: "Decimal Operations",
    short: "Decimal Ops",
    layer: 1,
    summary: "Add, subtract, and multiply decimals with place value lined up.",
    prerequisites: ["place-value-decimals"],
  },
  "frac-dec-percent": {
    id: "frac-dec-percent",
    title: "Fractions, Decimals & Percentages",
    short: "Frac / Dec / %",
    layer: 2,
    summary: "Move between a fraction, a decimal, and a percent.",
    prerequisites: ["equivalent-fractions", "decimal-operations"],
  },
  "ratios-unit-rates": {
    id: "ratios-unit-rates",
    title: "Ratios & Unit Rates",
    short: "Ratios",
    layer: 3,
    summary: "Compare two amounts and find the amount for one.",
    prerequisites: ["mul-div-fractions"],
  },
  "proportions-percents": {
    id: "proportions-percents",
    title: "Proportions & Percent Word Problems",
    short: "Proportions",
    layer: 4,
    summary: "Scale a ratio and find a percent of a whole.",
    prerequisites: ["ratios-unit-rates", "frac-dec-percent"],
  },
  "area-volume": {
    id: "area-volume",
    title: "Area, Surface Area & Volume",
    short: "Area & Volume",
    layer: 3,
    summary: "Cover a flat shape or fill a box.",
    prerequisites: ["decimal-operations", "mul-div-fractions"],
  },
  "intro-algebra": {
    id: "intro-algebra",
    title: "Expressions & One-Step Equations",
    short: "Equations",
    layer: 2,
    summary: "Find the value that keeps both sides balanced.",
    prerequisites: ["order-of-operations"],
  },
};

export const STATUS_LABEL: Record<MasteryStatus, string> = {
  untested: "Not yet",
  in_progress: "With Ada",
  mastered: "Solid",
  inferred_mastered: "In place",
  developing: "Building",
  root_gap: "Start here",
};

export const STATUS_FILL: Record<MasteryStatus, string> = {
  untested: "#E4DDD2",
  in_progress: "#E0A14A",
  mastered: "#6E8B74",
  inferred_mastered: "#B7CDB8",
  developing: "#E8C27A",
  root_gap: "#E08B78",
};

export const STATUS_INK: Record<MasteryStatus, string> = {
  untested: "#6F675F",
  in_progress: "#4A3214",
  mastered: "#FFFFFF",
  inferred_mastered: "#2C4333",
  developing: "#4A3214",
  root_gap: "#4A2420",
};

export const STATUS_TONE: Record<MasteryStatus, string> = {
  untested: "bg-[#F7F3EC] text-[#6F675F]",
  in_progress: "bg-[#FFF6E8] text-[#6A4A16]",
  mastered: "bg-[#E7F0E4] text-[#2C4333]",
  inferred_mastered: "bg-[#F3F7F2] text-[#3E5A46]",
  developing: "bg-[#FBF1DC] text-[#6A4A16]",
  root_gap: "bg-[#FBECEA] text-[#7A3E36]",
};

export function conceptTitle(id: ConceptId): string {
  return CONCEPTS[id].title;
}

export function prerequisitesOf(id: ConceptId): readonly ConceptId[] {
  return CONCEPTS[id].prerequisites;
}

export function conceptLayer(id: ConceptId): number {
  return CONCEPTS[id].layer;
}

export function dependsOn(id: ConceptId, root: ConceptId, seen = new Set<ConceptId>()): boolean {
  if (id === root) return true;
  if (seen.has(id)) return false;
  seen.add(id);
  return prerequisitesOf(id).some((prereq) => dependsOn(prereq, root, seen));
}

export function blankConcepts(): Record<ConceptId, ConceptRuntime> {
  const concepts = {} as Record<ConceptId, ConceptRuntime>;
  for (const id of CONCEPT_IDS) {
    concepts[id] = { status: "untested", asked: 0, evidence: [], notes: [] };
  }
  return concepts;
}
