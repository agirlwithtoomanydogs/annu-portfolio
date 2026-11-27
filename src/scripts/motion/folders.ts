/**
 * Case-file folders (CLAUDE.md §7.4).
 *
 * Invitation to open, in three layers (motion allowed only):
 *  1. Entrance: each folder lands on the table with a slight tilt and settles; its papers rise
 *     out of it; the headline number counts up.
 *  2. Tug: while the folders are on screen, one folder at a time has its papers peek up and
 *     slide back, as if the file wants opening. Pauses off screen and while you hover.
 *  3. Hover (fine pointers): the folder lifts and tilts towards the cursor in 3D, papers fan.
 *
 * Click a written folder: a panel with the folder's flip-id takes its place and GSAP Flip
 * expands it to fill the screen, then we navigate; the case page wipes the panel away.
 * Reduced motion, modifier-clicks, or no JS: still folders and a normal link.
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';
import { countUp } from './count-up';

gsap.registerPlugin(Flip, ScrollTrigger);

function initFolderMotion() {
  const list = document.querySelector<HTMLElement>('[data-folder-list]');
  if (!list || prefersReducedMotion()) return;
  list.classList.add('is-live');

  const items = [...list.querySelectorAll<HTMLElement>('[data-folder-item]')];
  const folders = items.map((li) => li.querySelector<HTMLElement>('.folder')!);
  const papersOf = (f: HTMLElement) => [...f.querySelectorAll<HTMLElement>('[data-paper]')];
  let hovering = false;

  // 1. Entrance ---------------------------------------------------------------
  folders.forEach((folder, i) => {
    const papers = papersOf(folder);
    const count = folder.querySelector<HTMLElement>('[data-count]');
    gsap.set(folder, { transformPerspective: 900 });
    gsap.set(folder, { y: 90, rotation: i % 2 ? 3 : -3, opacity: 0 });
    gsap.set(papers, { y: 26 });

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      .to(folder, { y: 0, rotation: 0, opacity: 1, duration: 1.1 }, 0)
      .to(papers, { y: 0, duration: 0.9, stagger: 0.08 }, 0.45);
    if (count) countUp(count, tl, 0.5, 1.3);

    ScrollTrigger.create({ trigger: folder, start: 'top 88%', once: true, onEnter: () => tl.play() });
  });

  // 2. Tug: one folder at a time, while the list is on screen -----------------
  const ready = folders.filter((f) => f.matches('a[data-folder]'));
  const tug = gsap.timeline({ paused: true, repeat: -1, delay: 1.5 });
  ready.forEach((folder) => {
    const [front, back] = papersOf(folder);
    tug
      .to(back, { y: -16, rotation: 3.5, duration: 0.55, ease: 'power2.out' })
      .to(front, { y: -11, rotation: -2.5, duration: 0.55, ease: 'power2.out' }, '<0.08')
      .to([front, back], { y: 0, rotation: 0, duration: 0.9, ease: 'power3.inOut' }, '+=0.35')
      .to({}, { duration: 1.6 }); // breathing room before the next folder
  });
  ScrollTrigger.create({
    trigger: list,
    start: 'top 75%',
    end: 'bottom 25%',
    onToggle: (self) => (self.isActive && !hovering ? tug.play() : tug.pause()),
  });

  // 3. Hover tilt (mouse / trackpad only) -------------------------------------
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  ready.forEach((folder) => {
    const [front, back] = papersOf(folder);
    const rx = gsap.quickTo(folder, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(folder, 'rotationY', { duration: 0.6, ease: 'power3.out' });

    folder.addEventListener('pointerenter', () => {
      hovering = true;
      tug.pause();
      gsap.to([front, back], { overwrite: 'auto', duration: 0.5, ease: 'expo.out', y: (i) => (i ? -30 : -20), rotation: (i) => (i ? 5 : -4) });
      gsap.to(folder, { y: -10, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
    });
    folder.addEventListener('pointermove', (e) => {
      const r = folder.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 10);
      rx(-py * 8);
    });
    folder.addEventListener('pointerleave', () => {
      hovering = false;
      rx(0);
      ry(0);
      gsap.to([front, back], { y: 0, rotation: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(folder, { y: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
      tug.play();
    });
  });
}

export function initFolders() {
  initFolderMotion();
  const folders = document.querySelectorAll<HTMLAnchorElement>('a[data-folder]');

  folders.forEach((folder) => {
    folder.addEventListener('click', (e) => {
      if (prefersReducedMotion() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();

      // Flatten any hover tilt so the expansion starts from the folder's true shape.
      gsap.set(folder, { rotationX: 0, rotationY: 0 });
      const body = folder.querySelector<HTMLElement>('.folder__body')!;
      body.dataset.flipId = folder.dataset.flipId;
      const state = Flip.getState(body);

      const panel = document.createElement('div');
      panel.className = 'folder-expand';
      panel.setAttribute('aria-hidden', 'true');
      panel.dataset.flipId = folder.dataset.flipId;
      Object.assign(panel.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '200',
        background: getComputedStyle(body).backgroundColor,
        borderRadius: '0px',
      });
      document.body.appendChild(panel);
      gsap.set(body, { opacity: 0 });

      try { sessionStorage.setItem('folder-transition', folder.dataset.folder!); } catch {}

      Flip.from(state, {
        targets: panel,
        duration: 0.75,
        ease: 'expo.inOut',
        scale: true, // transforms only, never layout properties (§8)
        absolute: true,
        onComplete: () => { window.location.href = folder.href; },
      });
    });
  });

  // Coming back with the browser's Back button: clear any expanded panel left in the page cache.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('.folder-expand').forEach((p) => p.remove());
    document.querySelectorAll<HTMLElement>('.folder__body').forEach((b) => gsap.set(b, { opacity: 1 }));
  });
}
