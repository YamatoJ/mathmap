"use client";

import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useEffect, useReducer, useRef, useState } from "react";
import { KidSession } from "@/components/KidSession";
import { MextyModal } from "@/components/MextyModal";
import { ParentPanel } from "@/components/ParentPanel";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { diagnosticReducer } from "@/lib/adaptiveEngine";
import { createDiagnosticState } from "@/lib/domain/initial";
import type { AvatarMood, ConceptId } from "@/lib/domain/types";
import { isAvatarMood } from "@/lib/domain/types";
import { DEFAULT_AGENT_ID } from "@/lib/elevenlabs";
import { loadSettings, saveSettings, type MathMapSettings } from "@/lib/settings";
import { speakText, stopSpeaking } from "@/lib/speak";

type ViewMode = "split" | "kid" | "parent";
type VoiceMode = "live" | "local";

export default function MathMapApp() {
  return (
    <ConversationProvider>
      <MathMapExperience />
    </ConversationProvider>
  );
}

function MathMapExperience() {
  const [state, dispatch] = useReducer(diagnosticReducer, null, () => createDiagnosticState());
  const [view, setView] = useState<ViewMode>("split");
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("live");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<MathMapSettings>(loadSettings);
  const [selected, setSelected] = useState<ConceptId | null>(null);
  const [lesson, setLesson] = useState<ConceptId | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [ttsProvider, setTtsProvider] = useState<"elevenlabs" | "browser">("browser");
  const [ttsSpeaking, setTtsSpeaking] = useState(false);
  const lockUntil = useRef(0);
  const lockId = useRef(0);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const voiceModeRef = useRef(voiceMode);
  voiceModeRef.current = voiceMode;
  const conversationRef = useRef<ReturnType<typeof useConversation> | null>(null);

  function syncLiveMood() {
    if (voiceModeRef.current !== "live") return;
    const current = conversationRef.current;
    if (!current || current.status === "disconnected" || current.status === "error") {
      dispatch({ type: "set-mood", mood: "idle" });
      return;
    }
    const mood: AvatarMood = current.status === "connecting" ? "thinking" : current.isSpeaking ? "speaking" : "listening";
    dispatch({ type: "set-mood", mood });
  }

  function holdExpressive(mood: AvatarMood) {
    dispatch({ type: "set-mood", mood });
    const expressive = mood === "celebrating" || mood === "encouraging" || mood === "thinking";
    if (!expressive) {
      lockUntil.current = 0;
      return;
    }
    const id = lockId.current + 1;
    lockId.current = id;
    lockUntil.current = Date.now() + 4200;
    window.setTimeout(() => {
      if (lockId.current !== id) return;
      lockUntil.current = 0;
      syncLiveMood();
    }, 4200);
  }

  const conversation = useConversation({
    clientTools: {
      record_concept_result: async (parameters) => {
        const conceptId = readField(parameters, "concept_id");
        const status = readField(parameters, "status");
        const studentAnswer = readField(parameters, "student_answer");
        const note = readField(parameters, "note");
        const nextConceptId = readField(parameters, "next_concept_id");
        dispatch({
          type: "live-result",
          payload: { conceptId, status, studentAnswer, note, nextConceptId },
        });
        if (status === "mastered") holdExpressive("celebrating");
        else if (status === "developing" || status === "root_gap") holdExpressive("encouraging");
        return "ok";
      },
      set_avatar_mood: async (parameters) => {
        const mood = readField(parameters, "mood");
        if (isAvatarMood(mood)) holdExpressive(mood);
        return "ok";
      },
    },
    onMessage: (payload) => {
      dispatch({
        type: "live-message",
        eventId: payload.event_id,
        role: payload.role === "user" ? "student" : "ada",
        text: payload.message,
      });
    },
    onError: (message) => {
      setLiveError(message || "The voice session ran into a problem.");
    },
    onConnect: () => {
      setLiveError(null);
      dispatch({ type: "live-connected" });
    },
  });
  conversationRef.current = conversation;

  useEffect(() => {
    if (voiceMode !== "live") return;
    if (Date.now() < lockUntil.current) return;
    syncLiveMood();
    // Mood sync follows the live session snapshot, not the helper identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceMode, conversation.status, conversation.isSpeaking]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const headers: Record<string, string> = {};
    if (settings.apiKey.trim()) headers["x-elevenlabs-key"] = settings.apiKey.trim();
    let cancelled = false;
    void fetch("/api/tts", { headers })
      .then((response) => response.json())
      .then((data: { provider?: string }) => {
        if (!cancelled) setTtsProvider(data.provider === "elevenlabs" ? "elevenlabs" : "browser");
      })
      .catch(() => {
        if (!cancelled) setTtsProvider("browser");
      });
    return () => {
      cancelled = true;
    };
  }, [settings.apiKey]);

  useEffect(() => {
    if (voiceMode !== "local" || state.speechTick === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      void speakText(state.lastTutorMessage, settingsRef.current, {
        onStart: () => setTtsSpeaking(true),
        onEnd: () => setTtsSpeaking(false),
      }).then((provider) => {
        if (!cancelled) setTtsProvider(provider);
      });
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
      setTtsSpeaking(false);
    };
  }, [state.speechTick, state.lastTutorMessage, voiceMode]);

  const displayMood: AvatarMood = voiceMode === "local" && ttsSpeaking ? "speaking" : state.avatarMood;
  const voicePill =
    voiceMode === "live" || ttsProvider === "elevenlabs" ? "Voice: ElevenLabs" : "Voice: Browser Fallback";

  function chooseVoiceMode(mode: VoiceMode) {
    setVoiceMode(mode);
    if (mode === "local") {
      if (conversation.status !== "disconnected") conversation.endSession();
      stopSpeaking();
      dispatch({ type: "start-local" });
    }
  }

  async function startLive() {
    setLiveError(null);
    setVoiceMode("live");
    stopSpeaking();
    const agentId = settings.agentId.trim() || DEFAULT_AGENT_ID;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot open a microphone. Switch to local text practice.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      conversation.startSession({ agentId, connectionType: "webrtc" });
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setLiveError("Microphone permission is blocked. Allow the mic, or use local text practice.");
      } else {
        setLiveError(error instanceof Error ? error.message : "Could not start the ElevenLabs voice session.");
      }
    }
  }

  function submitText(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (voiceMode === "live" && conversation.status === "connected") {
      conversation.sendUserMessage(trimmed);
      return;
    }
    if (voiceMode === "live") setVoiceMode("local");
    dispatch({ type: "utterance", text: trimmed });
  }

  function askHint() {
    if (voiceMode === "live" && conversation.status === "connected") {
      conversation.sendUserMessage("Can I have a hint?");
      return;
    }
    if (voiceMode === "live") setVoiceMode("local");
    dispatch({ type: "hint" });
  }

  function unsure() {
    if (voiceMode === "live" && conversation.status === "connected") {
      conversation.sendUserMessage("I'm not sure.");
      return;
    }
    if (voiceMode === "live") setVoiceMode("local");
    dispatch({ type: "utterance", text: "I'm not sure" });
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="z-20 shrink-0 border-b border-stone-200/80 bg-[#FAF9F5]/90 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="mr-auto">
            <h1 className="font-display text-2xl leading-none text-teal-900">MathMap</h1>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">Grade 5–6 diagnostic</p>
          </div>
          <div className="flex rounded-full bg-white p-1 shadow-sm">
            {(
              [
                ["split", "Split demo"],
                ["kid", "Kid"],
                ["parent", "Parent / tutor"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`rounded-full px-3 py-1.5 text-sm font-bold ${view === id ? "bg-stone-900 text-white" : "text-stone-500"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "load-sample" });
              setView("split");
              setSelected("factors-multiples");
            }}
            className="rounded-full bg-amber-100 px-3 py-2 text-sm font-bold text-amber-950"
          >
            Load Sample Student
          </button>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "view-report" });
              setView("parent");
            }}
            className="rounded-full bg-white px-3 py-2 text-sm font-bold text-stone-700 shadow-sm"
          >
            View Parent Report
          </button>
          <button
            type="button"
            onClick={() => {
              if (conversation.status !== "disconnected") conversation.endSession();
              stopSpeaking();
              dispatch({ type: "reset" });
              setSelected(null);
              setLiveError(null);
            }}
            className="rounded-full px-3 py-2 text-sm font-semibold text-stone-500"
          >
            Start over
          </button>
          <button type="button" onClick={() => setSettingsOpen(true)} className="rounded-full bg-teal-700 px-3 py-2 text-sm font-bold text-white">
            Settings
          </button>
        </div>
      </header>
      <main className={`grid min-h-0 flex-1 overflow-y-auto lg:overflow-hidden ${view === "split" ? "lg:grid-cols-2" : ""}`}>
        {view !== "parent" && (
          <div className="min-h-0 lg:h-full lg:overflow-hidden">
          <KidSession
            state={state}
            mood={displayMood}
            voiceMode={voiceMode}
            voicePill={voicePill}
            liveStatus={conversation.status}
            liveError={liveError}
            onVoiceMode={chooseVoiceMode}
            onStartLive={() => {
              void startLive();
            }}
            onEndLive={() => conversation.endSession()}
            onSubmit={submitText}
            onHint={askHint}
            onUnsure={unsure}
            onTyping={() => {
              if (conversation.status === "connected") conversation.sendUserActivity();
            }}
          />
          </div>
        )}
        {view !== "kid" && (
          <div className="min-h-0 lg:h-full lg:overflow-hidden">
            <ParentPanel state={state} selected={selected} onSelect={setSelected} onLaunch={setLesson} />
          </div>
        )}
      </main>
      {settingsOpen && <SettingsDrawer settings={settings} onChange={setSettings} onClose={() => setSettingsOpen(false)} />}
      {lesson && <MextyModal conceptId={lesson} customUrl={settings.mextyUrls[lesson]} onClose={() => setLesson(null)} />}
    </div>
  );
}

function readField(parameters: Record<string, unknown>, key: string): string | undefined {
  const value = parameters[key];
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return undefined;
}
