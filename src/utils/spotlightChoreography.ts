export function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start), 0, 1);
}

export function easeOutCubic(t: number): number {
  const u = clamp(t);
  return 1 - Math.pow(1 - u, 3);
}

export function easeOutQuart(t: number): number {
  const u = clamp(t);
  return 1 - Math.pow(1 - u, 4);
}

export function easeInOutCubic(t: number): number {
  const u = clamp(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeOutBack(t: number, s = 1.15): number {
  const u = clamp(t);
  return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
}

export interface CapDropState {
  visible: boolean;
  /** Cap vertical offset in bottle-height units (0 = seated on collar) */
  liftUnits: number;
  /** 0..1 progress of cap seating */
  progress: number;
}

/**
 * Act 01 (0 <= T <= 1):
 * The matte-black BEURO cap drops from above and seats onto the atomizer collar
 * with a calibrated easeOutBack overshoot (s = 1.15).
 */
export function computeCapDropState(T: number): CapDropState {
  if (T < 0.08) {
    return { visible: false, liftUnits: 0.92, progress: 0 };
  }
  const p = seg(T, 0.12, 0.74);
  const eased = easeOutBack(p, 1.15);
  const liftUnits = Math.max(-0.02, (1 - eased) * 0.82);
  return {
    visible: true,
    liftUnits: p >= 1 ? 0 : liftUnits,
    progress: p,
  };
}

export interface CenterBottlePose {
  /** Vertical offset in normalized stage space (-0.5..0.5) */
  yNorm: number;
  /** Scale multiplier relative to base bottle size */
  scale: number;
  /** Z tilt in degrees (0 upright -> -15 orbit -> 0 carousel) */
  tiltDeg: number;
  /** Subtle ambient Y angle during acts 1 & 2 */
  baseYawRad: number;
}

/**
 * Continuous pose curve across Act 01 (Cap Drop) -> Act 02 (Orbit) -> Act 03 (Carousel).
 */
export function computeCenterBottlePose(T: number): CenterBottlePose {
  // Act 1 -> Act 2: subtle shrink & graceful -15 deg architectural tilt
  const toOrbit = easeInOutCubic(seg(T, 0.92, 1.42));
  // Act 2 -> Act 3: straighten back to 0 deg for the dark carousel stage
  const toCarousel = easeInOutCubic(seg(T, 2.08, 2.65));

  const yOrbit = lerp(0.0, 0.04, toOrbit);
  const yNorm = lerp(yOrbit, 0.05, toCarousel);

  const scaleOrbit = lerp(1.0, 0.88, toOrbit);
  const scale = lerp(scaleOrbit, 0.84, toCarousel);

  const tiltOrbit = lerp(0, -15, toOrbit);
  const tiltDeg = lerp(tiltOrbit, 0, toCarousel);

  const yawOrbit = lerp(-0.18, 0.14, toOrbit);
  const baseYawRad = lerp(yawOrbit, 0, toCarousel);

  return { yNorm, scale, tiltDeg, baseYawRad };
}

export interface CarouselBottleTransform {
  /** Horizontal offset as a fraction of viewport width */
  xFraction: number;
  /** Scale multiplier relative to carousel center bottle */
  scale: number;
  /** Vertical drop relative to carousel center */
  yDrop: number;
  /** Outward lean in degrees */
  tiltDeg: number;
  /** Dimming multiplier (0.28..1.0) */
  brightness: number;
  /** Y rotation in radians (includes full 360-deg glide spin + inward turn) */
  yawRad: number;
  /** Opacity / visibility factor (0..1) */
  opacity: number;
}

const DESKTOP_SLOTS = [0, 0.23, 0.40, 0.54] as const;
const MOBILE_SLOTS = [0, 0.38, 0.66, 0.9] as const;
const SLOT_SCALES = [1.0, 0.70, 0.56, 0.48] as const;

function sampleLookup(table: readonly number[], dist: number): number {
  const clamped = Math.max(0, Math.min(table.length - 1, dist));
  const lo = Math.floor(clamped);
  const hi = Math.min(table.length - 1, lo + 1);
  return lerp(table[lo], table[hi], clamped - lo);
}

/**
 * Exact KALAPA-style 3D carousel transform for bottle `index` given continuous
 * carousel position `pos` (e.g. 0, 1, 2), carousel entry factor `entryT` (0..1),
 * and current glide fraction `glideFrac` (0..1, 0 when settled).
 */
export function computeCarouselBottleTransform(
  index: number,
  pos: number,
  entryT: number,
  glideFrac: number,
  isMobile = false,
): CarouselBottleTransform {
  // Wrap relative index symmetrically across the 3-bottle ring so one bottle sits left and one sits right
  let d = index - pos;
  while (d > 1.5) d -= 3;
  while (d < -1.5) d += 3;

  const absD = Math.abs(d);
  const signD = d === 0 ? 0 : d > 0 ? 1 : -1;

  const slots = isMobile ? MOBILE_SLOTS : DESKTOP_SLOTS;
  const baseSlotX = signD * sampleLookup(slots, absD);
  const scale = sampleLookup(SLOT_SCALES, absD);

  // Side bottles glide in smoothly from their outward flanks during Orbit -> Carousel handoff
  const isInitialHeroBottle = index === 0;
  const staggeredEntry = isInitialHeroBottle
    ? 1
    : easeOutQuart(clamp(entryT * 1.25 - 0.1 * (index - 1), 0, 1));

  const slideInOffset = isInitialHeroBottle ? 0 : signD * (1 - staggeredEntry) * 0.42;
  const entrySpin = isInitialHeroBottle ? 0 : signD * (1 - staggeredEntry) * Math.PI * 2;

  // Full 360-degree revolution while gliding between carousel items
  const glideSpin = glideFrac > 0.001 && glideFrac < 0.999
    ? -Math.PI * 2 * (1 - easeOutQuart(glideFrac))
    : 0;

  // Outward lean: left bottle leans left (+deg), right bottle leans right (-deg)
  let tiltDeg = signD === 0 ? 0 : -signD * (12 * Math.min(absD, 1) + 2.5 * Math.max(absD - 1, 0));

  // Center bottle subtle damped settling sway
  if (absD < 0.5 && glideFrac > 0.001 && glideFrac < 0.999) {
    tiltDeg += Math.sin(Math.PI * 2 * glideFrac) * (1 - glideFrac) * 5;
  }
  if (Object.is(tiltDeg, -0)) tiltDeg = 0;

  // Gentle dimming/receding on side bottles so active center bottle commands focus
  const brightness = Math.max(
    0.34,
    lerp(1.0, 0.44, clamp(absD, 0, 1)) - 0.06 * Math.max(absD - 1, 0),
  );

  // Subtle inward angle on resting side bottles
  const inwardTurn = -clamp(d * 0.24, -0.5, 0.5);

  const sideOpacity = isInitialHeroBottle ? 1 : staggeredEntry * lerp(1.0, 0.84, clamp(absD, 0, 1));

  return {
    xFraction: baseSlotX + slideInOffset,
    scale,
    yDrop: (1 - scale) * 0.08,
    tiltDeg,
    brightness,
    yawRad: glideSpin + entrySpin + inwardTurn,
    opacity: sideOpacity,
  };
}

/**
 * Square-pixel dark dissolve progress between Act 02 (Orbit) and Act 03 (Carousel).
 */
export function computeDarkDissolveProgress(T: number): number {
  return easeInOutCubic(seg(T, 1.98, 2.38));
}

/**
 * Park-Miller PRNG (seed = 7) radial + dithered threshold table for the
 * signature square-pixel dissolve canvas.
 */
export function buildPixelDissolveThresholds(
  cols: number,
  rows: number,
  centerCol = cols / 2,
  centerRow = rows / 2,
): Float32Array {
  const total = Math.max(0, cols * rows);
  const thresholds = new Float32Array(total);
  if (total === 0) return thresholds;

  const maxDist = Math.hypot(
    Math.max(centerCol, cols - centerCol),
    Math.max(centerRow, rows - centerRow),
  ) || 1;

  let seed = 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      seed = (seed * 16807) % 2147483647;
      const rand = (seed - 1) / 2147483646;
      const dist = Math.hypot(c + 0.5 - centerCol, r + 0.5 - centerRow) / maxDist;
      thresholds[r * cols + c] = 0.6 * dist + 0.4 * rand;
    }
  }
  return thresholds;
}

export function getActIndexFromT(T: number): 0 | 1 | 2 {
  if (T < 1.05) return 0;
  if (T < 2.15) return 1;
  return 2;
}
