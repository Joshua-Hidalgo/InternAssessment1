// Static game content + constants. No logic that changes state lives here.
//
// STORY: A storm wrecks your ship and you wash up at Greywater Point Lighthouse.
// The keeper, old Silas Marrow, has vanished. The harbour door is bolted from the
// inside and the tide is rising through the floor. His hidden notes are the way out.

export const TOTAL_TIME = 600; // seconds (10 minutes) before the tide floods the room
export const MAX_HINTS = 3;
export const KEYPAD_CODE = "1874";
export const COLOR_SEQUENCE = ["red", "blue", "green"] as const;
export const COLOR_OPTIONS = ["red", "blue", "green", "yellow"] as const;

/** Optional story lines shown when the logbooks are clicked (not needed to win). */
export const LORE = [
  "A keeper's log: “The sea took the Marigold in '74. I swore the light would never fail again.”",
  "Another entry: “Storm tonight. If I'm gone, my notes are hidden where only lamplight can find them.”",
  "The rest are damp, unreadable pages. Nothing else useful here.",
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
      "A page torn from the keeper's tide chart. One year is ringed in red ink: 1874, the year Greywater Light was first lit. In the margin he wrote: “Sea chest, same year.”",
  },
  "iron-key": {
    id: "iron-key",
    name: "Iron Key",
    emoji: "🗝️",
    description:
      "A heavy iron key tagged “STORM CABINET”. Select it, then click the cabinet.",
  },
  lantern: {
    id: "lantern",
    name: "Storm Lantern",
    emoji: "🏮",
    description:
      "The keeper's old storm lantern. Silas hid notes in paint that only glows in lamplight. Select it, then click something on the wall.",
  },
  "signal-note": {
    id: "signal-note",
    name: "Signal Code",
    emoji: "📝",
    description:
      "Revealed by lantern light, in the keeper's hand: “To wake the beacon, press RED, then BLUE, then GREEN.”",
  },
  "harbor-key": {
    id: "harbor-key",
    name: "Harbour Key",
    emoji: "🔑",
    description:
      "A brass key stamped “HARBOUR DOOR”. Select it, then click the bolted door.",
  },
};

export interface ObjectDef {
  id: ObjectId;
  name: string;
  emoji: string;
}

export const OBJECTS: ObjectDef[] = [
  { id: "chart", name: "Tide Chart", emoji: "🗺️" },
  { id: "portrait", name: "Shipwreck Painting", emoji: "🖼️" },
  { id: "shelf", name: "Logbooks", emoji: "📚" },
  { id: "console", name: "Beacon Console", emoji: "🎛️" },
  { id: "chest", name: "Sea Chest", emoji: "🧰" },
  { id: "cabinet", name: "Storm Cabinet", emoji: "🗄️" },
  { id: "door", name: "Harbour Door", emoji: "🚪" },
];

/** Hints are given in order: the first one whose `done` is false is shown. */
export const HINTS: {
  done: (p: { inventory: ItemId[]; flags: Flags }) => boolean;
  text: string;
}[] = [
  {
    done: (p) => p.inventory.includes("chart-note") || p.flags.chestOpen,
    text: "Something on the wall records an important year. Look at the tide chart.",
  },
  {
    done: (p) => p.flags.chestOpen,
    text: "The sea chest has a 4-digit lock. The ringed year is the combination.",
  },
  {
    done: (p) => p.flags.cabinetOpen,
    text: "Select the iron key in your inventory, then click the storm cabinet.",
  },
  {
    done: (p) => p.flags.portraitRevealed,
    text: "The painting hides something. Select the storm lantern, then click it.",
  },
  {
    done: (p) => p.flags.consoleSolved,
    text: "The signal code gives the button order for the beacon console.",
  },
  {
    done: () => false,
    text: "Select the harbour key, then click the harbour door.",
  },
];
