import { conceptLayer, conceptTitle, dependsOn } from "./concepts";
import { CONCEPT_IDS, type ConceptId, type ConceptRuntime, type RootCauseTrace } from "./types";

export function deriveTraces(concepts: Record<ConceptId, ConceptRuntime>): RootCauseTrace[] {
  const roots = CONCEPT_IDS.filter((id) => concepts[id].status === "root_gap");
  return roots.map((root) => {
    const affected = CONCEPT_IDS.filter((id) => {
      if (id === root) return false;
      const status = concepts[id].status;
      if (status !== "developing" && status !== "in_progress") return false;
      return dependsOn(id, root);
    }).sort((a, b) => conceptLayer(b) - conceptLayer(a) || CONCEPT_IDS.indexOf(a) - CONCEPT_IDS.indexOf(b));
    const chain = [...affected, root];
    return { rootId: root, chain, explanation: explainChain(chain) };
  });
}

export function explainChain(chain: ConceptId[]): string {
  const labels = chain.map((id) => conceptTitle(id));
  if (labels.length === 1) {
    return `${labels[0]} is a root gap. Nothing earlier is still untested, so this is the idea to practice first.`;
  }
  const root = labels[labels.length - 1];
  return `${labels[0]} is unsteady because of a gap further down the map. The path is ${labels.join(" → ")}. Practice ${root} first, then climb back up.`;
}
