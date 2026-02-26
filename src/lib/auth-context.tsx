"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "firebase/auth";

interface AuthContextProps {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps>({
  user: null,
  loading: false,
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  // Start as false so server and client render the same HTML (no hydration mismatch).
  // useEffect (client-only) will set loading: true while Firebase checks auth state.
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Dynamic import keeps firebase/auth out of the SSR bundle entirely.
    let unsubscribe: () => void;

    setLoading(true);

    import("firebase/auth").then(({ onAuthStateChanged, getAuth }) => {
      import("./firebase").then(({ app }) => {
        const auth = getAuth(app);
        unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        });
      });
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const logout = async () => {
    const { signOut, getAuth } = await import("firebase/auth");
    const { app } = await import("./firebase");
    await signOut(getAuth(app));
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
