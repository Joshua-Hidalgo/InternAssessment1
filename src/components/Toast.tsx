"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

const STYLES = {
  good: "border-emerald-500 bg-emerald-950 text-emerald-100",
  bad: "border-red-500 bg-red-950 text-red-100",
  info: "border-sky-500 bg-sky-950 text-sky-100",
} as const;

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
      className={`anim-fade-up fixed inset-x-3 bottom-4 z-50 mx-auto max-w-md rounded-xl border px-4 py-3 text-center text-sm shadow-lg ${STYLES[feedback.type]} ${
        feedback.type === "bad" ? "anim-shake" : ""
      }`}
    >
      {feedback.text}
    </div>
  );
}
