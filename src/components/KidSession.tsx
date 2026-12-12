"use client";

import { useEffect, useRef, useState } from "react";
import { AdaAvatar } from "@/components/AdaAvatar";
import { MathVisual } from "@/components/MathVisual";
import { questionFor } from "@/data/questions";
import { conceptTitle } from "@/lib/domain/concepts";
import type { AvatarMood, DiagnosticState } from "@/lib/domain/types";
import { currentQuestion } from "@/lib/adaptiveEngine";

type VoiceMode = "live" | "local";

export function KidSession({
  state,
  mood,
  voiceMode,
  voicePill,
  liveStatus,
  liveError,
  onVoiceMode,
  onStartLive,
  onEndLive,
  onSubmit,
  onHint,
  onUnsure,
  onTyping,
}: {
  state: DiagnosticState;
  mood: AvatarMood;
  voiceMode: VoiceMode;
  voicePill: string;
  liveStatus: string;
  liveError: string | null;
  onVoiceMode: (mode: VoiceMode) => void;
  onStartLive: () => void;
  onEndLive: () => void;
  onSubmit: (text: string) => void;
  onHint: () => void;
  onUnsure: () => void;
  onTyping?: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [preview, setPreview] = useState("");
  const [holding, setHolding] = useState(false);
  const [autoListen, setAutoListen] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const onSubmitRef = useRef(onSubmit);
  onSubmitRef.current = onSubmit;
  const question = voiceMode === "local" ? currentQuestion(state) : null;
  const liveConcept = state.currentConceptId;
  const liveVisual = liveConcept ? questionFor(liveConcept, 0).visual : null;
  const connected = liveStatus === "connected";

  useEffect(() => {
    if (voiceMode !== "local" || !autoListen) return;
    const heard = startRecognition({
      continuous: true,
      onPreview: setPreview,
      onFinal: (text) => onSubmitRef.current(text),
      onError: (message) => setMicNote(message),
    });
    recognitionRef.current = heard;
    return () => {
      heard?.stop();
      recognitionRef.current = null;
    };
  }, [autoListen, voiceMode]);

  function holdStart() {
    if (autoListen) return;
    setMicNote(null);
    const heard = startRecognition({
      continuous: false,
      onPreview: setPreview,
      onFinal: (text) => {
        setPreview("");
        onSubmit(text);
      },
      onError: (message) => setMicNote(message),
    });
    if (!heard) {
      setMicNote("This browser has no speech recognition. Type the answer instead.");
      return;
    }
    recognitionRef.current = heard;
    setHolding(true);
  }

  function holdEnd() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setHolding(false);
  }

  return (
    <section className="h-full min-h-0 overflow-y-auto bg-gradient-to-b from-white/70 to-teal-50/40">
      <div className="flex flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700">Kid session</p>
          <h2 className="font-display text-3xl text-stone-900">Learn with Ada</h2>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-600 shadow-sm">{voicePill}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onVoiceMode("live")}
          className={`rounded-full px-4 py-2 text-sm font-bold ${voiceMode === "live" ? "bg-teal-700 text-white" : "bg-white text-stone-600 shadow-sm"}`}
        >
          Live voice
        </button>
        <button
          type="button"
          onClick={() => onVoiceMode("local")}
          className={`rounded-full px-4 py-2 text-sm font-bold ${voiceMode === "local" ? "bg-indigo-700 text-white" : "bg-white text-stone-600 shadow-sm"}`}
        >
          Local / text practice
        </button>
      </div>

      <div className="grid items-center gap-4 rounded-[28px] bg-white p-4 shadow-card sm:grid-cols-[180px_1fr]">
        <AdaAvatar mood={mood} />
        <div>
          <p className="rounded-2xl bg-[#F4F1EA] px-4 py-3 text-lg leading-snug text-stone-800">{state.lastTutorMessage}</p>
          {voiceMode === "live" && !connected && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onStartLive}
                disabled={liveStatus === "connecting"}
                className="w-full rounded-2xl bg-teal-700 px-4 py-4 text-left text-lg font-bold text-white shadow-card disabled:opacity-70"
              >
                {liveStatus === "connecting" ? "Connecting to Ada…" : "Start Live Voice with Ada (ElevenLabs)"}
              </button>
              <p className="mt-2 text-sm text-stone-500">
                Real two-way voice. The mastery map lights up as you talk. No API key needed for the public agent.
              </p>
            </div>
          )}
          {voiceMode === "live" && connected && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-teal-50 px-4 py-3">
              <p className="font-semibold text-teal-900">Ada is live{state.currentConceptId ? ` · ${conceptTitle(state.currentConceptId)}` : ""}</p>
              <button type="button" onClick={onEndLive} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-stone-700">
                End voice
              </button>
            </div>
          )}
          {liveError && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{liveError}</p>}
        </div>
      </div>

      {question && (
        <div className="rounded-[28px] bg-white p-4 shadow-card">
          <p className="text-sm font-semibold text-teal-800">{conceptTitle(state.currentConceptId!)}</p>
          <p className="mt-1 font-display text-2xl leading-snug text-stone-900">{question.prompt}</p>
          <div className="mt-3">
            <MathVisual visual={question.visual} />
          </div>
          {state.hintVisible && (
            <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-amber-900">{question.hint}</p>
          )}
          <p className="mt-3 text-sm text-stone-500">A guess is welcome. There is no score on this side.</p>
        </div>
      )}

      {voiceMode === "live" && liveVisual && (
        <div className="rounded-[28px] bg-white p-4 shadow-card">
          <p className="text-sm font-semibold text-teal-800">{liveConcept ? conceptTitle(liveConcept) : "Warm-up"}</p>
          <MathVisual visual={liveVisual} />
        </div>
      )}
      </div>

      <form
        className="sticky bottom-0 z-10 border-t border-stone-200/80 bg-white/95 p-4 shadow-[0_-12px_30px_-24px_rgba(28,25,23,0.45)] backdrop-blur sm:px-6"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(draft);
          setDraft("");
          setPreview("");
        }}
      >
        <label htmlFor="answer" className="text-sm font-semibold text-stone-600">
          Type if the room is noisy
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="answer"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (connected) onTyping?.();
            }}
            placeholder="three fourths, 0.75, x equals 6…"
            className="min-w-0 flex-1 rounded-2xl border border-stone-200 px-4 py-3 text-lg outline-none ring-teal-600 focus:ring-2"
          />
          <button type="submit" className="rounded-2xl bg-stone-900 px-4 py-3 font-bold text-white">
            Send
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onHint} className="rounded-full bg-amber-100 px-4 py-2 font-bold text-amber-900">
            Hint
          </button>
          <button type="button" onClick={onUnsure} className="rounded-full bg-stone-100 px-4 py-2 font-bold text-stone-700">
            I&apos;m not sure
          </button>
          {voiceMode === "local" && (
            <>
              <button
                type="button"
                onPointerDown={holdStart}
                onPointerUp={holdEnd}
                onPointerCancel={holdEnd}
                onPointerLeave={holdEnd}
                className={`rounded-full px-4 py-2 font-bold text-white ${holding ? "bg-rose-500" : "bg-teal-700"}`}
              >
                {holding ? "Listening…" : "Hold to talk"}
              </button>
              <label className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-stone-600">
                <input type="checkbox" checked={autoListen} onChange={(event) => setAutoListen(event.target.checked)} />
                Auto-listen
              </label>
            </>
          )}
        </div>
        {preview && <p className="mt-3 text-sm text-stone-500">Hearing: {preview}</p>}
        {micNote && <p className="mt-2 text-sm text-amber-800">{micNote}</p>}
      </form>
    </section>
  );
}

function startRecognition(options: {
  continuous: boolean;
  onPreview: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
}): { stop: () => void } | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;
  const recognition = new Ctor();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = options.continuous;
  recognition.onresult = (event) => {
    let interim = "";
    let finalText = "";
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const piece = event.results[index][0]?.transcript ?? "";
      if (event.results[index].isFinal) finalText += piece;
      else interim += piece;
    }
    options.onPreview((finalText || interim).trim());
    if (finalText.trim()) options.onFinal(finalText.trim());
  };
  recognition.onerror = (event) => {
    if (event.error === "not-allowed") options.onError("Microphone permission is blocked. You can still type.");
    else if (event.error !== "aborted" && event.error !== "no-speech") options.onError("I lost the microphone for a moment. Try again, or type.");
  };
  let stopped = false;
  recognition.onend = () => {
    options.onPreview("");
    if (!stopped && options.continuous) {
      window.setTimeout(() => {
        if (stopped) return;
        try {
          recognition.start();
        } catch {
          // The browser can still be winding down the previous session.
        }
      }, 250);
    }
  };
  try {
    recognition.start();
  } catch {
    options.onError("The microphone is already in use.");
    return null;
  }
  return {
    stop() {
      stopped = true;
      try {
        recognition.stop();
      } catch {
        // Already stopped.
      }
    },
  };
}
