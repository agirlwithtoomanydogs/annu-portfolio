/**
 * On the Record: three people speak in turn, left to right, with the same choreography so
 * no one voice is louder than the others.
 *   For each voice: its dividing hairline draws down, the tag lands, the quote rises,
 *   the monogram ring draws round, and the signature settles.
 * Reduced motion: everything is already in place.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

export function initRecord() {
  const root = document.querySelector<HTMLElement>('[data-record]');
  if (!root || prefersReducedMotion()) return;

  const voices = [...root.querySelectorAll<HTMLElement>('[data-voice]')];
  const parts = voices.map((v) => ({
    rule: v.querySelector<HTMLElement>('.voice__rule')!,
    tag: v.querySelector<HTMLElement>('.voice__tag')!,
    quote: v.querySelector<HTMLElement>('[data-voice-quote]')!,
    ring: v.querySelector<SVGCircleElement>('[data-voice-ring]')!,
    initials: v.querySelector<HTMLElement>('.voice__mono > span')!,
    who: v.querySelector<HTMLElement>('.voice__who')!,
  }));

  parts.forEach((p) => {
    gsap.set(p.rule, { scaleY: 0 });
    gsap.set([p.tag, p.who, p.initials], { opacity: 0, y: 10 });
    gsap.set(p.quote, { opacity: 0, y: 28 });
    gsap.set(p.ring, { attr: { 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 } });
  });

  const play = () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    parts.forEach((p, i) => {
      const at = i * 0.45; // one after another, like three people taking the floor
      tl.to(p.rule, { scaleY: 1, duration: 1, ease: 'power2.inOut' }, at)
        .to(p.tag, { opacity: 1, y: 0, duration: 0.7 }, at + 0.05)
        .to(p.quote, { opacity: 1, y: 0, duration: 1.1 }, at + 0.15)
        .to(p.ring, { attr: { 'stroke-dashoffset': 0 }, duration: 0.9, ease: 'power2.inOut' }, at + 0.55)
        .to([p.initials, p.who], { opacity: 1, y: 0, duration: 0.7, stagger: 0.06 }, at + 0.7);
    });
  };

  ScrollTrigger.create({ trigger: root.querySelector('.record__cols'), start: 'top 80%', once: true, onEnter: play });
}
