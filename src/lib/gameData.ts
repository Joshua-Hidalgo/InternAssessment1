// Static game content + constants. No logic that changes state lives here.
//
// STORY: A storm wrecks your ship and you hide in Greywater Lighthouse.
// The keeper, Silas Marrow, is gone. The door is locked from the inside and water
// is coming in. His hidden notes are the way out.

export const TOTAL_TIME = 600; // seconds (10 minutes) before the water floods the room
export const MAX_HINTS = 3;
export const KEYPAD_CODE = "1874";
export const COLOR_SEQUENCE = ["red", "blue", "green"] as const;
export const COLOR_OPTIONS = ["red", "blue", "green", "yellow"] as const;

/** Optional story lines shown when the bookshelf is clicked (not needed to win). */
export const LORE = [
  "A keeper's note: “In 1874 the sea sank the ship Marigold. I promised the light would never go out again.”",
  "Another note: “A big storm is coming tonight. If I am gone, my clues are hidden where only lamp light can show them.”",
  "The other pages are wet and cannot be read. Nothing else useful here.",
];

export type ItemId = "chart-note" | "iron-key" | "lantern" | "signal-note" | "harbor-key";

export type ObjectId =
  | "chart"
  | "shelf"
  | "chest"
  | "cabinet"
  | "portrait"
  | "console"
  | "door";

export interface Flags {
  chestOpen: boolean;
  cabinetOpen: boolean;
  portraitRevealed: boolean;
  consoleSolved: boolean;
}

export const NO_FLAGS: Flags = {
  chestOpen: false,
  cabinetOpen: false,
  portraitRevealed: false,
  consoleSolved: false,
};

/** Number of puzzles that must be solved (used by the HUD progress display). */
export const PUZZLE_COUNT = Object.keys(NO_FLAGS).length;

export interface ItemDef {
  id: ItemId;
  name: string;
  emoji: string;
  description: string;
}

export const ITEMS: Record<ItemId, ItemDef> = {
  "chart-note": {
    id: "chart-note",
    name: "Tide Chart Page",
    emoji: "📜",
    description:
      "A page torn from the keeper's tide chart. A year is circled in red ink: 1874, the year this lighthouse was first lit. In the margin he wrote: “Old chest, same year.”",
  },
  "iron-key": {
    id: "iron-key",
    name: "Iron Key",
    emoji: "🗝️",
    description:
      "A heavy iron key with a tag that says “CABINET”. Select it, then click the cabinet.",
  },
  lantern: {
    id: "lantern",
    name: "Storm Lantern",
    emoji: "🏮",
    description:
      "The keeper's old lantern. He hid notes with paint that only glows in lamp light. Select it, then click something on the wall.",
  },
  "signal-note": {
    id: "signal-note",
    name: "Hidden Note",
    emoji: "📝",
    description:
      "Shown by the lantern light, in the keeper's handwriting: “To turn on the light, press RED, then BLUE, then GREEN.”",
  },
  "harbor-key": {
    id: "harbor-key",
    name: "Exit Key",
    emoji: "🔑",
    description:
      "A brass key marked “EXIT DOOR”. Select it, then click the locked door.",
  },
};

export interface ObjectDef {
  id: ObjectId;
  name: string;
  emoji: string;
}

export const OBJECTS: ObjectDef[] = [
  { id: "chart", name: "Tide Chart", emoji: "🗺️" },
  { id: "portrait", name: "Ship Painting", emoji: "🖼️" },
  { id: "shelf", name: "Bookshelf", emoji: "📚" },
  { id: "console", name: "Light Panel", emoji: "🎛️" },
  { id: "chest", name: "Old Chest", emoji: "🧰" },
  { id: "cabinet", name: "Wooden Cabinet", emoji: "🗄️" },
  { id: "door", name: "Exit Door", emoji: "🚪" },
];

/** Hints are given in order: the first one whose `done` is false is shown. */
export const HINTS: {
  done: (p: { inventory: ItemId[]; flags: Flags }) => boolean;
  text: string;
}[] = [
  {
    done: (p) => p.inventory.includes("chart-note") || p.flags.chestOpen,
    text: "Something on the wall shows an important year. Look at the tide chart.",
  },
  {
    done: (p) => p.flags.chestOpen,
    text: "The old chest has a 4-digit lock. The circled year is the code.",
  },
  {
    done: (p) => p.flags.cabinetOpen,
    text: "Select the iron key in your inventory, then click the cabinet.",
  },
  {
    done: (p) => p.flags.portraitRevealed,
    text: "The painting hides something. Select the lantern, then click the painting.",
  },
  {
    done: (p) => p.flags.consoleSolved,
    text: "The hidden note shows the order of the colored buttons on the light panel.",
  },
  {
    done: () => false,
    text: "Select the exit key, then click the exit door.",
  },
];
