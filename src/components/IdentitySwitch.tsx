import { forwardRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight } from "lucide-react";
import { usePersona } from "../context/persona";

type Props = {
  className?: string;
  showHint?: boolean;
};

const IdentitySwitch = forwardRef<HTMLButtonElement, Props>(function IdentitySwitch(
  { className = "", showHint = true },
  ref,
) {
  const { identity, persona, togglePersona } = usePersona();
  const prefersReducedMotion = useReducedMotion();
  const otherName = persona === "rocket" ? "Christine Mosqueda" : "Rocket Puncher";

  return (
    <button
      ref={ref}
      type="button"
      onClick={(event) => togglePersona(event.currentTarget)}
      className={`identity-switch ${className}`}
      aria-label={`Switch identity: currently ${identity.name}. Show ${otherName}.`}
      title={`Switch to ${otherName}`}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={persona}
          initial={{ opacity: 0, y: 5, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -5, filter: "blur(3px)" }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
        >
          {identity.name}
        </motion.span>
      </AnimatePresence>
      {showHint && <ArrowLeftRight size={13} aria-hidden="true" className="identity-switch-hint" />}
    </button>
  );
});

export default IdentitySwitch;
