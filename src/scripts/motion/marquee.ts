/**
 * Logo strip you can handle: it drifts on its own; grab it to drag, fling it and it glides
 * with momentum before easing back to its slow drift. Hovering slows it to a stop.
 * Reduced motion: no script (CSS shows a static row).
 */
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced-motion';

const DRIFT = -40; // px per second (leftwards)

export function initMarquee() {
  if (prefersReducedMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((m) => {
    const tracks = [...m.querySelectorAll<HTMLElement>('.marquee__track')];
    if (!tracks.length) return;
    m.classList.add('is-live');

    let x = 0;
    let vel = DRIFT; // current speed, px/s
    let target = DRIFT; // speed it eases back to
    let dragging = false;
    let lastX = 0;
    let lastT = 0;
    let width = tracks[0].offsetWidth;
    new ResizeObserver(() => { width = tracks[0].offsetWidth; }).observe(tracks[0]);

    const setX = gsap.utils.pipe(
      (v: number) => gsap.utils.wrap(-width, 0, v),
      (v: number) => tracks.forEach((t) => (t.style.transform = `translate3d(${v.toFixed(2)}px,0,0)`)),
    );

    let visible = false;
    const tick = (_t: number, dt: number) => {
      if (!dragging) {
        vel += (target - vel) * Math.min(1, dt / 600); // momentum fades back to the drift
        x += (vel * dt) / 1000;
      }
      setX(x);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting === visible) return; // add the frame loop once, remove it once
      visible = e.isIntersecting;
      visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick);
    }).observe(m);

    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') target = 0; });
    m.addEventListener('pointerleave', () => { if (!dragging) target = DRIFT; });
    m.addEventListener('pointerdown', (e) => {
      dragging = true;
      m.classList.add('is-dragging');
      m.setPointerCapture(e.pointerId);
      lastX = e.clientX;
      lastT = performance.now();
      vel = 0;
    });
    m.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      x += dx;
      vel = gsap.utils.clamp(-3000, 3000, (dx / Math.max(1, now - lastT)) * 1000);
      lastX = e.clientX;
      lastT = now;
    });
    const release = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      m.classList.remove('is-dragging');
      // keep the fling's direction for the drift afterwards, at the usual speed
      target = e.pointerType === 'mouse' && m.matches(':hover') ? 0 : vel > 0 ? -DRIFT : DRIFT;
    };
    m.addEventListener('pointerup', release);
    m.addEventListener('pointercancel', release);
  });
}
