import { useEffect, useState, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Sparkles } from "lucide-react";

// Garment cut-outs from minus1's own demo wardrobe
import gBlazer from "../../../assets/minus1/g/blazer.webp";
import gBoots from "../../../assets/minus1/g/boots.webp";
import gChambray from "../../../assets/minus1/g/chambray.webp";
import gCoat from "../../../assets/minus1/g/coat.webp";
import gJeans from "../../../assets/minus1/g/jeans.webp";
import gOxfords from "../../../assets/minus1/g/oxfords.webp";
import gShirt from "../../../assets/minus1/g/shirt.webp";
import gSneakers from "../../../assets/minus1/g/sneakers.webp";
import gSweater from "../../../assets/minus1/g/sweater.webp";
import gTee from "../../../assets/minus1/g/tee.webp";
import gTrousers from "../../../assets/minus1/g/trousers.webp";

// Small recreations of minus1's own interface, one per engine layer, each acting out what its layer does.
// They loop gently while shown and hold their final frame for people who ask for less motion.

const F = "'Geist', ui-sans-serif, system-ui, sans-serif";
const INK = "#141414";
const GREEN = "#17704A";
const GREEN_BG = "#E6F4EC";
const AMBER = "#8A5A00";
const AMBER_BG = "#FBF0D9";
const AI = "#3B5BDB";
const AI_BG = "#EEF1FD";

// Steps through 0..steps-1 every `ms`, then starts over. Holds the last step when motion is reduced.
function useStep(steps: number, ms: number) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? steps - 1 : 0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => window.clearInterval(id);
  }, [reduce, steps, ms]);
  return reduce ? steps - 1 : step;
}

function Tile({ src, alt = "", className = "", dim = false }: { src: string; alt?: string; className?: string; dim?: boolean }) {
  return (
    <div
      className={`rounded-xl bg-[#ECEDF0] flex items-center justify-center overflow-hidden p-2 transition-opacity duration-500 ${className}`}
      style={{ opacity: dim ? 0.28 : 1 }}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.12)]" />
    </div>
  );
}

function Pill({ tone, children }: { tone: "ai" | "you" | "blank" | "good" | "warn" | "plain"; children: ReactNode }) {
  const styles = {
    ai: { background: AI_BG, color: AI },
    you: { background: GREEN_BG, color: GREEN },
    good: { background: GREEN_BG, color: GREEN },
    warn: { background: AMBER_BG, color: AMBER },
    blank: { background: "#EEEFF1", color: "#6B7077" },
    plain: { background: "#FFFFFF", color: INK, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1)" },
  }[tone];
  return (
    <span className="inline-flex items-center gap-1 text-[12px] leading-none px-2.5 py-1.5 rounded-full whitespace-nowrap" style={{ ...styles, fontWeight: 500 }}>
      {children}
    </span>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3 bg-white rounded-xl px-3 sm:px-3.5 py-2.5 ring-1 ring-black/5 min-h-[44px]">
      <span className="text-[13px] text-[#5B6067] shrink-0">{label}</span>
      <span className="flex flex-wrap items-center justify-end gap-2 text-[14px] min-w-0" style={{ fontWeight: 500 }}>{children}</span>
    </div>
  );
}

function Stage({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <div className="flex flex-col h-full" style={{ fontFamily: F, color: INK }}>
      <div className="flex-1 rounded-2xl bg-[#F2F3F5] p-4 md:p-5 min-h-[260px] flex items-center">{children}</div>
      <p className="mt-3 text-[12px] text-[#6B7077]">{caption}</p>
    </div>
  );
}

const swap = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.3 } };

// 1. Evidence: the model suggests, you correct, and your answer sticks
function EvidenceVisual() {
  const step = useStep(3, 1700);
  const edited = step >= 1;
  return (
    <Stage caption="A wrong colour from the photo, corrected by you. Your edit is never overwritten.">
      <div className="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-3 sm:gap-4 w-full items-center">
        <Tile src={gCoat} className="h-[112px] w-[96px] sm:w-auto sm:h-[200px]" />
        <div className="space-y-2">
          <Row label="Type">Overcoat <Pill tone="ai"><Sparkles size={11} />AI</Pill></Row>
          <Row label="Colour">
            <AnimatePresence mode="wait" initial={false}>
              {edited ? (
                <motion.span key="you" {...swap} className="flex items-center gap-2">Charcoal <Pill tone="you"><Check size={11} />You</Pill></motion.span>
              ) : (
                <motion.span key="ai" {...swap} className="flex items-center gap-2">Black <Pill tone="ai"><Sparkles size={11} />AI</Pill></motion.span>
              )}
            </AnimatePresence>
          </Row>
          <Row label="Brand"><span className="text-[#9AA0A6]">Unknown</span> <Pill tone="blank">Blank</Pill></Row>
          <Row label="Material"><span className="text-[#5B6067]">Wool or similar</span> <Pill tone="blank">suggested</Pill></Row>
        </div>
      </div>
    </Stage>
  );
}

// 2. Style ontology: every piece is described on the same scales
function Scale({ label, value, of, text, delay }: { label: string; value: number; of: number; text: string; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex justify-between text-[13px]"><span className="text-[#5B6067]">{label}</span><span style={{ fontWeight: 500 }}>{text}</span></div>
      <div className="mt-1.5 flex gap-1">
        {Array.from({ length: of }).map((_, i) => (
          <motion.span
            key={i}
            className="h-[5px] flex-1 rounded-full"
            initial={{ backgroundColor: "#E3E5E8" }}
            animate={{ backgroundColor: i < value ? INK : "#E3E5E8" }}
            transition={{ duration: 0.25, delay: reduce ? 0 : delay + i * 0.07 }}
          />
        ))}
      </div>
    </div>
  );
}

const ONTOLOGY_ITEMS = [
  { src: gBlazer, name: "Navy blazer", f: [7, 4, 3], ft: ["Business", "Structured", "Medium"], tags: ["Classic", "Tailored"] },
  { src: gSweater, name: "Navy knit", f: [4, 2, 3], ft: ["Smart casual", "Soft", "Medium"], tags: ["Minimal", "Cosy"] },
  { src: gTee, name: "White tee", f: [2, 1, 1], ft: ["Casual", "Soft", "Light"], tags: ["Minimal", "Fresh"] },
];

function OntologyVisual() {
  const step = useStep(3, 2600);
  const it = ONTOLOGY_ITEMS[step];
  return (
    <Stage caption="Different garments, one shared vocabulary, so any two pieces can be compared.">
      <div className="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-3 sm:gap-4 w-full items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={it.name} {...swap}><Tile src={it.src} className="h-[112px] w-[96px] sm:w-auto sm:h-[180px]" /></motion.div>
        </AnimatePresence>
        <div className="bg-white rounded-xl ring-1 ring-black/5 p-4 space-y-3.5">
          <p className="text-[14px]" style={{ fontWeight: 600 }}>{it.name}</p>
          <Scale key={`f${step}`} label="Formality" value={it.f[0]} of={10} text={it.ft[0]} delay={0} />
          <Scale key={`s${step}`} label="Structure" value={it.f[1]} of={5} text={it.ft[1]} delay={0.3} />
          <Scale key={`w${step}`} label="Visual weight" value={it.f[2]} of={5} text={it.ft[2]} delay={0.6} />
          <div className="flex gap-1.5 pt-1">{it.tags.map((t) => <Pill key={t} tone="plain">{t}</Pill>)}</div>
        </div>
      </div>
    </Stage>
  );
}

// 3. Pair compatibility: each dimension is judged on its own
const PAIR_ROWS = [
  { d: "Colour", v: "Harmony", tone: "good" as const },
  { d: "Texture", v: "Harmony", tone: "good" as const },
  { d: "Formality", v: "Tension", tone: "warn" as const },
  { d: "Visual weight", v: "Harmony", tone: "good" as const },
];

function PairVisual() {
  const step = useStep(PAIR_ROWS.length + 2, 900);
  return (
    <Stage caption="Two pieces, compared one dimension at a time. How sure it is gets its own label.">
      <div className="grid grid-cols-[64px_minmax(0,1fr)] sm:grid-cols-[84px_minmax(0,1fr)] gap-3 sm:gap-4 w-full items-center">
        <div className="space-y-2">
          <Tile src={gChambray} className="h-[96px]" />
          <Tile src={gTrousers} className="h-[96px]" />
        </div>
        <div className="space-y-2">
          {PAIR_ROWS.map((r, i) => (
            <Row key={r.d} label={r.d}>
              <AnimatePresence initial={false}>
                {step > i && (
                  <motion.span key="v" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <Pill tone={r.tone}>{r.v}</Pill>
                  </motion.span>
                )}
              </AnimatePresence>
            </Row>
          ))}
          <div className="flex justify-end pt-1 min-h-[26px]">
            {step > PAIR_ROWS.length - 1 && <Pill tone="blank">Evidence: high</Pill>}
          </div>
        </div>
      </div>
    </Stage>
  );
}

// 4. Whole-outfit reasoning: the rest of the look can turn a clash into a choice
function OutfitVisual() {
  const step = useStep(3, 2000);
  const withCoat = step >= 1;
  const resolved = step >= 2;
  return (
    <Stage caption="Casual boots with a business shirt clash on their own. A coat that repeats the dark leather and wool makes it look intentional.">
      <div className="grid grid-cols-[minmax(0,1fr)_110px] sm:grid-cols-[minmax(0,1fr)_150px] gap-3 sm:gap-4 w-full items-center">
        <div className="grid grid-cols-2 gap-2">
          <Tile src={gShirt} className="h-[96px]" />
          <motion.div animate={{ opacity: withCoat ? 1 : 0.15, scale: withCoat ? 1 : 0.92 }} transition={{ duration: 0.4 }}>
            <Tile src={gCoat} className="h-[96px]" />
          </motion.div>
          <Tile src={gTrousers} className="h-[96px]" />
          <div className="relative">
            <Tile src={gBoots} className="h-[96px]" />
            <motion.span
              className="absolute inset-0 rounded-xl pointer-events-none"
              animate={{ boxShadow: resolved ? `inset 0 0 0 2px ${GREEN}` : `inset 0 0 0 2px ${AMBER}` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-[12px] text-[#6B7077]">Shirt and boots</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={resolved ? "r" : "t"} {...swap}>
              {resolved ? <Pill tone="good">Intentional contrast</Pill> : <Pill tone="warn">Formality tension</Pill>}
            </motion.div>
          </AnimatePresence>
          <p className="text-[12px] text-[#6B7077] pt-2">Whole look</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={resolved ? "c" : "m"} {...swap} className="text-[18px]" style={{ fontWeight: 600 }}>
              {resolved ? "Coherent" : "Mixed"}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </Stage>
  );
}

// 5. Context: occasion and weather turn into constraints
const CONTEXTS = [
  { occ: "Weekend", temp: 22, lo: 1, hi: 4 },
  { occ: "Brunch", temp: 16, lo: 3, hi: 6 },
  { occ: "Work", temp: 12, lo: 5, hi: 8 },
];

function Select({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] text-[#5B6067] mb-1">{label}</p>
      <div className="flex items-center justify-between bg-white rounded-xl ring-1 ring-black/10 px-3 h-10 text-[14px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={value} {...swap}>{value}</motion.span>
        </AnimatePresence>
        <ChevronDown size={15} className="text-[#5B6067]" />
      </div>
    </div>
  );
}

function ContextVisual() {
  const step = useStep(CONTEXTS.length, 2200);
  const c = CONTEXTS[step];
  const cold = c.temp <= 15;
  return (
    <Stage caption="Each occasion sets a formality range. At 15°C and below, outerwear becomes required.">
      <div className="w-full space-y-4">
        <div className="grid grid-cols-2 gap-2.5">
          <Select label="Occasion" value={c.occ} />
          <Select label="Weather" value={`${c.temp}°C`} />
        </div>
        <div className="bg-white rounded-xl ring-1 ring-black/5 p-3.5">
          <div className="flex justify-between text-[12px] text-[#5B6067] mb-2"><span>Formality range</span><span>1 to 10</span></div>
          <div className="relative h-2 rounded-full bg-[#E3E5E8]">
            <motion.span
              className="absolute top-0 bottom-0 rounded-full"
              style={{ backgroundColor: INK }}
              animate={{ left: `${(c.lo - 1) * 10}%`, width: `${(c.hi - c.lo + 1) * 10}%` }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
            />
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white rounded-xl ring-1 ring-black/5 p-2.5 pr-3.5">
          <motion.div animate={{ opacity: cold ? 1 : 0.3 }} transition={{ duration: 0.4 }}>
            <Tile src={gCoat} className="h-[56px] w-[56px] p-1.5" />
          </motion.div>
          <span className="text-[14px] flex-1" style={{ fontWeight: 500 }}>Outerwear</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={cold ? "req" : "opt"} {...swap}>
              {cold ? <Pill tone="warn">Required</Pill> : <Pill tone="blank">Optional</Pill>}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </Stage>
  );
}

// 6. Composition: keep only the most promising partial outfits at each step
const COLUMNS = [
  { role: "Top", items: [gShirt, gChambray, gTee, gSweater], keep: [0, 1, 3] },
  { role: "Bottom", items: [gTrousers, gJeans], keep: [0, 1] },
  { role: "Shoes", items: [gBoots, gOxfords, gSneakers], keep: [0, 1] },
  { role: "Outer", items: [gCoat, gBlazer], keep: [0] },
];

function CompositionVisual() {
  const step = useStep(COLUMNS.length + 2, 1100);
  return (
    <Stage caption="It builds outfits role by role and keeps only the strongest partial looks, instead of scoring every combination.">
      <div className="w-full">
        <div className="grid grid-cols-4 gap-2">
          {COLUMNS.map((col, ci) => {
            const decided = step > ci;
            return (
              <div key={col.role}>
                <p className="text-[12px] text-[#5B6067] mb-1.5 text-center">{col.role}</p>
                <div className="space-y-1.5">
                  {col.items.map((src, i) => (
                    <Tile key={i} src={src} className="h-[52px] p-1.5" dim={decided && !col.keep.includes(i)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between bg-white rounded-xl ring-1 ring-black/5 px-3.5 py-2.5 text-[13px]">
          <span className="text-[#5B6067]">Paths kept at each step</span>
          <span style={{ fontWeight: 600 }}>{step > COLUMNS.length - 1 ? "Best few, not all" : `Step ${Math.min(step + 1, COLUMNS.length)} of ${COLUMNS.length}`}</span>
        </div>
      </div>
    </Stage>
  );
}

// 7. Ranking: compare rung by rung, the first difference decides
const RUNGS = ["Hard conflicts", "Structure", "Context", "Function", "Overall tier", "Core tensions", "Personal fit", "Style", "Optional tensions", "Rotation", "Evidence"];
const DECIDING_RUNG = 2;

function RankingVisual() {
  const step = useStep(DECIDING_RUNG + 3, 800);
  const decided = step > DECIDING_RUNG;
  return (
    <Stage caption="Two looks compared on a fixed ladder. Tied on hard conflicts and structure, look A wins on context, so the rest is never consulted.">
      <div className="grid grid-cols-[minmax(0,1fr)_96px] sm:grid-cols-[minmax(0,1fr)_120px] gap-3 sm:gap-4 w-full items-start">
        <ol className="space-y-1">
          {RUNGS.map((r, i) => {
            const passed = step > i;
            const here = i === DECIDING_RUNG && decided;
            return (
              <li
                key={r}
                className="flex items-center justify-between rounded-lg px-2.5 py-[3px] text-[12px] transition-colors duration-300"
                style={{
                  backgroundColor: here ? GREEN_BG : passed && i < DECIDING_RUNG ? "#FFFFFF" : "transparent",
                  color: i > DECIDING_RUNG && decided ? "#A5AAB0" : INK,
                }}
              >
                <span>{i + 1}. {r}</span>
                <span style={{ color: here ? GREEN : "#6B7077", fontWeight: 500 }}>
                  {passed && i < DECIDING_RUNG ? "Tie" : here ? "A wins" : ""}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="space-y-2">
          {[
            { k: "A", imgs: [gChambray, gTrousers, gCoat], win: true },
            { k: "B", imgs: [gTee, gJeans, gSneakers], win: false },
          ].map((o) => (
            <motion.div
              key={o.k}
              className="bg-white rounded-xl p-2 ring-1 ring-black/5"
              animate={{ boxShadow: decided && o.win ? `0 0 0 2px ${GREEN}` : "0 0 0 0px transparent", opacity: decided && !o.win ? 0.5 : 1 }}
            >
              <div className="flex justify-between items-center mb-1.5 text-[12px]"><span style={{ fontWeight: 600 }}>Look {o.k}</span>{decided && o.win && <Pill tone="good">1st</Pill>}</div>
              <div className="grid grid-cols-3 gap-1">{o.imgs.map((s, i) => <Tile key={i} src={s} className="h-[40px] p-1" />)}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </Stage>
  );
}

// 8. Shortlist: three looks that really differ, each with a plain tier
const LOOKS = [
  { name: "Tonal workday", tier: "Fits", tone: "good" as const, imgs: [gShirt, gTrousers, gOxfords, gCoat] },
  { name: "Colorful workday", tier: "Fits", tone: "good" as const, imgs: [gChambray, gTrousers, gBoots, gCoat] },
  { name: "Relaxed workday", tier: "Stretches the occasion", tone: "warn" as const, imgs: [gSweater, gJeans, gBoots, gCoat] },
];

function ShortlistVisual() {
  const step = useStep(LOOKS.length + 1, 1800);
  const rejected = step === 0;
  const look = LOOKS[Math.max(0, step - 1)];
  return (
    <Stage caption="Near-duplicates are filtered out, so the three looks differ in substance. Each lands in a plain tier, never a score.">
      <div className="w-full">
        <div className="relative h-[200px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {rejected ? (
              <motion.div key="dupe" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} className="absolute inset-0 bg-white rounded-2xl ring-1 ring-black/5 p-3.5 flex flex-col">
                <div className="flex justify-between items-center">
                  <span className="text-[14px] line-through text-[#9AA0A6]" style={{ fontWeight: 600 }}>Tonal workday 2</span>
                  <Pill tone="blank">Too similar</Pill>
                </div>
                <p className="text-[12px] text-[#6B7077] mt-0.5">Same look, different shoes</p>
                <div className="grid grid-cols-4 gap-1.5 mt-3 opacity-40">{[gShirt, gTrousers, gBoots, gCoat].map((s, i) => <Tile key={i} src={s} className="h-[120px] p-1.5" />)}</div>
              </motion.div>
            ) : (
              <motion.div key={look.name} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} className="absolute inset-0 bg-white rounded-2xl ring-1 ring-black/5 p-3.5 flex flex-col">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[14px]" style={{ fontWeight: 600 }}>{look.name}</span>
                  <Pill tone={look.tone}>{look.tier}</Pill>
                </div>
                <p className="text-[12px] text-[#6B7077] mt-0.5">Business</p>
                <div className="grid grid-cols-4 gap-1.5 mt-3">{look.imgs.map((s, i) => <Tile key={i} src={s} className="h-[120px] p-1.5" />)}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex justify-center gap-1.5 mt-3" aria-hidden="true">
          {LOOKS.map((_, i) => (
            <span key={i} className="h-1.5 rounded-full transition-all duration-300" style={{ width: !rejected && step - 1 === i ? 18 : 6, backgroundColor: !rejected && step - 1 === i ? INK : "#C9CDD2" }} />
          ))}
        </div>
      </div>
    </Stage>
  );
}

export const ENGINE_VISUALS = [
  EvidenceVisual,
  OntologyVisual,
  PairVisual,
  OutfitVisual,
  ContextVisual,
  CompositionVisual,
  RankingVisual,
  ShortlistVisual,
];
