// Single requestAnimationFrame clock for story animations; removing tween keys snaps to the end state.
export const EASE = {
  linear: (p) => p,
  in: (p) => p * p * p,
  out: (p) => 1 - (1 - p) ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
};
const clamp = (p) => Math.min(1, Math.max(0, p));
// Progress 0 → 1 of a phase that starts at `start` ms and lasts `ms`, eased.
export const phase = (t, start, ms, ease = 'linear') => EASE[ease](ms > 0 ? clamp((t - start) / ms) : 1);

export function createClock(values, onFrame) {
  const tweens = new Set();
  let raf = 0;
  function tick(now) {
    raf = 0;
    for (const tw of [...tweens]) {
      const t = Math.min(tw.ms, Math.max(0, now - tw.t0));
      tw.frame(t, values);
      if (t >= tw.ms) {
        tweens.delete(tw);
        tw.keys.forEach((k) => delete values[k]);
        tw.done?.();
      }
    }
    onFrame();
    if (tweens.size) raf = requestAnimationFrame(tick);
  }
  return {
    // Start a tween; its first values are set now, so the next render already shows its start.
    run(tw) {
      tw.t0 = performance.now();
      tw.frame(0, values);
      tweens.add(tw);
      if (!raf) raf = requestAnimationFrame(tick);
    },
    cancel() {
      tweens.clear();
      cancelAnimationFrame(raf);
      raf = 0;
      Object.keys(values).forEach((k) => delete values[k]);
    },
    get running() { return tweens.size > 0; },
  };
}
