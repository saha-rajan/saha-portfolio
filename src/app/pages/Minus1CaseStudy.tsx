import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useMotionValueEvent } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { CaseStudyNav } from "../components/CaseStudyNav";
import { ENGINE_VISUALS } from "../components/minus1/EngineVisuals";

// App screens captured from the live demo on minus1.style at 3x (WebP, lazy-loaded)
import scrAddLg from "../../assets/minus1/add.webp";
import scrAddSm from "../../assets/minus1/add-644.webp";
import scrTidyLg from "../../assets/minus1/tidy.webp";
import scrTidySm from "../../assets/minus1/tidy-644.webp";
import scrDetailsLg from "../../assets/minus1/details.webp";
import scrDetailsSm from "../../assets/minus1/details-644.webp";
import scrBrunchLg from "../../assets/minus1/brunch.webp";
import scrBrunchSm from "../../assets/minus1/brunch-644.webp";
import scrWhyLg from "../../assets/minus1/why.webp";
import scrWhySm from "../../assets/minus1/why-644.webp";

// Screens from the working app
import imgFromPhoto from "../../assets/minus1/from-the-photo.webp";
import imgStyleProfile from "../../assets/minus1/style-profile.webp";
import imgIpad from "../../assets/minus1/ipad-outfits.webp";
import imgIpadWardrobe from "../../assets/minus1/ipad-wardrobe.webp";

type Screen = { lg: string; sm: string };
const scrAdd: Screen = { lg: scrAddLg, sm: scrAddSm };
const scrTidy: Screen = { lg: scrTidyLg, sm: scrTidySm };
const scrDetails: Screen = { lg: scrDetailsLg, sm: scrDetailsSm };
const scrBrunch: Screen = { lg: scrBrunchLg, sm: scrBrunchSm };
const scrWhy: Screen = { lg: scrWhyLg, sm: scrWhySm };

// minus1's own tokens, taken from the live site
const INK = "#141414";
const PAPER = "#F5F5F3";
const MUTED = "#8E9298";
const ACCENT = "#C9CDD2";
const M1_FONT = "'Geist', ui-sans-serif, system-ui, sans-serif";
const M1_FONTS_HREF = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap";
const SITE = "https://minus1.style";

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "short", label: "In short" },
  { id: "decisions", label: "Decisions" },
  { id: "engine", label: "Engine" },
  { id: "product", label: "Product" },
  { id: "build", label: "Build" },
  { id: "testing", label: "Testing" },
  { id: "reflections", label: "Reflections" },
];

const pad = "px-6 md:px-12 lg:px-24 min-[1440px]:px-12 max-w-[1440px] mx-auto";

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

// "minus1" with the soft gray 1, as the product writes it
// `ghost` keeps the whole word one faint colour, for the oversized watermark versions
function Wordmark({ className = "", style, ghost = false }: { className?: string; style?: React.CSSProperties; ghost?: boolean }) {
  return (
    <span aria-hidden={ghost || undefined} className={className} style={{ fontFamily: M1_FONT, fontWeight: 600, letterSpacing: "-0.03em", ...style }}>
      minus<span style={ghost ? undefined : { color: MUTED }}>1</span>
    </span>
  );
}

// A phone frame around a captured screen. Screens already carry their own rounded corners.
function Phone({
  src,
  alt,
  className = "",
  eager = false,
  sizes = "(min-width: 768px) 340px, 72vw",
}: {
  src: Screen;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <div className={className}>
      <motion.div
        whileHover={reduce ? undefined : { y: -6 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="relative bg-[#1c1d20] p-[2.6%] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_30px_60px_-20px_rgba(0,0,0,0.6)]"
        style={{ borderRadius: "15.5% / 7.4%" }}
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={src.sm} />
          <img
            src={src.lg}
            srcSet={`${src.sm} 644w, ${src.lg} 966w`}
            sizes={sizes}
            alt={alt}
            width={966}
            height={2040}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="block w-full h-auto"
          />
        </picture>
      </motion.div>
    </div>
  );
}

function Shot({ src, alt, title, caption, index = 0 }: { src: Screen; alt: string; title: string; caption: string; index?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.figure
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 120, damping: 18, delay: index * 0.08 }}
      className="snap-center shrink-0 w-[72vw] max-w-[300px] md:w-auto md:max-w-none"
    >
      <Phone src={src} alt={alt} />
      <figcaption className="mt-5 pr-2">
        <span className="block text-white text-[16px] font-medium">{title}</span>
        <span className="block mt-1 text-white/55 text-[14px] leading-relaxed">{caption}</span>
      </figcaption>
    </motion.figure>
  );
}

function ShotRow({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-6 px-6 md:mx-0 md:px-0 flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 md:overflow-visible md:grid md:grid-cols-3 md:gap-8 lg:gap-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  );
}

function SectionHead({ id, n, tag, title, body, light = false }: { id: string; n: string; tag: string; title: string; body?: string; light?: boolean }) {
  return (
    <FadeIn className="mb-12 md:mb-16">
      <div className={`pt-6 mb-7 md:mb-8 border-t ${light ? "border-black/15" : "border-white/15"}`}>
        <span className="inline-flex items-center gap-2.5 rounded-full pl-1.5 pr-3.5 py-1.5 bg-white/[0.07] ring-1 ring-white/12">
          <span className="grid place-items-center h-6 min-w-6 px-1.5 rounded-full bg-white text-[12px] tabular-nums" style={{ fontFamily: M1_FONT, fontWeight: 600, color: INK }}>
            {n}
          </span>
          <span id={`${id}-label`} className="case-tag text-white/85">
            {tag}
          </span>
        </span>
      </div>
      <h2 className="case-section-title" style={light ? { color: INK } : undefined}>{title}</h2>
      {body && <p className={`case-body-lg mt-5 max-w-[760px] ${light ? "text-black/60" : "text-white/60"}`}>{body}</p>}
    </FadeIn>
  );
}

// A flat screenshot from the working app on a light card
// A cropped screen from the working app, kept to phone width so it reads as a detail, not a poster
function AppCard({ src, alt, w, h, caption, className = "" }: { src: string; alt: string; w: number; h: number; caption: string; className?: string }) {
  return (
    <FadeIn className={className}>
      <figure className="h-full rounded-3xl p-5 md:p-6 grid sm:grid-cols-[minmax(0,240px)_1fr] gap-5 md:gap-6 items-center" style={{ backgroundColor: PAPER }}>
        <div className="relative rounded-2xl overflow-hidden bg-white ring-1 ring-black/5 max-h-[340px] w-full max-w-[240px] mx-auto">
          <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="block w-full h-auto" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16" style={{ background: `linear-gradient(to bottom, rgba(245,245,243,0), ${PAPER})` }} />
        </div>
        <figcaption className="text-[14px]  leading-relaxed text-[#4B4F55]" style={{ fontFamily: M1_FONT }}>
          {caption}
        </figcaption>
      </figure>
    </FadeIn>
  );
}

// Hero: three phones fanned out on minus1's dark gradient
function HeroStage() {
  const reduce = useReducedMotion();
  const phones = [
    { src: scrTidy, alt: "minus1 Add a piece screen with Tidy selected and the coat on a clean background", cls: "hidden md:block absolute w-[21%] left-[2%] top-[30%] z-20", rotate: -6, from: "40%", delay: 0.35 },
    { src: scrWhy, alt: "A minus1 outfit with Why it works open: slightly mixed formality, gray keeps the bottom easy to match", cls: "hidden md:block absolute w-[21%] right-[2%] top-[30%] z-20", rotate: 6, from: "-40%", delay: 0.45 },
    { src: scrBrunch, alt: "minus1 Outfits screen for brunch in cool weather, showing Accent brunch, a strong match", cls: "md:hidden absolute w-[64%] sm:w-[48%] left-1/2 -translate-x-1/2 top-[4%] z-10", rotate: 0, from: "0%", delay: 0.15, eager: true },
  ];
  return (
    <div
      className="relative overflow-hidden rounded-[28px] md:rounded-[36px] h-[560px] sm:h-[680px] md:h-[540px] lg:h-[640px] xl:h-[760px]"
      style={{ background: "radial-gradient(120% 90% at 50% 0%, #3a3f47 0%, #1b1c1f 55%, #141414 100%)" }}
    >
      <Wordmark
        ghost
        className="pointer-events-none select-none absolute z-0 left-1/2 -translate-x-1/2 -bottom-[0.18em] leading-none text-white/[0.06] whitespace-nowrap"
        style={{ fontSize: "clamp(7rem, 22vw, 19rem)" }}
      />
      {/* iPad, landscape: the Outfits screen laid out for a wider canvas */}
      <div className="hidden md:block absolute z-10 w-[68%] left-1/2 -translate-x-1/2 top-[9%]">
        <motion.div
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 80, damping: 16, delay: 0.1 }}
          className="relative bg-[#1c1d20] p-[1.6%] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_40px_80px_-24px_rgba(0,0,0,0.7)]"
          style={{ borderRadius: "3.4% / 4.8%" }}
        >
          <img
            src={imgIpad}
            alt="minus1 on iPad: the Outfits screen for brunch in cool weather, with three looks side by side, each a strong match"
            width={1400}
            height={1001}
            loading="lazy"
            decoding="async"
            className="block w-full h-auto"
            style={{ borderRadius: "2% / 2.8%" }}
          />
        </motion.div>
      </div>
      {phones.map((p) => (
        <div key={p.alt} className={p.cls}>
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: p.from, rotate: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, x: 0, rotate: p.rotate, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 90, damping: 15, delay: p.delay }}
          >
            <Phone src={p.src} alt={p.alt} eager={p.eager} sizes="(min-width: 768px) 280px, 64vw" />
          </motion.div>
        </div>
      ))}
    </div>
  );
}

// Outfits a wardrobe can make: every top with every bottom and every pair of shoes, with or without a jacket.
// The same arithmetic as the slider on minus1.style; it is a count of combinations, not a result.
function splitWardrobe(n: number) {
  const tops = Math.round(n / 3);
  const bottoms = Math.round(n * 0.26);
  const shoes = Math.round(n / 5);
  const jackets = Math.max(0, n - tops - bottoms - shoes);
  return { tops, bottoms, shoes, jackets, outfits: tops * bottoms * shoes * (jackets + 1) };
}

function WardrobeMath() {
  const [pieces, setPieces] = useState(30);
  const w = splitWardrobe(pieces);
  return (
    <FadeIn className="mt-12 md:mt-16">
      <div className="grid md:grid-cols-2 gap-4 md:gap-5" style={{ fontFamily: M1_FONT }}>
        <div className="rounded-3xl p-7 md:p-10 flex flex-col justify-center" style={{ backgroundColor: PAPER, color: INK }}>
          <p className="text-center tabular-nums leading-none" style={{ fontWeight: 600, fontSize: "clamp(2.75rem, 5vw, 4rem)", letterSpacing: "-0.04em" }}>
            {w.outfits.toLocaleString("en-US")}
          </p>
          <p className="text-center mt-2 text-[16px] text-[#5B6067]">possible outfits</p>
          <label className="mt-9 block">
            <span className="flex justify-between text-[16px]" style={{ fontWeight: 500 }}>
              <span>Pieces you own</span>
              <span className="tabular-nums">{pieces}</span>
            </span>
            <input
              type="range"
              min={8}
              max={60}
              value={pieces}
              onChange={(e) => setPieces(Number(e.target.value))}
              className="mt-4 w-full accent-[#141414] cursor-pointer"
              aria-label="Pieces you own"
            />
          </label>
          <p className="text-center mt-4 text-[13px] text-[#6B7077]">
            {w.tops} tops, {w.bottoms} bottoms, {w.shoes} pairs of shoes, {w.jackets} jackets
          </p>
        </div>
        <div className="flex flex-col justify-center md:px-8">
          <p className="text-white text-[20px] md:text-[22px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
            Too many to picture, so we pick from the same few.
          </p>
          <p className="mt-4 text-white/60 text-[16px] leading-relaxed">
            Drag the slider. Even a small wardrobe holds hundreds of looks. minus1 narrows them to three for the day you’re having,
            and says why each one works.
          </p>
        </div>
      </div>
    </FadeIn>
  );
}

const PRINCIPLES = [
  {
    strike: "Guesswork",
    title: "AI reads. Rules decide.",
    body: "Vision models are good at describing a garment and bad at being accountable for a recommendation. So Gemini only reads the photo, and a deterministic engine makes every styling call. Same wardrobe, same day, same answer, and every look can explain itself.",
  },
  {
    strike: "Made-up details",
    title: "Every fact shows its source",
    body: "Every attribute carries its source: you, a retailer page or the model. Your edit always outranks the model and is never overwritten. What a photo can’t prove, like fabric composition, stays unknown.",
  },
  {
    strike: "Body rules",
    title: "Fit without body rules",
    body: "The fit profile is optional and never prescriptive. No BMI maths. It only breaks ties, and stated coverage preferences are hard constraints the engine cannot trade away.",
  },
  {
    strike: "Shopping",
    title: "Value from two pieces",
    body: "No ads, no shop links, no chatbot. A top and a bottom are enough for a first look, and the wardrobe grows from there with a clear next piece to add.",
  },
];

function Principles() {
  const reduce = useReducedMotion();
  return (
    <div className="grid md:grid-cols-2 gap-x-16 gap-y-14 md:gap-y-20">
      {PRINCIPLES.map((p, i) => (
        <FadeIn key={p.title} delay={i * 0.06}>
          <article>
            <p
              className="relative inline-block"
              style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 3.4vw, 2.8rem)", letterSpacing: "-0.04em", lineHeight: 1, color: "rgba(255,255,255,0.22)" }}
            >
              {p.strike}
              <motion.span
                aria-hidden="true"
                className="absolute left-[-3%] right-[-3%] top-[55%] h-[3px] origin-left"
                style={{ backgroundColor: "rgba(255,255,255,0.75)" }}
                initial={{ scaleX: reduce ? 1 : 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.12, ease: [0.65, 0, 0.35, 1] }}
              />
            </p>
            <h3 className="mt-6 text-white text-[20px] md:text-[22px] leading-snug" style={{ fontWeight: 600, letterSpacing: "-0.02em" }}>
              {p.title}
            </h3>
            <p className="mt-3 text-white/60 text-[16px] leading-relaxed max-w-[48ch]">{p.body}</p>
          </article>
        </FadeIn>
      ))}
    </div>
  );
}

// Use as is / Tidy, the same switch the app has, swapping the two captured screens
function TidyToggle() {
  const [tidy, setTidy] = useState(true);
  const reduce = useReducedMotion();
  return (
    <div className="grid md:grid-cols-[minmax(0,340px)_1fr] gap-10 md:gap-16 items-center">
      <div className="relative mx-auto w-[72vw] max-w-[300px] md:w-full md:max-w-none">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={tidy ? "tidy" : "raw"}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Phone
              src={tidy ? scrTidy : scrAdd}
              alt={tidy ? "The coat after Tidy, on a clean light background" : "The coat as photographed, on a dark background"}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ fontFamily: M1_FONT }}>
        <div role="radiogroup" aria-label="Photo" className="inline-flex p-1 rounded-full bg-white ring-1 ring-black/10">
          {[
            { v: false, label: "Use as is" },
            { v: true, label: "Tidy" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={tidy === o.v}
              onClick={() => setTidy(o.v)}
              className="min-h-11 px-6 rounded-full text-[16px] transition-colors duration-200"
              style={{ backgroundColor: tidy === o.v ? "#E4E6E9" : "transparent", color: INK, fontWeight: 500 }}
            >
              {o.label}
            </button>
          ))}
        </div>
        <h3 className="mt-8 text-white text-[20px] md:text-[22px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
          Tidy runs on the phone, not in the cloud
        </h3>
        <p className="mt-4 text-white/60 text-[16px] leading-relaxed max-w-[50ch]">
          Clothes are judged on light surfaces, so every piece needs a clean cut-out. I kept background removal on the device:
          free at any scale, private by default. Generative cleanup was rejected because it can quietly redraw a logo, a texture
          or a colour. The original photo is always kept.
        </p>
      </div>
    </div>
  );
}


// The eight layers of the styling engine, in the order a request passes through them
const LAYERS = [
  {
    name: "Evidence",
    plain: "It reads your photo, and you have the final word.",
    line: "Every fact knows where it came from.",
    body: "Each attribute is stored with its source: the user, a retailer page or AI vision. User edits outrank everything and are never overwritten. AI may not assert material composition. Unknown stays unknown, and the engine reasons about how good its evidence is.",
  },
  {
    name: "Style ontology",
    plain: "Every piece gets described on the same few scales.",
    line: "One shared vocabulary for every garment.",
    body: "Pieces map to fixed dimensions that don’t depend on any one wardrobe: colour, texture, visual weight, formality on a 1 to 10 scale, structure on 1 to 5, and aesthetic. Anything outside the vocabulary is kept as a custom label rather than forced into the wrong box.",
  },
  {
    name: "Pair compatibility",
    plain: "It checks how every two pieces get along.",
    line: "Harmony or tension, one dimension at a time.",
    body: "Pure rules compare every pair of pieces on each dimension and label it harmony or tension. How sure the engine is (high, medium, low, insufficient) is reported separately from the relationship itself, so weak evidence never masquerades as a clash.",
  },
  {
    name: "Whole-outfit reasoning",
    plain: "It looks at the full outfit, not just pairs.",
    line: "Where a clash becomes a choice.",
    body: "A tension between two pieces can be resolved by the rest of the look. Intentional contrast only exists at this level, when repetition elsewhere supports it. The result is a named state, such as coherent, mixed or contextually weak, never a percentage.",
  },
  {
    name: "Context",
    plain: "Your plans and the weather set the rules.",
    line: "The day sets the brief.",
    body: "Occasion, setting, weather and conditions become constraints. Each occasion maps to a formality range. At 15°C and below, outerwear stops being optional and becomes a required role in the outfit.",
  },
  {
    name: "Composition",
    plain: "It builds looks step by step, skipping dead ends.",
    line: "Search the space without brute force.",
    body: "Instead of scoring every combination, the engine builds outfits with a beam search over roles, which keeps it fast as a wardrobe grows into the thousands. Accessories are only added when they raise the outfit’s rank.",
  },
  {
    name: "Ranking",
    plain: "It sorts looks by what matters most, in order.",
    line: "A strict order of what matters most.",
    body: "No weighted average to tune or hide behind. Outfits are compared on a fixed ladder of criteria, and a lower rung only matters when every rung above it is tied.",
  },
  {
    name: "Shortlist",
    plain: "You get three looks that are truly different.",
    line: "Three looks that are actually different.",
    body: "A diversity filter stops three near-identical answers that differ by one accessory. Each look lands in a plain tier: fits the occasion, stretches it, unconfirmed, or the best available from what you own.",
  },
];


const PHASES = [
  { name: "Understand", from: 0, to: 1 },
  { name: "Judge", from: 2, to: 4 },
  { name: "Choose", from: 5, to: 7 },
];

function LayerDetail({ index }: { index: number }) {
  const layer = LAYERS[index];
  const Visual = ENGINE_VISUALS[index];
  return (
    <div style={{ fontFamily: M1_FONT }}>
      <Visual />
      <h3 className="mt-6 text-[20px] md:text-[22px] leading-tight" style={{ fontWeight: 600, letterSpacing: "-0.03em" }}>
        {layer.plain}
      </h3>
      <p className="mt-3 text-[14px]  leading-relaxed text-[#4B4F55]">{layer.body}</p>
    </div>
  );
}

// On desktop the explorer pins while you scroll, stepping through layers 01 to 08 before the page moves on
function useScrollMode() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(window.innerWidth >= 768 && window.innerHeight >= 720);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return on;
}

function EngineExplorer() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const scrollMode = useScrollMode();
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!scrollMode) return;
    setActive(Math.min(LAYERS.length - 1, Math.max(0, Math.floor(v * LAYERS.length))));
  });
  // Clicking a layer on desktop scrolls to its place in the track, so scroll and selection stay in step
  const pick = (i: number) => {
    const el = trackRef.current;
    if (!scrollMode || !el) return setActive(i);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / LAYERS.length) * run, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div ref={trackRef} style={scrollMode ? { height: `${100 + LAYERS.length * 34}vh` } : undefined}>
    <div className={scrollMode ? "sticky top-24" : ""}>
    <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] gap-4 md:gap-5 items-start">
      <FadeIn>
        <div className="rounded-3xl bg-white/[0.03] ring-1 ring-white/10 p-2 md:p-3">
          {PHASES.map((ph) => (
            <div key={ph.name} className="mb-1 last:mb-0">
              <p className="case-tag text-white/35 px-4 md:px-5 pt-3 pb-1.5">{ph.name}</p>
              <ol>
                {LAYERS.slice(ph.from, ph.to + 1).map((l, j) => {
                  const i = ph.from + j;
                  const on = i === active;
                  return (
                    <li key={l.name}>
                      <button
                        type="button"
                        onClick={() => pick(i)}
                        onMouseEnter={() => setActive(i)}
                        aria-expanded={on}
                        className="w-full text-left flex items-baseline gap-4 rounded-2xl px-4 md:px-5 py-3 md:py-2.5 transition-colors duration-200"
                        style={{ backgroundColor: on ? "rgba(255,255,255,0.08)" : "transparent" }}
                      >
                        <span className="tabular-nums text-[12px] w-6 shrink-0" style={{ color: on ? "#fff" : "rgba(255,255,255,0.35)", fontFamily: M1_FONT }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[16px]" style={{ color: on ? "#fff" : "rgba(255,255,255,0.72)", fontWeight: 500 }}>
                            {l.name}
                          </span>
                          <span className="block text-[13px] text-white/45 mt-0.5">{l.line}</span>
                        </span>
                      </button>
                      {/* On phones the detail opens in place under the layer */}
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            key="m"
                            className="md:hidden overflow-hidden"
                            initial={{ height: reduce ? "auto" : 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="rounded-2xl p-4 mt-1 mb-2" style={{ backgroundColor: PAPER, color: INK }}>
                              <LayerDetail index={i} />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </FadeIn>
      <FadeIn delay={0.08} className="hidden md:block">
        <div className="rounded-3xl p-6 lg:p-8" style={{ backgroundColor: PAPER, color: INK }}>
          <div className="flex items-center justify-between mb-4" style={{ fontFamily: M1_FONT }}>
            <span className="text-[13px] text-[#6B7077] tabular-nums">Layer {active + 1} of {LAYERS.length} · {LAYERS[active].name}</span>
            <span className="text-[12px] text-[#6B7077]">{PHASES.find((p) => active >= p.from && active <= p.to)?.name}</span>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <LayerDetail index={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </FadeIn>
    </div>
    </div>
    </div>
  );
}

const BUILD_STEPS = [
  { k: "Rules first", v: "Before any UI, I wrote the product’s decisions down: what the AI may and may not claim, how evidence ranks, what the engine must never trade away. Every later screen and line of code answered to that document." },
  { k: "Engine and lab", v: "I built the engine as pure, testable rules, then a Synthetic Style Laboratory: seeded wardrobes, from conventional to edge cases to missing data, to expose bias before a real person ever saw an outfit." },
  { k: "Mobile-first product", v: "The first item page read like a database form. I rebuilt it for one-handed use, added the Outfits screen and the flat-lay cards, and named the product minus1." },
  { k: "Hardening", v: "Private photo storage, per-user AI limits, Google sign-in, full account deletion, link import with a screenshot fallback, and a lighter Tidy mode for phones short on memory." },
];

const STACK = ["Next.js", "TypeScript", "Tailwind", "Supabase", "Gemini vision", "On-device background removal", "Open-Meteo", "GSAP"];

export function Minus1CaseStudy() {
  const reduce = useReducedMotion();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Geist, minus1's typeface, loads only on this page
  useEffect(() => {
    if (document.querySelector(`link[href="${M1_FONTS_HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = M1_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  const heroParent = { hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.18 } } };
  const heroChild = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] } },
  };

  const siteButton = (label: string) => (
    <a
      href={SITE}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] font-medium text-[16px] transition-transform duration-200 hover:-translate-y-0.5"
      style={{ backgroundColor: "#FFFFFF", color: INK }}
    >
      {label}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );


  return (
    <div className="case-polish min-h-screen font-sans bg-black text-white selection:bg-white selection:text-black">
      <CaseStudyNav
        metaText="MINUS1"
        sections={NAV_SECTIONS}
        activeColorClass="text-white"
        progressBarColor="bg-white"
        headGlowColor="#FFFFFF"
      />

      <div id="case-study-content">
        {/* ── Hero ── */}
        <section id="overview" className={`${pad} pt-24 md:pt-32 pb-12 md:pb-16`}>
          <div className="max-w-[1190px] mx-auto">
            <motion.div className="max-w-[860px]" variants={heroParent} initial="hidden" animate="visible">
              <motion.ul variants={heroChild} className="flex flex-wrap gap-2 mb-7" aria-label="Project">
                {["minus1", "Founder, designer and engineer", "2026"].map((c, i) => (
                  <li
                    key={c}
                    className="text-[13px] px-3.5 py-1.5 rounded-full ring-1 ring-white/15"
                    style={{ color: i === 0 ? "#FFFFFF" : "rgba(255,255,255,0.75)", backgroundColor: "rgba(255,255,255,0.04)", fontFamily: M1_FONT, fontWeight: i === 0 ? 500 : 400 }}
                  >
                    {c}
                  </li>
                ))}
              </motion.ul>
              <motion.h1
                variants={heroChild}
                className="font-display mb-7 text-white"
                style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.5rem)", lineHeight: 1.05 }}
              >
                Fewer “nothing to wear” mornings, without buying more
              </motion.h1>
              <motion.p variants={heroChild} className="text-[17px] md:text-[19px] leading-relaxed max-w-[640px] text-white/70">
                minus1 turns the clothes you already own into three outfits for your day, each with a reason it works. AI reads
                the clothes and an eight-layer rules engine makes the call. I designed, built and shipped it myself.
              </motion.p>
              <motion.div variants={heroChild} className="flex flex-wrap items-center gap-3 mt-9">
                {siteButton("Visit minus1.style")}
              </motion.div>
            </motion.div>

            <motion.dl
              variants={heroChild}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-3 lg:flex lg:justify-between gap-x-8 gap-y-8 mt-14 pt-8 border-t border-white/10"
            >
              {[
                ["8", "layer decision engine"],
                ["10+", "people tested the live product"],
                ["0", "LLM calls to choose an outfit"],
                ["1", "person, design to engineering"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd>
                    <span className="block text-white tabular-nums" style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 3.4vw, 2.8rem)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                      {n}
                    </span>
                    <span className="block mt-2 text-white/55 text-[14px] leading-snug lg:whitespace-nowrap">{l}</span>
                  </dd>
                </div>
              ))}
              <div>
                <dt className="sr-only">Status</dt>
                <dd>
                  <span className="flex items-center gap-3 text-white" style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 3.4vw, 2.8rem)", letterSpacing: "-0.04em", lineHeight: 1 }}>
                    Live
                    <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-[#3DDC84] opacity-70 motion-safe:animate-ping" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#3DDC84]" />
                    </span>
                  </span>
                  <a
                    href={SITE}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 whitespace-nowrap text-white/55 hover:text-white text-[14px] leading-snug underline decoration-white/25 underline-offset-4 transition-colors"
                  >
                    shipped at minus1.style
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </motion.dl>
          </div>
        </section>

        <section aria-label="minus1 key visual" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HeroStage />
          </FadeIn>
        </section>

        {/* ── In short ── */}
        <section id="short" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead id="short" n="01" tag="In short" title="The quick version" />
            <div className="grid md:grid-cols-2 gap-x-16 gap-y-10">
              <FadeIn>
                <p className="case-tag text-white/45 mb-3">The challenge</p>
                <p className="text-white/85 text-[17px] md:text-[19px] leading-relaxed">
                  A wardrobe holds more outfits than anyone can picture at eight in the morning. So we wear the same few things,
                  decide we have nothing, and buy more. AI stylists give confident answers with no reasons, so people don’t
                  trust them with something this personal.
                </p>
              </FadeIn>
              <FadeIn delay={0.06}>
                <p className="case-tag text-white/45 mb-3">What I did</p>
                <p className="text-white/85 text-[17px] md:text-[19px] leading-relaxed">
                  Designed and shipped a mobile-first product where AI only describes garments and a deterministic engine
                  decides. The same wardrobe on the same day always gets the same answer, and every look says why it works.
                </p>
              </FadeIn>
            </div>
            <div className="grid md:grid-cols-2 gap-x-16 gap-y-10 mt-12 pt-10 border-t border-white/10">
              <FadeIn>
                <p className="case-tag text-white/45 mb-3">My role</p>
                <p className="text-white/65 text-[16px] leading-relaxed">
                  <span className="text-white">Founder: product, brand, UX and engineering.</span> I owned the strategy, the
                  interface, the styling engine, the data model and the launch.
                </p>
              </FadeIn>
              <FadeIn delay={0.06}>
                <p className="case-tag text-white/45 mb-3">Constraints</p>
                <ul className="space-y-2 text-white/65 text-[16px] leading-relaxed">
                  <li><span className="text-white">Solo.</span> Every feature had to earn its build cost.</li>
                  <li><span className="text-white">No made-up numbers.</span> No fake match scores or guessed details.</li>
                  <li><span className="text-white">Shipped live.</span> Real photos, real phones and real accounts from day one.</li>
                </ul>
              </FadeIn>
            </div>
            <WardrobeMath />
            <FadeIn className="mt-12 md:mt-16">
              <blockquote className="border-l-2 border-white/30 pl-6 md:pl-8 max-w-[880px]">
                <p className="text-white text-[20px] md:text-[22px] md:leading-snug leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
                  Picking an outfit is easy. Explaining why it works, and being right about it, is the hard part. Solving that
                  made the design decision and the architecture decision the same one.
                </p>
              </blockquote>
            </FadeIn>
          </div>
        </section>

        {/* ── Decisions ── */}
        <section id="decisions" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="decisions"
              n="02"
              tag="Key decisions"
              title="Four things minus1 leaves out"
              body="The name is the brief. If it doesn’t help you get dressed, it goes."
            />
            <Principles />
          </div>
        </section>

        {/* ── Engine ── */}
        <section id="engine" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="engine"
              n="03"
              tag="The styling engine"
              title="Eight layers of rules pick every outfit"
              body="AI only reads the clothes. The engine I designed does the styling in three phases: understand the pieces, judge how they go together, then choose the best three. Tap a layer to watch it work."
            />
            <EngineExplorer />
          </div>
        </section>

        {/* ── Product ── */}
        <section id="product" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="product"
              n="04"
              tag="The product"
              title="Add a piece, set the day, see why"
              body="The engine stays out of sight. What you see is a sparkle on anything the AI guessed, a plain word where other apps show a score, and a reason under every look."
            />
            <FadeIn className="mb-20 md:mb-28">
              <figure>
                <img
                  src={imgIpadWardrobe}
                  alt="minus1 on an iPad by the wardrobe, showing three brunch outfits, while someone picks a jacket in the background"
                  width={1446}
                  height={810}
                  loading="lazy"
                  decoding="async"
                  className="block w-full h-auto rounded-[24px] md:rounded-[32px]"
                />
                <figcaption className="mt-4 text-white/55 text-[14px]">Made for the moment you’re standing at the wardrobe.</figcaption>
              </figure>
            </FadeIn>
            <TidyToggle />

            <div className="mt-20 md:mt-28">
              <ShotRow>
                <Shot src={scrDetails} index={0} title="Check the details" caption="AI-read fields carry a sparkle until you confirm them." alt="minus1 item details with AI-suggested category, colour and type, and a style profile" />
                <Shot src={scrBrunch} index={1} title="Set the day" caption="Occasion and weather, or your local forecast." alt="minus1 Outfits for brunch in cool weather: Accent brunch, smart casual, strong match" />
                <Shot src={scrWhy} index={2} title="Know why" caption="Every look explains itself in plain language." alt="Why it works: slightly mixed formality, gray keeps the bottom easy to match, slight formality contrast" />
              </ShotRow>
            </div>

            <div className="grid md:grid-cols-2 gap-4 md:gap-5 mt-14 md:mt-20">
              <AppCard
                src={imgFromPhoto}
                w={693}
                h={1300}
                alt="minus1 Details card for a Uniqlo T-shirt, with occasions, seasons and High heat marked as from the photo"
                caption="Provenance in the interface: “from the photo” where the model inferred it, nothing where you said so."
              />
              <AppCard
                src={imgStyleProfile}
                w={684}
                h={990}
                alt="minus1 Style profile card: formality smart casual, structure soft, material and texture marked suggested"
                caption="The shared style vocabulary, made visible. Material is only ever “suggested”, because a photo can’t prove it."
              />
            </div>
          </div>
        </section>

        {/* ── Build ── */}
        <section id="build" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="build"
              n="05"
              tag="How I built it"
              title="Rules first, then code, then the phone"
              body="Doing both design and engineering meant one person held the whole thing, from a rule in the engine to the word on the card."
            />
            <ol className="relative grid md:grid-cols-4 gap-10 md:gap-8">
              <span aria-hidden="true" className="hidden md:block absolute left-0 right-0 top-[7px] h-px bg-white/15" />
              <span aria-hidden="true" className="md:hidden absolute left-[7px] top-2 bottom-2 w-px bg-white/15" />
              {BUILD_STEPS.map((s, i) => (
                <FadeIn key={s.k} delay={i * 0.08}>
                  <li className="relative list-none pl-9 md:pl-0">
                    <span aria-hidden="true" className="absolute left-0 top-[3px] md:relative md:top-0 flex h-[15px] w-[15px] items-center justify-center rounded-full bg-black ring-1 ring-white/40">
                      <span className="h-[5px] w-[5px] rounded-full bg-white" />
                    </span>
                    <p className="md:mt-7 tabular-nums text-[12px] text-white/40" style={{ fontFamily: M1_FONT }}>Step {String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 text-white text-[18px]" style={{ fontWeight: 500 }}>{s.k}</h3>
                    <p className="mt-3 text-white/60 text-[16px] leading-relaxed">{s.v}</p>
                  </li>
                </FadeIn>
              ))}
            </ol>
            <FadeIn className="mt-14 md:mt-16">
              <ul className="flex flex-wrap gap-2" aria-label="Stack">
                {STACK.map((t) => (
                  <li key={t} className="text-[13px] text-white/70 px-3.5 py-1.5 rounded-full ring-1 ring-white/15">{t}</li>
                ))}
              </ul>
            </FadeIn>
          </div>
        </section>

        {/* ── Testing ── */}
        <section id="testing" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="testing"
              n="06"
              tag="Testing"
              title="Tested by a lab, then by people"
              body="Synthetic wardrobes found the engine’s blind spots before launch. Real people on real phones found the rest."
            />
            <div className="grid md:grid-cols-[minmax(0,300px)_1fr] gap-12 md:gap-20">
              <FadeIn className="flex md:flex-col gap-10 md:gap-12">
                {[
                  ["228", "automated tests guarding the engine’s rules, ranking and edge cases"],
                  ["10+", "people on the live product, with their own clothes and phones"],
                ].map(([n, l]) => (
                  <div key={n} className="flex-1 md:flex-none">
                    <p className="text-white tabular-nums" style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 3.4vw, 2.8rem)", letterSpacing: "-0.04em", lineHeight: 1 }}>{n}</p>
                    <p className="mt-3 text-white/55 text-[14px] leading-snug max-w-[26ch]">{l}</p>
                  </div>
                ))}
              </FadeIn>
              <FadeIn delay={0.08}>
                <div className="hidden md:grid grid-cols-2 gap-10 pb-3 text-[13px] text-white/40" style={{ fontFamily: M1_FONT }}>
                  <span>What broke</span>
                  <span>The fix</span>
                </div>
                <ol className="divide-y divide-white/10 border-y border-white/10">
                  {[
                    ["Missing data was winning", "Unanalysed pieces topped every ranking, because no data meant no tensions. Tiers now rank by evidence quality first."],
                    ["Cold days had no coat", "With outerwear optional, cold looks skipped it. At 15°C and below it is now a required role."],
                    ["Tidy crashed on big photos", "It now uses less memory and falls back to a lighter mode on its own."],
                    ["Shop links arrived empty", "Links now bring in the photo, name, brand and category, with a screenshot route for shops that block it."],
                  ].map(([k, v]) => (
                    <li key={k} className="grid md:grid-cols-2 gap-2 md:gap-10 py-5">
                      <span className="text-white text-[18px]" style={{ fontWeight: 500 }}>{k}</span>
                      <span className="text-white/60 text-[16px] leading-relaxed">{v}</span>
                    </li>
                  ))}
                </ol>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ── Reflections ── */}
        <section id="reflections" className={`${pad} pb-20 md:pb-28`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead id="reflections" n="07" tag="Reflections" title="What I’d tell the next team" />
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {[
                ["Design and architecture were one decision.", "“Every look explains itself” is a promise only a rules engine can keep. Owning both sides made it one call instead of a long back-and-forth between two teams."],
                ["People trust what they can trace.", "A small sparkle and the words “from the photo” did more for credibility than any accuracy claim could."],
                ["Treat missing data as a signal.", "The engine’s most useful bug came from treating unknowns as harmless. Designing for AI includes designing for what it can’t see."],
              ].map(([t, b], i) => (
                <FadeIn key={t} delay={i * 0.05}>
                  <li className="grid md:grid-cols-[64px_1fr_1.2fr] gap-3 md:gap-8 py-8">
                    <span className="tabular-nums text-[13px] text-white/40" style={{ fontFamily: M1_FONT }}>{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="text-white text-[20px] md:text-[22px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>{t}</h3>
                    <p className="text-white/60 text-[16px] leading-relaxed">{b}</p>
                  </li>
                </FadeIn>
              ))}
            </ol>

            <FadeIn className="mt-16 md:mt-24">
              <div
                className="relative overflow-hidden rounded-[28px] md:rounded-[36px] p-8 md:p-14 lg:p-16"
                style={{ background: "radial-gradient(120% 120% at 50% 0%, #3a3f47 0%, #1b1c1f 60%, #141414 100%)" }}
              >
                <p className="text-white max-w-[20ch]" style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 3.6vw, 2.75rem)", lineHeight: 1.05, letterSpacing: "-0.03em" }}>
                  Your next outfit is already in there.
                </p>
                <div className="flex flex-wrap gap-3 mt-9">{siteButton("Try minus1")}</div>
                <Wordmark
                  ghost
                  className="pointer-events-none select-none absolute right-[-0.04em] -bottom-[0.2em] leading-none text-white/[0.05] whitespace-nowrap hidden md:block"
                  style={{ fontSize: "clamp(8rem, 18vw, 15rem)" }}
                />
              </div>
            </FadeIn>
          </div>
        </section>
      </div>
    </div>
  );
}
