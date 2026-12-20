"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

const STYLES = {
  good: "border-ok bg-[#0a2214] text-ok shadow-[0_0_24px_rgba(139,226,139,0.22)]",
  bad: "border-danger bg-[#2a0f0e] text-danger shadow-[0_0_24px_rgba(240,112,106,0.25)]",
  info: "border-warn bg-[#2a2008] text-warn shadow-[0_0_24px_rgba(246,196,83,0.22)]",
} as const;

const ICONS = { good: "✔", bad: "✖", info: "ℹ" } as const;

export default function Toast() {
  const feedback = useGameStore((s) => s.feedback);
  const clearFeedback = useGameStore((s) => s.clearFeedback);

  // Auto-hide 3.5s after each new message.
  useEffect(() => {
    if (!feedback) return;
    const id = feedback.id;
    const t = setTimeout(() => clearFeedback(id), 3500);
    return () => clearTimeout(t);
  }, [feedback, clearFeedback]);

  if (!feedback) return null;

  return (
    <div
      key={feedback.id}
      role="status"
      aria-live="polite"
      className={`anim-fade-up fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur ${STYLES[feedback.type]} ${
        feedback.type === "bad" ? "anim-shake" : ""
      }`}
    >
      <span className="font-display text-base">{ICONS[feedback.type]}</span>
      <span className="text-ink">{feedback.text}</span>
    </div>
  );
}
