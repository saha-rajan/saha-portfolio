import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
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
  },
];

function FileCard({ p, depth, front }: { p: Project; depth: number; front: boolean }) {
  return (
    <Link
      to={`/works/${p.slug}`}
      className={`pf-file${front ? " pf-front" : ""}`}
      style={{ "--tint": p.bg, "--k": depth, zIndex: 10 - depth } as React.CSSProperties}
      aria-label={front ? `Next project: ${p.title}` : `${p.title} case study`}
    >
      <span className="pf-tab" aria-hidden="true">
        <span className="pf-dot" />
        <span className="pf-tab-title">{p.title}</span>
      </span>
      <span className="pf-body">
        <span className="pf-copy">
          <span className="pf-label">{front ? "Next project" : p.no}</span>
          <span className="pf-title font-display">{p.title}</span>
        </span>
        {front && <ArrowUpRight className="pf-arrow" size={18} aria-hidden="true" />}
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
    <section className={`${pad} pb-12`} aria-labelledby="pf-heading">
      <div className="max-w-[1190px] mx-auto pt-8 border-t border-white/10 flex justify-end">
        <h2 id="pf-heading" className="sr-only">
          Up next: {stack[0].title}. More case studies: {others.map((o) => o.title).join(", ")}
        </h2>
        <div className="pf-stack" data-no-text-cursor="true">
          {stack
            .map((p, i) => ({ p, i }))
            .reverse()
            .map(({ p, i }) => (
              <FileCard key={p.slug} p={p} depth={i} front={i === 0} />
            ))}
        </div>
      </div>
    </section>
  );
}
