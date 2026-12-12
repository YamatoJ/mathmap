import { questionFor } from "@/data/questions";
import { conceptLayer, conceptTitle, dependsOn, prerequisitesOf } from "@/lib/domain/concepts";
import { createDiagnosticState } from "@/lib/domain/initial";
import { deriveTraces } from "@/lib/domain/traces";
import {
  CONCEPT_IDS,
  isAvatarMood,
  isConceptId,
  isLiveStatus,
  type AvatarMood,
  type ConceptId,
  type DiagnosticState,
  type EvidenceOutcome,
  type Question,
} from "@/lib/domain/types";
import { matchesExpected, parseSpokenMath, type ParsedSpeech } from "@/lib/mathParser";
import { loadSampleStudent } from "@/lib/sampleStudent";

export type LiveResultInput = {
  conceptId: unknown;
  status: unknown;
  studentAnswer?: unknown;
  note?: unknown;
  nextConceptId?: unknown;
};

export type DiagnosticAction =
  | { type: "start-local" }
  | { type: "utterance"; text: string }
  | { type: "hint" }
  | { type: "view-report" }
  | { type: "reset" }
  | { type: "load-sample" }
  | { type: "live-connected" }
  | { type: "live-result"; payload: LiveResultInput }
  | { type: "live-message"; eventId: number; role: "ada" | "student"; text: string }
  | { type: "set-mood"; mood: string };

const PRAISE: Record<ConceptId, string> = {
  "place-value-decimals": "Yes — you read that place value.",
  "order-of-operations": "Yes. You did the operations in a helpful order.",
  "factors-multiples": "Yes. You found how those numbers fit together.",
  "equivalent-fractions": "Yes. Same amount, new name.",
  "add-sub-fractions": "Yes — those fractions add up.",
  "mul-div-fractions": "Yes. You handled that fraction operation.",
  "decimal-operations": "Yes. The decimal landed in the right place.",
  "frac-dec-percent": "Yes. You moved between those forms.",
  "ratios-unit-rates": "Yes. That unit rate is clear.",
  "proportions-percents": "Yes. You scaled that situation.",
  "area-volume": "Yes. You covered or filled the shape.",
  "intro-algebra": "Yes. Both sides balance now.",
};

export function diagnosticReducer(state: DiagnosticState, action: DiagnosticAction): DiagnosticState {
  switch (action.type) {
    case "reset":
      return createDiagnosticState();
    case "load-sample":
      return loadSampleStudent();
    case "start-local":
      return startLocalSession(state);
    case "hint":
      return revealHint(state.phase === "welcome" ? startLocalSession(state) : state);
    case "utterance":
      return applyUtterance(state, action.text);
    case "view-report":
      if (state.phase === "complete") return state;
      return finishSession(state, "Here is the map so far. Strengths, root gaps, and a practice plan are ready for a parent or tutor.");
    case "live-connected":
      return connectLive(state);
    case "live-result":
      return applyLiveResult(state, action.payload);
    case "live-message":
      return appendLiveMessage(state, action.eventId, action.role, action.text);
    case "set-mood":
      return setAvatarMood(state, action.mood);
    default:
      return state;
  }
}

export function currentQuestion(state: DiagnosticState): Question | null {
  if (!state.currentConceptId || state.phase !== "in_session") return null;
  const runtime = state.concepts[state.currentConceptId];
  return questionFor(state.currentConceptId, runtime.asked);
}

export function startLocalSession(state: DiagnosticState): DiagnosticState {
  if (state.phase === "in_session" && state.currentConceptId) return state;
  if (state.phase === "complete") return state;
  return askConcept(state, "add-sub-fractions", [], "Let's start with adding fractions. Take your time.");
}

function applyUtterance(state: DiagnosticState, text: string): DiagnosticState {
  const session = state.phase === "welcome" ? startLocalSession(state) : state;
  if (session.phase !== "in_session" || !session.currentConceptId) return session;
  const parsed = parseSpokenMath(text);
  if (parsed.type === "empty") return session;
  if (parsed.type === "hint") return revealHint(session);
  if (parsed.type === "unparsed") {
    return say(
      session,
      "I didn't catch a math answer yet. You can say something like three fourths, or tap I'm not sure.",
      "encouraging",
    );
  }
  if (parsed.type === "dont_know" || parsed.type === "skip") {
    return grade(session, text, parsed, parsed.type === "dont_know" ? "unsure" : "miss");
  }
  return grade(session, text, parsed, matchesExpected(parsed, currentQuestion(session)!.expected) ? "correct" : "miss");
}

function revealHint(state: DiagnosticState): DiagnosticState {
  const question = currentQuestion(state);
  if (!question) return state;
  return say(
    {
      ...state,
      hintVisible: true,
      concepts: {
        ...state.concepts,
        [state.currentConceptId!]: {
          ...state.concepts[state.currentConceptId!],
          notes: [...state.concepts[state.currentConceptId!].notes, `Hint: ${question.hint}`],
        },
      },
    },
    question.hint,
    "encouraging",
  );
}

function grade(
  state: DiagnosticState,
  raw: string,
  parsed: ParsedSpeech,
  outcome: EvidenceOutcome,
): DiagnosticState {
  const conceptId = state.currentConceptId;
  const question = currentQuestion(state);
  if (!conceptId || !question || state.phase !== "in_session") return state;

  const correct = outcome === "correct";
  const runtime = state.concepts[conceptId];
  const note = correct
    ? "Answered correctly."
    : outcome === "unsure"
      ? "Said they were not sure yet."
      : "This answer needs more practice.";
  const concepts = {
    ...state.concepts,
    [conceptId]: {
      ...runtime,
      asked: runtime.asked + 1,
      evidence: [
        ...runtime.evidence,
        { prompt: question.prompt, studentAnswer: raw.trim(), outcome, note },
      ],
      notes: [...runtime.notes, note],
    },
  };
  let next: DiagnosticState = {
    ...withTranscript(state, [{ role: "student", text: raw.trim(), conceptId }]),
    concepts,
    hintVisible: false,
    questionsAsked: state.questionsAsked + 1,
  };
  const reachedLimit = next.questionsAsked >= next.questionLimit;
  const wrapUp = "We have enough of a map to share. Your grown-up can see the strengths and where to practice first.";

  if (correct) {
    next = markMastered(next, conceptId);
    if (reachedLimit) return finishSession(next, `${PRAISE[conceptId]} ${wrapUp}`);
    const stacked = next.stepDownStack;
    if (stacked.length > 0) {
      const returnTo = stacked[stacked.length - 1];
      return askConcept(
        { ...next, stepDownStack: stacked.slice(0, -1) },
        returnTo,
        null,
        `${PRAISE[conceptId]} Let's come back to ${conceptTitle(returnTo)}.`,
      );
    }
    const upward = pickNext(next, conceptId);
    if (!upward) return finishSession(next, `${PRAISE[conceptId]} That's a really solid spot on your map.`);
    return askConcept(next, upward, null, PRAISE[conceptId]);
  }

  const prereq = prerequisitesOf(conceptId).find((id) => next.concepts[id].status === "untested");
  if (prereq) {
    next = {
      ...next,
      concepts: {
        ...next.concepts,
        [conceptId]: { ...next.concepts[conceptId], status: "developing" },
      },
      stepDownStack: [...next.stepDownStack, conceptId],
    };
    if (reachedLimit) return finishSession(next, wrapUp);
    const lead = outcome === "unsure" ? "That's okay. Not knowing yet is useful." : "No problem. Let's look at a smaller idea this one uses.";
    return askConcept(next, prereq, null, `${lead} Let's check an idea it depends on.`);
  }

  next = {
    ...next,
    concepts: {
      ...next.concepts,
      [conceptId]: { ...next.concepts[conceptId], status: "root_gap" },
    },
    stepDownStack: [],
  };
  next = { ...next, traces: deriveTraces(next.concepts) };
  const rootLine = `${conceptTitle(conceptId)} looks like the idea to practice first.`;
  if (reachedLimit) return finishSession(next, `${rootLine} ${wrapUp}`);
  const branch = pickNext(next, conceptId);
  if (!branch) return finishSession(next, rootLine);
  return askConcept(next, branch, null, rootLine);
}

function markMastered(state: DiagnosticState, conceptId: ConceptId): DiagnosticState {
  const concepts = { ...state.concepts };
  concepts[conceptId] = { ...concepts[conceptId], status: "mastered" };
  for (const prereq of prerequisitesOf(conceptId)) {
    if (concepts[prereq].status === "untested") {
      concepts[prereq] = {
        ...concepts[prereq],
        status: "inferred_mastered",
        notes: [...concepts[prereq].notes, `Inferred from a correct answer on ${conceptTitle(conceptId)}.`],
      };
    }
  }
  return { ...state, concepts, traces: deriveTraces(concepts) };
}

function pickNext(state: DiagnosticState, from: ConceptId): ConceptId | null {
  const layer = conceptLayer(from);
  const candidates = CONCEPT_IDS.filter((id) => {
    if (state.concepts[id].status !== "untested") return false;
    if (!prerequisitesOf(id).every((prereq) => {
      const status = state.concepts[prereq].status;
      return status === "mastered" || status === "inferred_mastered";
    })) {
      return false;
    }
    return !CONCEPT_IDS.some(
      (root) => state.concepts[root].status === "root_gap" && dependsOn(id, root),
    );
  });
  const rank = (id: ConceptId) => {
    const nextLayer = conceptLayer(id);
    if (nextLayer > layer) return 0;
    if (nextLayer === layer) return 1;
    return 2;
  };
  candidates.sort((a, b) => rank(a) - rank(b) || CONCEPT_IDS.indexOf(a) - CONCEPT_IDS.indexOf(b));
  return candidates[0] ?? null;
}

function askConcept(
  state: DiagnosticState,
  conceptId: ConceptId,
  stack: ConceptId[] | null,
  lead: string,
): DiagnosticState {
  const concepts = { ...state.concepts };
  for (const id of CONCEPT_IDS) {
    if (id !== conceptId && concepts[id].status === "in_progress") {
      concepts[id] = { ...concepts[id], status: "untested" };
    }
  }
  const current = concepts[conceptId];
  concepts[conceptId] = {
    ...current,
    status: current.status === "mastered" || current.status === "inferred_mastered" ? current.status : "in_progress",
  };
  const question = questionFor(conceptId, concepts[conceptId].asked);
  const message = lead ? `${lead} ${question.prompt}` : question.prompt;
  return say(
    {
      ...state,
      phase: "in_session",
      currentConceptId: conceptId,
      concepts,
      stepDownStack: stack ?? state.stepDownStack,
      hintVisible: false,
    },
    message,
    "listening",
  );
}

function finishSession(state: DiagnosticState, message: string): DiagnosticState {
  const concepts = { ...state.concepts };
  for (const id of CONCEPT_IDS) {
    if (concepts[id].status === "in_progress") {
      concepts[id] = {
        ...concepts[id],
        status: concepts[id].evidence.length > 0 ? "developing" : "untested",
      };
    }
  }
  return say(
    {
      ...state,
      phase: "complete",
      concepts,
      traces: deriveTraces(concepts),
      hintVisible: false,
      currentConceptId: state.currentConceptId,
    },
    message,
    "celebrating",
  );
}

function connectLive(state: DiagnosticState): DiagnosticState {
  if (state.phase === "welcome") {
    return {
      ...state,
      phase: "in_session",
      avatarMood: "listening",
      lastTutorMessage: "I'm here. Whenever you're ready, just talk. I'll listen.",
    };
  }
  return { ...state, avatarMood: "listening" };
}

export function applyLiveResult(state: DiagnosticState, payload: LiveResultInput): DiagnosticState {
  if (!isConceptId(payload.conceptId) || !isLiveStatus(normalizeStatus(payload.status))) {
    return state;
  }
  const conceptId = payload.conceptId;
  const status = normalizeStatus(payload.status);
  if (!isLiveStatus(status)) return state;
  const studentAnswer = asText(payload.studentAnswer);
  const note = asText(payload.note);
  const concepts = { ...state.concepts };
  const runtime = concepts[conceptId];
  concepts[conceptId] = {
    ...runtime,
    status,
    evidence: studentAnswer
      ? [
          ...runtime.evidence,
          {
            prompt: "Live conversation",
            studentAnswer,
            outcome: "live",
            note: note || undefined,
          },
        ]
      : runtime.evidence,
    notes: note ? [...runtime.notes, note] : runtime.notes,
  };

  const nextConceptId = isConceptId(payload.nextConceptId) ? payload.nextConceptId : null;
  if (nextConceptId && nextConceptId !== conceptId) {
    for (const id of CONCEPT_IDS) {
      if (id !== nextConceptId && id !== conceptId && concepts[id].status === "in_progress") {
        concepts[id] = { ...concepts[id], status: "untested" };
      }
    }
    const nextStatus = concepts[nextConceptId].status;
    if (nextStatus !== "mastered" && nextStatus !== "inferred_mastered") {
      concepts[nextConceptId] = { ...concepts[nextConceptId], status: "in_progress" };
    }
  }

  const entries: { role: "student" | "note"; text: string; conceptId: ConceptId }[] = [];
  if (studentAnswer) entries.push({ role: "student", text: studentAnswer, conceptId });
  if (note) entries.push({ role: "note", text: note, conceptId });

  const mood: AvatarMood = status === "mastered" ? "celebrating" : "encouraging";
  return {
    ...withTranscript(state, entries),
    phase: state.phase === "welcome" ? "in_session" : state.phase,
    currentConceptId: nextConceptId ?? conceptId,
    concepts,
    traces: deriveTraces(concepts),
    avatarMood: mood,
    lastTutorMessage: note || state.lastTutorMessage,
  };
}

function appendLiveMessage(
  state: DiagnosticState,
  eventId: number,
  role: "ada" | "student",
  text: string,
): DiagnosticState {
  const clean = text.trim();
  if (!clean) return state;
  const id = `live-${eventId}`;
  const conceptId = state.currentConceptId ?? undefined;
  const lastTutorMessage = role === "ada" ? clean : state.lastTutorMessage;
  const existing = state.transcript.findIndex((entry) => entry.id === id);
  if (existing >= 0) {
    const transcript = state.transcript.slice();
    transcript[existing] = { ...transcript[existing], role, text: clean, conceptId };
    return { ...state, transcript, lastTutorMessage };
  }
  return {
    ...state,
    turn: state.turn + 1,
    transcript: [...state.transcript, { id, role, text: clean, conceptId }],
    lastTutorMessage,
  };
}

function setAvatarMood(state: DiagnosticState, mood: string): DiagnosticState {
  if (!isAvatarMood(mood) || state.avatarMood === mood) return state;
  return { ...state, avatarMood: mood };
}

function say(
  state: DiagnosticState,
  message: string,
  mood: AvatarMood,
  speak = true,
): DiagnosticState {
  const spoken = message.trim();
  return {
    ...withTranscript(state, spoken ? [{ role: "ada", text: spoken }] : []),
    avatarMood: mood,
    lastTutorMessage: spoken || state.lastTutorMessage,
    speechTick: speak && spoken ? state.speechTick + 1 : state.speechTick,
  };
}

function withTranscript(
  state: DiagnosticState,
  entries: { role: "ada" | "student" | "note"; text: string; conceptId?: ConceptId }[],
): DiagnosticState {
  if (entries.length === 0) return state;
  let turn = state.turn;
  const transcript = state.transcript.slice();
  for (const entry of entries) {
    if (!entry.text.trim()) continue;
    turn += 1;
    transcript.push({
      id: `m${turn}`,
      role: entry.role,
      text: entry.text.trim(),
      conceptId: entry.conceptId,
    });
  }
  return { ...state, transcript, turn };
}

function normalizeStatus(value: unknown): string {
  if (typeof value !== "string") return "";
  const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (normalized === "rootgap") return "root_gap";
  return normalized;
}

function asText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

export { createDiagnosticState };
