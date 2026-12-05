import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowLeft, ArrowRight, Heart, MoonStar, BookX, CircleHelp, Trophy } from "lucide-react";
import { useCursor } from "../contexts/CursorContext";
import { CaseStudyNav } from "../components/CaseStudyNav";

// Screens exported from the ChemoBuddy Figma file at 3x (1125 × 2436), WebP.
// Each comes in two sizes: the 3x export, and a 750px copy for phones
import dash0Lg from "../../assets/chemobuddy/cb-dash-0.webp";
import dash0Sm from "../../assets/chemobuddy/cb-dash-0-750.webp";
import dash10Lg from "../../assets/chemobuddy/cb-dash-10.webp";
import dash10Sm from "../../assets/chemobuddy/cb-dash-10-750.webp";
import dash50Lg from "../../assets/chemobuddy/cb-dash-50.webp";
import dash50Sm from "../../assets/chemobuddy/cb-dash-50-750.webp";
import dash100Lg from "../../assets/chemobuddy/cb-dash-100.webp";
import dash100Sm from "../../assets/chemobuddy/cb-dash-100-750.webp";
import welcome1Lg from "../../assets/chemobuddy/cb-welcome-1.webp";
import welcome1Sm from "../../assets/chemobuddy/cb-welcome-1-750.webp";
import welcome2Lg from "../../assets/chemobuddy/cb-welcome-2.webp";
import welcome2Sm from "../../assets/chemobuddy/cb-welcome-2-750.webp";
import welcome3Lg from "../../assets/chemobuddy/cb-welcome-3.webp";
import welcome3Sm from "../../assets/chemobuddy/cb-welcome-3-750.webp";
import welcome4Lg from "../../assets/chemobuddy/cb-welcome-4.webp";
import welcome4Sm from "../../assets/chemobuddy/cb-welcome-4-750.webp";
import chatHomeLg from "../../assets/chemobuddy/cb-chat-home.webp";
import chatHomeSm from "../../assets/chemobuddy/cb-chat-home-750.webp";
import chatFormatLg from "../../assets/chemobuddy/cb-chat-format.webp";
import chatFormatSm from "../../assets/chemobuddy/cb-chat-format-750.webp";
import chatVideoLg from "../../assets/chemobuddy/cb-chat-video.webp";
import chatVideoSm from "../../assets/chemobuddy/cb-chat-video-750.webp";
import chatQuizLg from "../../assets/chemobuddy/cb-chat-quiz.webp";
import chatQuizSm from "../../assets/chemobuddy/cb-chat-quiz-750.webp";
import body1Lg from "../../assets/chemobuddy/cb-body-1.webp";
import body1Sm from "../../assets/chemobuddy/cb-body-1-750.webp";
import body2Lg from "../../assets/chemobuddy/cb-body-2.webp";
import body2Sm from "../../assets/chemobuddy/cb-body-2-750.webp";
import body3Lg from "../../assets/chemobuddy/cb-body-3.webp";
import body3Sm from "../../assets/chemobuddy/cb-body-3-750.webp";
import body4Lg from "../../assets/chemobuddy/cb-body-4.webp";
import body4Sm from "../../assets/chemobuddy/cb-body-4-750.webp";
import body5Lg from "../../assets/chemobuddy/cb-body-5.webp";
import body5Sm from "../../assets/chemobuddy/cb-body-5-750.webp";
import flagLg from "../../assets/chemobuddy/cb-flag.webp";
import flagSm from "../../assets/chemobuddy/cb-flag-750.webp";
import flagErLg from "../../assets/chemobuddy/cb-flag-er.webp";
import flagErSm from "../../assets/chemobuddy/cb-flag-er-750.webp";

// Lesson cards from the education library, cut out of the Figma frames at 3x
import cardHydrate from "../../assets/chemobuddy/card-hydrate.webp";
import cardNausea from "../../assets/chemobuddy/card-nausea.webp";
import cardFatigue from "../../assets/chemobuddy/card-fatigue.webp";
import cardBurnout from "../../assets/chemobuddy/card-burnout.webp";
import cardGivingUp from "../../assets/chemobuddy/card-giving-up.webp";
import cardAnxiety from "../../assets/chemobuddy/card-anxiety.webp";
import cardAvoid from "../../assets/chemobuddy/card-avoid.webp";
import cardFood from "../../assets/chemobuddy/card-food.webp";

type Screen = { lg: string; sm: string };
const scr = (lg: string, sm: string): Screen => ({ lg, sm });

const DASH = [
  { pct: 0, label: "Day one", src: scr(dash0Lg, dash0Sm), alt: "Home before the clinic syncs: treatment progress 0%, no appointments or medicines yet" },
  { pct: 10, label: "Cycle one", src: scr(dash10Lg, dash10Sm), alt: "Home at 10% treatment progress with an oncology follow-up and Cabozantinib 60 mg once daily" },
  { pct: 50, label: "Halfway", src: scr(dash50Lg, dash50Sm), alt: "Home at 50% treatment progress with the next appointment and next IV dose" },
  { pct: 100, label: "Finished", src: scr(dash100Lg, dash100Sm), alt: "Home at 100%: treatment completed on 23 February 2026" },
];

const STEPS = [
  { label: "Body", note: "Tap the part of the body", src: scr(body1Lg, body1Sm), alt: "Record your symptom: a full body map split into head and neck, upper body and lower body" },
  { label: "Area", note: "Turn the head to the right view", src: scr(body2Lg, body2Sm), alt: "Four views of the head to choose where the pain is" },
  { label: "Spot", note: "Point at the exact muscle", src: scr(body3Lg, body3Sm), alt: "A 3D head with the occipitofrontalis highlighted" },
  { label: "Pain", note: "Rate each spot from 1 to 5", src: scr(body4Lg, body4Sm), alt: "Rate the pain level from 1 to 5 for each selected spot" },
  { label: "Save", note: "Add timing, notes or a photo", src: scr(body5Lg, body5Sm), alt: "Record your symptom with a severity scale, start and end time, notes and photo upload" },
];

const CARDS = [
  { id: "hydrate", src: cardHydrate, alt: "Staying hydrated during chemo, 2 minute video" },
  { id: "burnout", src: cardBurnout, alt: "Coping with chemo burnout, 2 minute video" },
  { id: "avoid", src: cardAvoid, alt: "What to avoid in the first week, 2 minute video" },
  { id: "nausea", src: cardNausea, alt: "Managing nausea after chemo, 2 minute video" },
  { id: "anxiety", src: cardAnxiety, alt: "Managing anxiety and worry, 2 minute video" },
  { id: "food", src: cardFood, alt: "Handling early nausea with food choices, 2 minute video" },
  { id: "fatigue", src: cardFatigue, alt: "Coping with chemo fatigue, 2 minute video" },
  { id: "giving-up", src: cardGivingUp, alt: "When you feel like giving up, 2 minute video" },
];

// ChemoBuddy's own colours, sampled from the screens
const TEAL = "#37717A";
const DEEP = "#163F4A";
const MINT = "#E5F0EF";
const ALERT = "#E0464B";

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "home", label: "Home" },
  { id: "companion", label: "Companion" },
  { id: "symptoms", label: "Symptoms" },
  { id: "safety", label: "Safety" },
  { id: "results", label: "Results" },
];

const PREV_PROJECT = "/works/aisle";
const NEXT_PROJECT = "/works/aura";

const pad = "px-6 md:px-12 lg:px-24 min-[1440px]:px-12 max-w-[1440px] mx-auto";

const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// A soft grid of plus signs on mint, the clinic's quiet pattern
const PLUS_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Cpath d='M14 10v8M10 14h8' stroke='%2337717A' stroke-opacity='0.16' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E";
const plusTile = {
  backgroundColor: MINT,
  backgroundImage: `url("${PLUS_SVG}")`,
  backgroundSize: "28px 28px",
} as const;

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

// Screen corners follow an iPhone at 375 points wide (about 40pt), so nothing peeks out
const SCREEN_RADIUS = "10.6% / 4.9%";
const FRAME_RADIUS = "12.6% / 5.9%";

function ScreenImg({ src, alt, sizes, eager = false, className = "" }: { src: Screen; alt: string; sizes: string; eager?: boolean; className?: string }) {
  return (
    <picture>
      {/* Phones always get the 750px file to keep memory low; wide screens pick by pixel density */}
      <source media="(max-width: 767px)" srcSet={src.sm} />
      <img
        src={src.lg}
        srcSet={`${src.sm} 750w, ${src.lg} 1125w`}
        sizes={sizes}
        alt={alt}
        width={1125}
        height={2436}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`block w-full h-auto ${className}`}
      />
    </picture>
  );
}

// A phone-shaped frame around a Figma screen.
// On a mouse it tilts toward the pointer and catches a little glare; on touch it just sits there.
// `children` replaces the single image (used for screens that swap in place)
function Phone({
  src,
  alt = "",
  className = "",
  eager = false,
  tilt = true,
  sizes = "(min-width: 768px) 340px, 72vw",
  children,
}: {
  src?: Screen;
  alt?: string;
  className?: string;
  eager?: boolean;
  tilt?: boolean;
  sizes?: string;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [6, -6]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 180, damping: 18 });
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
        className="group/phone relative bg-[#101416] p-[2.2%] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_60px_-20px_rgba(0,0,0,0.55)] transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_45px_80px_-24px_rgba(0,0,0,0.7)]"
        style={{ borderRadius: FRAME_RADIUS, ...(live ? { rotateX: rx, rotateY: ry } : {}) }}
      >
        <div className="relative overflow-hidden isolate bg-white" style={{ borderRadius: SCREEN_RADIUS }}>
          {children ?? (src && <ScreenImg src={src} alt={alt} sizes={sizes} eager={eager} />)}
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
  sizes,
}: {
  src: Screen;
  alt: string;
  caption: string;
  title: string;
  index?: number;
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
      className="snap-center shrink-0 w-[68vw] max-w-[290px] md:w-auto md:max-w-none"
    >
      <Phone src={src} alt={alt} sizes={sizes} />
      <figcaption className="mt-5 pr-2">
        <span className="block text-white text-[15px] font-medium">{title}</span>
        <span className="block mt-1 text-white/55 text-[14px] leading-relaxed">{caption}</span>
      </figcaption>
    </motion.figure>
  );
}

// Phones sit side by side on wide screens and swipe sideways on phones
function ShotRow({ children, cols = 4 }: { children: ReactNode; cols?: 3 | 4 }) {
  const grid = cols === 4 ? "md:grid-cols-4" : "md:grid-cols-3";
  return (
    <div className={`-mx-6 px-6 md:mx-0 md:px-0 flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 md:overflow-visible md:grid ${grid} md:gap-8 lg:gap-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}>
      {children}
    </div>
  );
}

function SectionHead({ tag, title, body, className = "mb-12 md:mb-16", tone = TEAL }: { tag: string; title: string; body?: string; className?: string; tone?: string }) {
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

// Cycles through a set of screens while in view; any tap takes over and stops the loop
function useAutoStep(count: number, ms: number) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (reduce || held || !inView) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), ms);
    return () => window.clearInterval(t);
  }, [reduce, held, inView, count, ms]);
  const pick = (i: number) => {
    setHeld(true);
    setIndex(i);
  };
  return { ref, index, pick };
}

// Screens stacked in one phone; the chosen one fades in, the rest wait underneath
function SwapScreens({ screens, index, sizes }: { screens: { src: Screen; alt: string }[]; index: number; sizes: string }) {
  return (
    <div className="relative">
      {screens.map((s, i) => (
        <div
          key={i}
          aria-hidden={i !== index}
          className={`${i === 0 ? "relative" : "absolute inset-0"} transition-opacity duration-500 ease-out motion-reduce:transition-none`}
          style={{ opacity: i === index ? 1 : 0 }}
        >
          <ScreenImg src={s.src} alt={i === index ? s.alt : ""} sizes={sizes} />
        </div>
      ))}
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
        <div className="cb-float" style={{ animationDelay: floatDelay }}>
          <Phone src={src} alt={alt} eager={eager} sizes={sizes} />
        </div>
      </motion.div>
    </motion.div>
  );
}

// "ChemoBuddy" with a heartbeat line drawn underneath
function Wordmark() {
  const reduce = useReducedMotion();
  return (
    <div style={{ color: DEEP }}>
      <p className="font-display leading-[0.95] tracking-[-0.02em]" style={{ fontSize: "clamp(3rem, 6.4vw, 5.6rem)" }}>
        ChemoBuddy
      </p>
      <svg viewBox="0 0 320 36" className="mt-3 w-[min(320px,70%)] h-auto" aria-hidden="true">
        <motion.path
          d="M0 18 H118 L128 18 L136 4 L148 32 L158 10 L166 18 H320"
          fill="none"
          stroke={TEAL}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.4 }}
        />
        <circle cx="166" cy="18" r="4.5" fill={TEAL} className="cb-beat" style={{ transformOrigin: "166px 18px" }} />
      </svg>
    </div>
  );
}

function HeroStage() {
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
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px]" style={plusTile} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="grid md:grid-cols-[0.85fr_1.15fr] items-center gap-10 md:gap-4 px-7 pt-10 md:px-14 md:py-0">
        <div className="md:py-16">
          <Wordmark />
          <p className="mt-6 max-w-[21rem] text-[17px] md:text-[19px] leading-snug font-medium" style={{ color: DEEP }}>
            Your treatment plan, your questions and your symptoms, in one calm place.
          </p>
        </div>

        {/* Three phones on wide screens, one on phones */}
        <div className="relative h-[440px] sm:h-[540px] md:h-[620px] lg:h-[660px]">
          <StagePhone
            src={scr(chatVideoLg, chatVideoSm)}
            sizes="260px"
            alt="A short video lesson about Cabozantinib and Nivolumab"
            className="hidden md:block absolute w-[37%] left-[2%] top-[18%]"
            rotate={-7}
            fromX="45%"
            delay={0.35}
            floatDelay="-2s"
            depth={-14}
            mx={mx}
            my={my}
          />
          <StagePhone
            src={scr(body3Lg, body3Sm)}
            sizes="260px"
            alt="The symptom tracker with a spot on the back of the head highlighted"
            className="hidden md:block absolute w-[37%] right-[0%] top-[20%]"
            rotate={7}
            fromX="-45%"
            delay={0.45}
            floatDelay="-4s"
            depth={18}
            mx={mx}
            my={my}
          />
          <StagePhone
            src={scr(dash50Lg, dash50Sm)}
            sizes="(min-width: 768px) 300px, 62vw"
            alt="ChemoBuddy home: your chemo journey at 50%, with appointments and daily medicines"
            eager
            className="absolute w-[62%] sm:w-[50%] md:w-[43%] left-1/2 -translate-x-1/2 top-0 md:top-[8%] z-10"
            rotate={0}
            fromX="0%"
            delay={0.15}
            floatDelay="0s"
            depth={8}
            mx={mx}
            my={my}
          />
        </div>
      </div>
    </div>
  );
}

// A number that counts up the first time it scrolls into view
function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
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

// The home screen at four points in treatment; the ring fills as you go
function ProgressDemo() {
  const { ref, index, pick } = useAutoStep(DASH.length, 2600);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[28px] md:rounded-[36px] grid md:grid-cols-[1fr_1fr] items-center gap-10 md:gap-6 px-7 pt-10 md:px-14 md:py-14" style={plusTile}>
      <div style={{ color: DEEP }}>
        <span className="block text-[14px] mb-3 font-medium" style={{ color: TEAL }}>
          Home
        </span>
        <p className="font-display leading-[1.05]" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)" }}>
          Where am I in treatment?
        </p>
        <p className="mt-5 text-[16px] leading-relaxed max-w-[26rem] opacity-80">
          One ring answers it. Appointments and medicines sync from the clinic, so nothing has to be typed in.
        </p>
        <div role="radiogroup" aria-label="Treatment progress" className="mt-8 flex flex-wrap gap-2">
          {DASH.map((d, i) => {
            const on = i === index;
            return (
              <button
                key={d.pct}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(i)}
                className="relative min-h-11 px-4 rounded-full text-[14px] font-medium transition-colors duration-300 active:scale-[0.96]"
                style={{ color: on ? "#fff" : DEEP }}
              >
                {on && (
                  <motion.span
                    layoutId="cb-progress-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: TEAL }}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {!on && <span className="absolute inset-0 rounded-full ring-1 ring-inset" style={{ ["--tw-ring-color" as string]: "rgba(22,63,74,0.2)" }} />}
                <span className="relative tabular-nums">
                  {d.pct}% <span className="opacity-70 font-normal">· {d.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative flex justify-center -mb-28 md:mb-0">
        <Phone className="w-[70%] max-w-[300px]" sizes="(min-width: 768px) 300px, 62vw">
          <SwapScreens screens={DASH} index={index} sizes="(min-width: 768px) 300px, 62vw" />
        </Phone>
      </div>
    </div>
  );
}

// Five taps from "it hurts" to a saved symptom, played back step by step
function SymptomDemo() {
  const { ref, index, pick } = useAutoStep(STEPS.length, 2400);
  return (
    <div ref={ref} className="grid md:grid-cols-[1fr_1fr] gap-10 md:gap-16 items-center">
      <div>
        <ol className="space-y-1" aria-label="Recording a symptom">
          {STEPS.map((s, i) => {
            const on = i === index;
            const done = i < index;
            return (
              <li key={s.label}>
                <button
                  type="button"
                  aria-current={on ? "step" : undefined}
                  onClick={() => pick(i)}
                  className="group/step w-full text-left flex items-center gap-4 min-h-14 py-2 px-3 -mx-3 rounded-2xl transition-colors duration-300 hover:bg-white/[0.04]"
                >
                  <span
                    className="relative shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-medium tabular-nums transition-colors duration-300"
                    style={{ backgroundColor: on ? TEAL : done ? "rgba(127,195,201,0.18)" : "rgba(255,255,255,0.06)", color: on ? "#fff" : done ? "#7FC3C9" : "rgba(255,255,255,0.5)" }}
                  >
                    {on && <span className="cb-ping absolute inset-0 rounded-full opacity-0" style={{ backgroundColor: TEAL }} aria-hidden="true" />}
                    <span className="relative">{i + 1}</span>
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[16px] transition-colors duration-300 ${on ? "text-white" : "text-white/55 group-hover/step:text-white/80"}`}>{s.label}</span>
                    <span className={`block text-[14px] leading-snug transition-colors duration-300 ${on ? "text-white/60" : "text-white/35"}`}>{s.note}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 h-[3px] rounded-full bg-white/10 overflow-hidden max-w-[22rem]" aria-hidden="true">
          <motion.div className="h-full rounded-full origin-left" style={{ backgroundColor: "#7FC3C9" }} animate={{ scaleX: (index + 1) / STEPS.length }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
        </div>
      </div>
      <div className="flex justify-center">
        <div className="relative w-[72%] max-w-[320px]">
          <div className="absolute -inset-[18%] rounded-full blur-3xl opacity-50 pointer-events-none" style={{ background: "radial-gradient(circle, rgba(127,195,201,0.35), transparent 62%)" }} aria-hidden="true" />
          <Phone className="relative" sizes="(min-width: 768px) 320px, 66vw">
            <SwapScreens screens={STEPS} index={index} sizes="(min-width: 768px) 320px, 66vw" />
          </Phone>
        </div>
      </div>
    </div>
  );
}

// The lesson library drifts past; hover pauses it and the hearts can be tapped
function LessonCard({ id, src, alt, liked, onLike, hidden }: { id: string; src: string; alt: string; liked: boolean; onLike: (id: string) => void; hidden?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <li className="relative shrink-0 w-[190px] md:w-[230px] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0" aria-hidden={hidden}>
      <img src={src} alt={hidden ? "" : alt} width={497} height={932} loading="lazy" decoding="async" draggable={false} className="block w-full h-auto select-none" />
      <motion.button
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-pressed={liked}
        aria-label={liked ? `Remove ${alt} from saved` : `Save ${alt}`}
        onClick={() => onLike(id)}
        whileTap={reduce ? undefined : { scale: 0.8 }}
        className="absolute flex items-center justify-center w-11 h-11 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: "86%", top: "53.6%" }}
      >
        <motion.span
          animate={liked && !reduce ? { scale: [1, 1.45, 1] } : { scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex"
        >
          <Heart size={24} strokeWidth={2} className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]" style={{ color: liked ? ALERT : "#fff", fill: liked ? ALERT : "transparent" }} />
        </motion.span>
      </motion.button>
    </li>
  );
}

function Library() {
  const reduce = useReducedMotion();
  const [liked, setLiked] = useState<Record<string, boolean>>({ burnout: true });
  const toggle = (id: string) => setLiked((l) => ({ ...l, [id]: !l[id] }));
  const count = Object.values(liked).filter(Boolean).length;
  return (
    <div>
      <div className={`relative ${reduce ? "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"} -mx-6 md:mx-0 md:rounded-[28px] py-8 md:py-10`} style={plusTile}>
        <ul className={`flex gap-4 md:gap-5 w-max px-6 md:px-8 ${reduce ? "" : "cb-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"}`} aria-label="Lessons in the library">
          {CARDS.map((c) => (
            <LessonCard key={c.id} {...c} liked={!!liked[c.id]} onLike={toggle} />
          ))}
          {!reduce && CARDS.map((c) => <LessonCard key={`${c.id}-2`} {...c} liked={!!liked[c.id]} onLike={toggle} hidden />)}
        </ul>
      </div>
      <p className="mt-4 text-white/45 text-[14px]" aria-live="polite">
        <Heart size={13} className="inline -mt-0.5 mr-1.5" style={{ color: ALERT, fill: ALERT }} aria-hidden="true" />
        {count} saved for later. Tap a heart to save one.
      </p>
    </div>
  );
}

// Keyframes for the idle loops; all of them stop for people who ask for less motion
const CB_CSS = `
@media (prefers-reduced-motion: no-preference) {
  .cb-float { animation: cb-float 6s ease-in-out infinite; }
  .cb-beat { animation: cb-beat 1.6s ease-in-out infinite; }
  .cb-ping { animation: cb-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
  .cb-marquee { animation: cb-marquee 48s linear infinite; }
  .cb-alert { animation: cb-ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite; }
}
@keyframes cb-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
@keyframes cb-beat { 0%, 60%, 100% { transform: scale(1); } 20% { transform: scale(1.5); } 40% { transform: scale(0.9); } }
@keyframes cb-ping { 0% { transform: scale(1); opacity: 0.55; } 80%, 100% { transform: scale(1.9); opacity: 0; } }
@keyframes cb-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
`;

export function ChemoBuddyCaseStudy() {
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
      <style>{CB_CSS}</style>
      <CaseStudyNav
        metaText="CHEMOBUDDY"
        sections={NAV_SECTIONS}
        activeColorClass="text-[#7FC3C9]"
        progressBarColor="bg-[#7FC3C9]"
        headGlowColor="#7FC3C9"
      />

      <div id="case-study-content">
        {/* ── Hero ── */}
        <section id="overview" className={`${pad} pt-24 md:pt-32 pb-12 md:pb-16`}>
          <div className="max-w-[1190px] mx-auto">
            <div className="flex justify-between items-start gap-8">
              <motion.div className="flex-1 min-w-0 max-w-[780px]" variants={heroParent} initial="hidden" animate="visible">
                <motion.span variants={heroChild} className="case-tag block mb-6 text-white/50">
                  ChemoBuddy · Healthcare product design · with Mayo Clinic
                </motion.span>
                <motion.h1
                  variants={heroChild}
                  className="font-display mb-7 text-white"
                  style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.2rem)", lineHeight: 1.05 }}
                >
                  Chemotherapy, explained <em className="text-white/60">gently</em>
                </motion.h1>
                <motion.p variants={heroChild} className="text-[17px] md:text-[19px] leading-relaxed max-w-[600px] text-white/70">
                  A companion app that turns a thick treatment binder into a calm home screen, short lessons and a
                  symptom tracker you can point at. Designed in ten weeks with clinicians at Mayo Clinic.
                </motion.p>
                <motion.div variants={heroChild} className="mt-8">
                  <span className="inline-flex items-center gap-2 min-h-9 px-4 rounded-full border border-[#E8C468]/25 bg-[#E8C468]/[0.07] text-[#F1DCA0] text-[14px]">
                    <Trophy size={14} aria-hidden="true" />
                    Selected for a Mayo Clinic Observership
                  </span>
                </motion.div>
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
                ["Role", "UX design and research"],
                ["Partners", "Mayo Clinic and ASU"],
                ["Timeline", "10 weeks, 2025"],
                ["Platform", "Mobile app"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="case-tag text-white/40 mb-1.5">{k}</dt>
                  <dd className="text-white/85 text-[15px] leading-snug">{v}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </section>

        {/* ── Stage ── */}
        <section aria-label="ChemoBuddy key visual" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HeroStage />
          </FadeIn>
        </section>

        {/* ── Problem ── */}
        <section id="problem" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Problem"
              title="Two hundred pages, and the questions come at night"
              body="Patients leave the clinic with a binder of generic printouts. The worry starts later, at home, when no one is there to ask."
            />
            <div className="grid md:grid-cols-3 gap-3 md:gap-5">
              {[
                { icon: BookX, title: "Too much, too general", body: "Printed guides rarely match your drug, your stage or your energy that day." },
                { icon: MoonStar, title: "Alone at 2 a.m.", body: "Questions and fear arrive when the clinic is closed." },
                { icon: CircleHelp, title: "Is this normal?", body: "It's hard to tell an expected side effect from an emergency." },
              ].map((p, i) => (
                <FadeIn key={p.title} delay={i * 0.08}>
                  <div className="group/p h-full flex md:block gap-4 rounded-3xl bg-white/[0.04] ring-1 ring-white/[0.06] p-5 md:p-8 transition-colors duration-300 hover:bg-white/[0.06]">
                    <span className="shrink-0 inline-flex w-11 h-11 rounded-2xl items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/p:-rotate-6 group-hover/p:scale-110 motion-reduce:transition-none motion-reduce:group-hover/p:transform-none" style={{ backgroundColor: "rgba(127,195,201,0.12)", color: "#7FC3C9" }}>
                      <p.icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="md:mt-6 text-white text-[17px] font-medium">{p.title}</p>
                      <p className="mt-1.5 md:mt-2 text-white/55 text-[15px] leading-relaxed">{p.body}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── Welcome ── */}
        <section aria-labelledby="welcome-title" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn className="mb-12 md:mb-16">
              <span className="case-tag block mb-5" style={{ color: "#7FC3C9" }}>
                First open
              </span>
              <h2 id="welcome-title" className="case-section-title">A welcome, not a form</h2>
              <p className="case-body-lg text-white/60 mt-5">
                Four warm slides, then a five-digit code from the care team pulls in the treatment plan. No typing in
                drug names.
              </p>
            </FadeIn>
            <ShotRow>
              <Shot src={scr(welcome1Lg, welcome1Sm)} index={0} sizes="(min-width: 768px) 270px, 68vw" title="A companion" caption="Guidance through the whole journey." alt="Welcome to your companion, with a patient and her doctor" />
              <Shot src={scr(welcome2Lg, welcome2Sm)} index={1} sizes="(min-width: 768px) 270px, 68vw" title="A dashboard" caption="Everything in the care plan in one place." alt="Your journey dashboard, with pharmacists in the background" />
              <Shot src={scr(welcome3Lg, welcome3Sm)} index={2} sizes="(min-width: 768px) 270px, 68vw" title="The care team" caption="Doctors and nurses, a message away." alt="Connect with your care team, with a smiling doctor" />
              <Shot src={scr(welcome4Lg, welcome4Sm)} index={3} sizes="(min-width: 768px) 270px, 68vw" title="Any doubt" caption="A chat that is there day and night." alt="Have doubts? Let's chat, with a hand holding a phone" />
            </ShotRow>
          </div>
        </section>

        {/* ── Home ── */}
        <section id="home" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <ProgressDemo />
          </FadeIn>
        </section>

        {/* ── Companion ── */}
        <section id="companion" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Companion"
              title="Ask anything, learn it your way"
              body="The chat knows the treatment plan, so answers are about your drugs, not drugs in general. Each lesson comes as video, audio or text."
            />
            <ShotRow>
              <Shot src={scr(chatHomeLg, chatHomeSm)} index={0} sizes="(min-width: 768px) 270px, 68vw" title="Pick up where you left off" caption="Past chats, by date and topic." alt="Hello Sarah, welcome to ChemoBuddy, with past chats and Start new chat" />
              <Shot src={scr(chatFormatLg, chatFormatSm)} index={1} sizes="(min-width: 768px) 270px, 68vw" title="Choose a format" caption="Video, audio, flashcards or a text guide." alt="The chat asking which learning format works best, with video session chosen" />
              <Shot src={scr(chatVideoLg, chatVideoSm)} index={2} sizes="(min-width: 768px) 270px, 68vw" title="Two-minute lessons" caption="Short videos about your own medicines." alt="A video lesson: what is Cabozantinib and Nivolumab, by Dr. Emily Carter" />
              <Shot src={scr(chatQuizLg, chatQuizSm)} index={3} sizes="(min-width: 768px) 270px, 68vw" title="A quick check" caption="Two questions to make it stick." alt="A quiz in the chat: how is Nivolumab given, with the correct answer chosen" />
            </ShotRow>
          </div>
        </section>

        {/* ── Symptoms ── */}
        <section id="symptoms" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Symptoms"
              title="Point to where it hurts"
              body="No medical words needed. Tap the body, turn the head, mark the spot and rate it. The care team sees exactly what you meant."
            />
            <FadeIn>
              <SymptomDemo />
            </FadeIn>
          </div>
        </section>

        {/* ── Safety ── */}
        <section id="safety" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn>
              <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] grid md:grid-cols-[0.9fr_1.1fr] items-center gap-10 md:gap-6 px-7 pt-10 md:px-14 md:py-14 bg-[#FBEDEC]">
                <div style={{ color: "#3A1416" }}>
                  <span className="flex items-center gap-2.5 text-[14px] mb-3 font-medium" style={{ color: "#B3282D" }}>
                    <span className="relative flex w-2.5 h-2.5" aria-hidden="true">
                      <span className="cb-alert absolute inset-0 rounded-full" style={{ backgroundColor: ALERT }} />
                      <span className="relative w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ALERT }} />
                    </span>
                    Found in testing
                  </span>
                  <p className="font-display leading-[1.05]" style={{ fontSize: "clamp(2rem, 3.8vw, 3.1rem)" }}>
                    When it's urgent, it says so
                  </p>
                  <p className="mt-5 text-[16px] leading-relaxed max-w-[27rem] opacity-80">
                    Testers typed emergencies into a chat built for learning. Now a fever of 104°F gets a clear warning,
                    a Call clinic button and the nearest ER, never a lesson.
                  </p>
                </div>
                <div className="relative flex justify-center items-end gap-4 md:gap-8 -mb-24 md:mb-0">
                  <Phone src={scr(flagLg, flagSm)} className="w-[46%] max-w-[260px] md:-translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="The chat replying to a 104°F fever with an urgent warning, Call clinic and Nearest ER" />
                  <Phone src={scr(flagErLg, flagErSm)} className="w-[46%] max-w-[260px] md:translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="The chat listing the nearest emergency rooms with distances" />
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── Library ── */}
        <section aria-labelledby="library-title" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn className="mb-12 md:mb-16">
              <span className="case-tag block mb-5" style={{ color: "#7FC3C9" }}>
                Library
              </span>
              <h2 id="library-title" className="case-section-title">Small lessons for hard days</h2>
              <p className="case-body-lg text-white/60 mt-5">
                Hydration, food, fatigue and feelings, each in two minutes. One illustrated character carries every
                lesson, so it feels like a friend, not a textbook.
              </p>
            </FadeIn>
            <FadeIn>
              <Library />
            </FadeIn>
          </div>
        </section>

        {/* ── Results ── */}
        <section id="results" className={`${pad} pb-20 md:pb-28`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Results"
              title="Tested with a clinician and two role-play patients"
              body="Three moderated think-aloud sessions shaped the last round: calmer chat spacing, the emergency warning and audio summaries."
            />
            <FadeIn>
              <dl className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10 pt-8 border-t border-white/10">
                {[
                  { n: 94, suffix: "%", label: "of tasks completed" },
                  { n: 65, prefix: "−", suffix: "%", label: "less information overwhelm" },
                  { n: 10, label: "weeks from research to tested prototype" },
                ].map((m) => (
                  <div key={m.label}>
                    <dt className="sr-only">{m.label}</dt>
                    <dd>
                      <span className="block font-display text-white leading-none" style={{ fontSize: "clamp(3rem, 6vw, 4.8rem)" }}>
                        <CountUp to={m.n} prefix={m.prefix} suffix={m.suffix} />
                      </span>
                      <span className="block mt-3 text-white/55 text-[15px]">{m.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>

            <FadeIn delay={0.08}>
              <figure className="mt-16 md:mt-24">
                <blockquote className="font-display text-white max-w-[22ch]" style={{ fontSize: "clamp(2.2rem, 4.6vw, 4rem)", lineHeight: 1.05 }}>
                  “It doesn't feel like an app. <em className="text-white/55">It feels like a companion.”</em>
                </blockquote>
                <figcaption className="mt-6 text-white/45 text-[15px]">A test participant</figcaption>
              </figure>
            </FadeIn>

            <p className="mt-14 text-white/45 text-[14px] leading-relaxed max-w-[64ch]">
              With Dr. Irbaz Riaz and Dr. Umar Janjua at Mayo Clinic, and Shah Noor Shafqat at ASU. ChemoBuddy is an
              education tool; it never diagnoses, and urgent questions always go to the care team.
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
