"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { ITEMS, OBJECTS, type ObjectId } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import {
  Badge,
  CabinetArt,
  ChartArt,
  ChestArt,
  ConsoleArt,
  Defs,
  DoorArt,
  Lightning,
  PortraitArt,
  Scene,
  ShelfArt,
  Vignette,
} from "./room/Art";
import Tide from "./room/Tide";

// Clickable area of each object, in SVG units (viewBox 0 0 800 500).
const BOX: Record<ObjectId, { x: number; y: number; w: number; h: number }> = {
  chart: { x: 56, y: 62, w: 98, h: 124 },
  portrait: { x: 234, y: 54, w: 192, h: 122 },
  shelf: { x: 551, y: 34, w: 123, h: 305 },
  console: { x: 34, y: 209, w: 122, h: 100 },
  chest: { x: 290, y: 298, w: 124, h: 100 },
  cabinet: { x: 436, y: 140, w: 104, h: 200 },
  door: { x: 682, y: 56, w: 104, h: 290 },
};

const nameOf = (id: ObjectId) => OBJECTS.find((o) => o.id === id)?.name ?? id;

interface HotspotProps {
  id: ObjectId;
  done?: boolean;
  target: boolean;
  onActivate: (id: ObjectId) => void;
  onHover: (id: ObjectId | null) => void;
  children: ReactNode;
}

function Hotspot({ id, done, target, onActivate, onHover, children }: HotspotProps) {
  const b = BOX[id];
  const activate = () => {
    onHover(null);
    onActivate(id);
  };
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate();
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={nameOf(id)}
      className={`hotspot${target ? " hotspot-target" : ""}`}
      onClick={activate}
      onKeyDown={onKey}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(id)}
      onBlur={() => onHover(null)}
    >
      {children}
      <rect className="hit" x={b.x} y={b.y} width={b.w} height={b.h} rx="8" />
      {done && <Badge x={b.x + b.w - 6} y={b.y + 8} />}
    </g>
  );
}

export default function Room() {
  const flags = useGameStore((s) => s.flags);
  const inventory = useGameStore((s) => s.inventory);
  const selectedItem = useGameStore((s) => s.selectedItem);
  const interact = useGameStore((s) => s.interact);
  const [hovered, setHovered] = useState<ObjectId | null>(null);

  const hasNote = inventory.includes("chart-note");
  const selected = selectedItem ? ITEMS[selectedItem] : null;

  const common = { onActivate: interact, onHover: setHovered };
  const target = (done: boolean) => selectedItem !== null && !done;

  return (
    <div className="panel overflow-hidden">
      <svg
        viewBox="0 0 800 500"
        className="block h-auto w-full"
        role="group"
        aria-label="The keeper's room in Greywater Point Lighthouse"
      >
        <Defs />
        <Scene />

        <Hotspot id="chart" done={hasNote} target={target(hasNote)} {...common}>
          <ChartArt taken={hasNote} />
        </Hotspot>
        <Hotspot id="portrait" done={flags.portraitRevealed} target={target(flags.portraitRevealed)} {...common}>
          <PortraitArt revealed={flags.portraitRevealed} lanternReady={selectedItem === "lantern"} />
        </Hotspot>
        <Hotspot id="shelf" target={false} {...common}>
          <ShelfArt />
        </Hotspot>
        <Hotspot id="console" done={flags.consoleSolved} target={target(flags.consoleSolved)} {...common}>
          <ConsoleArt solved={flags.consoleSolved} />
        </Hotspot>
        <Hotspot id="chest" done={flags.chestOpen} target={target(flags.chestOpen)} {...common}>
          <ChestArt open={flags.chestOpen} />
        </Hotspot>
        <Hotspot id="cabinet" done={flags.cabinetOpen} target={target(flags.cabinetOpen)} {...common}>
          <CabinetArt open={flags.cabinetOpen} />
        </Hotspot>
        <Hotspot id="door" target={selectedItem !== null} {...common}>
          <DoorArt keyReady={selectedItem === "harbor-key"} />
        </Hotspot>

        <Tide />
        <Lightning />
        <Vignette />
      </svg>

      {/* context bar: tells the player what is hovered / what they are holding */}
      <div className="room-bar flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-sm">
        <span className="font-display tracking-wide text-warn">
          {hovered ? `▸ ${nameOf(hovered)}` : "▸ Search the room"}
        </span>
        <span className="text-right text-xs text-muted sm:text-sm">
          {selected ? (
            <>
              Holding <b className="text-warn">{selected.emoji} {selected.name}</b>, click an object
            </>
          ) : (
            "Click an object to examine it"
          )}
        </span>
      </div>
    </div>
  );
}
