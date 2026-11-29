import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import {
  isPersonaId,
  parsePersona,
  personas,
  type PersonaId,
} from "../data/identity";
import { runViewTransition } from "../lib/viewTransition";
import { PersonaContext, type PersonaContextValue, type Theme } from "./persona";

const PERSONA_STORAGE_KEY = "portfolio-persona";
const THEME_STORAGE_KEY = "portfolio-theme";

function getInitialPersona(): PersonaId {
  const fromUrl = parsePersona(new URLSearchParams(window.location.search).get("persona"));
  if (fromUrl) return fromUrl;
  try {
    const saved = localStorage.getItem(PERSONA_STORAGE_KEY);
    if (isPersonaId(saved)) return saved;
  } catch {
    return "christine";
  }
  return "christine";
}

function getInitialPreferredTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    return "dark";
  }
  return "dark";
}

function writeThemeColor(persona: PersonaId, theme: Theme) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) return;
  meta.content =
    persona === "rocket"
      ? personas.rocket.themeColor
      : theme === "light"
        ? "#eef3f9"
        : personas.christine.themeColor;
}

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [persona, setPersona] = useState<PersonaId>(getInitialPersona);
  const [preferredTheme, setPreferredTheme] = useState<Theme>(getInitialPreferredTheme);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const location = useLocation();

  const theme: Theme = persona === "rocket" ? "dark" : preferredTheme;
  const currentRef = useRef({ persona, preferredTheme });
  currentRef.current = { persona, preferredTheme };

  useEffect(() => {
    document.documentElement.dataset.persona = persona;
    document.documentElement.dataset.theme = theme;
    writeThemeColor(persona, theme);
    try {
      localStorage.setItem(PERSONA_STORAGE_KEY, persona);
      localStorage.setItem(THEME_STORAGE_KEY, preferredTheme);
    } catch {
      return;
    }
  }, [persona, theme, preferredTheme]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const desired = persona === "rocket" ? "rocket" : null;
    const current = params.get("persona");
    const normalized = current === "rocket-puncher" ? "rocket" : current;

    if (desired === normalized) return;

    if (desired) params.set("persona", desired);
    else params.delete("persona");

    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, [location.key, persona]);

  const togglePersona = useCallback(
    (anchor?: HTMLElement | null) => {
      const next: PersonaId = currentRef.current.persona === "rocket" ? "christine" : "rocket";
      const nextTheme: Theme = next === "rocket" ? "dark" : currentRef.current.preferredTheme;

      const apply = () => {
        document.documentElement.dataset.persona = next;
        document.documentElement.dataset.theme = nextTheme;
        writeThemeColor(next, nextTheme);
        try {
          localStorage.setItem(PERSONA_STORAGE_KEY, next);
        } catch {
          return;
        }
        setPersona(next);
      };

      runViewTransition(apply, anchor, !prefersReducedMotion);
    },
    [prefersReducedMotion],
  );

  const toggleTheme = useCallback(
    (anchor?: HTMLElement | null) => {
      if (currentRef.current.persona === "rocket") return;

      const next: Theme = currentRef.current.preferredTheme === "dark" ? "light" : "dark";

      const apply = () => {
        document.documentElement.dataset.theme = next;
        writeThemeColor(currentRef.current.persona, next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          return;
        }
        setPreferredTheme(next);
      };

      runViewTransition(apply, anchor, !prefersReducedMotion);
    },
    [prefersReducedMotion],
  );

  const value = useMemo<PersonaContextValue>(
    () => ({
      persona,
      identity: personas[persona],
      theme,
      personaLocked: persona === "rocket",
      togglePersona,
      toggleTheme,
    }),
    [persona, theme, togglePersona, toggleTheme],
  );

  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>;
}
