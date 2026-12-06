import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Images, Microscope } from "lucide-react";
import { useCursor } from "../../contexts/CursorContext";

export type CaseView = "visual" | "research";

const OPTIONS: { id: CaseView; label: string; icon: typeof Images }[] = [
  { id: "visual", label: "Visual", icon: Images },
  { id: "research", label: "Research", icon: Microscope },
];

// A small two-way switch that sits in the header's top-right corner on case study pages
export function ViewSwitch({ view, onChange }: { view: CaseView; onChange: (v: CaseView) => void }) {
  const reduce = useReducedMotion();
  const { setHideCursor } = useCursor();
  const [slot, setSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSlot(document.getElementById("case-header-slot"));
  }, []);

  if (!slot) return null;

  return createPortal(
    <div
      role="radiogroup"
      aria-label="Case study view"
      className="relative flex items-center gap-0.5 rounded-full border border-white/10 bg-[#141414]/70 backdrop-blur-md p-1 text-white"
      onMouseEnter={() => setHideCursor(true)}
      onMouseLeave={() => setHideCursor(false)}
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => {
        const on = view === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-1.5 h-8 px-3 rounded-full text-[13px] font-medium transition-colors duration-200 ${on ? "text-[#0E2A31]" : "text-white/65 hover:text-white"}`}
          >
            {on && (
              <motion.span
                layoutId="cb-view-pill"
                className="absolute inset-0 rounded-full bg-[#7FC3C9]"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Icon size={14} strokeWidth={2} className="relative" aria-hidden="true" />
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>,
    slot
  );
}
