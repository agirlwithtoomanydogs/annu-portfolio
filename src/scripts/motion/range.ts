/**
 * The Range wall (CLAUDE.md §7.6).
 * - Lightbox for every mode: grid cards open on click; physics cards on double-click
 *   (keyboard Enter/Space always opens).
 * - Physics only for desktop + fine pointer + motion allowed. Matter.js is imported lazily
 *   when the section approaches, so it never weighs on first load.
 * - The one moment: the cards spill out of a single stack onto the table, then rest.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';
import { getLenis } from './smooth-scroll';
import range from '../../content/data/range.json';
import site from '../../content/data/site.json';

gsap.registerPlugin(ScrollTrigger);

function initLightbox(root: HTMLElement, isPhysics: () => boolean) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-range-lightbox]')!;
  const art = dialog.querySelector<HTMLElement>('[data-lb-art]')!;
  const title = dialog.querySelector<HTMLElement>('[data-lb-title]')!;
  const req = dialog.querySelector<HTMLAnchorElement>('[data-lb-req]')!;

  const open = (card: HTMLElement) => {
    const item = range.items[Number(card.dataset.rangeCard)];
    const clone = card.cloneNode(true) as HTMLElement;
    clone.removeAttribute('data-range-card');
    clone.removeAttribute('style');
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
    // Keyboard activation (detail 0) always opens; mouse clicks open only in grid mode.
    card.addEventListener('click', (e) => { if (!isPhysics() || e.detail === 0) open(card); });
    card.addEventListener('dblclick', () => { if (isPhysics()) open(card); });
  });
}

async function initPhysics(table: HTMLElement) {
  const Matter = (await import('matter-js')).default;
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;

  table.classList.add('is-physics');
  table.querySelectorAll<HTMLElement>('[data-range-card]').forEach((c) => { c.dataset.cursor = 'Drag'; });
  const cards = [...table.querySelectorAll<HTMLElement>('[data-range-card]')];
  const engine = Engine.create({ gravity: { x: 0, y: 0 } });

  let W = table.clientWidth;
  let H = table.clientHeight;

  const sizes = cards.map((c) => ({ w: c.offsetWidth, h: c.offsetHeight }));

  // Scatter targets: a loose grid across the table with jitter, so nothing piles up.
  const cols = 4;
  const rows = Math.ceil(cards.length / cols);
  const order = gsap.utils.shuffle(cards.map((_, i) => i));
  const targets = cards.map((_, i) => {
    const slot = order.indexOf(i);
    const cx = W * 0.04 + ((slot % cols) + 0.5) * (W * 0.92 / cols) + gsap.utils.random(-W * 0.035, W * 0.035);
    const cy = H * 0.06 + (Math.floor(slot / cols) + 0.5) * (H * 0.88 / rows) + gsap.utils.random(-H * 0.025, H * 0.025);
    return {
      x: gsap.utils.clamp(sizes[i].w / 2 + 12, W - sizes[i].w / 2 - 12, cx),
      y: gsap.utils.clamp(sizes[i].h / 2 + 12, H - sizes[i].h / 2 - 12, cy),
      a: gsap.utils.random(-0.22, 0.22),
    };
  });

  const bodies = cards.map((_, i) => {
    const { w, h } = sizes[i];
    return Bodies.rectangle(W / 2, H / 2, w, h, {
      frictionAir: 0.09,
      friction: 0.35,
      restitution: 0.2,
      chamfer: { radius: 4 },
      isSensor: true, // no collisions while they spill
    });
  });

  const wallT = 400;
  let walls: Matter.Body[] = [];
  const buildWalls = () => {
    if (walls.length) Composite.remove(engine.world, walls);
    walls = [
      Bodies.rectangle(W / 2, -wallT / 2, W * 3, wallT, { isStatic: true }),
      Bodies.rectangle(W / 2, H + wallT / 2, W * 3, wallT, { isStatic: true }),
      Bodies.rectangle(-wallT / 2, H / 2, wallT, H * 3, { isStatic: true }),
      Bodies.rectangle(W + wallT / 2, H / 2, wallT, H * 3, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);
  };
  buildWalls();
  Composite.add(engine.world, bodies);

  // Drag & toss
  const mouse = Mouse.create(table);
  const m = mouse as unknown as { mousewheel: EventListener };
  ['mousewheel', 'DOMMouseScroll', 'wheel'].forEach((ev) => table.removeEventListener(ev, m.mousewheel));
  const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.12, render: { visible: false } } as any });
  Composite.add(engine.world, grab);

  // Spill: every card glides from the stack to its own spot, then physics takes over.
  const spill = { p: 0 };
  let spilling = true;
  gsap.to(spill, {
    p: 1,
    duration: 1.4,
    ease: 'expo.out',
    delay: 0.15,
    onUpdate: () => {
      bodies.forEach((b, i) => {
        const t = targets[i];
        const local = gsap.utils.clamp(0, 1, spill.p * 1.15 - (i / bodies.length) * 0.15);
        Body.setPosition(b, { x: W / 2 + (t.x - W / 2) * local, y: H / 2 + (t.y - H / 2) * local });
        Body.setAngle(b, t.a * local);
        Body.setVelocity(b, { x: 0, y: 0 });
      });
    },
    onComplete: () => {
      spilling = false;
      bodies.forEach((b) => { b.isSensor = false; });
    },
  });

  let running = true;
  const sync = () => {
    if (!running) return;
    if (!spilling) Engine.update(engine, 1000 / 60);
    bodies.forEach((b, i) => {
      const { w, h } = sizes[i];
      cards[i].style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
    });
  };
  gsap.ticker.add(sync);

  // Only simulate while the table is on screen.
  ScrollTrigger.create({ trigger: table, start: 'top bottom', end: 'bottom top', onToggle: (s) => { running = s.isActive; } });

  // Keep everything inside the table if the window changes size.
  new ResizeObserver(() => {
    const nw = table.clientWidth, nh = table.clientHeight;
    if (nw === W && nh === H) return;
    W = nw; H = nh;
    buildWalls();
    bodies.forEach((b) => Body.setPosition(b, {
      x: gsap.utils.clamp(80, W - 80, b.position.x),
      y: gsap.utils.clamp(80, H - 80, b.position.y),
    }));
  }).observe(table);
}

export function initRange() {
  const root = document.querySelector<HTMLElement>('[data-range]');
  if (!root) return;
  const table = root.querySelector<HTMLElement>('[data-range-table]')!;
  initLightbox(root, () => table.classList.contains('is-physics'));

  const canPhysics =
    !prefersReducedMotion() &&
    window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
  if (!canPhysics) return;

  // Load the physics engine just before the table scrolls into view.
  ScrollTrigger.create({
    trigger: table,
    start: 'top bottom+=300',
    once: true,
    onEnter: () => { initPhysics(table); },
  });
}
