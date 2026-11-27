/**
 * The Range: two crossing rails that drift in opposite directions.
 *  - Scroll steers: scroll speed boosts the drift, scroll direction sets which way it runs.
 *  - Hover (or keyboard focus) eases a rail to a stop; leaving eases it back.
 *  - Click / Enter on any format opens it larger in the lightbox.
 * Reduced motion: no drift; the rails can be scrolled sideways by hand (CSS).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';
import { getLenis } from './smooth-scroll';
import range from '../../content/data/range.json';
import site from '../../content/data/site.json';

gsap.registerPlugin(ScrollTrigger);

function initLightbox(root: HTMLElement) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-range-lightbox]')!;
  const art = dialog.querySelector<HTMLElement>('[data-lb-art]')!;
  const title = dialog.querySelector<HTMLElement>('[data-lb-title]')!;
  const req = dialog.querySelector<HTMLAnchorElement>('[data-lb-req]')!;

  const open = (card: HTMLElement) => {
    const item = range.items[Number(card.dataset.rangeCard)];
    const clone = card.cloneNode(true) as HTMLElement;
    clone.removeAttribute('data-range-card');
    clone.removeAttribute('style');
    clone.style.setProperty('--w', '30rem');
    clone.setAttribute('tabindex', '-1');
    clone.setAttribute('aria-hidden', 'true');
    art.replaceChildren(clone);
    title.textContent = item.label + (item.note && item.note !== item.label ? ` · ${item.note}` : '');
    req.href = `mailto:${site.meta.email}?subject=${encodeURIComponent(`${range.requestSubject} ${item.label}`)}`;
    getLenis()?.stop();
    dialog.showModal();
    if (!prefersReducedMotion()) gsap.from(clone, { scale: 0.85, rotation: -3, opacity: 0, duration: 0.6, ease: 'expo.out' });
  };

  dialog.addEventListener('close', () => getLenis()?.start());
  dialog.querySelector('[data-lb-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  root.querySelectorAll<HTMLElement>('[data-range-card]').forEach((card) => {
    card.addEventListener('click', () => open(card));
  });
}

function initRails(root: HTMLElement) {
  let direction = 1;
  const rails = [...root.querySelectorAll<HTMLElement>('[data-rail]')];
  const loops = rails.map((rail, i) => {
    const track = rail.querySelector<HTMLElement>('[data-rail-track]')!;
    const leftward = i === 0; // rail A drifts left, rail B drifts right
    gsap.set(track, { xPercent: leftward ? 0 : -50 });
    const loop = gsap.to(track, {
      xPercent: leftward ? -50 : 0,
      duration: 46 + i * 6,
      ease: 'none',
      repeat: -1,
    });
    const settle = (speed: number) => gsap.to(loop, { timeScale: speed, duration: 0.6, ease: 'power2.out', overwrite: true });
    rail.addEventListener('pointerenter', () => settle(0));
    rail.addEventListener('pointerleave', () => settle(direction));
    rail.addEventListener('focusin', () => settle(0));
    rail.addEventListener('focusout', () => settle(direction));
    return { loop, rail };
  });

  // Scroll steers the rails: faster with scroll speed, reversing with scroll direction.
  ScrollTrigger.create({
    trigger: root,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => loops.forEach(({ loop }) => (self.isActive ? loop.resume() : loop.pause())),
    onUpdate: (self) => {
      direction = self.direction;
      const boost = gsap.utils.clamp(1, 5, 1 + Math.abs(self.getVelocity()) / 500);
      loops.forEach(({ loop, rail }) => {
        if (rail.matches(':hover') || rail.contains(document.activeElement)) return;
        gsap.to(loop, { timeScale: direction * boost, duration: 0.25, overwrite: true });
        gsap.to(loop, { timeScale: direction, duration: 1.2, delay: 0.25, ease: 'power2.out' });
      });
    },
  });
}

export function initRange() {
  const root = document.querySelector<HTMLElement>('[data-range]');
  if (!root) return;
  initLightbox(root);
  if (!prefersReducedMotion()) initRails(root);
}
