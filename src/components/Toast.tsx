"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

const STYLES = {
  good: "border-ok bg-[#04201a] text-ok shadow-[0_0_24px_rgba(52,211,153,0.25)]",
  bad: "border-danger bg-[#260b0b] text-danger shadow-[0_0_24px_rgba(248,113,113,0.25)]",
  info: "border-accent bg-[#06222b] text-accent shadow-[0_0_24px_rgba(34,211,238,0.25)]",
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
