"use client";

import { MAX_HINTS, PUZZLE_COUNT, TOTAL_TIME } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import LighthouseArt from "./art/LighthouseArt";
import { formatTime } from "./HUD";

export default function EndScreen() {
  const phase = useGameStore((s) => s.phase);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const hintsLeft = useGameStore((s) => s.hintsLeft);
  const solved = useGameStore((s) => Object.values(s.flags).filter(Boolean).length);
  const newGame = useGameStore((s) => s.newGame);

  const won = phase === "won";

  const stats = won
    ? [
        { label: "Escaped in", value: formatTime(TOTAL_TIME - timeLeft), tone: "text-warn" },
        { label: "Hints used", value: String(MAX_HINTS - hintsLeft), tone: "text-accent" },
        { label: "Puzzles", value: `${solved}/${PUZZLE_COUNT}`, tone: "text-ok" },
      ]
    : [
        { label: "Puzzles solved", value: `${solved}/${PUZZLE_COUNT}`, tone: "text-warn" },
        { label: "Hints used", value: String(MAX_HINTS - hintsLeft), tone: "text-accent" },
      ];

  return (
    <div className="w-full max-w-2xl pb-10">
      <section className="panel anim-rise overflow-hidden">
        <div className="relative">
          <LighthouseArt mode={won ? "dawn" : "flood"} className="block h-auto w-full" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent" />
        </div>
        <div className="relative -mt-8 px-5 pb-7 text-center sm:-mt-12">
          <p className="mb-2 text-[11px] uppercase tracking-[0.35em] text-muted">
            {won ? "Mission complete" : "Mission failed"}
          </p>
          <h1
            className={`font-display text-4xl font-black leading-tight sm:text-5xl ${
              won ? "text-warn glow-text" : "text-danger"
            }`}
          >
            {won ? "You Escaped!" : "The Water Won"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-muted">
            {won
              ? "The door opens and the morning light comes in. The lighthouse light is shining again, and you are safe."
              : "The water rose too high and the room flooded. Try again and escape faster!"}
          </p>
        </div>
      </section>

      <ul className={`mt-5 grid gap-3 ${won ? "grid-cols-3" : "grid-cols-2"}`}>
        {stats.map((s, i) => (
          <li key={s.label} className={`panel anim-rise px-3 py-3 text-center delay-${i + 1}`}>
            <div className="text-[11px] uppercase tracking-widest text-muted">{s.label}</div>
            <div className={`mt-1 font-display text-xl ${s.tone}`}>{s.value}</div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex justify-center">
        <button onClick={newGame} className="btn btn-primary w-full max-w-xs">
          Play Again
        </button>
      </div>
    </div>
  );
}
