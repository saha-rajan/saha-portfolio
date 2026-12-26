import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

// Christmas snow for the landing page. Mild snowfall drifts down with gravity, drag and a little wind,
// and lands on the real UI: anything marked data-snow (the skill pills, the chakku pill, the work
// cards, the header icons) collects a small pile along its top edge that follows its rounded corners,
// slumps to an angle of repose and spills off the edges. Sweeping the pointer sideways along the top
// of a pile rolls the snow up into a snowball that grows as it goes; let go and it rolls on, drops off
// the edge, lands on whatever is below and sits there. Grab a snowball and drop it on another one to
// stack them into a snowman (two or three high): it gets a face, a hat, a scarf and stick arms, and
// bursts back into snow four seconds later. One canvas, pointer-events: none,
// so the page underneath works exactly as before. Reduced motion gets no snow at all.

const COL = 3; // px per pile column
const GRAVITY = 900; // px/s² for snowballs
const MAX_FLAKES = 150;
const SPAWN_PER_PX_S = 0.022; // flakes per second per px of viewport width: mild
const BAND_ABOVE = 22; // px above a pile where a sideways sweep grabs the snow
const BAND_BELOW = 10;

type Flake = { x: number; y: number; vx: number; vy: number; r: number; a: number; phase: number; term: number };

type Pile = {
  el: Element;
  cols: Float32Array; // snow depth per column, px
  cap: Float32Array; // most snow a column holds: less where the rounded corner gets steep
  max: number; // deepest a column may get
  radius: number; // the element's top corner radius
  rect: DOMRect; // this frame's rect, viewport coords (the last real one once the element is gone)
};

// The snow of an element that just left the page, kept a moment in case a new element takes its place
// (picking a skill pill swaps the cards, mostly into the same slots), drawn where it was meanwhile.
type Orphan = { pile: Pile; pageTop: number; at: number };
const ORPHAN_MS = 1500;

type Ball = {
  x: number; // page coords
  y: number;
  vx: number;
  vy: number;
  r: number;
  vol: number;
  spin: number;
  held: Pile | null; // the pile it is being rolled along, or null once let go
  restFor: number; // s spent barely moving on a surface
  life: number;
  on: Ball | null; // the ball it is stacked on, in a snowman
  bornAt: number; // for a snowman's base: when it was built (ms), so it can burst 4s later
};

const SNOWMAN_MS = 4000;

// How far a rounded top edge drops below the element's top at a given x.
function cornerDrop(x: number, w: number, radius: number) {
  if (radius <= 0) return 0;
  const d = Math.min(x, w - x);
  if (d >= radius) return 0;
  const k = radius - d;
  return radius - Math.sqrt(Math.max(radius * radius - k * k, 0));
}

function topRadius(el: Element, h: number) {
  const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  return Math.min(r, h / 2);
}

export function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // The layout viewport, without the scrollbar: innerWidth would squash the drawing sideways.
      W = document.documentElement.clientWidth;
      H = document.documentElement.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const flakes: Flake[] = [];
    const balls: Ball[] = [];
    const piles = new Map<Element, Pile>();

    const newFlake = (x: number, y: number, vx = 0, vy = 0): Flake => {
      const r = 0.6 + Math.random() ** 2.5 * 1.3;
      return { x, y, vx, vy, r, a: 0.2 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2, term: 28 + r * 22 };
    };
    // Start with some snow already in the air so the page doesn't open on an empty sky.
    for (let i = 0; i < 40; i++) flakes.push(newFlake(Math.random() * W, Math.random() * H));

    const orphans: Orphan[] = [];
    // Turn a vanished element's pile into falling snow, so it drops instead of blinking out.
    const spill = (p: Pile) => {
      const r = p.rect;
      for (let i = 0; i < p.cols.length; i++) {
        let n = Math.floor(p.cols[i] / 1.6);
        while (n-- > 0 && flakes.length < MAX_FLAKES + 120) {
          flakes.push(newFlake(r.left + i * COL + Math.random() * COL, r.top - Math.random() * p.cols[i], (Math.random() - 0.5) * 20, 10));
        }
      }
    };

    // Find the surfaces now and then: the grid swaps cards when a pill is picked.
    const scan = () => {
      const seen = new Set<Element>();
      document.querySelectorAll("[data-snow]").forEach((el) => {
        // Wait until it (and the section it sits in) has faded in, so no snow floats on thin air.
        const shown = (el as HTMLElement).checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
        if (!shown) return;
        seen.add(el);
        if (piles.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.width < 8) return;
        // Taking the place of an element that just left? Keep its snow (it may still be sliding in).
        const k = orphans.findIndex(
          (o) => Math.abs(o.pile.rect.left - r.left) < 8 && Math.abs(o.pile.rect.width - r.width) < 8 && Math.abs(o.pageTop - (r.top + window.scrollY)) < 40,
        );
        const adopt = k >= 0 ? orphans.splice(k, 1)[0].pile : null;
        const n = Math.max(2, Math.ceil(r.width / COL));
        const max = Math.min(6, Math.max(2.5, r.height * 0.18));
        // It has been snowing for a while: every surface starts with a soft, uneven layer.
        const radius = topRadius(el, r.height);
        const cols = new Float32Array(n);
        const cap = new Float32Array(n);
        const seed = Math.random() * 10;
        for (let i = 0; i < n; i++) {
          cap[i] = max * Math.max(0, 1 - cornerDrop(i * COL + COL / 2, r.width, radius) / 3.5);
          const wobble = 0.5 + 0.25 * Math.sin(i * 0.21 + seed) + 0.15 * Math.sin(i * 0.67 + seed * 2);
          cols[i] = adopt
            ? Math.min(cap[i], adopt.cols[Math.min(adopt.cols.length - 1, Math.round((i / n) * adopt.cols.length))])
            : cap[i] * wobble * (0.85 + Math.random() * 0.15);
        }
        piles.set(el, {
          el,
          cols,
          cap,
          max,
          radius,
          rect: r,
        });
      });
      piles.forEach((p, el) => {
        if (!seen.has(el) || !el.isConnected) {
          orphans.push({ pile: p, pageTop: p.rect.top + window.scrollY, at: performance.now() });
          piles.delete(el);
        }
      });
      // Nobody took its place (no element at all in that slot, not even one still fading in), or
      // nobody did in time: the snow falls from where the element was instead of floating there.
      const all = Array.from(document.querySelectorAll("[data-snow]"), (el) => el.getBoundingClientRect());
      for (let i = orphans.length - 1; i >= 0; i--) {
        const o = orphans[i];
        const slotTaken = all.some(
          (r) => Math.abs(o.pile.rect.left - r.left) < 8 && Math.abs(o.pile.rect.width - r.width) < 8 && Math.abs(o.pageTop - (r.top + window.scrollY)) < 40,
        );
        if (!slotTaken || performance.now() - o.at > ORPHAN_MS) {
          spill(orphans[i].pile);
          orphans.splice(i, 1);
        }
      }
    };
    scan();
    const scanTimer = window.setInterval(scan, 700);
    // Rescan as soon as the page changes, so swapped cards hand their snow over without a gap.
    let scanQueued = false;
    const observer = new MutationObserver(() => {
      if (scanQueued) return;
      scanQueued = true;
      requestAnimationFrame(() => {
        scanQueued = false;
        scan();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Pointer, in viewport coords, with a smoothed velocity.
    const mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: performance.now() };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      const dt = Math.max((now - mouse.t) / 1000, 1 / 240);
      const vx = (e.clientX - mouse.x) / dt;
      const vy = (e.clientY - mouse.y) / dt;
      if (mouse.x > -1e3) {
        mouse.vx = mouse.vx * 0.6 + vx * 0.4;
        mouse.vy = mouse.vy * 0.6 + vy * 0.4;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.t = now;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1e4;
      mouse.vx = mouse.vy = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    // Dragging a snowball. The canvas lets every click through, so presses are caught on the window
    // and only kept when they land on a free snowball; anything else reaches the page as usual.
    let dragging: Ball | null = null;
    let swallowClick = false;
    const root = document.documentElement;
    const ballAt = (x: number, y: number) => {
      const py = y + window.scrollY;
      let best: Ball | null = null;
      for (const b of balls) {
        if (b.held || b.on || balls.some((o) => o.on === b)) continue; // only loose, unstacked balls
        const d = Math.hypot(b.x - x, b.y - py);
        if (d < b.r + 6 && (!best || d < Math.hypot(best.x - x, best.y - py))) best = b;
      }
      return best;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const b = ballAt(e.clientX, e.clientY);
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = b;
      swallowClick = true;
      b.vx = b.vy = 0;
      root.classList.add("snow-grabbing");
    };
    const onHover = (e: PointerEvent) => {
      if (dragging || e.pointerType !== "mouse") return;
      root.classList.toggle("snow-grab", !!ballAt(e.clientX, e.clientY));
    };
    const onUp = () => {
      const b = dragging;
      if (!b) return;
      dragging = null;
      root.classList.remove("snow-grabbing");
      b.x = mouse.x;
      b.y = mouse.y + window.scrollY;
      // Dropped on another snowball (or the top of a snowman)? Stack it.
      let target: Ball | null = null;
      for (const o of balls) {
        if (o === b || o.held || balls.some((x) => x.on === o)) continue; // must be the top of its stack
        let base: Ball = o;
        let height = 1;
        while (base.on) {
          base = base.on;
          height++;
        }
        if (height >= 3) continue;
        const dx = Math.abs(b.x - o.x);
        if (dx < o.r + b.r * 0.6 && b.y < o.y + o.r * 0.3 && b.y > o.y - o.r - b.r - 40) {
          target = o;
          break;
        }
      }
      if (target) {
        b.on = target;
        b.vx = b.vy = 0;
        let base: Ball = target;
        while (base.on) base = base.on;
        base.bornAt = performance.now();
      } else {
        b.vx = Math.max(-600, Math.min(600, mouse.vx));
        b.vy = Math.max(-600, Math.min(600, mouse.vy));
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("pointermove", onHover, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("click", onClick, { capture: true });

    // The top of a pile's snow (or of the bare element) at viewport x, or null if x is off it.
    const surfaceAt = (p: Pile, x: number) => {
      const r = p.rect;
      const lx = x - r.left;
      if (lx < 0 || lx > r.width) return null;
      const i = Math.min(p.cols.length - 1, Math.floor(lx / COL));
      return r.top + cornerDrop(lx, r.width, p.radius) - p.cols[i];
    };

    let spawnCarry = 0;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const t = now / 1000;
      const scrollY = window.scrollY;

      // Rects for this frame; skip piles that are off screen for collisions and drawing.
      const live: Pile[] = [];
      piles.forEach((p) => {
        if (!p.el.isConnected) return; // gone: keeps its last real rect until the next scan
        p.rect = p.el.getBoundingClientRect();
        if (p.rect.bottom > -40 && p.rect.top < H + 40 && p.rect.width > 0) live.push(p);
      });

      // Mouse air slowly calms down when it stops moving.
      if (now - mouse.t > 60) {
        mouse.vx *= 0.85;
        mouse.vy *= 0.85;
      }

      /* -------- falling flakes -------- */
      spawnCarry += SPAWN_PER_PX_S * W * dt;
      while (spawnCarry >= 1) {
        spawnCarry -= 1;
        if (flakes.length < MAX_FLAKES) flakes.push(newFlake(Math.random() * (W + 80) - 40, -6));
      }
      const wind = Math.sin(t * 0.13) * 10 + Math.sin(t * 0.47 + 1.3) * 5;
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        // Drag pulls each flake towards its terminal fall speed and the wind, plus its own flutter.
        const flutter = Math.sin(t * 1.6 + f.phase) * 12;
        let ax = (wind + flutter - f.vx) * 1.8;
        const ay = (f.term - f.vy) * 2.2;
        // The pointer stirs the air around it.
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 90 * 90) {
          const k = 1 - Math.sqrt(d2) / 90;
          ax += mouse.vx * k * 2.2;
          f.vy += mouse.vy * k * 0.02;
        }
        f.vx += ax * dt;
        f.vy += ay * dt;
        const py = f.y;
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        // Landing: crossed the surface of a pile on the way down.
        let landed = false;
        {
          for (const p of live) {
            const s = surfaceAt(p, f.x);
            if (s === null || f.y < s) continue;
            if (py <= s) {
              const lx = f.x - p.rect.left;
              const c = Math.min(p.cols.length - 1, Math.floor(lx / COL));
              // A flake adds a sliver of depth, a touch more for bigger flakes.
              p.cols[c] += 0.8 + f.r * 0.35;
              landed = true;
              break;
            }
            // Already inside it: the element is solid, so the flake is hidden behind it and gone.
            if (f.y < p.rect.bottom) {
              landed = true;
              break;
            }
          }
        }
        if (landed || f.y > H + 10 || f.x < -60 || f.x > W + 60) flakes.splice(i, 1);
      }

      /* -------- settled snow: slump to an angle of repose, spill off the ends, sublimate a little -------- */
      for (const p of live) {
        const c = p.cols;
        const n = c.length;
        const w = p.rect.width;
        for (let i = 0; i < n; i++) {
          // More than this column can hold (steep corner, or just too deep) slides outwards,
          // and off the very ends it falls as snow.
          if (c[i] > p.cap[i]) {
            const extra = c[i] - p.cap[i];
            c[i] = p.cap[i];
            const outward = i < n / 2 ? i - 1 : i + 1;
            if (outward >= 0 && outward < n) c[outward] += extra;
            else if (extra > 0.4 && flakes.length < MAX_FLAKES + 120) {
              const left = outward < 0;
              flakes.push(newFlake(p.rect.left + (left ? -1 : w + 1), p.rect.top + cornerDrop(left ? 0 : w, w, p.radius), left ? -15 : 15, 5));
            }
          }
          // Neighbours slump to an angle of repose.
          const hi = c[i] - cornerDrop(i * COL + COL / 2, w, p.radius);
          for (const j of [i - 1, i + 1]) {
            if (j < 0 || j >= n) continue;
            const hj = c[j] - cornerDrop(j * COL + COL / 2, w, p.radius);
            const diff = hi - hj;
            if (diff > 1.1 && c[i] > 0) {
              const move = Math.min(c[i], (diff - 1.1) * 0.25);
              c[i] -= move;
              c[j] += move;
            }
          }
          // A slow sublimation keeps it from ever filling up for good.
          if (c[i] > 0) c[i] = Math.max(0, c[i] - 0.004 * dt * 60 * (c[i] / p.max));
        }
      }

      /* -------- snowballs -------- */
      // A sideways sweep along the top of a pile picks up a ball, or keeps rolling the one in hand.
      const sideways = Math.abs(mouse.vx) > 60 && Math.abs(mouse.vx) > Math.abs(mouse.vy) * 1.4;
      let held = balls.find((b) => b.held);
      let under: Pile | null = null;
      for (const p of live) {
        const s = surfaceAt(p, mouse.x);
        if (s !== null && mouse.y > s - BAND_ABOVE && mouse.y < p.rect.top + BAND_BELOW) {
          under = p;
          break;
        }
      }
      if (held && (!under || under !== held.held || (!sideways && now - mouse.t > 250))) {
        // Let go: it keeps the pointer's push.
        held.vx = Math.max(-300, Math.min(300, mouse.vx * 0.35));
        held.vy = -20;
        held.held = null;
        held = undefined;
      }
      if (!held && under && sideways && !dragging) {
        const lx = mouse.x - under.rect.left;
        const c = Math.min(under.cols.length - 1, Math.max(0, Math.floor(lx / COL)));
        if (under.cols[c] > 0.8) {
          const b: Ball = { x: mouse.x, y: 0, vx: 0, vy: 0, r: 2.5, vol: 6, spin: 0, held: under, restFor: 0, life: 0, on: null, bornAt: 0 };
          balls.push(b);
          held = b;
        }
      }
      if (held && held.held) {
        const p = held.held;
        const px = held.x;
        held.x += (mouse.x - held.x) * Math.min(1, dt * 18);
        held.x = Math.max(p.rect.left + 2, Math.min(p.rect.right - 2, held.x));
        // Gather the snow under the ball as it rolls.
        const from = Math.floor((Math.min(px, held.x) - held.r - p.rect.left) / COL);
        const to = Math.ceil((Math.max(px, held.x) + held.r - p.rect.left) / COL);
        for (let i = Math.max(0, from); i <= Math.min(p.cols.length - 1, to); i++) {
          const take = p.cols[i] * 0.4;
          p.cols[i] -= take;
          held.vol += take * COL;
        }
        held.r = Math.min(22, Math.sqrt(held.vol / Math.PI) * 1.15);
        held.spin += (held.x - px) / Math.max(held.r, 1);
        const lx = held.x - p.rect.left;
        held.y = p.rect.top + cornerDrop(lx, p.rect.width, p.radius) - held.r + scrollY;
      }

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.life += dt;
        if (b.held || b.on) continue;
        if (b === dragging) {
          // Sits right under the pointer.
          b.x = mouse.x;
          b.y = mouse.y + scrollY;
          b.life = 0;
          continue;
        }
        b.vy += GRAVITY * dt;
        const pyPage = b.y;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.spin += (b.vx * dt) / Math.max(b.r, 1);
        let onSurface = false;
        const vyView = b.y - scrollY;
        for (const p of live) {
          const s = surfaceAt(p, b.x);
          if (s === null) continue;
          const top = s - b.r;
          // Crossed the surface this frame, or sits a little way into it (it may have just grown).
          const crossed = pyPage - scrollY <= top + 1 && vyView >= top;
          const sunk = vyView >= top && vyView - top < Math.max(b.r, 8);
          if (b.vy >= 0 && (crossed || sunk)) {
            b.y = top + scrollY;
            if (b.vy > 140) {
              b.vy = -b.vy * 0.18; // a soft little bounce
            } else {
              b.vy = 0;
              onSurface = true;
            }
            // Rounded corners roll it towards the edge; snow and the surface slow it down.
            const lx = b.x - p.rect.left;
            const slope = cornerDrop(lx + 1, p.rect.width, p.radius) - cornerDrop(lx - 1, p.rect.width, p.radius);
            b.vx += slope * 0.5 * GRAVITY * dt;
            b.vx *= Math.pow(0.12, dt);
            // A rolling ball keeps picking up a little snow.
            const c = Math.floor(lx / COL);
            if (c >= 0 && c < p.cols.length && p.cols[c] > 0.3) {
              const take = p.cols[c] * 0.3;
              p.cols[c] -= take;
              b.vol += take * COL;
              b.r = Math.min(22, Math.sqrt(b.vol / Math.PI) * 1.15);
            }
            break;
          }
        }
        b.restFor = onSurface && Math.abs(b.vx) < 12 ? b.restFor + dt : 0;
      }

      // A rolling snowball that runs into a loose one swallows it: their snow adds up into one ball.
      const inStack = (b: Ball) => !!b.on || balls.some((o) => o.on === b);
      const moving = (b: Ball) => !!b.held || Math.abs(b.vx) > 15;
      const eaten = new Set<Ball>();
      for (const a of balls) {
        if (eaten.has(a) || a === dragging || !moving(a) || inStack(a)) continue;
        for (const o of balls) {
          if (o === a || eaten.has(o) || o === dragging || o.held || inStack(o)) continue;
          const d = Math.hypot(a.x - o.x, a.y - o.y);
          if (d < a.r + o.r * 0.8) {
            a.vol += o.vol;
            a.r = Math.min(22, Math.sqrt(a.vol / Math.PI) * 1.15);
            eaten.add(o);
          }
        }
      }
      if (eaten.size) for (let i = balls.length - 1; i >= 0; i--) if (eaten.has(balls[i])) balls.splice(i, 1);

      // Stacked balls ride on the one below them, a little sunk in so they read as packed together.
      const stackOf = (base: Ball) => {
        const out = [base];
        for (let top = base, next = balls.find((o) => o.on === top); next; top = next, next = balls.find((o) => o.on === top)) out.push(next);
        return out;
      };
      const burst = (b: Ball) => {
        const n = Math.min(45, Math.round(b.vol / 3.5));
        for (let k = 0; k < n; k++) {
          const ang = Math.random() * Math.PI * 2;
          const sp = 40 + Math.random() * 110;
          flakes.push(newFlake(b.x + Math.cos(ang) * b.r * 0.6, b.y - scrollY + Math.sin(ang) * b.r * 0.6, Math.cos(ang) * sp, Math.sin(ang) * sp - 70));
        }
      };
      const gone = new Set<Ball>();
      for (const base of balls) {
        if (base.on || gone.has(base)) continue;
        const stack = stackOf(base);
        for (let k = 1; k < stack.length; k++) {
          stack[k].x = stack[k - 1].x;
          stack[k].y = stack[k - 1].y - stack[k - 1].r - stack[k].r * 0.75;
        }
        const offBottom = base.y - scrollY - base.r > H + 20;
        const snowmanDone = stack.length > 1 && now - base.bornAt > SNOWMAN_MS;
        // A lone ball melts away after a while; a snowman bursts after its four seconds.
        const tooOld = stack.length === 1 && base !== dragging && base.restFor > 30;
        if (offBottom || snowmanDone || tooOld) {
          for (const b of stack) {
            if (!offBottom) burst(b);
            gone.add(b);
          }
        }
      }
      if (gone.size) for (let i = balls.length - 1; i >= 0; i--) if (gone.has(balls[i])) balls.splice(i, 1);

      /* -------- draw -------- */
      ctx.clearRect(0, 0, W, H);

      // Piles
      // A faint cool shadow lets the snow read on white cards as well as on dark ones.
      ctx.fillStyle = "rgba(236,242,252,0.72)";
      ctx.shadowColor = "rgba(70,95,140,0.35)";
      ctx.shadowBlur = 2;
      // Orphaned snow stays drawn where its element was, following the scroll, until it is handed over.
      const drawn = live.concat(
        orphans.map((o) => {
          const r = o.pile.rect;
          o.pile.rect = new DOMRect(r.left, o.pageTop - scrollY, r.width, r.height);
          return o.pile;
        }),
      );
      for (const p of drawn) {
        const { left, top, width } = p.rect;
        const c = p.cols;
        let any = false;
        for (let i = 0; i < c.length; i++) if (c[i] > 0.25) { any = true; break; }
        if (!any) continue;
        ctx.beginPath();
        ctx.moveTo(left, top + cornerDrop(0, width, p.radius));
        for (let i = 0; i < c.length; i++) {
          const x = Math.min(width, i * COL + COL / 2);
          const d = c[i] > 0.25 ? c[i] : 0;
          ctx.lineTo(left + x, top + cornerDrop(x, width, p.radius) - d);
        }
        ctx.lineTo(left + width, top + cornerDrop(width, width, p.radius));
        for (let x = width; x >= 0; x -= COL) ctx.lineTo(left + x, top + cornerDrop(x, width, p.radius) + 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Flakes
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Snowballs: soft shading and a couple of rolling dimples so the spin reads.
      // Lowest first, so in a snowman the head is drawn over the body.
      for (const b of [...balls].sort((m, n) => n.y - m.y)) {
        const x = b.x;
        const y = b.y - scrollY;
        if (y < -30 || y > H + 30) continue;
        const g = ctx.createRadialGradient(x - b.r * 0.35, y - b.r * 0.4, b.r * 0.1, x, y, b.r);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.7, "#eef3ff");
        g.addColorStop(1, "#b9c6e0");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, b.r, 0, Math.PI * 2);
        ctx.fill();
        if (b.r > 4) {
          ctx.fillStyle = "rgba(150,170,205,0.45)";
          for (let k = 0; k < 2; k++) {
            const a = b.spin + k * Math.PI * 0.9;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * b.r * 0.55, y + Math.sin(a) * b.r * 0.55, Math.max(0.8, b.r * 0.12), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Snowmen: a face, a hat and a scarf on the top ball, stick arms and coal buttons below it.
      for (const base of balls) {
        if (base.on) continue;
        const stack = stackOf(base);
        if (stack.length < 2) continue;
        const head = stack[stack.length - 1];
        const body = stack[stack.length - 2];
        const hx = head.x;
        const hy = head.y - scrollY;
        const r = head.r;
        // A tiny wobble in the last second warns it is about to go.
        const left = SNOWMAN_MS - (now - base.bornAt);
        const shake = left < 1000 ? Math.sin(now / 30) * 0.8 : 0;
        ctx.save();
        ctx.translate(shake, 0);
        // Stick arms from the body
        const by = body.y - scrollY;
        ctx.strokeStyle = "#6b4a2b";
        ctx.lineWidth = Math.max(1, body.r * 0.12);
        ctx.lineCap = "round";
        for (const dir of [-1, 1]) {
          const sx = body.x + dir * body.r * 0.85;
          const sy = by - body.r * 0.2;
          const ex = sx + dir * body.r * 0.9;
          const ey = sy - body.r * 0.55;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.moveTo(sx + (ex - sx) * 0.6, sy + (ey - sy) * 0.6);
          ctx.lineTo(sx + (ex - sx) * 0.6 + dir * body.r * 0.25, sy + (ey - sy) * 0.6 - body.r * 0.35);
          ctx.stroke();
        }
        // Coal buttons down the body
        ctx.fillStyle = "#1d1d22";
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.arc(body.x, by + k * body.r * 0.38, Math.max(0.8, body.r * 0.09), 0, Math.PI * 2);
          ctx.fill();
        }
        // Scarf where the head meets the body
        ctx.fillStyle = "#d8423b";
        const ny = hy + r * 0.78;
        ctx.beginPath();
        ctx.ellipse(hx, ny, r * 0.95, Math.max(1.2, r * 0.2), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(hx + r * 0.25, ny, Math.max(1.5, r * 0.28), r * 0.75);
        // Eyes, smile and a carrot nose
        ctx.fillStyle = "#1d1d22";
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(hx + dir * r * 0.33, hy - r * 0.22, Math.max(0.8, r * 0.1), 0, Math.PI * 2);
          ctx.fill();
        }
        for (let k = -2; k <= 2; k++) {
          const a = Math.PI / 2 + k * 0.32;
          ctx.beginPath();
          ctx.arc(hx + Math.cos(a) * r * 0.48, hy + Math.sin(a) * r * 0.48 - r * 0.05, Math.max(0.5, r * 0.055), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f28b30";
        ctx.beginPath();
        ctx.moveTo(hx, hy - r * 0.1);
        ctx.lineTo(hx + r * 0.75, hy + r * 0.02);
        ctx.lineTo(hx, hy + r * 0.12);
        ctx.closePath();
        ctx.fill();
        // Top hat
        ctx.fillStyle = "#16161a";
        ctx.fillRect(hx - r * 0.85, hy - r * 0.92, r * 1.7, Math.max(1.2, r * 0.16));
        ctx.fillRect(hx - r * 0.55, hy - r * 1.75, r * 1.1, r * 0.85);
        ctx.fillStyle = "#d8423b";
        ctx.fillRect(hx - r * 0.55, hy - r * 1.05, r * 1.1, Math.max(1, r * 0.14));
        ctx.restore();
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(scanTimer);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointermove", onHover);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("click", onClick, { capture: true });
      root.classList.remove("snow-grab", "snow-grabbing");
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return (
    <>
      {/* Grab cursors over a snowball and while carrying one */}
      <style>{`html.snow-grab, html.snow-grab * { cursor: grab !important; } html.snow-grabbing, html.snow-grabbing * { cursor: grabbing !important; user-select: none; }`}</style>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[55]" />
    </>
  );
}
