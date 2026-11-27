/**
 * Custom cursor. Dot follows exactly; ring trails with a lerp (one easing feel, §8).
 * State comes from what's under the pointer:
 *   [data-cursor="Label"] → labelled mauve disc · a / button → grown ring · otherwise → idle.
 * The Web3 preview card already follows the cursor there, so the ring steps back over those rows.
 */
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced-motion';

export function initCursor() {
  const root = document.querySelector<HTMLElement>('[data-cursor-root]');
  if (!root) return;
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.documentElement.classList.add('has-cursor');
  root.classList.add('is-hidden'); // until the mouse first moves
  const ring = root.querySelector<HTMLElement>('[data-cursor-ring]')!;
  const dot = root.querySelector<HTMLElement>('[data-cursor-dot]')!;
  const label = root.querySelector<HTMLElement>('[data-cursor-label]')!;

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const pos = { ...mouse };
  const dotX = gsap.quickSetter(dot, 'x', 'px');
  const dotY = gsap.quickSetter(dot, 'y', 'px');
  const ringX = gsap.quickSetter(ring, 'x', 'px');
  const ringY = gsap.quickSetter(ring, 'y', 'px');
  const ringS = gsap.quickSetter(ring, 'scale');
  const labelX = gsap.quickSetter(label, 'x', 'px');
  const labelY = gsap.quickSetter(label, 'y', 'px');
  let scale = 1;
  let overQuiet = false;
  let moved = false;
  const targetScale = () =>
    root.classList.contains('is-down') ? 0.8
    : root.classList.contains('is-label') ? 2.25
    : root.classList.contains('is-link') ? 1.55 : 1;

  window.addEventListener('pointermove', (e) => {
    if (!moved) { moved = true; pos.x = e.clientX; pos.y = e.clientY; }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    dotX(mouse.x);
    dotY(mouse.y);
    if (!overQuiet) root.classList.remove('is-hidden');
  }, { passive: true });
  document.addEventListener('pointerleave', () => root.classList.add('is-hidden'));
  window.addEventListener('pointerdown', () => root.classList.add('is-down'));
  window.addEventListener('pointerup', () => root.classList.remove('is-down'));

  gsap.ticker.add(() => {
    pos.x += (mouse.x - pos.x) * 0.2;
    pos.y += (mouse.y - pos.y) * 0.2;
    scale += (targetScale() - scale) * 0.18;
    ringX(pos.x);
    ringY(pos.y);
    ringS(scale);
    labelX(pos.x);
    labelY(pos.y);
  });

  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element;
    const labelled = t.closest<HTMLElement>('[data-cursor]');
    const quiet = null as Element | null; // (no element currently replaces the cursor)
    overQuiet = !!quiet;
    const link = t.closest('a, button, [role="button"]');
    root.classList.toggle('is-label', !!labelled);
    root.classList.toggle('is-link', !labelled && !!link && !quiet);
    root.classList.toggle('is-hidden', !!quiet);
    if (labelled) label.textContent = labelled.dataset.cursor ?? '';
  });
}
