"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";
import { ITEMS, OBJECTS, type ObjectId } from "@/lib/gameData";
import { useGameStore } from "@/store/gameStore";
import {
  Badge,
  CalendarArt,
  Defs,
  DoorArt,
  DrawerArt,
  LockerArt,
  PaintingArt,
  PanelArt,
  Scene,
  ShelfArt,
  Vignette,
} from "./room/Art";

// Clickable area of each object, in SVG units (viewBox 0 0 800 500).
const BOX: Record<ObjectId, { x: number; y: number; w: number; h: number }> = {
  calendar: { x: 56, y: 66, w: 98, h: 114 },
  painting: { x: 234, y: 54, w: 192, h: 122 },
  bookshelf: { x: 551, y: 56, w: 123, h: 283 },
  panel: { x: 34, y: 209, w: 122, h: 100 },
  drawer: { x: 300, y: 272, w: 106, h: 84 },
  locker: { x: 436, y: 136, w: 104, h: 204 },
  door: { x: 682, y: 56, w: 116, h: 290 },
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

  const hasNote = inventory.includes("calendar-note");
  const selected = selectedItem ? ITEMS[selectedItem] : null;

  const common = { onActivate: interact, onHover: setHovered };
  const target = (done: boolean) => selectedItem !== null && !done;

  return (
    <div className="panel overflow-hidden">
      <div className="relative">
        <svg
          viewBox="0 0 800 500"
          className="block h-auto w-full"
          role="group"
          aria-label="Escape room scene"
        >
          <Defs />
          <Scene />

          <Hotspot id="calendar" done={hasNote} target={target(hasNote)} {...common}>
            <CalendarArt taken={hasNote} />
          </Hotspot>
          <Hotspot id="painting" done={flags.paintingRevealed} target={target(flags.paintingRevealed)} {...common}>
            <PaintingArt revealed={flags.paintingRevealed} uvReady={selectedItem === "uv-light"} />
          </Hotspot>
          <Hotspot id="bookshelf" target={false} {...common}>
            <ShelfArt />
          </Hotspot>
          <Hotspot id="panel" done={flags.panelSolved} target={target(flags.panelSolved)} {...common}>
            <PanelArt solved={flags.panelSolved} />
          </Hotspot>
          <Hotspot id="drawer" done={flags.drawerOpen} target={target(flags.drawerOpen)} {...common}>
            <DrawerArt open={flags.drawerOpen} />
          </Hotspot>
          <Hotspot id="locker" done={flags.lockerOpen} target={target(flags.lockerOpen)} {...common}>
            <LockerArt open={flags.lockerOpen} />
          </Hotspot>
          <Hotspot id="door" target={selectedItem !== null} {...common}>
            <DoorArt cardReady={selectedItem === "access-card"} />
          </Hotspot>

          <Vignette />
        </svg>
        <div className="scan" />
      </div>

      {/* context bar: tells the player what is hovered / what they are holding */}
      <div className="room-bar flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-sm">
        <span className="font-display tracking-wide text-accent">
          {hovered ? `▸ ${nameOf(hovered)}` : "▸ Investigate the room"}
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
