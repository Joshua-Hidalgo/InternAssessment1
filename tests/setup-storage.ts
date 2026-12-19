// Minimal in-memory localStorage so the Zustand store can run in plain Node.
// Must be imported BEFORE the store.
const data = new Map<string, string>();

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  },
});

export const savedData = data;
