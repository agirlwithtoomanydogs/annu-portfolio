/**
 * Case-file page motion.
 * 1. Arriving from a folder: the folder-coloured curtain wipes up and away.
 * 2. Title rises out of line masks; tab, meta and headline fade up.
 * 3. The documents fan out of a single stack as they come into view.
 * Reduced motion: no curtain, no fan; content is simply there.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Deck stack ↔ deck index: hovering either lights its partner (works without motion too). */
function linkDecks(page: HTMLElement) {
  page.querySelectorAll<HTMLElement>('[data-deck-item], [data-deck-row]').forEach((el) => {
    const i = el.dataset.deckItem ?? el.dataset.deckRow;
    const pair = page.querySelectorAll(`[data-deck-item="${i}"], [data-deck-row="${i}"]`);
    el.addEventListener('mouseenter', () => pair.forEach((p) => p.classList.add('is-lit')));
    el.addEventListener('mouseleave', () => pair.forEach((p) => p.classList.remove('is-lit')));
  });
}

export function initCasePage() {
  const page = document.querySelector<HTMLElement>('[data-case]');
  if (!page) return;
  linkDecks(page);
  const curtain = document.querySelector<HTMLElement>('[data-curtain]');
  const fromFolder = document.documentElement.classList.contains('from-folder');

  if (prefersReducedMotion()) {
    curtain?.remove();
    return;
  }

  const title = page.querySelector<HTMLElement>('[data-case-title]')!;
  const ins = page.querySelectorAll<HTMLElement>('[data-case-in]');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

  document.fonts.ready.then(() => {
    const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'ct' });
    const start = fromFolder ? 0.35 : 0.05;

    if (fromFolder && curtain) {
      tl.to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut', onComplete: () => curtain.remove() }, 0.05);
    } else {
      curtain?.remove();
    }

    tl.from(split.lines, { yPercent: 105, duration: 1.1, stagger: 0.08, onComplete: () => split.revert() }, start);
    tl.from(ins, { y: 20, opacity: 0, duration: 0.9, stagger: 0.08 }, start + 0.25);
  });

  // Documents fan out from one stack in the middle
  const fan = page.querySelector<HTMLElement>('[data-fan]');
  if (fan) {
    const items = [...fan.children] as HTMLElement[];
    ScrollTrigger.create({
      trigger: fan,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const box = fan.getBoundingClientRect();
        const cx = box.left + box.width / 2;
        gsap.from(items, {
          x: (i) => {
            const r = items[i].getBoundingClientRect();
            return cx - (r.left + r.width / 2);
          },
          y: 60,
          rotation: (i) => (i - (items.length - 1) / 2) * -4,
          opacity: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.07,
        });
      },
    });
  }
}
