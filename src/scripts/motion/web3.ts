/**
 * Web3 index hover preview (CLAUDE.md §7.7, CSS fallback path; no images yet, so no WebGL).
 * The card trails the cursor with a lerp and leans/stretches slightly with horizontal
 * velocity, which reads as motion blur without any real blur cost.
 * Only for fine pointers with motion allowed; touch and reduced motion get the plain rows.
 */
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced-motion';

export function initWeb3() {
  const root = document.querySelector<HTMLElement>('[data-web3]');
  if (!root) return;
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const card = root.querySelector<HTMLElement>('[data-web3-preview]')!;
  const fields = {
    project: card.querySelector<HTMLElement>('[data-p-project]')!,
    value: card.querySelector<HTMLElement>('[data-p-value]')!,
    unit: card.querySelector<HTMLElement>('[data-p-unit]')!,
    what: card.querySelector<HTMLElement>('[data-p-what]')!,
  };

  const mouse = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };
  let last = 0;
  let active = false;

  const setX = gsap.quickSetter(card, 'x', 'px');
  const setY = gsap.quickSetter(card, 'y', 'px');
  const setSkew = gsap.quickSetter(card, 'skewX', 'deg');
  const setRot = gsap.quickSetter(card, 'rotation', 'deg');
  const setScaleX = gsap.quickSetter(card, 'scaleX');

  const tick = () => {
    if (!active) return;
    pos.x += (mouse.x - pos.x) * 0.14;
    pos.y += (mouse.y - pos.y) * 0.14;
    const vx = pos.x - last;
    last = pos.x;
    const lean = gsap.utils.clamp(-12, 12, vx * 0.35);
    setX(pos.x + 28);
    setY(pos.y - card.offsetHeight / 2);
    setSkew(-lean * 0.6);
    setRot(lean * 0.25);
    setScaleX(1 + Math.min(Math.abs(vx) * 0.004, 0.06));
  };
  gsap.ticker.add(tick);

  window.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  root.querySelectorAll<HTMLElement>('[data-web3-row]').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const d = row.dataset;
      fields.project.textContent = d.project ?? '';
      fields.value.textContent = d.value ?? '';
      fields.unit.textContent = d.unit ?? '';
      fields.what.textContent = d.what ?? '';
      if (!active) { pos.x = mouse.x; pos.y = mouse.y; last = pos.x; }
      active = true;
      gsap.to(card, { autoAlpha: 1, duration: 0.3, ease: 'expo.out', overwrite: 'auto' });
    });
    row.addEventListener('pointerleave', () => {
      gsap.to(card, { autoAlpha: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto', onComplete: () => { active = false; } });
    });
  });
}
