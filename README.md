n# The Escape Room

An interactive escape room built with **Next.js (App Router), React, TypeScript, Tailwind CSS, and Zustand**.
You wake up in a locked research lab. Find clues, solve three connected puzzles, and reach the exit door within **10 minutes**.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```

## How to play
- Click objects in the room to examine them.
- Click an item in the **Inventory** to select it, then click an object to use it. 🔍 inspects an item.
- You have **3 hints** and **10 minutes**.
- Progress saves automatically. Use **Save & Exit** to return to the menu and **Continue** later, or **Restart** to start fresh.

## Puzzle chain (walkthrough)

| # | Action | Result |
|---|--------|--------|
| 1 | Click the **Calendar** | Get *Calendar Page* (clue: year **1987**) |
| 2 | Click the **Desk Drawer**, enter `1987` on the keypad | Get *Brass Key* |
| 3 | Select the key, click the **Locker** | Get *UV Light* (key is consumed) |
| 4 | Select the UV light, click the **Painting** | Get *Hidden Message* (clue: **RED, BLUE, GREEN**) |
| 5 | Click the **Control Panel**, press Red → Blue → Green | Get *Access Card* |
| 6 | Select the card, click the **Exit Door** | **You escape!** |

Every step requires the previous one. The prerequisites are enforced inside the store actions, so they cannot be bypassed from the UI.

## Requirements coverage

| ID | Where |
|----|-------|
| ER-01 Interactive environment, hidden clues | `Room.tsx`, hotspots in `lib/gameData.ts` (clues hidden in the calendar and under UV light on the painting) |
| ER-02 3+ interconnected puzzles | Keypad code, item-use (key, UV light), colour sequence |
| ER-03 Inventory | `Inventory.tsx`, `ItemDetail.tsx`, store `give` / `consume` / `selectItem` |
| ER-04 Unlocking | Prerequisite guards in `interact`, `submitKeypad`, `submitColors` |
| ER-05 Countdown | `tick()` driven by an interval in `Game.tsx`, shown in `HUD.tsx` |
| ER-06 Hints | `requestHint()`, max 3, context-aware (`HINTS` in `gameData.ts`) |
| ER-07 Feedback | `Toast.tsx` (green / red / blue), shake animation on wrong input |
| ER-08 Completion | `phase`: `won` (door opened) / `lost` (timer 0), `EndScreen.tsx` |
| ER-09 Progress | Zustand `persist` (localStorage), Continue / Save & Exit / Restart / New Game |
| ER-10 Custom component | `KeypadLock.tsx`, a reusable keypad with keyboard support and shake / success states |

## UI / UX design

**Concept: "Neon Clinical"**, a dark research lab lit by a single flickering ceiling lamp, with cyan UI accents and amber for items and the timer.

- **Single SVG room** (`components/room/Art.tsx`): scales perfectly on any screen, objects change appearance with game state (torn calendar, open drawer and locker, glowing hidden message, powered-up panel).
- **Clear affordances:** hover/focus glow, a context bar that names the hovered object, and dashed amber outlines on valid targets while an item is selected.
- **Feedback:** coloured toasts with icons (✔ ✖ ℹ), shake on wrong input, ✓ badges on solved objects, red flicker and time bar in the last minute.
- **Inventory as slots** with select (amber glow) and inspect (🔍).
- **Accessibility:** keyboard-operable hotspots (Tab, Enter, Space), `aria-label`s, focus rings, `prefers-reduced-motion` support, text contrast on dark surfaces.
- **Responsive:** tested at 375px and desktop widths.
- **Design tokens** in `globals.css` (`@theme`) keep colours consistent. Orbitron is self-hosted via `@fontsource-variable/orbitron` (no external requests).

## Architecture

```
src/
  app/          layout, page, globals.css (animations)
  components/   UI only
  lib/gameData.ts   items, objects, hints, constants
  store/gameStore.ts   all state and all rules
```

## Technical decisions

- **State management: Zustand + `persist`.** Minimal boilerplate, no providers, and built-in localStorage persistence for ER-09. Components subscribe to small selectors, so the 1-second timer tick only re-renders the HUD. All rules live in store actions, which keeps validation in one place.
- **Hydration safety.** `persist` uses `skipHydration`; `Game.tsx` rehydrates in `useEffect`, so server and client markup match (no Next.js hydration errors).
- **Timer.** One `setInterval` that exists only while `phase === "playing"` and is cleaned up on change. Time is paused in the menu and across refreshes.
- **Minimal libraries.** Only `zustand` and the self-hosted `@fontsource-variable/orbitron` font. Animations are plain CSS keyframes and the scene is hand-built SVG (no image assets).
- **Edge cases handled.** Actions are ignored once the game is won or lost; prerequisites are re-checked inside every action; wrong inputs reset cleanly; modals close on Esc / backdrop; selecting an item you don't own is rejected; refresh mid-game returns to the menu with Continue.

## AI usage
This project was designed and generated with Claude, then polished and debugged with GitHub Copilot in VS Code, following the rules in `.github/copilot-instructions.md`.
