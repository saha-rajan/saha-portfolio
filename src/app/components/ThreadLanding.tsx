import { forwardRef, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import Grid from "../../imports/Grid";

// The Studio's opening frame: a loose pin-board of works with one thread running through them,
// beside a small index. Scrolling flies through it into the thread view.

export interface LandingPick { key: number; number: number; title: string; stop: number; aspect: number; thumb: ReactNode }
export interface LandingChapter { label: string; count: number; stop: number }

// Where each pick sits: centre (x, y in % of the frame), widest it may be (vw), tilt (deg). Every piece is
// also capped by height (MAX_H) so it stays whole on screen. Desktop keeps the left third for the index and
// zigzags the works down the right in three rows (left→right, right→left, left→right); phones zigzag two columns.
type Slot = { x: number; y: number; w: number; r: number };
const DESKTOP: Slot[] = [
  { x: 51, y: 27, w: 15, r: -3 },
  { x: 69, y: 23, w: 15, r: 4 },
  { x: 87, y: 28, w: 15, r: -2 },
  { x: 88, y: 55, w: 15, r: 3 },
  { x: 70, y: 51, w: 15, r: -4 },
  { x: 52, y: 56, w: 15, r: 2 },
  { x: 51, y: 81, w: 15, r: -2 },
  { x: 69, y: 78, w: 15, r: 5 },
  { x: 87, y: 82, w: 15, r: -3 },
];
// phones: x, width and tilt per piece; the rows (y) come from phoneSlots
const MOBILE: Slot[] = [
  { x: 27, y: 52, w: 42, r: -3 },
  { x: 73, y: 58, w: 42, r: 4 },
  { x: 27, y: 68, w: 42, r: 2 },
  { x: 73, y: 74, w: 42, r: -4 },
  { x: 27, y: 84, w: 42, r: -2 },
  { x: 73, y: 89, w: 42, r: 3 },
];
const MAX_H = { desktop: 21 }; // vh (phones size theirs to the room under the index, see phoneSlots)

// Phones: the works fill whatever height is left under the index, so they never sit on top of it. Two columns
// zigzag down that space; a short screen gets two rows instead of three. Returns slots in % of the frame and
// the tallest a piece may be, in px.
function phoneSlots(frameH: number, top: number): { slots: Slot[]; maxH: number } {
  const h = Math.max(0, frameH - top - 20);
  const rows = h >= 300 ? 3 : 2;
  const rowH = h / rows;
  const slots = MOBILE.slice(0, rows * 2).map((m, i) => {
    const row = Math.floor(i / 2), right = i % 2 === 1;
    const y = top + rowH * (row + 0.5) + (right ? 0.14 : -0.14) * rowH;
    return { ...m, y: (y / frameH) * 100 };
  });
  return { slots, maxH: rowH * 0.62 };
}

// Smooth curve through the slot centres (Catmull-Rom as cubic Béziers), in the frame's 0–100 space
function threadPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${c1.x.toFixed(2)} ${c1.y.toFixed(2)} ${c2.x.toFixed(2)} ${c2.y.toFixed(2)} ${p2.x} ${p2.y}`;
  }
  return d;
}

const mono = { fontFamily: "'IBM Plex Mono', monospace" };
const pad = (n: number) => String(n).padStart(2, "0");

interface Props {
  picks: LandingPick[];
  chapters: LandingChapter[];
  total: number;
  mobile: boolean;
  interactive: boolean; // false in the homepage preview
  onJump: (stop: number) => void;
  onGrid: () => void;
}

export const ThreadLanding = forwardRef<HTMLDivElement, Props>(function ThreadLanding(
  { picks, chapters, total, mobile, interactive, onJump, onGrid },
  ref
) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(-1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState<{ slots: Slot[]; maxH: number } | null>(null);
  useLayoutEffect(() => {
    if (!mobile) return;
    const measure = () => {
      const root = rootRef.current, index = indexRef.current;
      if (!root || !index || !root.clientHeight) return;
      setPhone(phoneSlots(root.clientHeight, index.offsetTop + index.offsetHeight + 24));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (rootRef.current) ro.observe(rootRef.current);
    if (indexRef.current) ro.observe(indexRef.current);
    return () => ro.disconnect();
  }, [mobile]);
  const slots = mobile ? phone?.slots ?? [] : DESKTOP;
  const shown = picks.slice(0, slots.length);
  const d = threadPath(slots.slice(0, shown.length));

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      className="absolute inset-0 z-40 bg-black overflow-hidden origin-center"
      style={{ ...mono, pointerEvents: interactive ? "auto" : "none" }}
    >
      <div className="absolute inset-0 flex justify-center pointer-events-none">
        <Grid />
      </div>

      {/* The thread, drawn through the works in the order you'll meet them */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={d} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <motion.path
          d={d}
          fill="none"
          stroke="#ffaa00"
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.2, delay: 0.4, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>

      {shown.map((p, i) => {
        const s = slots[i];
        const on = hover === i;
        return (
          <motion.button
            key={p.key}
            type="button"
            tabIndex={interactive ? 0 : -1}
            onClick={() => onJump(p.stop)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(-1)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(-1)}
            aria-label={`${pad(p.number)} ${p.title}`}
            className="absolute block text-left outline-none"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: mobile && phone ? `min(${s.w}vw, ${phone.maxH * p.aspect}px)` : `min(${s.w}vw, ${MAX_H.desktop * p.aspect}vh)`, zIndex: on ? 20 : 2 + i, x: "-50%", y: "-50%" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: "-30%", rotate: s.r * 3, scale: 0.9 }}
            animate={{ opacity: 1, y: "-50%", rotate: on ? 0 : s.r, scale: on ? 1.06 : 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 18, delay: on || hover >= 0 ? 0 : 0.15 + i * 0.07 }}
          >
            <div className={`relative overflow-hidden rounded-[3px] bg-[#111] shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 transition-[box-shadow] ${on ? "ring-[#ffaa00]" : "ring-white/10"}`}>
              {p.thumb}
            </div>
            <span
              className={`absolute left-0 top-full mt-1.5 flex items-baseline gap-2 whitespace-nowrap text-[10px] md:text-[11px] uppercase tracking-[0.14em] transition-opacity duration-200 ${
                on ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="text-[#ffaa00]">{pad(p.number)}</span>
              <span className="text-white/80">{p.title}</span>
            </span>
            <span className="absolute -top-2 -left-2 grid place-items-center w-6 h-6 rounded-full bg-black border border-[#ffaa00]/60 text-[#ffaa00] text-[9px]">
              {pad(p.number)}
            </span>
          </motion.button>
        );
      })}

      {/* The index */}
      <motion.div
        ref={indexRef}
        className={`absolute z-30 ${mobile ? "left-5 right-5 top-[88px]" : "left-[max(4vw,32px)] top-1/2 -translate-y-1/2 w-[min(34vw,440px)]"}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <p className="text-white/40 text-[10px] md:text-xs uppercase tracking-[0.25em]">The Studio · Index</p>
        <h1 className="mt-3 md:mt-5 text-white font-light leading-[0.95] tracking-tight" style={{ fontSize: mobile ? "clamp(34px, 10vw, 44px)" : "clamp(44px, 4.6vw, 76px)" }}>
          <span className="text-[#ffaa00] font-normal">{total}</span> works,
          <br />
          <span className="italic">one thread.</span>
        </h1>

        <ol className={`${mobile ? "mt-4" : "mt-8"} border-t border-white/10`}>
          {chapters.map((c, i) => (
            <li key={c.label} className="border-b border-white/10">
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => onJump(c.stop)}
                className={`group w-full flex items-baseline gap-3 ${mobile ? "py-1.5" : "py-2.5"} text-[11px] md:text-[13px] uppercase tracking-[0.14em] text-white/60 hover:text-white transition-colors`}
              >
                <span className="text-[#ffaa00]">{pad(i + 1)}</span>
                <span className="whitespace-nowrap">{c.label}</span>
                <span className="flex-1 border-b border-dotted border-white/20 group-hover:border-[#ffaa00]/60 translate-y-[-3px] transition-colors" />
                <span className="text-white/40 group-hover:text-[#ffaa00] transition-colors">{pad(c.count)}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={`${mobile ? "mt-3 gap-x-4 tracking-tight" : "mt-8 gap-x-5"} flex items-center gap-y-2 flex-wrap`}>
          <p className="flex items-center gap-2 text-[#ffaa00] text-[10px] md:text-xs uppercase tracking-[0.16em] md:tracking-[0.22em]">
            Scroll to follow it <ArrowDown size={14} className={reduce ? "" : "animate-bounce"} />
          </p>
          <button
            type="button"
            tabIndex={interactive ? 0 : -1}
            onClick={onGrid}
            className="text-white/40 hover:text-white text-[10px] md:text-xs uppercase tracking-[0.16em] md:tracking-[0.2em] underline underline-offset-4 transition-colors"
          >
            Or see it as a grid
          </button>
        </div>
      </motion.div>
    </div>
  );
});
