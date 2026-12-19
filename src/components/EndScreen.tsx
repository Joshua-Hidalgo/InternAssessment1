"use client";

import { TOTAL_TIME } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import { formatTime } from "./HUD";

export default function EndScreen() {
  const phase = useGameStore((s) => s.phase);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const hintsLeft = useGameStore((s) => s.hintsLeft);
  const newGame = useGameStore((s) => s.newGame);

  const won = phase === "won";

  return (
    <div className="anim-pop mt-10 flex max-w-md flex-col items-center gap-4 text-center sm:mt-20">
      <div className="text-6xl">{won ? "🎉" : "⏰"}</div>
      <h1 className={`text-3xl font-bold ${won ? "text-emerald-400" : "text-red-400"}`}>
        {won ? "You Escaped!" : "Time's Up!"}
      </h1>
      <p className="text-slate-300">
        {won
          ? "The door swings open and fresh air fills your lungs. Mission complete."
          : "The facility locks down for good. Better luck next time."}
      </p>
      {won && (
        <p className="text-sm text-slate-400">
          Escaped in {formatTime(TOTAL_TIME - timeLeft)} · {hintsLeft} hint(s) unused
        </p>
      )}
      <button
        onClick={newGame}
        className="mt-2 rounded-lg bg-amber-500 px-6 py-3 font-semibold text-slate-950 hover:bg-amber-400"
      >
        Play Again
      </button>
    </div>
  );
}
