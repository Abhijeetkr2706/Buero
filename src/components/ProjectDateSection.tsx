import { motion } from 'motion/react';
import {
  getFragrancesByProject,
  IMAGES,
  type BottleSize,
  type Fragrance,
} from '../data/catalog';
import { BeuroBottle } from './BeuroBottle';

interface ProjectDateSectionProps {
  onAddToCart: (fragrance: Fragrance, size: BottleSize) => void;
  onInspectFragrance: (fragrance: Fragrance) => void;
}

export function ProjectDateSection({
  onAddToCart,
  onInspectFragrance,
}: ProjectDateSectionProps) {
  const dateFragrances = getFragrancesByProject('date');

  return (
    <section
      id="project-date"
      aria-labelledby="date-heading"
      className="scroll-mt-[80px] bg-[#FFFFFF] border-b border-[#141415]/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#141415]/10">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#141415]">
              PROJECT
            </p>
            <h2
              id="date-heading"
              className="mt-2 font-display font-normal uppercase tracking-[0.08em] text-3xl sm:text-4xl text-[#141415] leading-none"
            >
              DATE
            </h2>
            <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415] my-5" />
            <p className="text-xs font-normal tracking-[0.18em] leading-[1.9] uppercase text-[#141415]">
              CONVERSATIONS.
              <br />
              CONNECTIONS.
              <br />
              COUNTLESS VERSIONS.
            </p>
          </div>

          <div className="pt-8">
            <p className="text-[11px] font-light tracking-[0.12em] leading-[1.75] uppercase text-[#141415]/80">
              THREE INTERPRETATIONS OF THE SAME OCCASION. BECAUSE NO TWO EVENINGS UNFOLD THE SAME WAY.
            </p>
            <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415] my-5" />
            <button
              type="button"
              onClick={() => onInspectFragrance(dateFragrances[1])}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#141415] hover:text-[#7C606B] transition-colors cursor-pointer py-2 min-h-[40px]"
            >
              EXPLORE PROJECT
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {/* Right: Three Date Evening Interpretations on Clean Minimalist Gallery Plinths */}
        <div className="lg:col-span-7 bg-[#F3F4EF]/70 p-7 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {dateFragrances.map((fragrance, idx) => (
              <motion.article
                key={fragrance.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="group bg-[#FFFFFF] flex flex-col justify-between"
              >
                <div className="p-5 pb-3">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A817C]">
                    BY {fragrance.perfumer}
                  </p>
                  <h3 className="mt-1.5 font-display text-xs sm:text-sm uppercase tracking-[0.06em] text-[#141415]">
                    {fragrance.name}
                  </h3>
                  <div aria-hidden="true" className="w-4 h-[1px] bg-[#141415]/25 my-2.5" />
                  <p className="text-[10px] font-light tracking-[0.1em] leading-relaxed uppercase text-[#141415]/70 min-h-[34px]">
                    {fragrance.tagline}
                  </p>
                </div>

                <div className="px-4 py-6 flex items-center justify-center bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => onInspectFragrance(fragrance)}
                    aria-label={`Inspect ${fragrance.name} dossier`}
                    className="transition-transform duration-500 ease-out group-hover:-translate-y-2 cursor-pointer"
                  >
                    <BeuroBottle
                      fragrance={fragrance}
                      size="sm"
                      glintOffset={(idx - 1) * 16}
                    />
                  </button>
                </div>

                <div className="px-5 py-4 border-t border-[#141415]/8 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectFragrance(fragrance)}
                    aria-label={`View dossier for ${fragrance.name}`}
                    className="text-[10px] tracking-[0.18em] uppercase text-[#8A817C] hover:text-[#141415] cursor-pointer py-1"
                  >
                    DOSSIER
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
              </motion.article>
            ))}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 border-t border-[#141415]/15 pt-4 text-[10px] tracking-[0.18em] uppercase text-[#8A817C]">
            <span>NOCTURNE INK · SIGNATURE DUSTY MAUVE STUDY</span>
            <img
              src={IMAGES.cardDate}
              alt=""
              aria-hidden="true"
              className="hidden"
            />
            <span>50 ML &amp; 100 ML</span>
          </div>
        </div>
      </div>
    </section>
  );
}
