/**
 * Ledger margin counter.
 * - Sections with data-ledger="₹ 100 Cr" set the counter when they reach mid-screen.
 * - Other scripts (the Lifecycle) can scrub it with setLedger(text, { instant: true }).
 * - Sections without a value leave the last number in place, like a running total.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

let valueEl: HTMLElement | null = null;

export function setLedger(text: string, opts: { instant?: boolean } = {}) {
  if (!valueEl || valueEl.textContent === text) return;
  if (opts.instant || prefersReducedMotion()) {
    gsap.killTweensOf(valueEl);
    gsap.set(valueEl, { yPercent: 0, opacity: 1 });
    valueEl.textContent = text;
    return;
  }
  // A quick roll: old value leaves upward (reads as "down the page" in the rotated counter), new one arrives.
  const el = valueEl;
  gsap.timeline()
    .to(el, { yPercent: -100, opacity: 0, duration: 0.25, ease: 'power2.in' })
    .add(() => { el.textContent = text; })
    .fromTo(el, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
}

export function initLedger() {
  valueEl = document.querySelector<HTMLElement>('[data-ledger-value]');
  if (!valueEl) return;
  document.querySelectorAll<HTMLElement>('[data-ledger-section]').forEach((section) => {
    const text = section.dataset.ledgerSection!;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => self.isActive && setLedger(text),
    });
  });

  // Pages that tell a growth story (BetterInvest) scrub the counter with reading progress.
  document.querySelectorAll<HTMLElement>('[data-ledger-scrub]').forEach((el) => {
    const { from, to, prefix, suffix } = JSON.parse(el.dataset.ledgerScrub!);
    ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setLedger(`${prefix}${Math.round(from + (to - from) * self.progress)}${suffix}`, { instant: true }),
    });
  });
}
