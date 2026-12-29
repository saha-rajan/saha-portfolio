import { useEffect, useState, useRef, memo } from "react";
import Grid from "../../imports/Grid";
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { ArrowUpRight, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { useCursor } from "../contexts/CursorContext";
import { useChakku } from "../contexts/ChakkuContext";
import { PrototypeViewer, type PrototypeWork } from "./PrototypeViewer";
import { SkillPills } from "./SkillPills";
import { phoneWorks as studioWorks } from "../pages/StudioDetail";

// Each card clip is a 1600x1200 (4:3) re-encode with the work scaled down and centred on its own
// background, so the whole design shows inside the card instead of being cropped. The poster is a
// still from the same clip: it shows straight away and stays if a browser won't autoplay
// (iOS Low Power Mode, data saver) or the video is slow to load, so a card is never an empty box.
import chemoVideo from '../../assets/optimized/card-chemobuddy.mp4';
import chemoPoster from '../../assets/optimized/card-chemobuddy.jpg';
import auraVideo from '../../assets/optimized/card-aura.mp4';
import auraPoster from '../../assets/optimized/card-aura.jpg';
import aisleVideo from '../../assets/optimized/card-aisle.mp4';
import aislePoster from '../../assets/optimized/card-aisle.jpg';
import relayVideo from '../../assets/optimized/card-relay.mp4';
import relayPoster from '../../assets/optimized/card-relay.jpg';
import minus1Video from '../../assets/optimized/card-minus1.mp4';
import minus1Poster from '../../assets/optimized/card-minus1.jpg';
import asuTsmcVideo from '../../assets/optimized/card-asu-tsmc.mp4';
import asuTsmcPoster from '../../assets/optimized/card-asu-tsmc.jpg';
import talentVaultVideo from '../../assets/optimized/card-talentvault.mp4';
import talentVaultPoster from '../../assets/optimized/card-talentvault.jpg';
// A still of the Odu Raja title screen, for its card in the game design grid.
import oduRajaShot from '../../assets/optimized/odu-raja.jpg';

type Project = {
  id: string;
  title: string;
  category: string;
  size: string;
  video?: string;
  webm?: string;
  poster?: string;
  image?: string;
  // Work with no case study page: the card opens its live prototype in place
  prototype?: PrototypeWork;
  // Live work hosted elsewhere: the card opens this page in a new tab
  href?: string;
  subtitle?: string;
};

const projects: Project[] = [
  {
    id: "minus1",
    title: "minus1 - Style what you already own",
    category: "Product Design · Live",
    video: minus1Video,
    poster: minus1Poster,
    size: "col-span-1",
  },
  {
    id: "chemobuddy",
    title: "Chemotherapy education platform",
    category: "UX Case Study",
    video: chemoVideo,
    poster: chemoPoster,
    size: "col-span-1",
  },
  {
    id: "asu-tsmc",
    title: "TSMC Foundations for Equipment Technician Program",
    subtitle: "Website design for Arizona State University",
    category: "Web Design",
    video: asuTsmcVideo,
    poster: asuTsmcPoster,
    size: "col-span-1",
    href: "https://asuengineeringonline.com/tsmc-foundations-equipment-technician-program",
  },
  {
    id: "aura",
    title: "Aura - Feel the room",
    category: "UX Case Study",
    video: auraVideo,
    poster: auraPoster,
    size: "col-span-1",
  },
  {
    id: "relay",
    title: "Relay",
    category: "Brand & Product Design",
    video: relayVideo,
    poster: relayPoster,
    size: "col-span-1",
  },
  {
    id: "talentvault",
    title: "TalentVault",
    category: "Coming Soon",
    video: talentVaultVideo,
    poster: talentVaultPoster,
    size: "col-span-1",
  },
  {
    id: "aisle",
    title: "Aisle",
    category: "Product Design",
    video: aisleVideo,
    poster: aislePoster,
    size: "col-span-1",
  },
];

// What each skill pill shows in the grid, in order: case studies by id, Studio pieces by their
// Studio number, and two cards of their own (the Odu Raja game and Chakku AI).
// UX is the landing selection and keeps the grid exactly as it has always been.
type Pick = { project: string } | { studio: number } | { extra: "odu-raja" | "chakku" };
const P = (project: string): Pick => ({ project });
const S = (studio: number): Pick => ({ studio });
const ODU_RAJA: Pick = { extra: "odu-raja" };
const CHAKKU: Pick = { extra: "chakku" };
const STUDIO_CLIPS = [6, 7, 8, 9]; // Boston, Somewhere Above Earth, Dinner Rush, The Seat Ahead
const WORKS_BY_SKILL: Record<string, Pick[]> = {
  "UX": projects.map((p) => P(p.id)),
  "0→1 products": [P("minus1"), P("talentvault")],
  // mandala, turbofan, 3D character, Duolingo Halloween
  interaction: [S(12), S(22), S(1), S(21), P("relay"), P("aura")],
  // Duolingo Halloween, FFH logo, FFH key art, infographic, trifold, stickers, AI campaign, wayfinding
  graphics: [S(21), S(4), S(3), S(18), S(17), S(16), S(20), S(19)],
  research: [P("chemobuddy"), P("aisle"), P("aura"), P("relay")],
  // TalentVault logo animation, FFH trailer, the video clips, turbofan, VR lobby, vibe-coded environment
  motion: [S(2), S(5), ...STUDIO_CLIPS.map(S), S(22), S(11), S(10)],
  "3D": [S(11), S(10), S(22), S(1)],
  // FFH trailer, FFH logo, Odu Raja
  "game design": [S(5), S(4), ODU_RAJA],
  // Aisle, Chakku, FFH trailer, vibe-coded environment, turbofan
  AI: [P("minus1"), P("aisle"), CHAKKU, S(5), S(10), S(22)],
};

type StudioWork = (typeof studioWorks)[number];
type GridWork =
  | { kind: "project"; project: Project }
  | { kind: "studio"; work: StudioWork }
  | { kind: "extra"; extra: "odu-raja" | "chakku" };

function worksFor(skill: string): GridWork[] {
  const picks = WORKS_BY_SKILL[skill] ?? WORKS_BY_SKILL["UX"];
  return picks.flatMap((pick): GridWork[] => {
    if ("extra" in pick) return [{ kind: "extra", extra: pick.extra }];
    if ("project" in pick) {
      const project = projects.find((p) => p.id === pick.project);
      return project ? [{ kind: "project", project }] : [];
    }
    const work = studioWorks.find((w) => w.id === pick.studio);
    return work ? [{ kind: "studio", work }] : [];
  });
}

const chakkuPhrases = [
  "he can talk",
  "he can navigate",
  "he can explain",
  "he knows my work",
  "he tells questionable jokes",
  "he's still learning",
  "try him"
];

// Cycles through items every `interval` ms. Kept inside the small rotator
// components so the tick re-renders only them, not the whole hero and video grid.
function useRotatingIndex(length: number, interval = 2500) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  useEffect(() => {
    if (shouldReduceMotion) return;
    const id = setInterval(() => setIndex((prev) => (prev + 1) % length), interval);
    return () => clearInterval(id);
  }, [length, interval, shouldReduceMotion]);
  return index;
}

function HeroHeadline() {
  return (
    <>
      i'm <span className="text-[#A7A7A7]">thiruvenkata saha.</span>
    </>
  );
}

function ChakkuPhraseRotator() {
  const currentChakkuPhrase = useRotatingIndex(chakkuPhrases.length);
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={currentChakkuPhrase}
        initial={{ rotateX: -60, opacity: 0, y: 10 }}
        animate={{ rotateX: 0, opacity: 1, y: 0 }}
        exit={{ rotateX: 60, opacity: 0, y: -10 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="absolute left-0 text-[#A7A7A7] whitespace-nowrap"
        style={{ transformOrigin: "center center" }}
      >
        {chakkuPhrases[currentChakkuPhrase]}
      </motion.span>
    </AnimatePresence>
  );
}

const magneticSpring = { stiffness: 150, damping: 15, mass: 0.1 };

// Magnetic "meet chakku AI" pill. Uses motion values instead of React state, and
// measures the pill once on enter instead of on every mousemove.
function MagneticPill({ setHideCursor }: { setHideCursor: (hide: boolean) => void }) {
  const rectRef = useRef<DOMRect | null>(null);
  const textX = useMotionValue(0);
  const textY = useMotionValue(0);
  const springX = useSpring(textX, magneticSpring);
  const springY = useSpring(textY, magneticSpring);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    rectRef.current = e.currentTarget.getBoundingClientRect();
    setHideCursor(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = rectRef.current ?? (rectRef.current = e.currentTarget.getBoundingClientRect());
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    // Enhanced magnetic effect - more responsive movement
    const maxMove = 12;
    textX.set(Math.max(-maxMove, Math.min(maxMove, x * 0.25)));
    textY.set(Math.max(-maxMove, Math.min(maxMove, y * 0.25)));
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    setHideCursor(false);
    textX.set(0);
    textY.set(0);
  };

  return (
    <div
      data-snow
      className="relative flex w-full items-center px-5 md:px-4 lg:px-3.5 lg:max-[1199px]:px-2 py-3 sm:py-3.5 lg:py-3 rounded-xl bg-white/5 backdrop-blur-xl border border-white/20 hover:bg-white/10 hover:border-white/30 shadow-lg hover:shadow-xl transition duration-300 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="flex w-full items-center justify-center gap-3 lg:gap-2 lg:max-[1199px]:gap-1.5 relative z-10"
        style={{ x: springX, y: springY }}
      >
        <span className="shrink-0 leading-none text-white/60 group-hover:text-white/80 transition-colors">✦</span>
        <span className="text-[11px] sm:text-xs lg:text-[11px] lg:tracking-[0.06em] lg:max-[1199px]:tracking-[0.02em] lg:max-[1199px]:text-[10.5px] font-medium tracking-widest uppercase text-white/90 whitespace-nowrap mt-[1px]">
          meet chakku AI
        </span>
      </motion.div>
    </div>
  );
}

// Plays only while on screen and the tab is visible. With preload="none" and no
// autoplay attribute, nothing is downloaded until the card is near the viewport.
function LazyVideo({ src, webm, poster, className }: { src: string; webm?: string; poster?: string; className: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Set as properties too: React does not reliably write the `muted`
    // attribute, and iOS refuses to autoplay without it.
    video.muted = true;
    video.defaultMuted = true;

    let inView = false;
    const sync = () => {
      if (!motionPreference.matches && inView && document.visibilityState === "visible") {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    if (!("IntersectionObserver" in window)) {
      inView = true;
      sync();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    motionPreference.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motionPreference.removeEventListener("change", sync);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      loop
      muted
      playsInline
      preload="none"
      poster={poster}
      className={className}
    >
      {webm && <source src={webm} type="video/webm" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}

const GridBackground = memo(function GridBackground() {
  return (
    <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
      <Grid />
    </div>
  );
});

type ProjectCardProps = {
  project: Project;
  index: number;
  delay: number;
  setCursorMode: ReturnType<typeof useCursor>['setCursorMode'];
  setCursorText: ReturnType<typeof useCursor>['setCursorText'];
};

// Memoized so cursor-context updates (which re-render Hero) skip the video cards.
const ProjectCard = memo(function ProjectCard({ project, delay, setCursorMode, setCursorText }: ProjectCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewerTriggerRef = useRef<HTMLButtonElement>(null);
  const cardContent = (
    <motion.div
      id={project.id}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : delay, duration: shouldReduceMotion ? 0.2 : 0.6, ease: "easeOut" }}
      data-snow
      className={`relative group cursor-pointer overflow-hidden rounded-xl aspect-[4/3] w-full ${
        project.id === 'aura' ? 'bg-gradient-to-b from-[#0A0A0A] to-black' : 'bg-[#111]'
      }`}
    >
      {project.video ? (
        <LazyVideo
          src={project.video}
          webm={project.webm}
          poster={project.poster}
          className="w-full h-full transition-transform duration-700 object-cover group-hover:scale-105"
        />
      ) : (
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full transition-transform duration-700 object-cover group-hover:scale-105"
        />
      )}

      {project.id === 'talentvault' ? (
        <div className={`absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60`}>
          <div className="flex flex-col items-center justify-center max-w-[95%] sm:max-w-[85%] text-center">
            <div className="flex items-center justify-center px-4 pt-[6px] pb-[4px] mb-4 rounded-full border border-white/40 bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.1)]">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white font-semibold leading-none" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                Currently Under Wraps
              </span>
            </div>

            <p className="text-[#E0E0E0] text-[11px] sm:text-xs md:text-sm leading-[1.7] sm:leading-[1.8] mb-4 sm:mb-6">
              I’m building TalentVault from 0<span className="relative bottom-[1.5px] mx-[2px]">→</span>1 as a founding designer. The work is confidential, but I can walk through selected decisions and process privately with permission.
            </p>

            <a
              href="mailto:thiruvenkata.saha@gmail.com?subject=Request for TalentVault Case Study"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 min-h-11 sm:min-h-0 rounded-full bg-black/40 border border-[#1CB4F5]/40 text-[#1CB4F5] hover:bg-[#1CB4F5]/10 hover:border-[#1CB4F5] hover:shadow-[0_0_15px_rgba(28,180,245,0.2)] transition duration-300 group/link"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              <span className="text-[10px] sm:text-xs font-semibold tracking-wide">
                Case study available upon request
              </span>
              <ArrowUpRight size={14} className="transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>
      ) : project.href ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60 [@media(hover:none)]:top-auto [@media(hover:none)]:pt-16 [@media(hover:none)]:pb-5 [@media(hover:none)]:backdrop-blur-none [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-gradient-to-t [@media(hover:none)]:from-black/95 [@media(hover:none)]:via-black/75 [@media(hover:none)]:to-transparent text-center">
          <h3 className="text-xl font-medium mb-1 text-white max-w-md">{project.title}</h3>
          {project.subtitle && <p className="text-[#E0E0E0] text-[11px] sm:text-xs md:text-sm leading-[1.7]">{project.subtitle}</p>}
          <span className="inline-flex items-center gap-1.5 mt-4 text-[#1CB4F5] text-xs font-semibold tracking-wide" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            Visit the live site
            <ArrowUpRight size={14} aria-hidden="true" />
          </span>
        </div>
      ) : project.prototype ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 sm:p-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60 [@media(hover:none)]:top-auto [@media(hover:none)]:pt-16 [@media(hover:none)]:pb-5 [@media(hover:none)]:backdrop-blur-none [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-gradient-to-t [@media(hover:none)]:from-black/95 [@media(hover:none)]:via-black/75 [@media(hover:none)]:to-transparent text-center">
          <h3 className="text-xl font-medium mb-1 text-white">{project.title}</h3>
          <p className="text-[#E0E0E0] text-[11px] sm:text-xs md:text-sm leading-[1.7]">{project.prototype.context}</p>
          <p className="text-[#A7A7A7] text-[11px] sm:text-xs leading-[1.7]">{project.prototype.credit}</p>
        </div>
      ) : (
        <div className={`absolute inset-0 flex flex-col items-center justify-center p-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60 [@media(hover:none)]:top-auto [@media(hover:none)]:pt-16 [@media(hover:none)]:pb-5 [@media(hover:none)]:backdrop-blur-none [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-gradient-to-t [@media(hover:none)]:from-black/95 [@media(hover:none)]:via-black/75 [@media(hover:none)]:to-transparent`}>
          <h3 className="text-xl font-medium mb-1 text-white text-center">{project.title}</h3>
          {project.id === 'chemobuddy' && (
            <motion.div
              className="flex items-center gap-2 mt-2 px-4 py-2 rounded-full bg-gradient-to-r from-yellow-500/20 via-yellow-400/20 to-yellow-500/20 border border-yellow-400/30"
              animate={shouldReduceMotion ? {
                boxShadow: '0 0 10px rgba(250, 204, 21, 0.3)',
              } : {
                boxShadow: [
                  '0 0 10px rgba(250, 204, 21, 0.3)',
                  '0 0 20px rgba(250, 204, 21, 0.5)',
                  '0 0 10px rgba(250, 204, 21, 0.3)'
                ]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <motion.div
                animate={shouldReduceMotion ? { rotate: 0, scale: 1 } : {
                  rotate: [0, 10, -10, 10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Trophy size={16} className="text-yellow-400" />
              </motion.div>
              <p
                className="text-xs font-medium relative overflow-hidden"
                style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.02em' }}
              >
                <span className="relative inline-block bg-gradient-to-r from-yellow-200 via-yellow-100 to-yellow-200 bg-clip-text text-transparent animate-shimmer bg-[length:200%_100%]">
                  Mayo Clinic Observership Awardee
                </span>
              </p>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );

  if (project.href) {
    return (
      <a
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${project.title}, ${project.subtitle ?? ''} (opens in a new tab)`}
        className={`${project.size} block group`}
        onMouseEnter={() => {
          setCursorMode('project');
          setCursorText('Visit\nWebsite');
        }}
        onMouseLeave={() => {
          setCursorMode('default');
          setCursorText('');
        }}
      >
        {cardContent}
      </a>
    );
  }

  if (project.prototype) {
    return (
      <>
        <button
          ref={viewerTriggerRef}
          type="button"
          onClick={() => setViewerOpen(true)}
          aria-label={`Open the ${project.title} prototype`}
          className={`${project.size} block group text-left`}
          onMouseEnter={() => {
            setCursorMode('project');
            setCursorText('Try the\nPrototype');
          }}
          onMouseLeave={() => {
            setCursorMode('default');
            setCursorText('');
          }}
        >
          {cardContent}
        </button>
        <PrototypeViewer
          work={project.prototype}
          open={viewerOpen}
          returnFocusRef={viewerTriggerRef}
          onOpenChange={(open) => {
            setViewerOpen(open);
            if (open) {
              setCursorMode('default');
              setCursorText('');
            }
          }}
        />
      </>
    );
  }

  return project.id === 'talentvault' ? (
    <div className={`${project.size} block`} data-no-text-cursor="true">
      {cardContent}
    </div>
  ) : (
    <Link
      to={`/works/${project.id}`}
      className={`${project.size} block group`}
      onMouseEnter={() => {
        setCursorMode('project');
        setCursorText('View\nProject');
      }}
      onMouseLeave={() => {
        setCursorMode('default');
        setCursorText('');
      }}
    >
      {cardContent}
    </Link>
  );
});

type StudioCardProps = {
  work: StudioWork;
  delay: number;
  setCursorMode: ReturnType<typeof useCursor>['setCursorMode'];
  setCursorText: ReturnType<typeof useCursor>['setCursorText'];
};

// What each Studio piece is, in a word or two, for the tag on its card in the works grid.
const STUDIO_LABEL: Record<number, string> = {
  1: "3D Character",
  2: "Logo Animation",
  3: "Key Art",
  4: "Logo Design",
  5: "Game Trailer",
  6: "Short Film",
  7: "Short Film",
  8: "Short Film",
  9: "Short Film",
  10: "3D Environment",
  11: "VR Environment",
  12: "Hand Tracking",
  16: "Sticker Design",
  17: "Print Trifold",
  18: "Infographic",
  19: "Wayfinding",
  20: "AI Campaign",
  21: "Illustration",
  22: "3D Engine",
};

// A Studio piece in the works grid: its still, whole, on a dark card, taking you to where it sits in the Studio (no popup).
const StudioCard = memo(function StudioCard({ work, delay, setCursorMode, setCursorText }: StudioCardProps) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <Link
      to={`/studio?at=${work.id}`}
      aria-label={`${work.title}, from the Studio`}
      className="col-span-1 block group"
      onMouseEnter={() => {
        setCursorMode('project');
        setCursorText('View\nWork');
      }}
      onMouseLeave={() => {
        setCursorMode('default');
        setCursorText('');
      }}
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: shouldReduceMotion ? 0 : delay, duration: shouldReduceMotion ? 0.2 : 0.6, ease: "easeOut" }}
        data-snow
        className="relative overflow-hidden rounded-xl aspect-[4/3] w-full bg-[#111]"
      >
        <img
          src={work.still.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-contain p-6 sm:p-8 transition-transform duration-700 group-hover:scale-105"
        />
        <span
          className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/50 backdrop-blur-md px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-white/70"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {STUDIO_LABEL[work.id] ?? work.title}
        </span>
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60 [@media(hover:none)]:top-auto [@media(hover:none)]:pt-16 [@media(hover:none)]:pb-5 [@media(hover:none)]:backdrop-blur-none [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-gradient-to-t [@media(hover:none)]:from-black/95 [@media(hover:none)]:via-black/75 [@media(hover:none)]:to-transparent text-center">
          <h3 className="text-xl font-medium mb-1 text-white">{work.title}</h3>
          <p className="text-[#A7A7A7] text-[11px] sm:text-xs leading-[1.7]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{work.meta}</p>
        </div>
      </motion.div>
    </Link>
  );
});

// The grid's two cards that are not case studies or Studio pieces: the Odu Raja game, which opens
// in a new tab, and Chakku AI, which starts a voice chat with Chakku right here.
type ExtraCardProps = {
  extra: "odu-raja" | "chakku";
  delay: number;
  onChakku: () => void;
  setCursorMode: ReturnType<typeof useCursor>['setCursorMode'];
  setCursorText: ReturnType<typeof useCursor>['setCursorText'];
};

const EXTRA_COPY = {
  "odu-raja": { title: "Odu Raja!", meta: "Game Design · Three.js · Blender · Multiplayer", cursor: "Play\nGame", badge: "Web Game" },
  chakku: { title: "Chakku AI", meta: "Gemini Live · Voice Agent · Portfolio Knowledge Base", cursor: "Say\nHi", badge: "Voice AI" },
} as const;

const ExtraCard = memo(function ExtraCard({ extra, delay, onChakku, setCursorMode, setCursorText }: ExtraCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const copy = EXTRA_COPY[extra];
  const hover = {
    onMouseEnter: () => {
      setCursorMode('project');
      setCursorText(copy.cursor);
    },
    onMouseLeave: () => {
      setCursorMode('default');
      setCursorText('');
    },
  };
  const body = (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : delay, duration: shouldReduceMotion ? 0.2 : 0.6, ease: "easeOut" }}
      data-snow
      className="relative overflow-hidden rounded-xl aspect-[4/3] w-full bg-[#111]"
    >
      {extra === "odu-raja" ? (
        <img
          src={oduRajaShot}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <ChakkuArt />
      )}
      <span
        className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/50 backdrop-blur-md px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-white/70"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        {copy.badge}
      </span>
      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-300 backdrop-blur-xl bg-black/60 [@media(hover:none)]:top-auto [@media(hover:none)]:pt-16 [@media(hover:none)]:pb-5 [@media(hover:none)]:backdrop-blur-none [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-gradient-to-t [@media(hover:none)]:from-black/95 [@media(hover:none)]:via-black/75 [@media(hover:none)]:to-transparent text-center">
        <h3 className="text-xl font-medium mb-1 text-white">{copy.title}</h3>
        <p className="text-[#A7A7A7] text-[11px] sm:text-xs leading-[1.7]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{copy.meta}</p>
      </div>
    </motion.div>
  );
  return extra === "odu-raja" ? (
    <a
      href="https://odu-raja.onrender.com/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Odu Raja, play the game (opens in a new tab)"
      className="col-span-1 block group"
      {...hover}
    >
      {body}
    </a>
  ) : (
    <button
      type="button"
      onClick={onChakku}
      aria-label="Chakku AI, start a voice chat"
      className="col-span-1 block group w-full text-left cursor-pointer"
      {...hover}
    >
      {body}
    </button>
  );
});

// Chakku's card: the same sparkle as the "meet chakku AI" pill, glowing and breathing on a dark card.
function ChakkuArt() {
  const reduceMotion = useReducedMotion();
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
      <motion.div
        aria-hidden
        className="absolute h-48 w-48 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(180,156,255,0.45), rgba(124,196,255,0.15) 60%, transparent 75%)" }}
        animate={reduceMotion ? undefined : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        aria-hidden
        className="relative text-6xl leading-none text-white/90"
        animate={reduceMotion ? undefined : { rotate: [0, 90], scale: [1, 1.08, 1] }}
        transition={{ rotate: { duration: 6, repeat: Infinity, ease: "linear" }, scale: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } }}
      >
        ✦
      </motion.span>
      <span
        className="relative text-xs uppercase tracking-[0.2em] text-white/70"
        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
      >
        meet chakku AI
      </span>
    </div>
  );
}

export function Hero() {
  const { setHideCursor, setCursorText, setCursorMode } = useCursor();
  const { startSession, isSessionActive } = useChakku();
  // UX is selected on landing; picking another pill swaps the grid to that skill's work
  const [skill, setSkill] = useState("UX");
  const [hasFiltered, setHasFiltered] = useState(false);
  const works = worksFor(skill);

  return (
    <section className="relative min-h-screen bg-black overflow-hidden pb-8 md:pb-16">
      {/* 6-Column Grid Background - Center Aligned with Large Margins - Double Lines */}
      <GridBackground />

      {/* Content Container - Aligned to Grid */}
      <div className="relative z-10 max-w-[1200px] mx-auto px-8 md:px-16 lg:px-24 py-8">
        {/* Main Text Content - Left Aligned to Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-start text-left mt-16 sm:mt-24 mb-10 md:mb-12"
        >
          <h1
            className="text-[2rem] sm:text-[2.625rem] lg:text-[3.25rem] font-bold leading-[1.15] tracking-tighter mb-4 font-display"
          >
            <HeroHeadline />
          </h1>
          <p
            data-hero-intro
            className="text-[#D9D9D9] text-base sm:text-lg md:text-xl text-left max-w-[60ch] mb-6"
            style={{ fontFamily: "var(--font-text)", lineHeight: '1.55' }}
          >
            Designing across healthcare, semiconductors, education &amp; AI{" "}<br className="hidden md:block" />from 0→1 ideas to experiences used by 50,000+ people.
          </p>
          <SkillPills
            selected={skill}
            onSelect={(next) => {
              if (next === skill) return;
              setSkill(next);
              setHasFiltered(true);
            }}
          />

          {/* Say Hi Button */}
          {!isSessionActive && (
            <motion.button
              onClick={startSession}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              // Laid out on the same columns and 16px gutters as the background grid, so the pill's
              // edges sit on the grid lines: full width on mobile, the first column on tablet and
              // desktop. The phrase starts on the next column line. Desktop columns are narrow
              // (125-155px), so there the label and its spacing tighten up to fit.
              className="group grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-3 items-center w-full self-stretch text-sm text-left cursor-pointer"
              style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.02em' }}
            >
              <MagneticPill setHideCursor={setHideCursor} />
              <div className="relative h-[1.2em] md:col-span-2 lg:col-span-5 overflow-hidden text-left flex items-center opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                <ChakkuPhraseRotator />
              </div>
            </motion.button>
          )}
        </motion.div>

        {/* Works Grid */}
        {/* Keyed by skill so a new pick fades its cards in; the first load keeps the slower hero entrance */}
        <div key={skill} id="works" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {works.map((item, index) => {
            const delay = hasFiltered ? index * 0.05 : 0.6 + index * 0.08;
            return item.kind === "project" ? (
              <ProjectCard
                key={item.project.id}
                project={item.project}
                index={index}
                delay={delay}
                setCursorMode={setCursorMode}
                setCursorText={setCursorText}
              />
            ) : item.kind === "extra" ? (
              <ExtraCard
                key={`extra-${item.extra}`}
                extra={item.extra}
                delay={delay}
                onChakku={() => {
                  if (!isSessionActive) startSession();
                }}
                setCursorMode={setCursorMode}
                setCursorText={setCursorText}
              />
            ) : (
              <StudioCard
                key={`studio-${item.work.id}`}
                work={item.work}
                delay={delay}
                setCursorMode={setCursorMode}
                setCursorText={setCursorText}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}