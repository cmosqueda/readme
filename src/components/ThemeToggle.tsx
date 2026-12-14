import { Lock, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { memo } from "react";
import { usePersona } from "../context/persona";

const M3_EMPHASIZED = [0.2, 0, 0, 1] as const;
const M3_DURATION_ICON = 200;

type Props = {
  className: string;
};

export default memo(function ThemeToggle({ className }: Props) {
  const { theme, toggleTheme, personaLocked } = usePersona();
  const prefersReducedMotion = useReducedMotion();

  const isDark = theme === "dark";
  const iconKey = personaLocked ? "locked" : theme;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={personaLocked}
      className={`${className} ${personaLocked ? "cursor-not-allowed opacity-60" : ""}`}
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
