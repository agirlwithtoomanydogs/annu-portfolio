/**
 * Count the numbers inside a string up, keeping the surrounding text and decimals.
 * "₹8.3 Cr" → 0.0 … 8.3.  In "A → B", A holds still and B climbs from A.
 */
type Timeline = { to: (target: object, vars: object, position?: number | string) => unknown };

const NUM = /\d+(?:\.\d+)?/g;

export function countUp(el: HTMLElement, tl: Timeline, at: number | string, duration = 1.4) {
  // Keep the original: a re-run must not read a half-counted value.
  const template = (el.dataset.value ??= el.textContent ?? '');
  const matches = [...template.matchAll(NUM)];
  const targets = matches.map((m) => parseFloat(m[0]));
  const decimals = matches.map((m) => (m[0].split('.')[1] ?? '').length);
  const arrowAt = template.indexOf('→');
  const starts = matches.map((m, i) => {
    if (arrowAt === -1) return 0;
    return (m.index ?? 0) < arrowAt ? targets[i] : targets[i - 1] ?? 0;
  });

  const state = { p: 0 };
  const render = () => {
    let i = 0;
    el.textContent = template.replace(NUM, () => {
      const v = starts[i] + (targets[i] - starts[i]) * state.p;
      return v.toFixed(decimals[i++]);
    });
  };
  render();
  tl.to(state, { p: 1, duration, ease: 'expo.out', onUpdate: render }, at);
}
