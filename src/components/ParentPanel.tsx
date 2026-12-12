import { MasteryMap } from "@/components/MasteryMap";
import { CONCEPTS, STATUS_LABEL, STATUS_TONE, conceptTitle } from "@/lib/domain/concepts";
import type { ConceptId, DiagnosticState } from "@/lib/domain/types";
import { buildSummary, lessonInvitation } from "@/lib/summary";

export function ParentPanel({
  state,
  selected,
  tutorName,
  onSelect,
  onLaunch,
  onBack,
  onLoadSample,
  onReset,
}: {
  state: DiagnosticState;
  selected: ConceptId | null;
  tutorName: string;
  onSelect: (id: ConceptId) => void;
  onLaunch: (id: ConceptId) => void;
  onBack: () => void;
  onLoadSample: () => void;
  onReset: () => void;
}) {
  const summary = buildSummary(state);
  const note = noteCopy(state);
  const launch = lessonInvitation(state);
  const concept = selected ? state.concepts[selected] : null;

  return (
    <section className="h-full overflow-y-auto bg-paper px-4 py-4 sm:px-8 sm:py-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button type="button" onClick={onBack} className="text-sm font-semibold text-terracotta">
              Back with {tutorName}
            </button>
            <h2 className="font-display text-3xl text-ink">Parent map</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onLoadSample} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-soft">
              Load Sample Student
            </button>
            <button type="button" onClick={onReset} className="rounded-full px-4 py-2 text-sm font-semibold text-[#6F675F]">
              Reset Session
            </button>
          </div>
        </header>

        <article className="rounded-3xl bg-white px-5 py-4 shadow-card">
          <p className="text-sm font-semibold text-terracotta">Tutor note</p>
          <p className="mt-2 text-base leading-relaxed text-ink">{note.knows}</p>
          <p className="mt-2 text-base leading-relaxed text-[#4A433C]">{note.next}</p>
          {launch && (
            <button type="button" onClick={() => onLaunch(launch)} className="mt-4 rounded-full bg-clay px-4 py-2.5 text-sm font-semibold text-[#FFF8F3]">
              Visual Guide (Mexty)
            </button>
          )}
        </article>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
          <div className="rounded-3xl bg-white/80 p-4 shadow-soft">
            <MasteryMap state={state} selected={selected} onSelect={onSelect} onGuide={onLaunch} />
          </div>
          <aside className="rounded-3xl bg-white p-4 shadow-card lg:sticky lg:top-4">
            {selected && concept ? (
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-display text-2xl leading-tight text-ink">{conceptTitle(selected)}</h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_TONE[concept.status]}`}>
                    {STATUS_LABEL[concept.status]}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5148]">{CONCEPTS[selected].summary}</p>
                <p className="mt-2 text-sm text-[#5C5148]">
                  {CONCEPTS[selected].prerequisites.length === 0
                    ? "This is one of the starting ideas."
                    : `It builds on ${joinList(CONCEPTS[selected].prerequisites.map((id) => conceptTitle(id)))}.`}
                </p>
                <div className="mt-3 space-y-2">
                  {concept.evidence.length === 0 && <p className="text-sm text-[#6F675F]">Ada has not recorded this one yet.</p>}
                  {concept.evidence.map((item, index) => (
                    <div key={`${item.studentAnswer}-${index}`} className="rounded-2xl bg-sand px-3 py-2 text-sm">
                      {item.prompt !== "Live conversation" && <p className="text-[#6F675F]">{item.prompt}</p>}
                      <p className="font-semibold text-ink">&ldquo;{item.studentAnswer}&rdquo;</p>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => onLaunch(selected)} className="mt-4 rounded-full bg-clay px-4 py-2.5 text-sm font-semibold text-[#FFF8F3]">
                  Visual Guide (Mexty)
                </button>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#6F675F]">
                Tap any idea to see how it went.
                {summary.strengths.length > 0 ? ` ${summary.strengths.length} already feel solid.` : ""}
              </p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

function noteCopy(state: DiagnosticState): { knows: string; next: string } {
  const summary = buildSummary(state);
  const solid = summary.strengths.map((id) => conceptTitle(id));
  const inferred = summary.inferred.map((id) => conceptTitle(id));
  const parts: string[] = [];
  if (solid.length) parts.push(`Solid so far: ${joinList(solid)}.`);
  if (inferred.length) parts.push(`Already in place from earlier work: ${joinList(inferred)}.`);
  const knows = parts.length
    ? parts.join(" ")
    : "Ada is still getting acquainted. Nothing is marked solid yet, and that is completely fine.";

  const trace = state.traces[0];
  let next: string;
  if (trace) {
    const root = conceptTitle(trace.rootId);
    const top = conceptTitle(trace.chain[0]);
    next = trace.chain.length === 1
      ? `${root} is the idea to practice first. A short activity there makes the next steps kinder.`
      : `${top} got wobbly because ${root} is still missing underneath. Practice ${root} first, then come back up.`;
  } else if (summary.developing.length > 0) {
    next = `${joinList(summary.developing.map((id) => conceptTitle(id)))} is still growing.`;
  } else if (state.phase === "complete") {
    next = "Nothing is asking for a repair. The steady ideas above are the ground to build on.";
  } else {
    next = "When a gap shows up, it will land here in plain language, with one activity to try.";
  }
  return { knows, next };
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}
