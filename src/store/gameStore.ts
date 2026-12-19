import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  COLOR_SEQUENCE,
  Flags,
  HINTS,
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
            case "calendar":
              if (!has("calendar-note")) {
                give("calendar-note");
                say("good", "A year is circled on the calendar. You take the page.");
              } else {
                say("info", "Nothing else interesting on the calendar.");
              }
              return;

            case "bookshelf":
              say("info", LORE[Math.min(loreIndex++, LORE.length - 1)]);
              return;

            case "drawer":
              if (s.flags.drawerOpen) {
                say("info", "The drawer is empty now.");
              } else if (!has("calendar-note")) {
                say("bad", "A keypad lock. You have no idea what the code is yet.");
              } else {
                set({ openPuzzle: "keypad" });
              }
              return;

            case "locker":
              if (s.flags.lockerOpen) {
                say("info", "The locker is empty now.");
              } else if (sel === "brass-key" && has("brass-key")) {
                consume("brass-key");
                setFlag("lockerOpen");
                give("uv-light");
                say("good", "Click! The locker opens. You find a UV light.");
              } else if (sel) {
                say("bad", "That doesn't work here.");
              } else {
                say("bad", "The locker is locked. It needs a key.");
              }
              return;

            case "painting":
              if (s.flags.paintingRevealed) {
                say("info", "You already read the hidden message.");
              } else if (sel === "uv-light" && has("uv-light")) {
                setFlag("paintingRevealed");
                give("color-note");
                say("good", "Under UV light, a hidden message glows on the painting!");
              } else if (sel) {
                say("bad", "That doesn't reveal anything.");
              } else {
                say("info", "An old landscape painting. Nothing unusual in this light.");
              }
              return;

            case "panel":
              if (s.flags.panelSolved) {
                say("info", "The panel is powered up and humming.");
              } else if (!has("color-note")) {
                say("bad", "Four coloured buttons. You don't know the right order.");
              } else {
                set({ openPuzzle: "colors" });
              }
              return;

            case "door":
              if (sel === "access-card" && has("access-card")) {
                consume("access-card");
                set({ phase: "won", openPuzzle: null, inspecting: null });
              } else if (sel) {
                say("bad", "That doesn't work on the door.");
              } else {
                say("bad", "Locked. A card reader blinks red.");
              }
              return;
          }
        },

        // ---------- puzzles ----------
        submitKeypad: (code) => {
          const s = get();
          // guards: puzzle must be open, clue found, not already solved
          if (!isPlaying() || s.openPuzzle !== "keypad") return false;
          if (!s.inventory.includes("calendar-note") || s.flags.drawerOpen) return false;

          if (code === KEYPAD_CODE) {
            setFlag("drawerOpen");
            give("brass-key");
            set({ openPuzzle: null });
            say("good", "Access granted! The drawer opens. You find a brass key.");
            return true;
          }
          say("bad", "Wrong code. The keypad buzzes.");
          return false;
        },

        submitColors: (sequence) => {
          const s = get();
          if (!isPlaying() || s.openPuzzle !== "colors") return false;
          if (!s.inventory.includes("color-note") || s.flags.panelSolved) return false;

          if (sequence.join(",") === COLOR_SEQUENCE.join(",")) {
            setFlag("panelSolved");
            give("access-card");
            set({ openPuzzle: null });
            say("good", "Power restored! A slot ejects an access card.");
            return true;
          }
          say("bad", "Wrong order. The panel resets with a loud buzz.");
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
      name: "escape-room-save-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // we rehydrate manually after mount (avoids Next.js hydration errors)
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
