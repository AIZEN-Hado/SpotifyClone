import { getUser } from "@/lib/auth";
import type { User } from "@/types";
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";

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

  const refreshUser = async () => {
    if (firebaseUser) {
      try {
        const u = await getUser(firebaseUser.uid);
        setUser(u);
      } catch {}
    }
  };

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (fbUser) => {
      console.log('[Auth] onAuthStateChanged:', fbUser?.uid ?? 'null');
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const u = await getUser(fbUser.uid);
          console.log('[Auth] getUser result:', u ? 'found (role=' + u.role + ')' : 'null');
          setUser(u);
        } catch (e) {
          console.log('[Auth] getUser error:', e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ firebaseUser, user, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
