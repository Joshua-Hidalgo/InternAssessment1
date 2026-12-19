"use client";

import { MAX_HINTS, TOTAL_TIME } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import { formatTime } from "./HUD";

export default function EndScreen() {
  const phase = useGameStore((s) => s.phase);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const hintsLeft = useGameStore((s) => s.hintsLeft);
  const newGame = useGameStore((s) => s.newGame);

  const won = phase === "won";
  const tone = won ? "text-ok" : "text-danger";
  const ring = won
    ? "border-ok/50 shadow-[0_0_50px_rgba(52,211,153,0.3)]"
    : "border-danger/50 shadow-[0_0_50px_rgba(248,113,113,0.3)]";

  return (
    <div className="anim-pop mt-8 flex w-full max-w-md flex-col items-center gap-5 text-center sm:mt-16">
      <div className={`flex h-24 w-24 items-center justify-center rounded-full border bg-surface text-5xl ${ring}`}>
        {won ? "🎉" : "⏰"}
      </div>

      <h1 className={`font-display text-4xl font-black tracking-wider ${tone}`}>
        {won ? "YOU ESCAPED" : "LOCKDOWN"}
      </h1>

      <p className="text-muted">
        {won
          ? "The door slides open and cold night air hits your face. Dr. Voss's secrets stay sealed inside, for now. Mission complete."
          : "The lockdown became permanent and Facility 07 swallowed another secret. Try again."}
      </p>

      {won && (
        <div className="grid w-full grid-cols-2 gap-3">
          <div className="panel px-3 py-3">
            <div className="text-xs uppercase tracking-widest text-muted">Time</div>
            <div className="font-display text-xl text-warn">{formatTime(TOTAL_TIME - timeLeft)}</div>
          </div>
          <div className="panel px-3 py-3">
            <div className="text-xs uppercase tracking-widest text-muted">Hints used</div>
            <div className="font-display text-xl text-accent">{MAX_HINTS - hintsLeft}</div>
          </div>
        </div>
      )}

      <button onClick={newGame} className="btn btn-primary mt-2 w-full max-w-xs">
        Play Again
      </button>
    </div>
  );
}
