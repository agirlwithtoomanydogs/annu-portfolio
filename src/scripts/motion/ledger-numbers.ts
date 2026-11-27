/**
 * The Ledger's one moment: as each entry reaches the reading line, its rule draws across
 * and its figure rises out of the row while it tallies up (₹500 Cr+ climbs from ₹100 Cr, the
 * story it tells), like an entry being written into the book.
 * Then, pointing at an entry writes its figure in again, and the other entries quieten (CSS).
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
    // Tally the figure's digits in place (unit marks like ₹ % + are separate spans, untouched)
    const walker = document.createTreeWalker(figure, NodeFilter.SHOW_TEXT);
    const node = (() => { for (let n = walker.nextNode(); n; n = walker.nextNode()) if (/\d/.test(n.nodeValue ?? '')) return n; return null; })();
    const tally = { v: 0 };
    if (node) {
      const template = node.nodeValue!;
      const target = parseFloat(template.match(/\d+(?:\.\d+)?/)![0]);
      const decimals = (template.match(/\d+(?:\.(\d+))?/)![1] ?? '').length;
      tally.v = Number(figure.dataset.countFrom ?? 0);
      const draw = () => { node.nodeValue = template.replace(/\d+(?:\.\d+)?/, tally.v.toFixed(decimals)); };
      draw();
      tl.to(tally, { v: target, duration: 1.6, ease: 'expo.out', onUpdate: draw }, 0.1);
    }
    tl.fromTo(entry, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      .from(figure, { yPercent: 105, duration: 1.1 }, 0.1)
      .from(rest, { opacity: 0, y: 12, duration: 0.8, stagger: 0.06 }, 0.3);

    ScrollTrigger.create({ trigger: entry, start: 'top 85%', once: true, onEnter: () => tl.play() });

    // Re-write the figure on hover (mouse), once the entry has been written in
    let rewrite: gsap.core.Tween | null = null;
    entry.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || tl.progress() < 1 || rewrite?.isActive()) return;
      rewrite = gsap.fromTo(figure, { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'expo.out' });
    });
  });
}
