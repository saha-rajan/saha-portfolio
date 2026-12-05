import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { useCursor } from "../contexts/CursorContext";
import { CaseStudyNav } from "../components/CaseStudyNav";
import { PrototypeViewer, type PrototypeWork } from "../components/PrototypeViewer";

// Screens captured from the live prototype at 3x (WebP, lazy-loaded)
import scrHomeLg from "../../assets/relay/relay-home.webp";
import scrHomeSm from "../../assets/relay/relay-home-780.webp";
import scrWriteLg from "../../assets/relay/relay-write.webp";
import scrWriteSm from "../../assets/relay/relay-write-780.webp";
import scrJoinLg from "../../assets/relay/relay-join.webp";
import scrJoinSm from "../../assets/relay/relay-join-780.webp";
import scrFriendsLg from "../../assets/relay/relay-friends.webp";
import scrFriendsSm from "../../assets/relay/relay-friends-780.webp";
import scrContinueLg from "../../assets/relay/relay-cont.webp";
import scrContinueSm from "../../assets/relay/relay-cont-780.webp";
import scrClockLg from "../../assets/relay/relay-clock.webp";
import scrClockSm from "../../assets/relay/relay-clock-780.webp";
import scrBooksLg from "../../assets/relay/relay-books.webp";
import scrBooksSm from "../../assets/relay/relay-books-780.webp";
import scrYouLg from "../../assets/relay/relay-you.webp";
import scrYouSm from "../../assets/relay/relay-you-780.webp";
import scrCoverLg from "../../assets/relay/relay-cover.webp";
import scrCoverSm from "../../assets/relay/relay-cover-780.webp";
import scrPageLg from "../../assets/relay/relay-page.webp";
import scrPageSm from "../../assets/relay/relay-page-780.webp";

// Each screen comes in two sizes: 1158px (the prototype at 3x, pixel for pixel) and 780px
type Screen = { lg: string; sm: string };
const scrHome: Screen = { lg: scrHomeLg, sm: scrHomeSm };
const scrWrite: Screen = { lg: scrWriteLg, sm: scrWriteSm };
const scrJoin: Screen = { lg: scrJoinLg, sm: scrJoinSm };
const scrFriends: Screen = { lg: scrFriendsLg, sm: scrFriendsSm };
const scrContinue: Screen = { lg: scrContinueLg, sm: scrContinueSm };
const scrClock: Screen = { lg: scrClockLg, sm: scrClockSm };
const scrBooks: Screen = { lg: scrBooksLg, sm: scrBooksSm };
const scrYou: Screen = { lg: scrYouLg, sm: scrYouSm };
const scrCover: Screen = { lg: scrCoverLg, sm: scrCoverSm };
const scrPage: Screen = { lg: scrPageLg, sm: scrPageSm };

// The pixel cast, as tiny vector files
import spriteWizard from "../../assets/relay/sprite-wizard.svg";
import spriteExplorer from "../../assets/relay/sprite-explorer.svg";
import spriteArtist from "../../assets/relay/sprite-artist.svg";
import spriteKnight from "../../assets/relay/sprite-knight.svg";
import spriteGhost from "../../assets/relay/sprite-ghost.svg";

// Relay's own brand tokens, taken from the prototype
const STAGE = "#F7D046";
const INK = "#1E1B2E";
const RELAY_DISPLAY = "'Bricolage Grotesque', 'Nunito', system-ui, sans-serif";
const RELAY_BODY = "'Nunito', system-ui, sans-serif";
const RELAY_PIXEL = "'Pixelify Sans', ui-monospace, monospace";
const RELAY_READ = "'Literata', Georgia, serif";
const RELAY_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Literata:opsz,wght@7..72,400&family=Nunito:wght@600;800&family=Pixelify+Sans:wght@500&display=swap";

const RELAY_WORK: PrototypeWork = {
  title: "Relay",
  context: "SVDS Design Competition 2026",
  credit: "with Deepika Kakarla Prabhakar",
  prototypeUrl: "https://relay-svds.netlify.app/",
  youtubeId: "9QkFSEtmhQg",
};

const CAST = [
  { src: spriteWizard, w: 12, h: 20 },
  { src: spriteExplorer, w: 12, h: 18 },
  { src: spriteArtist, w: 14, h: 18 },
  { src: spriteKnight, w: 12, h: 17 },
  { src: spriteGhost, w: 12, h: 12 },
];

const PALETTE = [
  { name: "Stage", hex: "#F7D046", ink: INK },
  { name: "Ink", hex: "#1E1B2E", ink: "#FFFFFF" },
  { name: "Pop", hex: "#7C6CF2", ink: "#FFFFFF" },
  { name: "Pink", hex: "#FFD3E8", ink: INK },
  { name: "Lavender", hex: "#E3DCFF", ink: INK },
  { name: "Mint", hex: "#CDF3DE", ink: INK },
  { name: "Peach", hex: "#FFDCCB", ink: INK },
  { name: "Sky", hex: "#CFE8FF", ink: INK },
];

const TYPE = [
  { name: "Bricolage Grotesque", role: "Titles and the wordmark", family: RELAY_DISPLAY, weight: 800, sample: "Neon Noodle Bar" },
  { name: "Nunito", role: "Interface text", family: RELAY_BODY, weight: 700, sample: "Your turn · 30h left" },
  { name: "Pixelify Sans", role: "Counts and small moments", family: RELAY_PIXEL, weight: 500, sample: "1 group · 3 in a row" },
  { name: "Literata", role: "The finished book", family: RELAY_READ, weight: 400, sample: "At 1:12 in the morning Mo pulled the number 9 out of Elm Street." },
];

const NAV_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "brand", label: "Brand" },
  { id: "ways-in", label: "Ways in" },
  { id: "turn", label: "A turn" },
  { id: "finished", label: "Finished" },
  { id: "film", label: "Film" },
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

// Small live details laid over a screen (positions are % of the captured screen)
type Hotspot = "turnDot" | "wordRing" | "passButton";
function Hotspots({ spots }: { spots: Hotspot[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {spots.includes("turnDot") && (
        <span className="absolute w-[2.8%] aspect-square -translate-x-1/2 -translate-y-1/2" style={{ left: "21.1%", top: "55.75%" }}>
          <span className="relay-ping absolute inset-0 rounded-full bg-[#F25C8A]" />
          <span className="relay-ping absolute inset-0 rounded-full bg-[#F25C8A]" style={{ animationDelay: "0.9s" }} />
        </span>
      )}
      {spots.includes("wordRing") && (
        <span
          className="relay-glow absolute w-[14.4%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: "12.45%", top: "93%" }}
        />
      )}
      {spots.includes("passButton") && (
        <span className="absolute overflow-hidden rounded-full" style={{ left: "22.8%", right: "5.4%", top: "90.1%", height: "5.9%" }}>
          <span className="relay-shine absolute inset-y-0 -left-1/3 w-1/3" />
        </span>
      )}
    </div>
  );
}

const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// A phone-shaped frame around a captured prototype screen.
// On a mouse it tilts toward the pointer and catches a little glare; on touch it just sits there.
// Screen and frame corners follow the prototype's own device (52px on a 385px screen), so nothing peeks out
const SCREEN_RADIUS = "13.52% / 6.25%";
const FRAME_RADIUS = "15.1% / 7.17%";

function Phone({
  src,
  alt,
  className = "",
  eager = false,
  spots = [],
  tilt = true,
  sizes = "(min-width: 768px) 360px, 72vw",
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
    `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.32), transparent 55%)`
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
        className="group/phone relative bg-[#121118] p-[2.2%] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_60px_-20px_rgba(0,0,0,0.55)] transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_45px_80px_-24px_rgba(0,0,0,0.7)]"
        style={{ borderRadius: FRAME_RADIUS, ...(live ? { rotateX: rx, rotateY: ry } : {}) }}
      >
        <div className="relative overflow-hidden isolate" style={{ borderRadius: SCREEN_RADIUS }}>
          {/* Phones always get the 780px file to keep memory low; wide screens pick by pixel density */}
          <picture>
            <source media="(max-width: 767px)" srcSet={src.sm} />
            <img
              src={src.lg}
              srcSet={`${src.sm} 780w, ${src.lg} 1158w`}
              sizes={sizes}
              alt={alt}
              width={1158}
              height={2502}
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

function SectionHead({ id, tag, title, body }: { id: string; tag: string; title: string; body?: string }) {
  return (
    <FadeIn className="mb-12 md:mb-16">
      <span id={`${id}-label`} className="case-tag block mb-5" style={{ color: STAGE }}>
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

// The pixel cast idles with a little two-frame hop and jumps when you point at (or tap) one
// `px` is Tailwind classes setting --px, the size of one sprite pixel; whole CSS pixels keep the art crisp
function Cast({ px = "[--px:4px]", className = "", wave = false }: { px?: string; className?: string; wave?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className={`flex items-end gap-[calc(var(--px)*3)] ${px} ${className}`} aria-hidden="true">
      {CAST.map((c, i) => (
        <span
          key={i}
          className="relay-bob block"
          style={{ animationDelay: `${wave ? i * 0.16 : i * 0.37}s`, width: `calc(var(--px) * ${c.w})` }}
        >
          <motion.img
            src={c.src}
            alt=""
            width={c.w * 8}
            height={c.h * 8}
            draggable={false}
            whileHover={reduce ? undefined : { y: -16, rotate: i % 2 ? 6 : -6 }}
            whileTap={reduce ? undefined : { y: -22 }}
            transition={{ type: "spring", stiffness: 500, damping: 12 }}
            className="block w-full h-auto [image-rendering:pixelated] drop-shadow-[0_6px_0_rgba(30,27,46,0.12)] cursor-pointer select-none"
          />
        </span>
      ))}
    </div>
  );
}

// "Relay" with each letter dropping in, then wobbling under the pointer
function Wordmark() {
  const reduce = useReducedMotion();
  return (
    <p
      aria-label="Relay"
      className="leading-[0.9] tracking-[-0.04em] flex"
      style={{ fontFamily: RELAY_DISPLAY, fontWeight: 800, fontSize: "clamp(4rem, 9vw, 7.5rem)" }}
    >
      {"Relay".split("").map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="inline-block"
          initial={reduce ? false : { y: -60, opacity: 0, rotate: -12 }}
          whileInView={{ y: 0, opacity: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 420, damping: 14, delay: 0.25 + i * 0.07 }}
          whileHover={reduce ? undefined : { y: -10, rotate: i % 2 ? 8 : -8, transition: { type: "spring", stiffness: 600, damping: 10 } }}
        >
          {ch}
        </motion.span>
      ))}
    </p>
  );
}

function Swatch({ name, hex, ink, index }: { name: string; hex: string; ink: string; index: number }) {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard can be blocked; the hex is printed on the swatch anyway */
    }
  };
  return (
    <motion.button
      type="button"
      onClick={copy}
      aria-label={`${name} ${hex}, copy colour`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 12 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.05 * index }}
      whileHover={reduce ? undefined : { y: -4, scale: 1.05 }}
      whileTap={reduce ? undefined : { scale: 0.94 }}
      className="relative rounded-2xl p-2.5 flex flex-col justify-end items-start text-left min-h-[88px] ring-1 ring-black/5 overflow-hidden"
      style={{ backgroundColor: hex, color: ink }}
    >
      <span className="text-[12px] leading-tight" style={{ fontFamily: RELAY_BODY, fontWeight: 800 }}>
        {copied ? "Copied" : name}
      </span>
      <span className="text-[11px] opacity-75 font-mono tabular-nums">{hex}</span>
      <span aria-live="polite" className="sr-only">{copied ? `${hex} copied` : ""}</span>
    </motion.button>
  );
}

const stageDots = {
  backgroundColor: STAGE,
  backgroundImage: "radial-gradient(rgba(30,27,46,0.13) 1px, transparent 1.4px)",
  backgroundSize: "18px 18px",
};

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
        <div className="relay-float" style={{ animationDelay: floatDelay }}>
          <Phone src={src} alt={alt} eager={eager} spots={spots} sizes={sizes} />
        </div>
      </motion.div>
    </motion.div>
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
    <div className="relative overflow-hidden rounded-[28px] md:rounded-[36px]" style={stageDots} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="grid md:grid-cols-[0.9fr_1.1fr] items-center gap-10 md:gap-4 px-7 pt-10 md:px-14 md:py-0">
        <div className="md:py-16" style={{ color: INK }}>
          <Cast px="[--px:4px] md:[--px:5px]" className="mb-6 md:mb-8" />
          <Wordmark />
          <p className="mt-4 max-w-[19rem] text-[17px] md:text-[19px] leading-snug" style={{ fontFamily: RELAY_BODY, fontWeight: 700 }}>
            One short story with your friends. One turn each, always finished.
          </p>
        </div>

        {/* Three phones on wide screens, one on phones */}
        <div className="relative h-[420px] sm:h-[520px] md:h-[600px] lg:h-[640px]">
          <StagePhone
            src={scrWrite}
            sizes="260px"
            alt="Relay writing screen, part 2 of 3, with 30 hours left on the turn"
            className="hidden md:block absolute w-[38%] left-[2%] top-[18%]"
            rotate={-7}
            fromX="45%"
            delay={0.35}
            floatDelay="-2s"
            depth={-14}
            mx={mx}
            my={my}
            spots={["wordRing", "passButton"]}
          />
          <StagePhone
            src={scrPage}
            sizes="260px"
            alt="A finished Relay story open on page 2 of 6"
            className="hidden md:block absolute w-[38%] right-[0%] top-[20%]"
            rotate={7}
            fromX="-45%"
            delay={0.45}
            floatDelay="-4s"
            depth={18}
            mx={mx}
            my={my}
          />
          <StagePhone
            src={scrHome}
            sizes="(min-width: 768px) 300px, 62vw"
            alt="Relay home screen with the writer's stories and whose turn it is"
            eager
            className="absolute w-[62%] sm:w-[52%] md:w-[44%] left-1/2 -translate-x-1/2 top-0 md:top-[8%] z-10"
            rotate={0}
            fromX="0%"
            delay={0.15}
            floatDelay="0s"
            depth={8}
            mx={mx}
            my={my}
            spots={["turnDot"]}
          />
        </div>
      </div>
    </div>
  );
}

// Keyframes for the idle loops; all of them stop for people who ask for less motion
const RELAY_CSS = `
@media (prefers-reduced-motion: no-preference) {
  .relay-float { animation: relay-float 6s ease-in-out infinite; }
  .relay-bob { animation: relay-bob 1.4s steps(1, end) infinite; }
  .relay-ping { animation: relay-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; }
  .relay-glow { animation: relay-glow 2.4s ease-in-out infinite; }
  .relay-shine { animation: relay-shine 3.6s ease-in-out infinite; }
  .relay-wiggle:hover svg { animation: relay-nudge 0.5s ease-in-out; }
}
@keyframes relay-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
@keyframes relay-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(calc(var(--px, 4px) * -1)); } }
@keyframes relay-ping { 0% { transform: scale(1); opacity: 0.7; } 80%, 100% { transform: scale(3.2); opacity: 0; } }
@keyframes relay-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(63, 185, 132, 0); } 50% { box-shadow: 0 0 0 6px rgba(63, 185, 132, 0.28); } }
@keyframes relay-shine { 0%, 55% { transform: translateX(0) skewX(-20deg); } 100% { transform: translateX(480%) skewX(-20deg); } }
@keyframes relay-nudge { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(2px, -2px); } }
.relay-shine { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent); }
`;

export function RelayCaseStudy() {
  const reduce = useReducedMotion();
  const [viewer, setViewer] = useState<null | "prototype" | "video">(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const { setCursorMode, setCursorText } = useCursor();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Relay's own typefaces load only on this page
  useEffect(() => {
    if (document.querySelector(`link[href="${RELAY_FONTS_HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = RELAY_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  const open = (view: "prototype" | "video") => (e: React.MouseEvent<HTMLButtonElement>) => {
    lastTrigger.current = e.currentTarget;
    setCursorMode("default");
    setCursorText("");
    setViewer(view);
  };

  const heroParent = { hidden: {}, visible: { transition: { staggerChildren: reduce ? 0 : 0.18 } } };
  const heroChild = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] } },
  };

  return (
    <div className="case-polish min-h-screen font-sans bg-black text-white selection:bg-white selection:text-black">
      <style>{RELAY_CSS}</style>
      <CaseStudyNav
        metaText="RELAY"
        sections={NAV_SECTIONS}
        activeColorClass="text-[#F7D046]"
        progressBarColor="bg-[#F7D046]"
        headGlowColor={STAGE}
      />

      <div id="case-study-content">
        {/* ── Hero ── */}
        <section id="overview" className={`${pad} pt-24 md:pt-32 pb-12 md:pb-16`}>
          <div className="max-w-[1190px] mx-auto">
            <div className="flex justify-between items-start gap-8">
              <motion.div className="flex-1 min-w-0 max-w-[780px]" variants={heroParent} initial="hidden" animate="visible">
                <motion.span variants={heroChild} className="case-tag block mb-6 text-white/50">
                  Relay · Brand and product design
                </motion.span>
                <motion.h1
                  variants={heroChild}
                  className="font-display mb-7 text-white"
                  style={{ fontSize: "clamp(2.5rem, 4.5vw, 4.2rem)", lineHeight: 1.05 }}
                >
                  A short-story app where every story gets an ending
                </motion.h1>
                <motion.p variants={heroChild} className="text-[17px] md:text-[19px] leading-relaxed max-w-[600px] text-white/70">
                  Friends write one story together, one turn each, and it always finishes. We designed the brand, the
                  cast and a working prototype for the SVDS Design Competition 2026.
                </motion.p>
                <motion.div variants={heroChild} className="flex flex-wrap items-center gap-3 mt-9">
                  <button
                    type="button"
                    onClick={open("prototype")}
                    className="relay-wiggle inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] transition-transform font-medium text-[15px] transition-transform duration-200 hover:-translate-y-0.5"
                    style={{ backgroundColor: STAGE, color: INK }}
                  >
                    Try the prototype
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={open("video")}
                    className="relay-wiggle inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] transition border border-white/20 text-white/85 text-[15px] hover:border-white/40 hover:text-white"
                  >
                    <Play size={14} className="fill-current" aria-hidden="true" />
                    Watch the film
                  </button>
                </motion.div>
              </motion.div>

              <div className="hidden md:flex gap-3 shrink-0 pt-4">
                <ProjectArrow to="/works/aura" label="Previous project" dir="prev" />
                <ProjectArrow to="/works/aisle" label="Next project" dir="next" />
              </div>
            </div>

            <motion.dl
              variants={heroChild}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-6 mt-14 pt-8 border-t border-white/10"
            >
              {[
                ["Role", "Brand, product and prototype"],
                ["Team", "Saha Rajan and Deepika Kakarla Prabhakar"],
                ["For", "SVDS Design Competition 2026"],
                ["Platform", "Mobile app, clickable prototype"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="case-tag text-white/40 mb-1.5">{k}</dt>
                  <dd className="text-white/85 text-[15px] leading-snug">{v}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </section>

        {/* ── Stage: the brand on its yellow ── */}
        <section aria-label="Relay key visual" className={`${pad} pb-20 md:pb-32`}>
          <FadeIn className="max-w-[1190px] mx-auto">
            <HeroStage />
          </FadeIn>
        </section>

        {/* ── Brand ── */}
        <section id="brand" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="brand"
              tag="Brand"
              title="Playful enough for teens, calm enough to read in"
              body="A loud yellow stage, a pixel cast and soft pastel cards on the outside. A quiet serif page once a story is finished."
            />

            <div className="grid md:grid-cols-5 gap-4 md:gap-5">
              {/* Cast */}
              <FadeIn className="md:col-span-3">
                <figure className="h-full rounded-3xl p-7 md:p-10 flex flex-col justify-between min-h-[300px]" style={stageDots}>
                  <Cast px="[--px:4px] sm:[--px:6px] md:[--px:7px]" className="justify-center md:justify-start" />
                  <figcaption className="mt-8" style={{ color: INK }}>
                    <span className="block text-[15px]" style={{ fontFamily: RELAY_BODY, fontWeight: 800 }}>
                      The cast
                    </span>
                    <span className="block mt-1 text-[14px] leading-relaxed opacity-75 max-w-[34rem]" style={{ fontFamily: RELAY_BODY, fontWeight: 600 }}>
                      Every writer plays a pixel character, so a story reads like a cast list rather than a row of usernames.
                    </span>
                  </figcaption>
                </figure>
              </FadeIn>

              {/* Palette */}
              <FadeIn delay={0.08} className="md:col-span-2">
                <figure className="h-full rounded-3xl bg-[#F7F5FF] p-4 md:p-5 flex flex-col">
                  <div className="grid grid-cols-4 gap-2 flex-1">
                    {PALETTE.map((c, i) => (
                      <Swatch key={c.hex} index={i} {...c} />
                    ))}
                  </div>
                  <figcaption className="mt-4 px-1 text-[14px] leading-relaxed" style={{ color: "#4A4660", fontFamily: RELAY_BODY, fontWeight: 600 }}>
                    Each kind of story gets its own pastel card, so you can tell them apart before reading a word. Tap a colour to copy it.
                  </figcaption>
                </figure>
              </FadeIn>
            </div>

            {/* Type */}
            <FadeIn delay={0.1} className="mt-4 md:mt-5">
              <div className="rounded-3xl bg-[#F7F5FF] divide-y divide-[#E9E6F5]" style={{ color: INK }}>
                {TYPE.map((t) => (
                  <div key={t.name} className="group/type grid md:grid-cols-[220px_1fr] gap-2 md:gap-8 md:items-center px-6 md:px-10 py-6 transition-colors duration-300 hover:bg-white first:rounded-t-3xl last:rounded-b-3xl">
                    <div>
                      <span className="block text-[14px]" style={{ fontFamily: RELAY_BODY, fontWeight: 800 }}>
                        {t.name}
                      </span>
                      <span className="block text-[13px] text-[#726D88]" style={{ fontFamily: RELAY_BODY, fontWeight: 600 }}>
                        {t.role}
                      </span>
                    </div>
                    <p
                      className="leading-tight break-words transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/type:translate-x-2 motion-reduce:transition-none motion-reduce:group-hover/type:translate-x-0"
                      style={{
                        fontFamily: t.family,
                        fontWeight: t.weight,
                        fontSize: t.family === RELAY_READ ? "clamp(1.1rem, 1.8vw, 1.4rem)" : "clamp(1.5rem, 3vw, 2.4rem)",
                        letterSpacing: t.family === RELAY_DISPLAY ? "-0.03em" : undefined,
                      }}
                    >
                      {t.sample}
                    </p>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── Ways in ── */}
        <section id="ways-in" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="ways-in"
              tag="Ways in"
              title="Three ways to start writing"
              body="Start a private story with friends, take a seat in a public one, or carry on a story whose writer had to stop."
            />
            <ShotRow>
              <Shot src={scrFriends} index={0} title="Write with friends" caption="A private story behind a code. Invite friends and keep a streak going." alt="Relay Friends tab with Start a group, a join code field and your groups" />
              <Shot src={scrJoin} index={1} title="Join a story" caption="Pick a character in a public story. Open spots show as question marks." alt="Relay Join tab listing public stories by genre with open character spots" />
              <Shot src={scrContinue} index={2} title="Continue a story" caption="When a writer drops out, someone else takes over their character." alt="Relay Continue tab with stories that need a new writer" />
            </ShotRow>
          </div>
        </section>

        {/* ── A turn ── */}
        <section id="turn" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="turn"
              tag="A turn"
              title="One turn, a clock and a nudge"
              body="Each turn shows what the last writer wrote, who you are playing and how long you have. A sentence or two is enough."
            />
            <ShotRow>
              <Shot src={scrHome} index={0} spots={["turnDot"]} title="Whose turn it is" caption="Home leads with your stories and the time left on each turn." alt="Relay home screen with Neon Noodle Bar, your turn, 30 hours left" />
              <Shot src={scrWrite} index={1} spots={["wordRing", "passButton"]} title="Writing your part" caption="Read the last part, see your character's goal, write, then pass it on." alt="Relay writing screen as Detective Lau with a Done, pass it on button" />
              <Shot src={scrClock} index={2} title="Loose ends" caption="Open questions in the story are tracked so the ending can tie them up." alt="The Clockmaker's Daughter story view with loose ends and the story so far" />
            </ShotRow>
          </div>
        </section>

        {/* ── Finished ── */}
        <section id="finished" className={`${pad} pb-20 md:pb-32`}>
          <div className="max-w-[1190px] mx-auto">
            <SectionHead
              id="finished"
              tag="Finished"
              title="Every story ends up as a little book"
              body="Finished stories turn into books with a cover, page turns and every writer's name on the front."
            />
            <ShotRow cols={4}>
              <Shot src={scrCover} index={0} sizes="(min-width: 768px) 270px, 72vw" title="The cover" caption="Credits every writer by name." alt="Cover of the finished story The Last Bus to Somewhere by Leo, Mira and Jun" />
              <Shot src={scrPage} index={1} sizes="(min-width: 768px) 270px, 72vw" title="Reading" caption="A calm serif page, one part at a time." alt="A page of The Last Bus to Somewhere set in a serif typeface" />
              <Shot src={scrBooks} index={2} sizes="(min-width: 768px) 270px, 72vw" title="Books" caption="A shelf of finished stories, by genre." alt="Relay Books tab with a best twist of the week and finished stories" />
              <Shot src={scrYou} index={3} sizes="(min-width: 768px) 270px, 72vw" title="You" caption="Streaks and badges for finishing on time." alt="Relay profile with an on-time streak, stories, reactions and badges" />
            </ShotRow>
          </div>
        </section>

        {/* ── Film ── */}
        <section id="film" className={`${pad} pb-20 md:pb-28`}>
          <div className="max-w-[1190px] mx-auto">
            <FadeIn>
              <div className="rounded-[28px] md:rounded-[36px] overflow-hidden grid md:grid-cols-2 items-center" style={stageDots}>
                <div className="p-8 md:p-14" style={{ color: INK }}>
                  <span className="block text-[14px] mb-3 opacity-70" style={{ fontFamily: RELAY_BODY, fontWeight: 800 }}>
                    The competition film
                  </span>
                  <p className="leading-[1] tracking-[-0.03em]" style={{ fontFamily: RELAY_DISPLAY, fontWeight: 800, fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>
                    See Relay in motion
                  </p>
                  <div className="flex flex-wrap gap-3 mt-8">
                    <button
                      type="button"
                      onClick={open("video")}
                      className="relay-wiggle inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] transition-transform text-[15px] text-white transition-transform duration-200 hover:-translate-y-0.5"
                      style={{ backgroundColor: INK, fontFamily: RELAY_BODY, fontWeight: 800 }}
                    >
                      <Play size={14} className="fill-current" aria-hidden="true" />
                      Watch the film
                    </button>
                    <button
                      type="button"
                      onClick={open("prototype")}
                      className="relay-wiggle inline-flex items-center gap-2 min-h-11 px-5 rounded-full active:scale-[0.96] transition-transform text-[15px] bg-white transition-transform duration-200 hover:-translate-y-0.5"
                      style={{ color: INK, fontFamily: RELAY_BODY, fontWeight: 800 }}
                    >
                      Try the prototype
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="hidden md:flex justify-center items-end h-full pt-10">
                  <Cast px="[--px:7px] lg:[--px:9px]" wave className="justify-center translate-y-2" />
                </div>
              </div>
            </FadeIn>

            <p className="mt-8 text-white/45 text-[14px] leading-relaxed max-w-[60ch]">
              Designed with Deepika Kakarla Prabhakar for the SVDS Design Competition 2026. In the prototype the other
              writers are simulated and progress is saved in your browser.
            </p>
          </div>
        </section>

        {/* ── Bottom navigation ── */}
        <section className={`${pad} pb-12`}>
          <div className="max-w-[1190px] mx-auto flex justify-end gap-4 pt-6 border-t border-white/10">
            <ProjectArrow to="/works/aura" label="Previous project" dir="prev" />
            <ProjectArrow to="/works/aisle" label="Next project" dir="next" />
          </div>
        </section>
      </div>

      <PrototypeViewer
        work={RELAY_WORK}
        open={viewer !== null}
        initialView={viewer ?? "prototype"}
        returnFocusRef={lastTrigger}
        onOpenChange={(o) => {
          if (!o) setViewer(null);
        }}
      />
    </div>
  );
}
