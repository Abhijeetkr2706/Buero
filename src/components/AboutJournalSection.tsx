import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { IMAGES, JOURNAL_ENTRIES, type JournalEntry } from '../data/catalog';

export function AboutJournalSection() {
  const [activeEssay, setActiveEssay] = useState<JournalEntry | null>(null);

  useEffect(() => {
    if (!activeEssay) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEssay(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEssay]);

  return (
    <>
      {/* ABOUT / THE VISION — Exact Clone of Reference Image 3 */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="scroll-mt-[80px] bg-[#FFFFFF] border-b border-[#141415]/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-center bg-[#FFFFFF]">
            <p className="text-xs font-normal tracking-[0.22em] uppercase text-[#8A817C]">
              THE VISION
            </p>
            <h2
              id="about-heading"
              className="mt-4 font-display font-normal uppercase tracking-[0.04em] text-3xl sm:text-[34px] text-[#141415] leading-[1.22]"
            >
              BEURO —
              <br />
              THE BUREAU
              <br />
              OF SCENT
            </h2>

            <div className="mt-7 space-y-4 text-xs sm:text-[13px] font-light leading-[1.75] text-[#141415]/88 max-w-md">
              <p className="font-normal text-[#141415]">
                “What if there was no such thing as the perfect fragrance for an occasion?”
              </p>
              <p>That is where BEURO begins.</p>
              <p>
                Today, when a fragrance brand talks about an occasion — office, date night, wedding, vacation — it usually gives you one answer: This is the fragrance for that moment.
              </p>
              <p>
                But fragrance is subjective. The way I experience an office is different from the way you do. The way one perfumer interprets a first date can be completely different from another.
              </p>
              <p>
                So instead of pretending there is one right answer, BEURO builds a platform around the idea that there can be many.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#E7E7E5] overflow-hidden border-t lg:border-t-0 lg:border-l border-[#141415]/10">
            <img
              src={IMAGES.visionWall}
              alt="Three black BEURO perfume bottles on concrete stone pedestals beneath the wall manifesto: Same Occasion. Different Minds. Countless Interpretations."
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </section>

      {/* JOURNAL SECTION */}
      <section
        id="journal"
        aria-labelledby="journal-heading"
        className="scroll-mt-[80px] bg-[#FFFFFF] border-b border-[#141415]/10 py-20 sm:py-28"
      >
        <div className="px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-[#141415]/10">
            <div>
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#8A817C]">
                PUBLICATIONS &amp; ESSAYS
              </p>
              <h2
                id="journal-heading"
                className="mt-2 font-display font-normal uppercase tracking-[0.12em] text-2xl sm:text-3xl text-[#141415] leading-none"
              >
                JOURNAL
              </h2>
            </div>
            <p className="text-[11px] font-light tracking-[0.18em] uppercase text-[#8A817C]">
              FIELD NOTES ON SCENT, ARCHITECTURE &amp; MEMORY
            </p>
          </div>

          <div className="divide-y divide-[#141415]/15">
            {JOURNAL_ENTRIES.map((entry, idx) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
              >
                <div className="lg:col-span-3 text-[10px] tracking-[0.18em] uppercase text-[#8A817C] space-y-1">
                  <p className="text-[#141415] font-medium">{entry.issue}</p>
                  <p>
                    {entry.category} · {entry.readTime}
                  </p>
                  <p>{entry.date}</p>
                </div>

                <div className="lg:col-span-7">
                  <h3 className="font-display text-base sm:text-lg tracking-[0.04em] text-[#141415]">
                    {entry.title}
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-[13px] font-light leading-relaxed text-[#141415]/75 max-w-2xl">
                    {entry.excerpt}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveEssay(entry)}
                    aria-label={`Read essay: ${entry.title}`}
                    className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#141415] hover:text-[#7C606B] transition-colors cursor-pointer whitespace-nowrap py-2 min-h-[40px]"
                  >
                    READ ESSAY →
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Essay Reading Modal */}
      {activeEssay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-modal-title"
          className="fixed inset-0 z-50 bg-[#141415]/75 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveEssay(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#F3F4EF] border border-[#141415] text-[#141415]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#FFFFFF] border-b border-[#141415] px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#8A817C]">
                {activeEssay.issue} · {activeEssay.category} · {activeEssay.date}
              </span>
              <button
                type="button"
                onClick={() => setActiveEssay(null)}
                aria-label="Close essay reader"
                className="inline-flex items-center justify-center w-9 h-9 border border-[#141415] hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-10">
              <h3
                id="essay-modal-title"
                className="font-display text-xl sm:text-2xl tracking-[0.04em] leading-snug text-[#141415]"
              >
                {activeEssay.title}
              </h3>
              <p className="mt-3 text-[11px] tracking-[0.18em] uppercase text-[#7C606B]">
                BY {activeEssay.author} · {activeEssay.readTime}
              </p>

              <div className="mt-7 pt-6 border-t border-[#141415]/20 space-y-5 text-[13px] sm:text-sm font-light leading-[1.85] text-[#141415]/90">
                {activeEssay.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
