import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPixelDissolveThresholds,
  computeCapDropState,
  computeCarouselBottleTransform,
  computeCenterBottlePose,
  computeDarkDissolveProgress,
  easeOutBack,
  getActIndexFromT,
} from './spotlightChoreography';

test('cap drop stays hidden initially, descends with easeOutBack overshoot, and seats flush at 0', () => {
  const initial = computeCapDropState(0);
  assert.equal(initial.visible, false);

  const mid = computeCapDropState(0.22);
  assert.equal(mid.visible, true);
  assert.ok(mid.liftUnits > 0.25, 'cap should still be descending at early-mid progress');

  // easeOutBack exceeds 1 briefly near the end of the drop before settling to 1
  assert.ok(easeOutBack(0.75, 1.15) > 1.0, 'easeOutBack should overshoot past 1.0');

  const seated = computeCapDropState(1.0);
  assert.equal(seated.visible, true);
  assert.equal(seated.liftUnits, 0);
});

test('bottle pose transitions smoothly from upright (0 deg) -> orbit (-15 deg) -> carousel (0 deg)', () => {
  const act1 = computeCenterBottlePose(0.5);
  assert.equal(act1.tiltDeg, 0);
  assert.equal(act1.scale, 1);

  const act2 = computeCenterBottlePose(1.65);
  assert.equal(act2.tiltDeg, -15);
  assert.ok(act2.scale < 1);

  const act3 = computeCenterBottlePose(2.9);
  assert.equal(act3.tiltDeg, 0);
});

test('carousel transforms lean side bottles outward, dim them, and perform full 360-deg spin during glides', () => {
  const centerSettled = computeCarouselBottleTransform(0, 0, 1, 0, false);
  const rightSettled = computeCarouselBottleTransform(1, 0, 1, 0, false);
  const leftWrapped = computeCarouselBottleTransform(2, 0, 1, 0, false);

  assert.equal(centerSettled.xFraction, 0);
  assert.equal(centerSettled.scale, 1);
  assert.equal(centerSettled.brightness, 1);
  assert.equal(centerSettled.tiltDeg, 0);

  assert.ok(rightSettled.xFraction > 0.2, 'right bottle sits to the right');
  assert.ok(rightSettled.tiltDeg < -10, 'right bottle leans right (negative Z deg)');
  assert.ok(rightSettled.brightness < 0.55, 'side bottles gently dim');

  assert.ok(leftWrapped.xFraction < -0.2, 'third bottle wraps symmetrically to the left flank');
  assert.ok(leftWrapped.tiltDeg > 10, 'left bottle leans left (positive Z deg)');

  const midGlide = computeCarouselBottleTransform(1, 0.5, 1, 0.35, false);
  assert.ok(Math.abs(midGlide.yawRad) > 0.5, 'gliding bottle rotates dynamically around Y');
});

test('dark pixel dissolve ramps cleanly from 0 to 1 over Act 2 -> Act 3 boundary', () => {
  assert.equal(computeDarkDissolveProgress(1.8), 0);
  const mid = computeDarkDissolveProgress(2.18);
  assert.ok(mid > 0.3 && mid < 0.7);
  assert.equal(computeDarkDissolveProgress(2.5), 1);

  assert.equal(getActIndexFromT(0.5), 0);
  assert.equal(getActIndexFromT(1.5), 1);
  assert.equal(getActIndexFromT(2.6), 2);
});

test('Park-Miller square-pixel dissolve grid is deterministic and radiates outward from center', () => {
  const g1 = buildPixelDissolveThresholds(20, 12, 10, 6);
  const g2 = buildPixelDissolveThresholds(20, 12, 10, 6);
  assert.equal(g1.length, 240);
  assert.deepEqual(Array.from(g1), Array.from(g2));

  const centerVal = g1[6 * 20 + 10];
  const cornerVal = g1[0];
  assert.ok(centerVal < cornerVal, 'center cells dissolve earlier than corner cells');
});
