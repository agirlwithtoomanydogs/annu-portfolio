/**
 * The Ledger's one moment: as each entry reaches the reading line, its rule draws across
 * and its figure rises out of the row, like an entry being written into the book.
 * Reduced motion: nothing moves; everything is already there.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

export function initLedgerNumbers() {
  const root = document.querySelector<HTMLElement>('[data-ledger-numbers]');
  if (!root || prefersReducedMotion()) return;

  root.querySelectorAll<HTMLElement>('[data-entry]').forEach((entry) => {
    const figure = entry.querySelector<HTMLElement>('[data-entry-value]')!;
    const rest = entry.querySelectorAll<HTMLElement>('.entry__no, .entry__caption, .entry__source');
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'expo.out' },
    });
    tl.fromTo(entry, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .from(figure, { yPercent: 105, duration: 1.1 }, 0.1)
      .from(rest, { opacity: 0, y: 12, duration: 0.8, stagger: 0.06 }, 0.3);

    ScrollTrigger.create({ trigger: entry, start: 'top 85%', once: true, onEnter: () => tl.play() });
  });
}
