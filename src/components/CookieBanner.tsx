import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORAGE_KEYS } from '../config/booking';

type ConsentValue = 'all' | 'essential';

interface CookieBannerProps {
  onOpenPolicy: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ onOpenPolicy }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.cookieConsent);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const choose = (choice: ConsentValue) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cookieConsent, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="region"
          aria-label="Cookie preferences"
          className="fixed bottom-4 left-4 z-40 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-white/12 bg-[#0B0F17]/90 p-4 text-[#F4F6FA] shadow-2xl backdrop-blur-xl sm:bottom-6 sm:left-6"
        >
          <p className="text-xs leading-relaxed text-stone-200/85">
            We use cookies to enhance your browsing experience and save your booking preferences.{' '}
            <button
              type="button"
              onClick={onOpenPolicy}
              className="text-[#FFFFFF] underline underline-offset-2 hover:text-stone-300 cursor-pointer"
            >
              Read policy
            </button>
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => choose('all')}
              className="flex-1 rounded-lg bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 whitespace-nowrap cursor-pointer"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => choose('essential')}
              className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-stone-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer"
            >
              Essential Only
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
