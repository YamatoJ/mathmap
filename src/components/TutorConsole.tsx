"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ConceptAid } from "@/components/ConceptAid";
import { InlineMexty } from "@/components/InlineMexty";
import { MasteryMap } from "@/components/MasteryMap";
import { TutorPortrait } from "@/components/AdaAvatar";
import { TUTORS, type Tutor, type TutorId } from "@/data/tutors";
import { questionFor } from "@/data/questions";
import { choicesFor, questionMatching, type AnswerChoice, type ChoiceKey } from "@/lib/choices";
import { conceptTitle } from "@/lib/domain/concepts";
import { CONCEPT_IDS, type ConceptId, type DiagnosticState, type Evidence, type Question } from "@/lib/domain/types";
import { currentQuestion } from "@/lib/adaptiveEngine";
import { conversationPhase, lessonInvitation } from "@/lib/summary";

type VoiceMode = "live" | "local";
type StagePart = "ask" | "teach" | "mexty";

type TeachFocus = {
  conceptId: ConceptId;
  hint: string;
  visual: Question["visual"];
};

export function TutorConsole({
  state,
  mood,
  tutor,
  caption,
  voiceMode,
  liveStatus,
  liveError,
  paused,
  mapped,
  pulse,
  mapOpen,
  selected,
  requestedLesson,
  onStartLive,
  onPause,
  onEndLive,
  onSelectTutor,
  onSubmit,
  onHint,
  onBegin,
  onOpenMap,
  onOpenParent,
  onSelect,
  onLoadSample,
  onReset,
  onOpenSettings,
  onTyping,
  mextyUrls,
}: {
  state: DiagnosticState;
  mood: DiagnosticState["avatarMood"];
  tutor: Tutor;
  caption: string;
  voiceMode: VoiceMode;
  liveStatus: string;
  liveError: string | null;
  paused: boolean;
  mapped: number;
  pulse: boolean;
  mapOpen: boolean;
  selected: ConceptId | null;
  requestedLesson: { id: ConceptId; tick: number } | null;
  onStartLive: () => void;
  onPause: () => void;
  onEndLive: () => void;
  onSelectTutor: (id: TutorId) => void;
  onSubmit: (text: string) => void;
  onHint: () => void;
  onBegin: () => void;
  onOpenMap: () => void;
  onOpenParent: () => void;
  onSelect: (id: ConceptId) => void;
  onLoadSample: () => void;
  onReset: () => void;
  onOpenSettings: (focus: "agent" | "mexty") => void;
  onTyping?: () => void;
  mextyUrls: Partial<Record<ConceptId, string>>;
}) {
  const [part, setPart] = useState<StagePart>("ask");
  const [teachFocus, setTeachFocus] = useState<TeachFocus | null>(null);
  const [mextyId, setMextyId] = useState<ConceptId | null>(null);
  const [lit, setLit] = useState<ChoiceKey | null>(null);
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const prevState = useRef(state);
  const seenTick = useRef(0);
  const wantTeach = useRef(false);
  const wantMexty = useRef(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const active = activeQuestion(state, voiceMode);
  const asking = part === "ask" && active != null;
  const choices = active ? choicesFor(active.question) : [];
  const connected = liveStatus === "connected";
  const voiceOn = mood === "speaking" || mood === "listening";
  const invite = lessonInvitation(state);
  const chip = paused ? "Paused" : part === "mexty" ? "Mini-lesson" : part === "teach" ? "Learning together" : conversationPhase(state, liveStatus);
  const guideId = part === "teach" ? teachFocus?.conceptId : active?.conceptId ?? invite;

  useEffect(() => {
    const prev = prevState.current;
    prevState.current = state;
    if (state.phase === "welcome" && prev.phase !== "welcome") {
      setPart("ask");
      setTeachFocus(null);
      return;
    }
    const added = addedEvidence(prev, state);
    if (added.length === 0) return;
    if (added.length > 1) {
      setPart("ask");
      return;
    }
    const item = added[0];
    if (item.evidence.outcome === "correct") {
      setPart("ask");
      return;
    }
    if (item.evidence.outcome === "miss" || item.evidence.outcome === "unsure" || item.evidence.outcome === "live") {
      const status = state.concepts[item.conceptId].status;
      if (item.evidence.outcome === "live" && status !== "developing" && status !== "root_gap") return;
      const question = questionMatching(item.conceptId, item.evidence.prompt);
      setTeachFocus({ conceptId: item.conceptId, hint: question.hint, visual: question.visual });
      setPart("teach");
    }
  }, [state]);

  useEffect(() => {
    const source = activeQuestion(state, voiceMode);
    if (wantTeach.current && source) {
      wantTeach.current = false;
      setTeachFocus({ conceptId: source.conceptId, hint: source.question.hint, visual: source.question.visual });
      setPart("teach");
      return;
    }
    if (!wantMexty.current) return;
    const id = source?.conceptId ?? lessonInvitation(state);
    if (!id) return;
    wantMexty.current = false;
    setMextyId(id);
    setPart("mexty");
  }, [state, voiceMode]);

  useEffect(() => {
    if (!requestedLesson || requestedLesson.tick === seenTick.current) return;
    seenTick.current = requestedLesson.tick;
    setMextyId(requestedLesson.id);
    setPart("mexty");
  }, [requestedLesson]);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const askingRef = useRef(asking);
  const choicesRef = useRef(choices);
  askingRef.current = asking;
  choicesRef.current = choices;
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!askingRef.current || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea")) return;
      const index = "abcd".indexOf(event.key.toLowerCase());
      const choice = choicesRef.current[index];
      if (index < 0 || !choice) return;
      event.preventDefault();
      onSubmit(choice.label);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSubmit]);

  function choose(choice: AnswerChoice) {
    setLit(choice.key);
    onSubmit(choice.label);
  }

  function explain() {
    if (!active && liveStatus !== "connected") {
      wantTeach.current = true;
      onHint();
      return;
    }
    onHint();
    if (active) {
      setTeachFocus({ conceptId: active.conceptId, hint: active.question.hint, visual: active.question.visual });
      setPart("teach");
    } else if (teachFocus) {
      setPart("teach");
    }
  }

  function openMexty(id?: ConceptId | null) {
    const next = id ?? teachFocus?.conceptId ?? active?.conceptId ?? invite;
    if (!next) {
      if (liveStatus !== "connected") {
        wantMexty.current = true;
        onBegin();
      }
      return;
    }
    setMextyId(next);
    setPart("mexty");
  }

  function nextStep() {
    if (part !== "ask") {
      setPart("ask");
      return;
    }
    if (connected) {
      onSubmit("Let's try a problem together.");
      return;
    }
    onBegin();
  }

  async function toggleFullscreen() {
    const root = document.documentElement;
    if (!document.fullscreenEnabled || !root.requestFullscreen) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen();
    } catch {
      // The browser can refuse fullscreen; the page stays as it is.
    }
  }

  function talk() {
    if (liveStatus === "connecting") return;
    if (connected) onPause();
    else onStartLive();
  }

  const talkLabel = liveStatus === "connecting"
    ? `${tutor.name} is joining`
    : paused
      ? `Paused. Tap to resume with ${tutor.name}`
      : connected
        ? `Pause ${tutor.name}`
        : `Talk with ${tutor.name}`;
  const lessonConcept = mextyId ?? invite;

  return (
    <div className="console-shell flex items-stretch justify-center overflow-hidden bg-paper">
      <div className="grid h-full w-full max-w-[1120px] grid-cols-[4.25rem_minmax(0,1fr)_4.25rem] gap-2 sm:grid-cols-[4.75rem_minmax(0,1fr)_4.75rem] sm:gap-3">
        <aside className="flex h-full flex-col items-center py-1" aria-label="Voice and map">
          <Thumb
            label={talkLabel}
            onClick={talk}
            clay={connected}
            pulse={!paused && liveStatus !== "connecting"}
          >
            {liveStatus === "connecting" ? (
              <span className="text-sm">…</span>
            ) : paused ? (
              <span className="px-1 text-center text-[10px] font-bold leading-tight">Paused</span>
            ) : (
              <MicIcon />
            )}
          </Thumb>
          {connected && (
            <button type="button" onClick={onEndLive} className="mt-2 rounded-full px-2 py-1 text-[11px] font-semibold text-[#8A5A4A]">
              End
            </button>
          )}
          <div className="mt-auto flex flex-col items-center gap-2">
            <Thumb label={`Parent map, ${mapped} mapped`} onClick={onOpenMap} pressed={mapOpen}>
              <MapIcon />
              {mapped > 0 && (
                <span className={`absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-honey px-1 text-[10px] font-bold text-[#4A3214] ${pulse ? "map-count-pulse" : ""}`}>
                  {mapped}
                </span>
              )}
            </Thumb>
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Session options"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
                className="grid h-8 w-8 place-items-center rounded-full text-[#6F675F]"
              >
                <DotsIcon />
              </button>
              {menuOpen && (
                <div className="absolute bottom-0 left-full z-40 ml-2 w-56 rounded-3xl bg-white p-2 shadow-card ring-1 ring-[#EFE6DA]">
                  <MenuButton onClick={() => { setMenuOpen(false); void toggleFullscreen(); }}>{fullscreen ? "Exit fullscreen" : "Fullscreen"}</MenuButton>
                  <MenuButton onClick={() => { setMenuOpen(false); onLoadSample(); }}>Load Sample Student</MenuButton>
                  <MenuButton onClick={() => { setMenuOpen(false); onReset(); }}>Reset Session</MenuButton>
                  <MenuButton onClick={() => { setMenuOpen(false); onOpenSettings("agent"); }}>ElevenLabs Agent ID</MenuButton>
                  <MenuButton onClick={() => { setMenuOpen(false); onOpenSettings("mexty"); }}>Mexty Link</MenuButton>
                </div>
              )}
            </div>
          </div>
        </aside>

        <section
          className="relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[1.75rem] p-2 shadow-card ring-1 ring-[#EADFD2] sm:p-3"
          style={{ background: `color-mix(in srgb, ${tutor.accentColor} 8%, #FFFDF8)` } as CSSProperties}
          aria-label="Tutor stage"
        >
          <div className="flex shrink-0 items-end justify-center gap-1.5 pb-1 sm:gap-2.5" role="radiogroup" aria-label="Choose a tutor">
            {TUTORS.map((choice) => {
              const activeTutor = choice.id === tutor.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  role="radio"
                  aria-checked={activeTutor}
                  title={`${choice.name}. ${choice.tagline}`}
                  aria-label={`${choice.name}. ${choice.tagline}`}
                  onClick={() => onSelectTutor(choice.id)}
                  className="flex min-w-0 flex-col items-center gap-0.5"
                >
                  <Image
                    src={choice.avatar}
                    alt=""
                    width={96}
                    height={96}
                    className="tutor-pick rounded-full object-cover"
                    style={activeTutor ? { boxShadow: `0 0 0 3px ${choice.accentColor}` } : { boxShadow: "0 0 0 2px #E7E1D6" }}
                  />
                  <span className="tutor-pick-name text-[#5C5148]">{choice.name}</span>
                </button>
              );
            })}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(5.5rem,32%)_minmax(0,1fr)] gap-2">
            <div className="min-h-0 min-w-0 overflow-hidden">
              <TutorPortrait tutor={tutor} mood={mood} voiceOn={voiceOn} />
            </div>
            <div className="relative z-10 flex min-h-0 min-w-0 flex-col">
              <div className="flex shrink-0 items-center justify-between gap-2">
                <p className="truncate text-xs font-semibold text-terracotta">{chip}</p>
                <button
                  type="button"
                  aria-pressed={captionsOn}
                  aria-label={captionsOn ? "Hide captions" : "Show captions"}
                  onClick={() => setCaptionsOn((on) => !on)}
                  className={`grid h-6 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${captionsOn ? "bg-[#1C1917] text-white" : "bg-white text-[#6F675F]"}`}
                >
                  CC
                </button>
              </div>
              <div
                key={part === "ask" ? (active?.question.id ?? "talk") : `${part}-${lessonConcept ?? "none"}`}
                className="stage-morph mt-1 flex min-h-0 flex-1 flex-col"
              >
                {part === "mexty" && lessonConcept ? (
                  <InlineMexty
                    conceptId={lessonConcept}
                    customUrl={mextyUrls[lessonConcept]}
                    onBack={() => setPart(teachFocus ? "teach" : "ask")}
                    onNext={nextStep}
                  />
                ) : part === "teach" && teachFocus ? (
                  <div className="flex h-full min-h-0 flex-col gap-1.5">
                    {!captionsOn && <p className="line-clamp-2 shrink-0 font-display text-[clamp(0.95rem,2.3vh,1.35rem)] leading-snug text-ink">{caption}</p>}
                    <div className="notebook min-h-0 flex-1 overflow-hidden rounded-2xl py-1.5 pr-3">
                      <p className="text-xs font-semibold text-terracotta">{conceptTitle(teachFocus.conceptId)}</p>
                      <p className="mt-0.5 line-clamp-2 text-[clamp(0.8rem,2vh,1.05rem)] leading-snug text-ink">{teachFocus.hint}</p>
                      <ConceptAid conceptId={teachFocus.conceptId} visual={teachFocus.visual} className="mt-1 h-[clamp(2.6rem,13dvh,6.25rem)]" />
                    </div>
                    <GuideButton onClick={() => openMexty(teachFocus.conceptId)} />
                  </div>
                ) : active ? (
                  <div className="flex h-full min-h-0 flex-col gap-1">
                    {!captionsOn && <p className="line-clamp-2 shrink-0 font-display text-[clamp(0.95rem,2.3vh,1.35rem)] leading-snug text-ink">{caption}</p>}
                    <ConceptAid conceptId={active.conceptId} visual={active.question.visual} className="min-h-0 flex-1 h-[clamp(2.6rem,14dvh,6.5rem)] max-h-[clamp(2.6rem,16dvh,6.5rem)]" />
                    <p className="line-clamp-2 shrink-0 text-[clamp(0.8rem,1.9vh,1rem)] leading-snug text-[#3E362F]">{active.question.prompt}</p>
                    <div className="grid shrink-0 grid-cols-2 gap-1.5">
                      {choices.map((choice) => (
                        <button
                          key={choice.key}
                          type="button"
                          onClick={() => choose(choice)}
                          onMouseEnter={() => setLit(choice.key)}
                          onMouseLeave={() => setLit((current) => (current === choice.key ? null : current))}
                          onFocus={() => setLit(choice.key)}
                          onBlur={() => setLit((current) => (current === choice.key ? null : current))}
                          className={`flex min-w-0 items-center gap-2 rounded-xl px-2 py-1 text-left text-sm ${lit === choice.key ? "bg-clay text-[#FFF8F3]" : "bg-sand text-ink"}`}
                        >
                          <span className="font-display">{choice.key}</span>
                          <span className="truncate">{choice.label}</span>
                        </button>
                      ))}
                    </div>
                    <GuideButton onClick={() => openMexty(active.conceptId)} />
                  </div>
                ) : (
                  <div className="flex h-full flex-col justify-center">
                    {!captionsOn && <p className="font-display text-[clamp(1.05rem,2.8vh,1.65rem)] leading-snug text-ink">{caption}</p>}
                    <p className={`text-sm leading-snug text-[#5C5148] ${captionsOn ? "" : "mt-2"}`}>{tutor.tagline}</p>
                    {invite && (
                      <p className="mt-2 max-w-md text-sm leading-snug text-[#5C5148]">
                        A quick activity on {conceptTitle(invite)} can open right here, next to {tutor.name}.
                      </p>
                    )}
                    {guideId && <div className="mt-2"><GuideButton onClick={() => openMexty(guideId)} /></div>}
                  </div>
                )}
              </div>
              {liveError && <p className="mt-1 shrink-0 text-xs leading-snug text-[#8A5A4A]">{liveError}</p>}
              {captionsOn && (
                <p aria-live="polite" className="caption-strip mt-1 line-clamp-2 shrink-0 rounded-xl bg-[#1C1917] px-2.5 py-1 text-[clamp(0.75rem,1.85vh,0.95rem)] font-semibold leading-snug text-white">
                  {caption}
                </p>
              )}
              {part !== "mexty" && (
                <form
                  className="mt-1 flex shrink-0 items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const text = draft.trim();
                    if (!text) return;
                    onSubmit(text);
                    setDraft("");
                  }}
                >
                  <label className="sr-only" htmlFor="typed-answer">Type an answer</label>
                  <input
                    id="typed-answer"
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      if (connected) onTyping?.();
                    }}
                    placeholder="Or type an answer"
                    autoComplete="off"
                    className="h-8 min-w-0 flex-1 rounded-full bg-sand px-3 text-sm text-ink outline-none"
                  />
                </form>
              )}
            </div>
          </div>

          <div
            className={`absolute inset-0 z-30 flex flex-col overflow-y-auto rounded-[inherit] bg-[#FFFDF8] p-3 transition-transform duration-300 motion-reduce:transition-none ${mapOpen ? "translate-x-0" : "pointer-events-none translate-x-full"}`}
            aria-hidden={!mapOpen}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl text-ink">Live map</h2>
              <div className="flex gap-2">
                <button type="button" onClick={onOpenParent} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-soft">
                  Parent view
                </button>
                <button type="button" onClick={onOpenMap} className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#6F675F]">
                  Close
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <MasteryMap state={state} selected={selected} onSelect={onSelect} compact />
            </div>
          </div>
        </section>

        <aside className="flex h-full flex-col items-center justify-evenly py-1" aria-label={asking ? "Answer choices" : "Lesson actions"}>
          {asking
            ? choices.map((choice) => (
              <Thumb
                key={choice.key}
                label={`Answer ${choice.key}, ${choice.label}`}
                onClick={() => choose(choice)}
                pressed={lit === choice.key}
                onHover={(over) => setLit(over ? choice.key : null)}
              >
                <span className="font-display text-lg leading-none">{choice.key}</span>
                <span className={`pointer-events-none absolute right-[calc(100%+0.45rem)] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink shadow-soft sm:block ${lit === choice.key ? "opacity-100" : "opacity-0"}`}>
                  {choice.label}
                </span>
              </Thumb>
            ))
            : (
              <>
                <Thumb label="Next" onClick={nextStep}><span className="px-1 text-center text-[11px] leading-tight">Next</span></Thumb>
                <Thumb label="Explain" onClick={explain}><span className="px-1 text-center text-[11px] leading-tight">Explain</span></Thumb>
                <Thumb label="Mexty" onClick={() => openMexty()}><span className="px-1 text-center text-[11px] leading-tight">Mexty</span></Thumb>
                <Thumb label="Topics" onClick={onOpenMap}><span className="px-1 text-center text-[11px] leading-tight">Topics</span></Thumb>
              </>
            )}
        </aside>
      </div>
    </div>
  );
}

function GuideButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="shrink-0 self-start rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink shadow-soft">
      Visual Guide (Mexty)
    </button>
  );
}

function activeQuestion(state: DiagnosticState, voiceMode: VoiceMode): { conceptId: ConceptId; question: Question } | null {
  if (voiceMode === "local") {
    const question = currentQuestion(state);
    if (!question || !state.currentConceptId) return null;
    return { conceptId: state.currentConceptId, question };
  }
  if (!state.currentConceptId || state.phase === "complete") return null;
  if (state.concepts[state.currentConceptId].status !== "in_progress") return null;
  return {
    conceptId: state.currentConceptId,
    question: questionFor(state.currentConceptId, state.concepts[state.currentConceptId].asked),
  };
}

function addedEvidence(prev: DiagnosticState, next: DiagnosticState): { conceptId: ConceptId; evidence: Evidence }[] {
  const found: { conceptId: ConceptId; evidence: Evidence }[] = [];
  for (const id of CONCEPT_IDS) {
    const before = prev.concepts[id].evidence.length;
    const after = next.concepts[id].evidence;
    for (let index = before; index < after.length; index += 1) {
      found.push({ conceptId: id, evidence: after[index] });
    }
  }
  return found;
}

function Thumb({
  label,
  onClick,
  children,
  clay = false,
  pulse = false,
  pressed = false,
  onHover,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  clay?: boolean;
  pulse?: boolean;
  pressed?: boolean;
  onHover?: (over: boolean) => void;
}) {
  const filled = clay || pressed;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
      className={`thumb-size relative grid shrink-0 touch-manipulation place-items-center rounded-full font-semibold ${filled ? "bg-clay text-[#FFF8F3]" : "bg-white text-ink shadow-soft"} ${pulse ? "thumb-pulse" : ""}`}
    >
      {children}
    </button>
  );
}

function MenuButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="block w-full rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-ink hover:bg-sand">
      {children}
    </button>
  );
}

function MicIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M6 11a6 6 0 0 0 12 0" />
      <path d="M12 17v4" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="7" cy="8" r="2.2" fill="#6E8B74" />
      <circle cx="16" cy="7" r="2.2" fill="#E0A14A" />
      <circle cx="12" cy="16" r="2.2" fill="#E08B78" />
      <path d="M8.5 9.2l2.2 5.2M14.6 8.6L13 14" stroke="#C4B6A6" strokeWidth="1.4" />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="4" cy="9" r="1.4" fill="currentColor" />
      <circle cx="9" cy="9" r="1.4" fill="currentColor" />
      <circle cx="14" cy="9" r="1.4" fill="currentColor" />
    </svg>
  );
}
