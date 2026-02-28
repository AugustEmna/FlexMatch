import { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => setIsDark(!isDark);

  const colors = {
    text: isDark ? "#FFFFFF" : "#111111",
    textMuted: isDark ? "#A0A0A0" : "#6B7280",
    border: isDark ? "#2E2E2E" : "#E0E4EA",
    bg: isDark ? "#0A0A0A" : "#F0F2F5",
    card: isDark ? "#1A1A1A" : "#FFFFFF",
  };

  return (
    <ThemeContext.Provider value={{ colors, toggleTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}