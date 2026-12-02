import { useEffect, useState, useRef, memo } from "react";
import Grid from "../../imports/Grid";
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { ArrowUpRight, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { useCursor } from "../contexts/CursorContext";
import { useChakku } from "../contexts/ChakkuContext";
import { PrototypeViewer, type PrototypeWork } from "./PrototypeViewer";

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
import asuTsmcVideo from '../../assets/optimized/card-asu-tsmc.mp4';
import asuTsmcPoster from '../../assets/optimized/card-asu-tsmc.jpg';
import talentVaultVideo from '../../assets/optimized/card-talentvault.mp4';
import talentVaultPoster from '../../assets/optimized/card-talentvault.jpg';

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
    category: "Design Competition",
    video: relayVideo,
    poster: relayPoster,
    size: "col-span-1",
    prototype: {
      title: "Relay",
      context: "SVDS Design Competition 2026",
      credit: "with Deepika Kakarla Prabhakar",
      prototypeUrl: "https://relay-svds.netlify.app/",
      youtubeId: "9QkFSEtmhQg",
    },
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
      className="relative inline-flex items-center px-5 sm:px-6 py-3 sm:py-4 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/20 hover:bg-white/10 hover:border-white/30 shadow-lg hover:shadow-xl transition duration-300 shrink-0 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="flex items-center gap-3 relative z-10"
        style={{ x: springX, y: springY }}
      >
        <span className="text-white/60 group-hover:text-white/80 transition-colors">✦</span>
        <span className="text-[11px] sm:text-xs font-medium tracking-widest uppercase text-white/90 whitespace-nowrap mt-[1px]">
          meet chakku AI
        </span>
        <ArrowUpRight size={15} className="text-white/60 group-hover:text-white/90 transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition" />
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
  setCursorMode: ReturnType<typeof useCursor>['setCursorMode'];
  setCursorText: ReturnType<typeof useCursor>['setCursorText'];
};

// Memoized so cursor-context updates (which re-render Hero) skip the video cards.
const ProjectCard = memo(function ProjectCard({ project, index, setCursorMode, setCursorText }: ProjectCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [viewerOpen, setViewerOpen] = useState(false);
  const viewerTriggerRef = useRef<HTMLButtonElement>(null);
  const cardContent = (
    <motion.div
      id={project.id}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: shouldReduceMotion ? 0 : 0.6 + index * 0.08, duration: shouldReduceMotion ? 0.2 : 0.6, ease: "easeOut" }}
      className={`relative group cursor-pointer overflow-hidden rounded-xl aspect-[4/3] w-full ${
        index === 2 ? 'bg-gradient-to-b from-[#0A0A0A] to-black' : 'bg-[#111]'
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
          {index === 0 && (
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

export function Hero() {
  const { setHideCursor, setCursorText, setCursorMode } = useCursor();
  const { startSession, isSessionActive } = useChakku();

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
            className="text-[1.75rem] sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] tracking-tighter mb-4 font-normal"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <HeroHeadline />
          </h1>
          <p
            className="text-[#D9D9D9] text-base sm:text-lg md:text-xl text-left max-w-[60ch] mb-6"
            style={{ fontFamily: "'IBM Plex Mono', monospace", lineHeight: '1.55' }}
          >
            Designing across healthcare, semiconductors, education &amp; AI{" "}<br className="hidden md:block" />from 0→1 ideas to experiences used by 50,000+ people.
          </p>
          <ul className="flex flex-wrap gap-2 mb-12" aria-label="Skills">
            {["0→1 products", "interaction", "graphics", "research", "motion", "3D", "game design", "AI"].map((item) => (
              <li
                key={item}
                className="rounded-full border border-white/10 bg-[#141414]/60 backdrop-blur-md px-3 py-1 text-xs text-[#BDBDBD] whitespace-nowrap"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {item}
              </li>
            ))}
          </ul>

          {/* Say Hi Button */}
          {!isSessionActive && (
            <motion.button
              onClick={startSession}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="group flex flex-col sm:flex-row items-start sm:items-center text-sm w-fit self-start gap-3 sm:gap-4 cursor-pointer"
              style={{ fontFamily: "'IBM Plex Mono', monospace", letterSpacing: '0.02em' }}
            >
              <MagneticPill setHideCursor={setHideCursor} />
              <div className="relative h-[1.2em] w-[280px] overflow-hidden text-left flex items-center opacity-70 group-hover:opacity-100 transition-opacity duration-300">
                <ChakkuPhraseRotator />
              </div>
            </motion.button>
          )}
        </motion.div>

        {/* Works Grid */}
        <div id="works" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              setCursorMode={setCursorMode}
              setCursorText={setCursorText}
            />
          ))}
        </div>
      </div>
    </section>
  );
}