"use client";

import { ITEMS } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";

const MIN_SLOTS = 4;

export default function Inventory() {
  const inventory = useGameStore((s) => s.inventory);
  const selectedItem = useGameStore((s) => s.selectedItem);
  const selectItem = useGameStore((s) => s.selectItem);
  const inspectItem = useGameStore((s) => s.inspectItem);

  const emptySlots = Math.max(0, MIN_SLOTS - inventory.length);

  return (
    <div className="panel px-4 py-3">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-display text-sm tracking-wide text-accent">INVENTORY</span>
        <span className="text-xs text-muted">Select an item, then click an object</span>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {inventory.map((id) => {
          const item = ITEMS[id];
          const selected = selectedItem === id;
          return (
            <li
              key={id}
              className={`slot anim-pop relative flex flex-col items-center ${
                selected ? "slot-selected" : ""
              }`}
            >
              <button
                onClick={() => selectItem(id)}
                aria-pressed={selected}
                aria-label={`${selected ? "Deselect" : "Select"} ${item.name}`}
                className="flex w-full flex-col items-center gap-1 rounded-xl px-2 pb-2 pt-3 focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="text-3xl">{item.emoji}</span>
                <span className={`text-xs ${selected ? "text-warn" : "text-ink"}`}>{item.name}</span>
              </button>
              <button
                onClick={() => inspectItem(id)}
                aria-label={`Inspect ${item.name}`}
                className="absolute right-1 top-1 rounded-md px-1.5 py-0.5 text-xs text-muted hover:bg-surface hover:text-accent"
              >
                🔍
              </button>
            </li>
          );
        })}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <li
            key={`empty-${i}`}
            className="slot-empty flex h-[84px] items-center justify-center text-xs text-line"
            aria-hidden="true"
          >
            empty
          </li>
        ))}
      </ul>
    </div>
  );
}
