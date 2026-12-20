"use client";

import { PUZZLE_COUNT, TOTAL_TIME } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";

export function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function HUD() {
  const timeLeft = useGameStore((s) => s.timeLeft);
  const hintsLeft = useGameStore((s) => s.hintsLeft);
  const solved = useGameStore((s) => Object.values(s.flags).filter(Boolean).length);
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
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        {/* timer */}
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted">
            Tide reaches the floor in
          </div>
          <div
            role="timer"
            aria-label="Time remaining"
            className={`font-display text-3xl font-bold tabular-nums leading-tight ${
              urgent ? "anim-flicker text-danger" : "text-warn"
            }`}
          >
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* puzzle progress */}
        <div className="flex items-center gap-2" title="Puzzles solved">
          <span className="text-[10px] uppercase tracking-[0.25em] text-muted">Puzzles</span>
          <span className="flex gap-1" aria-label={`${solved} of ${PUZZLE_COUNT} puzzles solved`}>
            {Array.from({ length: PUZZLE_COUNT }).map((_, i) => (
              <span
                key={i}
                className={`text-lg leading-none transition-colors ${
                  i < solved ? "text-warn" : "text-line"
                }`}
              >
                ◆
              </span>
            ))}
          </span>
        </div>

        {/* actions */}
        <div className="flex flex-wrap gap-2">
          <button onClick={requestHint} disabled={hintsLeft <= 0} className="btn">
            💡 Hint <span className="font-display text-warn">{hintsLeft}</span>
          </button>
          <button
            onClick={saveAndExit}
            className="btn"
            aria-label="Save and exit"
            title="Progress is saved automatically. This returns to the menu."
          >
            💾<span className="hidden sm:inline"> Save &amp; Exit</span>
          </button>
          <button onClick={handleRestart} className="btn" aria-label="Restart" title="Restart">
            🔄<span className="hidden sm:inline"> Restart</span>
          </button>
        </div>
      </div>

      {/* tide gauge */}
      <div className="gauge mt-3" aria-hidden="true">
        <div className={`gauge-fill ${urgent ? "urgent" : ""}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
