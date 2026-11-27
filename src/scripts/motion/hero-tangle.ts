/**
 * Hero "The Tangle".
 *  1. The name rises letter by letter while three strands draw themselves as a knot
 *     ("Fig. 1 · A complicated product") that keeps gently turning over, waiting.
 *  2. Scrolling combs the knot straight (scrubbed, so scrolling back ties it up again): each
 *     strand pulls out, verb end first, and lands as the leader line of its proof row. Verb,
 *     number (counted up the first time) and caption arrive with it.
 *  3. Landed lines are strings: move the pointer across one and it vibrates (a simple 1D
 *     wave); focusing a row gives it a small twang.
 *  Reduced motion: nothing runs here (CSS shows the finished rows with plain hairlines).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SVGNS = 'http://www.w3.org/2000/svg';
const N = 72; // points per strand
const SPREAD = 0.5; // how far the verb end leads the number end while combing out
const K = 0.32; // string stiffness
const DAMP = 0.978; // string damping per step

// Each strand's knot is a different Lissajous figure, so the three loop through each other.
const KNOTS = [
  { a: 3, b: 2, c: 5, ph: 0.3, ps: 0 },
  { a: 2, b: 3, c: 7, ph: 1.4, ps: 0.6 },
  { a: 5, b: 4, c: 3, ph: 2.2, ps: 1.1 },
];

type Strand = {
  lead: HTMLElement;
  row: HTMLElement;
  path: SVGPathElement;
  dots: SVGCircleElement[];
  x0: number;
  x1: number;
  y: number;
  disp: Float32Array;
  vel: Float32Array;
  landed: boolean;
};

const easeComb = gsap.parseEase('power3.inOut');
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Smooth curve through points (Catmull-Rom as cubic Béziers). */
function curve(xs: Float32Array, ys: Float32Array) {
  let d = `M${xs[0].toFixed(1)},${ys[0].toFixed(1)}`;
  for (let i = 0; i < xs.length - 1; i++) {
    const i0 = Math.max(0, i - 1);
    const i3 = Math.min(xs.length - 1, i + 2);
    const c1x = xs[i] + (xs[i + 1] - xs[i0]) / 6;
    const c1y = ys[i] + (ys[i + 1] - ys[i0]) / 6;
    const c2x = xs[i + 1] - (xs[i3] - xs[i]) / 6;
    const c2y = ys[i + 1] - (ys[i3] - ys[i]) / 6;
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${xs[i + 1].toFixed(1)},${ys[i + 1].toFixed(1)}`;
  }
  return d;
}

export function initHeroTangle() {
  const root = document.querySelector<HTMLElement>('[data-hero-tangle]');
  if (!root || prefersReducedMotion()) return;

  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const svg = root.querySelector<SVGSVGElement>('[data-strands]')!;
  const knotBox = root.querySelector<HTMLElement>('[data-knot]')!;
  const rowsBox = root.querySelector<HTMLElement>('.tangle__rows')!;
  const figBefore = root.querySelector<HTMLElement>('[data-fig-before]')!;

  // ---------- Strands ----------
  const strands: Strand[] = [...root.querySelectorAll<HTMLElement>('[data-row]')].map((row) => {
    const path = document.createElementNS(SVGNS, 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'var(--pearl)');
    path.setAttribute('stroke-opacity', '0.62');
    path.setAttribute('stroke-width', '1.25');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('pathLength', '1');
    svg.appendChild(path);
    const dots = [0, 1].map(() => {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('r', '2.5');
      c.setAttribute('fill', 'var(--accent)');
      c.setAttribute('opacity', '0');
      svg.appendChild(c);
      return c;
    });
    return {
      lead: row.querySelector<HTMLElement>('[data-lead]')!,
      row,
      path,
      dots,
      x0: 0,
      x1: 0,
      y: 0,
      disp: new Float32Array(N),
      vel: new Float32Array(N),
      landed: false,
    };
  });

  const state = { p: 0, draw: 0, time: 0, figIn: 0 };
  let cx = 0, cy = 0, R = 100;

  const measure = () => {
    const sr = stage.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${sr.width.toFixed(0)} ${sr.height.toFixed(0)}`);
    strands.forEach((s) => {
      const r = s.lead.getBoundingClientRect();
      s.x0 = r.left - sr.left;
      s.x1 = r.right - sr.left;
      s.y = r.top - sr.top + r.height / 2;
    });
    const kr = knotBox.getBoundingClientRect();
    if (kr.width > 0) {
      // Wide screens: the knot sits in the empty space right of the name
      cx = kr.left - sr.left + kr.width / 2;
      cy = kr.top - sr.top + kr.height * 0.45;
      R = Math.min(kr.width * 0.4, kr.height * 0.42, 260);
    } else {
      // Phones: the knot sits over the rows it will become
      const rr = rowsBox.getBoundingClientRect();
      cx = rr.left - sr.left + rr.width / 2;
      cy = rr.top - sr.top + Math.min(rr.height / 2, 150);
      R = Math.min(rr.width * 0.34, rr.height * 0.75, 140);
    }
  };

  const xs = new Float32Array(N);
  const ys = new Float32Array(N);
  const render = () => {
    const tt = state.time * 0.35;
    strands.forEach((s, si) => {
      const k = KNOTS[si % KNOTS.length];
      const ps = clamp01((state.p - si * 0.1) / 0.8); // strands comb out one after another
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const e = easeComb(clamp01(ps * (1 + SPREAD) - SPREAD * u));
        let x: number, y: number;
        if (e >= 1) {
          x = s.x0 + (s.x1 - s.x0) * u;
          y = s.y;
        } else {
          const th = u * Math.PI * 2 + 0.15;
          const kx = cx + R * (0.9 * Math.sin(k.a * th + k.ph + tt) + 0.15 * Math.sin(k.c * th + tt * 1.3));
          const ky = cy + R * (0.75 * Math.sin(k.b * th + k.ps + tt * 0.8) + 0.12 * Math.cos(k.c * th));
          const lx = s.x0 + (s.x1 - s.x0) * u;
          const sag = Math.sin(Math.PI * e) * R * 0.22 * Math.sin(u * Math.PI * 2 + si * 1.7);
          x = kx + (lx - kx) * e;
          y = ky + (s.y - ky) * e + sag;
        }
        xs[i] = x;
        ys[i] = y + (s.landed ? s.disp[i] : 0);
      }
      s.path.setAttribute('d', curve(xs, ys));
      const tied = s.landed ? 1 : clamp01((ps - 0.9) / 0.1);
      s.dots[0].setAttribute('cx', xs[0].toFixed(1));
      s.dots[0].setAttribute('cy', ys[0].toFixed(1));
      s.dots[1].setAttribute('cx', xs[N - 1].toFixed(1));
      s.dots[1].setAttribute('cy', ys[N - 1].toFixed(1));
      s.dots.forEach((d) => d.setAttribute('opacity', tied.toFixed(2)));
      if (state.draw < 1) s.path.setAttribute('stroke-dashoffset', (1 - state.draw).toFixed(3));
    });
  };

  // ---------- The string physics ----------
  const pluck = (s: Strand, at: number, amp: number) => {
    if (!s.landed) return;
    for (let j = Math.max(1, at - 7); j <= Math.min(N - 2, at + 7); j++) {
      s.disp[j] += amp * Math.exp(-((j - at) ** 2) / 10);
    }
    wake();
  };
  const step = () => {
    let energy = 0;
    strands.forEach((s) => {
      if (!s.landed) return;
      const d = s.disp, v = s.vel;
      for (let i = 1; i < N - 1; i++) v[i] = (v[i] + K * (d[i - 1] + d[i + 1] - 2 * d[i])) * DAMP;
      for (let i = 1; i < N - 1; i++) {
        d[i] += v[i];
        energy += Math.abs(d[i]) + Math.abs(v[i]);
      }
    });
    return energy;
  };

  // ---------- Frame loop: runs only while the hero is on screen and something moves ----------
  let running = false;
  let intro = true; // intro still playing
  let visible = true; // hero on screen
  let sync = () => {}; // keeps rows, captions and hint in step with the untangle (set below)
  const frame = (_t: number, dt: number) => {
    state.time += dt / 1000;
    // ~120 string steps a second, whatever the screen's refresh rate
    const steps = Math.min(6, Math.max(1, Math.round(dt / 8.33)));
    let energy = 0;
    for (let n = 0; n < steps; n++) energy = step();
    sync();
    render();
    const calm = energy < 0.05;
    if (!visible || (!intro && state.p >= 1 && calm)) {
      if (calm) { strands.forEach((s) => { s.disp.fill(0); s.vel.fill(0); }); render(); }
      gsap.ticker.remove(frame);
      running = false;
    }
  };
  function wake() {
    if (running) return;
    running = true;
    gsap.ticker.add(frame);
  }

  // ---------- Pointer across a line plucks it ----------
  let py = NaN;
  stage.addEventListener('pointermove', (e) => {
    const sr = stage.getBoundingClientRect();
    const x = e.clientX - sr.left;
    const y = e.clientY - sr.top;
    if (!Number.isNaN(py)) {
      strands.forEach((s) => {
        if (!s.landed || x < s.x0 || x > s.x1) return;
        if ((py - s.y) * (y - s.y) > 0 || Math.abs(y - py) > 140) return;
        const at = Math.round(((x - s.x0) / (s.x1 - s.x0)) * (N - 1));
        const amp = gsap.utils.clamp(-16, 16, (y - py) * 0.7) || 4;
        pluck(s, at, amp);
      });
    }
    py = y;
  });
  stage.addEventListener('pointerleave', () => { py = NaN; });
  strands.forEach((s) => {
    const twang = () => pluck(s, Math.round(N / 2), 7);
    s.row.addEventListener('focusin', twang);
  });

  // ---------- Intro, then the scroll takes over ----------
  document.fonts.ready.then(() => {
    const name = root.querySelector<HTMLElement>('[data-t-name]')!;
    const line = root.querySelector<HTMLElement>('[data-t-line]')!;
    const nameSplit = SplitText.create(name, { type: 'chars', mask: 'chars', charsClass: 'tc', aria: 'none' });
    const lineSplit = SplitText.create(line, { type: 'lines', mask: 'lines', linesClass: 'tl', aria: 'none' });
    const q = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
    const fades = q('[data-t-fade]');
    const after = q('[data-t-after]');
    const verbs = q('[data-t-verb]');
    const values = q('.tangle__value');
    const caps = q('[data-t-cap]');
    const counts = q('[data-t-count]');

    gsap.set(nameSplit.chars, { yPercent: 110 });
    gsap.set(lineSplit.lines, { yPercent: 105 });
    gsap.set([...fades, ...after], { opacity: 0, y: 14 });
    gsap.set([...verbs, ...values, ...caps, figBefore], { opacity: 0 });
    strands.forEach((s) => s.path.setAttribute('stroke-dasharray', '1 1'));
    root.classList.add('t-ready');

    // Hold the stage still for the untangle only if the whole hero fits on screen
    // (phones and short laptop screens scroll through it instead, so nothing is cut off).
    const parts = ['.tangle__bar', '.tangle__intro', '.tangle__proof'].map((sel) => root.querySelector<HTMLElement>(sel)!);
    const fitRunway = () => {
      const need = parts.reduce((h, el) => h + el.offsetHeight, 0) + 150; // gaps + padding
      const fits = need <= innerHeight && innerWidth > 900;
      const changed = fits !== root.classList.contains('t-runway');
      root.classList.toggle('t-runway', fits);
      return changed;
    };
    fitRunway();
    measure();

    // Each row follows its own strand: verb as the strand pulls out, number and caption as it
    // lands (the number counts up the first time). Scrolling back reverses all of it.
    const counted = strands.map(() => false);
    const show = (el: HTMLElement, v: number) => {
      el.style.opacity = v.toFixed(3);
      el.style.transform = `translateX(${((1 - v) * -12).toFixed(1)}px)`;
    };
    sync = () => {
      let straight = 0;
      strands.forEach((s, i) => {
        const ps = clamp01((state.p - i * 0.1) / 0.8);
        const v = clamp01((ps - 0.5) / 0.25);
        const n = clamp01((ps - 0.8) / 0.2);
        show(verbs[i], v);
        show(values[i], n);
        show(caps[i], n);
        if (n > 0 && !counted[i]) {
          counted[i] = true;
          countUp(counts[i], gsap.timeline(), 0, 1.2);
        }
        if (ps >= 1) {
          straight++;
          if (!s.landed) { s.landed = true; pluck(s, Math.round(N * 0.55), 9); }
        } else if (s.landed) {
          s.landed = false;
          s.disp.fill(0);
          s.vel.fill(0);
        }
      });
      root.classList.toggle('t-straight', straight === strands.length);
      figBefore.style.opacity = (state.figIn * (1 - clamp01((state.p - 0.03) / 0.2))).toFixed(3);
    };
    sync();
    render();
    wake();

    gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { intro = false; } })
      .to(nameSplit.chars, { yPercent: 0, duration: 1.1, stagger: 0.045 }, 0)
      .to(state, { draw: 1, duration: 1.3, ease: 'power2.out' }, 0.1)
      .to(fades.slice(0, 2), { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.2)
      .to(lineSplit.lines, { yPercent: 0, duration: 1, stagger: 0.1 }, 0.45)
      .to(state, { figIn: 1, duration: 0.6 }, 0.6)
      .to(fades.slice(2), { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.8)
      .to(after, { opacity: 1, y: 0, duration: 0.8 }, 1.0)
      .call(() => strands.forEach((s) => s.path.removeAttribute('stroke-dasharray')), [], 1.45);

    // The scroll combs the knot out while the stage is held (CSS sticky runway)
    gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: wake,
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        // With the runway: finish in its first ~75%, so the last line lands while the stage is
        // still held. Without: over ~60% of a screen of scrolling, as the rows come into view.
        end: () => root.classList.contains('t-runway')
          ? `top+=${Math.round((root.offsetHeight - innerHeight) * 0.75)} top`
          : `+=${Math.round(innerHeight * 0.6)}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    // Only animate while the hero is on screen
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    }).observe(root);

    // Keep the strands on their rows when the layout changes
    let resizing = 0;
    new ResizeObserver(() => {
      measure();
      render();
      cancelAnimationFrame(resizing);
      resizing = requestAnimationFrame(() => { if (fitRunway()) { ScrollTrigger.refresh(); measure(); render(); } });
    }).observe(root);
  });
}
