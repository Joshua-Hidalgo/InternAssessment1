"use client";

import { useGameStore } from "@/store/gameStore";

const RULES = [
  { icon: "🖱️", title: "Investigate", text: "Click objects in the room to examine them." },
  { icon: "🎒", title: "Use items", text: "Select an item, then click where to use it." },
  { icon: "💡", title: "Stay sharp", text: "You only get 3 hints and 10 minutes." },
];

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
    <div className="anim-pop mt-6 flex w-full max-w-xl flex-col items-center gap-6 text-center sm:mt-14">
      <div className="anim-float flex h-20 w-20 items-center justify-center rounded-full border border-accent/50 bg-surface text-4xl shadow-[0_0_40px_rgba(34,211,238,0.25)]">
        🔐
      </div>

      <div>
        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-muted">Facility 07 · Containment Lab</p>
        <h1 className="glow-text font-display text-4xl font-black tracking-wider text-accent sm:text-5xl">
          THE ESCAPE ROOM
        </h1>
      </div>

      <p className="max-w-md text-muted">
        You wake up inside a locked research facility. Search the room, solve the connected
        puzzles, and reach the exit before lockdown.
      </p>

      <ul className="grid w-full gap-3 sm:grid-cols-3">
        {RULES.map((r) => (
          <li key={r.title} className="panel px-3 py-4">
            <div className="text-2xl">{r.icon}</div>
            <div className="mt-1 text-sm font-semibold text-ink">{r.title}</div>
            <div className="mt-1 text-xs text-muted">{r.text}</div>
          </li>
        ))}
      </ul>

      <div className="flex w-full max-w-xs flex-col gap-3">
        {canContinue && (
          <button onClick={continueGame} className="btn btn-primary">
            ▶ Continue
          </button>
        )}
        <button onClick={handleNew} className={canContinue ? "btn py-3" : "btn btn-primary"}>
          {canContinue ? "New Game" : "Start Game"}
        </button>
      </div>
    </div>
  );
}
