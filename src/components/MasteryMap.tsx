import { CONCEPTS, STATUS_FILL, STATUS_INK, STATUS_LABEL, prerequisitesOf } from "@/lib/domain/concepts";
import { CONCEPT_IDS, type ConceptId, type DiagnosticState, type MasteryStatus } from "@/lib/domain/types";

const POS: Record<ConceptId, { x: number; y: number }> = {
  "place-value-decimals": { x: 130, y: 72 },
  "factors-multiples": { x: 400, y: 72 },
  "order-of-operations": { x: 760, y: 72 },
  "decimal-operations": { x: 130, y: 206 },
  "equivalent-fractions": { x: 400, y: 206 },
  "frac-dec-percent": { x: 230, y: 346 },
  "add-sub-fractions": { x: 430, y: 346 },
  "mul-div-fractions": { x: 640, y: 346 },
  "intro-algebra": { x: 860, y: 230 },
  "area-volume": { x: 170, y: 500 },
  "ratios-unit-rates": { x: 560, y: 500 },
  "proportions-percents": { x: 420, y: 640 },
};

const LEGEND: MasteryStatus[] = [
  "untested",
  "in_progress",
  "mastered",
  "inferred_mastered",
  "developing",
  "root_gap",
];

export function MasteryMap({
  state,
  selected,
  onSelect,
}: {
  state: DiagnosticState;
  selected: ConceptId | null;
  onSelect: (id: ConceptId) => void;
}) {
  const edges = CONCEPT_IDS.flatMap((id) =>
    prerequisitesOf(id).map((prereq) => ({ from: prereq, to: id })),
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {LEGEND.map((status) => (
          <span key={status} className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-stone-600 shadow-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_FILL[status] }} />
            {STATUS_LABEL[status]}
          </span>
        ))}
      </div>
      <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-card">
        <svg viewBox="0 0 980 710" className="h-auto w-full">
          {edges.map((edge) => {
            const from = POS[edge.from];
            const to = POS[edge.to];
            const target = state.concepts[edge.to].status;
            const stroke =
              target === "root_gap" ? "#E07A5F" : target === "developing" ? "#D97706" : target === "mastered" || target === "inferred_mastered" ? "#0F766E" : "#D6D3D1";
            const mid = (from.y + to.y) / 2;
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={`M ${from.x} ${from.y + 30} C ${from.x} ${mid}, ${to.x} ${mid}, ${to.x} ${to.y - 30}`}
                fill="none"
                stroke={stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            );
          })}
          {CONCEPT_IDS.map((id) => {
            const point = POS[id];
            const status = state.concepts[id].status;
            const active = selected === id;
            return (
              <g
                key={id}
                className="map-node cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${CONCEPTS[id].title}, ${STATUS_LABEL[status]}`}
                onClick={() => onSelect(id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(id);
                  }
                }}
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="30"
                  fill={STATUS_FILL[status]}
                  stroke={active ? "#1C1917" : status === "in_progress" ? "#312E81" : "#FFFFFF"}
                  strokeWidth={active ? 4 : 3}
                  className={status === "in_progress" ? "map-live" : undefined}
                />
                <text
                  x={point.x}
                  y={point.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={STATUS_INK[status]}
                >
                  {status === "root_gap" ? "gap" : status === "mastered" ? "ok" : status === "inferred_mastered" ? "inf" : status === "developing" ? "…" : status === "in_progress" ? "now" : ""}
                </text>
                <text
                  x={point.x}
                  y={point.y + 50}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill="#1C1917"
                  stroke="#FAF9F5"
                  strokeWidth="5"
                  paintOrder="stroke"
                >
                  {CONCEPTS[id].short}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
