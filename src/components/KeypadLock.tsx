"use client";

// ER-10 custom interactive component: a reusable numeric keypad lock.
// It only collects input + shows feedback. Whether the code is correct
// is decided by the parent via `onSubmit` (the game store).

import { useCallback, useEffect, useRef, useState } from "react";

interface Props {
  length?: number;
  /** Return true if the code was accepted. */
  onSubmit: (code: string) => boolean;
}

type Status = "idle" | "wrong" | "ok";

export default function KeypadLock({ length = 4, onSubmit }: Props) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const press = useCallback(
    (digit: string) => {
      if (status !== "idle") return;
      setCode((c) => (c.length < length ? c + digit : c));
    },
    [status, length]
  );

  const backspace = useCallback(() => {
    if (status !== "idle") return;
    setCode((c) => c.slice(0, -1));
  }, [status]);

  const enter = useCallback(() => {
    if (status !== "idle" || code.length !== length) return;
    if (onSubmit(code)) {
      setStatus("ok");
    } else {
      setStatus("wrong");
      timer.current = setTimeout(() => {
        setCode("");
        setStatus("idle");
      }, 600);
    }
  }, [status, code, length, onSubmit]);

  // physical keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") backspace();
      else if (e.key === "Enter") enter();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, backspace, enter]);

  const displayColor =
    status === "wrong"
      ? "text-danger !border-danger"
      : status === "ok"
        ? "text-ok !border-ok"
        : "text-accent";

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full items-center justify-between text-xs text-muted">
        <span>ENTER {length}-DIGIT CODE</span>
        <span className={status === "wrong" ? "text-danger" : status === "ok" ? "text-ok" : ""}>
          {status === "wrong" ? "DENIED" : status === "ok" ? "GRANTED" : "LOCKED"}
        </span>
      </div>

      <div
        className={`lcd flex h-16 w-full items-center justify-center rounded-xl font-display text-3xl tracking-[0.45em] ${displayColor} ${
          status === "wrong" ? "anim-shake" : ""
        }`}
        aria-live="polite"
      >
        {code.padEnd(length, "_").split("").join(" ")}
      </div>

      <div className="grid w-full grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} onClick={() => press(d)} className="key py-3 text-xl">
            {d}
          </button>
        ))}
        <button onClick={backspace} aria-label="Backspace" className="key py-3 text-xl text-muted">
          ⌫
        </button>
        <button onClick={() => press("0")} className="key py-3 text-xl">
          0
        </button>
        <button
          onClick={enter}
          disabled={code.length !== length}
          aria-label="Enter"
          className="key border-ok py-3 text-xl text-ok"
        >
          ✓
        </button>
      </div>
    </div>
  );
}
