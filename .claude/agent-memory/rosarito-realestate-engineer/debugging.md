# Debugging Notes

## Firebase v11 + Next.js 15 SSR — "Cannot initialize local storage" SecurityError

### Root Cause
Firebase v11's `getFirestore()` enables offline persistence by default.
On first call it tries IndexedDB → falls back to localStorage.
Node.js has neither, throwing:
  `SecurityError: Cannot initialize local storage without a --localstorage-file path`

This makes every Next.js page SSR with `{ page: '/' }` return a 500.

### Fix (in `src/lib/firebase.ts`)
Use `initializeFirestore(app, { localCache: memoryLocalCache() })` instead of
`getFirestore(app)`. `memoryLocalCache` uses only in-memory storage — no browser
APIs required, safe for server-side rendering.

Guard the second call with try/catch to handle HMR re-evaluation:
```ts
function createDb(): Firestore {
  try {
    return initializeFirestore(app, { localCache: memoryLocalCache() });
  } catch {
    return getFirestore(app); // already initialized
  }
}
```

### Additional: `firebase/auth` imports
Even an UNUSED `import { getAuth } from "firebase/auth"` triggers Firebase Auth's
internal localStorage initialization when the module is evaluated during SSR.
- Fixed `src/lib/firebase-auth.ts` by removing the unused `getAuth` import.
- `import type { User } from "firebase/auth"` is safe — TypeScript erases type-only imports at compile time.

---

## CSP Header Issues — `prefetch-src` and `navigate-to`

Both are deprecated/never standardized and cause browser console warnings:
- `prefetch-src` — removed from spec
- `navigate-to` — never shipped in browsers

Removed from both `middleware.ts` and `next.config.ts`.

---

## Permissions-Policy Header Issues

Three unrecognized features caused browser console warnings:
- `execution-while-not-rendered`
- `execution-while-out-of-viewport`
- `navigation-override`

Removed from `next.config.ts` (middleware.ts didn't have these).

---

## `AuthProvider` missing from auth-context.tsx stub

`layout.tsx` imports `{ AuthProvider }` from `src/lib/auth-context.tsx`.
The testing stub only exported `useAuth` — no `AuthProvider`.
This caused a module-level import error crashing every page render.

Fixed by adding a proper `AuthProvider` wrapper to the stub that wraps children
in a context provider with `user: null, loading: false`.

---

## `AdminSetup.tsx` missing `"use client"`

Uses `useState` and `useAuth` (client hooks) but had no `"use client"` directive.
Added to prevent React hooks invariant errors during SSR.
