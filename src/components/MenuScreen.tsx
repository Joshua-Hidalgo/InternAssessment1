"use client";

import { useGameStore } from "@/store/gameStore";

export default function MenuScreen() {
  const started = useGameStore((s) => s.started);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const newGame = useGameStore((s) => s.newGame);
  const continueGame = useGameStore((s) => s.continueGame);

  const canContinue = started && timeLeft > 0;

  const handleNew = () => {
    if (canContinue && !window.confirm("Start over? Your saved progress will be lost.")) return;
    newGame();
  };

  return (
    <div className="anim-pop mt-10 flex max-w-md flex-col items-center gap-5 text-center sm:mt-20">
      <div className="text-6xl">🔐</div>
      <h1 className="text-3xl font-bold tracking-tight text-amber-400">The Escape Room</h1>
      <p className="text-slate-300">
        You wake up inside a locked research facility. Search the room, solve the
        puzzles, and escape before the timer runs out.
      </p>
      <ul className="text-left text-sm text-slate-400">
        <li>🖱️ Click objects to examine them</li>
        <li>🎒 Select an item, then click an object to use it</li>
        <li>💡 You only have 3 hints</li>
      </ul>
      <div className="flex w-full flex-col gap-3">
        {canContinue && (
          <button
            onClick={continueGame}
            className="rounded-lg bg-amber-500 px-5 py-3 font-semibold text-slate-950 hover:bg-amber-400"
          >
            ▶ Continue
          </button>
        )}
        <button
          onClick={handleNew}
          className={`rounded-lg px-5 py-3 font-semibold ${
            canContinue
              ? "border border-slate-600 text-slate-200 hover:bg-slate-800"
              : "bg-amber-500 text-slate-950 hover:bg-amber-400"
          }`}
        >
          {canContinue ? "New Game" : "Start Game"}
        </button>
      </div>
    </div>
  );
}
