import { Lock, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { memo, useRef } from "react";
import { usePersona } from "../context/persona";

const M3_EMPHASIZED = [0.2, 0, 0, 1] as const;
const M3_DURATION_ICON = 200;

type Props = {
  className?: string;
};

const defaultClassName =
  "theme-toggle neo-card fixed right-5 top-5 z-[60] flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--md-primary)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--md-primary)]";

export default memo(function ThemeToggle({ className }: Props) {
  const { theme, toggleTheme, personaLocked } = usePersona();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const isDark = theme === "dark";
  const iconKey = personaLocked ? "locked" : theme;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => toggleTheme(buttonRef.current)}
      disabled={personaLocked}
      className={`${className ?? defaultClassName} ${personaLocked ? "cursor-not-allowed opacity-60" : ""}`}
      aria-label={
        personaLocked
          ? "Rocket Puncher mode is locked to dark"
          : `Switch to ${isDark ? "light" : "dark"} mode`
      }
      aria-pressed={isDark}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={iconKey}
          aria-hidden="true"
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{
            duration: prefersReducedMotion ? 0 : M3_DURATION_ICON / 1000,
            ease: M3_EMPHASIZED,
          }}
          className="flex"
        >
          {personaLocked ? <Lock size={18} /> : isDark ? <Sun size={18} /> : <Moon size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
});
