"use client";

import { Flags, OBJECTS, ObjectId } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";

// Which flag marks an object as "done" (shows a ✓ badge).
const DONE_FLAG: Partial<Record<ObjectId, keyof Flags>> = {
  drawer: "drawerOpen",
  locker: "lockerOpen",
  painting: "paintingRevealed",
  panel: "panelSolved",
};

export default function Room() {
  const flags = useGameStore((s) => s.flags);
  const inventory = useGameStore((s) => s.inventory);
  const selectedItem = useGameStore((s) => s.selectedItem);
  const interact = useGameStore((s) => s.interact);

  return (
    <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-xl">
      {/* wall */}
      <div className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-slate-800 to-slate-700" />
      {/* floor */}
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-stone-800 to-stone-950" />
      <div className="absolute inset-x-0 top-[62%] h-1 bg-black/40" />

      {OBJECTS.map((obj) => {
        const flag = DONE_FLAG[obj.id];
        const done = flag ? flags[flag] : false;
        const calendarDone = obj.id === "calendar" && inventory.includes("calendar-note");
        const highlight = selectedItem !== null && !done;

        return (
          <button
            key={obj.id}
            onClick={() => interact(obj.id)}
            style={{ left: `${obj.x}%`, top: `${obj.y}%` }}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 focus:outline-none"
            aria-label={obj.name}
          >
            <span
              className={`relative flex h-12 w-12 items-center justify-center rounded-xl bg-black/30 text-3xl transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-amber-400 sm:h-16 sm:w-16 sm:text-4xl ${
                highlight ? "anim-pulse-ring" : ""
              }`}
            >
              {obj.emoji}
              {(done || calendarDone) && (
                <span className="absolute -right-1 -top-1 rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-white">
                  ✓
                </span>
              )}
            </span>
            <span className="rounded bg-black/50 px-1.5 text-[10px] text-slate-200 sm:text-xs">
              {obj.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}
