import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/data/questions";
import { CONCEPT_IDS } from "@/lib/domain/types";
import { choicesFor } from "@/lib/choices";
import { parseSpokenMath } from "@/lib/mathParser";

describe("thumb choices", () => {
  it("gives every question four spoken answers and exactly one that is right", () => {
    for (const conceptId of CONCEPT_IDS) {
      for (const question of QUESTIONS[conceptId]) {
        const choices = choicesFor(question);
        expect(choices.map((choice) => choice.key)).toEqual(["A", "B", "C", "D"]);
        expect(new Set(choices.map((choice) => choice.label)).size).toBe(4);
        expect(choices.filter((choice) => choice.correct)).toHaveLength(1);
        for (const choice of choices) {
          expect(parseSpokenMath(choice.label).type).toBe("value");
        }
      }
    }
  });
});