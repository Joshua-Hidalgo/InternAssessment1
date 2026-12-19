"use client";

import { ReactNode, useEffect, useRef } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ title, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);

  // Move focus into the dialog so keyboard events don't reach the room behind it.
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="panel anim-pop w-full max-w-sm p-5 outline-none"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-sm tracking-widest text-accent">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="btn px-2.5 py-1">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
