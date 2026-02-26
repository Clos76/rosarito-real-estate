// src/lib/firebase-auth.ts
// Centralized auth export — re-exports from firebase.ts singleton.
// The localStorage polyfill in src/instrumentation.ts ensures Firebase Auth
// is safe to use during SSR.

export { auth } from "./firebase";
