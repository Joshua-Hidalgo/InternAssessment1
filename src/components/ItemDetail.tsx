"use client";

import { ITEMS, ItemId } from "@/lib/gameData";

export default function ItemDetail({ itemId }: { itemId: ItemId }) {
  const item = ITEMS[itemId];
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-line bg-surface-2 text-5xl">
        {item.emoji}
      </div>
      <h3 className="font-display text-base tracking-wide text-warn">{item.name}</h3>
      <p className="text-sm leading-relaxed text-ink">{item.description}</p>
    </div>
  );
}
