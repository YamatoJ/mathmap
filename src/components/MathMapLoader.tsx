"use client";

import dynamic from "next/dynamic";

const MathMapApp = dynamic(() => import("@/components/MathMapApp"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F5] text-teal-800">
      <p className="font-display text-2xl">Opening MathMap…</p>
    </div>
  ),
});

export function MathMapLoader() {
  return <MathMapApp />;
}
