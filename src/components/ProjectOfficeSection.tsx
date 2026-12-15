import { useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import {
  getFragrancesByProject,
  IMAGES,
  type BottleSize,
  type Fragrance,
} from '../data/catalog';
import {
  computeOfficePedestalTransform,
  getActiveOfficeIndexForScroll,
} from '../utils/scroll';
import { Office3DShowcase } from './Office3DShowcase';

interface ProjectOfficeSectionProps {
  onAddToCart: (fragrance: Fragrance, size: BottleSize) => void;
  onInspectFragrance: (fragrance: Fragrance) => void;
}

// Exact fractional coordinates of the 3 cylindrical bottles inside office_stage_full.jpg (1200x540)
const BOTTLE_SLOTS = [
  { leftPct: 19.58, topPct: 32.4, widthPct: 9.5, heightPct: 42.6 },
  { leftPct: 45.25, topPct: 32.4, widthPct: 9.5, heightPct: 42.6 },
  { leftPct: 70.92, topPct: 32.4, widthPct: 9.5, heightPct: 42.6 },
] as const;

export function ProjectOfficeSection({
  onAddToCart,
  onInspectFragrance,
}: ProjectOfficeSectionProps) {
  const officeFragrances = getFragrancesByProject('office');
  const stageRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState<number>(0.22);
  const [selectedId, setSelectedId] = useState<string>(officeFragrances[0].id);
  const [requestSignal, setRequestSignal] = useState<number>(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setScrollProgress(latest);
  });

  const scrollFocusIdx = getActiveOfficeIndexForScroll(scrollProgress);
  const selectedFragrance =
    officeFragrances.find((f) => f.id === selectedId) ?? officeFragrances[0];

  const handleSelectBottle = (fragrance: Fragrance, jumpTo3D = false) => {
    setSelectedId(fragrance.id);
    if (jumpTo3D) {
      setRequestSignal((n) => n + 1);
    }
  };

  return (
    <section
      id="project-office"
      aria-labelledby="office-heading"
      className="scroll-mt-[64px] bg-[#FFFFFF] border-b border-[#141415]/10"
    >
      {/* Visually accessible section heading (rendered seamlessly inside the stage) */}
      <h2 id="office-heading" className="sr-only">
        OFFICE — Profession. Pressure. Possibilities.
      </h2>

      {/* PART A: Bright Grayscale Skyline, 3 Concrete Pedestals & Scroll-Driven Animated Bottles */}
      <div
        ref={stageRef}
        data-testid="office-skyline-stage"
        className="relative bg-[#FAFAFA] border-b border-[#141415]/10"
      >
        <div className="relative w-full aspect-[1200/540] overflow-hidden bg-[#FAFAFA]">
          <img
            src={IMAGES.officeStageFull}
            alt="OFFICE — misty grayscale city skyline through glass windows with walking silhouettes and three concrete pedestals holding Citrus on Fire, Clean Shave, and Parallel Universe"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover block select-none"
          />

          {/* Interactive EXPLORE PROJECT hotspot over the right-side callout */}
          <button
            type="button"
            onClick={() => handleSelectBottle(selectedFragrance, true)}
            aria-label="Explore Office 3D interactive presentation"
            className="hidden md:block absolute right-[2%] top-[34%] w-[18%] h-[12%] cursor-pointer hover:bg-[#141415]/[0.04] transition-colors"
          />

          {/* Three Scroll-Synchronized Animated Real Bottle Overlays (preserving exact bottle designs!) */}
          {officeFragrances.map((fragrance, idx) => {
            const typedIdx = idx as 0 | 1 | 2;
            const slot = BOTTLE_SLOTS[typedIdx];
            const transform = computeOfficePedestalTransform(scrollProgress, typedIdx);
            const isHovered = hoveredIdx === idx;
            const isSelected = selectedFragrance.id === fragrance.id;

            // Smooth reversible scroll elevation + hover lift (subtle & believable)
            const liftPx = Math.min(0, transform.bottleY * 0.65) + (isHovered ? -8 : 0);
            const scale = 1 + transform.focusWeight * 0.045 + (isHovered ? 0.03 : 0);
            const glintShift = transform.glintPosition;

            return (
              <div
                key={fragrance.id}
                data-testid={`office-pedestal-${fragrance.id}`}
                style={{
                  left: `${slot.leftPct}%`,
                  top: `${slot.topPct}%`,
                  width: `${slot.widthPct}%`,
                  height: `${slot.heightPct}%`,
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="absolute z-20"
              >
                {/* Grounded contact shadow reacting to scroll lift */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-[2%] left-[8%] right-[8%] h-[5%] rounded-full bg-[#141415]/45 blur-[4px] transition-transform duration-200 will-change-transform"
                  style={{
                    transform: `scaleX(${transform.shadowScale})`,
                    opacity: transform.shadowOpacity,
                  }}
                />

                {/* Animated Real Cylindrical Bottle Cutout + Dynamic Specular Light Sweep */}
                <button
                  type="button"
                  onClick={() => handleSelectBottle(fragrance, true)}
                  aria-label={`Select ${fragrance.name} — ${fragrance.tagline}`}
                  style={{
                    transform: `translate3d(0, ${liftPx}px, 0) scale(${scale})`,
                    filter: `drop-shadow(0 ${Math.round(6 + transform.focusWeight * 10)}px ${Math.round(
                      10 + transform.focusWeight * 12,
                    )}px rgba(20,20,21,${(0.18 + transform.focusWeight * 0.16).toFixed(2)}))`,
                  }}
                  className="relative w-full h-full block cursor-pointer transition-transform duration-200 ease-out will-change-transform focus-visible:outline-2 focus-visible:outline-[#7C606B]"
                >
                  <img
                    src={fragrance.bottleImage}
                    alt={`${fragrance.name} BEURO perfume bottle`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain block select-none"
                  />

                  {/* Scroll-driven specular glass reflection sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[22%_6%_6%_6%] overflow-hidden rounded-[6px]"
                  >
                    <div
                      className="w-[140%] h-full bottle-glint-sheen will-change-transform"
                      style={{
                        transform: `translate3d(${glintShift * 0.55}%, 0, 0)`,
                        opacity: isHovered ? 0.85 : 0.45 + transform.focusWeight * 0.35,
                      }}
                    />
                  </div>
                </button>

                {/* Pedestal click target extending down over the concrete stone block */}
                <button
                  type="button"
                  onClick={() => handleSelectBottle(fragrance, true)}
                  aria-label={`Inspect ${fragrance.name} by ${fragrance.perfumer}`}
                  className={`absolute top-[102%] -left-[60%] -right-[60%] h-[52%] cursor-pointer border-t-2 transition-colors ${
                    isSelected
                      ? 'border-[#7C606B]'
                      : 'border-transparent hover:border-[#FFFFFF]/40'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Minimalist Hairline Action Strip beneath the 3 concrete pedestals */}
        <div className="border-t border-[#141415]/10 bg-[#FFFFFF] px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#141415]/10">
            {officeFragrances.map((fragrance, idx) => {
              const isSelected = selectedFragrance.id === fragrance.id;
              const isScrollFocused = scrollFocusIdx === idx;
              return (
                <div
                  key={fragrance.id}
                  className={`flex items-center justify-between gap-4 py-5 md:px-6 md:first:pl-0 md:last:pr-0 transition-colors ${
                    isSelected ? 'text-[#141415]' : 'text-[#141415]/80'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C]">
                      {fragrance.perfumer} {isScrollFocused ? '· IN FOCUS' : ''}
                    </p>
                    <p className="mt-0.5 text-xs font-medium tracking-[0.14em] uppercase text-[#141415] truncate">
                      {fragrance.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSelectBottle(fragrance, true)}
                      className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C] hover:text-[#141415] transition-colors py-1.5 cursor-pointer"
                    >
                      VIEW 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(fragrance, '100 ML')}
                      aria-label={`Add ${fragrance.name} 100 ML to cart`}
                      className="text-[10px] tracking-[0.18em] uppercase border-b border-[#141415]/40 pb-0.5 text-[#141415] hover:border-[#7C606B] hover:text-[#7C606B] transition-colors cursor-pointer tabular-nums whitespace-nowrap"
                    >
                      +${fragrance.price100ml}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* PART B: 3-Act Scroll-Driven 3D BEURO Bottle Showcase (Cap Drop -> Orbit -> Pixel Dissolve -> 3D Carousel) */}
      <Office3DShowcase
        fragrances={officeFragrances}
        requestedFragranceId={selectedId}
        requestSignal={requestSignal}
        onSelectFragranceId={setSelectedId}
        onAddToCart={onAddToCart}
        onInspectFragrance={onInspectFragrance}
      />
    </section>
  );
}
