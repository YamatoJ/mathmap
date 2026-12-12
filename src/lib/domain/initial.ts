import { blankConcepts } from "./concepts";
import { QUESTION_LIMIT, WELCOME_MESSAGE, type DiagnosticState } from "./types";

export function createDiagnosticState(): DiagnosticState {
  return {
    phase: "welcome",
    currentConceptId: null,
    questionsAsked: 0,
    questionLimit: QUESTION_LIMIT,
    concepts: blankConcepts(),
    transcript: [
      {
        id: "m0",
        role: "ada",
        text: WELCOME_MESSAGE,
      },
    ],
    stepDownStack: [],
    traces: [],
    avatarMood: "happy",
    hintVisible: false,
    lastTutorMessage: WELCOME_MESSAGE,
    speechTick: 0,
    turn: 0,
  };
}
