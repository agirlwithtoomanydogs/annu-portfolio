/**
 * Hero entrance: The Cover prints itself.
 *
 * 1. The masthead name rises letter by letter out of its baseline (the one hero moment).
 * 2. The issue rules draw left to right; the issue labels settle.
 * 3. Kicker and CTAs fade up. (The line itself is on screen from the first paint: it is the
 *    page's main content, so it must not wait for script.)
 * 4. Cover-line rules draw and numbers count up (captions are visible from the first paint).
 *
 * Reduced motion: no splitting or counting; everything fades in over 200ms.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(SplitText);

export function initHero() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const mastText = root.querySelector<HTMLElement>('[data-mast-text]')!;
  const issue = root.querySelector<HTMLElement>('[data-issue]')!;
  const fades = [...root.querySelectorAll<HTMLElement>('[data-hero-fade]')];
  const coverLines = [...root.querySelectorAll<HTMLElement>('[data-cover-line]')];
  const ready = () => document.documentElement.classList.add('hero-ready');

  document.fonts.ready.then(() => {

    if (prefersReducedMotion()) {
      // Just reveal. The site-wide reduced-motion CSS gives every opacity change a 200ms fade,
      // so animating opacity here as well would fight it.
      ready();
      return;
    }

    const mastSplit = SplitText.create(mastText, { type: 'chars', charsClass: 'mc', aria: 'none' });
    const issueItems = [...issue.children] as HTMLElement[];
    const rules = coverLines.map((li) => li.querySelector<HTMLElement>('.cover__item')!);

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
    });

    // Starting states
    tl.set(mastText, { opacity: 1 }, 0);
    tl.set(mastSplit.chars, { yPercent: 108 }, 0);
    tl.set(issue, { '--rule': 0 }, 0);
    tl.set(rules, { '--rule': 0 }, 0);
    tl.set(fades, { opacity: 0, y: 16 }, 0);
    ready();

    // 1. Masthead
    tl.to(mastSplit.chars, { yPercent: 0, duration: 1.15, stagger: 0.045 }, 0.1);

    // 2. Issue rule + labels
    tl.to(issue, { '--rule': 1, duration: 1.1, ease: 'power2.inOut' }, 0.45);
    tl.to(issueItems, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06 }, 0.75);

    // 3. Kicker, line, CTAs
    const kickerEtc = fades.filter((f) => !issueItems.includes(f));
    tl.to(kickerEtc[0], { opacity: 1, y: 0, duration: 0.8 }, 0.9);
    tl.to(kickerEtc.slice(1), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 1.35);

    // 4. Cover lines: captions are on screen from the first paint (fast LCP); rules draw, numbers count.
    const counts = coverLines.map((li) => li.querySelector<HTMLElement>('[data-count]')!);
    tl.set(counts, { opacity: 1 }, 0);
    tl.to(rules, { '--rule': 1, duration: 1.0, ease: 'power2.inOut', stagger: 0.1 }, 0.6);
    coverLines.forEach((li, i) =>
      countUp(li.querySelector<HTMLElement>('[data-count]')!, tl, 0.7 + i * 0.1),
    );
  });
}
