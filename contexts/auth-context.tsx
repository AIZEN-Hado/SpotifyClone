import { getUser } from "@/lib/auth";
import type { User } from "@/types";
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

interface AuthState {
  firebaseUser: FirebaseAuthTypes.User | null;
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  firebaseUser: null,
  user: null,
  loading: true,
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] =
    useState<FirebaseAuthTypes.User | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (firebaseUser) {
      try {
        const u = await getUser(firebaseUser.uid);
        setUser(u);
      } catch {}
    }
  }, [firebaseUser]);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const u = await getUser(fbUser.uid);
          setUser((prev) => {
            if (
              prev?.id === u?.id &&
              prev?.role === u?.role &&
              prev?.banned === u?.banned
            ) {
              return prev;
            }
            return u;
          });
        } catch {
          // Don't clear user on a transient fetch failure — keep existing session
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo(
    () => ({ firebaseUser, user, loading, refreshUser }),
    [firebaseUser, user, loading, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
