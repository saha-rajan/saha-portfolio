import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Maximize2, ShieldAlert, X } from "lucide-react";
import { literatureReviewData } from "../../../data/research/literatureReview";
import { competitiveAnalysisData } from "../../../data/research/competitiveAnalysis";
import { ACCENT, ALERT, CountUp, DEEP, FadeIn, SectionHead, TEAL, pad, plusTile } from "./kit";

import wireframes from "../../../assets/chemobuddy/wireframes.webp";
import sarahPhoto from "../../../assets/chemobuddy/persona-sarah.webp";
import rachelPhoto from "../../../assets/chemobuddy/persona-rachel.webp";
import itChatBefore from "../../../assets/chemobuddy/it-chat-before.webp";
import itChatAfter from "../../../assets/chemobuddy/it-chat-after.webp";
import itSyncBefore from "../../../assets/chemobuddy/it-sync-before.webp";
import itSyncAfter from "../../../assets/chemobuddy/it-sync-after.webp";
import itErBefore from "../../../assets/chemobuddy/it-er-before.webp";
import itErAfter from "../../../assets/chemobuddy/it-er-after.webp";
import itLearnBefore from "../../../assets/chemobuddy/it-learn-before.webp";
import itLearnAfter from "../../../assets/chemobuddy/it-learn-after.webp";

export const RESEARCH_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "approach", label: "Approach" },
  { id: "evidence", label: "Evidence" },
  { id: "synthesis", label: "Synthesis" },
  { id: "insights", label: "Insights" },
  { id: "people", label: "People" },
  { id: "testing", label: "Testing" },
  { id: "learnings", label: "Learnings" },
];

const PHASES = [
  { weeks: "Weeks 1–3", phase: "Desk research", body: "Oncology studies and the apps patients already use.", output: "4 problem clusters" },
  { weeks: "Weeks 4–5", phase: "Listening", body: "Patients, caregivers and clinical mentors on what hurts.", output: "Personas" },
  { weeks: "Weeks 6–7", phase: "Synthesis", body: "Every note clustered into themes on one wall.", output: "Affinity map" },
  { weeks: "Weeks 8–10", phase: "Testing", body: "Prototype sessions with a clinician and role-play patients.", output: "Validated design" },
];

const THEMES = [
  { title: "Overwhelm and fatigue", color: "#FFE3A6", notes: ["Too much at once overloads", "Long reads get abandoned", "No priorities, more anxiety"] },
  { title: "Is this normal?", color: "#BFE0FF", notes: ["Side effect or emergency?", "Leaning on unverified sites", "Conflicting advice"] },
  { title: "Trust", color: "#DCC6FF", notes: ["Doubt in health apps", "AI skepticism in older adults", "Prefer clinician-reviewed"] },
  { title: "The caregiver's load", color: "#FFC9E4", notes: ["Logistics with no guidance", "Unseen emotional labour", "No channel for updates"] },
  { title: "Tech comfort", color: "#C9F2CF", notes: ["Mixed digital literacy", "Large type and voice", "Fatigue and neuropathy"] },
];

const INSIGHTS = [
  {
    need: "Cognitive overload",
    body: "Fatigue limits what anyone can take in. A medical encyclopedia doesn't help on day four of a cycle.",
    principle: "Bite-sized, directive guidance",
    direction: "Multimodal lessons for your exact treatment",
  },
  {
    need: "“Is this normal?”",
    body: "Patients can't tell an expected side effect from one that needs a doctor tonight.",
    principle: "Instant symptom clarity",
    direction: "A visual symptom tracker with clear next steps",
  },
  {
    need: "The invisible caregiver",
    body: "Family carries the logistics and the worry, yet health apps leave them out.",
    principle: "Shared progress, patient in control",
    direction: "Permission-based caregiver access",
  },
];

const PERSONAS = [
  {
    name: "Sarah",
    age: 58,
    photo: sarahPhoto,
    stage: "Metastatic kidney cancer · starting chemo",
    quote: "I just want clear instructions that fit my treatment, not a hundred pages of general advice.",
    needs: ["Step-by-step, no jargon", "Daily reminders for medicines and water", "Her husband involved, not overwhelmed"],
    traits: ["Passionate", "Empathetic", "Curious"],
  },
  {
    name: "Rachel",
    age: 48,
    photo: rachelPhoto,
    stage: "Stage II breast cancer · day 4 of cycle 3",
    quote: "Some days I can barely read the screen. I just want a voice to tell me what matters right now.",
    needs: ["Log fatigue quickly", "Know if a symptom is normal", "Large targets, used lying down"],
    traits: ["Hopeful", "Learns visually", "Detail focused"],
  },
];

const SCENARIOS = [
  { title: "New diagnosis", body: "Starting chemo and learning what's ahead." },
  { title: "Mid-treatment", body: "Tracking side effects, deciding when to call." },
  { title: "Caregiver", body: "Helping with medicine timing and reassurance." },
];

const TASKS = ["Finish onboarding and sync", "Ask about side effects", "Log a symptom", "Find a lesson on fatigue"];

const ITERATIONS = [
  { title: "A calmer chat", heard: "“The chat feels crowded.”", change: "More space and alternating message colours give the conversation a rhythm.", before: itChatBefore, after: itChatAfter, w: 562, h: 1218 },
  { title: "Sync you can see", heard: "“I'm not sure my data synced.”", change: "A clear “Last synced 2h ago” line under the journey ring.", before: itSyncBefore, after: itSyncAfter, w: 562, h: 1218 },
  { title: "Help in a crisis", heard: "“I need an instant warning for a fever.”", change: "Emergency phrases get an urgent warning with Call clinic and Nearest ER, before anything else.", before: itErBefore, after: itErAfter, w: 562, h: 1218 },
  { title: "Listen, don't read", heard: "“I'd rather listen than read.”", change: "Every answer links its lesson as video, audio or an article, and can be simplified.", before: itLearnBefore, after: itLearnAfter, w: 562, h: 1218 },
];

const LEARNINGS = [
  { title: "Empathy is measurable", body: "White space and a warm tone changed how calm people felt." },
  { title: "Less, then more", body: "Chunked information is what overwhelmed patients can use." },
  { title: "Access widens impact", body: "Designing for low energy helps every age and stage." },
  { title: "Clinicians keep it safe", body: "Every feature was checked with the Mayo team." },
];

const NEXT = [
  { title: "Mayo portal sign-in", body: "Single sign-on and QR sync to a desktop or TV." },
  { title: "Bigger screens", body: "Older patients watch lessons better on a larger display." },
  { title: "See the treatment", body: "Immersive visuals of how chemo works, to ease fear." },
];

const tag = (t: string) => (
  <span className="case-tag block mb-5" style={{ color: ACCENT }}>
    {t}
  </span>
);

// One phase of the ten weeks; the bar on top fills as it scrolls in
function Phase({ p, i }: { p: (typeof PHASES)[number]; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
      className="group/ph relative rounded-3xl bg-white/[0.04] ring-1 ring-white/[0.06] p-6 md:p-7 transition-colors duration-300 hover:bg-white/[0.07]"
    >
      <div className="h-[3px] rounded-full bg-white/10 overflow-hidden mb-6" aria-hidden="true">
        <motion.div
          className="h-full origin-left rounded-full"
          style={{ backgroundColor: ACCENT }}
          initial={{ scaleX: reduce ? 1 : 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.2 + i * 0.25, ease: [0.65, 0, 0.35, 1] }}
        />
      </div>
      <span className="block text-[13px] font-mono text-white/45">{p.weeks}</span>
      <p className="mt-2 text-white text-[18px] font-medium">{p.phase}</p>
      <p className="mt-2 text-white/55 text-[15px] leading-relaxed">{p.body}</p>
      <span className="inline-block mt-5 rounded-full px-3 py-1 text-[13px] transition-colors duration-300" style={{ backgroundColor: "rgba(127,195,201,0.12)", color: ACCENT }}>
        {p.output}
      </span>
    </motion.li>
  );
}

// Studies and apps, one line each; a row opens to show what it taught us
function Row({ title, meta, children, open, onToggle }: { title: string; meta: string; children: ReactNode; open: boolean; onToggle: () => void }) {
  const reduce = useReducedMotion();
  return (
    <li className="border-b border-white/[0.08] last:border-b-0">
      <button type="button" onClick={onToggle} aria-expanded={open} className="group/row w-full flex items-start gap-4 text-left py-5 min-h-14">
        <span className="flex-1 min-w-0">
          <span className="block text-white/90 text-[16px] leading-snug group-hover/row:text-white transition-colors">{title}</span>
          <span className="block mt-1 text-white/40 text-[14px]">{meta}</span>
        </span>
        <ChevronDown size={18} className={`shrink-0 mt-1 text-white/40 transition-transform duration-300 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-6 grid md:grid-cols-2 gap-5 md:gap-8">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Fact({ label, children, accent = false }: { label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className={accent ? "border-l-2 pl-4" : ""} style={accent ? { borderColor: ACCENT } : undefined}>
      <span className="block text-[13px] mb-1.5" style={{ color: accent ? ACCENT : "rgba(255,255,255,0.4)" }}>
        {label}
      </span>
      <p className="text-white/75 text-[15px] leading-relaxed">{children}</p>
    </div>
  );
}

function Evidence() {
  const [tab, setTab] = useState<"studies" | "apps">("studies");
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const reduce = useReducedMotion();
  const studies = literatureReviewData;
  const apps = competitiveAnalysisData;
  const list = tab === "studies" ? studies : apps;
  const shown = all ? list : list.slice(0, 5);

  const firstAuthor = (a: string) => {
    const name = a.split(",")[0].trim();
    return a.includes(",") ? `${name} et al.` : name;
  };

  return (
    <div className="rounded-[28px] bg-white/[0.03] ring-1 ring-white/[0.06] p-5 md:p-8">
      <div role="tablist" aria-label="Evidence" className="inline-flex rounded-full bg-white/[0.05] p-1 mb-4">
        {([
          ["studies", `Studies · ${studies.length}`],
          ["apps", `Apps · ${apps.length}`],
        ] as const).map(([id, label]) => {
          const on = tab === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={on}
              type="button"
              onClick={() => {
                setTab(id);
                setOpen(null);
                setAll(false);
              }}
              className={`relative h-9 px-4 rounded-full text-[14px] font-medium transition-colors ${on ? "text-[#0E2A31]" : "text-white/60 hover:text-white"}`}
            >
              {on && <motion.span layoutId="cb-evidence-pill" className="absolute inset-0 rounded-full" style={{ backgroundColor: ACCENT }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }} />}
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </div>

      <ul role="tabpanel">
        {tab === "studies"
          ? (shown as typeof studies).map((s) => (
              <Row key={s.id} title={s.paperTitle} meta={firstAuthor(s.authors)} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)}>
                <Fact label="What it found">{s.keyLearning}</Fact>
                <Fact label="The gap" accent>
                  {s.researchGap}
                </Fact>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="md:col-span-2 inline-flex items-center gap-1.5 text-[14px] w-fit min-h-11 hover:underline" style={{ color: ACCENT }}>
                    Read the paper <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </Row>
            ))
          : (shown as typeof apps).map((a) => (
              <Row key={a.id} title={a.appName} meta={`${a.primaryFocus} · ${a.userRating}`} open={open === a.id} onToggle={() => setOpen(open === a.id ? null : a.id)}>
                <Fact label="Good at">{a.strengths}</Fact>
                <Fact label="Falls short">{a.weaknesses}</Fact>
                <div className="md:col-span-2">
                  <Fact label="The gap ChemoBuddy fills" accent>
                    {a.gapIdentified}
                  </Fact>
                </div>
              </Row>
            ))}
      </ul>

      {list.length > 5 && (
        <button type="button" onClick={() => setAll(!all)} className="mt-4 min-h-11 px-4 rounded-full border border-white/15 text-white/75 text-[14px] hover:text-white hover:border-white/30 transition-colors">
          {all ? "Show fewer" : `Show all ${list.length}`}
        </button>
      )}
    </div>
  );
}

// Sticky notes from the affinity wall; each one straightens up when you point at it
function Wall() {
  return (
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px] py-10 md:py-14" style={plusTile}>
      <div className="flex md:grid md:grid-cols-5 gap-4 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-6 md:scroll-px-10 px-6 md:px-10 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {THEMES.map((t, ti) => (
          <FadeIn key={t.title} delay={ti * 0.06} className="snap-start shrink-0 w-[62vw] max-w-[240px] md:w-auto md:max-w-none">
            <p className="text-[15px] font-semibold leading-snug min-h-[2.6em]" style={{ color: DEEP }}>
              {t.title}
            </p>
            <ul className="mt-4 space-y-3">
              {t.notes.map((n, ni) => (
                <li
                  key={n}
                  className="rounded-[4px] px-4 py-4 text-[14px] leading-snug shadow-[0_8px_16px_-10px_rgba(22,63,74,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:rotate-0 hover:-translate-y-1 hover:scale-[1.03] motion-reduce:transition-none"
                  style={{ backgroundColor: t.color, color: "#2A2A2A", rotate: `${((ti + ni) % 3) - 1}deg` }}
                >
                  {n}
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}

// Drag (or use the arrow keys) to wipe between the screen before testing and after
function Compare({ before, after, w, h, title }: { before: string; after: string; w: number; h: number; title: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative mx-auto select-none overflow-hidden ring-1 ring-white/10" style={{ maxWidth: 300, borderRadius: "10.6% / 4.9%" }}>
      <img src={after} alt={`${title}, after testing`} width={w} height={h} loading="lazy" decoding="async" className="block w-full h-auto" draggable={false} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt={`${title}, before testing`} width={w} height={h} loading="lazy" decoding="async" className="block w-full h-auto" draggable={false} />
      </div>
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }} aria-hidden="true">
        <div className="absolute inset-y-[6%] -translate-x-1/2 w-[2px] rounded-full" style={{ backgroundColor: ACCENT }} />
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#0E2A31] shadow-[0_6px_18px_rgba(0,0,0,0.5)]" style={{ backgroundColor: ACCENT }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 4 2 8l4 4M10 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <span className="pointer-events-none absolute top-[7%] left-3 rounded-full bg-black/70 px-2.5 py-1 text-[12px] text-white/80">Before</span>
      <span className="pointer-events-none absolute top-[7%] right-3 rounded-full px-2.5 py-1 text-[12px] text-[#0E2A31]" style={{ backgroundColor: ACCENT }}>
        After
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`${title}: slide to compare before and after`}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y"
      />
    </div>
  );
}

// Full-size view of an image, closed with Escape, the button or a click outside
function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus();
    };
  }, [onClose]);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10"
      onClick={onClose}
    >
      <img src={src} alt={alt} className="max-w-full max-h-full object-contain rounded-2xl" onClick={(e) => e.stopPropagation()} />
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
        <X size={20} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ResearchView() {
  const [zoom, setZoom] = useState(false);
  const closeZoom = useCallback(() => setZoom(false), []);

  return (
    <>
      {/* ── Approach ── */}
      <section id="approach" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Approach" title="Ten weeks, four phases" body="Evidence first, then the people living it, then one wall of sticky notes, then testing with a clinician." />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            {PHASES.map((p, i) => (
              <Phase key={p.phase} p={p} i={i} />
            ))}
          </ol>
          <FadeIn delay={0.1}>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-8 mt-14 pt-8 border-t border-white/10">
              {[
                { n: literatureReviewData.length, label: "peer-reviewed studies" },
                { n: competitiveAnalysisData.length, label: "apps compared" },
                { n: 3, label: "role-play scenarios" },
                { n: 19, label: "ideas brainstormed" },
              ].map((m) => (
                <div key={m.label}>
                  <dt className="sr-only">{m.label}</dt>
                  <dd>
                    <span className="block font-display text-white leading-none" style={{ fontSize: "clamp(2.6rem, 5vw, 4rem)" }}>
                      <CountUp to={m.n} />
                    </span>
                    <span className="block mt-3 text-white/55 text-[15px]">{m.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>
      </section>

      {/* ── Evidence ── */}
      <section id="evidence" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Evidence" title="What the studies and apps told us" body="mHealth helps patients learn and manage symptoms, but existing apps are text-heavy, generic and leave caregivers out. Open any row for the detail." />
          <FadeIn>
            <Evidence />
          </FadeIn>
        </div>
      </section>

      {/* ── Synthesis ── */}
      <section id="synthesis" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Synthesis" title="Five themes on one wall" body="Interviews, studies and role-play notes, clustered until the patterns were impossible to miss." />
          <FadeIn>
            <Wall />
          </FadeIn>
        </div>
      </section>

      {/* ── Insights ── */}
      <section id="insights" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Insights" title="Three needs, three product directions" />
          <div className="space-y-3 md:space-y-4">
            {INSIGHTS.map((ins, i) => (
              <FadeIn key={ins.need} delay={i * 0.06}>
                <div className="group/in grid md:grid-cols-[1.1fr_auto_1fr] gap-5 md:gap-8 items-center rounded-3xl bg-white/[0.04] ring-1 ring-white/[0.06] p-6 md:p-8 transition-colors duration-300 hover:bg-white/[0.06]">
                  <div>
                    <p className="text-white text-[20px] md:text-[22px] font-medium">{ins.need}</p>
                    <p className="mt-2 text-white/55 text-[15px] leading-relaxed max-w-[34rem]">{ins.body}</p>
                  </div>
                  <ArrowRight size={22} className="hidden md:block transition-transform duration-300 group-hover/in:translate-x-1.5 motion-reduce:transition-none" style={{ color: ACCENT }} aria-hidden="true" />
                  <div className="rounded-2xl p-5" style={{ backgroundColor: "rgba(127,195,201,0.08)" }}>
                    <span className="block text-[13px]" style={{ color: ACCENT }}>
                      {ins.principle}
                    </span>
                    <p className="mt-1.5 text-white text-[16px] font-medium leading-snug">{ins.direction}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.08}>
            <figure className="mt-16 md:mt-24">
              <blockquote className="font-display text-white max-w-[20ch]" style={{ fontSize: "clamp(2.2rem, 4.6vw, 4rem)", lineHeight: 1.05 }}>
                “Patients stop listening <em className="text-white/55">after five minutes.”</em>
              </blockquote>
              <figcaption className="mt-6 text-white/45 text-[15px]">Dr. Umar Janjua, Mayo Clinic</figcaption>
            </figure>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="mt-16 md:mt-20 rounded-3xl p-6 md:p-8 flex gap-5 items-start bg-[#FBEDEC]" style={{ color: "#3A1416" }}>
              <span className="shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(224,70,75,0.12)", color: ALERT }}>
                <ShieldAlert size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[18px] font-medium">AI teaches. It never diagnoses.</p>
                <p className="mt-1.5 text-[15px] leading-relaxed opacity-75 max-w-[46rem]">
                  Chatbots work best as education and navigation. Clinical decisions stay with the care team, so every
                  urgent message is sent straight to them.
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── People ── */}
      <section id="people" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="People" title="Designed for Sarah and Rachel" body="Two patients built from the research, at different points in treatment and with very different energy." />
          <div className="grid md:grid-cols-2 gap-4 md:gap-5">
            {PERSONAS.map((p, i) => (
              <FadeIn key={p.name} delay={i * 0.08}>
                <article className="group/pe h-full rounded-[28px] p-6 md:p-8" style={{ ...plusTile, color: DEEP }}>
                  <div className="flex items-center gap-4">
                    <img src={p.photo} alt="" width={176} height={176} loading="lazy" className="w-16 h-16 rounded-full object-cover scale-100 ring-4 ring-white/70 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/pe:scale-110 group-hover/pe:-rotate-3 motion-reduce:transition-none" />
                    <div>
                      <p className="text-[20px] font-semibold">
                        {p.name}, {p.age}
                      </p>
                      <p className="text-[14px] opacity-70">{p.stage}</p>
                    </div>
                  </div>
                  <p className="font-display mt-6 leading-[1.2]" style={{ fontSize: "clamp(1.3rem, 2vw, 1.6rem)" }}>
                    “{p.quote}”
                  </p>
                  <ul className="mt-6 space-y-2">
                    {p.needs.map((n) => (
                      <li key={n} className="flex gap-2.5 text-[15px]">
                        <span className="mt-[9px] w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: TEAL }} aria-hidden="true" />
                        {n}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Traits">
                    {p.traits.map((t) => (
                      <li key={t} className="rounded-full bg-white/80 px-3 py-1 text-[13px]">
                        {t}
                      </li>
                    ))}
                  </ul>
                </article>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.1}>
            <div className="mt-12 md:mt-16">
              <p className="text-white text-[17px] font-medium">Role-play with a clinician</p>
              <p className="mt-1.5 text-white/55 text-[15px] leading-relaxed max-w-[46rem]">
                Dr. Umar played patient and caregiver while I walked him through wireframes and mock chats, noting where
                confusion or worry showed up.
              </p>
              <ul className="grid md:grid-cols-3 gap-3 md:gap-5 mt-6">
                {SCENARIOS.map((s) => (
                  <li key={s.title} className="rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.06] p-5">
                    <p className="text-white text-[16px]">{s.title}</p>
                    <p className="mt-1 text-white/50 text-[14px] leading-relaxed">{s.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Wireframes ── */}
      <section aria-labelledby="wire-title" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <FadeIn className="mb-12 md:mb-16">
            {tag("Low fidelity")}
            <h2 id="wire-title" className="case-section-title">
              Grey boxes before colour
            </h2>
            <p className="case-body-lg text-white/60 mt-5">Few taps, large targets and one decision per screen, for people with little energy to spare.</p>
          </FadeIn>
          <FadeIn>
            <button type="button" onClick={() => setZoom(true)} className="group/wf relative block w-full rounded-[28px] overflow-hidden bg-[#111] ring-1 ring-white/[0.06]" aria-label="Open the onboarding wireframes full size">
              <img src={wireframes} alt="Low-fidelity onboarding wireframes, fourteen screens from welcome to the first chat" width={1757} height={1004} loading="lazy" decoding="async" className="block w-full h-auto transition-transform duration-700 ease-out group-hover/wf:scale-[1.015] motion-reduce:transition-none" />
              <span className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[13px] text-white/85 opacity-0 transition-opacity duration-300 group-hover/wf:opacity-100 group-focus-visible/wf:opacity-100">
                <Maximize2 size={13} aria-hidden="true" /> View full size
              </span>
            </button>
          </FadeIn>
        </div>
      </section>

      {/* ── Testing ── */}
      <section id="testing" className={`${pad} pb-20 md:pb-32`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Testing" title="Three sessions, four fixes" body="Moderated think-aloud sessions with Dr. Umar and two role-play participants. Drag each screen to compare." />
          <FadeIn>
            <ul className="flex flex-wrap gap-2 mb-10 md:mb-14" aria-label="Test tasks">
              {TASKS.map((t) => (
                <li key={t} className="rounded-full border border-white/12 px-4 py-2 text-[14px] text-white/70">
                  {t}
                </li>
              ))}
            </ul>
          </FadeIn>
          <div className="grid md:grid-cols-2 gap-4 md:gap-5">
            {ITERATIONS.map((it, i) => (
              <FadeIn key={it.title} delay={(i % 2) * 0.08}>
                <article className="h-full rounded-[28px] bg-white/[0.03] ring-1 ring-white/[0.06] p-6 md:p-8 flex flex-col">
                  <p className="text-white text-[20px] font-medium">{it.title}</p>
                  <p className="mt-2 font-display text-white/70 text-[18px]">{it.heard}</p>
                  <p className="mt-2 text-white/50 text-[15px] leading-relaxed">{it.change}</p>
                  <div className="mt-8 flex-1 flex items-end">
                    <div className="w-full">
                      <Compare before={it.before} after={it.after} w={it.w} h={it.h} title={it.title} />
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Learnings ── */}
      <section id="learnings" className={`${pad} pb-20 md:pb-28`}>
        <div className="max-w-[1190px] mx-auto">
          <SectionHead tag="Learnings" title="Healthcare UX has to reassure, not just work" />
          <FadeIn>
            <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 pt-8 border-t border-white/10">
              {LEARNINGS.map((l) => (
                <div key={l.title}>
                  <dt className="text-white text-[16px] font-medium">{l.title}</dt>
                  <dd className="mt-1.5 text-white/55 text-[15px] leading-relaxed">{l.body}</dd>
                </div>
              ))}
            </dl>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="mt-16 md:mt-24 rounded-[28px] md:rounded-[36px] p-7 md:p-14" style={{ ...plusTile, color: DEEP }}>
              <span className="block text-[14px] mb-3 font-medium" style={{ color: TEAL }}>
                What's next
              </span>
              <ul className="grid md:grid-cols-3 gap-6 md:gap-10">
                {NEXT.map((n) => (
                  <li key={n.title}>
                    <p className="font-display leading-[1.1]" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)" }}>
                      {n.title}
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed opacity-75">{n.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <p className="mt-14 text-white/45 text-[14px] leading-relaxed max-w-[64ch]">
            With Dr. Irbaz Riaz and Dr. Umar Janjua at Mayo Clinic, and Shah Noor Shafqat at ASU.
          </p>
        </div>
      </section>

      <AnimatePresence>{zoom && <Lightbox src={wireframes} alt="Low-fidelity onboarding wireframes" onClose={closeZoom} />}</AnimatePresence>
    </>
  );
}
