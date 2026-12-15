import { useEffect, useState, type FormEvent } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { BottleSize } from '../data/catalog';
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  getCartCount,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormValues,
  type OrderReceipt,
} from '../utils/cart';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (fragranceId: string, size: BottleSize, delta: number) => void;
  onRemoveItem: (fragranceId: string, size: BottleSize) => void;
  onClearCart: () => void;
}

const INITIAL_FORM: CheckoutFormValues = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
};

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [formValues, setFormValues] = useState<CheckoutFormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof CheckoutFormValues, string>>
  >({});
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items);
  const itemCount = getCartCount(items);

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setReceipt(null);
      setFormValues(INITIAL_FORM);
      setFormErrors({});
    }
    onClose();
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(formValues);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const orderNumber = generateOrderNumber(
      `${formValues.email.trim().toLowerCase()}-${totals.total}-${itemCount}`,
    );

    setReceipt({
      orderNumber,
      customerName: formValues.fullName.trim(),
      email: formValues.email.trim(),
      itemCount,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
      createdAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    });

    setFormErrors({});
    onClearCart();
    setStep('confirmed');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-heading"
      className="fixed inset-0 z-50 flex justify-end bg-[#141415]/70 backdrop-blur-[2px]"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FFFFFF] border-l border-[#141415] text-[#141415] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#141415] flex items-center justify-between gap-4 bg-[#F3F4EF]">
          <div>
            <h2
              id="cart-drawer-heading"
              className="font-display font-medium uppercase tracking-[0.18em] text-sm text-[#141415] tabular-nums"
            >
              {step === 'bag' && `SHOPPING CART (${itemCount})`}
              {step === 'checkout' && 'DISPATCH DETAILS'}
              {step === 'confirmed' && 'ORDER CONFIRMED'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping cart"
            className="inline-flex items-center justify-center w-9 h-9 border border-[#141415] hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Complimentary shipping threshold bar */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-3 border-b border-[#141415]/15 bg-[#FFFFFF] text-[11px] tracking-[0.12em] text-[#8A817C] tabular-nums">
            {totals.freeShippingRemaining === 0 ? (
              <span className="text-[#141415]">
                COMPLIMENTARY COURIER DELIVERY &amp; 3 DISCOVERY VIALS INCLUDED
              </span>
            ) : (
              <span>
                ADD ${totals.freeShippingRemaining} MORE FOR COMPLIMENTARY DELIVERY (ORDERS ${FREE_SHIPPING_THRESHOLD}+)
              </span>
            )}
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'bag' && items.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#8A817C]">
                YOUR BUREAU BAG IS EMPTY
              </p>
              <p className="mt-3 text-sm font-light text-[#141415]/75 max-w-xs leading-relaxed">
                Explore Office, Intimacy, and Date to select an interpretation from our three master perfumers.
              </p>
              <a
                href="#projects"
                onClick={handleClose}
                className="mt-7 inline-block border border-[#141415] px-6 py-3 text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors"
              >
                EXPLORE PROJECTS
              </a>
            </div>
          )}

          {step === 'bag' && items.length > 0 && (
            <ul className="divide-y divide-[#141415]/15">
              {items.map((item) => (
                <li
                  key={`${item.fragranceId}-${item.size}`}
                  className="py-5 first:pt-0 flex gap-4"
                >
                  {/* Mini architectural bottle liquid swatch */}
                  <div
                    aria-hidden="true"
                    className="w-16 h-20 border border-[#141415]/25 bg-[#F3F4EF] flex flex-col items-center justify-center shrink-0 p-2"
                  >
                    <div className="w-4 h-2.5 bg-[#141415]" />
                    <div
                      className="w-9 h-11 border border-[#141415]/20 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(180deg, ${item.liquidColor}, ${item.liquidDeepColor})`,
                      }}
                    >
                      <div className="w-5 h-5 bg-[#F3F4EF] border border-[#141415]/15" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C]">
                          {item.projectTitle}
                        </p>
                        <h3 className="mt-0.5 font-display font-medium uppercase text-sm tracking-[0.04em] text-[#141415]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#8A817C]">{item.size}</p>
                      </div>
                      <span className="font-display text-sm font-medium text-[#141415] tabular-nums">
                        ${item.unitPrice * item.quantity}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#141415]/30">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.fragranceId, item.size, -1)
                          }
                          aria-label={`Decrease quantity of ${item.name} ${item.size}`}
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F3F4EF] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          aria-label={`Quantity ${item.quantity}`}
                          className="w-9 text-center text-xs font-medium tabular-nums"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.fragranceId, item.size, 1)
                          }
                          aria-label={`Increase quantity of ${item.name} ${item.size}`}
                          className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#F3F4EF] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.fragranceId, item.size)}
                        aria-label={`Remove ${item.name} ${item.size} from cart`}
                        className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C] hover:text-[#141415] underline underline-offset-4 cursor-pointer min-h-[36px]"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {step === 'checkout' && (
            <form
              id="beuro-checkout-form"
              onSubmit={handleCheckoutSubmit}
              noValidate
              className="space-y-4"
            >
              <p className="text-xs font-light text-[#8A817C] leading-relaxed">
                Every order ships in archival paper packaging with three complimentary 2 ml discovery vials from the Bureau archive.
              </p>

              <div>
                <label
                  htmlFor="checkout-fullName"
                  className="block text-[10px] tracking-[0.22em] uppercase text-[#141415] mb-1.5"
                >
                  FULL NAME
                </label>
                <input
                  id="checkout-fullName"
                  type="text"
                  value={formValues.fullName}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, fullName: e.target.value }))
                  }
                  placeholder="Clara Laurent"
                  className="w-full border border-[#141415] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141415] placeholder:text-[#8A817C]/60"
                />
                {formErrors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-[#7C606B] font-medium">
                    {formErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[10px] tracking-[0.22em] uppercase text-[#141415] mb-1.5"
                >
                  EMAIL ADDRESS
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={formValues.email}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, email: e.target.value }))
                  }
                  placeholder="clara@atelier.fr"
                  className="w-full border border-[#141415] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141415] placeholder:text-[#8A817C]/60"
                />
                {formErrors.email && (
                  <p role="alert" className="mt-1 text-xs text-[#7C606B] font-medium">
                    {formErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-[10px] tracking-[0.22em] uppercase text-[#141415] mb-1.5"
                >
                  STREET ADDRESS
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={formValues.address}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, address: e.target.value }))
                  }
                  placeholder="24 Rue du Faubourg Saint-Honoré"
                  className="w-full border border-[#141415] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141415] placeholder:text-[#8A817C]/60"
                />
                {formErrors.address && (
                  <p role="alert" className="mt-1 text-xs text-[#7C606B] font-medium">
                    {formErrors.address}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-[10px] tracking-[0.22em] uppercase text-[#141415] mb-1.5"
                  >
                    CITY
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={formValues.city}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, city: e.target.value }))
                    }
                    placeholder="Paris"
                    className="w-full border border-[#141415] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141415] placeholder:text-[#8A817C]/60"
                  />
                  {formErrors.city && (
                    <p role="alert" className="mt-1 text-xs text-[#7C606B] font-medium">
                      {formErrors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-postalCode"
                    className="block text-[10px] tracking-[0.22em] uppercase text-[#141415] mb-1.5"
                  >
                    POSTAL CODE
                  </label>
                  <input
                    id="checkout-postalCode"
                    type="text"
                    value={formValues.postalCode}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, postalCode: e.target.value }))
                    }
                    placeholder="75008"
                    className="w-full border border-[#141415] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#141415] placeholder:text-[#8A817C]/60"
                  />
                  {formErrors.postalCode && (
                    <p role="alert" className="mt-1 text-xs text-[#7C606B] font-medium">
                      {formErrors.postalCode}
                    </p>
                  )}
                </div>
              </div>
            </form>
          )}

          {step === 'confirmed' && receipt && (
            <div className="space-y-6 py-4">
              <div className="border border-[#141415] bg-[#F3F4EF] p-6">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#7C606B] font-medium">
                  DISPATCH SCHEDULED
                </p>
                <h3 className="mt-2 font-display text-2xl font-medium uppercase tracking-[-0.01em] text-[#141415] tabular-nums">
                  {receipt.orderNumber}
                </h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-[#141415]/85">
                  Thank you, {receipt.customerName}. Your Bureau order confirmation has been prepared for {receipt.email}.
                </p>

                <dl className="mt-6 pt-5 border-t border-[#141415]/20 space-y-2.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-[#8A817C] uppercase tracking-[0.16em]">DATE</dt>
                    <dd>{receipt.createdAt}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8A817C] uppercase tracking-[0.16em]">FLACONS</dt>
                    <dd>{receipt.itemCount}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#8A817C] uppercase tracking-[0.16em]">SHIPPING</dt>
                    <dd>{receipt.shipping === 0 ? 'COMPLIMENTARY' : `$${receipt.shipping}`}</dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#141415]/20 font-medium text-sm">
                    <dt className="uppercase tracking-[0.16em]">TOTAL</dt>
                    <dd>${receipt.total}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full bg-[#141415] text-[#FFFFFF] py-3.5 text-xs font-medium tracking-[0.22em] uppercase hover:bg-[#7C606B] transition-colors cursor-pointer min-h-[48px]"
              >
                RETURN TO BEURO
              </button>
            </div>
          )}
        </div>

        {/* Sticky Footer Totals & Primary CTA */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="border-t border-[#141415] bg-[#F3F4EF] px-6 py-5 space-y-4">
            <dl className="space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-[#8A817C]">
                <dt className="tracking-[0.18em] uppercase">SUBTOTAL</dt>
                <dd className="text-[#141415]">${totals.subtotal}</dd>
              </div>
              <div className="flex justify-between text-[#8A817C]">
                <dt className="tracking-[0.18em] uppercase">COURIER</dt>
                <dd className="text-[#141415]">
                  {totals.shipping === 0 ? 'COMPLIMENTARY' : `$${totals.shipping}`}
                </dd>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#141415]/20 text-sm font-medium text-[#141415]">
                <dt className="tracking-[0.18em] uppercase">ESTIMATED TOTAL</dt>
                <dd className="font-display text-base">${totals.total}</dd>
              </div>
            </dl>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full bg-[#141415] text-[#FFFFFF] py-3.5 text-xs font-medium tracking-[0.24em] uppercase hover:bg-[#7C606B] transition-colors cursor-pointer min-h-[48px]"
              >
                PROCEED TO CHECKOUT
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="border border-[#141415] bg-[#FFFFFF] text-[#141415] px-4 py-3.5 text-xs font-medium tracking-[0.2em] uppercase hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors cursor-pointer min-h-[48px]"
                >
                  BACK
                </button>
                <button
                  type="submit"
                  form="beuro-checkout-form"
                  className="flex-1 bg-[#141415] text-[#FFFFFF] py-3.5 text-xs font-medium tracking-[0.22em] uppercase hover:bg-[#7C606B] transition-colors cursor-pointer min-h-[48px]"
                >
                  PLACE ORDER — ${totals.total}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
