"use client";

import { ITEMS, ItemId } from "@/lib/gameData";

export default function ItemDetail({ itemId }: { itemId: ItemId }) {
  const item = ITEMS[itemId];
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="text-6xl">{item.emoji}</div>
      <h3 className="text-lg font-semibold text-amber-400">{item.name}</h3>
      <p className="text-slate-300">{item.description}</p>
    </div>
  );
}
