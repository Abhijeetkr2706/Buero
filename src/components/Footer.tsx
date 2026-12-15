import { BeuroLogo } from './BeuroLogo';

interface FooterProps {
  onOpenCart: () => void;
}

export function Footer({ onOpenCart }: FooterProps) {
  return (
    <footer className="bg-[#FFFFFF] text-[#141415]">
      <div className="px-6 sm:px-10 lg:px-14 py-12 sm:py-14 border-b border-[#141415]/10 grid grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10">
        <div className="col-span-2 md:col-span-5">
          <a
            href="#top"
            aria-label="BEURO — Back to top"
            className="inline-block text-[#141415]"
          >
            <BeuroLogo className="h-[18px] w-auto" />
          </a>
          <p className="mt-3 text-xs font-light leading-relaxed text-[#8A817C] max-w-sm">
            BEURO — THE BUREAU OF SCENT. Same occasion. Different minds. Countless interpretations.
          </p>
        </div>

        <div className="col-span-1 md:col-span-3 space-y-1.5 text-[11px] tracking-[0.18em] uppercase">
          <p className="text-[#8A817C] mb-2">PROJECTS</p>
          <a href="#project-office" className="block text-[#141415] hover:text-[#7C606B] py-1">
            OFFICE
          </a>
          <a href="#project-intimacy" className="block text-[#141415] hover:text-[#7C606B] py-1">
            INTIMACY
          </a>
          <a href="#project-date" className="block text-[#141415] hover:text-[#7C606B] py-1">
            DATE
          </a>
        </div>

        <div className="col-span-1 md:col-span-2 space-y-1.5 text-[11px] tracking-[0.18em] uppercase">
          <p className="text-[#8A817C] mb-2">BUREAU</p>
          <a href="#about" className="block text-[#141415] hover:text-[#7C606B] py-1">
            ABOUT
          </a>
          <a href="#journal" className="block text-[#141415] hover:text-[#7C606B] py-1">
            JOURNAL
          </a>
          <button
            type="button"
            onClick={onOpenCart}
            className="block text-[#141415] hover:text-[#7C606B] py-1 uppercase tracking-[0.18em] cursor-pointer"
          >
            CART
          </button>
        </div>

        <div className="col-span-2 md:col-span-2 space-y-1.5 text-[11px] tracking-[0.18em] uppercase text-[#8A817C]">
          <p className="text-[#141415] mb-2">ATELIERS</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 md:flex-col md:gap-1.5">
            <p>PARIS</p>
            <p>GRASSE</p>
            <p>TOKYO</p>
          </div>
        </div>
      </div>

      {/* Exact Bottom Frame Bar matching all 6 BEURO reference screenshots */}
      <div className="px-5 sm:px-8 lg:px-10 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] tracking-[0.2em] uppercase">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#141415]">BEURO</span>
          <span className="text-[#8A817C]">THE BUREAU OF SCENT</span>
        </div>
        <span className="text-[#8A817C]">FRAGRANCE FOR EVERY ANGLE</span>
      </div>
    </footer>
  );
}
