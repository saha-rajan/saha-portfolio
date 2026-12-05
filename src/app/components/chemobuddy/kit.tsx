import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

// Shared pieces for the ChemoBuddy case study (visual and research views)

// ChemoBuddy's own colours, sampled from the screens
export const TEAL = "#37717A";
export const DEEP = "#163F4A";
export const MINT = "#E5F0EF";
export const ALERT = "#E0464B";

export const ACCENT = "#7FC3C9";

export const pad = "px-6 md:px-12 lg:px-24 min-[1440px]:px-12 max-w-[1440px] mx-auto";

// A quiet dark stage: the screens carry the colour, the frame stays out of the way
export const stage = {
  backgroundColor: "#0D1112",
  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
} as const;

export function FadeIn({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ tag, title, body, className = "mb-12 md:mb-16", tone = TEAL }: { tag: string; title: string; body?: string; className?: string; tone?: string }) {
  return (
    <FadeIn className={className}>
      <span className="case-tag block mb-5" style={{ color: tone === TEAL ? "#7FC3C9" : tone }}>
        {tag}
      </span>
      <h2 className="case-section-title">{title}</h2>
      {body && <p className="case-body-lg text-white/60 mt-5">{body}</p>}
    </FadeIn>
  );
}

// A number that counts up the first time it scrolls into view
export function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValue(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

