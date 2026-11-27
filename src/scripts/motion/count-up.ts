/**
 * Count the numbers inside a string up, keeping the surrounding text and decimals.
 * "₹8.3 Cr" → 0.0 … 8.3.  In "A → B", A holds still and B climbs from A;
 * longer chains like "20 → 100 → 200" count each number up from 0.
 */
type Timeline = { to: (target: object, vars: object, position?: number | string) => unknown };

const NUM = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;

export function countUp(el: HTMLElement, tl: Timeline, at: number | string, duration = 1.4) {
  // Keep the original: a re-run must not read a half-counted value.
  const template = (el.dataset.value ??= el.textContent ?? '');
  const matches = [...template.matchAll(NUM)];
  const targets = matches.map((m) => parseFloat(m[0].replace(/,/g, '')));
  const grouped = matches.map((m) => m[0].includes(','));
  const decimals = matches.map((m) => (m[0].split('.')[1] ?? '').length);
  const arrowAt = template.indexOf('→');
  const starts = matches.map((m, i) => {
    // Only a simple "A → B" climbs from A; longer chains (20 → 100 → 200) each count from 0.
    if (arrowAt === -1 || matches.length !== 2) return 0;
    return (m.index ?? 0) < arrowAt ? targets[i] : targets[i - 1] ?? 0;
  });

  const state = { p: 0 };
  const render = () => {
    let i = 0;
    el.textContent = template.replace(NUM, () => {
      const v = starts[i] + (targets[i] - starts[i]) * state.p;
      const d = decimals[i];
      const out = grouped[i]
        ? v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
        : v.toFixed(d);
      i++;
      return out;
    });
  };
  render();
  tl.to(state, { p: 1, duration, ease: 'expo.out', onUpdate: render }, at);
}
