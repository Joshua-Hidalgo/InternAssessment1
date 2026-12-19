"use client";

import { useEffect, useRef, useState } from "react";
import { COLOR_OPTIONS, COLOR_SEQUENCE } from "@/lib/gameData";

interface Props {
  /** Return true if the sequence was accepted. */
  onSubmit: (sequence: string[]) => boolean;
}

const COLOR_CLASS: Record<string, string> = {
  red: "bg-red-500 hover:bg-red-400",
  blue: "bg-blue-500 hover:bg-blue-400",
  green: "bg-green-500 hover:bg-green-400",
  yellow: "bg-yellow-400 hover:bg-yellow-300",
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
      <p className="text-sm text-slate-400">Press the buttons in the correct order.</p>

      <div className={`flex gap-3 ${wrong ? "anim-shake" : ""}`}>
        {Array.from({ length: size }).map((_, i) => (
          <div
            key={i}
            className={`h-10 w-10 rounded-full border-2 ${
              picked[i] ? COLOR_CLASS[picked[i]].split(" ")[0] : "bg-slate-800"
            } ${wrong ? "border-red-500" : "border-slate-600"}`}
          />
        ))}
      </div>

      <div className="grid w-full grid-cols-4 gap-2">
        {COLOR_OPTIONS.map((color) => (
          <button
            key={color}
            onClick={() => press(color)}
            aria-label={color}
            className={`h-14 rounded-lg active:scale-95 ${COLOR_CLASS[color]}`}
          />
        ))}
      </div>

      <button
        onClick={() => setPicked([])}
        className="text-sm text-slate-400 underline hover:text-slate-200"
      >
        Clear
      </button>
    </div>
  );
}
