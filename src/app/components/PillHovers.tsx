import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useTransform, useMotionTemplate, animate } from "motion/react";

// Hover stories for the hero skill pills. Each pill keeps its label in the layout (so its width never
// changes) and plays a tiny vector scene on top of it, clipped to the pill. Plays once per hover;
// leaving the pill early puts the label straight back. Reduced motion gets the plain label.

const LABEL_FONT = "'IBM Plex Mono', monospace";
const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const draw = (delay = 0, duration = 0.4) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { delay, duration, ease: "easeInOut" }, opacity: { delay, duration: 0.01 } },
});

// One step of a story: a 14px icon and a short word, centred in the pill.
function Step({ icon, word }: { icon: React.ReactNode; word: string }) {
  return (
    <motion.span
      className="absolute inset-0 flex items-center justify-center gap-1.5"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.18, delay: 0.08, ease: "easeOut" } }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.1, ease: "easeIn" } }}
    >
      {icon}
      <span className="text-[10px] text-white/80" style={{ fontFamily: LABEL_FONT }}>
        {word}
      </span>
    </motion.span>
  );
}

const Icon = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <svg viewBox="0 0 24 24" width={14} height={14} className={`shrink-0 overflow-visible ${className}`} {...STROKE}>
    {children}
  </svg>
);

/* ---------------------------------- 0→1 products ---------------------------------- */
// idea (bulb lights up) → design (wireframe drawn, pencil scribbles) → build (code typed) →
// lead (mic talks) → launch (rocket lifts off, and the label rises back in behind it).

const ZERO_TO_ONE = [
  { name: "idea", ms: 700 },
  { name: "design", ms: 850 },
  { name: "build", ms: 850 },
  { name: "lead", ms: 700 },
  { name: "launch", ms: 450 },
  { name: "land", ms: 650 },
] as const;

function Bulb() {
  return (
    <Icon className="text-[#FFD66B]">
      <motion.path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" {...draw(0, 0.35)} />
      <motion.path d="M10 19h4M10.5 21.5h3" {...draw(0.3, 0.15)} />
      {/* Rays flick on once the bulb is drawn */}
      <motion.path
        d="M12 0v-1.5M3.5 3.5l-1-1M20.5 3.5l1-1M1 10H-.5M23 10h1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.4, 1] }}
        transition={{ delay: 0.4, duration: 0.3 }}
      />
    </Icon>
  );
}

function Wireframe() {
  return (
    <Icon>
      <motion.path d="M3 4h18v16H3z" {...draw(0, 0.3)} />
      <motion.path d="M3 8h18" {...draw(0.25, 0.12)} />
      <motion.path d="M6 12h7M6 15.5h4" {...draw(0.35, 0.15)} />
      {/* Pencil scribble across the frame */}
      <motion.path d="M13 17c1.2-2 2-.2 3-1.8s1.4.4 2.6-1.2" className="text-[#7CC4FF]" {...draw(0.45, 0.3)} />
    </Icon>
  );
}

function CodeTyping() {
  const code = "</>";
  return (
    <span className="flex items-center text-[11px] text-[#9BE39B]" style={{ fontFamily: LABEL_FONT }}>
      {code.split("").map((ch, i) => (
        <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 + i * 0.12, duration: 0.01 }}>
          {ch}
        </motion.span>
      ))}
      <motion.span
        className="ml-[1px] inline-block h-[10px] w-[1px] bg-current"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      />
    </span>
  );
}

function Mic() {
  return (
    <Icon>
      <motion.path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" {...draw(0, 0.25)} />
      <motion.path d="M6 11a6 6 0 0 0 12 0M12 17v3.5" {...draw(0.15, 0.2)} />
      {/* Sound waves pulse out while it "talks" */}
      {[0, 1].map((k) => (
        <motion.path
          key={k}
          d={k === 0 ? "M20 7.5c1 1.5 1 4.5 0 6" : "M22.5 5.5c1.8 2.5 1.8 7.5 0 10"}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ delay: 0.25 + k * 0.12, duration: 0.5, repeat: Infinity }}
        />
      ))}
    </Icon>
  );
}

function Rocket({ liftOff }: { liftOff: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      width={14}
      height={14}
      className="shrink-0 overflow-visible"
      {...STROKE}
      initial={{ y: 6, opacity: 0 }}
      animate={liftOff ? { y: -26, opacity: 1 } : { y: 0, opacity: 1, x: [0, -0.6, 0.6, -0.6, 0] }}
      transition={liftOff ? { duration: 0.45, ease: [0.5, 0, 0.9, 0.4] } : { duration: 0.3, x: { duration: 0.3, repeat: Infinity } }}
    >
      <path d="M12 2.5c3 2 4.2 5.6 4.2 9.5L12 16l-4.2-4c0-3.9 1.2-7.5 4.2-9.5z" />
      <path d="M7.8 12 5.5 15.5l3 .3M16.2 12l2.3 3.5-3 .3" />
      <circle cx="12" cy="8.5" r="1.4" />
      {/* Flame flickers under the rocket */}
      <motion.path
        d="M10.8 17.5 12 21.5l1.2-4"
        className="text-[#FF9A4D]"
        animate={{ scaleY: [1, 1.5, 0.9, 1.4], opacity: [0.7, 1, 0.8, 1] }}
        style={{ transformOrigin: "12px 17px" }}
        transition={{ duration: 0.25, repeat: Infinity }}
      />
    </motion.svg>
  );
}

function ZeroToOneScene({ phase }: { phase: string }) {
  return (
    <AnimatePresence>
      {phase === "idea" && <Step key="idea" icon={<Bulb />} word="idea" />}
      {phase === "design" && <Step key="design" icon={<Wireframe />} word="design" />}
      {phase === "build" && <Step key="build" icon={<CodeTyping />} word="build" />}
      {phase === "lead" && <Step key="lead" icon={<Mic />} word="lead" />}
      {(phase === "launch" || phase === "land") && (
        <motion.span key="launch" className="absolute inset-0 flex items-center justify-center gap-1.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <Rocket liftOff={phase === "land"} />
          <motion.span
            className="text-[10px] text-white/80"
            style={{ fontFamily: LABEL_FONT }}
            animate={{ opacity: phase === "land" ? 0 : 1 }}
            transition={{ duration: 0.15 }}
          >
            launch
          </motion.span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------- the other pills -------------------------------- */
// Each plays one short scene ("play"), then the label rises back in ("land").

const playThenLand = (playMs: number) => [
  { name: "play", ms: playMs },
  { name: "land", ms: 500 },
];

// Fades the whole scene out as the label comes back.
function SceneFrame({ phase, children }: { phase: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {phase === "play" && (
        <motion.span
          key="play"
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// graphics: a circle, square and triangle pop in, in print colours, and give a little spin.
function GraphicsScene({ phase }: { phase: string }) {
  const pop = (i: number) => ({
    initial: { scale: 0, rotate: -90 },
    animate: { scale: 1, rotate: 0 },
    transition: { type: "spring" as const, stiffness: 500, damping: 14, delay: 0.08 + i * 0.16 },
  });
  return (
    <SceneFrame phase={phase}>
      <span className="flex items-center gap-2">
        <motion.span {...pop(0)} className="block h-[11px] w-[11px] rounded-full bg-[#FF5FA2]" />
        <motion.span {...pop(1)} className="block h-[10px] w-[10px] bg-[#3EC6FF]" />
        <motion.svg {...pop(2)} viewBox="0 0 12 11" width={12} height={11}>
          <path d="M6 0 12 11H0z" fill="#FFD84D" />
        </motion.svg>
      </span>
    </SceneFrame>
  );
}

// motion: an ease-in-out curve draws itself and a dot rides along it.
const curve = (t: number) => {
  // Cubic bezier P0(4,16) P1(20,16) P2(24,4) P3(40,4)
  const u = 1 - t;
  const x = u ** 3 * 4 + 3 * u ** 2 * t * 20 + 3 * u * t ** 2 * 24 + t ** 3 * 40;
  const y = u ** 3 * 16 + 3 * u ** 2 * t * 16 + 3 * u * t ** 2 * 4 + t ** 3 * 4;
  return { x, y };
};
const CURVE_PTS = Array.from({ length: 16 }, (_, i) => curve(i / 15));

function MotionScene({ phase }: { phase: string }) {
  return (
    <SceneFrame phase={phase}>
      <svg viewBox="0 0 44 20" width={44} height={20} className="overflow-visible">
        <path d="M4 16h36M4 16V3" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" fill="none" />
        <motion.path d="M4 16C20 16 24 4 40 4" fill="none" stroke="#B49CFF" strokeWidth="1.4" strokeLinecap="round" {...draw(0.05, 0.5)} />
        <motion.circle
          r="2.4" fill="white"
          initial={{ cx: 4, cy: 16 }}
          animate={{ cx: CURVE_PTS.map((p) => p.x), cy: CURVE_PTS.map((p) => p.y) }}
          transition={{ delay: 0.5, duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
    </SceneFrame>
  );
}

// 3D: a little wireframe cube tumbles in 3D.
function CubeScene({ phase }: { phase: string }) {
  const s = 10;
  const faces = [
    `translateZ(${s / 2}px)`,
    `rotateY(180deg) translateZ(${s / 2}px)`,
    `rotateY(90deg) translateZ(${s / 2}px)`,
    `rotateY(-90deg) translateZ(${s / 2}px)`,
    `rotateX(90deg) translateZ(${s / 2}px)`,
    `rotateX(-90deg) translateZ(${s / 2}px)`,
  ];
  return (
    <SceneFrame phase={phase}>
      <span style={{ perspective: 60 }}>
        <motion.span
          className="relative block"
          style={{ width: s, height: s, transformStyle: "preserve-3d" }}
          initial={{ rotateX: -25, rotateY: 0 }}
          animate={{ rotateX: [-25, 20, -25], rotateY: [0, 360] }}
          transition={{ duration: 1.3, ease: "easeInOut" }}
        >
          {faces.map((t, i) => (
            <span
              key={i}
              className="absolute inset-0 border border-[#7CC4FF] bg-[#7CC4FF]/10"
              style={{ transform: t }}
            />
          ))}
        </motion.span>
      </span>
    </SceneFrame>
  );
}

// game design: a pixel hero runs in, hops over a block and grabs a coin (+1). Then it hops out of
// the pill onto the top of the AI pill, and from there jumps straight into the game controller icon
// in the header, merging into it: the icon pops and turns the hero's red for 0.8s.

const HERO_RED = "#FF6B6B";
const gameHero: { current: SVGGElement | null } = { current: null };

function PixelHero() {
  return (
    <>
      <rect x="0" y="9" width="6" height="6" fill={HERO_RED} />
      <rect x="1" y="10" width="2" height="2" fill="white" />
      <rect x="0" y="15" width="2" height="2" fill={HERO_RED} />
      <rect x="4" y="15" width="2" height="2" fill={HERO_RED} />
    </>
  );
}

function HeroLeap() {
  type Path = { x: number[]; y: number[] };
  const [path, setPath] = useState<Path | null>(null);
  const [merged, setMerged] = useState(false);
  const W = 6;
  const H = 8; // body + feet, in px at 1x
  const STAND = 1.6; // size while hopping across the pills

  useLayoutEffect(() => {
    const hero = gameHero.current?.getBoundingClientRect();
    const icon = document.querySelector<HTMLElement>("[data-game-icon]");
    const ir = icon?.getBoundingClientRect();
    // Found by its data attribute: the pill's text also holds the screen-reader label "Show AI work",
    // so matching on textContent never finds it.
    const ai = document.querySelector<HTMLElement>('[data-skill="AI"]');
    const ar = ai?.getBoundingClientRect();
    // No header icon on small screens: skip the leap.
    if (!hero || !ir || ir.width === 0 || !ar) return;
    // x/y place the hero's top-left; it scales from its feet (bottom centre).
    const sx = hero.left;
    const sy = hero.top;
    const ax = ar.left + ar.width / 2 - W / 2; // standing on top of the AI pill
    const ay = ar.top - H;
    const cx = ir.left + ir.width / 2 - W / 2; // centred inside the icon circle
    const cy = ir.top + ir.height / 2 + (H * 0.5) / 2 - H;
    setPath({
      x: [sx, (sx + ax) / 2, ax, ax, (ax + cx) / 2, cx],
      y: [sy, Math.min(sy, ay) - 22, ay, ay, Math.max(2, cy - 46), cy],
    });
  }, []);

  // Merging in: the icon pops and takes the hero's colour for 0.8s.
  useEffect(() => {
    if (!merged) return;
    const icon = document.querySelector<HTMLElement>("[data-game-icon]");
    if (!icon) return;
    icon.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
    icon.style.color = HERO_RED;
    icon.style.borderColor = `${HERO_RED}99`;
    icon.style.backgroundColor = `${HERO_RED}26`;
    const reset = () => {
      icon.style.color = "";
      icon.style.borderColor = "";
      icon.style.backgroundColor = "";
    };
    const t = setTimeout(reset, 800);
    return () => {
      clearTimeout(t);
      reset();
    };
  }, [merged]);

  if (!path) return null;
  return createPortal(
    <motion.svg
      aria-hidden
      viewBox="0 9 6 8"
      width={W}
      height={H}
      shapeRendering="crispEdges"
      className="pointer-events-none fixed left-0 top-0 z-[60] overflow-visible"
      style={{ transformOrigin: "50% 100%" }}
      initial={{ x: path.x[0], y: path.y[0], scale: 1, opacity: 1 }}
      animate={{
        x: path.x,
        y: path.y,
        scale: [1, 1.3, STAND, STAND, STAND, 0.5],
        scaleY: [1, 1, 0.75, 1, 1, 1], // little squash when it lands on the AI pill
        opacity: [1, 1, 1, 1, 1, 0],
      }}
      transition={{
        duration: 1.2,
        times: [0, 0.18, 0.36, 0.5, 0.74, 1],
        ease: ["easeOut", "easeIn", "linear", "easeOut", "easeIn"],
      }}
      onAnimationComplete={() => setMerged(true)}
    >
      <PixelHero />
    </motion.svg>,
    document.body,
  );
}

function GameScene({ phase }: { phase: string }) {
  return (
    <>
    {phase === "leap" && <HeroLeap />}
    <SceneFrame phase={phase}>
      <svg viewBox="0 0 60 20" width={60} height={20} className="overflow-visible" shapeRendering="crispEdges">
        <path d="M0 17.5h60" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
        <rect x="27" y="12" width="5" height="5" fill="#C98B4F" />
        <motion.g
          ref={(el) => {
            gameHero.current = el;
          }}
          initial={{ x: -6, y: 0 }}
          animate={{ x: [-6, 18, 29, 40, 46], y: [0, 0, -9, 0, 0] }}
          transition={{ duration: 1.1, times: [0, 0.35, 0.6, 0.85, 1], ease: "easeInOut" }}
        >
          <PixelHero />
        </motion.g>
        {/* Coin, collected at the top of the jump */}
        <motion.circle
          cx="32" cy="4" r="2.5" fill="#FFD84D"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: [1, 1, 0], scale: [1, 1, 1.8] }}
          transition={{ duration: 0.75, times: [0, 0.85, 1] }}
        />
        <motion.text
          x="36" y="6" fontSize="7" fill="#FFD84D" style={{ fontFamily: LABEL_FONT }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: [0, 1, 1, 0], y: [6, 2, 0, -2] }}
          transition={{ delay: 0.62, duration: 0.6 }}
        >
          +1
        </motion.text>
      </svg>
    </SceneFrame>
    </>
  );
}

// AI: a sparkle bursts in and twinkles, with two small ones orbiting it.
function AIScene({ phase }: { phase: string }) {
  const star = "M12 0c.9 6.6 5.4 11.1 12 12-6.6.9-11.1 5.4-12 12-.9-6.6-5.4-11.1-12-12C6.6 11.1 11.1 6.6 12 0z";
  return (
    <SceneFrame phase={phase}>
      <span className="relative block h-[14px] w-[14px]">
        <motion.svg
          viewBox="0 0 24 24" width={14} height={14} className="absolute inset-0"
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: [0, 1.25, 1], rotate: [-120, 0, 90] }}
          transition={{ duration: 1.1, times: [0, 0.35, 1], ease: "easeOut" }}
        >
          <defs>
            <linearGradient id="ai-pill-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#B49CFF" />
              <stop offset="1" stopColor="#7CC4FF" />
            </linearGradient>
          </defs>
          <path d={star} fill="url(#ai-pill-grad)" />
        </motion.svg>
        {[
          { x: -8, y: -4, d: 0.25 },
          { x: 10, y: 6, d: 0.45 },
        ].map((p, i) => (
          <motion.svg
            key={i} viewBox="0 0 24 24" width={5} height={5} className="absolute"
            style={{ left: 4.5 + p.x, top: 4.5 + p.y }}
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1, 0, 1, 0] }}
            transition={{ delay: p.d, duration: 0.8 }}
          >
            <path d={star} fill="white" />
          </motion.svg>
        ))}
      </span>
    </SceneFrame>
  );
}

// UX: a tiny screen draws itself as a grey wireframe, snaps into a finished, coloured design,
// and a cursor taps its button.
function UIUXScene({ phase }: { phase: string }) {
  const HIFI = 0.8; // s when the wireframe turns into the finished UI
  const TAP = 1.2; // s when the cursor presses the button
  const fadeIn = (delay: number) => ({ initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay, duration: 0.15 } });
  const wire = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: [0, 1, 1, 0] },
    transition: { delay, duration: HIFI - delay + 0.2, times: [0, 0.2, 0.75, 1] },
  });
  const WIRE = { fill: "none", stroke: "rgba(255,255,255,0.45)", strokeWidth: 0.7, strokeDasharray: "1.4 1" } as const;
  return (
    <SceneFrame phase={phase}>
      <span className="relative block h-[18px] w-[30px]">
        <svg viewBox="0 0 30 18" width={30} height={18} className="absolute inset-0 overflow-visible">
          {/* Screen frame and its title bar */}
          <motion.rect x="0.5" y="0.5" width="29" height="17" rx="2.5" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.7)" strokeWidth="0.9" {...draw(0, 0.35)} />
          <motion.path d="M0.5 4.5h29" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" {...draw(0.2, 0.2)} />
          {[3, 5.2, 7.4].map((cx, i) => (
            <motion.circle key={i} cx={cx} cy="2.5" r="0.7" fill="rgba(255,255,255,0.6)" {...fadeIn(0.3 + i * 0.04)} />
          ))}

          {/* Wireframe: image placeholder with a cross, two text lines, a button outline */}
          <motion.g {...wire(0.4)}>
            <rect x="3" y="6.8" width="9" height="8" rx="1" {...WIRE} />
            <path d="M3 6.8l9 8M12 6.8l-9 8" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
          </motion.g>
          <motion.g {...wire(0.5)}>
            <path d="M14.5 8h11.5M14.5 10.3h8" {...WIRE} />
          </motion.g>
          <motion.g {...wire(0.6)}>
            <rect x="14.5" y="12.2" width="9" height="3" rx="1.5" {...WIRE} />
          </motion.g>

          {/* Finished UI: coloured image, solid text, a real button */}
          <defs>
            <linearGradient id="uiux-pill-img" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FF5FA2" />
              <stop offset="1" stopColor="#7CC4FF" />
            </linearGradient>
          </defs>
          <motion.rect
            x="3" y="6.8" width="9" height="8" rx="1" fill="url(#uiux-pill-img)"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: HIFI, type: "spring", stiffness: 500, damping: 18 }}
            style={{ transformOrigin: "7.5px 10.8px" }}
          />
          <motion.path
            d="M14.5 8h11.5M14.5 10.3h8" stroke="white" strokeWidth="1.1" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{ delay: HIFI + 0.08, duration: 0.25 }}
          />
          <motion.rect
            x="14.5" y="12.2" width="9" height="3" rx="1.5"
            initial={{ opacity: 0, scale: 0.6, fill: "#0D99FF" }}
            animate={{ opacity: 1, scale: [0.6, 1, 1, 0.8, 1], fill: ["#0D99FF", "#0D99FF", "#0D99FF", "#5CC0FF", "#0D99FF"] }}
            transition={{ delay: HIFI + 0.15, duration: TAP - HIFI + 0.1, times: [0, 0.3, 0.68, 0.8, 1] }}
            style={{ transformOrigin: "19px 13.7px" }}
          />
          {/* Tap ripple */}
          <motion.circle
            cx="19" cy="13.7" r="2" fill="none" stroke="#0D99FF" strokeWidth="0.7"
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: [0.9, 0], scale: [1, 2.6] }}
            transition={{ delay: TAP, duration: 0.4, ease: "easeOut" }}
            style={{ transformOrigin: "19px 13.7px" }}
          />
        </svg>
        {/* The cursor */}
        <motion.svg
          viewBox="0 0 12 14" width={7} height={8.2} className="absolute left-0 top-0 overflow-visible"
          initial={{ x: 34, y: 18, opacity: 0 }}
          animate={{ x: [34, 34, 20, 20, 21], y: [18, 18, 13, 13, 14], opacity: [0, 0, 1, 1, 1], scale: [1, 1, 1, 0.8, 1] }}
          transition={{ duration: TAP + 0.25, times: [0, (HIFI + 0.05) / (TAP + 0.25), (TAP - 0.05) / (TAP + 0.25), (TAP + 0.05) / (TAP + 0.25), 1], ease: "easeOut" }}
        >
          <path d="M1 1 1 11.5 3.9 8.8 5.9 13 7.7 12.2 5.8 8.1 9.8 8.1Z" fill="white" stroke="#141414" strokeWidth="1" strokeLinejoin="round" />
        </motion.svg>
      </span>
    </SceneFrame>
  );
}

type Story = {
  steps: readonly { name: string; ms: number }[];
  Scene: (p: { phase: string }) => JSX.Element;
  textBackOn: string;
};

const STORIES: Record<string, Story> = {
  "UX": { steps: playThenLand(1800), Scene: UIUXScene, textBackOn: "land" },
  "0→1 products": { steps: ZERO_TO_ONE, Scene: ZeroToOneScene, textBackOn: "land" },
  graphics: { steps: playThenLand(1200), Scene: GraphicsScene, textBackOn: "land" },
  motion: { steps: playThenLand(1400), Scene: MotionScene, textBackOn: "land" },
  "3D": { steps: playThenLand(1400), Scene: CubeScene, textBackOn: "land" },
  "game design": {
    steps: [
      { name: "play", ms: 1200 },
      { name: "leap", ms: 2300 },
    ],
    Scene: GameScene,
    textBackOn: "leap",
  },
  AI: { steps: playThenLand(1250), Scene: AIScene, textBackOn: "land" },
};

/* --------------------------------------------------------------------------------- */

/* ---------------------------------- interaction ---------------------------------- */
// The word is borrowed from the intro line above it. For each letter of "interaction", a blue
// Figma-style prototype connector shoots up from its slot in the pill to a matching letter in the
// intro, selects it, and reels a copy of it down. The copy shrinks as it travels and lands in the
// pill in the pill's own type. The intro text itself never changes.

const CONNECTOR = "#0D99FF";
const STAGGER = 0.11; // s between letters
const REACH = 0.2; // s for the connector to reach up
const REEL = 0.6; // s for the letter to travel down

type Rect = { x: number; y: number; w: number; h: number };
type Flight = { i: number; ch: string; from: Rect; to: Rect; font: string; size: number; toSize: number; color: string };

const rectOf = (r: DOMRect): Rect => ({ x: r.left, y: r.top, w: r.width, h: r.height });

// Every letter of the intro, with its position on screen.
function introLetters(): { ch: string; rect: Rect }[] {
  const intro = document.querySelector("[data-hero-intro]");
  if (!intro) return [];
  const out: { ch: string; rect: Rect }[] = [];
  const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let k = 0; k < text.length; k++) {
      if (!/[a-z]/i.test(text[k])) continue;
      range.setStart(node, k);
      range.setEnd(node, k + 1);
      const r = range.getBoundingClientRect();
      if (r.width > 0) out.push({ ch: text[k].toLowerCase(), rect: rectOf(r) });
    }
  }
  return out;
}

// One borrowed letter: connector reaches up, then the letter is reeled down into its slot.
function Flyer({ f, delay, onLand }: { f: Flight; delay: number; onLand: (i: number) => void }) {
  const reach = useMotionValue(0);
  const p = useMotionValue(0);
  const scale = f.toSize / f.size;
  const endX = f.to.x + (f.to.w - f.from.w * scale) / 2;
  const endY = f.to.y + (f.to.h - f.from.h * scale) / 2;

  useEffect(() => {
    let live = true;
    const run = async () => {
      await animate(reach, 1, { duration: REACH, delay, ease: "easeOut" });
      if (!live) return;
      await animate(p, 1, { duration: REEL, ease: [0.55, 0, 0.25, 1] });
      if (live) onLand(f.i);
    };
    run();
    return () => {
      live = false;
    };
  }, [delay, f.i, onLand, p, reach]);

  const x = useTransform(p, (v) => f.from.x + (endX - f.from.x) * v);
  // A little hop up before it drops, so it reads as being yanked off the line.
  const y = useTransform(p, (v) => f.from.y + (endY - f.from.y) * v - Math.sin(v * Math.PI) * 14);
  const s = useTransform(p, (v) => 1 + (scale - 1) * v);
  const opacity = useTransform(p, [0, 0.02, 0.9, 1], [0, 1, 1, 0]);
  const selectOpacity = useTransform([reach, p], ([r, v]: number[]) => r * (1 - Math.min(1, v * 3)));

  // Connector: starts at the top of the slot in the pill, ends at the bottom of the travelling letter.
  const ax = f.to.x + f.to.w / 2;
  const ay = f.to.y - 1;
  const bx = useTransform([x, s], ([X, S]: number[]) => X + (f.from.w * S) / 2);
  const by = useTransform([y, s], ([Y, S]: number[]) => Y + f.from.h * S + 1);
  const d = useTransform([bx, by], ([BX, BY]: number[]) => {
    const k = Math.max(8, (ay - BY) * 0.45);
    return `M${ax} ${ay}C${ax} ${ay - k} ${BX} ${BY + k} ${BX} ${BY}`;
  });
  const arrow = useTransform([bx, by], ([BX, BY]: number[]) => `M${BX - 2.6} ${BY + 3.4}L${BX} ${BY}L${BX + 2.6} ${BY + 3.4}Z`);
  const lineOpacity = useTransform(p, [0, 0.85, 1], [1, 1, 0]);

  return (
    <>
      <svg className="pointer-events-none fixed inset-0 z-[60] h-full w-full overflow-visible" aria-hidden>
        {/* Selection box on the letter being borrowed */}
        <motion.rect
          x={f.from.x - 1.5} y={f.from.y} width={f.from.w + 3} height={f.from.h}
          fill="none" stroke={CONNECTOR} strokeWidth={1}
          style={{ opacity: selectOpacity }}
        />
        <motion.g style={{ opacity: lineOpacity }}>
          <motion.path d={d} fill="none" stroke={CONNECTOR} strokeWidth={1.25} strokeLinecap="round" style={{ pathLength: reach }} />
          <motion.circle cx={ax} cy={ay} r={2} fill={CONNECTOR} stroke="#000" strokeWidth={0.75} style={{ opacity: reach }} />
          <motion.path d={arrow} fill={CONNECTOR} style={{ opacity: reach }} />
        </motion.g>
      </svg>
      <motion.span
        className="pointer-events-none fixed left-0 top-0 z-[60] whitespace-pre"
        style={{
          x, y, scale: s, opacity,
          transformOrigin: "0 0",
          fontFamily: f.font,
          fontSize: f.size,
          lineHeight: `${f.from.h}px`,
          color: f.color,
        }}
      >
        {f.ch}
      </motion.span>
    </>
  );
}

function ConnectorWord({ word, play }: { word: string; play: number }) {
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [landed, setLanded] = useState<Set<number> | null>(null);

  useEffect(() => {
    if (!play) return;
    const intro = document.querySelector("[data-hero-intro]");
    const pool = introLetters();
    if (!intro || !pool.length) return;
    const cs = getComputedStyle(intro);
    const used = new Set<number>();
    const next: Flight[] = [];
    word.split("").forEach((ch, i) => {
      const slot = letterRefs.current[i];
      if (!slot) return;
      // Pick the matching letter nearest to the same relative spot along the intro, so the
      // letters come from all over the line rather than all from the first word.
      const goal = (i / Math.max(1, word.length - 1)) * (pool.length - 1);
      let best = -1;
      pool.forEach((l, k) => {
        if (l.ch !== ch.toLowerCase() || used.has(k)) return;
        if (best === -1 || Math.abs(k - goal) < Math.abs(best - goal)) best = k;
      });
      if (best === -1) return;
      used.add(best);
      next.push({
        i, ch: pool[best].ch, from: pool[best].rect, to: rectOf(slot.getBoundingClientRect()),
        font: cs.fontFamily, size: parseFloat(cs.fontSize), toSize: parseFloat(getComputedStyle(slot).fontSize), color: cs.color,
      });
    });
    setLanded(new Set(word.split("").map((_, i) => i).filter((i) => !next.some((f) => f.i === i))));
    setFlights(next);
  }, [play, word]);

  const onLand = useRef((i: number) => {
    setLanded((prev) => {
      const s = new Set(prev ?? []);
      s.add(i);
      return s;
    });
  }).current;

  // Once every letter is home, clear the overlay.
  useEffect(() => {
    if (landed && landed.size === word.length && flights.length) {
      const t = setTimeout(() => setFlights([]), 50);
      return () => clearTimeout(t);
    }
  }, [landed, word.length, flights.length]);

  return (
    <span className="relative inline-flex" style={{ fontFamily: LABEL_FONT }}>
      {word.split("").map((ch, i) => {
        const here = !landed || landed.has(i);
        return (
          <motion.span
            key={i}
            ref={(el) => {
              letterRefs.current[i] = el;
            }}
            className="inline-block"
            initial={false}
            animate={here ? { opacity: 1, scale: [1.3, 1] } : { opacity: 0, scale: 1 }}
            transition={{ duration: here ? 0.25 : 0.12, ease: "easeOut" }}
          >
            {ch}
          </motion.span>
        );
      })}
      {flights.length > 0 &&
        createPortal(
          <>
            {flights.map((f, k) => (
              <Flyer key={`${play}-${f.i}`} f={f} delay={0.05 + k * STAGGER} onLand={onLand} />
            ))}
          </>,
          document.body,
        )}
    </span>
  );
}

/* ----------------------------------- research ----------------------------------- */
// A flashlight: on hover the word goes dark and blurry, and only a small clear circle around the
// pointer shows it sharp, so you have to "search" across the pill to read it.

const LENS = 13; // px radius of the clear circle

function SpotlightWord({ word, hovered }: { word: string; hovered: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);

  useEffect(() => {
    const pill = ref.current?.closest("li");
    const text = ref.current;
    if (!pill || !text) return;
    const move = (e: PointerEvent) => {
      const r = text.getBoundingClientRect();
      mx.set(e.clientX - r.left);
      my.set(e.clientY - r.top);
    };
    pill.addEventListener("pointermove", move);
    pill.addEventListener("pointerenter", move);
    return () => {
      pill.removeEventListener("pointermove", move);
      pill.removeEventListener("pointerenter", move);
    };
  }, [mx, my]);

  const mask = useMotionTemplate`radial-gradient(circle ${LENS}px at ${mx}px ${my}px, #000 55%, transparent 100%)`;
  const ringX = useTransform(mx, (v) => v - LENS);
  const ringY = useTransform(my, (v) => v - LENS);

  return (
    <span ref={ref} className="relative inline-block" style={{ fontFamily: LABEL_FONT }}>
      {/* The word everyone sees, which goes dark and soft on hover */}
      <motion.span
        className="inline-block"
        initial={false}
        animate={hovered ? { opacity: 0.25, filter: "blur(2.5px)" } : { opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.25 }}
      >
        {word}
      </motion.span>
      {/* A sharp, brighter copy, visible only inside the lens around the pointer */}
      <AnimatePresence>
        {hovered && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-visible"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.span
              className="absolute inset-0 text-white"
              style={{ WebkitMaskImage: mask, maskImage: mask }}
            >
              {word}
            </motion.span>
            {/* Faint lens rim, standing in for the hidden cursor */}
            <motion.span
              className="absolute left-0 top-0 rounded-full border border-white/25 bg-white/[0.04]"
              style={{ width: LENS * 2, height: LENS * 2, x: ringX, y: ringY }}
            />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

const CONNECTED = new Set(["interaction"]);

export function PillContent({ item, hovered }: { item: string; hovered: boolean }) {
  const reduceMotion = useReducedMotion();
  // Connector words replay each time the pointer arrives.
  const [play, setPlay] = useState(0);
  useEffect(() => {
    if (hovered && !reduceMotion && CONNECTED.has(item)) setPlay((n) => n + 1);
  }, [hovered, reduceMotion, item]);
  if (CONNECTED.has(item)) return <ConnectorWord word={item} play={play} />;
  if (item === "research" && !reduceMotion) return <SpotlightWord word={item} hovered={hovered} />;
  return <StoryContent item={item} hovered={hovered} />;
}

function StoryContent({ item, hovered }: { item: string; hovered: boolean }) {
  const reduceMotion = useReducedMotion();
  const story = reduceMotion ? undefined : STORIES[item];
  const [step, setStep] = useState(-1);

  // Start on hover; leaving early resets to the label.
  useEffect(() => {
    if (!story) return;
    if (hovered) setStep((s) => (s === -1 ? 0 : s));
    else setStep(-1);
  }, [hovered, story]);

  // Walk the steps; after the last one, rest on the label until the next hover.
  useEffect(() => {
    if (!story || step < 0) return;
    const t = setTimeout(() => setStep(step + 1 < story.steps.length ? step + 1 : -2), story.steps[step].ms);
    return () => clearTimeout(t);
  }, [step, story]);

  // A finished story waits for the pointer to leave before it can play again.
  useEffect(() => {
    if (step === -2 && !hovered) setStep(-1);
  }, [step, hovered]);

  const phase = story && step >= 0 ? story.steps[step].name : "";
  const showLabel = !phase || phase === story?.textBackOn;

  return (
    <>
      <motion.span
        className="inline-block"
        style={{ fontFamily: LABEL_FONT }}
        initial={false}
        animate={showLabel ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        transition={showLabel && phase ? { duration: 0.35, ease: "easeOut", delay: 0.15 } : { duration: 0.15 }}
      >
        {item}
      </motion.span>
      {story && (
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-full text-white/90">
          <story.Scene phase={phase} />
        </span>
      )}
    </>
  );
}
