"use client";

// The tide rises as the timer runs down. Purely visual: it reads `timeLeft`
// and draws water over the lower part of the room (clicks pass through).

import { TOTAL_TIME } from "@/lib/gameData";
import { wavePath } from "@/lib/svg";
import { useGameStore } from "@/store/gameStore";

const START_Y = 505; // below the visible room
const END_Y = 332; // floor line, reached when time is up

export default function Tide() {
  const timeLeft = useGameStore((s) => s.timeLeft);
  const progress = 1 - Math.max(0, Math.min(1, timeLeft / TOTAL_TIME));
  const y = START_Y - progress * (START_Y - END_Y);

  return (
    <g
      pointerEvents="none"
      style={{ transform: `translateY(${y}px)`, transition: "transform 1s linear" }}
    >
      <g>
        <g transform="translate(0 6)">
          <path className="wave-b" d={wavePath(200, 9, 10, 400)} fill="#0f4c5c" opacity="0.55" />
        </g>
        <path className="wave-a" d={wavePath(100, 6, 18, 400)} fill="url(#waterG)" />
      </g>
    </g>
  );
}
