import { AuthProvider } from "@/contexts/auth-context";
import { PlayerProvider } from "@/contexts/player-context";
import "@/global.css";
import { configureGoogleSignIn } from "@/lib/auth";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

export default function RootLayout() {
  useEffect(() => {
    try {
      configureGoogleSignIn();
    } catch {}
  }, []);

  return (
    <AuthProvider>
      <PlayerProvider>
        <StatusBar style="light" />
        <Slot />
      </PlayerProvider>
    </AuthProvider>
  );
}
