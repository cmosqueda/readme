import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { personas } from "../data/identity";
import { runViewTransition } from "../lib/viewTransition";
import { PersonaContext, type PersonaContextValue, type Theme } from "./persona";

const THEME_STORAGE_KEY = "portfolio-theme";

function getInitialPreferredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [preferredTheme, setPreferredTheme] = useState<Theme>(getInitialPreferredTheme);
  const { pathname } = useLocation();
  const inGame = pathname.toLowerCase().split("/")[1] === "rocket-puncher";
  const persona = inGame ? "rocket" : "christine";
  const theme = inGame ? "dark" : preferredTheme;
  const identity = personas[persona];

  useLayoutEffect(() => {
    document.documentElement.dataset.persona = persona;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      !inGame && theme === "light" ? "#eef3f9" : identity.themeColor,
    );
  }, [identity, inGame, persona, theme]);

  const toggleTheme = useCallback(() => {
    if (inGame) return;
    const next = preferredTheme === "dark" ? "light" : "dark";
    runViewTransition(() => {
      setPreferredTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch { /* The current visit can still use the selected theme. */ }
    });
  }, [inGame, preferredTheme]);

  const value = useMemo<PersonaContextValue>(() => ({
    persona, identity, theme, personaLocked: inGame, toggleTheme,
  }), [persona, identity, theme, inGame, toggleTheme]);

  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>;
}
