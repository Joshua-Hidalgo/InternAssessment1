# The Escape Room

An interactive, browser-based escape room built with **Next.js (App Router), React, TypeScript, Tailwind CSS, and Zustand**.

> **Story:** You are a night-shift technician at *Facility 07*. After a containment alarm every door sealed and you blacked out. You wake up in Dr. Voss's lab, the scientist who vanished with *Project Lumen*. Her hidden notes are the only way out. Solve the connected puzzles and reach the exit within **10 minutes**.

**Live demo:** https://escape-room-hidalgo.vercel.app

---

## Table of contents
1. [Installation and execution](#installation-and-execution)
2. [How to play](#how-to-play)
3. [Puzzle chain (walkthrough)](#puzzle-chain-walkthrough)
4. [Features](#features)
5. [Requirements coverage (ER-01 to ER-10)](#requirements-coverage-er-01-to-er-10)
6. [Technical requirements (section 3.1)](#technical-requirements-section-31)
7. [Third-party libraries and justification](#third-party-libraries-and-justification)
8. [Architecture and technical decisions](#architecture-and-technical-decisions)
9. [Component structure](#component-structure)
10. [UI / UX design](#ui--ux-design)
11. [Testing approach and edge cases](#testing-approach-and-edge-cases)
12. [Known limitations and potential improvements](#known-limitations-and-potential-improvements)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)
15. [AI utilization](#ai-utilization)

---

## Installation and execution

### Prerequisites
- **Node.js 20.9 or newer** (22 LTS recommended). Check with `node -v`.
- **npm** (comes with Node.js).
- **Git**.
- A modern browser (Chrome, Edge, Firefox, or Safari).

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/Joshua-Hidalgo/InternAssessment1.git
cd InternAssessment1

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```
Open **http://localhost:3000** in your browser.

> If the project folder is named differently after cloning (for example `escape-room`), `cd` into that folder instead.

### Other commands
| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload (http://localhost:3000) |
| `npm run build` | Creates an optimized production build |
| `npm start` | Runs the production build (run `npm run build` first) |
| `npm run lint` | Runs ESLint |
| `npx tsx --test tests/store.test.ts` | Runs the game-logic tests (no install needed) |

No environment variables, backend, or database are needed. Progress is stored in the browser's `localStorage`.

---

## How to play
- **Click objects** in the room to examine them.
- Click an item in the **Inventory** to select it (amber glow), then **click an object** to use it. Use 🔍 to inspect an item.
- You have **3 hints** (context-aware) and **10 minutes**.
- Progress saves automatically. Use **Save & Exit** to go back to the menu and **Continue** later, or **Restart** to begin again.
- Keyboard: `Tab` to move between objects, `Enter` or `Space` to interact, `Esc` to close dialogs, number keys and `Enter` on the keypad.

## Puzzle chain (walkthrough)

> Spoilers ahead.

| # | Action | Result |
|---|--------|--------|
| 1 | Click the **Calendar** | Get *Calendar Page* (clue: year **1987**) |
| 2 | Click the **Desk Drawer**, enter `1987` on the keypad | Get *Brass Key* |
| 3 | Select the key, click the **Locker** | Get *UV Light* (the key is consumed) |
| 4 | Select the UV light, click the **Painting** | Get *Hidden Message* (clue: **RED, BLUE, GREEN**) |
| 5 | Click the **Control Panel**, press Red, then Blue, then Green | Power restored, get *Access Card* |
| 6 | Select the card, click the **Exit Door** | **You escape!** |

Every step requires the previous one. The prerequisites are enforced inside the store actions, so they cannot be bypassed from the UI. The bookshelf is optional lore and is not needed to win.

---

## Features

### Mandatory features
All ten functional requirements are implemented. See the [coverage table](#requirements-coverage-er-01-to-er-10).

### Additional features
These are extras that do not interfere with the mandatory requirements:

| Feature | Description |
|---|---|
| Storyline and lore | Mission briefing, story-flavoured clue texts, and optional lore on the bookshelf. |
| Context bar | Names the hovered object and shows which item the player is holding. |
| Target highlighting | When an item is selected, valid targets get an animated dashed outline. |
| Real-time timer | The countdown uses real elapsed time, so throttled or background tabs cannot freeze the clock. |
| Time bar and urgency mode | Progress bar under the timer; red flicker in the last 60 seconds. |
| Context-aware hints | The hint depends on the player's current progress and consumes one of 3 hints. |
| Item inspection | Modal with a description for every item. |
| Animated, state-aware room | Torn calendar, opening drawer and locker, glowing hidden message, powered-up panel, flickering ceiling lamp. |
| Accessibility | Keyboard-operable objects and keypad, `aria-label`s, focus rings, `prefers-reduced-motion` support. |
| Result screen | Shows escape time and hints used. |
| Confirmations | Restart and New Game ask before discarding progress. |

---

## Requirements coverage (ER-01 to ER-10)

| ID | Requirement | Where it is implemented |
|----|-------------|-------------------------|
| ER-01 | Interactive environment, hidden clues | `Room.tsx`, `room/Art.tsx`. Clues are hidden in the calendar and revealed on the painting by UV light. |
| ER-02 | 3+ interconnected puzzles | Keypad code, item-use (key, UV light), colour sequence. |
| ER-03 | Inventory management | `Inventory.tsx`, `ItemDetail.tsx`; store actions `selectItem`, `inspectItem`, give/consume helpers. |
| ER-04 | Unlocking mechanism | Prerequisite guards in `interact`, `submitKeypad`, `submitColors` (`gameStore.ts`). |
| ER-05 | Countdown timer | `tick()` in the store, driven by one interval in `Game.tsx`, displayed by `HUD.tsx`. |
| ER-06 | Hint system | `requestHint()` with a maximum of 3, ordered by progress (`HINTS` in `gameData.ts`). |
| ER-07 | Dynamic feedback | `Toast.tsx` (success / error / info), shake animation on wrong input, ✓ badges on solved objects. |
| ER-08 | Mission completion | `phase` becomes `won` (exit door opened) or `lost` (timer reaches 0). `EndScreen.tsx`. |
| ER-09 | Progress management | Zustand `persist` to localStorage; Continue, Save & Exit, Restart, New Game. |
| ER-10 | Custom interactive component | `KeypadLock.tsx`, a reusable keypad with keyboard support and shake / success states (also `ColorSequence.tsx`). |

**Core challenge:** puzzles, objects, items, and unlocks form one dependency chain. Required conditions are validated inside the store, so invalid actions (using an item you do not own, opening a locked object, acting after the game ended) are rejected with feedback.

---

## Technical requirements (section 3.1)

| Technology | Requirement | Status in this project |
|---|---|---|
| Next.js | Required, App Router | Next.js with the App Router (`src/app`). |
| React | Required | React function components and hooks. |
| TypeScript | Required | Whole project in TypeScript with `"strict": true`. |
| CSS / Tailwind CSS | Candidate's preference | Tailwind CSS v4 with design tokens in `globals.css`. |
| State management | Preference, with justification | Zustand (see below). |
| Third-party libraries | Allowed, with justification | Zustand and a self-hosted font (see below). |
| AI tools | Allowed and encouraged | See [AI usage](#ai-usage). |
| Backend / Database | Not required | None. No API routes, no database. |
| Data persistence | Local storage or equivalent | `localStorage` through Zustand `persist`. |
| Version control | Git | Git, hosted on GitHub. |
| Responsive design | Required | The room is a scalable SVG, layouts are fluid, and grids reflow at the `sm` breakpoint. Checked at phone and desktop widths. |

---

## Third-party libraries and justification

| Library | Purpose | Why it was chosen |
|---|---|---|
| **zustand** | Global game state and persistence | Very small, no providers or boilerplate, built-in `persist` middleware for localStorage (ER-09), selectors keep re-renders small (the 1-second tick only updates the HUD), and actions in one store keep all game rules and validation in one place. |
| **@fontsource-variable/orbitron** | Sci-fi display font for titles and the timer | Self-hosted, so no external network request, no layout shift, and it works offline. It is used only for headings and the timer. |

Framework and tooling: `next`, `react`, `react-dom`, `tailwindcss`, `typescript`, and `eslint` (required or standard project tooling).

No animation, UI-kit, or puzzle library was used. Animations are plain CSS keyframes and the room art is hand-written SVG.

---

## Architecture and technical decisions

```
src/
  app/                  layout, page, globals.css (design tokens + animations)
  components/           UI only
    room/Art.tsx        SVG drawings of the room (no logic)
  lib/gameData.ts       items, objects, hints, lore, constants
  store/gameStore.ts    all state and all game rules
```

- **All rules live in the store.** Components render state and call actions. This guarantees that required conditions cannot be bypassed from the UI.
- **Hydration safety.** `persist` uses `skipHydration`; `Game.tsx` rehydrates in `useEffect`, so server and client markup match (no Next.js hydration errors).
- **Timer.** One `setInterval` that exists only while the phase is `playing` and is cleaned up on change. Each tick adds real elapsed seconds. Time is paused in the menu and while the page is closed.
- **Edge cases handled.** Actions are ignored after win or loss; prerequisites are re-checked in every action; wrong inputs reset cleanly; modals close with Esc or a backdrop click; selecting an item you do not own is rejected; refreshing mid-game returns to the menu with a Continue button.

## Component structure

```
page.tsx (server)
└── Game.tsx ............ rehydrates saved game, runs the 1s timer, picks the screen by `phase`
    ├── MenuScreen ...... phase = menu  (Start / Continue / New Game, mission briefing)
    ├── EndScreen ....... phase = won | lost
    └── (phase = playing)
        ├── HUD ......... timer, time bar, Hint / Save & Exit / Restart
        ├── Room ........ SVG scene; one <Hotspot> per object, context bar
        │   └── room/Art.tsx  pure drawings (CalendarArt, PaintingArt, DrawerArt, ...)
        ├── Inventory ... item slots: select / inspect
        ├── Toast ....... feedback messages
        └── Modal (only one at a time)
            ├── KeypadLock ...... custom component (ER-10)
            ├── ColorSequence ... colour panel puzzle
            └── ItemDetail ...... item inspection
```

**Data flow (one direction):**
`user event → component calls a store action → store validates prerequisites and updates state → subscribed components re-render`.
Components never decide whether an action is allowed.

| File | Responsibility |
|---|---|
| `store/gameStore.ts` | State (`phase`, `timeLeft`, `hintsLeft`, `inventory`, `selectedItem`, `flags`, temporary UI state) and actions (`newGame`, `continueGame`, `saveAndExit`, `tick`, `selectItem`, `inspectItem`, `interact`, `submitKeypad`, `submitColors`, `requestHint`). |
| `lib/gameData.ts` | Static content: items, objects, hints, lore, codes, constants. Changing the story or codes means editing only this file. |
| `components/*` | Presentation and event wiring only. |

**Saved vs temporary state:** progress (phase, time, hints, inventory, selected item, flags) is saved to `localStorage`. Open dialogs and toast messages are temporary and never saved.

## UI / UX design

**Concept: "Neon Clinical"**, a dark research lab lit by a flickering ceiling lamp, with cyan UI accents and amber for items and the timer.

- A single **SVG scene** that scales to any screen. Objects change appearance with the game state.
- Clear affordances: hover and focus glow, context bar, dashed target outlines.
- Clear feedback: coloured toasts with icons, shake on errors, ✓ badges, red urgency mode.
- Inventory shown as slots with select and inspect.
- Design tokens in `globals.css` (`@theme`) keep colours consistent.

## Testing approach and edge cases

**Approach**
1. **Automated game-logic tests** (`tests/store.test.ts`, 20 tests, Node's built-in test runner). Because every rule lives in the Zustand store, the whole game can be tested without a browser: run `npx tsx --test tests/store.test.ts`.
2. **Manual browser testing** of a full playthrough, on desktop, a 768px tablet width, and a 375px phone width (Chrome).
3. **Hands-on manual verification:** I also tested the game myself by clicking through every button and interaction (objects, inventory, keypad, colour panel, hints, timer, save, continue and restart) to verify that everything works, even though the code was AI-assisted.
4. **Static checks:** `npm run lint` and `npm run build` (TypeScript strict mode) must pass.

**Identified edge cases**

| Edge case | Expected behaviour | Covered by |
|---|---|---|
| Open the drawer / panel before finding the clue | Rejected with feedback; the puzzle does not open | automated |
| Submit a wrong keypad code or wrong colour order | Rejected, input resets, error feedback | automated |
| Use the wrong item on an object | "That doesn't work here", no state change | automated |
| Use an item without selecting it | Rejected | automated |
| Select an item the player does not own | Ignored | automated |
| Click the exit door without the access card | Stays locked | automated |
| Request more than 3 hints | Refused with message | automated |
| Timer reaches 0 | Game is lost; further actions are ignored | automated |
| Actions after winning or losing | Ignored | automated |
| Browser tab is hidden / throttled | Timer still counts real elapsed seconds | automated |
| Time spent in the menu or with the page closed | Not counted | automated |
| Restart in the middle of a game | Everything resets (items, time, hints, flags) | automated |
| Refresh in the middle of a game | Returns to the menu; **Continue** restores progress | automated (save data) + manual |
| Server vs client rendering of saved data | No hydration error (`skipHydration` + manual rehydrate) | manual |
| Rapid / repeated clicking | Prerequisites re-checked on every action; no duplicate items | automated |
| Keyboard use (Tab, Enter, Space, Esc, digits) | Objects, keypad and dialogs are operable | manual |
| Phone and tablet screens | Scene scales; panels stack; buttons wrap | manual (375px and 768px) |

## Known limitations and potential improvements

**Known limitations**
- **Progress lives in the browser.** Clearing site data loses it, and a player can edit `localStorage` to cheat. There is no backend by design (not required).
- **One room and one fixed puzzle set.** The codes and the colour order are the same every game, so replay value is low.
- **Time is paused in the menu.** This is a design choice for simplicity; a "deadline" model would stop the clock only on win or loss.
- **No sound or music.**
- **Automated tests cover the game logic only.** The UI is tested manually; there are no end-to-end tests.
- **Browser coverage:** developed and checked in Chromium-based browsers. Firefox and Safari were not fully verified.
- **Accessibility is partial.** Objects and keypad work with the keyboard, but the SVG scene has limited screen-reader description.
- **Touch targets are small on very small phones** because the whole scene scales down.

**Potential improvements**
- Randomize the keypad code and colour order on each new game.
- Add more rooms, difficulty levels (time and hints), and a scoring system.
- Add sound effects and music with a mute toggle.
- Add end-to-end tests (for example Playwright) and component tests.
- Improve accessibility (descriptive text for each object, a screen-reader-friendly log of events).
- Add a pinch-to-zoom or larger-hotspot mode for small phones.
- Optional online leaderboard (this would require a backend).


## Troubleshooting

| Problem | Fix |
|---|---|
| `Port 3000 is in use` or "Another next dev is already running" | Stop the other dev server (`Ctrl+C` in every terminal), or run `taskkill /IM node.exe /F` (Windows), then run `npm run dev` again. |
| "Reading source code for parsing failed" (file in use) on Windows | Same cause: two dev servers. Stop them, delete the `.next` folder, run `npm run dev`. |
| "Module not found: @fontsource-variable/orbitron" | Run `npm install`. |
| Game shows old progress | Click **New Game**, or clear the site's data (`localStorage`) in the browser. |
| `EBADENGINE` warnings | Harmless. Update Node.js to the latest LTS to remove them. |

---

## AI utilization

AI tools were allowed and encouraged, and were used throughout this project.

| Tool | How it was used |
|---|---|
| **Claude** | Planning and design: theme, puzzle chain, state model and architecture. Generated the initial code (store, components, SVG room art, styling), the game-logic tests, and documentation drafts. Also used for a requirements audit against the assessment document. |
| 

**Workflow**
1. Read the assessment and list the requirements (ER-01 to ER-10 and the core challenge).
2. Ask the AI to design the puzzle dependency chain and the typed state model first, before any code.
3. Generate the project in small, reviewable files.
4. Review every file, run `npm run lint` and `npm run build`, run the automated tests, and play the game in the browser.

all AI output was reviewed and tested before being committed. 

