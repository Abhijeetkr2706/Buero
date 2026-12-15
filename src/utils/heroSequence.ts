export interface DrawRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/**
 * Clamp a numeric value to [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Compute normalized scroll progress [0, 1] across a sticky scroll runway.
 * - rectTop === 0 -> 0 (start of sequence, Frame 1)
 * - rectTop === -(containerHeight - viewportHeight) -> 1 (final frame)
 * Reverses seamlessly when scrolling back upward.
 */
export function computeHeroScrollProgress(
  rectTop: number,
  containerHeight: number,
  viewportHeight: number,
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (scrollableDistance <= 0) {
    return 0;
  }
  return clamp(-rectTop / scrollableDistance, 0, 1);
}

/**
 * Map normalized progress [0, 1] to an exact zero-based frame index [0, totalFrames - 1].
 */
export function progressToFrameIndex(progress: number, totalFrames: number): number {
  if (totalFrames <= 1) return 0;
  const p = clamp(progress, 0, 1);
  return Math.round(p * (totalFrames - 1));
}

/**
 * Map normalized progress [0, 1] to a continuous floating-point frame index [0, totalFrames - 1].
 */
export function progressToFrameFloat(progress: number, totalFrames: number): number {
  if (totalFrames <= 1) return 0;
  return clamp(progress, 0, 1) * (totalFrames - 1);
}

/**
 * Compute an aspect-ratio-preserving centered draw rectangle inside the unobstructed
 * viewport area (below any sticky top header inset), ensuring zero stretching,
 * zero cropping, and zero distortion of the subject.
 */
export function computeContainedDrawRect(
  imgWidth: number,
  imgHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  topInset = 0,
): DrawRect {
  const safeTop = Math.max(0, Math.min(topInset, Math.max(0, canvasHeight - 1)));
  const availWidth = Math.max(1, canvasWidth);
  const availHeight = Math.max(1, canvasHeight - safeTop);

  if (imgWidth <= 0 || imgHeight <= 0) {
    return { dx: 0, dy: safeTop, dw: availWidth, dh: availHeight };
  }

  const imgAspect = imgWidth / imgHeight;
  const availAspect = availWidth / availHeight;

  let dw: number;
  let dh: number;

  if (availAspect >= imgAspect) {
    dh = availHeight;
    dw = dh * imgAspect;
  } else {
    dw = availWidth;
    dh = dw / imgAspect;
  }

  const dx = (availWidth - dw) / 2;
  const dy = safeTop + (availHeight - dh) / 2;

  return { dx, dy, dw, dh };
}

/**
 * Compute an aspect-ratio-preserving centered cover draw rectangle that fills 100%
 * of the viewport width and height (including behind a transparent overlaid navbar)
 * without any stretching or distortion.
 */
export function computeCoverDrawRect(
  imgWidth: number,
  imgHeight: number,
  canvasWidth: number,
  canvasHeight: number,
): DrawRect {
  const availWidth = Math.max(1, canvasWidth);
  const availHeight = Math.max(1, canvasHeight);

  if (imgWidth <= 0 || imgHeight <= 0) {
    return { dx: 0, dy: 0, dw: availWidth, dh: availHeight };
  }

  const imgAspect = imgWidth / imgHeight;
  const canvasAspect = availWidth / availHeight;

  let dw: number;
  let dh: number;

  if (canvasAspect >= imgAspect) {
    dw = availWidth;
    dh = dw / imgAspect;
  } else {
    dh = availHeight;
    dw = dh * imgAspect;
  }

  const dx = (availWidth - dw) / 2;
  const dy = (availHeight - dh) / 2;

  return { dx, dy, dw, dh };
}

export interface SourceCrop {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Frames 001–017 (zero-based indices 0..16) have a baked-in ~20px black film-gate
 * border and rounded corner mask on all four edges. Trim a uniform 2.4% inset on
 * those frames so the architectural imagery fills wide screens cleanly edge-to-edge
 * with zero black sidebars while keeping the exact 16:9 aspect ratio.
 */
export const FILM_GATE_FRAME_END_INDEX = 16;
const FILM_GATE_INSET_RATIO = 0.024;

export function computeFrameSourceCrop(
  frameIndex: number,
  imgWidth: number,
  imgHeight: number,
): SourceCrop {
  if (frameIndex >= 0 && frameIndex <= FILM_GATE_FRAME_END_INDEX) {
    const insetX = Math.round(imgWidth * FILM_GATE_INSET_RATIO);
    const insetY = Math.round(imgHeight * FILM_GATE_INSET_RATIO);
    return {
      sx: insetX,
      sy: insetY,
      sw: Math.max(1, imgWidth - insetX * 2),
      sh: Math.max(1, imgHeight - insetY * 2),
    };
  }
  return { sx: 0, sy: 0, sw: imgWidth, sh: imgHeight };
}

export interface ResponsiveHeroLayout {
  isPortrait: boolean;
  coverRect: DrawRect;
  foregroundRect: DrawRect;
}

/**
 * Compute responsive hero canvas geometry:
 * - Landscape / desktop: pure full-bleed edge-to-edge cover across 100vw x 100dvh.
 * - Portrait / mobile: keeps a full-bleed cover backdrop filling 100% of the mobile screen
 *   behind the navbar AND an uncropped, aspect-ratio-preserving full-width foreground rect
 *   so 100% of the 16:9 composition is visible without horizontal cropping or stretching.
 */
export function computeResponsiveHeroLayout(
  srcWidth: number,
  srcHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  topInset = 0,
): ResponsiveHeroLayout {
  const coverRect = computeCoverDrawRect(srcWidth, srcHeight, canvasWidth, canvasHeight);
  const isPortrait = canvasHeight > canvasWidth;

  if (!isPortrait) {
    return {
      isPortrait: false,
      coverRect,
      foregroundRect: coverRect,
    };
  }

  const foregroundRect = computeContainedDrawRect(
    srcWidth,
    srcHeight,
    canvasWidth,
    canvasHeight,
    topInset,
  );

  return {
    isPortrait: true,
    coverRect,
    foregroundRect,
  };
}

export interface PortraitWarpStrip {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/**
 * Compute smooth center-preserving vertical warp strength [0, 0.72] for filling a tall
 * portrait mobile screen edge-to-edge without trimming any portion of the image.
 * Setting s = stretchRatio - 1 preserves exact 1:1 undistorted proportions at the focal center
 * for native 9:16 portrait assets on tall 9:19.5 / 9:20 phones.
 */
export function computePortraitWarpStrength(
  srcWidth: number,
  srcHeight: number,
  canvasWidth: number,
  canvasHeight: number,
): number {
  if (srcWidth <= 0 || srcHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return 0;
  }
  const srcAspect = srcWidth / srcHeight;
  const canvasAspect = canvasWidth / canvasHeight;
  if (canvasAspect >= srcAspect) return 0;
  const stretchRatio = srcAspect / canvasAspect;
  return clamp(stretchRatio - 1, 0, 0.72);
}

/**
 * Smooth, strictly monotonic mapping from normalized destination Y `t in [0, 1]`
 * to normalized source Y `u in [0, 1]`. Preserves natural proportions in the focal
 * center while seamlessly extending upper/lower architectural sky and floor zones.
 */
export function mapPortraitVerticalRatio(t: number, strength: number): number {
  const clampedT = clamp(t, 0, 1);
  const s = clamp(strength, 0, 0.92);
  return clamp(clampedT - (s * Math.sin(2 * Math.PI * clampedT)) / (2 * Math.PI), 0, 1);
}

/**
 * Partition a full-width, full-height portrait canvas into contiguous horizontal
 * projection strips that map 100% of `crop` (zero horizontal or vertical trimming)
 * across 100% of `[0..canvasWidth] x [0..canvasHeight]` with zero blur bars or seams.
 */
export function buildPortraitWarpStrips(
  crop: SourceCrop,
  canvasWidth: number,
  canvasHeight: number,
  stripCount = 96,
  strength?: number,
): PortraitWarpStrip[] {
  const count = Math.max(1, Math.floor(stripCount));
  const effectiveStrength =
    strength ?? computePortraitWarpStrength(crop.sw, crop.sh, canvasWidth, canvasHeight);
  const strips: PortraitWarpStrip[] = [];

  for (let i = 0; i < count; i++) {
    const t0 = i / count;
    const t1 = (i + 1) / count;
    const u0 = mapPortraitVerticalRatio(t0, effectiveStrength);
    const u1 = mapPortraitVerticalRatio(t1, effectiveStrength);

    const dy = t0 * canvasHeight;
    const nextDy = t1 * canvasHeight;
    const dh = i < count - 1 ? nextDy - dy + 0.75 : canvasHeight - dy;

    const sy = crop.sy + u0 * crop.sh;
    const sh = Math.max(0.5, (u1 - u0) * crop.sh);

    strips.push({
      sx: crop.sx,
      sy,
      sw: crop.sw,
      sh,
      dx: 0,
      dy,
      dw: canvasWidth,
      dh,
    });
  }

  return strips;
}

export interface MobileChapterBlend {
  fromIndex: number;
  toIndex: number;
  blendAlpha: number;
  activeIndex: number;
}

/**
 * Compute smooth scroll-linked cross-dissolve blend across vertical portrait hero chapters.
 * Holds each keyframe crisply before smoothly easing (`smoothstep`) into the next chapter.
 */
export function computeMobileChapterBlend(
  progress: number,
  totalChapters: number,
): MobileChapterBlend {
  if (totalChapters <= 1) {
    return { fromIndex: 0, toIndex: 0, blendAlpha: 0, activeIndex: 0 };
  }

  const p = clamp(progress, 0, 1);
  const maxIndex = totalChapters - 1;
  const scaled = p * maxIndex;
  const fromIndex = Math.min(maxIndex, Math.floor(scaled));
  const toIndex = Math.min(maxIndex, fromIndex + 1);

  if (fromIndex === toIndex) {
    return { fromIndex, toIndex, blendAlpha: 0, activeIndex: fromIndex };
  }

  const localT = scaled - fromIndex;
  // Crisp hold plateau near each keyframe, smooth cross-dissolve in the middle 64%
  const raw = clamp((localT - 0.18) / 0.64, 0, 1);
  const blendAlpha = raw * raw * (3 - 2 * raw);
  const activeIndex = blendAlpha >= 0.5 ? toIndex : fromIndex;

  return { fromIndex, toIndex, blendAlpha, activeIndex };
}

/**
 * Use direct frame-by-frame scroll scrubbing on mobile whenever a full sequence (> 12 frames)
 * is provided in /public/assets/mobile-frames/; fall back to smooth keyframe cross-dissolve
 * when only a few still chapters are present.
 */
export const MOBILE_SEQUENCE_THRESHOLD = 12;

export function shouldUseMobileFrameSequence(frameCount: number): boolean {
  return frameCount > MOBILE_SEQUENCE_THRESHOLD;
}

/**
 * Build a progressive multi-pass preload order covering all frame indices [0..totalFrames-1]
 * exactly once. Prioritizes frame 0, then evenly spaced keyframes (stride 8 -> 4 -> 2 -> 1),
 * plus the final frame early so rapid scrubbing always has a close loaded frame ready.
 */
export function buildPreloadOrder(totalFrames: number): number[] {
  if (totalFrames <= 0) return [];
  const seen = new Uint8Array(totalFrames);
  const order: number[] = [];

  const push = (index: number) => {
    if (index >= 0 && index < totalFrames && seen[index] === 0) {
      seen[index] = 1;
      order.push(index);
    }
  };

  push(0);
  push(totalFrames - 1);

  for (const stride of [8, 4, 2, 1]) {
    for (let i = 0; i < totalFrames; i += stride) {
      push(i);
    }
  }

  return order;
}

/**
 * Find the nearest loaded frame index to `targetIndex` so canvas rendering never
 * flashes blank if the user scrubs ahead of decoding. Returns -1 if no frame is loaded.
 */
export function findNearestLoadedFrame(
  targetIndex: number,
  loadedFlags: Uint8Array,
): number {
  const total = loadedFlags.length;
  if (total === 0) return -1;

  const clamped = clamp(Math.round(targetIndex), 0, total - 1);
  if (loadedFlags[clamped] === 1) return clamped;

  for (let offset = 1; offset < total; offset++) {
    const prev = clamped - offset;
    if (prev >= 0 && loadedFlags[prev] === 1) return prev;
    const next = clamped + offset;
    if (next < total && loadedFlags[next] === 1) return next;
  }

  return -1;
}
