# Rosarito Real Estate — Agent Memory

See topic files for details. Key refs below.

## Critical Patterns

- Auth is stubbed out in `src/lib/auth-context.tsx` and `src/lib/firebase-auth.ts` (for testing)
- `AuthProvider` must be exported from `auth-context.tsx` — `layout.tsx` imports it
- Firebase v11 + Next.js 15 SSR: use `initializeFirestore(app, { localCache: memoryLocalCache() })`
  to avoid the "Cannot initialize local storage" SecurityError during SSR
- NEVER import from `firebase/auth` at the module level in any server-evaluated file;
  even unused imports trigger Firebase Auth's localStorage initialization path

## Topic Files

- `debugging.md` — Firebase SSR SecurityError fix, CSP/Permissions-Policy header fixes
