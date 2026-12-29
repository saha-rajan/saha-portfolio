import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { CaseStudyNav } from "../components/CaseStudyNav";

// App screens captured from the live demo on minus1.style at 3x (WebP, lazy-loaded)
import scrAddLg from "../../assets/minus1/add.webp";
import scrAddSm from "../../assets/minus1/add-644.webp";
import scrTidyLg from "../../assets/minus1/tidy.webp";
import scrTidySm from "../../assets/minus1/tidy-644.webp";
import scrItemLg from "../../assets/minus1/item.webp";
import scrItemSm from "../../assets/minus1/item-644.webp";
import scrDetailsLg from "../../assets/minus1/details.webp";
import scrDetailsSm from "../../assets/minus1/details-644.webp";
import scrBrunchLg from "../../assets/minus1/brunch.webp";
import scrBrunchSm from "../../assets/minus1/brunch-644.webp";
import scrWorkdayLg from "../../assets/minus1/workday.webp";
import scrWorkdaySm from "../../assets/minus1/workday-644.webp";
import scrWhyLg from "../../assets/minus1/why.webp";
import scrWhySm from "../../assets/minus1/why-644.webp";

// Screens from the working app and the design history
import imgPhotoTips from "../../assets/minus1/photo-tips.webp";
import imgFromPhoto from "../../assets/minus1/from-the-photo.webp";
import imgStyleProfile from "../../assets/minus1/style-profile.webp";
import imgWeather from "../../assets/minus1/weather.webp";
import imgEarlyCard from "../../assets/minus1/early-card.webp";
import imgLandingV5 from "../../assets/minus1/landing-v5.webp";
import imgLandingV10 from "../../assets/minus1/landing-v10.webp";
import imgLandingNow from "../../assets/minus1/landing-now.webp";
import imgNoise from "../../assets/minus1/minus-the-noise.webp";

type Screen = { lg: string; sm: string };
const scrAdd: Screen = { lg: scrAddLg, sm: scrAddSm };
const scrTidy: Screen = { lg: scrTidyLg, sm: scrTidySm };
const scrItem: Screen = { lg: scrItemLg, sm: scrItemSm };
const scrDetails: Screen = { lg: scrDetailsLg, sm: scrDetailsSm };
const scrBrunch: Screen = { lg: scrBrunchLg, sm: scrBrunchSm };
const scrWorkday: Screen = { lg: scrWorkdayLg, sm: scrWorkdaySm };
const scrWhy: Screen = { lg: scrWhyLg, sm: scrWhySm };

// minus1's own tokens, taken from the live site
const INK = "#141414";
const PAPER = "#F5F5F3";
const MUTED = "#8E9298";
const MATCH = "#17704A";
const MATCH_BG = "#E6F4EC";
const ACCENT = "#C9CDD2";
const M1_FONT = "'Geist', ui-sans-serif, system-ui, sans-serif";
const M1_FONTS_HREF = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap";
const SITE = "https://minus1.style";

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "principles", label: "Principles" },
  { id: "add", label: "Add" },
  { id: "details", label: "Details" },
  { id: "outfits", label: "Outfits" },
  { id: "iteration", label: "Iteration" },
  { id: "next", label: "Next" },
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
        <span className="block text-white text-[15px] font-medium">{title}</span>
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

function SectionHead({ id, tag, title, body }: { id: string; tag: string; title: string; body?: string }) {
  return (
    <FadeIn className="mb-12 md:mb-16">
      <span id={`${id}-label`} className="case-tag block mb-5" style={{ color: ACCENT }}>
        {tag}
      </span>
      <h2 className="case-section-title">{title}</h2>
      {body && <p className="case-body-lg text-white/60 mt-5 max-w-[760px]">{body}</p>}
    </FadeIn>
  );
}

// A flat screenshot from the working app on a light card
function AppCard({ src, alt, w, h, caption, className = "" }: { src: string; alt: string; w: number; h: number; caption: string; className?: string }) {
  return (
    <FadeIn className={className}>
      <figure className="h-full rounded-3xl p-3 md:p-4 flex flex-col" style={{ backgroundColor: PAPER }}>
        <div className="rounded-2xl overflow-hidden bg-white ring-1 ring-black/5">
          <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="block w-full h-auto" />
        </div>
        <figcaption className="mt-4 px-2 pb-1 text-[14px] leading-relaxed text-[#4B4F55]" style={{ fontFamily: M1_FONT }}>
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
    { src: scrTidy, alt: "minus1 Add a piece screen with Tidy selected and the coat on a clean background", cls: "hidden md:block absolute w-[30%] left-[6%] top-[16%]", rotate: -6, from: "40%", delay: 0.35 },
    { src: scrWhy, alt: "A minus1 outfit with Why it works open: slightly mixed formality, gray keeps the bottom easy to match", cls: "hidden md:block absolute w-[30%] right-[6%] top-[16%]", rotate: 6, from: "-40%", delay: 0.45 },
    { src: scrBrunch, alt: "minus1 Outfits screen for brunch in cool weather, showing Accent brunch, a strong match", cls: "absolute w-[64%] sm:w-[48%] md:w-[34%] left-1/2 -translate-x-1/2 top-[4%] z-10", rotate: 0, from: "0%", delay: 0.15, eager: true },
  ];
  return (
    <div
      className="relative overflow-hidden rounded-[28px] md:rounded-[36px] h-[560px] sm:h-[680px] md:h-[720px] lg:h-[820px]"
      style={{ background: "radial-gradient(120% 90% at 50% 0%, #3a3f47 0%, #1b1c1f 55%, #141414 100%)" }}
    >
      {phones.map((p) => (
        <div key={p.alt} className={p.cls}>
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: p.from, rotate: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, x: 0, rotate: p.rotate, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 90, damping: 15, delay: p.delay }}
          >
            <Phone src={p.src} alt={p.alt} eager={p.eager} sizes="(min-width: 768px) 320px, 64vw" />
          </motion.div>
        </div>
      ))}
      <Wordmark
        ghost
        className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 -bottom-[0.18em] leading-none text-white/[0.06] whitespace-nowrap"
        style={{ fontSize: "clamp(7rem, 22vw, 19rem)" }}
      />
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
          <p className="text-center tabular-nums leading-none" style={{ fontWeight: 600, fontSize: "clamp(3.2rem, 7vw, 5.5rem)", letterSpacing: "-0.04em" }}>
            {w.outfits.toLocaleString("en-US")}
          </p>
          <p className="text-center mt-2 text-[15px] text-[#5B6067]">possible outfits</p>
          <label className="mt-9 block">
            <span className="flex justify-between text-[15px]" style={{ fontWeight: 500 }}>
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
        <div className="rounded-3xl p-7 md:p-10 flex flex-col justify-center bg-white/[0.04] ring-1 ring-white/10">
          <p className="text-white text-[22px] md:text-[26px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
            Too many to picture, so we pick from the same few.
          </p>
          <p className="mt-4 text-white/60 text-[15px] leading-relaxed">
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
    strike: "Made-up details",
    title: "AI suggests. You decide.",
    body: "Every detail the AI reads from a photo is marked as a suggestion with its source. Your edit always wins and is never overwritten. If a photo can’t show it, like the brand or the fabric, it stays blank.",
  },
  {
    strike: "Guesswork",
    title: "Rules pick the outfits, not a chatbot",
    body: "Outfits come from our own styling rules, not a language model. That means no made-up percentage scores, and every look can say exactly why it works.",
  },
  {
    strike: "Body rules",
    title: "Fit is yours to describe, or skip",
    body: "The fit profile is optional. No BMI maths and no rules about what a body should wear. It only breaks ties, and any coverage preference you set is never overruled.",
  },
  {
    strike: "Shopping",
    title: "Only what you already own",
    body: "No ads and no shop links in your outfits. A top and a bottom are enough for a first look, and a progress card says what to add next.",
  },
];

function Principles() {
  const reduce = useReducedMotion();
  return (
    <div className="grid md:grid-cols-2 gap-4 md:gap-5">
      {PRINCIPLES.map((p, i) => (
        <FadeIn key={p.title} delay={i * 0.06}>
          <article className="group h-full rounded-3xl p-7 md:p-9 bg-white/[0.04] ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/[0.07]">
            <p className="relative inline-block text-white/40 text-[15px]" style={{ fontFamily: M1_FONT }}>
              {p.strike}
              <motion.span
                aria-hidden="true"
                className="absolute left-[-4%] right-[-4%] top-1/2 h-[1.5px] bg-white/60 origin-left"
                initial={{ scaleX: reduce ? 1 : 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.12, ease: [0.65, 0, 0.35, 1] }}
              />
            </p>
            <h3 className="mt-5 text-white text-[21px] md:text-[23px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
              {p.title}
            </h3>
            <p className="mt-3 text-white/60 text-[15px] leading-relaxed">{p.body}</p>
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
              className="min-h-11 px-6 rounded-full text-[15px] transition-colors duration-200"
              style={{ backgroundColor: tidy === o.v ? "#E4E6E9" : "transparent", color: INK, fontWeight: 500 }}
            >
              {o.label}
            </button>
          ))}
        </div>
        <h3 className="mt-8 text-white text-[24px] md:text-[28px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
          Tidy clears the background, on your phone
        </h3>
        <p className="mt-4 text-white/60 text-[15px] md:text-[16px] leading-relaxed max-w-[52ch]">
          Clothes are judged on light surfaces, so a clean cut-out makes every outfit card read the same. Tidy runs on the
          device, so it is free and the photo never leaves your phone for this step. We tried generative editing and turned it
          down: it can quietly change a logo, a texture or a colour. The original photo is always kept.
        </p>
        <ul className="mt-6 space-y-2 text-white/70 text-[14px]">
          <li className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0" style={{ color: "#7FD1A8" }} aria-hidden="true" />Background removal in the browser, with a lighter fallback for phones short on memory</li>
          <li className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0" style={{ color: "#7FD1A8" }} aria-hidden="true" />Add from a photo, the photo library or a product link</li>
        </ul>
      </div>
    </div>
  );
}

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

  const siteButton = (label: string, light = true) => (
    <a
      href={SITE}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] font-medium text-[15px] transition-transform duration-200 hover:-translate-y-0.5"
      style={light ? { backgroundColor: "#FFFFFF", color: INK } : { backgroundColor: INK, color: "#FFFFFF" }}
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
            <motion.div className="max-w-[800px]" variants={heroParent} initial="hidden" animate="visible">
              <motion.span variants={heroChild} className="case-tag block mb-6 text-white/50">
                minus1 · My own product, live
              </motion.span>
              <motion.h1
                variants={heroChild}
                className="font-display mb-7 text-white"
                style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.2rem)", lineHeight: 1.05 }}
              >
                A wardrobe app that styles what you already own
              </motion.h1>
              <motion.p variants={heroChild} className="text-[17px] md:text-[19px] leading-relaxed max-w-[620px] text-white/70">
                Snap your clothes, tell minus1 about your day, and get three outfits from your own wardrobe, each with a plain
                reason it works. I designed and launched it from first sketch to a live product in December 2026.
              </motion.p>
              <motion.div variants={heroChild} className="flex flex-wrap items-center gap-3 mt-9">
                {siteButton("Visit minus1.style")}
              </motion.div>
            </motion.div>

            <motion.dl
              variants={heroChild}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 mt-14 pt-8 border-t border-white/10"
            >
              {[
                ["Role", "Founder: product, brand, UX and build"],
                ["When", "December 2026"],
                ["Platform", "Mobile-first web app"],
                ["Status", "Live, opening to first testers"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="case-tag text-white/40 mb-1.5">{k}</dt>
                  <dd className="text-white/85 text-[15px] leading-snug">{v}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </section>

        <section aria-label="minus1 key visual" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HeroStage />
          </FadeIn>
        </section>

        {/* ── Problem ── */}
        <section id="problem" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="problem"
              tag="Problem"
              title="“Nothing to wear” in a full wardrobe"
              body="A wardrobe holds more outfits than anyone can picture at eight in the morning. So we reach for the same few things, decide we have nothing to wear, and buy something else."
            />
            <WardrobeMath />
          </div>
        </section>

        {/* ── Principles ── */}
        <section id="principles" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="principles"
              tag="Principles"
              title="Minus the noise"
              body="The name is the brief: take things away until one good outfit is left. Four decisions shaped everything else."
            />
            <Principles />
          </div>
        </section>

        {/* ── Add a piece ── */}
        <section id="add" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="add"
              tag="Step 1 · Snap a piece"
              title="A good photo in one try"
              body="Most wardrobe apps lose people at the first photo. minus1 shows four short tips before the camera opens, then tidies the result."
            />
            <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-4 md:gap-5 mb-16 md:mb-24">
              <AppCard
                src={imgPhotoTips}
                w={750}
                h={900}
                alt="minus1 Take photo screen: plain background, just the item, laid out neatly, whole item in the picture"
                caption="Four tips, each with its own line icon, shown once before the camera opens."
              />
              <FadeIn delay={0.08}>
                <div className="h-full rounded-3xl p-7 md:p-10 bg-white/[0.04] ring-1 ring-white/10 flex flex-col justify-center">
                  <Wordmark className="text-white text-[28px]" />
                  <p className="mt-5 text-white text-[20px] md:text-[22px] leading-snug" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
                    Value from the first two pieces
                  </p>
                  <p className="mt-3 text-white/60 text-[15px] leading-relaxed">
                    Nobody wants to photograph a whole wardrobe before seeing a single outfit. A top and a bottom are enough for a
                    first look. After that, a progress card says what to add next, like “Add 1 bottom and 2 jackets or coats for
                    more variety.”
                  </p>
                </div>
              </FadeIn>
            </div>
            <TidyToggle />
          </div>
        </section>

        {/* ── Check the details ── */}
        <section id="details" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="details"
              tag="Step 2 · Check the details"
              title="Every guess shows where it came from"
              body="The AI reads the photo and fills in what it can see. Each of those fields carries a small sparkle, so you always know what was guessed and what you confirmed."
            />
            <ShotRow>
              <Shot src={scrItem} index={0} title="The piece" caption="Named from the photo, with the tidied image on top." alt="minus1 item page for a gray check overcoat" />
              <Shot src={scrDetails} index={1} title="Details and style profile" caption="Category, colour and type marked as AI suggestions. Formality, structure and visual weight as simple scales." alt="minus1 item details with AI-suggested category, colour and type, and a style profile" />
              <Shot src={scrWhy} index={2} title="Used in outfits" caption="The same profile feeds the styling rules, so the reasons can point back to it." alt="An outfit using the overcoat, with Why it works open" />
            </ShotRow>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 mt-14 md:mt-20">
              <AppCard
                src={imgFromPhoto}
                w={693}
                h={1300}
                alt="minus1 Details card for a Uniqlo T-shirt, with occasions, seasons and High heat marked as from the photo"
                caption="In the working app: occasions, seasons and “handles well” are labelled “from the photo”. Brand came from the user, so it has no sparkle."
              />
              <AppCard
                src={imgStyleProfile}
                w={684}
                h={990}
                alt="minus1 Style profile card: formality smart casual, structure soft, material and texture marked suggested"
                caption="Material and texture say “suggested”. The AI is not allowed to claim a fabric composition it can’t see."
              />
            </div>
          </div>
        </section>

        {/* ── Outfits ── */}
        <section id="outfits" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="outfits"
              tag="Step 3 · Get three outfits"
              title="Three looks for the day you’re having"
              body="Pick the occasion and the weather, or let minus1 read your local forecast. Outfits come as flat-lay cards that swipe, with plain names and a short list of reasons."
            />
            <ShotRow>
              <Shot src={scrBrunch} index={0} title="Brunch, cool" caption="Occasion and weather set the brief. The card names the look, not a score." alt="minus1 Outfits for brunch in cool weather: Accent brunch, smart casual, strong match" />
              <Shot src={scrWorkday} index={1} title="Change the day" caption="Switch to work and the same wardrobe gives a business look." alt="minus1 outfit called Colorful workday, business, strong match" />
              <Shot src={scrWhy} index={2} title="Why it works" caption="Every look explains itself in a few short lines." alt="Why it works: slightly mixed formality, gray keeps the bottom easy to match, slight formality contrast" />
            </ShotRow>
            <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-4 md:gap-5 mt-14 md:mt-20 items-stretch">
              <AppCard
                src={imgWeather}
                w={416}
                h={470}
                alt="minus1 Outfits header: everyday, indoor and outdoor, cool 12°C, cloudy, your area today feels like 11°C"
                caption="Automatic local weather, added later: “Your area today: feels like 11°C, cloudy.” You can still change it."
              />
              <FadeIn delay={0.08}>
                <div className="h-full rounded-3xl p-7 md:p-10 bg-white/[0.04] ring-1 ring-white/10 flex flex-col justify-center" style={{ fontFamily: M1_FONT }}>
                  <div className="flex items-center gap-3">
                    <span className="text-white text-[18px]" style={{ fontWeight: 600 }}>Tonal workday</span>
                    <span className="text-[13px] px-3 py-1 rounded-full" style={{ backgroundColor: MATCH_BG, color: MATCH, fontWeight: 500 }}>Strong match</span>
                  </div>
                  <p className="mt-5 text-white/60 text-[15px] leading-relaxed">
                    Names are plain on purpose, like “Tonal workday” or “Accent brunch”. The only rating is a word, because a
                    “92% match” would claim a precision the rules don’t have.
                  </p>
                  <p className="mt-4 flex items-center gap-2 text-white/45 text-[13px]">
                    <Sparkles size={14} aria-hidden="true" /> AI reads clothing photos only. A body photo, if you add one, is never sent to it.
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ── Iteration ── */}
        <section id="iteration" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="iteration"
              tag="Iteration"
              title="From blunt to genuinely useful on a phone"
              body="The first item page looked like a database form. I rebuilt it mobile-first, added the Outfits screen, renamed the product minus1, and kept testing on a real iPhone."
            />

            <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-4 md:gap-5">
              <AppCard
                src={imgEarlyCard}
                w={780}
                h={1160}
                alt="An early minus1 outfit card, Tonal dinner out, with placeholder garment shapes"
                caption="An early outfit card with placeholder shapes, used to settle the flat-lay layout before real photos."
              />
              <FadeIn delay={0.08}>
                <div className="h-full rounded-3xl p-7 md:p-10 bg-white/[0.04] ring-1 ring-white/10 flex flex-col justify-center">
                  <p className="case-tag text-white/40">First iPhone test</p>
                  <dl className="mt-6 space-y-6">
                    {[
                      ["Found", "Tidy closed the page on some large photos."],
                      ["Fixed", "Lower memory use, and an automatic lighter mode when a phone runs short."],
                      ["Found", "Pieces added from a product link came in blank."],
                      ["Fixed", "Links now bring in the photo, name, brand and category. Shops that block it get a screenshot route instead."],
                    ].map(([k, v], i) => (
                      <div key={i} className="grid grid-cols-[72px_1fr] gap-4">
                        <dt className="text-[13px] pt-0.5" style={{ color: k === "Fixed" ? "#7FD1A8" : "rgba(255,255,255,0.45)" }}>{k}</dt>
                        <dd className="text-white/80 text-[15px] leading-relaxed">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </FadeIn>
            </div>

            {/* Landing page versions */}
            <FadeIn className="mt-16 md:mt-24 mb-8">
              <h3 className="text-white text-[22px] md:text-[26px]" style={{ fontWeight: 500, letterSpacing: "-0.02em" }}>
                Twenty landing pages to say one line
              </h3>
              <p className="mt-3 text-white/60 text-[15px] leading-relaxed max-w-[62ch]">
                The landing page went from a beige page with long copy, to real garment photos and a tappable phone, to a dark,
                centred hero where the phone plays the whole flow on its own.
              </p>
            </FadeIn>
            <div className="-mx-6 px-6 md:mx-0 md:px-0 flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory pb-4 md:pb-0 md:grid md:grid-cols-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {[
                { src: imgLandingV5, h: 917, label: "v5", caption: "Real garment photos and an interactive phone." },
                { src: imgLandingV10, h: 917, label: "v10", caption: "Black hero, centred, cool gray sections." },
                { src: imgLandingNow, h: 917, label: "Live", caption: "The phone plays add, Tidy, details and outfits." },
              ].map((v, i) => (
                <FadeIn key={v.label} delay={i * 0.08} className="snap-center shrink-0 w-[78vw] max-w-[360px] md:w-auto md:max-w-none">
                  <figure>
                    <div className="rounded-2xl overflow-hidden ring-1 ring-white/10">
                      <img src={v.src} alt={`minus1 landing page, ${v.label}`} width={1200} height={v.h} loading="lazy" decoding="async" className="block w-full h-auto" />
                    </div>
                    <figcaption className="mt-4">
                      <span className="block text-white text-[15px] font-medium">{v.label}</span>
                      <span className="block mt-1 text-white/55 text-[14px] leading-relaxed">{v.caption}</span>
                    </figcaption>
                  </figure>
                </FadeIn>
              ))}
            </div>

            <FadeIn className="mt-14 md:mt-20">
              <figure>
                <div className="rounded-3xl overflow-hidden ring-1 ring-white/10">
                  <img
                    src={imgNoise}
                    alt="Four frames of the Minus the noise section: Shopping, Guesswork, Made-up details and Body rules are struck out one by one, leaving 1 good outfit"
                    width={1600}
                    height={789}
                    loading="lazy"
                    decoding="async"
                    className="block w-full h-auto"
                  />
                </div>
                <figcaption className="mt-4 text-white/55 text-[14px] leading-relaxed max-w-[64ch]">
                  “Minus the noise” became a scroll-driven section: each line is struck out as you scroll, over short video clips,
                  until one good outfit is left.
                </figcaption>
              </figure>
            </FadeIn>
          </div>
        </section>

        {/* ── Next ── */}
        <section id="next" className={`${pad} pb-20 md:pb-28`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn>
              <div
                className="relative overflow-hidden rounded-[28px] md:rounded-[36px] p-8 md:p-14 lg:p-16"
                style={{ background: "radial-gradient(120% 120% at 50% 0%, #3a3f47 0%, #1b1c1f 60%, #141414 100%)" }}
              >
                <span className="case-tag block mb-5 text-white/50">What’s next</span>
                <p className="text-white max-w-[20ch]" style={{ fontFamily: M1_FONT, fontWeight: 600, fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.05, letterSpacing: "-0.03em" }}>
                  Your next outfit is already in there.
                </p>
                <p className="mt-6 text-white/65 text-[15px] md:text-[16px] leading-relaxed max-w-[56ch]">
                  minus1 is live with sign-in, private photo storage, AI limits and full account deletion. The next step is
                  inviting the first 10 to 20 testers and learning which outfits people actually wear.
                </p>
                <div className="flex flex-wrap gap-3 mt-9">{siteButton("Try minus1")}</div>
                <Wordmark
                  ghost
                  className="pointer-events-none select-none absolute right-[-0.04em] -bottom-[0.2em] leading-none text-white/[0.05] whitespace-nowrap hidden md:block"
                  style={{ fontSize: "clamp(8rem, 18vw, 15rem)" }}
                />
              </div>
            </FadeIn>
            <p className="mt-8 text-white/45 text-[14px] leading-relaxed max-w-[64ch]">
              App screens are captured from the live demo on minus1.style and from the working app. People in the “Minus the
              noise” frames are from free stock clips.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
