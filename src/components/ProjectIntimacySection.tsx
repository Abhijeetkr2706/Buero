import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  getFragrancesByProject,
  IMAGES,
  type BottleSize,
  type Fragrance,
} from '../data/catalog';

interface ProjectIntimacySectionProps {
  onAddToCart: (fragrance: Fragrance, size: BottleSize) => void;
  onInspectFragrance: (fragrance: Fragrance) => void;
}

export function ProjectIntimacySection({
  onAddToCart,
  onInspectFragrance,
}: ProjectIntimacySectionProps) {
  const intimacyFragrances = getFragrancesByProject('intimacy');
  const splitRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: splitRef,
    offset: ['start end', 'end start'],
  });

  const coupleY = useTransform(scrollYProgress, [0, 1], ['-3%', '4%']);

  return (
    <section
      id="project-intimacy"
      ref={splitRef}
      aria-labelledby="intimacy-heading"
      className="scroll-mt-[80px] bg-[#FFFFFF] border-b border-[#141415]/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* LEFT COLUMN (Reference Image 5): Bright-White Left Editorial Text + Blurred Intimate Couple Silhouette */}
        <div className="lg:col-span-5 relative min-h-[420px] sm:min-h-[540px] lg:min-h-[640px] bg-[#FFFFFF] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#141415]/10 flex flex-col justify-between">
          {/* Exact blurred kissing couple silhouette anchored to right side of white column */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[50%] sm:w-[64%] overflow-hidden opacity-75 sm:opacity-100">
            <motion.img
              src={IMAGES.intimacyCouple}
              alt="Blurred black-and-white silhouette of an intimate couple"
              referrerPolicy="no-referrer"
              style={{ y: coupleY }}
              className="w-full h-[108%] -mt-[2%] object-cover object-right will-change-transform"
            />
            {/* Seamless white gradient feather on left edge so black editorial type sits on pure white */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-28 sm:w-24 bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/90 sm:via-[#FFFFFF]/80 to-transparent"
            />
          </div>

          {/* Exact Reference Image 5 Left Typography */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 p-6 sm:p-10 lg:p-11 flex-1 flex flex-col justify-between max-w-[230px] sm:max-w-[290px]"
          >
            <div>
              <p className="text-xs font-normal tracking-[0.22em] uppercase text-[#141415]">
                PROJECT
              </p>
              <h2
                id="intimacy-heading"
                className="mt-2 font-display font-normal uppercase tracking-[0.06em] text-[26px] sm:text-4xl text-[#141415] leading-none"
              >
                INTIMACY
              </h2>

              <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415] my-5" />

              <p className="text-xs font-normal tracking-[0.18em] leading-[1.9] uppercase text-[#141415]">
                CLOSER.
                <br />
                DEEPER.
                <br />
                DIFFERENTLY YOURS.
              </p>
            </div>

            <div className="pt-12">
              <p className="text-[11px] font-light tracking-[0.12em] leading-[1.75] uppercase text-[#141415]/85">
                THREE INTERPRETATIONS OF THE SAME OCCASION. BECAUSE INTIMACY MEANS SOMETHING DIFFERENT TO EVERYONE.
              </p>

              <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415] my-5" />

              <button
                type="button"
                onClick={() => onInspectFragrance(intimacyFragrances[0])}
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#141415] hover:text-[#7C606B] transition-colors cursor-pointer py-2 min-h-[40px]"
              >
                EXPLORE PROJECT
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* RIGHT COLUMN (Reference Image 5): Dark Charcoal Gallery + Three Real Bottles on Rough-Cut Dark Stone Blocks */}
        <div className="lg:col-span-7 bg-[#151516] text-[#FFFFFF] flex flex-col justify-between">
          {/* Top Editorial Labels directly aligned above each of the 3 bottles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4 px-6 sm:px-8 pt-10 sm:pt-12 pb-6">
            {intimacyFragrances.map((fragrance, idx) => (
              <motion.div
                key={fragrance.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="space-y-2"
              >
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C]">
                  BY {fragrance.perfumer}
                </p>
                <h3 className="font-display text-sm sm:text-[15px] font-normal uppercase tracking-[0.08em] text-[#FFFFFF]">
                  {fragrance.name}
                </h3>
                <div aria-hidden="true" className="w-4 h-[1px] bg-[#FFFFFF]/45 my-2" />
                <p className="text-[10px] font-light tracking-[0.13em] leading-[1.65] uppercase text-[#FFFFFF]/75">
                  {fragrance.tagline}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Exact Reference Image 5 Photographic Plate of the 3 Bottles (HARDCORE, Silk Kiss, SEX IN THE SNOW) on Dark Stone Blocks */}
          <div className="relative overflow-hidden bg-[#151516]">
            <img
              src={IMAGES.intimacyBottlesStone}
              alt="Three BEURO Intimacy perfumes — HARDCORE deep red liquid, SILK KISS soft pink liquid, and SEX IN THE SNOW transparent liquid — displayed on dark rough-cut stone platforms"
              referrerPolicy="no-referrer"
              className="w-full h-auto block select-none"
            />

            {/* Three interactive hover/click zones aligned cleanly over the 3 bottles */}
            <div className="absolute inset-0 grid grid-cols-3">
              {intimacyFragrances.map((fragrance) => (
                <button
                  key={fragrance.id}
                  type="button"
                  onClick={() => onInspectFragrance(fragrance)}
                  aria-label={`Inspect ${fragrance.name} dossier`}
                  className="group relative w-full h-full cursor-pointer bg-transparent hover:bg-[#FFFFFF]/[0.04] transition-colors"
                >
                  <span className="sr-only">Inspect {fragrance.name}</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-4 h-[2px] bg-[#7C606B] scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Clean Interactive Dossier & Quick Add-to-Cart Strip beneath the 3 stone blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[#FFFFFF]/15 divide-y sm:divide-y-0 sm:divide-x divide-[#FFFFFF]/15 bg-[#141415]">
            {intimacyFragrances.map((fragrance) => (
              <div
                key={fragrance.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <span className="sm:hidden text-[10px] font-medium tracking-[0.16em] uppercase text-[#FFFFFF] truncate">
                    {fragrance.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectFragrance(fragrance)}
                    aria-label={`View dossier for ${fragrance.name}`}
                    className="text-[10px] tracking-[0.18em] uppercase text-[#FFFFFF]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer py-2 shrink-0"
                  >
                    VIEW DOSSIER
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToCart(fragrance, '100 ML')}
                  aria-label={`Add ${fragrance.name} 100 ML to cart`}
                  className="text-[10px] tracking-[0.18em] uppercase border border-[#FFFFFF]/35 px-3 py-2 text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#141415] transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                >
                  +${fragrance.price100ml}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
