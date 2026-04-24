import { AuthProvider } from "@/contexts/auth-context";
import { PlayerProvider } from "@/contexts/player-context";
import { ThemeProvider, useTheme } from "@/contexts/theme-context";
import "@/global.css";
import { configureGoogleSignIn } from "@/lib/auth";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { LogBox } from "react-native";

LogBox.ignoreLogs([
  "This method is deprecated (as well as all React Native Firebase namespaced API)",
  "[expo-av]: Expo AV has been deprecated",
]);

function InnerLayout() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Slot />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    try {
      configureGoogleSignIn();
    } catch {}
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <PlayerProvider>
          <InnerLayout />
        </PlayerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
