import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_FRAMES, HERO_FRAME_COUNT } from '../data/heroFrames';
import { MOBILE_HERO_FRAMES, MOBILE_HERO_FRAME_COUNT } from '../data/mobileHeroFrames';
import {
  buildPortraitWarpStrips,
  buildPreloadOrder,
  computeContainedDrawRect,
  computeCoverDrawRect,
  computeFrameSourceCrop,
  computeHeroScrollProgress,
  computeMobileChapterBlend,
  computePortraitWarpStrength,
  computeResponsiveHeroLayout,
  findNearestLoadedFrame,
  mapPortraitVerticalRatio,
  progressToFrameIndex,
  shouldUseMobileFrameSequence,
} from './heroSequence';

test('HERO_FRAMES contains all 130 frames in strict ascending numerical order', () => {
  assert.equal(HERO_FRAME_COUNT, 130);
  assert.equal(HERO_FRAMES.length, 130);

  for (let i = 0; i < HERO_FRAMES.length; i++) {
    const expectedNum = String(i + 1).padStart(3, '0');
    assert.match(
      HERO_FRAMES[i],
      new RegExp(`^/assets/aistudio/ezgif-frame-${expectedNum}_[a-f0-9]+\\.jpg$`),
      `Frame at index ${i} should be ezgif-frame-${expectedNum}`,
    );
  }
});

test('MOBILE_HERO_FRAMES points to the dedicated /assets/mobile-frames/ folder and sequence threshold works', () => {
  assert.equal(MOBILE_HERO_FRAME_COUNT, 5);
  assert.equal(MOBILE_HERO_FRAMES.length, 5);
  for (let i = 0; i < MOBILE_HERO_FRAMES.length; i++) {
    const expectedNum = String(i + 1).padStart(3, '0');
    assert.equal(MOBILE_HERO_FRAMES[i], `/assets/mobile-frames/mobile-frame-${expectedNum}.jpg`);
  }
  assert.equal(shouldUseMobileFrameSequence(5), false);
  assert.equal(shouldUseMobileFrameSequence(12), false);
  assert.equal(shouldUseMobileFrameSequence(13), true);
  assert.equal(shouldUseMobileFrameSequence(130), true);
});

test('computeHeroScrollProgress maps runway bounds cleanly and reverses smoothly', () => {
  const containerHeight = 4500;
  const viewportHeight = 900; // scrollable = 3600

  // Above or at start -> 0
  assert.equal(computeHeroScrollProgress(120, containerHeight, viewportHeight), 0);
  assert.equal(computeHeroScrollProgress(0, containerHeight, viewportHeight), 0);

  // Midpoint -> 0.5
  assert.equal(computeHeroScrollProgress(-1800, containerHeight, viewportHeight), 0.5);

  // End and beyond -> 1
  assert.equal(computeHeroScrollProgress(-3600, containerHeight, viewportHeight), 1);
  assert.equal(computeHeroScrollProgress(-4200, containerHeight, viewportHeight), 1);

  // Reverse scroll returns exact earlier progress
  assert.equal(computeHeroScrollProgress(-900, containerHeight, viewportHeight), 0.25);
});

test('progressToFrameIndex reaches exact start and end frames monotonically', () => {
  assert.equal(progressToFrameIndex(0, HERO_FRAME_COUNT), 0);
  assert.equal(progressToFrameIndex(1, HERO_FRAME_COUNT), HERO_FRAME_COUNT - 1);

  let prev = -1;
  for (let step = 0; step <= 260; step++) {
    const idx = progressToFrameIndex(step / 260, HERO_FRAME_COUNT);
    assert.ok(idx >= prev, `Expected monotonic frame progression at step ${step}`);
    assert.ok(idx >= 0 && idx < HERO_FRAME_COUNT);
    prev = idx;
  }
});

test('computeContainedDrawRect preserves exact 16:9 aspect ratio with zero clipping', () => {
  // Desktop 1440x900 with 64px sticky header
  const desktop = computeContainedDrawRect(1920, 1080, 1440, 900, 64);
  assert.ok(Math.abs(desktop.dw / desktop.dh - 16 / 9) < 1e-6);
  assert.equal(desktop.dw, 1440);
  assert.equal(desktop.dh, 810);
  assert.equal(desktop.dx, 0);
  assert.equal(desktop.dy, 64 + (836 - 810) / 2);
  assert.ok(desktop.dy >= 64);
  assert.ok(desktop.dy + desktop.dh <= 900);

  // Mobile 390x844 with 64px sticky header
  const mobile = computeContainedDrawRect(1920, 1080, 390, 844, 64);
  assert.ok(Math.abs(mobile.dw / mobile.dh - 16 / 9) < 1e-6);
  assert.equal(mobile.dw, 390);
  assert.ok(mobile.dy >= 64);
  assert.ok(mobile.dy + mobile.dh <= 844);

  // Ultrawide 2560x900 with 64px header -> height constrained, centered horizontally
  const ultrawide = computeContainedDrawRect(1920, 1080, 2560, 900, 64);
  assert.ok(Math.abs(ultrawide.dw / ultrawide.dh - 16 / 9) < 1e-6);
  assert.equal(ultrawide.dh, 836);
  assert.ok(ultrawide.dx > 0);
  assert.equal(ultrawide.dy, 64);
});

test('computeCoverDrawRect covers full viewport length and breadth while preserving exact 16:9 aspect ratio', () => {
  // Desktop 1440x900
  const desktop = computeCoverDrawRect(1920, 1080, 1440, 900);
  assert.ok(Math.abs(desktop.dw / desktop.dh - 16 / 9) < 1e-6);
  assert.equal(desktop.dh, 900);
  assert.ok(desktop.dw >= 1440);
  assert.equal(desktop.dy, 0);
  assert.equal(desktop.dx, (1440 - desktop.dw) / 2);

  // Ultrawide 2560x900
  const ultrawide = computeCoverDrawRect(1920, 1080, 2560, 900);
  assert.ok(Math.abs(ultrawide.dw / ultrawide.dh - 16 / 9) < 1e-6);
  assert.equal(ultrawide.dw, 2560);
  assert.ok(ultrawide.dh >= 900);
  assert.equal(ultrawide.dx, 0);

  // Mobile 390x844
  const mobile = computeCoverDrawRect(1920, 1080, 390, 844);
  assert.ok(Math.abs(mobile.dw / mobile.dh - 16 / 9) < 1e-6);
  assert.equal(mobile.dh, 844);
  assert.ok(mobile.dw >= 390);
});

test('computeFrameSourceCrop trims baked-in film borders on frames 0..16 and keeps frames 17..129 intact', () => {
  const f1 = computeFrameSourceCrop(0, 1920, 1080);
  assert.ok(f1.sx >= 40, 'Should trim past the 20px left border and rounded corners');
  assert.ok(f1.sy >= 20, 'Should trim past the top film gate border');
  assert.ok(Math.abs(f1.sw / f1.sh - 16 / 9) < 0.01);

  const f17 = computeFrameSourceCrop(16, 1920, 1080);
  assert.deepEqual(f17, f1);

  const f18 = computeFrameSourceCrop(17, 1920, 1080);
  assert.deepEqual(f18, { sx: 0, sy: 0, sw: 1920, sh: 1080 });

  const f130 = computeFrameSourceCrop(129, 1920, 1080);
  assert.deepEqual(f130, { sx: 0, sy: 0, sw: 1920, sh: 1080 });
});

test('computeResponsiveHeroLayout and portrait warp fill tall phones with exact 1:1 center proportions and zero trimming', () => {
  const desktop = computeResponsiveHeroLayout(1920, 1080, 1440, 900, 0);
  assert.equal(desktop.isPortrait, false);
  assert.deepEqual(desktop.foregroundRect, desktop.coverRect);
  assert.equal(desktop.coverRect.dh, 900);
  assert.ok(desktop.coverRect.dw >= 1440);

  const mobile = computeResponsiveHeroLayout(768, 1376, 390, 844, 64);
  assert.equal(mobile.isPortrait, true);
  assert.equal(mobile.coverRect.dh, 844);
  assert.equal(mobile.coverRect.dy, 0);

  // Native 9:16 portrait asset (768x1376) on 390x844 phone -> strength = stretchRatio - 1 (~0.208)
  const strength = computePortraitWarpStrength(768, 1376, 390, 844);
  const expectedStretch = (768 / 1376) / (390 / 844);
  assert.ok(Math.abs(strength - (expectedStretch - 1)) < 1e-6);
  assert.equal(mapPortraitVerticalRatio(0, strength), 0);
  assert.ok(Math.abs(mapPortraitVerticalRatio(0.5, strength) - 0.5) < 1e-6);
  assert.equal(mapPortraitVerticalRatio(1, strength), 1);

  const strips = buildPortraitWarpStrips({ sx: 0, sy: 0, sw: 768, sh: 1376 }, 390, 844, 64, strength);
  assert.equal(strips.length, 64);
  assert.equal(strips[0].dx, 0);
  assert.equal(strips[0].dw, 390);
  assert.equal(strips[0].sx, 0);
  assert.equal(strips[0].sw, 768);
  assert.equal(strips[0].dy, 0);
  assert.equal(strips[0].sy, 0);
  const last = strips[strips.length - 1];
  assert.ok(Math.abs(last.dy + last.dh - 844) < 1e-6);
  assert.ok(Math.abs(last.sy + last.sh - 1376) < 1e-6);
});

test('computeMobileChapterBlend smoothly cross-dissolves through all 5 portrait acts and reverses cleanly', () => {
  const start = computeMobileChapterBlend(0, MOBILE_HERO_FRAME_COUNT);
  assert.deepEqual(start, { fromIndex: 0, toIndex: 1, blendAlpha: 0, activeIndex: 0 });

  const midFirstTransition = computeMobileChapterBlend(0.125, MOBILE_HERO_FRAME_COUNT);
  assert.equal(midFirstTransition.fromIndex, 0);
  assert.equal(midFirstTransition.toIndex, 1);
  assert.ok(Math.abs(midFirstTransition.blendAlpha - 0.5) < 1e-6);

  const act3Exact = computeMobileChapterBlend(0.5, MOBILE_HERO_FRAME_COUNT);
  assert.equal(act3Exact.fromIndex, 2);
  assert.equal(act3Exact.blendAlpha, 0);
  assert.equal(act3Exact.activeIndex, 2);

  const end = computeMobileChapterBlend(1, MOBILE_HERO_FRAME_COUNT);
  assert.deepEqual(end, { fromIndex: 4, toIndex: 4, blendAlpha: 0, activeIndex: 4 });

  // Monotonic progression across 100 steps
  let prevActive = 0;
  for (let i = 0; i <= 100; i++) {
    const b = computeMobileChapterBlend(i / 100, MOBILE_HERO_FRAME_COUNT);
    assert.ok(b.activeIndex >= prevActive);
    assert.ok(b.blendAlpha >= 0 && b.blendAlpha <= 1);
    prevActive = b.activeIndex;
  }
});

test('buildPreloadOrder covers every frame exactly once starting with frame 0', () => {
  const order = buildPreloadOrder(HERO_FRAME_COUNT);
  assert.equal(order.length, HERO_FRAME_COUNT);
  assert.equal(order[0], 0);
  assert.equal(order[1], HERO_FRAME_COUNT - 1);

  const unique = new Set(order);
  assert.equal(unique.size, HERO_FRAME_COUNT);
  for (let i = 0; i < HERO_FRAME_COUNT; i++) {
    assert.ok(unique.has(i), `Preload order missing frame ${i}`);
  }
});

test('findNearestLoadedFrame never returns unloaded frames and avoids blanks', () => {
  const flags = new Uint8Array(10);
  assert.equal(findNearestLoadedFrame(5, flags), -1);

  flags[0] = 1;
  flags[8] = 1;
  assert.equal(findNearestLoadedFrame(0, flags), 0);
  assert.equal(findNearestLoadedFrame(2, flags), 0);
  assert.equal(findNearestLoadedFrame(6, flags), 8);
  assert.equal(findNearestLoadedFrame(9, flags), 8);
});
