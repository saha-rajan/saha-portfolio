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

type Screen = { lg: string; sm: string };
import s0106Lg from "../../assets/chemobuddy/s-0106.webp";
import s0106Sm from "../../assets/chemobuddy/s-0106-750.webp";
import s0107Lg from "../../assets/chemobuddy/s-0107.webp";
import s0107Sm from "../../assets/chemobuddy/s-0107-750.webp";
import s0109Lg from "../../assets/chemobuddy/s-0109.webp";
import s0109Sm from "../../assets/chemobuddy/s-0109-750.webp";
import s0203Lg from "../../assets/chemobuddy/s-0203.webp";
import s0203Sm from "../../assets/chemobuddy/s-0203-750.webp";
import s0204Lg from "../../assets/chemobuddy/s-0204.webp";
import s0204Sm from "../../assets/chemobuddy/s-0204-750.webp";
import s0206Lg from "../../assets/chemobuddy/s-0206.webp";
import s0206Sm from "../../assets/chemobuddy/s-0206-750.webp";
import s0207Lg from "../../assets/chemobuddy/s-0207.webp";
import s0207Sm from "../../assets/chemobuddy/s-0207-750.webp";
import s0208Lg from "../../assets/chemobuddy/s-0208.webp";
import s0208Sm from "../../assets/chemobuddy/s-0208-750.webp";
import s0209Lg from "../../assets/chemobuddy/s-0209.webp";
import s0209Sm from "../../assets/chemobuddy/s-0209-750.webp";
import s0210Lg from "../../assets/chemobuddy/s-0210.webp";
import s0210Sm from "../../assets/chemobuddy/s-0210-750.webp";
import s0301Lg from "../../assets/chemobuddy/s-0301.webp";
import s0301Sm from "../../assets/chemobuddy/s-0301-750.webp";
import s0302Lg from "../../assets/chemobuddy/s-0302.webp";
import s0302Sm from "../../assets/chemobuddy/s-0302-750.webp";
import s0303Lg from "../../assets/chemobuddy/s-0303.webp";
import s0303Sm from "../../assets/chemobuddy/s-0303-750.webp";
import s0304Lg from "../../assets/chemobuddy/s-0304.webp";
import s0304Sm from "../../assets/chemobuddy/s-0304-750.webp";
import s0305Lg from "../../assets/chemobuddy/s-0305.webp";
import s0305Sm from "../../assets/chemobuddy/s-0305-750.webp";
import s0307Lg from "../../assets/chemobuddy/s-0307.webp";
import s0307Sm from "../../assets/chemobuddy/s-0307-750.webp";
import s0401Lg from "../../assets/chemobuddy/s-0401.webp";
import s0401Sm from "../../assets/chemobuddy/s-0401-750.webp";
import s0403Lg from "../../assets/chemobuddy/s-0403.webp";
import s0403Sm from "../../assets/chemobuddy/s-0403-750.webp";
import s0404Lg from "../../assets/chemobuddy/s-0404.webp";
import s0404Sm from "../../assets/chemobuddy/s-0404-750.webp";
import s0405Lg from "../../assets/chemobuddy/s-0405.webp";
import s0405Sm from "../../assets/chemobuddy/s-0405-750.webp";
import s0406Lg from "../../assets/chemobuddy/s-0406.webp";
import s0406Sm from "../../assets/chemobuddy/s-0406-750.webp";
import s0501Lg from "../../assets/chemobuddy/s-0501.webp";
import s0501Sm from "../../assets/chemobuddy/s-0501-750.webp";
import s0502Lg from "../../assets/chemobuddy/s-0502.webp";
import s0502Sm from "../../assets/chemobuddy/s-0502-750.webp";
import s0503Lg from "../../assets/chemobuddy/s-0503.webp";
import s0503Sm from "../../assets/chemobuddy/s-0503-750.webp";
import s0504Lg from "../../assets/chemobuddy/s-0504.webp";
import s0504Sm from "../../assets/chemobuddy/s-0504-750.webp";
import s0505Lg from "../../assets/chemobuddy/s-0505.webp";
import s0505Sm from "../../assets/chemobuddy/s-0505-750.webp";
import s0506Lg from "../../assets/chemobuddy/s-0506.webp";
import s0506Sm from "../../assets/chemobuddy/s-0506-750.webp";
import s0507Lg from "../../assets/chemobuddy/s-0507.webp";
import s0507Sm from "../../assets/chemobuddy/s-0507-750.webp";
import s0508Lg from "../../assets/chemobuddy/s-0508.webp";
import s0508Sm from "../../assets/chemobuddy/s-0508-750.webp";
import s0602Lg from "../../assets/chemobuddy/s-0602.webp";
import s0602Sm from "../../assets/chemobuddy/s-0602-750.webp";
import s0603Lg from "../../assets/chemobuddy/s-0603.webp";
import s0603Sm from "../../assets/chemobuddy/s-0603-750.webp";
import s0604Lg from "../../assets/chemobuddy/s-0604.webp";
import s0604Sm from "../../assets/chemobuddy/s-0604-750.webp";
import s0605Lg from "../../assets/chemobuddy/s-0605.webp";
import s0605Sm from "../../assets/chemobuddy/s-0605-750.webp";
import s0606Lg from "../../assets/chemobuddy/s-0606.webp";
import s0606Sm from "../../assets/chemobuddy/s-0606-750.webp";

const scr = (lg: string, sm: string): Screen => ({ lg, sm });

type Step = { label: string; note: string; src: Screen; alt: string };

const DASH = [
  { pct: 0, label: "Day one", src: scr(s0203Lg, s0203Sm), alt: "Sarah's chemo journey right after syncing: 0% complete, six cycles remaining, the first appointment and medicine" },
  { pct: 10, label: "Cycle one", src: scr(s0204Lg, s0204Sm), alt: "Home at 10%: one cycle done, the next oncology follow-up and Cabozantinib 60 mg with Mark as taken" },
  { pct: 50, label: "Halfway", src: scr(s0209Lg, s0209Sm), alt: "Home at 50%: three cycles done, three remaining" },
  { pct: 100, label: "Finished", src: scr(s0210Lg, s0210Sm), alt: "Home at 100%: treatment completed on 23 February 2026, with a routine check-up and post-treatment supplements" },
];

const HOME_NOTES = [
  { title: "One ring, one answer", body: "“Where am I in treatment?” was the first question in every interview." },
  { title: "Cycles, not dates", body: "Done and remaining, the way patients actually count." },
  { title: "Only the next visit and today's medicine", body: "Pulled from the clinic, with Mark as taken right on the card." },
  { title: "Last synced 2h ago", body: "Added after testing, so people trust that the plan is current." },
];

const HOME_MORE = [
  { title: "Your next visit", caption: "Add it to the calendar, get directions, and a short list of what to bring.", src: scr(s0207Lg, s0207Sm), alt: "Oncology follow-up sheet with Add to Calendar, Directions and a before-your-visit checklist" },
  { title: "Today's medicine", caption: "How to take it in one line, one button to log the dose, and a video on how it works.", src: scr(s0208Lg, s0208Sm), alt: "Daily medications sheet for Cabozantinib 60 mg with Mark today's dose as taken" },
  { title: "Everything else, one scroll away", caption: "The care team, lessons and the symptom log, each a single card.", src: scr(s0206Lg, s0206Sm), alt: "The bottom of home: care team, Learn, How are you feeling today and Symptom log cards" },
];

const SETUP = [
  { title: "Do you have a code?", caption: "One question, and a way out if you don't.", src: scr(s0106Lg, s0106Sm), alt: "Do you have a patient code? with Yes, I have a code and No, set up manually" },
  { title: "Enter it", caption: "Five digits from the care team.", src: scr(s0107Lg, s0107Sm), alt: "Enter your patient code: five digit boxes and Verify" },
  { title: "Is this you?", caption: "The clinic record, ready to check, not to type.", src: scr(s0109Lg, s0109Sm), alt: "Is this you? Name, age, gender and diagnosis from Mayo Clinic, with Confirm" },
  { title: "Home, already filled in", caption: "Plan, visits and medicine arrive on their own.", src: scr(s0203Lg, s0203Sm), alt: "Sarah's chemo journey synced: 0% complete with the first appointment and medicine" },
];

const ASK = [
  { title: "Start with how you feel", caption: "Suggested questions for the things people actually ask at 2 a.m.", src: scr(s0401Lg, s0401Sm), alt: "Chat home: How are you feeling today? with suggestions like What's my current chemo schedule?" },
  { title: "An answer about your drugs", caption: "Grounded in the treatment plan, with the matching lesson as video, audio or an article, and Simplify the answer.", src: scr(s0403Lg, s0403Sm), alt: "Buddy explaining Cabozantinib and Nivolumab with a video lesson card, Video, Audio, Article and Simplify the answer" },
  { title: "Straight into the lesson", caption: "A one-minute video from a clinician, saved or downloaded with one tap.", src: scr(s0504Lg, s0504Sm), alt: "Lesson player: When Food Tastes Different, with Watch, Listen and Read tabs" },
];

const LESSON: Step[] = [
  { label: "A guided session in chat", note: "Built from the plan the clinic shared", src: scr(s0406Lg, s0406Sm), alt: "Buddy starting a guided chemotherapy education session about Cabozantinib and Nivolumab" },
  { label: "Or open the library", note: "Start here: your own drugs first", src: scr(s0501Lg, s0501Sm), alt: "Learn library with search, Watch, Listen and Read, and a Start here module" },
  { label: "Watch", note: "One-minute videos", src: scr(s0504Lg, s0504Sm), alt: "A one-minute video lesson with Save, Download and Mark done" },
  { label: "Listen", note: "Eyes closed, with a transcript", src: scr(s0505Lg, s0505Sm), alt: "The same lesson as audio with a waveform player and transcript" },
  { label: "Read", note: "Bigger text when you need it", src: scr(s0506Lg, s0506Sm), alt: "The same lesson as an article with text size controls" },
  { label: "Check what stuck", note: "Flashcards, not a test", src: scr(s0507Lg, s0507Sm), alt: "Flashcard: What type of medicine is Cabozantinib? with Still learning and I know this" },
];

const LIBRARY = [
  { title: "Grouped by what's on your mind", caption: "Emotional support and food sit next to the medical lessons.", src: scr(s0502Lg, s0502Sm), alt: "Learn rows: Emotional Support and Dietary Guidance" },
  { title: "Red flags and caregivers too", caption: "When to call, and a corner for the people helping.", src: scr(s0503Lg, s0503Sm), alt: "Learn rows: Safety and Red Flags, and Caregiver's Corner" },
  { title: "No dead ends", caption: "No results still offers a next step: try another word, or ask in chat.", src: scr(s0508Lg, s0508Sm), alt: "No results for chemo brain, with suggestions and Clear search" },
];

const STEPS: Step[] = [
  { label: "Say it in the chat", note: "“I have severe headache.”", src: scr(s0404Lg, s0404Sm), alt: "Sarah tells Buddy she has a severe headache and is asked to show where" },
  { label: "Where does it hurt?", note: "Tap the 3D body", src: scr(s0301Lg, s0301Sm), alt: "Log a symptom: a 3D muscle body with Front, Back, Left and Right views" },
  { label: "It zooms in", note: "Mark the exact spot", src: scr(s0302Lg, s0302Sm), alt: "The view zoomed into the face with a spot marked on the nose and eyes" },
  { label: "Add another spot", note: "Every place that hurts", src: scr(s0303Lg, s0303Sm), alt: "A second spot marked on the right knee: Continue with 2 spots" },
  { label: "How much?", note: "Rate each spot from 1 to 5", src: scr(s0304Lg, s0304Sm), alt: "How much does it hurt? Each spot rated 1 to 5 with words like Aching and Throbbing" },
  { label: "Add the details", note: "All optional: timing, notes, photos", src: scr(s0305Lg, s0305Sm), alt: "Add the details: overall severity, when it started, notes and Save symptom" },
  { label: "Your symptom log", note: "Mapped on the body, ready to share", src: scr(s0307Lg, s0307Sm), alt: "Symptom log with spots on the body, totals and Share" },
];

const CIRCLE = [
  { title: "Lean on your people", caption: "Who can see the plan, and who is waiting to join.", src: scr(s0603Lg, s0603Sm), alt: "Caregivers: Michael Lee can see the plan, Emma Lee is pending" },
  { title: "Invite in one step", caption: "A name, a relationship and a phone number. They get a private link.", src: scr(s0604Lg, s0604Sm), alt: "Invite caregiver: name, relationship chips and phone or email" },
  { title: "You choose what they see", caption: "Alerts only for severe symptoms, chats stay private.", src: scr(s0602Lg, s0602Sm), alt: "Profile settings: care circle, Alert my caregivers toggle and health data sharing" },
  { title: "Michael's view", caption: "How Sarah is today, today's dose and the next visit, with Nudge.", src: scr(s0606Lg, s0606Sm), alt: "Caregiver app for Michael: today, Caregiver's Corner lessons and Reach out" },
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
  { id: "circle", label: "Care circle" },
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
            src={scr(s0403Lg, s0403Sm)}
            sizes="260px"
            alt="Buddy explaining Cabozantinib and Nivolumab with a video lesson and Simplify the answer"
            className="hidden md:block absolute w-[37%] left-[2%] top-[18%]"
            rotate={-7}
            fromX="45%"
            delay={0.35}
          />
          <StagePhone
            src={scr(s0302Lg, s0302Sm)}
            sizes="260px"
            alt="The symptom tracker zoomed into the face with a spot marked"
            className="hidden md:block absolute w-[37%] right-[0%] top-[20%]"
            rotate={7}
            fromX="-45%"
            delay={0.45}
          />
          <StagePhone
            src={scr(s0209Lg, s0209Sm)}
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
            <ShotRow>
              {SETUP.map((a, i) => (
                <Shot key={a.title} src={a.src} index={i} sizes="(min-width: 768px) 270px, 68vw" title={a.title} caption={a.caption} alt={a.alt} />
              ))}
            </ShotRow>
          </div>
        </section>

        {/* ── Home ── */}
        <section id="home" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <ProgressDemo />
          </FadeIn>
          <div className="max-w-[1190px] mx-auto mt-14 md:mt-20">
            <ShotRow cols={3}>
              {HOME_MORE.map((a, i) => (
                <Shot key={a.title} src={a.src} index={i} sizes="(min-width: 768px) 340px, 68vw" title={a.title} caption={a.caption} alt={a.alt} />
              ))}
            </ShotRow>
          </div>
        </section>

        {/* ── Ask ── */}
        <section id="ask" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Ask"
              title="A question about your own medicines"
              body="The chat knows the treatment plan, so the answer is about Cabozantinib and Nivolumab, not chemo in general. Too much? One tap makes it simpler."
            />
            <ShotRow cols={3}>
              {ASK.map((a, i) => (
                <Shot key={a.title} src={a.src} index={i} sizes="(min-width: 768px) 340px, 68vw" title={a.title} caption={a.caption} alt={a.alt} />
              ))}
            </ShotRow>
          </div>
        </section>

        {/* ── Learn ── */}
        <section id="learn" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Learn"
              title="Learn it the way you can today"
              body="A guided session in chat, or the library. Every lesson comes as a one-minute video, audio or a short read, so people pick what their energy allows."
            />
            <ScrollFlow steps={LESSON} label="A guided education session" />

            <FadeIn className="mt-20 md:mt-28 mb-10 md:mb-12">
              <p className="text-white text-[19px] md:text-[22px] font-medium">A library sorted by what's on your mind</p>
              <p className="mt-2 text-white/55 text-[15px] md:text-[16px] leading-relaxed max-w-[40rem]">
                Medical lessons sit next to emotional support, food and a corner for caregivers.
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
              body="It starts in the chat, in plain words. Then tap a 3D body, mark every spot and rate it. The care team sees exactly what you meant."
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
                    Testers typed emergencies into a chat built for learning. Now a fever of 104°F gets a clear warning
                    with Call clinic and Nearest ER, never a lesson. A severe symptom also reaches the caregivers Sarah chose.
                  </p>
                </div>
                <div className="relative flex justify-center items-end gap-4 md:gap-8 -mb-24 md:mb-0">
                  <Phone src={scr(s0405Lg, s0405Sm)} className="w-[46%] max-w-[260px] md:-translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="The chat replying to a 104°F fever with an urgent warning, Call clinic and Nearest ER" />
                  <Phone src={scr(s0605Lg, s0605Sm)} className="w-[46%] max-w-[260px] md:translate-y-6" sizes="(min-width: 768px) 260px, 44vw" alt="Michael's caregiver app showing Needs attention: Sarah logged hand tingling" />
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── Care circle ── */}
        <section id="circle" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Care circle"
              title="Family can help without taking over"
              body="Sarah invites the people helping her. They get their own simple view of her day, and she decides what they can see."
            />
            <ShotRow>
              {CIRCLE.map((a, i) => (
                <Shot key={a.title} src={a.src} index={i} sizes="(min-width: 768px) 270px, 68vw" title={a.title} caption={a.caption} alt={a.alt} />
              ))}
            </ShotRow>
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
