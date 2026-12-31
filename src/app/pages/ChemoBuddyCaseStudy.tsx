import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { ViewSwitch, type CaseView } from "../components/chemobuddy/ViewSwitch";
import { ResearchView, RESEARCH_SECTIONS } from "../components/chemobuddy/ResearchView";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { MoonStar, BookX, CircleHelp, Trophy, CircleCheck, TrendingDown } from "lucide-react";
import { CaseStudyNav } from "../components/CaseStudyNav";
import { ACCENT, ALERT, CountUp, DEEP, FadeIn, MINT, SectionHead, TEAL, pad, plusTile } from "../components/chemobuddy/kit";

// Screens exported from the ChemoBuddy Figma file at 3x (1125 × 2436), WebP.
// Each comes in two sizes: the 3x export, and a 750px copy for phones
import dash50Lg from "../../assets/chemobuddy/cb-dash-50.webp";
import dash50Sm from "../../assets/chemobuddy/cb-dash-50-750.webp";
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

type Screen = { lg: string; sm: string };
const scr = (lg: string, sm: string): Screen => ({ lg, sm });

const STEPS = [
  { label: "Body", note: "Tap the part of the body", src: scr(body1Lg, body1Sm), alt: "Record your symptom: a full body map split into head and neck, upper body and lower body" },
  { label: "Area", note: "Turn the head to the right view", src: scr(body2Lg, body2Sm), alt: "Four views of the head to choose where the pain is" },
  { label: "Spot", note: "Point at the exact muscle", src: scr(body3Lg, body3Sm), alt: "A 3D head with the occipitofrontalis highlighted" },
  { label: "Pain", note: "Rate each spot from 1 to 5", src: scr(body4Lg, body4Sm), alt: "Rate the pain level from 1 to 5 for each selected spot" },
  { label: "Save", note: "Add timing, notes or a photo", src: scr(body5Lg, body5Sm), alt: "Record your symptom with a severity scale, start and end time, notes and photo upload" },
];

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "home", label: "Home" },
  { id: "learn", label: "Learning" },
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
            src={scr(chatFormatLg, chatFormatSm)}
            sizes="260px"
            alt="The chat asking which learning format works best: video, audio, flashcards or a text guide"
            className="hidden md:block absolute w-[37%] left-[2%] top-[18%]"
            rotate={-7}
            fromX="45%"
            delay={0.35}
          />
          <StagePhone
            src={scr(body3Lg, body3Sm)}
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

// What the home screen is made of, and why: numbered pins on the screen, with the reasoning beside it
const HOME_NOTES = [
  { x: 50, y: 31.7, title: "One ring, one answer", body: "“Where am I in treatment?” was the first question in every interview. The ring answers it before anything else." },
  { x: 82, y: 22.3, title: "Last synced 2h ago", body: "Added after testing. People trusted the plan more once they could see it was current." },
  { x: 26, y: 56, title: "Only the next visit", body: "Not a calendar. The next appointment, its time and the floor to go to." },
  { x: 74, y: 56, title: "Today's medicines", body: "Dose and next IV date come from the clinic, so nothing has to be typed in." },
  { x: 34, y: 95.4, title: "Three tabs", body: "Home, Chat and Education. Large targets for hands that are tired or numb." },
];

function HomeAnatomy() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] grid md:grid-cols-[0.95fr_1.05fr] items-center gap-10 md:gap-12 px-6 py-10 md:px-14 md:py-14" style={plusTile}>
      <div className="flex justify-center md:order-2">
        <div className="relative w-[74%] max-w-[330px]">
          <Phone src={scr(dash50Lg, dash50Sm)} sizes="(min-width: 768px) 330px, 70vw" alt="ChemoBuddy home: treatment progress 50%, last synced 2 hours ago, the next appointment and today's medicines" />
          {/* Pins sit inside the screen area of the frame */}
          <div className="absolute inset-[2.2%]" aria-hidden="true">
            {HOME_NOTES.map((n, i) => (
              <span
                key={n.title}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5 md:w-7 md:h-7 rounded-full text-[10px] md:text-[12px] font-semibold tabular-nums text-white ring-2 md:ring-[3px] ring-white/90 shadow-[0_4px_12px_rgba(22,63,74,0.35)] transition-transform duration-300 motion-reduce:transition-none"
                style={{ left: `${n.x}%`, top: `${n.y}%`, backgroundColor: active === i ? ALERT : TEAL, transform: `translate(-50%, -50%) scale(${active === i ? 1.18 : 1})` }}
              >
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ color: DEEP }} className="md:order-1">
        <span className="block text-[14px] mb-3 font-medium" style={{ color: TEAL }}>
          Home
        </span>
        <p className="font-display leading-[1.05]" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)" }}>
          Five things, nothing more
        </p>
        <p className="mt-4 text-[16px] leading-relaxed max-w-[28rem] opacity-80">
          Every element earned its place in testing. Everything else moved a tap away.
        </p>
        <ol className="mt-8 space-y-1">
          {HOME_NOTES.map((n, i) => (
            <li key={n.title}>
              <div
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(i)}
                className="flex gap-4 rounded-2xl px-3 py-3 -mx-3 transition-colors duration-200 hover:bg-white/60"
              >
                <span className="shrink-0 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-semibold tabular-nums text-white" style={{ backgroundColor: TEAL }} aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[16px] font-medium">{n.title}</span>
                  <span className="block mt-0.5 text-[14px] leading-relaxed opacity-75">{n.body}</span>
                </span>
              </div>
            </li>
          ))}
        </ol>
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
          <Phone className="relative" sizes="(min-width: 768px) 320px, 66vw">
            <SwapScreens screens={STEPS} index={index} sizes="(min-width: 768px) 320px, 66vw" />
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

        {/* ── Home ── */}
        <section id="home" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HomeAnatomy />
          </FadeIn>
        </section>

        {/* ── Learning ── */}
        <section id="learn" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              tag="Learning"
              title="Answers about your drugs, in the way you can take them in"
              body="Fatigue makes long reading impossible. So the chat asks how you want to learn, teaches in two minutes, then checks it landed."
            />
            <ShotRow cols={3}>
              <Shot src={scr(chatFormatLg, chatFormatSm)} index={0} sizes="(min-width: 768px) 340px, 68vw" title="1 · You choose the format" caption="Video, audio, flashcards or a short text guide. Some days listening is all there is energy for." alt="The chat asking which learning format works best, with video session chosen" />
              <Shot src={scr(chatVideoLg, chatVideoSm)} index={1} sizes="(min-width: 768px) 340px, 68vw" title="2 · About your own medicines" caption="The chat knows the treatment plan, so the lesson is Cabozantinib and Nivolumab, not chemo in general." alt="A video lesson: what is Cabozantinib and Nivolumab, by Dr. Emily Carter" />
              <Shot src={scr(chatQuizLg, chatQuizSm)} index={2} sizes="(min-width: 768px) 340px, 68vw" title="3 · A two-question check" caption="Confirms the key fact stuck, and tells the care team what still needs explaining." alt="A quiz in the chat: how is Nivolumab given, with the correct answer chosen" />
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
