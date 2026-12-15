import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { BottleSize, Fragrance } from '../data/catalog';
import { getFragrancePrice } from '../utils/cart';
import { BeuroBottle } from './BeuroBottle';

interface FragranceDossierModalProps {
  fragrance: Fragrance | null;
  onClose: () => void;
  onAddToCart: (fragrance: Fragrance, size: BottleSize) => void;
}

export function FragranceDossierModal({
  fragrance,
  onClose,
  onAddToCart,
}: FragranceDossierModalProps) {
  const [selectedSize, setSelectedSize] = useState<BottleSize>('100 ML');

  useEffect(() => {
    setSelectedSize('100 ML');
  }, [fragrance?.id]);

  useEffect(() => {
    if (!fragrance) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fragrance, onClose]);

  if (!fragrance) return null;

  const price = getFragrancePrice(fragrance, selectedSize);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      className="fixed inset-0 z-50 bg-[#141415]/80 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F3F4EF] border border-[#141415] text-[#141415]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#FFFFFF] border-b border-[#141415] px-6 py-4 flex items-center justify-between gap-4">
          <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#8A817C]">
            OLFACTORY DOSSIER · {fragrance.projectTitle}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fragrance dossier"
            className="inline-flex items-center justify-center w-9 h-9 border border-[#141415] hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-column editorial layout */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Real Bottle Photography Showcase */}
          <div className="md:col-span-5 bg-[#151516] text-[#FFFFFF] p-8 sm:p-10 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[#141415]">
            <div className="w-full flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#8A817C]">
              <span>{fragrance.concentration}</span>
              <span
                className="w-3 h-3 border border-[#FFFFFF]/30"
                style={{ backgroundColor: fragrance.liquidColor }}
                aria-hidden="true"
              />
            </div>

            <div className="my-8 flex items-center justify-center">
              {fragrance.bottleImage ? (
                <img
                  src={fragrance.bottleImage}
                  alt={`${fragrance.name} BEURO perfume flacon`}
                  referrerPolicy="no-referrer"
                  className="h-64 w-auto object-contain block"
                />
              ) : (
                <BeuroBottle fragrance={fragrance} size="lg" glintOffset={12} onDark />
              )}
            </div>

            <p className="text-center text-[11px] font-light italic text-[#FFFFFF]/80 leading-relaxed">
              “{fragrance.editorialQuote}”
            </p>
          </div>

          {/* Right Dossier Specifications & Purchase Module */}
          <div className="md:col-span-7 p-6 sm:p-9 bg-[#F3F4EF] flex flex-col justify-between space-y-6">
            <div>
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#7C606B] font-medium">
                BY {fragrance.perfumer} · {fragrance.perfumerRole}
              </p>
              <h3
                id="dossier-title"
                className="mt-2 font-display uppercase tracking-[0.06em] text-2xl sm:text-3xl text-[#141415]"
              >
                {fragrance.name}
              </h3>
              <p className="mt-2 text-xs font-medium tracking-[0.12em] uppercase text-[#141415]/80">
                {fragrance.tagline}
              </p>
              <p className="mt-4 text-xs sm:text-[13px] font-light leading-[1.75] text-[#141415]/85">
                {fragrance.description}
              </p>

              {/* Olfactory Pyramid */}
              <dl className="mt-6 pt-5 border-t border-[#141415]/20 space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <dt className="tracking-[0.18em] uppercase text-[#8A817C]">TOP</dt>
                  <dd className="col-span-2 text-[#141415]">
                    {fragrance.notes.top.join(' · ')}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="tracking-[0.18em] uppercase text-[#8A817C]">HEART</dt>
                  <dd className="col-span-2 text-[#141415]">
                    {fragrance.notes.heart.join(' · ')}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="tracking-[0.18em] uppercase text-[#8A817C]">BASE</dt>
                  <dd className="col-span-2 text-[#141415]">
                    {fragrance.notes.base.join(' · ')}
                  </dd>
                </div>
              </dl>

              {/* Wear metrics */}
              <div className="mt-6 pt-5 border-t border-[#141415]/20 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="block text-[10px] tracking-[0.18em] uppercase text-[#8A817C]">
                    INTENSITY
                  </span>
                  <div
                    className="mt-2 flex items-center gap-1"
                    aria-label={`Intensity ${fragrance.intensity} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((level) => (
                      <span
                        key={level}
                        className={`h-1.5 w-4 ${
                          level <= fragrance.intensity
                            ? 'bg-[#141415]'
                            : 'bg-[#141415]/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.18em] uppercase text-[#8A817C]">
                    LONGEVITY
                  </span>
                  <span className="mt-1.5 block font-medium tabular-nums">
                    {fragrance.longevity}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] tracking-[0.18em] uppercase text-[#8A817C]">
                    SILLAGE
                  </span>
                  <span className="mt-1.5 block font-medium">{fragrance.sillage}</span>
                </div>
              </div>
            </div>

            {/* Volume & Add to Cart */}
            <div className="pt-5 border-t border-[#141415] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {(['50 ML', '100 ML'] as BottleSize[]).map((sizeOption) => {
                    const active = selectedSize === sizeOption;
                    return (
                      <button
                        key={sizeOption}
                        type="button"
                        onClick={() => setSelectedSize(sizeOption)}
                        aria-pressed={active}
                        className={`px-4 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase border transition-colors cursor-pointer min-h-[42px] ${
                          active
                            ? 'bg-[#141415] text-[#FFFFFF] border-[#141415]'
                            : 'bg-[#FFFFFF] text-[#141415] border-[#141415]/30 hover:border-[#141415]'
                        }`}
                      >
                        {sizeOption}
                      </button>
                    );
                  })}
                </div>
                <span className="font-display text-xl tabular-nums">
                  ${price}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(fragrance, selectedSize);
                  onClose();
                }}
                className="w-full bg-[#141415] text-[#FFFFFF] py-3.5 px-6 text-xs font-medium tracking-[0.22em] uppercase hover:bg-[#7C606B] transition-colors cursor-pointer min-h-[48px]"
              >
                ADD TO CART — {selectedSize} · ${price}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
