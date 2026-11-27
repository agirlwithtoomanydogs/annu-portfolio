/**
 * How I Work: the method plays out in order. Each row starts dim and slightly back,
 * then brightens and settles as it reaches the middle of the screen (scrubbed with scroll,
 * opacity + transform only). Its number turns mauve once reached.
 * Reduced motion / no JS: all rows fully lit from the start.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

export function initMethod() {
  const root = document.querySelector<HTMLElement>('[data-method]');
  if (!root || prefersReducedMotion()) return;

  root.querySelectorAll<HTMLElement>('[data-method-row]').forEach((row) => {
    const step = row.querySelector<HTMLElement>('.method__step')!;
    const detail = row.querySelector<HTMLElement>('.method__detail')!;
    row.classList.add('is-waiting');

    gsap.timeline({
      scrollTrigger: { trigger: row, start: 'top 82%', end: 'top 52%', scrub: 0.6 },
      defaults: { ease: 'none' },
    })
      .fromTo(step, { opacity: 0.42, x: -24 }, { opacity: 1, x: 0 }, 0) // 0.42 keeps large text above 3:1 contrast
      .fromTo(detail, { x: 16 }, { x: 0 }, 0.1); // small text never dims, so it always meets 4.5:1

    ScrollTrigger.create({
      trigger: row,
      start: 'top 56%',
      onEnter: () => row.classList.remove('is-waiting'),
      onLeaveBack: () => row.classList.add('is-waiting'),
    });
  });
}
