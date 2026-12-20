"use client";

import { useEffect, useRef, useState } from "react";
import { COLOR_OPTIONS, COLOR_SEQUENCE } from "@/lib/gameData";

interface Props {
  /** Return true if the sequence was accepted. */
  onSubmit: (sequence: string[]) => boolean;
}

// [solid colour, glow colour]
const COLORS: Record<string, { bg: string; glow: string }> = {
  red: { bg: "#ef4444", glow: "rgba(239,68,68,0.6)" },
  blue: { bg: "#3b82f6", glow: "rgba(59,130,246,0.6)" },
  green: { bg: "#22c55e", glow: "rgba(34,197,94,0.6)" },
  yellow: { bg: "#eab308", glow: "rgba(234,179,8,0.6)" },
};

export default function ColorSequence({ onSubmit }: Props) {
  const [picked, setPicked] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const size = COLOR_SEQUENCE.length;

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const press = (color: string) => {
    if (wrong || picked.length >= size) return;
    const next = [...picked, color];
    setPicked(next);
    if (next.length === size && !onSubmit(next)) {
      setWrong(true);
      timer.current = setTimeout(() => {
        setPicked([]);
        setWrong(false);
      }, 600);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between text-xs text-muted">
        <span>PRESS THE COLORS IN ORDER</span>
        <span className={wrong ? "text-danger" : ""}>{wrong ? "WRONG ORDER" : "LIGHT OFF"}</span>
      </div>

      <div
        className={`lcd flex w-full items-center justify-center gap-4 rounded-xl py-4 ${
          wrong ? "anim-shake !border-danger" : ""
        }`}
      >
        {Array.from({ length: size }).map((_, i) => {
          const c = picked[i] ? COLORS[picked[i]] : null;
          return (
            <div
              key={i}
              className="h-9 w-9 rounded-full border-2 border-line"
              style={
                c
                  ? { background: c.bg, boxShadow: `0 0 14px ${c.glow}`, borderColor: c.bg }
                  : undefined
              }
            />
          );
        })}
      </div>

      <div className="grid w-full grid-cols-4 gap-3">
        {COLOR_OPTIONS.map((color) => (
          <button
            key={color}
            onClick={() => press(color)}
            aria-label={color}
            className="key h-14 !border-transparent"
            style={{ background: COLORS[color].bg, boxShadow: `0 0 14px ${COLORS[color].glow}` }}
          />
        ))}
      </div>

      <button onClick={() => setPicked([])} className="text-sm text-muted underline hover:text-accent">
        Clear
      </button>
    </div>
  );
}
