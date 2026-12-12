"use client";

import { useEffect, useState } from "react";
import { MicroLesson } from "@/components/MicroLesson";
import { conceptTitle } from "@/lib/domain/concepts";
import { mextyHtmlPath } from "@/lib/mextyLesson";
import type { ConceptId } from "@/lib/domain/types";

export function InlineMexty({
  conceptId,
  customUrl,
  onBack,
  onNext,
}: {
  conceptId: ConceptId;
  customUrl?: string;
  onBack: () => void;
  onNext: () => void;
}) {
  const [frame, setFrame] = useState<string | null>(mextyHtmlPath(conceptId));
  const [builtin, setBuiltin] = useState(false);
  const liveUrl = customUrl?.trim() ?? "";

  useEffect(() => {
    let cancelled = false;
    setFrame(mextyHtmlPath(conceptId));
    setBuiltin(false);
    const query = liveUrl ? `?url=${encodeURIComponent(liveUrl)}` : "";
    void fetch(`/api/mexty/${conceptId}${query}`)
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
  }, [conceptId, liveUrl]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      <div className="flex shrink-0 items-center gap-2">
        <p className="min-w-0 flex-1 truncate font-display text-base leading-tight text-ink sm:text-lg">{conceptTitle(conceptId)}</p>
        <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold text-[#5C5148]">Powered by Mexty</span>
        {liveUrl && (
          <a href={liveUrl} target="_blank" rel="noreferrer" className="shrink-0 text-[11px] font-semibold text-terracotta">
            Open
          </a>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
        {frame && !builtin ? (
          <iframe
            title={`${conceptTitle(conceptId)} activity`}
            src={frame}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-forms allow-same-origin"
          />
        ) : builtin ? (
          <div className="h-full overflow-y-auto p-3">
            <MicroLesson conceptId={conceptId} />
          </div>
        ) : (
          <p className="p-4 text-sm text-[#6F675F]">Opening the activity…</p>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-soft">
          Back to tutor
        </button>
        <button type="button" onClick={onNext} className="rounded-full bg-clay px-3 py-1 text-xs font-semibold text-[#FFF8F3]">
          Next
        </button>
      </div>
    </div>
  );
}
