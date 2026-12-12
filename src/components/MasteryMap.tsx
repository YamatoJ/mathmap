import { CONCEPTS, STATUS_FILL, STATUS_LABEL, STATUS_TONE, prerequisitesOf } from "@/lib/domain/concepts";
import { CONCEPT_IDS, type ConceptId, type DiagnosticState, type MasteryStatus } from "@/lib/domain/types";

const LEGEND: MasteryStatus[] = ["untested", "in_progress", "mastered", "developing", "root_gap"];

export function MasteryMap({
  state,
  selected,
  onSelect,
  onGuide,
  compact = false,
}: {
  state: DiagnosticState;
  selected: ConceptId | null;
  onSelect: (id: ConceptId) => void;
  onGuide?: (id: ConceptId) => void;
  compact?: boolean;
}) {
  const layers = [0, 1, 2, 3, 4].map((layer) => CONCEPT_IDS.filter((id) => CONCEPTS[id].layer === layer));

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#6F675F]">
        {LEGEND.map((status) => (
          <li key={status} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: STATUS_FILL[status] }} />
            {STATUS_LABEL[status]}
          </li>
        ))}
      </ul>
      <div className="space-y-2">
        {layers.map((ids, index) => (
          <div key={ids.join("-")}>
            <div className={`grid gap-1.5 ${compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
              {ids.map((id) => {
                const status = state.concepts[id].status;
                const needs = prerequisitesOf(id);
                return (
                  <div
                    key={id}
                    className={`rounded-2xl px-2.5 py-2 text-left shadow-soft ${STATUS_TONE[status]} ${status === "in_progress" ? "map-live-card" : ""} ${selected === id ? "ring-2 ring-terracotta" : ""}`}
                  >
                    <button type="button" onClick={() => onSelect(id)} aria-pressed={selected === id} className="w-full text-left">
                      <span className="block font-display text-sm leading-tight">{CONCEPTS[id].short}</span>
                      <span className="mt-0.5 block text-[11px]">{STATUS_LABEL[status]}</span>
                      {!compact && needs.length > 0 && (
                        <span className="mt-1 block text-[10px] leading-snug opacity-80">
                          after {needs.map((need) => CONCEPTS[need].short).join(", ")}
                        </span>
                      )}
                    </button>
                    {onGuide && (
                      <button type="button" onClick={() => onGuide(id)} className="mt-1 text-[10px] font-semibold text-terracotta">
                        Visual Guide (Mexty)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {index < layers.length - 1 && (
              <div className="flex justify-center py-1" aria-hidden="true">
                <span className="h-3 w-px bg-[#E4D5C4]" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
