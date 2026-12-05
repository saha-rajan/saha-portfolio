import { lazy, Suspense, useEffect, useState, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCursor } from "../contexts/CursorContext";
import { CaseStudyNav } from "../components/CaseStudyNav";

// The 3D emotion objects only load on wide screens; phones get light stills instead
const Aura3DEmotionObject = lazy(() => import("../components/Aura3DEmotionObject"));
import emotionPinkUrl from "../../assets/aura_emotion_pink_v2.glb?url";
import emotionGreenUrl from "../../assets/emotion 2aura.glb?url";
import emotionOrangeUrl from "../../assets/emotion 3 aura.glb?url";
import emotionPurpleUrl from "../../assets/aura emotion 4.glb?url";
import stillStressed from "../../assets/aura/state-stressed.webp";
import stillInFlow from "../../assets/aura/state-inflow.webp";
import stillOpen from "../../assets/aura/state-open.webp";
// The recharging model has no large still, so it simply shows nothing while loading
const stillNone = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// Presence state icons from the app
import iconStressed from "../../assets/aura_icon_stressed.png";
import iconRecharging from "../../assets/aura_icon_recharging.png";
import iconInFlow from "../../assets/aura_icon_inflow.png";
import iconDraining from "../../assets/aura_icon_draining.png";
import iconOpen from "../../assets/aura_icon_open.png";
import iconInvisible from "../../assets/aura_icon_invisible.png";
import iconTransitioning from "../../assets/aura_icon_transitioning.png";

// App screens, cut out of their device mockups at full export resolution (WebP).
// Each comes in two sizes: the full export and a 480px copy for phones
import radarLg from "../../assets/aura/aura-radar.webp";
import radarSm from "../../assets/aura/aura-radar-480.webp";
import laurenLg from "../../assets/aura/aura-lauren.webp";
import laurenSm from "../../assets/aura/aura-lauren-480.webp";
import priyaLg from "../../assets/aura/aura-priya.webp";
import priyaSm from "../../assets/aura/aura-priya-480.webp";
import noteLg from "../../assets/aura/aura-note.webp";
import noteSm from "../../assets/aura/aura-note-480.webp";
import contextLg from "../../assets/aura/aura-context.webp";
import contextSm from "../../assets/aura/aura-context-480.webp";
import slackLg from "../../assets/aura/aura-slack.webp";
import slackSm from "../../assets/aura/aura-slack-480.webp";
import walkLg from "../../assets/aura/aura-walk.webp";
import walkSm from "../../assets/aura/aura-walk-480.webp";
import timerLg from "../../assets/aura/aura-timer.webp";
import timerSm from "../../assets/aura/aura-timer-480.webp";
import choiceLg from "../../assets/aura/aura-choice.webp";
import choiceSm from "../../assets/aura/aura-choice-480.webp";
import signalsLg from "../../assets/aura/aura-signals.webp";
import signalsSm from "../../assets/aura/aura-signals-480.webp";
import presenceLg from "../../assets/aura/aura-presence.webp";
import presenceSm from "../../assets/aura/aura-presence-480.webp";
import peopleLg from "../../assets/aura/aura-people.webp";
import peopleSm from "../../assets/aura/aura-people-480.webp";
import mydayLg from "../../assets/aura/aura-myday.webp";
import mydaySm from "../../assets/aura/aura-myday-480.webp";
import patternsLg from "../../assets/aura/aura-patterns.webp";
import patternsSm from "../../assets/aura/aura-patterns-480.webp";

// Storyboards, one aspect for every panel
import s11 from "../../assets/aura/aura-s1-1.webp";
import s11s from "../../assets/aura/aura-s1-1-360.webp";
import s12 from "../../assets/aura/aura-s1-2.webp";
import s12s from "../../assets/aura/aura-s1-2-360.webp";
import s13 from "../../assets/aura/aura-s1-3.webp";
import s13s from "../../assets/aura/aura-s1-3-360.webp";
import s21 from "../../assets/aura/aura-s2-1.webp";
import s21s from "../../assets/aura/aura-s2-1-360.webp";
import s22 from "../../assets/aura/aura-s2-2.webp";
import s22s from "../../assets/aura/aura-s2-2-360.webp";
import s23 from "../../assets/aura/aura-s2-3.webp";
import s23s from "../../assets/aura/aura-s2-3-360.webp";
import s31 from "../../assets/aura/aura-s3-1.webp";
import s31s from "../../assets/aura/aura-s3-1-360.webp";
import s32 from "../../assets/aura/aura-s3-2.webp";
import s32s from "../../assets/aura/aura-s3-2-360.webp";
import s33 from "../../assets/aura/aura-s3-3.webp";
import s33s from "../../assets/aura/aura-s3-3-360.webp";

type Screen = { lg: string; sm: string };
const scrRadar: Screen = { lg: radarLg, sm: radarSm };
const scrLauren: Screen = { lg: laurenLg, sm: laurenSm };
const scrPriya: Screen = { lg: priyaLg, sm: priyaSm };
const scrNote: Screen = { lg: noteLg, sm: noteSm };
const scrContext: Screen = { lg: contextLg, sm: contextSm };
const scrSlack: Screen = { lg: slackLg, sm: slackSm };
const scrWalk: Screen = { lg: walkLg, sm: walkSm };
const scrTimer: Screen = { lg: timerLg, sm: timerSm };
const scrChoice: Screen = { lg: choiceLg, sm: choiceSm };
const scrSignals: Screen = { lg: signalsLg, sm: signalsSm };
const scrPresence: Screen = { lg: presenceLg, sm: presenceSm };
const scrPeople: Screen = { lg: peopleLg, sm: peopleSm };
const scrMyDay: Screen = { lg: mydayLg, sm: mydaySm };
const scrPatterns: Screen = { lg: patternsLg, sm: patternsSm };

// Aura's own colours, taken from the app
const CORAL = "#FF6B50";
const CREAM = "#FBF5F0";
const INK = "#26211E";

const STATES = [
  { label: "Stressed", icon: iconStressed, color: "#F0645A" },
  { label: "Recharging", icon: iconRecharging, color: "#3DBE8B" },
  { label: "In flow", icon: iconInFlow, color: "#9B87F5" },
  { label: "Draining", icon: iconDraining, color: "#F2A23A" },
  { label: "Open", icon: iconOpen, color: "#FF8A5B" },
  { label: "Invisible", icon: iconInvisible, color: "#9A9AA6" },
  { label: "Transitioning", icon: iconTransitioning, color: "#C3A6F2" },
];

const SCENARIOS = [
  {
    tab: "Interrupted",
    title: "The interrupted moment",
    panels: [
      { label: "Approach", src: s11, sm: s11s, alt: "Priya walks over to ask Jey about a deadline" },
      { label: "Invisible context", src: s12, sm: s12s, alt: "Jey has had back-to-back meetings and has not eaten" },
      { label: "Consequence", src: s13, sm: s13s, alt: "The conversation lands badly and Priya walks away unsure why" },
    ],
  },
  {
    tab: "Missed",
    title: "The missed connection",
    panels: [
      { label: "Hesitation", src: s21, sm: s21s, alt: "A new employee hesitates before interrupting a colleague" },
      { label: "Withdrawal", src: s22, sm: s22s, alt: "They decide not to reach out" },
      { label: "Exclusion", src: s23, sm: s23s, alt: "The team carries on without them" },
    ],
  },
  {
    tab: "Buildup",
    title: "The invisible buildup",
    panels: [
      { label: "Accumulation", src: s31, sm: s31s, alt: "Stress and workload quietly pile up" },
      { label: "Breaking point", src: s32, sm: s32s, alt: "Reaching a breaking point at the desk" },
      { label: "Late recognition", src: s33, sm: s33s, alt: "The team notices only afterwards" },
    ],
  },
];

const CUES = [
  ["Headphones", "hide tone of voice"],
  ["Screens", "hide body language"],
  ["Hybrid work", "removes proximity"],
  ["Calendars", "show busy, not how someone feels"],
];

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "sense", label: "Sense" },
  { id: "approach", label: "Approach" },
  { id: "consent", label: "Consent" },
  { id: "my-day", label: "My Day" },
];

const PREV_PROJECT = "/works/chemobuddy";
const NEXT_PROJECT = "/works/aisle";

const pad = "px-6 md:px-12 lg:px-24 min-[1440px]:px-12 max-w-[1440px] mx-auto";

const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function useWide() {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

function FadeIn({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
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

// Small live details laid over a screen (positions are % of the captured screen)
type Hotspot = "radar" | "live" | "sendShine";
function Hotspots({ spots }: { spots: Hotspot[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {spots.includes("radar") && (
        <>
          {/* a slow sweep and two soft pings from "You" */}
          <span className="absolute w-[150%] aspect-square -translate-x-1/2 -translate-y-1/2" style={{ left: "51.25%", top: "47.8%" }}>
            <span className="aura-sweep absolute inset-0 rounded-full" />
          </span>
          <span className="absolute w-[14.6%] aspect-square -translate-x-1/2 -translate-y-1/2" style={{ left: "51.25%", top: "47.8%" }}>
            <span className="aura-ping absolute inset-0 rounded-full border-2 border-[#9B87F5]" />
            <span className="aura-ping absolute inset-0 rounded-full border-2 border-[#9B87F5]" style={{ animationDelay: "1.2s" }} />
          </span>
        </>
      )}
      {(spots.includes("live") || spots.includes("radar")) && (
        <span className="aura-blink absolute w-[1.9%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3DBE8B]" style={{ left: "84.8%", top: "15.5%" }} />
      )}
      {spots.includes("sendShine") && (
        <span className="absolute overflow-hidden rounded-[10px]" style={{ left: "4%", right: "4%", top: "77.6%", height: "5.6%" }}>
          <span className="aura-shine absolute inset-y-0 -left-1/3 w-1/3" />
        </span>
      )}
    </div>
  );
}

// A phone-shaped frame around a captured app screen.
// On a mouse it tilts toward the pointer and catches a little glare; on touch it just sits there.
// Corners follow the iPhone the screens were designed on, so no bezel peeks out
const SCREEN_RADIUS = "12.5% / 5.77%";
const FRAME_RADIUS = "14.2% / 6.69%";

function Phone({
  src,
  alt,
  className = "",
  eager = false,
  spots = [],
  tilt = true,
  sizes = "(min-width: 768px) 320px, 72vw",
}: {
  src: Screen;
  alt: string;
  className?: string;
  eager?: boolean;
  spots?: Hotspot[];
  tilt?: boolean;
  sizes?: string;
}) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-9, 9]), { stiffness: 180, damping: 18 });
  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glare = useTransform([glareX, glareY] as MotionValue<string>[], ([x, y]: string[]) =>
    `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.35), transparent 55%)`
  );
  const live = tilt && !reduce;

  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!live || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className={`[perspective:1200px] ${className}`}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        whileHover={live ? { y: -8 } : undefined}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="group/phone relative bg-[#141214] p-[2.2%] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_60px_-20px_rgba(0,0,0,0.55)] transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_45px_80px_-24px_rgba(0,0,0,0.7)]"
        style={{ borderRadius: FRAME_RADIUS, ...(live ? { rotateX: rx, rotateY: ry } : {}) }}
      >
        <div className="relative overflow-hidden isolate bg-[#FDF8F4]" style={{ borderRadius: SCREEN_RADIUS }}>
          {/* Phones always get the 480px copy to stay light; wide screens get the full export */}
          <picture>
            <source media="(max-width: 767px)" srcSet={src.sm} />
            <img
              src={src.lg}
              srcSet={`${src.sm} 480w, ${src.lg} 606w`}
              sizes={sizes}
              alt={alt}
              width={393}
              height={852}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="block w-full h-auto"
            />
          </picture>
          {spots.length > 0 && <Hotspots spots={spots} />}
          {live && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/phone:opacity-100 mix-blend-soft-light"
              style={{ background: glare }}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
}

function Shot({
  src,
  alt,
  caption,
  title,
  index = 0,
  spots,
  sizes,
}: {
  src: Screen;
  alt: string;
  caption: string;
  title: string;
  index?: number;
  spots?: Hotspot[];
  sizes?: string;
}) {
  const reduce = useReducedMotion();
  const lean = index % 2 === 0 ? -3 : 3;
  return (
    <motion.figure
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48, rotate: lean, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay: index * 0.09 }}
      className="snap-center shrink-0 w-[72vw] max-w-[300px] md:w-auto md:max-w-none"
    >
      <Phone src={src} alt={alt} spots={spots} sizes={sizes} />
      <figcaption className="mt-5 pr-2">
        <span className="block text-white text-[15px] font-medium">{title}</span>
        <span className="block mt-1 text-white/55 text-[14px] leading-relaxed">{caption}</span>
      </figcaption>
    </motion.figure>
  );
}

// Phones sit side by side on wide screens and swipe sideways on phones
function ShotRow({ children, cols = 3 }: { children: ReactNode; cols?: 3 | 4 }) {
  const grid = cols === 4 ? "md:grid-cols-4" : "md:grid-cols-3";
  return (
    <div className={`-mx-6 px-6 md:mx-0 md:px-0 flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 md:overflow-visible md:grid ${grid} md:gap-8 lg:gap-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
      {children}
    </div>
  );
}

function SectionHead({ tag, title, body }: { tag: string; title: string; body?: string }) {
  return (
    <FadeIn className="mb-12 md:mb-16">
      <span className="case-tag block mb-5" style={{ color: CORAL }}>
        {tag}
      </span>
      <h2 className="case-section-title">{title}</h2>
      {body && <p className="case-body-lg text-white/60 mt-5">{body}</p>}
    </FadeIn>
  );
}

function ProjectArrow({ to, label, dir }: { to: string; label: string; dir: "prev" | "next" }) {
  const { setHideCursor } = useCursor();
  return (
    <Link
      to={to}
      aria-label={label}
      data-cursor-hide="true"
      onMouseEnter={() => setHideCursor(true)}
      onMouseLeave={() => setHideCursor(false)}
      className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white transition duration-300 opacity-70 hover:opacity-100 hover:bg-[#282834] hover:border-transparent"
    >
      {dir === "prev" ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
    </Link>
  );
}

// The soft, drifting colour field behind the stage: one glow per presence state
function AuraField({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <span className="aura-drift absolute w-[55%] aspect-square rounded-full blur-3xl opacity-60" style={{ left: "-8%", top: "-18%", background: "radial-gradient(circle, #FFB4A3, transparent 65%)" }} />
      <span className="aura-drift absolute w-[50%] aspect-square rounded-full blur-3xl opacity-55" style={{ right: "-10%", top: "-10%", background: "radial-gradient(circle, #CFC4FF, transparent 65%)", animationDelay: "-6s" }} />
      <span className="aura-drift absolute w-[45%] aspect-square rounded-full blur-3xl opacity-50" style={{ left: "20%", bottom: "-30%", background: "radial-gradient(circle, #BFEBD6, transparent 65%)", animationDelay: "-12s" }} />
      <span className="aura-drift absolute w-[40%] aspect-square rounded-full blur-3xl opacity-50" style={{ right: "5%", bottom: "-25%", background: "radial-gradient(circle, #FFD9A8, transparent 65%)", animationDelay: "-3s" }} />
    </div>
  );
}

// One phone on the hero stage: fans out from the middle, then floats and drifts with the pointer
function StagePhone({
  src,
  sizes,
  alt,
  className,
  rotate,
  fromX,
  delay,
  floatDelay,
  depth,
  mx,
  my,
  eager,
  spots,
}: {
  src: Screen;
  sizes: string;
  alt: string;
  className: string;
  rotate: number;
  fromX: string;
  delay: number;
  floatDelay: string;
  depth: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  eager?: boolean;
  spots?: Hotspot[];
}) {
  const reduce = useReducedMotion();
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth * 0.6);
  return (
    <motion.div className={className} style={reduce ? undefined : { x, y }}>
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, x: fromX, rotate: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, x: 0, rotate, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 90, damping: 14, delay }}
      >
        <div className="aura-float" style={{ animationDelay: floatDelay }}>
          <Phone src={src} alt={alt} eager={eager} spots={spots} sizes={sizes} />
        </div>
      </motion.div>
    </motion.div>
  );
}

// A presence object floating on the stage: a live 3D model on wide screens, a still on phones
function StageObject({
  model,
  still,
  label,
  size,
  scale,
  className,
  delay,
  wide,
}: {
  model: string;
  still: string;
  label: string;
  size: string;
  scale: number;
  className: string;
  delay: number;
  wide: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute z-20 ${className}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 140, damping: 14, delay }}
    >
      {wide ? (
        <Suspense fallback={<img src={still} alt="" width={96} height={96} style={{ width: size, height: "auto" }} />}>
          <Aura3DEmotionObject modelUrl={model} fallbackSrc={still} alt={`${label} presence object`} size={size} desiredScale={scale} />
        </Suspense>
      ) : (
        <img src={still} alt="" width={96} height={96} loading="lazy" decoding="async" className="aura-float block h-auto drop-shadow-[0_12px_18px_rgba(120,60,40,0.18)]" style={{ width: size }} />
      )}
    </motion.div>
  );
}

function HeroStage() {
  const wide = useWide();
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 16 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 16 });
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !finePointer()) return;
    const r = e.currentTarget.getBoundingClientRect();
    mxRaw.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    myRaw.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => {
    mxRaw.set(0);
    myRaw.set(0);
  };
  return (
    <div
      className="relative overflow-hidden rounded-[28px] md:rounded-[36px]"
      style={{ backgroundColor: CREAM }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <AuraField />
      <div className="relative h-[520px] sm:h-[600px] md:h-[680px] lg:h-[740px]">
        <StageObject wide={wide} model={emotionPinkUrl} still={stillStressed} label="Stressed" size="min(110px, 17vw)" scale={2.35} className="left-[3%] top-[6%] md:left-[7%] md:top-[10%]" delay={0.6} />
        <StageObject wide={wide} model={emotionGreenUrl} still={stillInFlow} label="In flow" size="min(120px, 17vw)" scale={2.1} className="right-[3%] top-[30%] md:right-[8%] md:top-[9%]" delay={0.7} />
        <StageObject wide={wide} model={emotionOrangeUrl} still={stillOpen} label="Open" size="min(104px, 16vw)" scale={1.75} className="left-[3%] bottom-[10%] md:left-[11%] md:bottom-[9%]" delay={0.8} />
        {wide && (
          <StageObject wide={wide} model={emotionPurpleUrl} still={stillNone} label="Recharging" size="min(92px, 18vw)" scale={1.75} className="right-[10%] bottom-[10%] md:right-[12%] md:bottom-[11%]" delay={0.9} />
        )}

        <StagePhone
          src={scrLauren}
          sizes="250px"
          alt="Lauren's presence detail: stressed, 88% confidence, three meetings today"
          className="hidden md:block absolute w-[21%] left-[19%] top-[17%]"
          rotate={-7}
          fromX="60%"
          delay={0.35}
          floatDelay="-2s"
          depth={-14}
          mx={mx}
          my={my}
        />
        <StagePhone
          src={scrContext}
          sizes="250px"
          alt="Aura suggests a quick check-in, with Send a message and Walk over"
          className="hidden md:block absolute w-[21%] right-[19%] top-[19%]"
          rotate={7}
          fromX="-60%"
          delay={0.45}
          floatDelay="-4s"
          depth={18}
          mx={mx}
          my={my}
          spots={["sendShine"]}
        />
        <StagePhone
          src={scrRadar}
          sizes="(min-width: 768px) 290px, 58vw"
          alt="Aura's Nearby radar, sensing eight colleagues and the states they share"
          eager
          className="absolute w-[58%] sm:w-[44%] md:w-[25%] left-1/2 -translate-x-1/2 top-[7%] md:top-[8%] z-10"
          rotate={0}
          fromX="0%"
          delay={0.15}
          floatDelay="0s"
          depth={8}
          mx={mx}
          my={my}
          spots={["radar"]}
        />
      </div>
    </div>
  );
}

function StateChip({ label, icon, color, index }: { label: string; icon: string; color: string; index: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.05 * index }}
      whileHover={reduce ? undefined : { y: -4, rotate: index % 2 ? 2 : -2 }}
      className="group/chip inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 bg-white/[0.06] ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/[0.1]"
      style={{ ["--chip" as string]: color }}
    >
      <img src={icon} alt="" width={72} height={72} className="w-8 h-8 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/chip:scale-110 group-hover/chip:rotate-12 motion-reduce:transition-none" />
      <span className="text-[14px] text-white/85">{label}</span>
      <span className="w-1.5 h-1.5 rounded-full opacity-0 group-hover/chip:opacity-100 transition-opacity duration-300" style={{ backgroundColor: color }} aria-hidden="true" />
    </motion.li>
  );
}

function Storyboard() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const s = SCENARIOS[i];
  return (
    <div>
      <div role="tablist" aria-label="Scenarios" className="flex flex-wrap gap-2 mb-6">
        {SCENARIOS.map((sc, n) => (
          <button
            key={sc.tab}
            role="tab"
            type="button"
            aria-selected={n === i}
            aria-controls="aura-storyboard"
            onClick={() => setI(n)}
            className={`relative min-h-10 px-4 rounded-full text-[14px] transition-colors duration-300 ${n === i ? "text-black" : "text-white/70 hover:text-white ring-1 ring-white/15 hover:ring-white/30"}`}
          >
            {n === i && (
              <motion.span
                layoutId="aura-tab"
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: CREAM }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative md:hidden">{sc.tab}</span>
            <span className="relative hidden md:inline">{sc.title}</span>
          </button>
        ))}
      </div>
      <div id="aura-storyboard" role="tabpanel" aria-label={s.title} className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={s.tab}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="col-start-1 row-start-1 -mx-6 px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-4 lg:gap-5 overflow-x-auto snap-x snap-mandatory md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {s.panels.map((p, n) => (
              <figure key={p.label} className="group/panel snap-center shrink-0 w-[70vw] max-w-[300px] md:w-auto md:max-w-none">
                <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
                  <picture>
                    <source media="(max-width: 767px)" srcSet={p.sm} />
                    <img
                      src={p.src}
                      alt={p.alt}
                      width={430}
                      height={640}
                      loading="lazy"
                      decoding="async"
                      className="block w-full h-auto transition-transform duration-700 ease-out group-hover/panel:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/panel:scale-100"
                    />
                  </picture>
                </div>
                <figcaption className="mt-3 text-[14px] text-white/55">
                  <span className="text-white/35 tabular-nums mr-2">0{n + 1}</span>
                  {p.label}
                </figcaption>
              </figure>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// Keyframes for the idle loops; all of them stop for people who ask for less motion
const AURA_CSS = `
@media (prefers-reduced-motion: no-preference) {
  .aura-float { animation: aura-float 6s ease-in-out infinite; }
  .aura-drift { animation: aura-drift 18s ease-in-out infinite; }
  .aura-ping { animation: aura-ping 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; }
  .aura-sweep { animation: aura-spin 7s linear infinite; }
  .aura-blink { animation: aura-blink 1.6s ease-in-out infinite; }
  .aura-shine { animation: aura-shine 3.8s ease-in-out infinite; }
}
@keyframes aura-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
@keyframes aura-drift { 0%, 100% { transform: translate(0, 0) scale(1); } 33% { transform: translate(6%, 4%) scale(1.08); } 66% { transform: translate(-4%, 6%) scale(0.95); } }
@keyframes aura-ping { 0% { transform: scale(1); opacity: 0.6; } 80%, 100% { transform: scale(3); opacity: 0; } }
@keyframes aura-spin { to { transform: rotate(360deg); } }
@keyframes aura-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
@keyframes aura-shine { 0%, 55% { transform: translateX(0) skewX(-20deg); } 100% { transform: translateX(480%) skewX(-20deg); } }
.aura-sweep { background: conic-gradient(from 0deg, rgba(255, 107, 80, 0.16), rgba(255, 107, 80, 0) 55deg, transparent 360deg); mix-blend-mode: multiply; }
.aura-shine { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent); }
@media (prefers-reduced-motion: reduce) { .aura-sweep, .aura-ping { display: none; } }
`;

export function AuraCaseStudy() {
  const reduce = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const heroParent = { hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.18 } } };
  const heroChild = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] } },
  };

  return (
    <div className="case-polish min-h-screen font-sans bg-black text-white selection:bg-white selection:text-black">
      <style>{AURA_CSS}</style>
      <CaseStudyNav
        metaText="AURA"
        sections={NAV_SECTIONS}
        activeColorClass="text-white"
        progressBarGradient="bg-gradient-to-r from-[#3DBE8B] via-[#F2A23A] via-[#FF6B50] via-[#F0645A] to-[#9B87F5]"
        headGlowColor={CORAL}
      />

      <div id="case-study-content">
        {/* ── Hero ── */}
        <section id="overview" className={`${pad} pt-24 md:pt-32 pb-12 md:pb-16`}>
          <div className="max-w-[1190px] mx-auto">
            <div className="flex justify-between items-start gap-8">
              <motion.div className="flex-1 min-w-0 max-w-[780px]" variants={heroParent} initial="hidden" animate="visible">
                <motion.span variants={heroChild} className="case-tag block mb-6 text-white/50">
                  Aura · Speculative product design · <span style={{ color: CORAL }}>a personal favourite</span>
                </motion.span>
                <motion.h1
                  variants={heroChild}
                  className="font-display mb-7 text-white"
                  style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.2rem)", lineHeight: 1.05 }}
                >
                  Feel the room <em className="text-white/60">before you approach</em>
                </motion.h1>
                <motion.p variants={heroChild} className="text-[17px] md:text-[19px] leading-relaxed max-w-[600px] text-white/70">
                  A workplace presence concept that brings back the social cues we lose behind screens, headphones and
                  busy calendars, while each person decides what others can see. Designed in 48 hours for a Figma
                  hackathon.
                </motion.p>
              </motion.div>

              <div className="hidden md:flex gap-3 shrink-0 pt-4">
                <ProjectArrow to={PREV_PROJECT} label="Previous project" dir="prev" />
                <ProjectArrow to={NEXT_PROJECT} label="Next project" dir="next" />
              </div>
            </div>

            <motion.dl
              variants={heroChild}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 mt-14 pt-8 border-t border-white/10"
            >
              {[
                ["Role", "Concept, product and interface design"],
                ["Team", "Saha Rajan and Deepika Kakarla Prabhakar"],
                ["For", "Figma hackathon, 48 hours"],
                ["Platform", "Mobile app concept"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="case-tag text-white/40 mb-1.5">{k}</dt>
                  <dd className="text-white/85 text-[15px] leading-snug">{v}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </section>

        {/* ── Stage: the product in its own light ── */}
        <section aria-label="Aura key visual" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HeroStage />
          </FadeIn>
        </section>

        {/* ── Problem ── */}
        <section id="problem" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Problem"
              title="Every approach is a guess"
              body="You can't see how someone is doing, and they can't signal that they need a moment. So you interrupt, and the conversation goes differently."
            />
            <FadeIn>
              <Storyboard />
            </FadeIn>
            <FadeIn delay={0.1}>
              <ul className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-5 mt-12 md:mt-16 pt-8 border-t border-white/10">
                {CUES.map(([cue, what]) => (
                  <li key={cue}>
                    <span className="block text-white text-[15px] font-medium">{cue}</span>
                    <span className="block mt-1 text-white/55 text-[14px] leading-snug">{what}</span>
                  </li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </section>

        {/* ── Sense the room ── */}
        <section id="sense" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto grid md:grid-cols-[0.9fr_1.1fr] gap-12 md:gap-16 items-center">
            <FadeIn className="order-2 md:order-1">
              <div className="relative rounded-[28px] md:rounded-[36px] overflow-hidden px-[14%] py-12 md:py-14" style={{ backgroundColor: CREAM }}>
                <AuraField />
                <div className="relative max-w-[340px] mx-auto">
                  <Phone src={scrRadar} spots={["radar"]} sizes="(min-width: 768px) 340px, 72vw" alt="Nearby radar with colleagues placed by distance and coloured by the state they share" />
                </div>
              </div>
            </FadeIn>
            <div className="order-1 md:order-2">
              <SectionHead
                tag="Sense the room"
                title="A quiet radar of who's around, and how they're doing"
                body="Nearby shows colleagues by distance, coloured by the state they choose to share. No numbers to read, just a feel for the room."
              />
              <ul className="flex flex-wrap gap-2.5 -mt-4" aria-label="Presence states">
                {STATES.map((s, i) => (
                  <StateChip key={s.label} index={i} {...s} />
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Understand the moment ── */}
        <section aria-labelledby="moment-title" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn className="mb-12 md:mb-16">
              <span className="case-tag block mb-5" style={{ color: CORAL }}>
                Understand the moment
              </span>
              <h2 id="moment-title" className="case-section-title">The moment, not the person</h2>
              <p className="case-body-lg text-white/60 mt-5">
                Tap someone and Aura shows how sure it is, what the signal is based on and what they said themselves. It
                never claims to know how anyone feels.
              </p>
            </FadeIn>
            <ShotRow>
              <Shot src={scrLauren} index={0} title="Confidence, not certainty" caption="A confidence bar shows how sure Aura is about the state." alt="Lauren R., stressed, 88% confidence, elevated heart rate and back-to-back meetings" />
              <Shot src={scrPriya} index={1} title="Signals you can see" caption="Calendar, voice and wearable signals sit in plain view." alt="Priya K., recharging, walking with no events in her calendar" />
              <Shot src={scrNote} index={2} title="Their own words" caption="A short note from the person sits next to what Aura picked up." alt="A suggested note, Deep in Figma for 47 minutes, with Confirm and Edit" />
            </ShotRow>
          </div>
        </section>

        {/* ── Decide how to approach ── */}
        <section id="approach" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Decide how to approach"
              title="Guidance instead of data"
              body="Aura turns the moment into a kind next step: walk over now, give them space, or reach out another way."
            />
            <ShotRow cols={4}>
              <Shot src={scrContext} index={0} spots={["sendShine"]} sizes="(min-width: 768px) 270px, 72vw" title="A gentle suggestion" caption="Almost free. A quick check-in works." alt="Aura suggests a quick check-in with Send a message and Walk over" />
              <Shot src={scrSlack} index={1} sizes="(min-width: 768px) 270px, 72vw" title="Reach out another way" caption="A drafted message, sent where they already are." alt="Open Slack sheet with a message drafted for William" />
              <Shot src={scrWalk} index={2} sizes="(min-width: 768px) 270px, 72vw" title="Walk over" caption="The way to their desk, and a heads-up first." alt="Walk to William I., 25 metres away, with a floor map and Start walking" />
              <Shot src={scrTimer} index={3} sizes="(min-width: 768px) 270px, 72vw" title="On the way" caption="Simple directions while you walk." alt="Walking directions, 21 metres, continue straight past Meeting Room B" />
            </ShotRow>
          </div>
        </section>

        {/* ── Consent ── */}
        <section id="consent" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Consent"
              title="Aura can suggest. The person decides."
              body="Nothing is shared without confirmation, everything runs on the device, and Ghost Mode is one tap away."
            />
            <ShotRow cols={4}>
              <Shot src={scrChoice} index={0} sizes="(min-width: 768px) 270px, 72vw" title="Always your choice" caption="Pick who can see you before anything is shared." alt="Onboarding: whole office, my team only, selected people or nobody" />
              <Shot src={scrSignals} index={1} sizes="(min-width: 768px) 270px, 72vw" title="Almost zero input" caption="Wearable, calendar and phone signals, all optional." alt="Onboarding: connect a watch, calendar and phone behaviour" />
              <Shot src={scrPresence} index={2} sizes="(min-width: 768px) 270px, 72vw" title="Confirm or override" caption="Aura proposes a state. You accept it or change it." alt="My Presence with Ghost Mode, Aura detected In flow, Confirm and Override" />
              <Shot src={scrPeople} index={3} sizes="(min-width: 768px) 270px, 72vw" title="Selected people" caption="Share with five people and no one else." alt="Select People sheet with five colleagues checked" />
            </ShotRow>
          </div>
        </section>

        {/* ── My Day ── */}
        <section id="my-day" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn>
              <div className="relative rounded-[28px] md:rounded-[36px] overflow-hidden grid md:grid-cols-[0.8fr_1.2fr] items-center gap-10 md:gap-6 px-7 pt-10 md:px-14 md:py-14" style={{ backgroundColor: CREAM }}>
                <AuraField />
                <div className="relative" style={{ color: INK }}>
                  <span className="block text-[14px] mb-3 opacity-70 font-medium">My Day</span>
                  <p className="font-display leading-[1.05]" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>
                    A private mirror for your own workday
                  </p>
                  <p className="mt-5 text-[16px] leading-relaxed opacity-75 max-w-[30rem]">
                    Energy, focus windows and social battery, kept to yourself. It helps you protect your best hours and
                    notice when you need a break.
                  </p>
                </div>
                <div className="relative flex justify-center items-end gap-4 md:gap-8 -mb-24 md:mb-0">
                  <Phone src={scrMyDay} className="w-[46%] max-w-[260px] md:-translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="My Day with an energy score of 65 and the day's energy by hour" />
                  <Phone src={scrPatterns} className="w-[46%] max-w-[260px] md:translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="My Day patterns: social battery, focus windows and interaction patterns" />
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── Closing ── */}
        <section className={`${pad} pb-20 md:pb-28`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn>
              <p className="font-display text-white max-w-[20ch]" style={{ fontSize: "clamp(2.2rem, 4.6vw, 4rem)", lineHeight: 1.05 }}>
                Presence should give context, <em className="text-white/55">not certainty.</em>
              </p>
            </FadeIn>
            <FadeIn delay={0.08}>
              <dl className="grid md:grid-cols-3 gap-x-10 gap-y-8 mt-12 md:mt-16 pt-8 border-t border-white/10">
                {[
                  ["Context", "Make the cues we lost easy to read again."],
                  ["Uncertainty", "Show signals without passing them off as facts."],
                  ["Agency", "Keep the person being shown in control."],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-white text-[15px] font-medium">{k}</dt>
                    <dd className="mt-1 text-white/55 text-[15px] leading-relaxed">{v}</dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
            <p className="mt-10 text-white/45 text-[14px] leading-relaxed max-w-[60ch]">
              Designed with Deepika Kakarla Prabhakar in 48 hours at a Figma hackathon. Aura is a speculative concept, not a
              shipped product.
            </p>
          </div>
        </section>

        {/* ── Bottom navigation ── */}
        <section className={`${pad} pb-12`}>
          <div className="max-w-[1190px] mx-auto flex justify-end gap-4 pt-6 border-t border-white/10">
            <ProjectArrow to={PREV_PROJECT} label="Previous project" dir="prev" />
            <ProjectArrow to={NEXT_PROJECT} label="Next project" dir="next" />
          </div>
        </section>
      </div>
    </div>
  );
}
