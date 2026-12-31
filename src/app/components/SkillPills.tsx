import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { PillContent } from "./PillHovers";
import { useCursor } from "../contexts/CursorContext";

// Hero skill pills with a small designer joke: they sit in a straight row but with tiny spacing and
// padding flaws. A Figma-style redline overlay measures them and they snap to an even 8px rhythm,
// except one pill that is still 2px off. The overlay fades out, and two seconds later a small redline
// pops back around just that pill, flags its two gaps and nudges it home. About six seconds, once
// per page load (a full refresh replays it; coming back to Home inside the site does not).
// Reduced motion skips straight to the tidy state with no overlay.

export const SKILLS = ["UX", "0→1 products", "interaction", "graphics", "research", "motion", "3D", "game design", "AI"];

// Hand-picked small flaws, one per pill: a pixel or two of drift and slightly uneven side padding.
const MESSY = [
  { x: 0, px: 11 },
  { x: 2, px: 13 },
  { x: -1, px: 12 },
  { x: 3, px: 10 },
  { x: 1, px: 13 },
  { x: -2, px: 12 },
  { x: 2, px: 11 },
  { x: 0, px: 14 },
  { x: 1, px: 11 },
];
const TIDY = { x: 0, px: 12 };
// The one pill that is still off after the first pass, fixed on its own a beat later.
const STRAGGLER = 6;
const STRAGGLER_OFF = { x: -2, px: 12 };

const RED = "#FF3D6E";
const LABEL_FONT = "'IBM Plex Mono', monospace";

type Stage = "messy" | "measure" | "snap" | "rest" | "recheck" | "fix" | "done";
// Timeline, in ms after the previous step: measure, snap, hide the redlines with one pill still off,
// bring a small redline back to it two seconds later, fix it, clear.
const NEXT: Partial<Record<Stage, { to: Stage; after: number }>> = {
  messy: { to: "measure", after: 700 },
  measure: { to: "snap", after: 700 },
  snap: { to: "rest", after: 900 },
  rest: { to: "recheck", after: 2000 },
  recheck: { to: "fix", after: 700 },
  fix: { to: "done", after: 700 },
};
// Module-level, so it survives client-side navigation but resets on a real page load.
let introPlayed = false;

type Box = { left: number; top: number; width: number; height: number };

const toPad = (p: { px: number }) => ({ paddingLeft: p.px, paddingRight: p.px });

function Label({ x, y, flag, children }: { x: number; y: number; flag?: boolean; children: React.ReactNode }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
      <motion.div
        animate={flag ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={flag ? { duration: 0.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
        className="rounded-[3px] px-1 text-[9px] leading-[13px] text-white tabular-nums whitespace-nowrap"
        style={{ background: RED, fontFamily: LABEL_FONT }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// One measured gap between two neighbouring pills: a red line and, optionally, its size in px.
function Gap({ a, b, showLabel, flag }: { a?: Box; b?: Box; showLabel: boolean; flag?: boolean }) {
  if (!a || !b || Math.abs(a.top - b.top) > a.height) return null; // next pill wrapped to a new row
  const x1 = a.left + a.width;
  const gap = b.left - x1;
  const y = (Math.max(a.top, b.top) + Math.min(a.top + a.height, b.top + b.height)) / 2;
  return (
    <>
      <div className="absolute h-px" style={{ left: x1, top: y, width: Math.max(gap, 0), background: RED }} />
      {showLabel && (
        <Label x={x1 + gap / 2} y={Math.min(a.top, b.top) - 11} flag={flag && Math.round(gap) !== 8}>
          {Math.round(gap)}
        </Label>
      )}
    </>
  );
}

// The pills also filter the works grid below: exactly one is selected at a time.
export function SkillPills({ selected, onSelect }: { selected: string; onSelect: (skill: string) => void }) {
  const reduceMotion = useReducedMotion();
  // The intro plays once per page load: a full refresh replays it, but coming back to Home from
  // another page in the site shows the pills already tidy.
  const [stage, setStage] = useState<Stage>(() => (reduceMotion || introPlayed ? "done" : "messy"));
  useEffect(() => {
    introPlayed = true;
  }, []);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [hovered, setHovered] = useState(-1);
  // The round custom cursor would sit right on top of a pill's hover scene, so it steps aside.
  const { setHideCursor } = useCursor();
  const listRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Walk the timeline in NEXT.
  useEffect(() => {
    if (reduceMotion) {
      setStage("done");
      return;
    }
    // Each step is scheduled only once the previous one has rendered, so a throttled background
    // tab can never squash several steps into one frame.
    const step = NEXT[stage];
    if (!step) return;
    const t = setTimeout(() => setStage(step.to), step.after);
    return () => clearTimeout(t);
  }, [stage, reduceMotion]);

  // While the overlay is up, read the pills' live positions every frame so the numbers follow them.
  const fullOverlay = stage === "measure" || stage === "snap";
  // The second pass: a small redline comes back around the one pill still off, then fixes it.
  const localOverlay = stage === "recheck" || stage === "fix";
  const showOverlay = fullOverlay || localOverlay;
  useLayoutEffect(() => {
    if (!showOverlay) return;
    let raf = 0;
    const read = () => {
      const list = listRef.current;
      if (list) {
        const origin = list.getBoundingClientRect();
        setBoxes(
          itemRefs.current.map((el) => {
            const r = el?.getBoundingClientRect();
            return r
              ? { left: r.left - origin.left, top: r.top - origin.top, width: r.width, height: r.height }
              : { left: 0, top: 0, width: 0, height: 0 };
          }),
        );
      }
      raf = requestAnimationFrame(read);
    };
    read();
    return () => cancelAnimationFrame(raf);
  }, [showOverlay]);

  const tidy = stage !== "messy" && stage !== "measure";
  const allFixed = stage === "fix" || stage === "done";
  const first = boxes[0];

  return (
    <ul ref={listRef} className="relative flex flex-wrap items-center gap-2 mb-12" aria-label="Filter my work by skill">
      {SKILLS.map((item, i) => {
        const target = reduceMotion
          ? TIDY
          : !tidy
            ? MESSY[i % MESSY.length]
            : i === STRAGGLER && !allFixed
              ? STRAGGLER_OFF
              : TIDY;
        // The last fix gets a bouncier spring so it reads as a little "boop" into place.
        const transition =
          i === STRAGGLER && stage === "fix"
            ? { type: "spring" as const, stiffness: 700, damping: 12 }
            : { type: "spring" as const, stiffness: 520, damping: 26, delay: tidy ? i * 0.025 : 0 };
        return (
          <motion.li
            key={item}
            data-snow
            data-skill={item}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            initial={false}
            animate={{ x: target.x, ...toPad(target) }}
            style={reduceMotion ? toPad(TIDY) : undefined}
            transition={transition}
            onMouseEnter={() => {
              setHovered(i);
              setHideCursor(true);
            }}
            onMouseLeave={() => {
              setHovered((h) => (h === i ? -1 : h));
              setHideCursor(false);
            }}
            className={`relative rounded-full border backdrop-blur-md py-1 text-xs whitespace-nowrap transition-colors duration-200 ${
              item === selected
                ? "border-white/60 bg-white/[0.14] text-white"
                : "border-white/10 bg-[#141414]/60 text-[#8C8C8C] hover:text-[#D9D9D9] hover:border-white/25"
            }`}
          >
            <span aria-hidden="true">
              <PillContent item={item} hovered={hovered === i} />
            </span>
            {/* The whole pill is the button; the label above is drawn by PillContent */}
            <button
              type="button"
              aria-pressed={item === selected}
              onClick={() => onSelect(item)}
              className="absolute inset-0 rounded-full cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="sr-only">{`Show ${item} work`}</span>
            </button>
            {/* Selection box that follows the pill */}
            <AnimatePresence>
              {(fullOverlay || (localOverlay && i === STRAGGLER)) && (
                <motion.span
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute -inset-px rounded-full"
                  style={{ boxShadow: `0 0 0 1px ${RED}` }}
                />
              )}
            </AnimatePresence>
          </motion.li>
        );
      })}

      {/* Redline overlay: guides along the first pill, its height, and every gap on the same row */}
      <AnimatePresence>
        {fullOverlay && first && (
          <motion.div
            key="full"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none absolute inset-0"
          >
            {[first.top, first.top + first.height].map((y, k) => (
              <div
                key={k}
                className="absolute -left-4 -right-4 border-t border-dashed"
                style={{ top: y, borderColor: `${RED}99` }}
              />
            ))}
            <div
              className="absolute w-px"
              style={{ left: first.left - 8, top: first.top, height: first.height, background: RED }}
            />
            <div className="absolute -translate-x-full pr-1" style={{ left: first.left - 10, top: first.top + first.height / 2 - 6.5 }}>
              <div
                className="rounded-[3px] px-1 text-[9px] leading-[13px] text-white tabular-nums"
                style={{ background: RED, fontFamily: LABEL_FONT }}
              >
                {Math.round(first.height)}
              </div>
            </div>
            {boxes.slice(0, -1).map((a, i) => (
              <Gap
                key={i}
                a={a}
                b={boxes[i + 1]}
                // Numbers only on the first row, set above it, so they never land on a wrapped row
                showLabel={Math.abs(a.top - first.top) < first.height}
              />
            ))}
          </motion.div>
        )}

        {/* Second pass: short guides and the two gaps around the straggler only */}
        {localOverlay && boxes[STRAGGLER] && (
          <motion.div
            key="local"
            aria-hidden
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0"
          >
            {(() => {
              const s = boxes[STRAGGLER];
              const prev = boxes[STRAGGLER - 1];
              const next = boxes[STRAGGLER + 1];
              const l = prev && Math.abs(prev.top - s.top) < s.height ? prev.left + prev.width - 14 : s.left - 14;
              const r = next && Math.abs(next.top - s.top) < s.height ? next.left + 14 : s.left + s.width + 14;
              return [s.top, s.top + s.height].map((y, k) => (
                <div
                  key={k}
                  className="absolute border-t border-dashed"
                  style={{ top: y, left: l, width: r - l, borderColor: `${RED}99` }}
                />
              ));
            })()}
            {[STRAGGLER - 1, STRAGGLER].map((i) => (
              <Gap key={i} a={boxes[i]} b={boxes[i + 1]} showLabel flag={stage === "recheck"} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </ul>
  );
}
