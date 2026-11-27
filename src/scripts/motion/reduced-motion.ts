/**
 * Single source of truth for prefers-reduced-motion.
 * Every motion module checks this and degrades to simple opacity fades (§8).
 */
const query = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

export function prefersReducedMotion(): boolean {
  return query?.matches ?? false;
}

/** Run `cb` whenever the user's preference changes (e.g. toggled in OS settings). */
export function onReducedMotionChange(cb: (reduced: boolean) => void): void {
  query?.addEventListener('change', (e) => cb(e.matches));
}
