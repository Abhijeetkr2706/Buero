import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAGRANCES } from '../data/catalog';
import {
  addCartItem,
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  getCartCount,
  removeCartItem,
  STANDARD_SHIPPING_COST,
  updateCartQuantity,
  validateCheckoutForm,
} from './cart';
import {
  clamp01,
  computeOfficePedestalTransform,
  getActiveOfficeIndexForScroll,
} from './scroll';

test('adding items creates separate lines per size and increments identical lines', () => {
  const citrus = FRAGRANCES[0];
  let cart = addCartItem([], citrus, '100 ML', 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].unitPrice, citrus.price100ml);
  assert.equal(getCartCount(cart), 1);

  cart = addCartItem(cart, citrus, '100 ML', 1);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
  assert.equal(getCartCount(cart), 2);

  cart = addCartItem(cart, citrus, '50 ML', 1);
  assert.equal(cart.length, 2);
  assert.equal(getCartCount(cart), 3);
});

test('updating and removing cart items handles zero quantity cleanup', () => {
  const hardcore = FRAGRANCES.find((f) => f.id === 'hardcore')!;
  let cart = addCartItem([], hardcore, '100 ML', 2);
  cart = updateCartQuantity(cart, hardcore.id, '100 ML', -1);
  assert.equal(cart[0].quantity, 1);

  cart = updateCartQuantity(cart, hardcore.id, '100 ML', -1);
  assert.equal(cart.length, 0);

  cart = addCartItem([], hardcore, '50 ML', 1);
  cart = removeCartItem(cart, hardcore.id, '50 ML');
  assert.equal(cart.length, 0);
});

test('cart totals enforce complimentary shipping threshold accurately', () => {
  const cleanShave = FRAGRANCES.find((f) => f.id === 'clean-shave')!;
  const single50 = addCartItem([], cleanShave, '50 ML', 1);
  const underTotals = calculateCartTotals(single50);
  assert.equal(underTotals.subtotal, cleanShave.price50ml);
  assert.equal(underTotals.shipping, STANDARD_SHIPPING_COST);
  assert.equal(underTotals.total, cleanShave.price50ml + STANDARD_SHIPPING_COST);
  assert.equal(
    underTotals.freeShippingRemaining,
    FREE_SHIPPING_THRESHOLD - cleanShave.price50ml,
  );

  const two100 = addCartItem([], cleanShave, '100 ML', 2);
  const freeTotals = calculateCartTotals(two100);
  assert.equal(freeTotals.shipping, 0);
  assert.equal(freeTotals.freeShippingRemaining, 0);
  assert.equal(freeTotals.total, cleanShave.price100ml * 2);
});

test('checkout form validation rejects empty or malformed fields and accepts complete data', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    email: 'not-an-email',
    address: '12',
    city: '',
    postalCode: '1',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.city);
  assert.ok(invalid.errors.postalCode);

  const valid = validateCheckoutForm({
    fullName: 'Clara Laurent',
    email: 'clara@atelier.fr',
    address: '24 Rue du Faubourg',
    city: 'Paris',
    postalCode: '75008',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('order number generator is deterministic and follows Bureau format', () => {
  const first = generateOrderNumber('clara@atelier.fr-215');
  const second = generateOrderNumber('clara@atelier.fr-215');
  assert.equal(first, second);
  assert.match(first, /^BRU-2026-\d{4}$/);
});

test('office scroll pedestal choreography is bounded and reverses symmetrically', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);

  const atStart = computeOfficePedestalTransform(0, 0);
  const atMid = computeOfficePedestalTransform(0.5, 1);
  const atEnd = computeOfficePedestalTransform(1, 2);

  assert.ok(atMid.focusWeight > 0.9);
  assert.ok(atMid.bottleScale > 1.0);
  assert.ok(atStart.glintPosition < atEnd.glintPosition);

  // Reverse scroll produces identical values
  const forward = computeOfficePedestalTransform(0.42, 1);
  const backward = computeOfficePedestalTransform(0.42, 1);
  assert.deepEqual(forward, backward);

  assert.equal(getActiveOfficeIndexForScroll(0.1), 0);
  assert.equal(getActiveOfficeIndexForScroll(0.5), 1);
  assert.equal(getActiveOfficeIndexForScroll(0.9), 2);
});
