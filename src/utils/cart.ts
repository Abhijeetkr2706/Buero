import type { BottleSize, Fragrance } from '../data/catalog';

export interface CartItem {
  fragranceId: string;
  name: string;
  projectNumber: string;
  projectTitle: string;
  size: BottleSize;
  unitPrice: number;
  quantity: number;
  liquidColor: string;
  liquidDeepColor: string;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormValues, string>>;
}

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  email: string;
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
}

export const FREE_SHIPPING_THRESHOLD = 250;
export const STANDARD_SHIPPING_COST = 18;
export const CART_STORAGE_KEY = 'beuro_cart_v1';

export function getFragrancePrice(fragrance: Fragrance, size: BottleSize): number {
  return size === '50 ML' ? fragrance.price50ml : fragrance.price100ml;
}

export function addCartItem(
  items: CartItem[],
  fragrance: Fragrance,
  size: BottleSize,
  quantity = 1,
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const unitPrice = getFragrancePrice(fragrance, size);
  const existingIndex = items.findIndex(
    (item) => item.fragranceId === fragrance.id && item.size === size,
  );

  if (existingIndex >= 0) {
    return items.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantity: Math.min(20, item.quantity + safeQty) }
        : item,
    );
  }

  return [
    ...items,
    {
      fragranceId: fragrance.id,
      name: fragrance.name,
      projectNumber: fragrance.projectNumber,
      projectTitle: fragrance.projectTitle,
      size,
      unitPrice,
      quantity: Math.min(20, safeQty),
      liquidColor: fragrance.liquidColor,
      liquidDeepColor: fragrance.liquidDeepColor,
    },
  ];
}

export function updateCartQuantity(
  items: CartItem[],
  fragranceId: string,
  size: BottleSize,
  delta: number,
): CartItem[] {
  return items
    .map((item) => {
      if (item.fragranceId !== fragranceId || item.size !== size) {
        return item;
      }
      const nextQty = item.quantity + delta;
      return { ...item, quantity: Math.min(20, nextQty) };
    })
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(
  items: CartItem[],
  fragranceId: string,
  size: BottleSize,
): CartItem[] {
  return items.filter(
    (item) => !(item.fragranceId === fragranceId && item.size === size),
  );
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateCartTotals(items: CartItem[]): {
  subtotal: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  if (subtotal === 0) {
    return {
      subtotal: 0,
      shipping: 0,
      total: 0,
      freeShippingRemaining: FREE_SHIPPING_THRESHOLD,
    };
  }
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    freeShippingRemaining,
  };
}

export function validateCheckoutForm(
  values: CheckoutFormValues,
): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormValues, string>> = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Please enter a complete street address.';
  }

  if (values.city.trim().length < 2) {
    errors.city = 'Please enter your city.';
  }

  if (values.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a postal code.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderNumber(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
  }
  const code = String(1000 + Math.abs(hash)).padStart(4, '0');
  return `BRU-2026-${code}`;
}

export function loadPersistedCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.fragranceId === 'string' &&
        typeof item?.name === 'string' &&
        (item?.size === '50 ML' || item?.size === '100 ML') &&
        typeof item?.unitPrice === 'number' &&
        typeof item?.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function savePersistedCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues in restricted contexts
  }
}
