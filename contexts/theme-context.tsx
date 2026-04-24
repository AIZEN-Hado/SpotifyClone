import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

type ThemeMode = "dark" | "light";

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  colors: typeof darkColors;
}

const darkColors = {
  background: "#121212",
  surface: "#1E1E1E",
  surfaceLight: "#282828",
  text: "#FFFFFF",
  textSecondary: "#B3B3B3",
  textMuted: "#727272",
  border: "#333333",
  card: "rgba(255,255,255,0.03)",
  cardPressed: "rgba(255,255,255,0.06)",
  overlay: "rgba(0,0,0,0.5)",
} as const;

const lightColors = {
  background: "#F5F5F5",
  surface: "#FFFFFF",
  surfaceLight: "#E8E8E8",
  text: "#1A1A1A",
  textSecondary: "#666666",
  textMuted: "#999999",
  border: "#DDDDDD",
  card: "rgba(0,0,0,0.03)",
  cardPressed: "rgba(0,0,0,0.06)",
  overlay: "rgba(0,0,0,0.3)",
} as const;

const ThemeContext = createContext<ThemeState>({
  mode: "dark",
  isDark: true,
  toggleTheme: () => {},
  colors: darkColors,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  const toggleTheme = useCallback(() => {
    setMode((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({
      mode,
      isDark: mode === "dark",
      toggleTheme,
      colors: mode === "dark" ? darkColors : lightColors,
    }),
    [mode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
