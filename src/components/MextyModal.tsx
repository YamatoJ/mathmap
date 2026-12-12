"use client";

import { useEffect, useState } from "react";
import { MEXTY_LESSONS } from "@/data/mextyLessons";
import { conceptTitle } from "@/lib/domain/concepts";
import type { ConceptId } from "@/lib/domain/types";
import { MicroLesson } from "@/components/MicroLesson";

export function MextyModal({
  conceptId,
  customUrl,
  onClose,
}: {
  conceptId: ConceptId;
  customUrl?: string;
  onClose: () => void;
}) {
  const lesson = MEXTY_LESSONS[conceptId];
  const liveUrl = customUrl?.trim() ?? "";
  const [frame, setFrame] = useState<string | null>(null);
  const [builtin, setBuiltin] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setFrame(null);
    setBuiltin(false);
    void fetch(`/api/mexty/${conceptId}`)
      .then((response) => response.json())
      .then((data: { available?: boolean; path?: string | null }) => {
        if (cancelled) return;
        if (data.available && data.path) setFrame(data.path);
        else setBuiltin(true);
      })
      .catch(() => {
        if (!cancelled) setBuiltin(true);
      });
    return () => {
      cancelled = true;
    };
  }, [conceptId]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-3 sm:items-center" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mexty-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-[#FAF9F5] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 border-b border-stone-200 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-teal-700">Mexty lesson</p>
            <h2 id="mexty-title" className="font-display text-2xl text-stone-900">{conceptTitle(conceptId)}</h2>
            <p className="text-sm text-stone-500">{lesson.summary}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-teal-700 px-3 py-1.5 text-sm font-bold text-white"
              >
                Open in Mexty
              </a>
            )}
            <button type="button" onClick={onClose} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-stone-600 shadow-sm">
              Close
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-auto p-5">
          {frame && !builtin ? (
            <div className="space-y-3">
              <iframe title={`${conceptTitle(conceptId)} lesson`} src={frame} className="h-[60vh] w-full rounded-2xl border border-stone-200 bg-white" sandbox="allow-scripts allow-forms" />
              <button type="button" className="text-sm font-semibold text-teal-800 underline" onClick={() => setBuiltin(true)}>
                Use the built-in manipulative instead
              </button>
            </div>
          ) : builtin ? (
            <MicroLesson conceptId={conceptId} />
          ) : (
            <p className="text-stone-500">Looking for a Mexty package…</p>
          )}
        </div>
      </div>
    </div>
  );
}
