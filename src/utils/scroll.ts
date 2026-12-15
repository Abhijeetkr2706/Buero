export interface PedestalTransform {
  bottleY: number;
  bottleScale: number;
  pedestalY: number;
  glintPosition: number; // -100 to 100 percentage sweep across glass
  shadowScale: number;
  shadowOpacity: number;
  focusWeight: number; // 0 to 1 indicating prominence at current scroll progress
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes deterministic, reversible scroll-driven transforms for the three
 * Project 01 Office perfume pedestals. Scrolling downward elevates each bottle
 * in an architectural wave and sweeps specular light across the glass; scrolling
 * upward reverses the motion identically.
 */
export function computeOfficePedestalTransform(
  rawProgress: number,
  index: 0 | 1 | 2,
): PedestalTransform {
  const p = clamp01(rawProgress);

  // Focus peaks for each bottle across the scroll stage (0.2, 0.5, 0.8)
  const focusCenter = index === 0 ? 0.22 : index === 1 ? 0.5 : 0.78;
  const distance = Math.abs(p - focusCenter);
  const focusWeight = clamp01(1 - distance / 0.38);

  // Smooth entry lift + focus float (zero layout thrash: transform-only values)
  const entryLift = (1 - clamp01(p * 2.2 - index * 0.14)) * 28;
  const focusLift = focusWeight * -14;
  const bottleY = Number((entryLift + focusLift).toFixed(2));

  const pedestalY = Number(((1 - clamp01(p * 2 - index * 0.1)) * 18).toFixed(2));
  const bottleScale = Number((0.97 + focusWeight * 0.065).toFixed(4));

  // Glass specular highlight sweeps smoothly from left (-60%) to right (+60%)
  const glintPosition = Number((-55 + p * 110 + (index - 1) * 14).toFixed(2));

  // Shadow compresses and softens subtly as the bottle elevates
  const shadowScale = Number((1 - focusWeight * 0.12).toFixed(3));
  const shadowOpacity = Number((0.55 - focusWeight * 0.16).toFixed(3));

  return {
    bottleY,
    bottleScale,
    pedestalY,
    glintPosition,
    shadowScale,
    shadowOpacity,
    focusWeight: Number(focusWeight.toFixed(3)),
  };
}

/**
 * Returns which of the 3 Office bottles is currently most prominent for a
 * given normalized scroll progress [0, 1].
 */
export function getActiveOfficeIndexForScroll(rawProgress: number): 0 | 1 | 2 {
  const p = clamp01(rawProgress);
  if (p < 0.36) return 0;
  if (p < 0.66) return 1;
  return 2;
}
