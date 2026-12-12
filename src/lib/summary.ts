import { CONCEPT_IDS, type ConceptId, type DiagnosticState, type RootCauseTrace } from "@/lib/domain/types";

export type DiagnosticSummary = {
  strengths: ConceptId[];
  inferred: ConceptId[];
  developing: ConceptId[];
  rootGaps: RootCauseTrace[];
  recommended: ConceptId[];
};

export function buildSummary(state: DiagnosticState): DiagnosticSummary {
  const strengths = CONCEPT_IDS.filter((id) => state.concepts[id].status === "mastered");
  const inferred = CONCEPT_IDS.filter((id) => state.concepts[id].status === "inferred_mastered");
  const developing = CONCEPT_IDS.filter((id) => state.concepts[id].status === "developing");
  const recommended: ConceptId[] = [];
  for (const trace of state.traces) {
    if (!recommended.includes(trace.rootId)) recommended.push(trace.rootId);
  }
  for (const id of developing) {
    if (!recommended.includes(id)) recommended.push(id);
  }
  return { strengths, inferred, developing, rootGaps: state.traces, recommended };
}

export function lessonInvitation(state: DiagnosticState): ConceptId | null {
  if (state.traces[0]) return state.traces[0].rootId;
  const gap = CONCEPT_IDS.find((id) => state.concepts[id].status === "root_gap");
  if (gap) return gap;
  if (state.phase !== "complete") return null;
  return buildSummary(state).recommended[0] ?? null;
}

export function conversationPhase(state: DiagnosticState, liveStatus: string): string {
  if (lessonInvitation(state)) return "Mini-lesson ready";
  if (liveStatus === "connecting") return "Checking in";
  if (state.phase === "welcome") return "Warming up";
  const current = state.currentConceptId;
  const onProblem = Boolean(current && state.concepts[current].status === "in_progress");
  const mapped = CONCEPT_IDS.some((id) => state.concepts[id].status !== "untested");
  if (liveStatus === "connected" && !mapped && !onProblem) return "Checking in";
  if (state.phase === "in_session" || mapped || liveStatus === "connected") return "Learning together";
  return "Warming up";
}
