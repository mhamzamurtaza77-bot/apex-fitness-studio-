import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'subtle' | 'solid';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'subtle' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS) return null;

  const baseClass =
    variant === 'solid'
      ? 'inline-flex items-center gap-2 rounded-lg bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#F5F3EE] transition-colors hover:border-stone-200/45 hover:bg-white/10 whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button type="button" onClick={install} className={baseClass}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setShowIOSGuide(true)} className={baseClass}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-white/15 bg-[#0B0F17] p-6 text-[#F4F6FA] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              aria-label="Close instructions"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 id="ios-install-title" className="font-display text-lg font-bold tracking-tight">
              Install Apex on iOS
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Add Apex Fitness Studio to your home screen for one-tap pass access and offline hours.
            </p>
            <ol className="mt-4 space-y-2.5 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#06B6D4] mt-0.5">01</span>
                <span>
                  Tap the <Share className="inline h-3.5 w-3.5 mx-0.5 text-[#06B6D4]" /> Share button in Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-[#06B6D4] mt-0.5">02</span>
                <span>Select Add to Home Screen, then tap Add.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full rounded-lg bg-[#06B6D4] py-2.5 text-xs font-semibold text-[#05070B] transition-colors hover:bg-[#22D3EE]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
