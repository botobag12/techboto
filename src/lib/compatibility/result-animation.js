/**
 * Pure animation helpers for the compatibility result
 * (src/components/compatibility/CompatibilityResult.js).
 *
 * Kept free of React and the DOM (except the
 * `prefers-reduced-motion` check, which is guarded) so the
 * numbers can be unit-tested with the plain `node --test`
 * runner — see tests/result-animation.test.js. The component
 * itself is JSX and cannot be imported by that runner.
 */

/**
 * Ease-out cubic: fast at the start, gentle at the end — the
 * count-up feels quick without overshooting.
 * @param {number} t Progress from 0 to 1.
 * @returns {number} Eased progress from 0 to 1.
 */
export function easeOutCubic(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * The count-up value at one moment in time: the score counts from
 * 0 to its final value over `durationMs` (about 600ms in the
 * result). Pure — the component calls it from a
 * requestAnimationFrame tick.
 * @param {number} elapsedMs Milliseconds since the count-up started.
 * @param {number} durationMs Total count-up length in milliseconds.
 * @param {number} target The final fit score.
 * @returns {number} The score to display right now.
 */
export function countUpValue(elapsedMs, durationMs, target) {
  if (durationMs <= 0) return target;
  const t = Math.min(1, Math.max(0, elapsedMs / durationMs));
  return Math.round(target * easeOutCubic(t));
}

/**
 * Stagger delay for one per-feature row, so the table fades in
 * row by row instead of all at once. Capped so a long table does
 * not take forever to appear.
 * @param {number} index Zero-based row position.
 * @returns {number} Delay in milliseconds.
 */
export function featureRowDelay(index) {
  return Math.min(index * 50, 400);
}

/**
 * Whether the user prefers reduced motion. False outside a
 * browser (server render, unit tests) — animation only ever
 * enhances, never gates content.
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
