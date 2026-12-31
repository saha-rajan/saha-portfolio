import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ViewSwitch, type CaseView } from "../components/chemobuddy/ViewSwitch";
import { ResearchView, RESEARCH_SECTIONS } from "../components/chemobuddy/ResearchView";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { MoonStar, BookX, CircleHelp, Trophy, CircleCheck, TrendingDown } from "lucide-react";
import { CaseStudyNav } from "../components/CaseStudyNav";
import { ACCENT, ALERT, CountUp, DEEP, FadeIn, MINT, SectionHead, TEAL, pad, plusTile } from "../components/chemobuddy/kit";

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
import me1Lg from "../../assets/chemobuddy/cb-me-1.webp";
import me1Sm from "../../assets/chemobuddy/cb-me-1-750.webp";
import me2Lg from "../../assets/chemobuddy/cb-me-2.webp";
import me2Sm from "../../assets/chemobuddy/cb-me-2-750.webp";
import me3Lg from "../../assets/chemobuddy/cb-me-3.webp";
import me3Sm from "../../assets/chemobuddy/cb-me-3-750.webp";
import me4Lg from "../../assets/chemobuddy/cb-me-4.webp";
import me4Sm from "../../assets/chemobuddy/cb-me-4-750.webp";
import ask1Lg from "../../assets/chemobuddy/cb-ask-1.webp";
import ask1Sm from "../../assets/chemobuddy/cb-ask-1-750.webp";
import ask2Lg from "../../assets/chemobuddy/cb-ask-2.webp";
import ask2Sm from "../../assets/chemobuddy/cb-ask-2-750.webp";
import ask3Lg from "../../assets/chemobuddy/cb-ask-3.webp";
import ask3Sm from "../../assets/chemobuddy/cb-ask-3-750.webp";
import ask4Lg from "../../assets/chemobuddy/cb-ask-4.webp";
import ask4Sm from "../../assets/chemobuddy/cb-ask-4-750.webp";
import lesson1Lg from "../../assets/chemobuddy/cb-lesson-1.webp";
import lesson1Sm from "../../assets/chemobuddy/cb-lesson-1-750.webp";
import lesson2Lg from "../../assets/chemobuddy/cb-lesson-2.webp";
import lesson2Sm from "../../assets/chemobuddy/cb-lesson-2-750.webp";
import lesson3Lg from "../../assets/chemobuddy/cb-lesson-3.webp";
import lesson3Sm from "../../assets/chemobuddy/cb-lesson-3-750.webp";
import lesson4Lg from "../../assets/chemobuddy/cb-lesson-4.webp";
import lesson4Sm from "../../assets/chemobuddy/cb-lesson-4-750.webp";
import lesson5Lg from "../../assets/chemobuddy/cb-lesson-5.webp";
import lesson5Sm from "../../assets/chemobuddy/cb-lesson-5-750.webp";
import lesson6Lg from "../../assets/chemobuddy/cb-lesson-6.webp";
import lesson6Sm from "../../assets/chemobuddy/cb-lesson-6-750.webp";
import lib1Lg from "../../assets/chemobuddy/cb-lib-1.webp";
import lib1Sm from "../../assets/chemobuddy/cb-lib-1-750.webp";
import lib2Lg from "../../assets/chemobuddy/cb-lib-2.webp";
import lib2Sm from "../../assets/chemobuddy/cb-lib-2-750.webp";
import lib3Lg from "../../assets/chemobuddy/cb-lib-3.webp";
import lib3Sm from "../../assets/chemobuddy/cb-lib-3-750.webp";
import sym1Lg from "../../assets/chemobuddy/cb-sym-1.webp";
import sym1Sm from "../../assets/chemobuddy/cb-sym-1-750.webp";
import sym2Lg from "../../assets/chemobuddy/cb-sym-2.webp";
import sym2Sm from "../../assets/chemobuddy/cb-sym-2-750.webp";
import sym3Lg from "../../assets/chemobuddy/cb-sym-3.webp";
import sym3Sm from "../../assets/chemobuddy/cb-sym-3-750.webp";
import sym4Lg from "../../assets/chemobuddy/cb-sym-4.webp";
import sym4Sm from "../../assets/chemobuddy/cb-sym-4-750.webp";
import sym5Lg from "../../assets/chemobuddy/cb-sym-5.webp";
import sym5Sm from "../../assets/chemobuddy/cb-sym-5-750.webp";
import sym6Lg from "../../assets/chemobuddy/cb-sym-6.webp";
import sym6Sm from "../../assets/chemobuddy/cb-sym-6-750.webp";
import sym7Lg from "../../assets/chemobuddy/cb-sym-7.webp";
import sym7Sm from "../../assets/chemobuddy/cb-sym-7-750.webp";
import setup1 from "../../assets/chemobuddy/cb-setup-1.webp";
import setup2 from "../../assets/chemobuddy/cb-setup-2.webp";
import setup3 from "../../assets/chemobuddy/cb-setup-3.webp";
import flagLg from "../../assets/chemobuddy/cb-flag.webp";
import flagSm from "../../assets/chemobuddy/cb-flag-750.webp";
import flagErLg from "../../assets/chemobuddy/cb-flag-er.webp";
import flagErSm from "../../assets/chemobuddy/cb-flag-er-750.webp";

type Screen = { lg: string; sm: string };
const scr = (lg: string, sm: string): Screen => ({ lg, sm });

type Step = { label: string; note: string; src: Screen; alt: string };

const DASH = [
  { pct: 0, label: "Day one", src: scr(dash0Lg, dash0Sm), alt: "Home before the clinic syncs: treatment progress 0%, no appointments or medicines yet" },
  { pct: 10, label: "Cycle one", src: scr(dash10Lg, dash10Sm), alt: "Home at 10% treatment progress with an oncology follow-up and Cabozantinib 60 mg once daily" },
  { pct: 50, label: "Halfway", src: scr(dash50Lg, dash50Sm), alt: "Home at 50% treatment progress with the next appointment and next IV dose" },
  { pct: 100, label: "Finished", src: scr(dash100Lg, dash100Sm), alt: "Home at 100%: treatment completed on 23 February 2026, with follow-up supplements" },
];

const HOME_NOTES = [
  { title: "One ring, one answer", body: "“Where am I in treatment?” was the first question in every interview." },
  { title: "Last synced 2h ago", body: "Added after testing, so people trust that the plan is current." },
  { title: "Only the next visit and today's medicines", body: "Not a calendar. Pulled from the clinic, never typed in." },
  { title: "Three tabs", body: "Home, Chat and Education. Large targets for tired or numb hands." },
];

const ME: Step[] = [
  { label: "A few quick questions", note: "Birthday, work and energy, one tap each", src: scr(me1Lg, me1Sm), alt: "The companion asking for a date of birth with a wheel picker" },
  { label: "Your cancer", note: "Kidney, breast, lung, colon or other", src: scr(me2Lg, me2Sm), alt: "The companion asking which cancer is being treated, with Kidney chosen" },
  { label: "Your treatment", note: "Or “Not sure yet”, which is fine too", src: scr(me3Lg, me3Sm), alt: "The companion asking about treatment type, with Chemotherapy chosen" },
  { label: "Ready", note: "What it can help with, in plain words", src: scr(me4Lg, me4Sm), alt: "All set, Sarah: a list of what the companion can help with and a Start chatting button" },
];

const ASK = [
  { title: "Ask in your own words", caption: "“I was told I'll start Cabozantinib and Nivolumab soon. Can you tell me what they do?”", src: scr(ask1Lg, ask1Sm), alt: "Sarah asking the education assistant what her two new medicines do" },
  { title: "An answer about your drugs", caption: "Grounded in the treatment plan, with a link to the matching lesson.", src: scr(ask2Lg, ask2Sm), alt: "The assistant explaining Cabozantinib and Nivolumab, with a video lesson link and Simplify the answer" },
  { title: "Simplify the answer", caption: "One tap rewrites it in shorter, plainer words, and offers video, audio or an article.", src: scr(ask3Lg, ask3Sm), alt: "A simpler answer with Video, Audio and Article options" },
  { title: "Straight into the lesson", caption: "A two-minute video by a clinician, saved for later with one tap.", src: scr(ask4Lg, ask4Sm), alt: "The video lesson What is Cabozantinib and Nivolumab by Dr. Emily Carter" },
];

const LESSON: Step[] = [
  { label: "Start a guided session", note: "Built from the plan the clinic shared", src: scr(lesson1Lg, lesson1Sm), alt: "Welcome to your guided chemotherapy education session, with a Start education button" },
  { label: "See what it covers", note: "Your two drugs, side effects and support", src: scr(lesson2Lg, lesson2Sm), alt: "A short video series outline covering Cabozantinib, Nivolumab, side effects and support" },
  { label: "Watch, then mark it done", note: "Short videos, one at a time", src: scr(lesson3Lg, lesson3Sm), alt: "A video in the chat with a Mark the video as done button" },
  { label: "Three quick questions", note: "“Just to help you remember, not a test”", src: scr(lesson4Lg, lesson4Sm), alt: "Question 1: when should you take your Cabozantinib tablet" },
  { label: "Feedback that teaches", note: "Each answer explains why", src: scr(lesson5Lg, lesson5Sm), alt: "Correct, with an explanation, then question 3 about what to report right away" },
  { label: "Done, and what's next", note: "Offers the next topic: self-care and food", src: scr(lesson6Lg, lesson6Sm), alt: "Nice work, Sarah, with an offer to continue to self-care and nutrition" },
];

const LIBRARY = [
  { title: "Video", caption: "Two-minute lessons for days with energy to watch.", src: scr(lib1Lg, lib1Sm), alt: "The education library on the Video tab, grouped into a first-cycle guide and emotional support" },
  { title: "Audio", caption: "Listen lying down, eyes closed.", src: scr(lib2Lg, lib2Sm), alt: "The education library on the Audio tab, grouped by first cycle, emotional support, diet and red flags" },
  { title: "Text", caption: "Two-minute reads for when sound isn't an option.", src: scr(lib3Lg, lib3Sm), alt: "The education library on the Text tab with two-minute reads" },
];

const STEPS: Step[] = [
  { label: "Say it in the chat", note: "“I have severe headache.”", src: scr(sym1Lg, sym1Sm), alt: "Sarah tells the chat she has a severe headache and is asked to show where" },
  { label: "Body", note: "Tap the part of the body", src: scr(sym2Lg, sym2Sm), alt: "Record your symptom: a full body map split into head and neck, upper body and lower body" },
  { label: "Area", note: "Turn the head to the right view", src: scr(sym3Lg, sym3Sm), alt: "Four views of the head, with the back view selected" },
  { label: "Spot", note: "Point at the exact muscle", src: scr(sym4Lg, sym4Sm), alt: "A 3D head with the occipitofrontalis and occipitalis highlighted" },
  { label: "Pain", note: "Rate each spot from 1 to 5", src: scr(sym5Lg, sym5Sm), alt: "Rate the pain level from 1 to 5 for each selected spot" },
  { label: "Details", note: "Severity, timing, notes or a photo", src: scr(sym6Lg, sym6Sm), alt: "Record your symptom with a severity scale, start and end time, notes and photo upload" },
  { label: "Saved for the care team", note: "Then advice, another symptom or the log", src: scr(sym7Lg, sym7Sm), alt: "Got it, your symptom is recorded, with Get advice, Add another symptom and View my symptom log" },
];

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "setup", label: "Setup" },
  { id: "home", label: "Home" },
  { id: "ask", label: "Ask" },
  { id: "learn", label: "Learn" },
  { id: "symptoms", label: "Symptoms" },
  { id: "safety", label: "Safety" },
  { id: "results", label: "Results" },
];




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
// `children` replaces the single image (used for screens that swap in place)
function Phone({
  src,
  alt = "",
  className = "",
  eager = false,
  sizes = "(min-width: 768px) 340px, 72vw",
  children,
}: {
  src?: Screen;
  alt?: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
  children?: ReactNode;
}) {
  return (
    <div className={className}>
      <div
        className="relative bg-[#101416] p-[2.2%] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_60px_-20px_rgba(0,0,0,0.55)]"
        style={{ borderRadius: FRAME_RADIUS }}
      >
        <div className="relative overflow-hidden isolate bg-white" style={{ borderRadius: SCREEN_RADIUS }}>
          {children ?? (src && <ScreenImg src={src} alt={alt} sizes={sizes} eager={eager} />)}
        </div>
      </div>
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
  eager,
}: {
  src: Screen;
  sizes: string;
  alt: string;
  className: string;
  rotate: number;
  fromX: string;
  delay: number;
  eager?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className}>
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, x: fromX, rotate: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, x: 0, rotate, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 90, damping: 14, delay }}
      >
        <div className="cb-float" style={{ animationDelay: `${-delay * 8}s` }}>
          <Phone src={src} alt={alt} eager={eager} sizes={sizes} />
        </div>
      </motion.div>
    </motion.div>
  );
}

function HeroStage() {
  return (
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px]" style={plusTile}>
      <div className="mx-auto max-w-[920px] px-7 pt-10 md:px-14 md:pt-14">
        {/* Three phones on wide screens, one on phones */}
        <div className="relative h-[440px] sm:h-[540px] md:h-[620px] lg:h-[660px]">
          <StagePhone
            src={scr(ask3Lg, ask3Sm)}
            sizes="260px"
            alt="A simpler answer about Cabozantinib and Nivolumab with Video, Audio and Article options"
            className="hidden md:block absolute w-[37%] left-[2%] top-[18%]"
            rotate={-7}
            fromX="45%"
            delay={0.35}
          />
          <StagePhone
            src={scr(sym4Lg, sym4Sm)}
            sizes="260px"
            alt="The symptom tracker with a spot on the back of the head highlighted"
            className="hidden md:block absolute w-[37%] right-[0%] top-[20%]"
            rotate={7}
            fromX="-45%"
            delay={0.45}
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
          />
        </div>
      </div>
    </div>
  );
}

// The home screen at four points in treatment; the ring fills as you go
function ProgressDemo() {
  const { ref, index, pick } = useAutoStep(DASH.length, 2600);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[28px] md:rounded-[36px] grid md:grid-cols-[1fr_1fr] items-center gap-10 md:gap-6 px-7 pt-10 md:px-14 md:py-14" style={plusTile}>
      <div style={{ color: DEEP }}>
        <span className="block text-[14px] mb-3 font-medium" style={{ color: TEAL }}>
          Home, from day one to the last cycle
        </span>
        <p className="font-display leading-[1.05]" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)" }}>
          Where am I in treatment?
        </p>
        <ul className="mt-6 space-y-3 max-w-[27rem]">
          {HOME_NOTES.map((n) => (
            <li key={n.title} className="flex gap-3">
              <span className="mt-[9px] w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: TEAL }} aria-hidden="true" />
              <span className="text-[15px] leading-relaxed">
                <span className="font-medium">{n.title}.</span> <span className="opacity-75">{n.body}</span>
              </span>
            </li>
          ))}
        </ul>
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
                  <motion.span layoutId="cb-progress-pill" className="absolute inset-0 rounded-full" style={{ backgroundColor: TEAL }} transition={{ type: "spring", stiffness: 400, damping: 32 }} />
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

// Connecting to the clinic: three short cards, then a home screen that is already filled in
function SetupFlow() {
  const cards = [
    { src: setup1, title: "Enter the code", alt: "Verify your patient code: five digit boxes and a Verify button" },
    { src: setup2, title: "It connects", alt: "Your code is verified: fetching appointments, care team, medication list and treatment plan" },
    { src: setup3, title: "Check your record", alt: "We found your treatment record at Mayo Clinic: name, age, diagnosis and regimen, with Confirm" },
  ];
  return (
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] px-6 py-10 md:px-14 md:py-14" style={plusTile}>
      <div className="grid md:grid-cols-[1.25fr_0.75fr] gap-10 md:gap-12 items-center">
        <ol className="grid gap-4 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3" aria-label="Connecting to the clinic">
          {cards.map((c, i) => (
            <FadeIn key={c.title} delay={i * 0.08}>
              <li className="list-none">
                <span className="block text-[13px] font-medium mb-2" style={{ color: TEAL }}>
                  {i + 1} · {c.title}
                </span>
                <img src={c.src} alt={c.alt} width={1029} height={930} loading="lazy" decoding="async" className="block w-full h-auto rounded-2xl shadow-[0_16px_32px_-18px_rgba(22,63,74,0.45)]" />
              </li>
            </FadeIn>
          ))}
        </ol>
        <div className="flex flex-col items-center">
          <span className="block text-[13px] font-medium mb-2 self-center" style={{ color: TEAL }}>
            4 · Home, already filled in
          </span>
          <Phone src={scr(dash10Lg, dash10Sm)} className="w-[62%] md:w-[80%] max-w-[260px]" sizes="(min-width: 768px) 260px, 60vw" alt="Home at 10% with the next oncology follow-up and today's Cabozantinib dose, synced from the clinic" />
        </div>
      </div>
    </div>
  );
}

// A flow tied to scroll: the phone stays pinned while each scroll step swaps the screen
function ScrollFlow({ steps, label, flip = false }: { steps: Step[]; label: string; flip?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setIndex(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length))));
  });
  // Clicking a step scrolls to its slice, so scroll stays the single source of truth
  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (run * (i + 0.5)) / steps.length, behavior: "smooth" });
  };
  const cur = steps[index];
  return (
    <div ref={ref} className="relative" style={{ height: `${steps.length * 55 + 45}vh` }}>
      <div className="sticky top-0 h-[100svh] flex items-center pt-16 md:pt-14">
        <div className="w-full grid md:grid-cols-[1fr_1fr] gap-6 md:gap-16 items-center">
          <div className={`hidden md:block ${flip ? "md:order-2" : ""}`}>
            <ol className="space-y-1" aria-label={label}>
              {steps.map((s, i) => {
                const on = i === index;
                const done = i < index;
                return (
                  <li key={s.label}>
                    <button
                      type="button"
                      aria-current={on ? "step" : undefined}
                      onClick={() => go(i)}
                      className="group/step w-full text-left flex items-center gap-4 min-h-14 py-2 px-3 -mx-3 rounded-2xl transition-colors duration-300 hover:bg-white/[0.04]"
                    >
                      <span
                        className="relative shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-medium tabular-nums transition-colors duration-300"
                        style={{ backgroundColor: on ? TEAL : done ? "rgba(127,195,201,0.18)" : "rgba(255,255,255,0.06)", color: on ? "#fff" : done ? "#7FC3C9" : "rgba(255,255,255,0.5)" }}
                      >
                        {i + 1}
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
              <motion.div className="h-full rounded-full origin-left" style={{ backgroundColor: ACCENT, scaleX: scrollYProgress }} />
            </div>
          </div>
          <div className={`flex flex-col items-center ${flip ? "md:order-1" : ""}`}>
            <div className="relative w-[54%] max-w-[300px] md:w-[72%] md:max-w-[320px]">
              <Phone className="relative" sizes="(min-width: 768px) 320px, 60vw">
                <SwapScreens screens={steps} index={index} sizes="(min-width: 768px) 320px, 60vw" />
              </Phone>
            </div>
            <div className="md:hidden mt-6 text-center min-h-[3.5rem]" aria-live="polite">
              <span className="block text-[13px] font-medium tabular-nums" style={{ color: ACCENT }}>
                {index + 1} / {steps.length}
              </span>
              <span className="block text-white text-[16px] mt-1">{cur.label}</span>
              <span className="block text-white/55 text-[14px]">{cur.note}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// A flow played back step by step: the list on one side, the phone on the other
function FlowDemo({ steps, label, flip = false }: { steps: Step[]; label: string; flip?: boolean }) {
  const { ref, index, pick } = useAutoStep(steps.length, 2400);
  return (
    <div ref={ref} className="grid md:grid-cols-[1fr_1fr] gap-10 md:gap-16 items-center">
      <div className={flip ? "md:order-2" : ""}>
        <ol className="space-y-1" aria-label={label}>
          {steps.map((s, i) => {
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
                    {i + 1}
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
          <motion.div className="h-full rounded-full origin-left" style={{ backgroundColor: ACCENT }} animate={{ scaleX: (index + 1) / steps.length }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
        </div>
      </div>
      <div className={`flex justify-center ${flip ? "md:order-1" : ""}`}>
        <div className="relative w-[72%] max-w-[320px]">
          <Phone className="relative" sizes="(min-width: 768px) 320px, 66vw">
            <SwapScreens screens={steps} index={index} sizes="(min-width: 768px) 320px, 66vw" />
          </Phone>
        </div>
      </div>
    </div>
  );
}

// Keyframes for the idle loops; all of them stop for people who ask for less motion
const CB_CSS = `
@media (prefers-reduced-motion: no-preference) {
  .cb-float { animation: cb-float 6s ease-in-out infinite; }
  .cb-alert { animation: cb-ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite; }
}
@keyframes cb-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes cb-ping { 0% { transform: scale(1); opacity: 0.55; } 80%, 100% { transform: scale(1.9); opacity: 0; } }
`;

export function ChemoBuddyCaseStudy() {
  const reduce = useReducedMotion();
  // ?view=research opens the research side; the switch sits in the header's top-right corner
  const [params, setParams] = useSearchParams();
  const view: CaseView = params.get("view") === "research" ? "research" : "visual";
  const setView = (v: CaseView) => {
    if (v === view) return;
    setParams(v === "research" ? { view: "research" } : {}, { replace: true });
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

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
      <ViewSwitch view={view} onChange={setView} />
      <CaseStudyNav
        key={view}
        metaText={view === "research" ? "CHEMOBUDDY · RESEARCH" : "CHEMOBUDDY"}
        sections={view === "research" ? RESEARCH_SECTIONS : NAV_SECTIONS}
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
                <motion.div variants={heroChild} className="mt-8 flex flex-wrap gap-2.5 lg:flex-nowrap lg:w-max">
                  <span className="inline-flex items-center gap-2 min-h-9 px-4 rounded-full border border-[#E8C468]/25 bg-[#E8C468]/[0.07] text-[#F1DCA0] text-[14px]">
                    <Trophy size={14} aria-hidden="true" />
                    Selected for a Mayo Clinic Observership
                  </span>
                  <span className="inline-flex items-center gap-2 min-h-9 px-4 rounded-full border border-[#7FC3C9]/25 bg-[#7FC3C9]/[0.07] text-[#BFE3E6] text-[14px]">
                    <CircleCheck size={14} aria-hidden="true" />
                    <span><CountUp to={94} suffix="%" /> of tasks completed</span>
                  </span>
                  <span className="inline-flex items-center gap-2 min-h-9 px-4 rounded-full border border-[#7FC3C9]/25 bg-[#7FC3C9]/[0.07] text-[#BFE3E6] text-[14px]">
                    <TrendingDown size={14} aria-hidden="true" />
                    <span><CountUp to={65} suffix="%" /> less information overwhelm</span>
                  </span>
                </motion.div>
              </motion.div>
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

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.35, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {view === "research" ? (
              <ResearchView />
            ) : (
              <>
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

        {/* ── Setup ── */}
        <section id="setup" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Setup"
              title="A code from the clinic, not a form"
              body="The care team hands over a five-digit code. ChemoBuddy pulls in appointments, medicines and the treatment plan, so no one has to type a drug name."
            />
            <FadeIn>
              <SetupFlow />
            </FadeIn>
          </div>
        </section>

        {/* ── Getting to know you ── */}
        <section aria-labelledby="me-title" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn className="mb-12 md:mb-16">
              <span className="case-tag block mb-5" style={{ color: ACCENT }}>
                Personalise
              </span>
              <h2 id="me-title" className="case-section-title">Getting to know you, one tap at a time</h2>
              <p className="case-body-lg text-white/60 mt-5">
                A short conversation instead of a settings page. Every answer is a button, and every question can be
                skipped.
              </p>
            </FadeIn>
            <FadeIn>
              <FlowDemo steps={ME} label="Personalising the companion" flip />
            </FadeIn>
          </div>
        </section>

        {/* ── Home ── */}
        <section id="home" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <ProgressDemo />
          </FadeIn>
        </section>

        {/* ── Ask ── */}
        <section id="ask" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Ask"
              title="A question about your own medicines"
              body="The chat knows the treatment plan, so the answer is about Cabozantinib and Nivolumab, not chemo in general. Too much? One tap makes it simpler."
            />
            <ShotRow>
              {ASK.map((a, i) => (
                <Shot key={a.title} src={a.src} index={i} sizes="(min-width: 768px) 270px, 68vw" title={a.title} caption={a.caption} alt={a.alt} />
              ))}
            </ShotRow>
          </div>
        </section>

        {/* ── Learn ── */}
        <section id="learn" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Learn"
              title="A guided session before the first infusion"
              body="Short videos about the exact regimen, then three gentle questions. Wrong answers explain, they don't mark you down."
            />
            <ScrollFlow steps={LESSON} label="A guided education session" />

            <FadeIn className="mt-20 md:mt-28 mb-10 md:mb-12">
              <p className="text-white text-[19px] md:text-[22px] font-medium">Or browse the library by format</p>
              <p className="mt-2 text-white/55 text-[15px] md:text-[16px] leading-relaxed max-w-[40rem]">
                The same lessons as video, audio or text, grouped by cycle, so people pick what their energy allows that day.
              </p>
            </FadeIn>
            <ShotRow cols={3}>
              {LIBRARY.map((l, i) => (
                <Shot key={l.title} src={l.src} index={i} sizes="(min-width: 768px) 340px, 68vw" title={l.title} caption={l.caption} alt={l.alt} />
              ))}
            </ShotRow>
          </div>
        </section>

        {/* ── Symptoms ── */}
        <section id="symptoms" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Symptoms"
              title="Point to where it hurts"
              body="It starts in the chat, in plain words. Then tap the body, turn the head, mark the spot and rate it. The care team sees exactly what you meant."
            />
            <ScrollFlow steps={STEPS} label="Recording a symptom" flip />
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

              </>
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
