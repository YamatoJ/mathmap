import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/data/questions";
import type { DiagnosticState } from "./domain/types";
import { createDiagnosticState, currentQuestion, diagnosticReducer } from "./adaptiveEngine";

function begin(): DiagnosticState {
  return diagnosticReducer(createDiagnosticState(), { type: "start-local" });
}

function say(state: DiagnosticState, text: string): DiagnosticState {
  return diagnosticReducer(state, { type: "utterance", text });
}

function correctPhrase(state: DiagnosticState): string {
  const question = currentQuestion(state);
  if (!question) throw new Error("expected a current question");
  const expected = question.expected;
  if (expected.fraction) return `${expected.fraction.numerator}/${expected.fraction.denominator}`;
  if (expected.unit === "percent") return `${expected.value} percent`;
  if (expected.variable) return `${expected.variable} equals ${expected.value}`;
  return String(expected.value);
}

describe("adaptive diagnostic", () => {
  it("starts mid-graph on adding fractions", () => {
    const state = begin();
    expect(state.currentConceptId).toBe("add-sub-fractions");
    expect(state.concepts["add-sub-fractions"].status).toBe("in_progress");
    expect(state.phase).toBe("in_session");
    expect(currentQuestion(state)?.id).toBe(QUESTIONS["add-sub-fractions"][0].id);
  });

  it("marks mastery, infers only the direct prerequisite, and advances upward", () => {
    const state = say(begin(), "three fourths");
    expect(state.concepts["add-sub-fractions"].status).toBe("mastered");
    expect(state.concepts["equivalent-fractions"].status).toBe("inferred_mastered");
    expect(state.concepts["factors-multiples"].status).toBe("untested");
    expect(state.currentConceptId).toBe("mul-div-fractions");
    expect(state.concepts["mul-div-fractions"].status).toBe("in_progress");
  });

  it("steps down on a miss, then again, and records the root-cause chain", () => {
    let state = say(begin(), "two sixths");
    expect(state.concepts["add-sub-fractions"].status).toBe("developing");
    expect(state.currentConceptId).toBe("equivalent-fractions");

    state = say(state, "two eighths");
    expect(state.concepts["equivalent-fractions"].status).toBe("developing");
    expect(state.currentConceptId).toBe("factors-multiples");

    state = say(state, "eight");
    expect(state.concepts["factors-multiples"].status).toBe("root_gap");
    expect(state.traces).toHaveLength(1);
    expect(state.traces[0].rootId).toBe("factors-multiples");
    expect(state.traces[0].chain).toEqual([
      "add-sub-fractions",
      "equivalent-fractions",
      "factors-multiples",
    ]);
    expect(state.traces[0].explanation).toContain("Factors, Multiples & Primes");
    expect(state.currentConceptId).not.toBe("factors-multiples");
  });

  it("returns upward when the prerequisite is mastered", () => {
    let state = say(begin(), "I'm not sure");
    expect(state.currentConceptId).toBe("equivalent-fractions");
    state = say(state, "4/8");
    expect(state.concepts["equivalent-fractions"].status).toBe("mastered");
    expect(state.concepts["factors-multiples"].status).toBe("inferred_mastered");
    expect(state.currentConceptId).toBe("add-sub-fractions");
    expect(state.concepts["add-sub-fractions"].status).toBe("in_progress");
  });

  it("shows a hint without spending a question", () => {
    const state = diagnosticReducer(begin(), { type: "hint" });
    expect(state.questionsAsked).toBe(0);
    expect(state.hintVisible).toBe(true);
    expect(state.currentConceptId).toBe("add-sub-fractions");
    expect(state.concepts["add-sub-fractions"].status).toBe("in_progress");
    expect(state.lastTutorMessage.toLowerCase()).toContain("fourth");
  });

  it("wraps up after the question limit", () => {
    let state = begin();
    for (let i = 0; i < state.questionLimit; i += 1) {
      expect(state.phase).toBe("in_session");
      state = say(state, correctPhrase(state));
    }
    expect(state.questionsAsked).toBe(8);
    expect(state.phase).toBe("complete");
    expect(state.concepts["add-sub-fractions"].status).toBe("mastered");
  });

  it("updates the live map from a concept result tool call", () => {
    let state = diagnosticReducer(createDiagnosticState(), {
      type: "live-result",
      payload: {
        conceptId: "add-sub-fractions",
        status: "developing",
        studentAnswer: "two sixths",
        note: "Added denominators.",
        nextConceptId: "equivalent-fractions",
      },
    });
    expect(state.concepts["add-sub-fractions"].status).toBe("developing");
    expect(state.concepts["equivalent-fractions"].status).toBe("in_progress");
    expect(state.transcript.some((entry) => entry.text === "two sixths")).toBe(true);
    expect(state.transcript.some((entry) => entry.role === "note" && entry.text === "Added denominators.")).toBe(true);
    expect(state.concepts["add-sub-fractions"].evidence[0].studentAnswer).toBe("two sixths");

    state = diagnosticReducer(state, {
      type: "live-result",
      payload: {
        conceptId: "equivalent-fractions",
        status: "developing",
        studentAnswer: "two eighths",
        note: "Numerator did not scale.",
        nextConceptId: "factors-multiples",
      },
    });
    state = diagnosticReducer(state, {
      type: "live-result",
      payload: {
        conceptId: "factors-multiples",
        status: "root_gap",
        studentAnswer: "eight",
        note: "This is the root gap.",
      },
    });
    expect(state.concepts["factors-multiples"].status).toBe("root_gap");
    expect(state.traces[0].chain).toEqual([
      "add-sub-fractions",
      "equivalent-fractions",
      "factors-multiples",
    ]);
    expect(state.avatarMood).toBe("encouraging");
  });

  it("shows the tutor's latest live line as the caption", () => {
    let state = diagnosticReducer(createDiagnosticState(), {
      type: "live-message",
      eventId: 4,
      role: "ada",
      text: "Let's look at one half plus one fourth.",
    });
    expect(state.lastTutorMessage).toBe("Let's look at one half plus one fourth.");
    state = diagnosticReducer(state, {
      type: "live-message",
      eventId: 4,
      role: "ada",
      text: "Let's look at one half plus one fourth. Picture the fourths.",
    });
    expect(state.lastTutorMessage).toContain("Picture the fourths");
    const spoken = state.lastTutorMessage;
    state = diagnosticReducer(state, {
      type: "live-message",
      eventId: 5,
      role: "student",
      text: "three fourths",
    });
    expect(state.lastTutorMessage).toBe(spoken);
  });
});
