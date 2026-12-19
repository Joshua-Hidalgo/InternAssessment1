// Game-logic tests. They run against the Zustand store directly (no browser),
// because ALL game rules live in the store.
//
// Run:  npx tsx --test tests/store.test.ts

import { savedData } from "./setup-storage"; // keep first
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { TOTAL_TIME } from "../src/lib/gameData";
import { useGameStore } from "../src/store/gameStore";

const g = () => useGameStore.getState();

/** Plays the whole chain up to (and including) the given step. */
function play(upTo: "calendar" | "drawer" | "locker" | "painting" | "panel") {
  g().interact("calendar");
  if (upTo === "calendar") return;
  g().interact("drawer");
  g().submitKeypad("1987");
  if (upTo === "drawer") return;
  g().selectItem("brass-key");
  g().interact("locker");
  if (upTo === "locker") return;
  g().selectItem("uv-light");
  g().interact("painting");
  if (upTo === "painting") return;
  g().interact("panel");
  g().submitColors(["red", "blue", "green"]);
}

const realNow = Date.now;
afterEach(() => {
  Date.now = realNow;
});

describe("core challenge: interconnected puzzles", () => {
  it("can be completed in the intended order", () => {
    g().newGame();
    play("panel");
    g().selectItem("access-card");
    g().interact("door");
    assert.equal(g().phase, "won");
  });

  it("each step rewards the item the next step needs", () => {
    g().newGame();
    play("calendar");
    assert.ok(g().inventory.includes("calendar-note"));
    play("drawer");
    assert.ok(g().inventory.includes("brass-key"));
    play("locker");
    assert.ok(g().inventory.includes("uv-light"));
    assert.ok(!g().inventory.includes("brass-key"), "key is consumed");
    play("painting");
    assert.ok(g().inventory.includes("color-note"));
    play("panel");
    assert.ok(g().inventory.includes("access-card"));
  });
});

describe("no bypass: prerequisites are enforced", () => {
  it("keypad cannot be opened or submitted without the calendar clue", () => {
    g().newGame();
    g().interact("drawer");
    assert.equal(g().openPuzzle, null);
    assert.equal(g().submitKeypad("1987"), false);
    assert.equal(g().flags.drawerOpen, false);
  });

  it("a wrong keypad code is rejected", () => {
    g().newGame();
    g().interact("calendar");
    g().interact("drawer");
    assert.equal(g().submitKeypad("0000"), false);
    assert.equal(g().flags.drawerOpen, false);
  });

  it("locker needs the key to be selected (not just owned)", () => {
    g().newGame();
    play("drawer");
    g().interact("locker");
    assert.equal(g().flags.lockerOpen, false);
  });

  it("locker rejects the wrong item", () => {
    g().newGame();
    play("drawer");
    g().selectItem("calendar-note");
    g().interact("locker");
    assert.equal(g().flags.lockerOpen, false);
  });

  it("painting needs the UV light", () => {
    g().newGame();
    play("locker");
    g().interact("painting");
    assert.equal(g().flags.paintingRevealed, false);
  });

  it("control panel needs the hidden message and the right order", () => {
    g().newGame();
    g().interact("panel");
    assert.equal(g().openPuzzle, null);
    assert.equal(g().submitColors(["red", "blue", "green"]), false);
    play("painting");
    g().interact("panel");
    assert.equal(g().submitColors(["blue", "red", "green"]), false);
    assert.equal(g().flags.panelSolved, false);
  });

  it("exit door needs the access card to be selected", () => {
    g().newGame();
    play("panel");
    g().interact("door");
    assert.equal(g().phase, "playing");
    g().selectItem("uv-light");
    g().interact("door");
    assert.equal(g().phase, "playing");
  });

  it("an item the player does not own cannot be selected", () => {
    g().newGame();
    g().selectItem("access-card");
    assert.equal(g().selectedItem, null);
  });
});

describe("rapid clicking", () => {
  it("never duplicates items or re-triggers a solved puzzle", () => {
    g().newGame();
    for (let i = 0; i < 5; i++) g().interact("calendar");
    assert.equal(g().inventory.filter((i) => i === "calendar-note").length, 1);
    g().interact("drawer");
    g().submitKeypad("1987");
    assert.equal(g().submitKeypad("1987"), false, "already solved");
    assert.equal(g().inventory.filter((i) => i === "brass-key").length, 1);
  });
});

describe("hints", () => {
  it("are limited to 3 and then refused", () => {
    g().newGame();
    for (let i = 0; i < 5; i++) g().requestHint();
    assert.equal(g().hintsLeft, 0);
    assert.equal(g().feedback?.text, "No hints left!");
  });

  it("follow the player's progress", () => {
    g().newGame();
    g().requestHint();
    assert.match(g().feedback?.text ?? "", /calendar/i);
    play("drawer");
    g().requestHint();
    assert.match(g().feedback?.text ?? "", /locker/i);
  });
});

describe("timer and mission end", () => {
  it("running out of time loses the game and freezes interaction", () => {
    g().newGame();
    for (let i = 0; i < TOTAL_TIME; i++) g().tick();
    assert.equal(g().phase, "lost");
    assert.equal(g().timeLeft, 0);
    g().interact("calendar");
    assert.equal(g().inventory.length, 0);
  });

  it("actions and ticks are ignored after winning", () => {
    g().newGame();
    play("panel");
    g().selectItem("access-card");
    g().interact("door");
    const before = g().timeLeft;
    g().tick();
    assert.equal(g().timeLeft, before);
  });

  it("counts real elapsed time (throttled background tab)", () => {
    let now = realNow();
    Date.now = () => now;
    g().newGame();
    now += 45_000; // tab was throttled: one tick arrives after 45s
    g().tick();
    assert.equal(g().timeLeft, TOTAL_TIME - 45);
  });

  it("does not count time spent in the menu (Save & Exit)", () => {
    let now = realNow();
    Date.now = () => now;
    g().newGame();
    now += 1000;
    g().tick();
    g().saveAndExit();
    now += 120_000;
    g().continueGame();
    now += 1000;
    g().tick();
    assert.equal(g().timeLeft, TOTAL_TIME - 2);
  });
});

describe("progress management", () => {
  it("restart resets everything", () => {
    g().newGame();
    play("locker");
    g().requestHint();
    g().newGame();
    assert.equal(g().inventory.length, 0);
    assert.equal(g().timeLeft, TOTAL_TIME);
    assert.equal(g().hintsLeft, 3);
    assert.equal(g().flags.drawerOpen, false);
  });

  it("autosaves progress, and a refresh while playing returns to the menu", () => {
    g().newGame();
    play("drawer");
    const saved = JSON.parse(savedData.get("escape-room-save-v1") ?? "{}");
    assert.equal(saved.state.phase, "menu");
    assert.ok(saved.state.inventory.includes("brass-key"));
    assert.equal(saved.state.openPuzzle, undefined, "temporary UI state is not saved");
  });

  it("Continue resumes the saved game", () => {
    g().newGame();
    play("drawer");
    g().saveAndExit();
    assert.equal(g().phase, "menu");
    g().continueGame();
    assert.equal(g().phase, "playing");
    assert.ok(g().inventory.includes("brass-key"));
  });
});
