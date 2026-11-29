import { createContext, useContext } from "react";
import type { Persona, PersonaId } from "../data/identity";

export type Theme = "light" | "dark";

export type PersonaContextValue = {
  persona: PersonaId;
  identity: Persona;
  theme: Theme;
  personaLocked: boolean;
  togglePersona: (anchor?: HTMLElement | null) => void;
  toggleTheme: (anchor?: HTMLElement | null) => void;
};

export const PersonaContext = createContext<PersonaContextValue | null>(null);

export function usePersona(): PersonaContextValue {
  const context = useContext(PersonaContext);
  if (!context) throw new Error("usePersona must be used inside PersonaProvider");
  return context;
}
