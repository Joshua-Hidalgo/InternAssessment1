import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  COLOR_SEQUENCE,
  Flags,
  HINTS,
  ITEMS,
  ItemId,
  KEYPAD_CODE,
  LORE,
  MAX_HINTS,
  NO_FLAGS,
  ObjectId,
  TOTAL_TIME,
} from "@/lib/gameData";

export type Phase = "menu" | "playing" | "won" | "lost";
export type FeedbackType = "good" | "bad" | "info";
export type PuzzleId = "keypad" | "colors";
export interface Feedback {
  id: number;
  type: FeedbackType;
  text: string;
}

interface GameStore {
  // ---- saved progress ----
  phase: Phase;
  started: boolean;
  timeLeft: number;
  hintsLeft: number;
  inventory: ItemId[];
  selectedItem: ItemId | null;
  flags: Flags;
  // ---- temporary UI state (never saved) ----
  openPuzzle: PuzzleId | null;
  inspecting: ItemId | null;
  feedback: Feedback | null;

  // ---- actions ----
  newGame: () => void;
  continueGame: () => void;
  saveAndExit: () => void;
  tick: () => void;
  selectItem: (id: ItemId | null) => void;
  inspectItem: (id: ItemId | null) => void;
  closePuzzle: () => void;
  clearFeedback: (id: number) => void;
  interact: (objectId: ObjectId) => void;
  submitKeypad: (code: string) => boolean;
  submitColors: (sequence: string[]) => boolean;
  requestHint: () => void;
}

const freshProgress = () => ({
  timeLeft: TOTAL_TIME,
  hintsLeft: MAX_HINTS,
  inventory: [] as ItemId[],
  selectedItem: null as ItemId | null,
  flags: { ...NO_FLAGS },
});

let feedbackCounter = 0;
let lastTickAt = 0; // real clock time of the previous tick (see tick())
let loreIndex = 0;

export const SAVE_KEY = "keepers-light-save-v1";

const isItemId = (value: unknown): value is ItemId =>
  typeof value === "string" && value in ITEMS;

const clampInt = (value: unknown, fallback: number, max: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(Math.max(Math.round(value), 0), max)
    : fallback;

/**
 * Validates whatever came out of localStorage, so an old, corrupted or edited
 * save can never crash the game. Anything invalid falls back to a safe value.
 */
function readSavedGame(persisted: unknown, current: GameStore): GameStore {
  if (typeof persisted !== "object" || persisted === null) return current;
  const saved = persisted as Record<string, unknown>;
  const rawFlags =
    typeof saved.flags === "object" && saved.flags !== null
      ? (saved.flags as Record<string, unknown>)
      : {};

  const inventory = Array.isArray(saved.inventory)
    ? [...new Set(saved.inventory.filter(isItemId))]
    : [];

  return {
    ...current,
    phase: saved.phase === "won" || saved.phase === "lost" ? saved.phase : "menu",
    started: saved.started === true,
    timeLeft: clampInt(saved.timeLeft, TOTAL_TIME, TOTAL_TIME),
    hintsLeft: clampInt(saved.hintsLeft, MAX_HINTS, MAX_HINTS),
    inventory,
    selectedItem:
      isItemId(saved.selectedItem) && inventory.includes(saved.selectedItem)
        ? saved.selectedItem
        : null,
    flags: {
      chestOpen: rawFlags.chestOpen === true,
      cabinetOpen: rawFlags.cabinetOpen === true,
      portraitRevealed: rawFlags.portraitRevealed === true,
      consoleSolved: rawFlags.consoleSolved === true,
    },
  };
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      // ---------- small helpers ----------
      const say = (type: FeedbackType, text: string) =>
        set({ feedback: { id: ++feedbackCounter, type, text } });

      const give = (id: ItemId) =>
        set((s) => ({
          inventory: s.inventory.includes(id) ? s.inventory : [...s.inventory, id],
        }));

      const consume = (id: ItemId) =>
        set((s) => ({
          inventory: s.inventory.filter((i) => i !== id),
          selectedItem: s.selectedItem === id ? null : s.selectedItem,
        }));

      const setFlag = (flag: keyof Flags) =>
        set((s) => ({ flags: { ...s.flags, [flag]: true } }));

      const isPlaying = () => get().phase === "playing";

      return {
        phase: "menu",
        started: false,
        ...freshProgress(),
        openPuzzle: null,
        inspecting: null,
        feedback: null,

        // ---------- game flow ----------
        newGame: () => {
          lastTickAt = Date.now();
          loreIndex = 0;
          set({
            ...freshProgress(),
            phase: "playing",
            started: true,
            openPuzzle: null,
            inspecting: null,
            feedback: null,
          });
        },

        continueGame: () => {
          const s = get();
          if (s.started && s.timeLeft > 0) {
            lastTickAt = Date.now();
            set({ phase: "playing" });
          }
        },

        saveAndExit: () =>
          set({ phase: "menu", openPuzzle: null, inspecting: null, feedback: null }),

        tick: () => {
          const s = get();
          if (s.phase !== "playing") return;
          // Count real elapsed seconds, so a throttled background tab can't freeze the clock.
          const now = Date.now();
          const elapsed = lastTickAt ? Math.max(1, Math.round((now - lastTickAt) / 1000)) : 1;
          lastTickAt = now;
          const next = s.timeLeft - elapsed;
          if (next <= 0) {
            set({ timeLeft: 0, phase: "lost", openPuzzle: null, inspecting: null });
          } else {
            set({ timeLeft: next });
          }
        },

        // ---------- UI helpers ----------
        selectItem: (id) =>
          set((s) => ({
            selectedItem:
              id && s.inventory.includes(id) && s.selectedItem !== id ? id : null,
          })),
        inspectItem: (id) => set({ inspecting: id }),
        closePuzzle: () => set({ openPuzzle: null }),
        clearFeedback: (id) =>
          set((s) => (s.feedback?.id === id ? { feedback: null } : {})),

        // ---------- interacting with the room ----------
        // ALL prerequisite checks live here, so the UI cannot bypass them.
        interact: (objectId) => {
          if (!isPlaying()) return;
          const s = get();
          const has = (id: ItemId) => s.inventory.includes(id);
          const sel = s.selectedItem;

          switch (objectId) {
            case "chart":
              if (!has("chart-note")) {
                give("chart-note");
                say("good", "A year is ringed in red ink. You tear off the page.");
              } else {
                say("info", "Nothing else of use on the chart.");
              }
              return;

            case "shelf":
              say("info", LORE[Math.min(loreIndex++, LORE.length - 1)]);
              return;

            case "chest":
              if (s.flags.chestOpen) {
                say("info", "The sea chest is empty now.");
              } else if (!has("chart-note")) {
                say("bad", "A brass combination lock. You don't know the combination yet.");
              } else {
                set({ openPuzzle: "keypad" });
              }
              return;

            case "cabinet":
              if (s.flags.cabinetOpen) {
                say("info", "The cabinet is empty now.");
              } else if (sel === "iron-key" && has("iron-key")) {
                consume("iron-key");
                setFlag("cabinetOpen");
                give("lantern");
                say("good", "The lock gives way. Inside sits a storm lantern.");
              } else if (sel) {
                say("bad", "That doesn't work here.");
              } else {
                say("bad", "The cabinet is locked. It needs a key.");
              }
              return;

            case "portrait":
              if (s.flags.portraitRevealed) {
                say("info", "You already read the hidden message.");
              } else if (sel === "lantern" && has("lantern")) {
                setFlag("portraitRevealed");
                give("signal-note");
                say("good", "In the lantern's glow, hidden paint shimmers across the canvas!");
              } else if (sel) {
                say("bad", "That reveals nothing.");
              } else {
                say("info", "An old painting of a ship in a storm. Nothing unusual in this light.");
              }
              return;

            case "console":
              if (s.flags.consoleSolved) {
                say("info", "The beacon is lit and humming.");
              } else if (!has("signal-note")) {
                say("bad", "Four coloured lenses. You don't know the right order.");
              } else {
                set({ openPuzzle: "colors" });
              }
              return;

            case "door":
              if (sel === "harbor-key" && has("harbor-key")) {
                consume("harbor-key");
                set({ phase: "won", openPuzzle: null, inspecting: null });
              } else if (sel) {
                say("bad", "That doesn't work on the door.");
              } else {
                say("bad", "Bolted shut. A heavy lock holds the harbour door.");
              }
              return;
          }
        },

        // ---------- puzzles ----------
        submitKeypad: (code) => {
          const s = get();
          // guards: puzzle must be open, clue found, not already solved
          if (!isPlaying() || s.openPuzzle !== "keypad") return false;
          if (!s.inventory.includes("chart-note") || s.flags.chestOpen) return false;

          if (code === KEYPAD_CODE) {
            setFlag("chestOpen");
            give("iron-key");
            set({ openPuzzle: null });
            say("good", "Click! The sea chest creaks open. You find an iron key.");
            return true;
          }
          say("bad", "Wrong combination. The lock stays shut.");
          return false;
        },

        submitColors: (sequence) => {
          const s = get();
          if (!isPlaying() || s.openPuzzle !== "colors") return false;
          if (!s.inventory.includes("signal-note") || s.flags.consoleSolved) return false;

          if (sequence.join(",") === COLOR_SEQUENCE.join(",")) {
            setFlag("consoleSolved");
            give("harbor-key");
            set({ openPuzzle: null });
            say("good", "The beacon roars to life! A hatch drops a brass harbour key.");
            return true;
          }
          say("bad", "Wrong order. The beacon sputters out.");
          return false;
        },

        // ---------- hints ----------
        requestHint: () => {
          const s = get();
          if (!isPlaying()) return;
          if (s.hintsLeft <= 0) {
            say("bad", "No hints left!");
            return;
          }
          const hint = HINTS.find((h) => !h.done(s));
          if (!hint) return;
          set({ hintsLeft: s.hintsLeft - 1 });
          say("info", `💡 ${hint.text}`);
        },
      };
    },
    {
      name: SAVE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // we rehydrate manually after mount (avoids Next.js hydration errors)
      merge: readSavedGame,
      partialize: (s) => ({
        // a page refresh while playing returns to the menu, where "Continue" is offered
        phase: s.phase === "playing" ? ("menu" as Phase) : s.phase,
        started: s.started,
        timeLeft: s.timeLeft,
        hintsLeft: s.hintsLeft,
        inventory: s.inventory,
        selectedItem: s.selectedItem,
        flags: s.flags,
      }),
    }
  )
);
