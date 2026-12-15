import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BeuroLogo } from './BeuroLogo';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: 'PROJECTS', href: '#projects' },
  { label: 'ABOUT', href: '#about' },
  { label: 'JOURNAL', href: '#journal' },
] as const;

export function Header({ cartCount, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    const syncHeaderTone = () => {
      const heroEl = document.getElementById('top');
      if (!heroEl) {
        setOverHero(false);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      setOverHero(rect.bottom > 64);
    };

    syncHeaderTone();
    window.addEventListener('scroll', syncHeaderTone, { passive: true });
    window.addEventListener('resize', syncHeaderTone, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncHeaderTone);
      window.removeEventListener('resize', syncHeaderTone);
    };
  }, []);

  const isDarkSurface = overHero;

  return (
    <header
      data-over-hero={isDarkSurface ? 'true' : 'false'}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isDarkSurface
          ? mobileOpen
            ? 'bg-[#141415]/95 backdrop-blur-md border-b border-[#FFFFFF]/15 text-[#FFFFFF]'
            : 'bg-gradient-to-b from-[#000000]/80 via-[#000000]/40 to-transparent border-b-0 text-[#FFFFFF]'
          : 'bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#141415]/10 text-[#141415]'
      }`}
    >
      {/* Main editorial navigation bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-14 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: BEURO brand wordmark */}
        <a
          href="#top"
          aria-label="BEURO — Return to top"
          className={`inline-flex items-center hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 py-2 ${
            isDarkSurface
              ? 'text-[#FFFFFF] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
              : 'text-[#141415]'
          }`}
        >
          <BeuroLogo className="h-[19px] sm:h-[24px] w-auto" />
        </a>

        {/* Zone 2 & 3: Upper-right PROJECTS, ABOUT, JOURNAL, CART (0) */}
        <div className="flex items-center gap-3 sm:gap-6 lg:gap-10 shrink-0">
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 lg:gap-10"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-[11px] font-normal tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 py-2 ${
                  isDarkSurface
                    ? 'text-[#FFFFFF] hover:text-[#F3F4EF]/75 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
                    : 'text-[#141415] hover:text-[#7C606B]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart, ${cartCount} items`}
            className={`text-[11px] font-normal tracking-[0.16em] sm:tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums py-2 min-h-[44px] flex items-center ${
              isDarkSurface
                ? 'text-[#FFFFFF] hover:text-[#F3F4EF]/75 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
                : 'text-[#141415] hover:text-[#7C606B]'
            }`}
          >
            CART ({cartCount})
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 border transition-colors cursor-pointer ${
              isDarkSurface
                ? 'border-[#FFFFFF]/80 text-[#FFFFFF] bg-[#000000]/35 hover:bg-[#FFFFFF] hover:text-[#141415]'
                : 'border-[#141415] text-[#141415] hover:bg-[#141415] hover:text-white'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`md:hidden border-t px-5 py-4 max-h-[calc(100dvh-4rem)] overflow-y-auto ${
            isDarkSurface
              ? 'border-[#FFFFFF]/20 bg-[#141415]/95 text-[#FFFFFF]'
              : 'border-[#141415] bg-[#FFFFFF] text-[#141415]'
          }`}
        >
          <div
            className={`flex flex-col divide-y ${
              isDarkSurface ? 'divide-[#FFFFFF]/15' : 'divide-[#141415]/15'
            }`}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`min-h-[44px] flex items-center text-xs tracking-[0.2em] ${
                  isDarkSurface
                    ? 'text-[#FFFFFF] hover:text-[#F3F4EF]/75'
                    : 'text-[#141415] hover:text-[#7C606B]'
                }`}
              >
                {link.label}
              </a>
            ))}
            <div
              className={`pt-3 flex items-center justify-between gap-3 text-[11px] tracking-[0.14em] ${
                isDarkSurface ? 'text-[#F3F4EF]/75' : 'text-[#8A817C]'
              }`}
            >
              <a href="#project-office" onClick={() => setMobileOpen(false)} className="py-2.5">
                OFFICE
              </a>
              <a href="#project-intimacy" onClick={() => setMobileOpen(false)} className="py-2.5">
                INTIMACY
              </a>
              <a href="#project-date" onClick={() => setMobileOpen(false)} className="py-2.5">
                DATE
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
