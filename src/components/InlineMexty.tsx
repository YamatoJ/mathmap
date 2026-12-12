"use client";

import { useEffect, useState } from "react";
import { MicroLesson } from "@/components/MicroLesson";
import { conceptTitle } from "@/lib/domain/concepts";
import type { ConceptId } from "@/lib/domain/types";

export function InlineMexty({ conceptId, customUrl }: { conceptId: ConceptId; customUrl?: string }) {
  const [frame, setFrame] = useState<string | null>(null);
  const [builtin, setBuiltin] = useState(false);
  const liveUrl = customUrl?.trim() ?? "";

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
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <p className="font-display text-lg leading-tight text-ink sm:text-xl">{conceptTitle(conceptId)}</p>
        {liveUrl && (
          <a href={liveUrl} target="_blank" rel="noreferrer" className="shrink-0 text-xs font-semibold text-terracotta">
            Open in Mexty
          </a>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
        {frame && !builtin ? (
          <iframe
            title={`${conceptTitle(conceptId)} activity`}
            src={frame}
            className="h-full w-full border-0"
            sandbox="allow-scripts allow-forms"
          />
        ) : builtin ? (
          <div className="h-full overflow-y-auto p-3">
            <MicroLesson conceptId={conceptId} />
          </div>
        ) : (
          <p className="p-4 text-sm text-[#6F675F]">Opening the activity…</p>
        )}
      </div>
    </div>
  );
}
