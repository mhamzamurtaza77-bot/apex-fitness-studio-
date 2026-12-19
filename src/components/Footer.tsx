import React from 'react';
import { MessageCircle } from 'lucide-react';
import { STUDIO_INFO } from '../config/booking';
import { PWAInstallButton } from './PWAInstallButton';
import type { LegalDocType } from './LegalModal';

interface FooterProps {
  onOpenLegal: (doc: Exclude<LegalDocType, null>) => void;
  onOpenQR: () => void;
  onOpenLeads: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal, onOpenQR, onOpenLeads }) => {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#090A0F]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <a href="#top" className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F4F6FA]">
              Apex Fitness
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
              {STUDIO_INFO.location} · Open daily {STUDIO_INFO.timings}. Strength, conditioning, and 1-on-1 coaching.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent('Hi Apex Fitness Studio, I have a question about memberships.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/85 transition-colors hover:border-[#10B981]/50 hover:text-white whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                <span>{STUDIO_INFO.phoneDisplay}</span>
              </a>
              <PWAInstallButton variant="subtle" />
            </div>
          </div>

          <div className="md:col-span-3 space-y-3 text-xs">
            <h3 className="font-display text-sm font-semibold text-[#F4F6FA]">Studio</h3>
            <ul className="space-y-2 text-white/60">
              <li>
                <a href="#spaces" className="transition-colors hover:text-white">
                  Training Spaces
                </a>
              </li>
              <li>
                <a href="#memberships" className="transition-colors hover:text-white">
                  Memberships
                </a>
              </li>
              <li>
                <a href="#trial" className="transition-colors hover:text-white">
                  Book Free Trial
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenQR}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Reception QR Code
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLeads}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Owner Leads View
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs">
            <h3 className="font-display text-sm font-semibold text-[#F4F6FA]">Legal & Policies</h3>
            <ul className="space-y-2 text-white/60">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('cookies')}
                  className="transition-colors hover:text-white cursor-pointer"
                >
                  Cookie &amp; Refund Policy
                </button>
              </li>
            </ul>
            <p className="pt-2 text-white/40">{STUDIO_INFO.email}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {STUDIO_INFO.name}. All rights reserved.</p>
          <p>F-7 Markaz, Islamabad · Standard PKR 5,000/mo · Personal Training PKR 12,000/mo</p>
        </div>
      </div>
    </footer>
  );
};
