"use client";

import { PUZZLE_COUNT, TOTAL_TIME } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import LighthouseArt from "./art/LighthouseArt";
import { formatTime } from "./HUD";

const STEPS = [
  { icon: "🔍", title: "Search", text: "Click objects in the keeper's room to examine them." },
  { icon: "🎒", title: "Use items", text: "Select an item in your inventory, then click where to use it." },
  { icon: "🌊", title: "Beat the tide", text: "10 minutes, 3 hints, and a sea that keeps rising." },
];

export default function MenuScreen() {
  const started = useGameStore((s) => s.started);
  const timeLeft = useGameStore((s) => s.timeLeft);
  const itemCount = useGameStore((s) => s.inventory.length);
  const solved = useGameStore((s) => Object.values(s.flags).filter(Boolean).length);
  const newGame = useGameStore((s) => s.newGame);
  const continueGame = useGameStore((s) => s.continueGame);

  const canContinue = started && timeLeft > 0;

  const handleNew = () => {
    if (canContinue && !window.confirm("Start over? Your saved progress will be lost.")) return;
    newGame();
  };

  return (
    <div className="w-full max-w-4xl pb-10">
      {/* hero */}
      <section className="panel anim-rise overflow-hidden">
        <div className="relative">
          <LighthouseArt mode="night" className="block h-auto w-full" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent" />
        </div>
        <div className="relative -mt-10 px-5 pb-7 text-center sm:-mt-16">
          <p className="mb-2 text-[11px] uppercase tracking-[0.35em] text-muted">
            Greywater Point Lighthouse · One stormy night
          </p>
          <h1 className="glow-text font-display text-4xl font-black leading-tight text-warn sm:text-6xl">
            The Keeper&apos;s Last Light
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            The tide is rising, the harbour door is bolted, and the keeper is gone. Follow his
            hidden notes before the sea claims the room.
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 md:grid-cols-5">
        {/* story */}
        <section className="panel anim-rise delay-1 p-5 md:col-span-3">
          <h2 className="mb-2 font-display text-sm tracking-[0.25em] text-accent">TONIGHT&apos;S STORY</h2>
          <p className="text-sm leading-relaxed text-muted">
            A storm wrecked your ship off Greywater Point. Half-drowned, you crawled into the
            lighthouse and collapsed in the keeper&apos;s quarters. Now you wake to find{" "}
            <span className="text-ink">old Silas Marrow is gone</span>, the harbour door is bolted
            from the inside, and seawater is creeping across the floor.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            His journals hint at notes hidden around the room, a sea chest, and a beacon that has
            been dark for years. <span className="text-ink">Light it, find the key, and get out.</span>
          </p>
        </section>

        {/* actions */}
        <section className="panel anim-rise delay-2 flex flex-col justify-center gap-3 p-5 md:col-span-2">
          {canContinue ? (
            <>
              <div>
                <h2 className="mb-2 font-display text-sm tracking-[0.25em] text-accent">SAVED GAME</h2>
                <ul className="flex flex-wrap gap-2 text-xs text-ink">
                  <li className="rounded-full border border-line bg-surface-2 px-3 py-1">
                    ⏱ {formatTime(timeLeft)} left
                  </li>
                  <li className="rounded-full border border-line bg-surface-2 px-3 py-1">
                    🎒 {itemCount} item{itemCount === 1 ? "" : "s"}
                  </li>
                  <li className="rounded-full border border-line bg-surface-2 px-3 py-1">
                    ◆ {solved}/{PUZZLE_COUNT} puzzles
                  </li>
                </ul>
              </div>
              <button onClick={continueGame} className="btn btn-primary">
                ▶ Continue
              </button>
              <button onClick={handleNew} className="btn py-3">
                New Game
              </button>
            </>
          ) : (
            <>
              <button onClick={handleNew} className="btn btn-primary">
                Start the Escape
              </button>
              <p className="text-center text-xs text-muted">
                {PUZZLE_COUNT} puzzles · {TOTAL_TIME / 60} minutes · progress saves automatically
              </p>
            </>
          )}
        </section>
      </div>

      {/* how to play */}
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`panel anim-rise px-4 py-4 delay-${i + 2}`}>
            <div className="text-2xl">{s.icon}</div>
            <div className="mt-1 text-sm font-semibold text-ink">{s.title}</div>
            <div className="mt-1 text-xs leading-relaxed text-muted">{s.text}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
