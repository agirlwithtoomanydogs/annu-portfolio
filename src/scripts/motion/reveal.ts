/**
 * Quiet entrances (CLAUDE.md §8): anything marked data-reveal rises 32px and fades in
 * once, as it enters. Reduced motion: no movement; content is simply there.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

export function initReveals() {
  if (prefersReducedMotion()) return;
  const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  ScrollTrigger.batch(items, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });
  // Hide only what is still below the fold, so nothing above it flashes.
  items.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.88) gsap.set(el, { opacity: 0, y: 32 });
  });
}
