import { conceptTitle } from "@/lib/domain/concepts";
import { createDiagnosticState } from "@/lib/domain/initial";
import { deriveTraces } from "@/lib/domain/traces";
import type { ConceptId, ConceptRuntime, DiagnosticState, Evidence } from "@/lib/domain/types";

function withEvidence(
  runtime: ConceptRuntime,
  status: ConceptRuntime["status"],
  evidence: Evidence[],
  notes: string[] = [],
): ConceptRuntime {
  return { ...runtime, status, evidence, notes: [...runtime.notes, ...notes] };
}

export function loadSampleStudent(): DiagnosticState {
  const base = createDiagnosticState();
  const concepts = { ...base.concepts };

  const set = (
    id: ConceptId,
    status: ConceptRuntime["status"],
    evidence: Evidence[],
    notes: string[] = [],
  ) => {
    concepts[id] = withEvidence(concepts[id], status, evidence, notes);
  };

  set("place-value-decimals", "mastered", [
    {
      prompt: "In 3.47, what is the value of the digit 4?",
      studentAnswer: "four tenths",
      outcome: "correct",
      note: "Answered correctly.",
    },
  ]);
  set("decimal-operations", "mastered", [
    {
      prompt: "What is 0.4 plus 0.35?",
      studentAnswer: "point seven five",
      outcome: "correct",
      note: "Answered correctly.",
    },
  ]);
  set("order-of-operations", "mastered", [
    {
      prompt: "What is 2 plus 3 times 4?",
      studentAnswer: "fourteen",
      outcome: "correct",
      note: "Multiplied before adding.",
    },
  ]);
  set("intro-algebra", "mastered", [
    {
      prompt: "If x plus 4 equals 10, what is x?",
      studentAnswer: "x equals six",
      outcome: "correct",
      note: "Kept both sides balanced.",
    },
  ]);
  set("area-volume", "mastered", [
    {
      prompt: "A rectangle is 5 by 3. What is its area?",
      studentAnswer: "fifteen",
      outcome: "correct",
      note: "Answered correctly.",
    },
  ]);
  set(
    "add-sub-fractions",
    "developing",
    [
      {
        prompt: "What is one half plus one fourth?",
        studentAnswer: "two sixths",
        outcome: "miss",
        note: "Added the denominators.",
      },
    ],
    ["Needs an equivalent-fraction step before the parts can be combined."],
  );
  set(
    "equivalent-fractions",
    "developing",
    [
      {
        prompt: "How do you write one half with denominator 8?",
        studentAnswer: "two eighths",
        outcome: "miss",
        note: "Has not yet scaled the numerator with the denominator.",
      },
    ],
    ["The rename breaks down at factors and multiples."],
  );
  set(
    "factors-multiples",
    "root_gap",
    [
      {
        prompt: "What is the least common multiple of 4 and 6?",
        studentAnswer: "eight",
        outcome: "miss",
        note: "Chose a multiple of 4 that 6 does not share.",
      },
    ],
    ["Root gap. Practice common multiples before fraction names."],
  );

  const traces = deriveTraces(concepts);
  const root = conceptTitle("factors-multiples");
  return {
    ...base,
    phase: "complete",
    currentConceptId: "factors-multiples",
    questionsAsked: 8,
    concepts,
    traces,
    avatarMood: "encouraging",
    hintVisible: false,
    speechTick: 0,
    turn: 12,
    lastTutorMessage: `${root} is the place to practice first. The fraction work above it will get easier after that.`,
    transcript: [
      { id: "s1", role: "ada", text: "What is one half plus one fourth?", conceptId: "add-sub-fractions" },
      { id: "s2", role: "student", text: "two sixths", conceptId: "add-sub-fractions" },
      {
        id: "s3",
        role: "note",
        text: "Added the denominators. Stepping down to equivalent fractions.",
        conceptId: "add-sub-fractions",
      },
      { id: "s4", role: "ada", text: "How do you write one half as a fraction with denominator 8?", conceptId: "equivalent-fractions" },
      { id: "s5", role: "student", text: "two eighths", conceptId: "equivalent-fractions" },
      {
        id: "s6",
        role: "note",
        text: "The numerator did not scale. Checking factors and multiples.",
        conceptId: "equivalent-fractions",
      },
      { id: "s7", role: "ada", text: "What is the least common multiple of 4 and 6?", conceptId: "factors-multiples" },
      { id: "s8", role: "student", text: "eight", conceptId: "factors-multiples" },
      {
        id: "s9",
        role: "note",
        text: traces[0]?.explanation ?? "Factors, multiples, and primes is the root gap.",
        conceptId: "factors-multiples",
      },
      { id: "s10", role: "ada", text: "Earlier, place value, decimals, area, and equations were steady.", conceptId: "place-value-decimals" },
    ],
  };
}
