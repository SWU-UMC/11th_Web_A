import type { StateStorage } from "zustand/middleware";

let storage: Storage | undefined;

export function initializeBrowserStorage() {
  try {
    storage = window.localStorage;
  } catch {
    storage = undefined;
  }
}

export const browserStorage: StateStorage = {
  getItem: (key) => storage?.getItem(key) ?? null,
  setItem: (key, value) => {
    try {
      storage?.setItem(key, value);
    } catch {
      // Keep the in-memory state when storage is full or blocked.
    }
  },
  removeItem: (key) => storage?.removeItem(key),
};
