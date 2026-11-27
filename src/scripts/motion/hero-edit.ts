/**
 * "The Edit": the hero shows the craft. A jargon draft is struck through phrase by phrase (mauve),
 * editor stats tick down, the draft lifts away, and the final line is written in word by word.
 * Then the byline and proof land. Scroll/key/tap skips to the end; "Replay" runs it again.
 * Reduced motion: never runs (CSS shows the final version).
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(SplitText);

export function initHeroEdit() {
  const root = document.querySelector<HTMLElement>('[data-hero-edit]');
  if (!root || prefersReducedMotion()) return;

  const draft = root.querySelector<HTMLElement>('[data-draft]')!;
  const lines = [...root.querySelectorAll<HTMLElement>('.x__line')];
  const note = root.querySelector<HTMLElement>('[data-note]')!;
  const final = root.querySelector<HTMLElement>('[data-final]')!;
  const stats = root.querySelector<HTMLElement>('.edit__stats')!;
  const statNums = [...root.querySelectorAll<HTMLElement>('[data-stat-from]')];
  const byline = root.querySelector<HTMLElement>('[data-byline]')!;
  const proof = [...root.querySelectorAll<HTMLElement>('.edit__proof li')];
  const proofCounts = [...root.querySelectorAll<HTMLElement>('[data-proof-count]')];
  const replay = root.querySelector<HTMLButtonElement>('[data-replay]');
  const caret = root.querySelector<HTMLElement>('.edit__caret')!;

  let tl: gsap.core.Timeline | null = null;

  const build = (split: SplitText) => {
    const words = split.words as HTMLElement[];
    const t = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // Starting state
    t.add(() => root.classList.remove('is-final'), 0)
      .set(draft, { opacity: 1, y: 0 }, 0)
      .set(lines, { '--strike': 0 }, 0)
      .set(note, { opacity: 0, y: 10 }, 0)
      .set(final, { opacity: 1 }, 0)
      .set(caret, { visibility: 'hidden' }, 0) // blinks (CSS) only once the line is written
      .set(words, { yPercent: 110 }, 0)
      .set(stats, { opacity: 1 }, 0)
      .set([byline, ...proof], { opacity: 0, y: 18 }, 0);

    // Stats count down while the draft is cut
    statNums.forEach((b) => {
      const from = Number(b.dataset.statFrom), to = Number(b.dataset.statTo), suffix = b.dataset.suffix ?? '';
      const o = { v: from };
      t.fromTo(o, { v: from }, { v: to, duration: 1.9, ease: 'power1.inOut', onUpdate: () => { b.textContent = `${Math.round(o.v)}${suffix}`; } }, 0.5);
    });

    // 1. The editor's note, then the strikes, phrase by phrase
    t.to(note, { opacity: 1, y: 0, duration: 0.6 }, 0.35)
      .to(lines, { '--strike': 1, duration: 0.32, ease: 'power2.inOut', stagger: 0.2 }, 0.5);

    // 2. The draft lifts away, the label flips to Final
    t.to([draft, note], { opacity: 0, y: -24, duration: 0.55, ease: 'power2.in' }, 2.45)
      .add(() => root.classList.add('is-final'), 2.8);

    // 3. The final line is written in, word by word
    t.to(words, { yPercent: 0, duration: 0.9, stagger: 0.065 }, 2.85)
      .set(caret, { visibility: 'visible' }, '>-0.5');

    // 4. Byline and proof land; proof numbers count
    t.to(byline, { opacity: 1, y: 0, duration: 0.9 }, 3.7)
      .to(proof, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 3.85);
    proofCounts.forEach((el, i) => countUp(el, t, 3.9 + i * 0.1, 1.3));
    return t;
  };

  document.fonts.ready.then(() => {
    const split = SplitText.create(final.querySelector('[data-final-line]') ?? final, { type: 'words', mask: 'words', wordsClass: 'ew', aria: 'none' });
    root.classList.add('edit-ready');
    tl = build(split);

    // Visitors who scroll, press a key or tap don't have to wait for the edit
    const skip = () => { if (tl && tl.progress() < 1) tl.progress(1); off(); };
    const evs = ['wheel', 'touchstart', 'keydown'];
    const off = () => evs.forEach((ev) => window.removeEventListener(ev, skip));
    evs.forEach((ev) => window.addEventListener(ev, skip, { passive: true, once: true }));

    replay?.addEventListener('click', () => { tl?.kill(); tl = build(split); });
  });
}
