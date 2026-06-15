
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ThemeId = "silent" | "nordic" | "paper" | "neon";

export const THEMES: { id: ThemeId; label: string; tagline: string; swatch: string[] }[] = [
  { id: "silent", label: "Silent Coder", tagline: "Charcoal · Forest Green", swatch: ["#121212", "#2e7d32", "#66bb6a"] },
  { id: "nordic", label: "Nordic Ice", tagline: "Slate · Frost Cyan", swatch: ["#2f3b4c", "#7dd3fc", "#e0f2fe"] },
  { id: "paper", label: "Cyber-Paper", tagline: "Cream · Brutalist Ink", swatch: ["#f5f1e6", "#0a0a0a", "#1d3fdc"] },
  { id: "neon", label: "Midnight Neon", tagline: "Pitch · Purple Glass", swatch: ["#0a0014", "#c084fc", "#f0abfc"] },
];

type Ctx = { theme: ThemeId; setTheme: (t: ThemeId) => void };
const ThemeCtx = createContext<Ctx>({ theme: "silent", setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>("silent");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("pow-theme") as ThemeId | null;
      if (stored && THEMES.some((t) => t.id === stored)) setTheme(stored);
    } catch {}
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-silent", "theme-nordic", "theme-paper", "theme-neon");
    root.classList.add(`theme-${theme}`);
    try {
      localStorage.setItem("pow-theme", theme);
    } catch {}
  }, [theme]);

  return <ThemeCtx.Provider value={{ theme, setTheme }}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  return useContext(ThemeCtx);
}

export function getChartPalette(theme: ThemeId): string[] {
  switch (theme) {
    case "silent": return ["#2e7d32", "#66bb6a", "#a5d6a7", "#1b5e20", "#81c784", "#4caf50"];
    case "nordic": return ["#7dd3fc", "#38bdf8", "#0ea5e9", "#bae6fd", "#0369a1", "#e0f2fe"];
    case "paper": return ["#1d3fdc", "#0a0a0a", "#4f46e5", "#374151", "#6366f1", "#111827"];
    case "neon": return ["#c084fc", "#f0abfc", "#a855f7", "#e879f9", "#7c3aed", "#d946ef"];
  }
}