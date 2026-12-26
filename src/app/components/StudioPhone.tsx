import { useEffect, useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, ArrowDown, ArrowUp } from "lucide-react";

// The Studio on phones: one plain column of works hung on a single thread, still images only.
// The desktop thread (a scroll-driven camera over live 3D, films and folding print pieces) is more
// than a phone browser's memory allows, so here nothing heavy loads until you tap a work open.

const mono = { fontFamily: "'IBM Plex Mono', monospace" };
const pad = (n: number) => String(n).padStart(2, "0");

export interface PhoneWork {
  id: number;
  title: string;
  meta: string;
  blurb: string;
  cta: string;
  category: string;
  still: { src: string; aspect: number }; // width / height
}

interface Props {
  works: PhoneWork[];
  sections: { key: string; label: string; intro: string }[];
  onOpen: (id: number) => void;
  startId?: number; // land scrolled to this work (a work card on the homepage links here)
}

export function StudioPhone({ works, sections, onOpen, startId }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (startId === undefined) return;
    document.getElementById(`work-${startId}`)?.scrollIntoView({ block: "center" });
  }, [startId]);
  // the thread fills in orange as you scroll down the list
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  const chapters = sections
    .map((s) => ({ ...s, works: works.filter((w) => w.category === s.key) }))
    .filter((c) => c.works.length > 0);
  let n = 0;

  const jumpTo = (key: string) => document.getElementById(`chapter-${key}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="px-5 pt-24 pb-24" style={mono}>
      {/* Index */}
      <header className="mb-12">
        <p className="text-white/40 text-[10px] uppercase tracking-[0.25em]">The Studio · Index</p>
        <h1 className="mt-3 text-white font-light leading-[0.95] tracking-tight" style={{ fontSize: "clamp(34px, 10vw, 44px)" }}>
          <span className="text-[#ffaa00] font-normal">{works.length}</span> works,
          <br />
          <span className="italic">one thread.</span>
        </h1>
        <ol className="mt-5 border-t border-white/10">
          {chapters.map((c, i) => (
            <li key={c.key} className="border-b border-white/10">
              <button
                type="button"
                onClick={() => jumpTo(c.key)}
                className="w-full flex items-baseline gap-3 py-2.5 text-[11px] uppercase tracking-[0.14em] text-white/60 active:text-white"
              >
                <span className="text-[#ffaa00]">{pad(i + 1)}</span>
                <span className="whitespace-nowrap">{c.label}</span>
                <span className="flex-1 border-b border-dotted border-white/20 translate-y-[-3px]" />
                <span className="text-white/40">{pad(c.works.length)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-center gap-2 text-[#ffaa00] text-[10px] uppercase tracking-[0.16em]">
          Scroll to follow it <ArrowDown size={14} />
        </p>
      </header>

      {/* The thread */}
      <div ref={listRef} className="relative pl-9">
        <div className="absolute left-[11px] top-0 bottom-0 w-px border-l border-dashed border-white/25" aria-hidden />
        <motion.div className="absolute left-[10px] top-0 bottom-0 w-[3px] rounded-full bg-[#ffaa00] origin-top" style={{ scaleY: fill }} aria-hidden />

        {chapters.map((c, ci) => (
          <section key={c.key} id={`chapter-${c.key}`} className="scroll-mt-24">
            <div className="relative mb-8 pt-2">
              <span className="absolute -left-9 top-2 grid place-items-center w-6 h-6 rounded-full bg-[#ffaa00] text-black text-[9px] font-medium">
                {pad(ci + 1)}
              </span>
              <p className="text-white text-[11px] uppercase tracking-[0.2em] leading-6">{c.label}</p>
              <p className="mt-2 text-white/50 text-[13px] leading-relaxed" style={{ fontFamily: "var(--font-text)" }}>{c.intro}</p>
            </div>

            {c.works.map((w) => {
              const number = ++n;
              const tall = w.still.aspect < 0.8;
              return (
                <article
                  key={w.id}
                  id={`work-${w.id}`}
                  className="relative mb-14"
                  // let the browser skip laying out and painting works far off screen
                  style={{ contentVisibility: "auto", containIntrinsicSize: "auto 560px" }}
                >
                  <span className="absolute -left-9 top-0 grid place-items-center w-6 h-6 rounded-full bg-black border border-[#ffaa00]/70 text-[#ffaa00] text-[9px]">
                    {pad(number)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpen(w.id)}
                    aria-label={`${w.cta}: ${w.title}`}
                    className={`block overflow-hidden rounded-sm bg-[#111] ring-1 ring-white/10 ${tall ? "w-[62%]" : "w-full"}`}
                    style={{ aspectRatio: String(w.still.aspect) }}
                  >
                    <img src={w.still.src} alt={w.title} loading="lazy" decoding="async" draggable={false} className="block w-full h-full object-cover select-none" />
                  </button>
                  <h2 className="mt-4 text-white text-xl leading-tight font-display">{w.title}</h2>
                  <p className="mt-2 text-white/65 text-sm leading-relaxed" style={{ fontFamily: "var(--font-text)" }}>{w.blurb}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {w.meta.split("·").map((tag) => (
                      <span key={tag} className="px-2 py-1 rounded-full border border-white/15 text-white/55 text-[10px] uppercase tracking-[0.12em]">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpen(w.id)}
                    className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-[11px] uppercase tracking-wider active:bg-[#ffaa00]"
                  >
                    {w.cta} <ArrowUpRight size={14} />
                  </button>
                </article>
              );
            })}
          </section>
        ))}

        <div className="relative pt-2">
          <span className="absolute -left-9 top-1 w-6 h-6 rounded-full bg-[#ffaa00]" aria-hidden />
          <p className="text-white/50 text-[11px] uppercase tracking-[0.2em] leading-8">End of the thread</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="mt-3 flex items-center gap-2 text-white/60 text-[10px] uppercase tracking-[0.2em] underline underline-offset-4"
          >
            Back to the top <ArrowUp size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
