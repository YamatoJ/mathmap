"use client";

import dynamic from "next/dynamic";

const MathMapApp = dynamic(() => import("@/components/MathMapApp"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-dvh items-center justify-center bg-paper text-ink">
      <p className="font-display text-3xl">Ada is on her way…</p>
    </div>
  ),
});

export function MathMapLoader() {
  return <MathMapApp />;
}
