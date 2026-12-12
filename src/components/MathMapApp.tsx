"use client";

import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { useEffect, useReducer, useRef, useState } from "react";
import { ParentPanel } from "@/components/ParentPanel";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { TutorConsole } from "@/components/TutorConsole";
import { isKnownAgent, tutorById, tutorIdForAgent, type TutorId } from "@/data/tutors";
import { diagnosticReducer } from "@/lib/adaptiveEngine";
import { createDiagnosticState } from "@/lib/domain/initial";
import { CONCEPT_IDS, WELCOME_MESSAGE, isAvatarMood, type AvatarMood, type ConceptId } from "@/lib/domain/types";
import { loadSettings, saveSettings, type MathMapSettings } from "@/lib/settings";
import { speakText, stopSpeaking } from "@/lib/speak";

type ViewMode = "room" | "parent";
type SettingsFocus = "agent" | "mexty";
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
  const [view, setView] = useState<ViewMode>("room");
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("live");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocus, setSettingsFocus] = useState<SettingsFocus>("agent");
  const [settings, setSettings] = useState<MathMapSettings>(loadSettings);
  const [selected, setSelected] = useState<ConceptId | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [lessonRequest, setLessonRequest] = useState<{ id: ConceptId; tick: number } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [ttsSpeaking, setTtsSpeaking] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [tutorId, setTutorId] = useState<TutorId>(() => tutorIdForAgent(loadSettings().agentId));
  const [paused, setPaused] = useState(false);
  const [captionHold, setCaptionHold] = useState<string | null>(null);
  const heldAgainst = useRef<string | null>(null);
  const mappedRef = useRef(0);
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
      dispatch({ type: "set-mood", mood: "happy" });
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
    if (voiceMode !== "local" || state.speechTick === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      void speakText(state.lastTutorMessage, settingsRef.current, {
        onStart: () => {
          if (!cancelled) setTtsSpeaking(true);
        },
        onEnd: () => setTtsSpeaking(false),
      });
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
      setTtsSpeaking(false);
    };
  }, [state.speechTick, state.lastTutorMessage, voiceMode]);

  const tutor = tutorById(tutorId);
  const caption = captionHold && heldAgainst.current === state.lastTutorMessage ? captionHold : state.lastTutorMessage;
  const displayMood: AvatarMood = voiceMode === "local" && ttsSpeaking ? "speaking" : state.avatarMood;

  useEffect(() => {
    if (!isKnownAgent(settings.agentId)) return;
    const match = tutorIdForAgent(settings.agentId);
    if (match !== tutorId) setTutorId(match);
  }, [settings.agentId, tutorId]);

  function pinCaption(text: string, against: string) {
    heldAgainst.current = against;
    setCaptionHold(text);
  }
  const mapped = CONCEPT_IDS.filter((id) => state.concepts[id].status !== "untested").length;

  useEffect(() => {
    if (mapped > mappedRef.current) {
      setPulse(true);
      const timer = window.setTimeout(() => setPulse(false), 1400);
      mappedRef.current = mapped;
      return () => window.clearTimeout(timer);
    }
    mappedRef.current = mapped;
  }, [mapped]);

  function beginPractice() {
    setPaused(false);
    setVoiceMode("local");
    if (conversation.status !== "disconnected") conversation.endSession();
    stopSpeaking();
    dispatch({ type: "start-local" });
  }

  function openSettings(focus: SettingsFocus) {
    setSettingsFocus(focus);
    setSettingsOpen(true);
  }

  function loadSample() {
    dispatch({ type: "load-sample" });
    setSelected("factors-multiples");
  }

  function resetSession() {
    if (conversation.status !== "disconnected") conversation.endSession();
    stopSpeaking();
    setPaused(false);
    dispatch({ type: "reset" });
    pinCaption(tutor.greeting, WELCOME_MESSAGE);
    setSelected(null);
    setLiveError(null);
    setMapOpen(false);
  }

  function selectTutor(id: TutorId) {
    if (id === tutorId) return;
    const next = tutorById(id);
    setTutorId(id);
    setSettings((current) => ({ ...current, agentId: next.agentId }));
    pinCaption(next.greeting, state.lastTutorMessage);
    setPaused(false);
    stopSpeaking();
    if (conversation.status !== "disconnected") conversation.endSession();
  }

  function pauseVoice() {
    stopSpeaking();
    if (conversation.status !== "disconnected") conversation.endSession();
    setPaused(true);
  }

  function endVoice() {
    stopSpeaking();
    if (conversation.status !== "disconnected") conversation.endSession();
    setPaused(false);
  }

  function launchLesson(id: ConceptId) {
    setLessonRequest((current) => ({ id, tick: (current?.tick ?? 0) + 1 }));
    setMapOpen(false);
    setView("room");
  }

  async function startLive() {
    const resume = paused;
    setPaused(false);
    setLiveError(null);
    setVoiceMode("live");
    stopSpeaking();
    const custom = settings.agentId.trim();
    const agentId = custom && !isKnownAgent(custom) ? custom : tutor.agentId;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("This browser cannot open a microphone. Switch to local text practice.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      conversation.startSession({ agentId, connectionType: "webrtc" });
    } catch (error) {
      if (resume) setPaused(true);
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

  return (
    <>
      <h1 className="sr-only">2 Sigma</h1>
      {view === "parent" ? (
        <div className="h-dvh overflow-hidden bg-paper">
          <ParentPanel
            state={state}
            selected={selected}
            tutorName={tutor.name}
            onSelect={setSelected}
            onLaunch={launchLesson}
            onBack={() => setView("room")}
            onLoadSample={loadSample}
            onReset={resetSession}
          />
        </div>
      ) : (
        <TutorConsole
          state={state}
          mood={displayMood}
          tutor={tutor}
          caption={caption}
          voiceMode={voiceMode}
          liveStatus={conversation.status}
          liveError={liveError}
          paused={paused}
          mapped={mapped}
          pulse={pulse}
          mapOpen={mapOpen}
          selected={selected}
          requestedLesson={lessonRequest}
          onStartLive={() => {
            void startLive();
          }}
          onPause={pauseVoice}
          onEndLive={endVoice}
          onSelectTutor={selectTutor}
          onSubmit={submitText}
          onHint={askHint}
          onBegin={beginPractice}
          onOpenMap={() => setMapOpen((open) => !open)}
          onOpenParent={() => {
            setMapOpen(false);
            setView("parent");
          }}
          onSelect={setSelected}
          onLoadSample={loadSample}
          onReset={resetSession}
          onOpenSettings={openSettings}
          mextyUrls={settings.mextyUrls}
          onTyping={() => {
            if (conversation.status === "connected") conversation.sendUserActivity();
          }}
        />
      )}
      {settingsOpen && (
        <SettingsDrawer
          settings={settings}
          focus={settingsFocus}
          onChange={setSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}

function readField(parameters: Record<string, unknown>, key: string): string | undefined {
  const value = parameters[key];
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return undefined;
}
