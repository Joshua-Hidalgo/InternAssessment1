"use client";

import { TOTAL_TIME } from "@/lib/gameData";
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
  const pct = Math.max(0, Math.min(100, (timeLeft / TOTAL_TIME) * 100));

  const handleRestart = () => {
    if (window.confirm("Restart the game? Your current progress will be lost.")) newGame();
  };

  return (
    <div className="panel px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs uppercase tracking-widest text-muted">Lockdown in</span>
          <span
            role="timer"
            aria-label="Time remaining"
            className={`font-display text-2xl font-bold tabular-nums sm:text-3xl ${
              urgent ? "anim-flicker text-danger" : "text-warn"
            }`}
          >
            {formatTime(timeLeft)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={requestHint} disabled={hintsLeft <= 0} className="btn">
            💡 Hint <span className="font-display text-warn">{hintsLeft}</span>
          </button>
          <button
            onClick={saveAndExit}
            className="btn"
            title="Progress is saved automatically. This returns to the menu."
          >
            💾 Save &amp; Exit
          </button>
          <button onClick={handleRestart} className="btn">
            🔄 Restart
          </button>
        </div>
      </div>

      {/* time bar */}
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
            urgent ? "bg-danger" : "bg-accent"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
