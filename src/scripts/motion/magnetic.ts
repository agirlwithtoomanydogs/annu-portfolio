/**
 * Magnetic links: primary calls to action lean towards the pointer as it nears them and spring
 * back when it leaves, with their arrow leaning a little further. Mouse/trackpad only.
 * Reduced motion or touch: nothing happens.
 */
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced-motion';

const TARGETS = '.tangle__cta, .contact__link, .contact__copy, .record__source, .case-next__link, [data-magnetic]';

export function initMagnetic() {
  if (prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
    const arrow = el.querySelector<HTMLElement>('span[aria-hidden="true"]');
    const big = el.offsetWidth > 360; // large blocks barely move
    const pull = big ? 0.08 : 0.3;
    const max = big ? 6 : 12;
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const ax = arrow ? gsap.quickTo(arrow, 'x', { duration: 0.5, ease: 'power3.out' }) : null;
    const ay = arrow ? gsap.quickTo(arrow, 'y', { duration: 0.5, ease: 'power3.out' }) : null;
    if (arrow && getComputedStyle(arrow).display === 'inline') arrow.style.display = 'inline-block';

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = gsap.utils.clamp(-max, max, (e.clientX - (r.left + r.width / 2)) * pull);
      const dy = gsap.utils.clamp(-max, max, (e.clientY - (r.top + r.height / 2)) * pull);
      x(dx); y(dy);
      ax?.(dx * 0.6); ay?.(dy * 0.6);
    });
    el.addEventListener('pointerleave', () => {
      x(0); y(0);
      ax?.(0); ay?.(0);
    });
  });
}
