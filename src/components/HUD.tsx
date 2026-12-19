"use client";

import { useGameStore } from "@/store/gameStore";

export function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HUD() {
  const timeLeft = useGameStore((s) => s.timeLeft);
  const hintsLeft = useGameStore((s) => s.hintsLeft);
  const requestHint = useGameStore((s) => s.requestHint);
  const saveAndExit = useGameStore((s) => s.saveAndExit);
  const newGame = useGameStore((s) => s.newGame);

  const urgent = timeLeft <= 60;

  const handleRestart = () => {
    if (window.confirm("Restart the game? Your current progress will be lost.")) newGame();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
      <div
        className={`font-mono text-2xl font-bold tabular-nums ${
          urgent ? "anim-flicker text-red-400" : "text-amber-400"
        }`}
        aria-label="Time remaining"
        role="timer"
      >
        ⏱ {formatTime(timeLeft)}
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          onClick={requestHint}
          disabled={hintsLeft <= 0}
          className="rounded-lg bg-slate-800 px-3 py-1.5 hover:bg-slate-700 disabled:opacity-40"
        >
          💡 Hint ({hintsLeft})
        </button>
        <button
          onClick={saveAndExit}
          className="rounded-lg bg-slate-800 px-3 py-1.5 hover:bg-slate-700"
          title="Progress is saved automatically. This returns to the menu."
        >
          💾 Save &amp; Exit
        </button>
        <button
          onClick={handleRestart}
          className="rounded-lg bg-slate-800 px-3 py-1.5 hover:bg-slate-700"
        >
          🔄 Restart
        </button>
      </div>
    </div>
  );
}
