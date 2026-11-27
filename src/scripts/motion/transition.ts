/**
 * Page transitions (CLAUDE.md §7.10). Between home and the case files a full-screen ink
 * panel wipes up with the next folio label, the browser loads the page underneath, and the
 * panel wipes away on arrival (~600ms each way).
 *
 * Implementation note: this is a GSAP wipe around normal page loads rather than Astro's
 * ClientRouter, so every page's scripts start fresh exactly as they do today.
 * Folder clicks keep their own Flip expansion (folders.ts). Reduced motion: plain navigation.
 */
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced-motion';

const KEY = 'page-wipe';

export function initTransitions() {
  const panel = document.querySelector<HTMLElement>('[data-wipe]');
  const labelEl = document.querySelector<HTMLElement>('[data-wipe-label]');
  if (!panel || !labelEl) return;
  const labels: Record<string, string> = JSON.parse(document.getElementById('wipe-labels')?.textContent || '{}');

  // Arriving: wipe the panel away
  if (document.documentElement.classList.contains('wipe-in')) {
    if (prefersReducedMotion()) {
      document.documentElement.classList.remove('wipe-in');
    } else {
      gsap.timeline({ onComplete: () => document.documentElement.classList.remove('wipe-in') })
        .to(labelEl, { opacity: 0, y: -12, duration: 0.25, ease: 'power2.in' }, 0.1)
        .to(panel, { yPercent: -100, duration: 0.6, ease: 'expo.inOut' }, 0.15)
        .set(panel, { yPercent: 0 });
    }
  }

  // Back/forward from the page cache: never leave the panel up
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) { document.documentElement.classList.remove('wipe-in', 'wipe-out'); gsap.set([panel, labelEl], { clearProps: 'all' }); }
  });

  const labelFor = (url: URL) => {
    const m = url.pathname.match(/\/files\/([^/]+)\/?$/);
    return (m && labels[m[1]]) || labels.home || '';
  };

  document.addEventListener('click', (e) => {
    if (prefersReducedMotion() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.dataset.folder !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol.startsWith('mailto')) return;
    if (url.pathname === location.pathname) return; // same page: let anchors scroll

    e.preventDefault();
    const label = labelFor(url);
    labelEl.textContent = label;
    document.documentElement.classList.add('wipe-out');
    try { sessionStorage.setItem(KEY, label); } catch {}
    gsap.timeline({ onComplete: () => { location.href = url.href; } })
      .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: 'expo.inOut' })
      .fromTo(labelEl, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'expo.out' }, 0.3);
  });
}
