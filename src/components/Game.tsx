"use client";

import { useEffect, useState } from "react";
import { useGameStore } from "@/store/gameStore";
import MenuScreen from "./MenuScreen";
import EndScreen from "./EndScreen";
import HUD from "./HUD";
import Room from "./Room";
import Inventory from "./Inventory";
import Toast from "./Toast";
import Modal from "./Modal";
import KeypadLock from "./KeypadLock";
import ColorSequence from "./ColorSequence";
import ItemDetail from "./ItemDetail";

export default function Game() {
  const [ready, setReady] = useState(false);
  const phase = useGameStore((s) => s.phase);
  const openPuzzle = useGameStore((s) => s.openPuzzle);
  const inspecting = useGameStore((s) => s.inspecting);
  const tick = useGameStore((s) => s.tick);
  const closePuzzle = useGameStore((s) => s.closePuzzle);
  const inspectItem = useGameStore((s) => s.inspectItem);
  const submitKeypad = useGameStore((s) => s.submitKeypad);
  const submitColors = useGameStore((s) => s.submitColors);

  // Load the saved game from localStorage once, after the first client render.
  useEffect(() => {
    Promise.resolve(useGameStore.persist.rehydrate()).then(() => setReady(true));
  }, []);

  // Countdown: runs only while playing, cleaned up on unmount / phase change.
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [phase, tick]);

  if (!ready) {
    return (
      <div className="mt-32 flex flex-col items-center gap-3 text-muted">
        <span className="anim-flicker text-4xl">🏮</span>
        <p className="font-display tracking-[0.3em]">LIGHTING THE LAMP…</p>
      </div>
    );
  }

  if (phase === "menu") return <MenuScreen />;
  if (phase === "won" || phase === "lost") return <EndScreen />;

  return (
    <div className="anim-fade-up flex w-full max-w-4xl flex-col gap-3">
      <HUD />
      <Room />
      <Inventory />
      <Toast />

      {openPuzzle === "keypad" && (
        <Modal title="🔒 Sea Chest · Combination" onClose={closePuzzle}>
          <KeypadLock onSubmit={submitKeypad} />
        </Modal>
      )}
      {openPuzzle === "colors" && (
        <Modal title="🎛️ Beacon Console" onClose={closePuzzle}>
          <ColorSequence onSubmit={submitColors} />
        </Modal>
      )}
      {inspecting && (
        <Modal title="🔍 Inspect Item" onClose={() => inspectItem(null)}>
          <ItemDetail itemId={inspecting} />
        </Modal>
      )}
    </div>
  );
}
