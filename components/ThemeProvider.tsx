"use client";
import { createContext, useContext, useEffect, useState } from "react";
type Theme = "light" | "dark";
const Ctx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "dark", toggle: () => {} });

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("vraj-theme");
    } catch {
      // The inline theme bootstrap still provides the current document theme.
    }
    const current = document.documentElement.dataset.theme;
    const next = isTheme(saved) ? saved : isTheme(current) ? current : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }, []);

  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("vraj-theme", next);
    } catch {
      // Keep the in-memory and document theme usable when storage is unavailable.
    }
  };

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
