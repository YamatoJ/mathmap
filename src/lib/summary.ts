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
