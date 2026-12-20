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
function play(upTo: "chart" | "chest" | "cabinet" | "portrait" | "console") {
  g().interact("chart");
  if (upTo === "chart") return;
  g().interact("chest");
  g().submitKeypad("1874");
  if (upTo === "chest") return;
  g().selectItem("iron-key");
  g().interact("cabinet");
  if (upTo === "cabinet") return;
  g().selectItem("lantern");
  g().interact("portrait");
  if (upTo === "portrait") return;
  g().interact("console");
  g().submitColors(["red", "blue", "green"]);
}

const realNow = Date.now;
afterEach(() => {
  Date.now = realNow;
});

describe("core challenge: interconnected puzzles", () => {
  it("can be completed in the intended order", () => {
    g().newGame();
    play("console");
    g().selectItem("harbor-key");
    g().interact("door");
    assert.equal(g().phase, "won");
  });

  it("each step rewards the item the next step needs", () => {
    g().newGame();
    play("chart");
    assert.ok(g().inventory.includes("chart-note"));
    play("chest");
    assert.ok(g().inventory.includes("iron-key"));
    play("cabinet");
    assert.ok(g().inventory.includes("lantern"));
    assert.ok(!g().inventory.includes("iron-key"), "key is consumed");
    play("portrait");
    assert.ok(g().inventory.includes("signal-note"));
    play("console");
    assert.ok(g().inventory.includes("harbor-key"));
  });
});

describe("no bypass: prerequisites are enforced", () => {
  it("keypad cannot be opened or submitted without the tide chart clue", () => {
    g().newGame();
    g().interact("chest");
    assert.equal(g().openPuzzle, null);
    assert.equal(g().submitKeypad("1874"), false);
    assert.equal(g().flags.chestOpen, false);
  });

  it("a wrong keypad code is rejected", () => {
    g().newGame();
    g().interact("chart");
    g().interact("chest");
    assert.equal(g().submitKeypad("0000"), false);
    assert.equal(g().flags.chestOpen, false);
  });

  it("cabinet needs the key to be selected (not just owned)", () => {
    g().newGame();
    play("chest");
    g().interact("cabinet");
    assert.equal(g().flags.cabinetOpen, false);
  });

  it("cabinet rejects the wrong item", () => {
    g().newGame();
    play("chest");
    g().selectItem("chart-note");
    g().interact("cabinet");
    assert.equal(g().flags.cabinetOpen, false);
  });

  it("painting needs the lantern", () => {
    g().newGame();
    play("cabinet");
    g().interact("portrait");
    assert.equal(g().flags.portraitRevealed, false);
  });

  it("beacon console needs the hidden message and the right order", () => {
    g().newGame();
    g().interact("console");
    assert.equal(g().openPuzzle, null);
    assert.equal(g().submitColors(["red", "blue", "green"]), false);
    play("portrait");
    g().interact("console");
    assert.equal(g().submitColors(["blue", "red", "green"]), false);
    assert.equal(g().flags.consoleSolved, false);
  });

  it("harbour door needs the harbour key to be selected", () => {
    g().newGame();
    play("console");
    g().interact("door");
    assert.equal(g().phase, "playing");
    g().selectItem("lantern");
    g().interact("door");
    assert.equal(g().phase, "playing");
  });

  it("an item the player does not own cannot be selected", () => {
    g().newGame();
    g().selectItem("harbor-key");
    assert.equal(g().selectedItem, null);
  });
});

describe("rapid clicking", () => {
  it("never duplicates items or re-triggers a solved puzzle", () => {
    g().newGame();
    for (let i = 0; i < 5; i++) g().interact("chart");
    assert.equal(g().inventory.filter((i) => i === "chart-note").length, 1);
    g().interact("chest");
    g().submitKeypad("1874");
    assert.equal(g().submitKeypad("1874"), false, "already solved");
    assert.equal(g().inventory.filter((i) => i === "iron-key").length, 1);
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
    assert.match(g().feedback?.text ?? "", /chart/i);
    play("chest");
    g().requestHint();
    assert.match(g().feedback?.text ?? "", /cabinet/i);
  });
});

describe("timer and mission end", () => {
  it("running out of time loses the game and freezes interaction", () => {
    g().newGame();
    for (let i = 0; i < TOTAL_TIME; i++) g().tick();
    assert.equal(g().phase, "lost");
    assert.equal(g().timeLeft, 0);
    g().interact("chart");
    assert.equal(g().inventory.length, 0);
  });

  it("actions and ticks are ignored after winning", () => {
    g().newGame();
    play("console");
    g().selectItem("harbor-key");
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

describe("saved data validation", () => {
  it("ignores invalid or tampered save data instead of crashing", async () => {
    savedData.set(
      "keepers-light-save-v1",
      JSON.stringify({
        state: {
          phase: "hacked",
          started: true,
          timeLeft: 99999,
          hintsLeft: -5,
          inventory: ["iron-key", "iron-key", "not-an-item", 42],
          selectedItem: "harbor-key",
          flags: { chestOpen: "yes", cabinetOpen: true },
        },
        version: 1,
      })
    );
    await useGameStore.persist.rehydrate();
    assert.equal(g().phase, "menu");
    assert.deepEqual(g().inventory, ["iron-key"]);
    assert.equal(g().timeLeft, TOTAL_TIME, "time is capped");
    assert.equal(g().hintsLeft, 0, "hints are clamped");
    assert.equal(g().selectedItem, null, "cannot select an item you do not own");
    assert.equal(g().flags.chestOpen, false);
    assert.equal(g().flags.cabinetOpen, true);
  });
});

describe("progress management", () => {
  it("restart resets everything", () => {
    g().newGame();
    play("cabinet");
    g().requestHint();
    g().newGame();
    assert.equal(g().inventory.length, 0);
    assert.equal(g().timeLeft, TOTAL_TIME);
    assert.equal(g().hintsLeft, 3);
    assert.equal(g().flags.chestOpen, false);
  });

  it("autosaves progress, and a refresh while playing returns to the menu", () => {
    g().newGame();
    play("chest");
    const saved = JSON.parse(savedData.get("keepers-light-save-v1") ?? "{}");
    assert.equal(saved.state.phase, "menu");
    assert.ok(saved.state.inventory.includes("iron-key"));
    assert.equal(saved.state.openPuzzle, undefined, "temporary UI state is not saved");
  });

  it("Continue resumes the saved game", () => {
    g().newGame();
    play("chest");
    g().saveAndExit();
    assert.equal(g().phase, "menu");
    g().continueGame();
    assert.equal(g().phase, "playing");
    assert.ok(g().inventory.includes("iron-key"));
  });
});
