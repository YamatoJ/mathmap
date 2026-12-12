export type VoiceSettings = {
  apiKey: string;
  voiceId: string;
  modelId: string;
};

type SpeakHandlers = {
  onStart: () => void;
  onEnd: () => void;
};

let token = 0;
let activeAudio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  token += 1;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export async function speakText(
  text: string,
  settings: VoiceSettings,
  handlers: SpeakHandlers,
): Promise<"elevenlabs" | "browser"> {
  stopSpeaking();
  const mine = token;
  const trimmed = text.trim();
  if (!trimmed) {
    handlers.onEnd();
    return "browser";
  }

  let safety = 0;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (settings.apiKey.trim()) headers["x-elevenlabs-key"] = settings.apiKey.trim();
    const response = await fetch("/api/tts", {
      method: "POST",
      headers,
      body: JSON.stringify({
        text: trimmed.slice(0, 1200),
        voiceId: settings.voiceId,
        modelId: settings.modelId,
      }),
    });
    if (token !== mine) return "browser";
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok || contentType.includes("json") || contentType.includes("text/")) {
      return speakWithBrowser(trimmed, mine, handlers);
    }
    const blob = await response.blob();
    if (token !== mine) return "elevenlabs";
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    activeAudio = audio;
    handlers.onStart();
    safety = window.setTimeout(() => {
      if (token === mine) handlers.onEnd();
    }, speechBudget(trimmed));
    await new Promise<void>((resolve, reject) => {
      audio.onended = () => resolve();
      audio.onerror = () => reject(new Error("playback failed"));
      void audio.play().catch(reject);
    });
    window.clearTimeout(safety);
    URL.revokeObjectURL(url);
    if (activeAudio === audio) activeAudio = null;
    if (token === mine) handlers.onEnd();
    return "elevenlabs";
  } catch {
    window.clearTimeout(safety);
    if (token !== mine) return "browser";
    return speakWithBrowser(trimmed, mine, handlers);
  }
}

function speechBudget(text: string): number {
  return Math.min(14000, 1600 + text.length * 55);
}

function speakWithBrowser(text: string, mine: number, handlers: SpeakHandlers): "browser" {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    if (token === mine) handlers.onEnd();
    return "browser";
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.pitch = 1.04;
  const voices = window.speechSynthesis.getVoices();
  const friendly =
    voices.find((voice) => /en/i.test(voice.lang) && /female|samantha|google uk english female|aria|jenny/i.test(voice.name)) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
  if (friendly) utterance.voice = friendly;
  const safety = window.setTimeout(() => {
    if (token === mine) handlers.onEnd();
  }, speechBudget(text));
  utterance.onstart = () => {
    if (token === mine) handlers.onStart();
  };
  utterance.onend = () => {
    window.clearTimeout(safety);
    if (token === mine) handlers.onEnd();
  };
  utterance.onerror = () => {
    window.clearTimeout(safety);
    if (token === mine) handlers.onEnd();
  };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return "browser";
}
