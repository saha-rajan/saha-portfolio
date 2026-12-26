import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

// Christmas snow for the landing page. Mild snowfall drifts down with gravity, drag and a little wind,
// and lands on the real UI: anything marked data-snow (the skill pills, the chakku pill, the work
// cards, the header icons) collects a small pile along its top edge that follows its rounded corners,
// slumps to an angle of repose and spills off the edges. Sweeping the pointer sideways along the top
// of a pile rolls the snow up into a snowball that grows as it goes; let go and it rolls on, drops off
// the edge, lands on whatever is below and bursts back into snow. One canvas, pointer-events: none,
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
  rect: DOMRect; // this frame's rect, viewport coords
};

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
};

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
          cols[i] = cap[i] * wobble * (0.85 + Math.random() * 0.15);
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
          spill(p);
          piles.delete(el);
        }
      });
    };
    scan();
    const scanTimer = window.setInterval(scan, 700);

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
        held.vx = Math.max(-500, Math.min(500, mouse.vx * 0.8));
        held.vy = -20;
        held.held = null;
        held = undefined;
      }
      if (!held && under && sideways) {
        const lx = mouse.x - under.rect.left;
        const c = Math.min(under.cols.length - 1, Math.max(0, Math.floor(lx / COL)));
        if (under.cols[c] > 1.2) {
          const b: Ball = { x: mouse.x, y: 0, vx: 0, vy: 0, r: 2.5, vol: 6, spin: 0, held: under, restFor: 0, life: 0 };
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
        held.r = Math.min(14, Math.sqrt(held.vol / Math.PI) * 1.15);
        held.spin += (held.x - px) / Math.max(held.r, 1);
        const lx = held.x - p.rect.left;
        held.y = p.rect.top + cornerDrop(lx, p.rect.width, p.radius) - held.r + scrollY;
      }

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        b.life += dt;
        if (b.held) continue;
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
          if (pyPage - scrollY <= top + 1 && vyView >= top) {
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
            b.vx *= Math.pow(0.35, dt);
            // A rolling ball keeps picking up a little snow.
            const c = Math.floor(lx / COL);
            if (c >= 0 && c < p.cols.length && p.cols[c] > 0.3) {
              const take = p.cols[c] * 0.3;
              p.cols[c] -= take;
              b.vol += take * COL;
              b.r = Math.min(14, Math.sqrt(b.vol / Math.PI) * 1.15);
            }
            break;
          }
        }
        b.restFor = onSurface && Math.abs(b.vx) < 12 ? b.restFor + dt : 0;
        const offBottom = b.y - scrollY - b.r > H + 20;
        if (b.restFor > 2.2 || offBottom || b.life > 20) {
          // Burst back into snow that falls and settles again.
          if (!offBottom) {
            const n = Math.min(40, Math.round(b.vol / 4));
            for (let k = 0; k < n; k++) {
              const ang = Math.random() * Math.PI * 2;
              const sp = 30 + Math.random() * 90;
              flakes.push(newFlake(b.x + Math.cos(ang) * b.r * 0.6, b.y - scrollY + Math.sin(ang) * b.r * 0.6, Math.cos(ang) * sp, Math.sin(ang) * sp - 60));
            }
          }
          balls.splice(i, 1);
        }
      }

      /* -------- draw -------- */
      ctx.clearRect(0, 0, W, H);

      // Piles
      // A faint cool shadow lets the snow read on white cards as well as on dark ones.
      ctx.fillStyle = "rgba(236,242,252,0.72)";
      ctx.shadowColor = "rgba(70,95,140,0.35)";
      ctx.shadowBlur = 2;
      for (const p of live) {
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
      for (const b of balls) {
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
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(scanTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[55]" />;
}
