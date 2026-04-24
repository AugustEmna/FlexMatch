import { createContext, useContext, useEffect, useMemo, useState } from "react";

const defaultTheme = {
  isDark: true,
  toggleTheme: () => {},
  colors: {
    text: "var(--color-text-primary)",
    textMuted: "var(--color-text-secondary)",
    border: "var(--color-border-default)",
    bg: "var(--color-bg-page)",
    card: "var(--color-bg-elevated)",
    accent: "var(--color-accent)",
    accentSubtle: "var(--color-accent-subtle)",
  },
};

const ThemeContext = createContext(defaultTheme);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("flexmatch_theme");
    if (stored === "dark") return true;
    if (stored === "light") return false;
    return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? true;
  });

  const toggleTheme = () => setIsDark((d) => !d);

  useEffect(() => {
    const next = isDark ? "dark" : "light";
    localStorage.setItem("flexmatch_theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }, [isDark]);

  const colors = useMemo(() => ({
    text: "var(--color-text-primary)",
    textMuted: "var(--color-text-secondary)",
    border: "var(--color-border-default)",
    bg: "var(--color-bg-page)",
    card: "var(--color-bg-elevated)",
    accent: "var(--color-accent)",
    accentSubtle: "var(--color-accent-subtle)",
  }), []);

  return (
    <ThemeContext.Provider value={{ colors, toggleTheme, isDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext) || defaultTheme;
}