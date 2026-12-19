import React, { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';

interface NavbarProps {
  onOpenQR: () => void;
  onOpenLeads: () => void;
  leadsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenQR, onOpenLeads, leadsCount }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#090A0F]/92 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-[-0.03em] text-[#F5F3EE] whitespace-nowrap shrink-0"
        >
          Apex Fitness
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-300/80">
          <a
            href="#spaces"
            className="transition-colors hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
          >
            Spaces
          </a>
          <a
            href="#memberships"
            className="transition-colors hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
          >
            Memberships
          </a>
          <a
            href="#trial"
            className="transition-colors hover:text-[#FFFFFF] whitespace-nowrap shrink-0"
          >
            Free Trial
          </a>
          <button
            type="button"
            onClick={onOpenLeads}
            className="transition-colors hover:text-[#FFFFFF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Owner Leads{leadsCount > 0 ? ` (${leadsCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Primary Header Action (Reception QR Code Modal) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenQR}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/8 px-4 py-2 text-xs font-semibold text-[#F5F3EE] transition-colors hover:border-stone-200/50 hover:bg-white/14 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5 text-stone-200" aria-hidden="true" />
            <span>Reception QR</span>
          </button>
        </div>
      </div>
    </header>
  );
};
