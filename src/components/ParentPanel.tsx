import { MasteryMap } from "@/components/MasteryMap";
import { MEXTY_LESSONS } from "@/data/mextyLessons";
import { conceptTitle, CONCEPTS, STATUS_LABEL } from "@/lib/domain/concepts";
import type { ConceptId, DiagnosticState } from "@/lib/domain/types";
import { buildSummary } from "@/lib/summary";

const STATUS_CHIP: Record<string, string> = {
  mastered: "bg-emerald-100 text-emerald-800",
  inferred_mastered: "bg-teal-100 text-teal-900",
  developing: "bg-amber-100 text-amber-900",
  root_gap: "bg-orange-100 text-orange-900",
  in_progress: "bg-indigo-100 text-indigo-900",
  untested: "bg-stone-100 text-stone-600",
};

export function ParentPanel({
  state,
  selected,
  onSelect,
  onLaunch,
}: {
  state: DiagnosticState;
  selected: ConceptId | null;
  onSelect: (id: ConceptId) => void;
  onLaunch: (id: ConceptId) => void;
}) {
  const summary = buildSummary(state);
  const concept = selected ? state.concepts[selected] : null;
  const trace = selected ? state.traces.find((item) => item.chain.includes(selected)) : undefined;

  return (
    <section className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto bg-[#FAF9F5] p-4 sm:p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">Parent / tutor</p>
        <h2 className="font-display text-3xl text-stone-900">Concept mastery map</h2>
        <p className="mt-1 max-w-xl text-sm text-stone-500">
          Nodes light up as Ada hears the student. Coral is a root gap. Amber is still developing. Emerald was shown directly.
          {state.questionsAsked > 0 ? ` ${state.questionsAsked} idea${state.questionsAsked === 1 ? "" : "s"} explored.` : ""}
        </p>
      </div>
      <MasteryMap state={state} selected={selected} onSelect={onSelect} />

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard title="Strengths" ids={summary.strengths} empty="Still listening for a strength." />
        <SummaryCard title="Inferred along the way" ids={summary.inferred} empty="Nothing inferred yet." />
        <SummaryCard title="Practice first" ids={summary.recommended} empty="No gap isolated yet." />
      </div>

      {state.phase === "complete" && (
        <div className="rounded-3xl bg-white p-4 shadow-card">
          <h3 className="font-display text-2xl">Diagnostic summary</h3>
          {summary.rootGaps.length === 0 ? (
            <p className="mt-2 text-stone-600">No root gap is marked. The strengths above are the steady ground.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {summary.rootGaps.map((gap) => (
                <li key={gap.rootId} className="rounded-2xl bg-[#F4F1EA] px-4 py-3">
                  <p className="font-semibold text-stone-900">{gap.chain.map((id) => conceptTitle(id)).join(" → ")}</p>
                  <p className="mt-1 text-sm text-stone-600">{gap.explanation}</p>
                </li>
              ))}
            </ul>
          )}
          {summary.recommended.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {summary.recommended.map((id) => (
                <button key={id} type="button" onClick={() => onLaunch(id)} className="rounded-full bg-teal-700 px-3 py-2 text-sm font-bold text-white">
                  Launch {CONCEPTS[id].short}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {selected && concept && (
        <div className="rounded-3xl bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl">{conceptTitle(selected)}</h3>
              <p className="text-sm text-stone-500">{CONCEPTS[selected].summary}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_CHIP[concept.status]}`}>
              {STATUS_LABEL[concept.status]}
            </span>
          </div>
          <p className="mt-3 text-sm text-stone-600">
            Needs: {CONCEPTS[selected].prerequisites.length === 0 ? "no earlier idea on this map" : CONCEPTS[selected].prerequisites.map((id) => conceptTitle(id)).join(", ")}
          </p>
          {trace && <p className="mt-2 rounded-2xl bg-orange-50 px-3 py-2 text-sm text-orange-950">{trace.explanation}</p>}
          <div className="mt-3 space-y-2">
            {concept.evidence.length === 0 && concept.notes.length === 0 && (
              <p className="text-sm text-stone-500">No answer recorded for this idea yet.</p>
            )}
            {concept.evidence.map((item, index) => (
              <div key={`${item.studentAnswer}-${index}`} className="rounded-2xl bg-[#F4F1EA] px-3 py-2 text-sm">
                <p className="text-stone-500">{item.prompt}</p>
                <p className="font-semibold text-stone-900">“{item.studentAnswer}”</p>
                {item.note && <p className="text-stone-600">{item.note}</p>}
              </div>
            ))}
            {concept.notes.filter((note) => !concept.evidence.some((item) => item.note === note)).map((note) => (
              <p key={note} className="text-sm text-stone-600">{note}</p>
            ))}
          </div>
          <button type="button" onClick={() => onLaunch(selected)} className="mt-4 rounded-2xl bg-indigo-700 px-4 py-3 font-bold text-white">
            Launch Mexty Lesson
          </button>
          <p className="mt-2 text-xs text-stone-400">{MEXTY_LESSONS[selected].localPath}</p>
        </div>
      )}

      <div className="rounded-3xl bg-white p-4 shadow-card">
        <h3 className="font-display text-xl">Live transcript</h3>
        <ol className="mt-3 space-y-2">
          {state.transcript.slice(-8).map((entry) => (
            <li key={entry.id} className="text-sm">
              <span className="font-bold text-teal-800">
                {entry.role === "ada" ? "Ada" : entry.role === "student" ? "Student" : "Note"}
              </span>
              <span className="text-stone-700"> · {entry.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SummaryCard({ title, ids, empty }: { title: string; ids: ConceptId[]; empty: string }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-card">
      <h3 className="text-sm font-bold uppercase tracking-wide text-stone-400">{title}</h3>
      {ids.length === 0 ? (
        <p className="mt-2 text-sm text-stone-500">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-1 text-sm font-semibold text-stone-800">
          {ids.map((id) => (
            <li key={id}>{conceptTitle(id)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
