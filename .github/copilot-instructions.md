# Copilot Instructions: The Escape Room (Next.js)

A small browser escape-room game. Keep it **simple, readable, and bug-free**.
Do not add features, libraries, or abstractions unless explicitly asked.

## Stack (required)
- Next.js (App Router, `src/app`), React, TypeScript (strict). No Pages Router.
- Tailwind CSS for styling. No CSS-in-JS, no UI component libraries.
- State: **Zustand** with `persist` (localStorage). No Redux, no Context for game state.
- No backend, no database, no API routes. Persistence is localStorage only.
- Only dependencies beyond the scaffold: `zustand` (state) and `@fontsource-variable/orbitron` (self-hosted display font). Ask before adding any other package.
- If unsure about a Next.js API, check `node_modules/next/dist/docs/` instead of guessing.

## Project structure
```
src/
  app/            layout.tsx, page.tsx, globals.css
  components/     UI only (Game, Room, Inventory, HUD, Toast, Modal,
                  KeypadLock, ColorSequence, ItemDetail, MenuScreen, EndScreen)
  components/room/Art.tsx   pure SVG drawings of the room (no logic)
  lib/gameData.ts static content: items, objects, hints, constants
  store/gameStore.ts  ALL game state + ALL game rules
```

## Architecture rules (do not break)
1. **All game rules live in `store/gameStore.ts` actions.** Components only render
   state and call actions. Never put prerequisite checks, unlock logic, or win/lose
   logic in a component.
2. Every action that changes the game must first guard on `phase === "playing"`
   and on its prerequisites (clue found, item owned, not already solved). The
   player must never be able to bypass a required step.
3. Static content (item text, object positions, hints, codes) belongs in
   `lib/gameData.ts`, not hard-coded in components.
4. Temporary UI state (`openPuzzle`, `inspecting`, `feedback`) is **not persisted**.
   Keep it out of `partialize`.
5. `persist` uses `skipHydration: true`. `Game.tsx` calls `persist.rehydrate()` in
   `useEffect`, then renders. Never read `localStorage` during render (it causes
   Next.js hydration errors).
6. Do not call `Date.now()`, `Math.random()`, or `localStorage` during render.

## Puzzle chain (must stay intact)
Calendar -> calendar-note (code 1987) -> Desk drawer keypad -> brass-key -> Locker
-> uv-light -> Painting -> color-note (RED, BLUE, GREEN) -> Control panel
-> access-card -> Exit door -> WIN. Timer reaching 0 -> LOSE.

## Mandatory requirements: never regress these when fixing bugs or polishing
ER-01 interactive room with hidden clues · ER-02 at least 3 interconnected puzzles ·
ER-03 inventory (collect, inspect, use) · ER-04 prerequisite-based unlocking ·
ER-05 countdown timer · ER-06 limited hints · ER-07 feedback for right/wrong actions ·
ER-08 win and lose conditions · ER-09 save, restore, restart · ER-10 custom component
(`KeypadLock`).

## Visual design system ("Neon Clinical")
- Dark sci-fi lab. Tokens live in `globals.css` under `@theme static`:
  `bg, surface, surface-2, line, ink, muted, accent (cyan), warn (amber), ok, danger`.
  Use them via Tailwind (`text-accent`, `bg-surface-2`, `border-line`) or `var(--color-*)`.
  Never hard-code new hex colours in components; add a token instead.
- Display font (`font-display`, Orbitron) only for titles, timer, and headings. Body uses the system font.
- Reuse the shared classes: `.panel`, `.btn`, `.btn-primary`, `.key`, `.lcd`, `.slot`, `.slot-selected`.
- The room is one SVG (`viewBox 0 0 800 500`). Each clickable object is a `<Hotspot>` in `Room.tsx`
  wrapping a drawing from `room/Art.tsx`. Hit boxes are in the `BOX` map. Drawings receive booleans only.
- Hover/focus glow, dashed "target" outline, and ✓ badges are CSS/SVG only; keep them keyboard accessible.

## Coding style
- Function components + hooks. Add `"use client"` to any file that uses state,
  effects, event handlers, or the store.
- Named TypeScript types for props and state. No `any`. Avoid type assertions.
- Select from the store with small selectors: `useGameStore((s) => s.timeLeft)`.
  Never subscribe to the whole store.
- Any `setInterval`/`setTimeout`/event listener in an effect must be cleaned up.
- Tailwind utility classes only; reuse the animation classes in `globals.css`
  (`anim-shake`, `anim-pop`, `anim-fade-up`, `anim-pulse-ring`, `anim-flicker`).
- Mobile first: everything must work at 360px width. Buttons need `aria-label`
  when they only contain an emoji.
- Do not name store actions `useSomething` (breaks the React hooks lint rule).
- Short comments only where the reason is not obvious.

## When fixing bugs
- Reproduce first, then fix the root cause with the smallest change.
- Prefer fixing the store rule over patching the UI.
- Re-test: full playthrough, refresh mid-game then Continue, Restart, timer expiry,
  clicking locked objects early, wrong codes, spam clicking.
- Run `npm run lint` and `npm run build` before finishing.

## When polishing
- Allowed: visuals, spacing, animations, accessibility, copy, small UX improvements.
- Not allowed: changing the puzzle chain, the store's public API, or the folder
  structure without being asked.
