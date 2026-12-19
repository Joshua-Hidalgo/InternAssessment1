// Static game content + constants. No logic that changes state lives here.

export const TOTAL_TIME = 600; // seconds (10 minutes)
export const MAX_HINTS = 3;
export const KEYPAD_CODE = "1987";
export const COLOR_SEQUENCE = ["red", "blue", "green"] as const;
export const COLOR_OPTIONS = ["red", "blue", "green", "yellow"] as const;

/** Optional story lines shown when the bookshelf is clicked (not needed to win). */
export const LORE = [
  "A research log: “Project Lumen was never meant to leave this lab.”",
  "Another entry: “If you wake up locked in, check the walls. I hid the way out.”",
  "Only dusty manuals remain. Nothing else useful here.",
];

export type ItemId =
  | "calendar-note"
  | "brass-key"
  | "uv-light"
  | "color-note"
  | "access-card";

export type ObjectId =
  | "calendar"
  | "bookshelf"
  | "drawer"
  | "locker"
  | "painting"
  | "panel"
  | "door";

export interface Flags {
  drawerOpen: boolean;
  lockerOpen: boolean;
  paintingRevealed: boolean;
  panelSolved: boolean;
}

export const NO_FLAGS: Flags = {
  drawerOpen: false,
  lockerOpen: false,
  paintingRevealed: false,
  panelSolved: false,
};

export interface ItemDef {
  id: ItemId;
  name: string;
  emoji: string;
  description: string;
}

export const ITEMS: Record<ItemId, ItemDef> = {
  "calendar-note": {
    id: "calendar-note",
    name: "Calendar Page",
    emoji: "📄",
    description:
      "A torn calendar page from Dr. Voss's office. The year Facility 07 opened is circled in red ink: 1987. Beside it she scribbled: “spare key, desk drawer”.",
  },
  "brass-key": {
    id: "brass-key",
    name: "Brass Key",
    emoji: "🗝️",
    description: "A small brass key tagged “LOCKER 3 · D. VOSS”. Select it, then click the locker.",
  },
  "uv-light": {
    id: "uv-light",
    name: "UV Light",
    emoji: "🔦",
    description:
      "Security's UV torch. Dr. Voss marked her sensitive notes in invisible ink. Select it, then click something on the wall.",
  },
  "color-note": {
    id: "color-note",
    name: "Hidden Message",
    emoji: "🧾",
    description:
      "Revealed by UV light, signed D. Voss: “Emergency override. Power-up order: RED, then BLUE, then GREEN.”",
  },
  "access-card": {
    id: "access-card",
    name: "Access Card",
    emoji: "💳",
    description: "Level 4 clearance card, “M. VOSS”. It should work on the exit door's reader.",
  },
};

export interface ObjectDef {
  id: ObjectId;
  name: string;
  emoji: string;
  /** Position of the hotspot centre, in % of the room. */
  x: number;
  y: number;
}

export const OBJECTS: ObjectDef[] = [
  { id: "calendar", name: "Calendar", emoji: "🗓️", x: 16, y: 24 },
  { id: "painting", name: "Painting", emoji: "🖼️", x: 46, y: 22 },
  { id: "bookshelf", name: "Bookshelf", emoji: "📚", x: 78, y: 26 },
  { id: "panel", name: "Control Panel", emoji: "🎛️", x: 10, y: 60 },
  { id: "drawer", name: "Desk Drawer", emoji: "🗃️", x: 34, y: 72 },
  { id: "locker", name: "Locker", emoji: "🗄️", x: 60, y: 70 },
  { id: "door", name: "Exit Door", emoji: "🚪", x: 90, y: 62 },
];

/** Hints are given in order: the first one whose `done` is false is shown. */
export const HINTS: {
  done: (p: { inventory: ItemId[]; flags: Flags }) => boolean;
  text: string;
}[] = [
  {
    done: (p) => p.inventory.includes("calendar-note") || p.flags.drawerOpen,
    text: "Something on the wall marks an important date. Look at the calendar.",
  },
  {
    done: (p) => p.flags.drawerOpen,
    text: "The desk drawer needs a 4-digit code. The circled year is the code.",
  },
  {
    done: (p) => p.flags.lockerOpen,
    text: "Select the brass key in your inventory, then click the locker.",
  },
  {
    done: (p) => p.flags.paintingRevealed,
    text: "The painting hides something. Select the UV light, then click it.",
  },
  {
    done: (p) => p.flags.panelSolved,
    text: "The hidden message tells you the button order for the control panel.",
  },
  {
    done: () => false,
    text: "Select the access card, then click the exit door.",
  },
];
