"use client";

import { useState } from "react";
import { CONCEPT_IDS } from "@/lib/domain/types";
import { conceptTitle } from "@/lib/domain/concepts";
import { DEFAULT_AGENT_ID, DEFAULT_MODEL_ID, DEFAULT_VOICE_ID, DEFAULT_VOICE_NAME } from "@/lib/elevenlabs";
import type { MathMapSettings } from "@/lib/settings";

export function SettingsDrawer({
  settings,
  onChange,
  onClose,
}: {
  settings: MathMapSettings;
  onChange: (settings: MathMapSettings) => void;
  onClose: () => void;
}) {
  const [showKey, setShowKey] = useState(false);
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-stone-900/30" role="presentation" onClick={onClose}>
      <aside
        role="dialog"
        aria-labelledby="settings-title"
        className="h-full w-full max-w-md overflow-y-auto bg-[#FAF9F5] p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-teal-700">Demo setup</p>
            <h2 id="settings-title" className="font-display text-3xl">Settings</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold shadow-sm">
            Done
          </button>
        </div>
        <p className="mt-2 text-sm text-stone-500">
          Live voice uses the public agent and does not need a key. The key is only for local-practice speech with {DEFAULT_VOICE_NAME}.
        </p>

        <label className="mt-5 block text-sm font-bold text-stone-700">
          ElevenLabs API key
          <input
            type={showKey ? "text" : "password"}
            value={settings.apiKey}
            autoComplete="off"
            onChange={(event) => onChange({ ...settings, apiKey: event.target.value })}
            placeholder="Or set ELEVENLABS_API_KEY on the server"
            className="mt-1 w-full rounded-2xl border border-stone-200 px-3 py-2 font-normal"
          />
        </label>
        <button type="button" className="mt-2 text-xs font-semibold text-teal-800" onClick={() => setShowKey((value) => !value)}>
          {showKey ? "Hide key" : "Show key"}
        </button>

        <label className="mt-4 block text-sm font-bold text-stone-700">
          Voice ID ({DEFAULT_VOICE_NAME})
          <input
            value={settings.voiceId}
            onChange={(event) => onChange({ ...settings, voiceId: event.target.value })}
            className="mt-1 w-full rounded-2xl border border-stone-200 px-3 py-2 font-mono text-sm font-normal"
          />
        </label>
        <p className="mt-1 text-xs text-stone-400">Default {DEFAULT_VOICE_ID}</p>

        <label className="mt-4 block text-sm font-bold text-stone-700">
          TTS model
          <input
            value={settings.modelId}
            onChange={(event) => onChange({ ...settings, modelId: event.target.value })}
            className="mt-1 w-full rounded-2xl border border-stone-200 px-3 py-2 font-mono text-sm font-normal"
          />
        </label>
        <p className="mt-1 text-xs text-stone-400">Default {DEFAULT_MODEL_ID}</p>

        <label className="mt-4 block text-sm font-bold text-stone-700">
          Conversational agent ID
          <input
            value={settings.agentId}
            onChange={(event) => onChange({ ...settings, agentId: event.target.value })}
            className="mt-1 w-full rounded-2xl border border-stone-200 px-3 py-2 font-mono text-sm font-normal"
          />
        </label>
        <p className="mt-1 text-xs text-stone-400">Public agent, prefilled as {DEFAULT_AGENT_ID}</p>

        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-bold text-stone-700">Open in Mexty</summary>
          <p className="mt-2 text-xs font-normal text-stone-500">
            Optional. Paste a live Mexty workspace or block URL. The lesson stays in MathMap, and the modal adds an Open in Mexty link for the pitch.
          </p>
          <div className="mt-3 space-y-3">
            {CONCEPT_IDS.map((id) => (
              <label key={id} className="block text-xs font-semibold text-stone-500">
                {conceptTitle(id)}
                <input
                  value={settings.mextyUrls[id] ?? ""}
                  onChange={(event) =>
                    onChange({
                      ...settings,
                      mextyUrls: { ...settings.mextyUrls, [id]: event.target.value },
                    })
                  }
                  placeholder="https://mexty.com/…"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 font-normal text-stone-800"
                />
              </label>
            ))}
          </div>
        </details>
      </aside>
    </div>
  );
}
