// src/instrumentation.ts
// Polyfills localStorage on the server so Firebase v11 doesn't crash during SSR.

/* eslint-disable @typescript-eslint/no-explicit-any */

if (typeof window === "undefined") {
  const store = new Map<string, string>();
  const localStoragePolyfill = {
    getItem(key: string) { return store.get(key) ?? null; },
    setItem(key: string, value: string) { store.set(key, String(value)); },
    removeItem(key: string) { store.delete(key); },
    clear() { store.clear(); },
    key(index: number) {
      const keys = Array.from(store.keys());
      return keys[index] ?? null;
    },
    get length() { return store.size; },
  };

  try {
    // Try direct assignment first
    (globalThis as any).localStorage = localStoragePolyfill;
  } catch {
    // If localStorage is a getter-only property, override with defineProperty
    Object.defineProperty(globalThis, "localStorage", {
      value: localStoragePolyfill,
      writable: true,
      configurable: true,
    });
  }
}

export async function register() {
  // Polyfill applied above at module level.
}
