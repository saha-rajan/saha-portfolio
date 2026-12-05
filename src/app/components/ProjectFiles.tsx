import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import chemoShot from "../../assets/chemobuddy/cb-dash-50-750.webp";
import auraShot from "../../assets/aura/aura-myday-480.webp";
import relayShot from "../../assets/relay/relay-home-780.webp";
import aisleShot from "../../assets/aisle-dashboard-thumb.jpg";
import "./project-files.css";

// The end of every case study: the next project as a folder, the rest of the
// portfolio filed behind it. Hovering (or tabbing into) the stack fans the files out.

const PAD = "px-6 md:px-12 lg:px-24 min-[1440px]:px-12 max-w-[1440px] mx-auto";

export type ProjectSlug = "chemobuddy" | "aura" | "relay" | "aisle";

type Project = {
  slug: ProjectSlug;
  no: string;
  title: string;
  line: string;
  kind: string;
  bg: string;
  ink: string;
  accent: string;
  shot: string;
  shape: "phone" | "screen";
};

// Order of the case studies: ChemoBuddy → Aura → Relay → AIsle → back to ChemoBuddy.
const PROJECTS: Project[] = [
  {
    slug: "chemobuddy",
    no: "01",
    title: "ChemoBuddy",
    line: "Chemotherapy, explained gently",
    kind: "Healthcare product design",
    bg: "#AADDE4",
    ink: "#0E2B2D",
    accent: "#7FC3C9",
    shot: chemoShot,
    shape: "phone",
  },
  {
    slug: "aura",
    no: "02",
    title: "Aura",
    line: "Feel the room before you approach",
    kind: "Speculative product design",
    bg: "#F7C8BC",
    ink: "#3A1824",
    accent: "#CFC4FF",
    shot: auraShot,
    shape: "phone",
  },
  {
    slug: "relay",
    no: "03",
    title: "Relay",
    line: "A short-story app where every story ends",
    kind: "Brand and product design",
    bg: "#F7D046",
    ink: "#1E1B2E",
    accent: "#F25C8A",
    shot: relayShot,
    shape: "phone",
  },
  {
    slug: "aisle",
    no: "04",
    title: "AIsle",
    line: "The missing layer for multi-agent AI work",
    kind: "AI knowledge management",
    bg: "#8FBBA8",
    ink: "#0B1F17",
    accent: "#FF6B50",
    shot: aisleShot,
    shape: "screen",
  },
];

function FileCard({ p, depth, front }: { p: Project; depth: number; front: boolean }) {
  return (
    <Link
      to={`/works/${p.slug}`}
      className={`pf-file${front ? " pf-front" : ""}`}
      style={
        {
          "--bg": p.bg,
          "--ink": p.ink,
          "--accent": p.accent,
          "--k": depth,
          zIndex: 10 - depth,
        } as React.CSSProperties
      }
      aria-label={front ? `Next project: ${p.title}, ${p.line}` : `${p.title} case study`}
    >
      <span className="pf-tab" aria-hidden="true">
        <span className="pf-tab-no">{p.no}</span>
        <span className="pf-tab-title">{p.title}</span>
      </span>
      <span className="pf-body">
        <span className="pf-shade" aria-hidden="true" />
        <span className="pf-copy">
          <span className="pf-title font-display">{p.title}</span>
          <span className="pf-line">{p.line}</span>
          <span className="pf-kind">{p.kind}</span>
          {front && (
            <span className="pf-cta">
              Open the file <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          )}
        </span>
        <span className={`pf-shot pf-shot-${p.shape}`} aria-hidden="true">
          <img src={p.shot} alt="" loading="lazy" decoding="async" draggable={false} />
        </span>
      </span>
    </Link>
  );
}

export function ProjectFiles({ current, pad = PAD }: { current: ProjectSlug; pad?: string }) {
  const at = PROJECTS.findIndex((p) => p.slug === current);
  // The next project is in front; the rest follow in reading order behind it.
  const stack = [1, 2, 3].map((n) => PROJECTS[(at + n) % PROJECTS.length]);
  const others = stack.slice(1);

  return (
    <section className={`${pad} pb-16 md:pb-24`} aria-labelledby="pf-heading">
      <div className="max-w-[1190px] mx-auto pt-10 md:pt-14 border-t border-white/10">
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,600px)] gap-y-10 gap-x-12 items-end">
          <div className="md:pb-6">
            <p className="case-tag text-white/45 mb-4" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              Up next
            </p>
            <h2 id="pf-heading" className="font-display text-white text-[34px] md:text-[44px] leading-[1.05]">
              Open the next file
            </h2>
            <p className="mt-4 text-white/50 text-[15px] leading-relaxed max-w-[34ch]">
              {stack[0].title} is on top. <span className="pf-hint">Hover the stack to see </span>
              <span className="pf-hint-touch">Tap a tab for </span>
              {others.map((o) => o.title).join(" and ")}.
            </p>
          </div>

          <div className="pf-stack" data-no-text-cursor="true">
            {stack
              .map((p, i) => ({ p, i }))
              .reverse()
              .map(({ p, i }) => (
                <FileCard key={p.slug} p={p} depth={i} front={i === 0} />
              ))}
          </div>
        </div>

      </div>
    </section>
  );
}
