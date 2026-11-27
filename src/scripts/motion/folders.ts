/**
 * Case-file folders (CLAUDE.md §7.4). Click a written folder: a panel with the folder's
 * flip-id takes its place and GSAP Flip expands it to fill the screen, then we navigate.
 * The case page starts under the same panel colour and wipes it away (case-page.ts),
 * so the folder appears to open into the page.
 * Reduced motion, modifier-clicks, or no JS: a normal link.
 */
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(Flip);

export function initFolders() {
  const folders = document.querySelectorAll<HTMLAnchorElement>('a[data-folder]');

  folders.forEach((folder) => {
    folder.addEventListener('click', (e) => {
      if (prefersReducedMotion() || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();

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
