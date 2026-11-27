/**
 * Earlier Chapter motion.
 *  - The 30-day grid fills one square at a time (a case study a day), while the big "30"
 *    beside it tallies up (section-motion.ts counts it).
 *  - "Inside the thirty" rows are ruled in and their results tallied by section-motion.ts.
 *  - Point at (or tap) a day to scrub the month: days 1 to N light up and the caption reads
 *    "Day N · N of 30 written". Leaving restores it.
 * Reduced motion: the grid is already full; scrubbing still works (no movement involved).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

function initScrub(grid: HTMLElement) {
  const days = [...grid.querySelectorAll<HTMLElement>('[data-day]')];
  const label = grid.parentElement!.querySelector<HTMLElement>('[data-days-label]')!;
  const box = grid.querySelector<HTMLElement>('.days')!;
  const set = (n: number) => {
    box.classList.toggle('is-scrub', n > 0);
    days.forEach((d, i) => {
      d.classList.toggle('is-on', i < n);
      d.classList.toggle('is-here', i === n - 1);
    });
    label.textContent = n > 0 ? label.dataset.template!.replaceAll('{n}', String(n).padStart(2, '0')) : label.dataset.default!;
  };
  days.forEach((d, i) => {
    d.addEventListener('pointerenter', () => set(i + 1));
    d.addEventListener('click', () => set(i + 1));
  });
  box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(0); });
}

export function initWeb3() {
  const scrub = document.querySelector<HTMLElement>('[data-days]');
  if (scrub) initScrub(scrub);
  if (prefersReducedMotion()) return;

  // 30 days, filled in order
  const grid = document.querySelector<HTMLElement>('[data-days]');
  if (grid) {
    const fills = grid.querySelectorAll<HTMLElement>('.day__fill');
    gsap.set(fills, { scaleY: 0 });
    ScrollTrigger.create({
      trigger: grid,
      start: 'top 80%',
      once: true,
      onEnter: () => gsap.to(fills, { scaleY: 1, duration: 0.45, ease: 'power2.out', stagger: 0.045 }),
    });
  }
}
