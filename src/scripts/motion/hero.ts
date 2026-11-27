/**
 * Hero entrance: The Cover prints itself.
 *
 * 1. The masthead name rises letter by letter out of its baseline (the one hero moment).
 * 2. The issue rules draw left to right; the issue labels settle.
 * 3. The line rises out of line masks; kicker and CTAs fade up.
 * 4. Cover lines slide in from the right, their rules draw, numbers count up.
 *
 * Also keeps the masthead sized to fill the measure exactly, at any width.
 * Reduced motion: no splitting or counting; everything fades in over 200ms.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(SplitText);

/** Size the masthead so the name spans the full content width. */
function fitMasthead(mast: HTMLElement, text: HTMLElement) {
  const fit = () => {
    const available = mast.clientWidth;
    mast.style.setProperty('--mast', '100px');
    const natural = text.getBoundingClientRect().width;
    if (natural > 0) mast.style.setProperty('--mast', `${(available / natural) * 100 * 0.995}px`);
  };
  fit();
  // Only re-fit when the width changes (the fit itself changes height, which would loop).
  let lastWidth = mast.parentElement!.clientWidth;
  new ResizeObserver(() => {
    const w = mast.parentElement!.clientWidth;
    if (w !== lastWidth) { lastWidth = w; fit(); }
  }).observe(mast.parentElement!);
}

export function initHero() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const mast = root.querySelector<HTMLElement>('[data-mast]')!;
  const mastText = root.querySelector<HTMLElement>('[data-mast-text]')!;
  const issue = root.querySelector<HTMLElement>('[data-issue]')!;
  const line = root.querySelector<HTMLElement>('[data-line]')!;
  const fades = [...root.querySelectorAll<HTMLElement>('[data-hero-fade]')];
  const coverLines = [...root.querySelectorAll<HTMLElement>('[data-cover-line]')];
  const ready = () => document.documentElement.classList.add('hero-ready');

  document.fonts.ready.then(() => {
    fitMasthead(mast, mastText);

    if (prefersReducedMotion()) {
      const all = [mastText, line, ...fades, ...coverLines];
      gsap.set(all, { opacity: 0 });
      ready();
      gsap.to(all, { opacity: 1, duration: 0.2, ease: 'none' });
      return;
    }

    const mastSplit = SplitText.create(mastText, { type: 'chars', charsClass: 'mc', aria: 'none' });
    const lineSplit = SplitText.create(line, { type: 'lines', mask: 'lines', linesClass: 'cl', aria: 'none' });
    const issueItems = [...issue.children] as HTMLElement[];
    const rules = coverLines.map((li) => li.querySelector<HTMLElement>('.cover__item')!);

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      // Hand the line back to the browser so it re-flows naturally on resize.
      onComplete: () => lineSplit.revert(),
    });

    // Starting states
    tl.set([mastText, line, ...coverLines], { opacity: 1 }, 0);
    tl.set(mastSplit.chars, { yPercent: 108 }, 0);
    tl.set(issue, { '--rule': 0 }, 0);
    tl.set(rules, { '--rule': 0 }, 0);
    tl.set(lineSplit.lines, { yPercent: 105 }, 0);
    tl.set(fades, { opacity: 0, y: 16 }, 0);
    tl.set(coverLines, { x: 32, opacity: 0 }, 0);
    ready();

    // 1. Masthead
    tl.to(mastSplit.chars, { yPercent: 0, duration: 1.15, stagger: 0.045 }, 0.1);

    // 2. Issue rule + labels
    tl.to(issue, { '--rule': 1, duration: 1.1, ease: 'power2.inOut' }, 0.45);
    tl.to(issueItems, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06 }, 0.75);

    // 3. Kicker, line, CTAs
    const kickerEtc = fades.filter((f) => !issueItems.includes(f));
    tl.to(kickerEtc[0], { opacity: 1, y: 0, duration: 0.8 }, 0.9);
    tl.to(lineSplit.lines, { yPercent: 0, duration: 1.0, stagger: 0.08 }, 0.95);
    tl.to(kickerEtc.slice(1), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 1.35);

    // 4. Cover lines
    tl.to(coverLines, { x: 0, opacity: 1, duration: 1.0, stagger: 0.1 }, 1.1);
    tl.to(rules, { '--rule': 1, duration: 1.0, ease: 'power2.inOut', stagger: 0.1 }, 1.2);
    coverLines.forEach((li, i) =>
      countUp(li.querySelector<HTMLElement>('[data-count]')!, tl, 1.2 + i * 0.1),
    );
  });
}
