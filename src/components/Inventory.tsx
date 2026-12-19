"use client";

import { ITEMS } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";

export default function Inventory() {
  const inventory = useGameStore((s) => s.inventory);
  const selectedItem = useGameStore((s) => s.selectedItem);
  const selectItem = useGameStore((s) => s.selectItem);
  const inspectItem = useGameStore((s) => s.inspectItem);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-slate-200">🎒 Inventory</span>
        <span className="text-xs text-slate-500">
          Select an item, then click an object to use it
        </span>
      </div>

      {inventory.length === 0 ? (
        <p className="text-sm text-slate-500">Empty. Explore the room to find items.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {inventory.map((id) => {
            const item = ITEMS[id];
            const selected = selectedItem === id;
            return (
              <li
                key={id}
                className={`anim-pop flex items-center overflow-hidden rounded-lg border text-sm ${
                  selected
                    ? "border-amber-400 bg-amber-400/10"
                    : "border-slate-700 bg-slate-800"
                }`}
              >
                <button
                  onClick={() => selectItem(id)}
                  aria-pressed={selected}
                  className="flex items-center gap-1.5 px-3 py-2 hover:bg-slate-700/50"
                >
                  <span className="text-xl">{item.emoji}</span>
                  <span>{item.name}</span>
                </button>
                <button
                  onClick={() => inspectItem(id)}
                  aria-label={`Inspect ${item.name}`}
                  className="border-l border-slate-700 px-2.5 py-2 hover:bg-slate-700/50"
                >
                  🔍
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
