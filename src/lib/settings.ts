import { DEFAULT_AGENT_ID, DEFAULT_MODEL_ID, DEFAULT_VOICE_ID, SETTINGS_KEY } from "@/lib/elevenlabs";
import type { ConceptId } from "@/lib/domain/types";

export type MathMapSettings = {
  apiKey: string;
  voiceId: string;
  modelId: string;
  agentId: string;
  mextyUrls: Partial<Record<ConceptId, string>>;
};

export const defaultSettings: MathMapSettings = {
  apiKey: "",
  voiceId: DEFAULT_VOICE_ID,
  modelId: DEFAULT_MODEL_ID,
  agentId: DEFAULT_AGENT_ID,
  mextyUrls: {},
};

export function loadSettings(): MathMapSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<MathMapSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      voiceId: typeof parsed.voiceId === "string" && parsed.voiceId.trim() ? parsed.voiceId : DEFAULT_VOICE_ID,
      modelId: typeof parsed.modelId === "string" && parsed.modelId.trim() ? parsed.modelId : DEFAULT_MODEL_ID,
      agentId: typeof parsed.agentId === "string" && parsed.agentId.trim() ? parsed.agentId : DEFAULT_AGENT_ID,
      mextyUrls: parsed.mextyUrls && typeof parsed.mextyUrls === "object" ? parsed.mextyUrls : {},
    };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: MathMapSettings) {
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
