/**
 * The site's shared motion grammar: "an archive coming to life". Every file opens the same way.
 *
 *  1. File label written in   [data-folio]          rule draws left→right, label slides in
 *  2. Title rises             [data-title-reveal]   lines lift out of their baseline (masks)
 *  3. Lines ruled             .ruled                hairlines draw across, in reading order
 *  4. Numbers tallied         [data-count-view]     figures count up as they arrive
 *                             [data-grow]           bars grow / marks swell from nothing
 *
 * These are the quiet layers under each section's one hero moment (§8). Transform and opacity
 * only. Reduced motion: nothing here runs; everything is simply there.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(ScrollTrigger, SplitText);

// Plays once when the element reaches the reading line. Backstop: anything still waiting when
// the visitor reaches the very end of the page plays too, so nothing can stay hidden.
const pending = new Set<() => void>();
const onView = (el: Element, play: () => void, start = 'top 88%') => {
  let done = false;
  const run = () => { if (done) return; done = true; pending.delete(run); play(); };
  pending.add(run);
  ScrollTrigger.create({ trigger: el, start, once: true, onEnter: run });
};
function endOfPageBackstop() {
  ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'bottom bottom+=2',
    onEnter: () => [...pending].forEach((run) => run()),
  });
}

function folios() {
  document.querySelectorAll<HTMLElement>('[data-folio]').forEach((f) => {
    const rule = f.querySelector<HTMLElement>('.folio__rule');
    const label = f.querySelector<HTMLElement>('.folio__label');
    const running = f.querySelector<HTMLElement>('.folio__running');
    if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set([label, running].filter(Boolean), { opacity: 0, x: -12 });
    onView(f, () => {
      if (rule) gsap.to(rule, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' });
      gsap.to([label, running].filter(Boolean), { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out', stagger: 0.12, delay: 0.2 });
    }, 'top 92%');
  });
}

function titles() {
  document.querySelectorAll<HTMLElement>('[data-title-reveal]').forEach((el) => {
    const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'tr' });
    gsap.set(split.lines, { yPercent: 108 });
    onView(el, () => {
      gsap.to(split.lines, {
        yPercent: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
        onComplete: () => split.revert(), // hand text back so it re-flows on resize
      });
    });
  });
}

function rules() {
  const rows = gsap.utils.toArray<HTMLElement>('.ruled');
  gsap.set(rows, { '--rule': 0 });
  ScrollTrigger.batch(rows, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { '--rule': 1, duration: 1, ease: 'power2.inOut', stagger: 0.08 }),
  });
}

function tallies() {
  document.querySelectorAll<HTMLElement>('[data-count-view]').forEach((el) => {
    const tl = gsap.timeline({ paused: true });
    countUp(el, tl, 0, 1.4);
    onView(el, () => tl.play(), 'top bottom-=24'); // as soon as it shows, so a 0 is never left sitting on screen
  });
  document.querySelectorAll<HTMLElement>('[data-grow]').forEach((group) => {
    const marks = group.querySelectorAll<HTMLElement>('[data-grow-mark]');
    const axis = group.dataset.grow === 'scale' ? { scale: 0 } : { scaleX: 0 };
    gsap.set(marks, { ...axis, transformOrigin: group.dataset.grow === 'scale' ? '50% 50%' : 'left center' });
    onView(group, () =>
      gsap.to(marks, { scale: 1, scaleX: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1 }),
    );
  });
}

export function initSectionMotion() {
  if (prefersReducedMotion()) return;
  folios();
  rules();
  tallies();
  endOfPageBackstop();
  // Title masks need final font metrics to measure lines correctly.
  document.fonts.ready.then(() => { titles(); ScrollTrigger.refresh(); });
}
