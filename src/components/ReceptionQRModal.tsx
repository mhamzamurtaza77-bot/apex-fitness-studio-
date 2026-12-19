import React, { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Printer, X } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { STUDIO_INFO } from '../config/booking';

interface ReceptionQRModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReceptionQRModal: React.FC<ReceptionQRModalProps> = ({ isOpen, onClose }) => {
  const qrWrapRef = useRef<HTMLDivElement | null>(null);

  const checkInUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://apexfitness.pk/#trial';
    return `${window.location.origin}/#trial`;
  }, []);

  const handleDownloadPNG = () => {
    const sourceCanvas = qrWrapRef.current?.querySelector('canvas');
    if (!sourceCanvas) return;

    const width = 760;
    const height = 980;
    const card = document.createElement('canvas');
    card.width = width;
    card.height = height;
    const ctx = card.getContext('2d');
    if (!ctx) return;

    // Deep obsidian card background
    ctx.fillStyle = '#05070B';
    ctx.fillRect(0, 0, width, height);

    // Subtle hairline frame
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, width - 56, height - 56);

    // Top cyan-emerald accent rule
    const grad = ctx.createLinearGradient(width / 2 - 100, 0, width / 2 + 100, 0);
    grad.addColorStop(0, '#06B6D4');
    grad.addColorStop(1, '#10B981');
    ctx.fillStyle = grad;
    ctx.fillRect(width / 2 - 80, 96, 160, 4);

    // Studio Title
    ctx.fillStyle = '#F4F6FA';
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('APEX FITNESS STUDIO', width / 2, 168);

    ctx.fillStyle = 'rgba(244,246,250,0.65)';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${STUDIO_INFO.shortLocation}  ·  ${STUDIO_INFO.timings}`, width / 2, 210);

    // Crisp white QR backing
    const qrBox = 440;
    const qrX = (width - qrBox) / 2;
    const qrY = 278;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX, qrY, qrBox, qrBox);
    ctx.drawImage(sourceCanvas, qrX + 26, qrY + 26, qrBox - 52, qrBox - 52);

    // Bottom instructions
    ctx.fillStyle = '#06B6D4';
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Scan for Instant Free Trial Pass', width / 2, 792);

    ctx.fillStyle = 'rgba(244,246,250,0.6)';
    ctx.font = '400 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Walk-in guests: claim your session pass in 30 seconds', width / 2, 834);

    ctx.fillStyle = 'rgba(244,246,250,0.42)';
    ctx.font = '400 17px monospace';
    ctx.fillText(checkInUrl, width / 2, 898);

    const link = document.createElement('a');
    link.download = 'apex-fitness-reception-qr.png';
    link.href = card.toDataURL('image/png');
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reception-qr-title"
          onClick={onClose}
        >
          <motion.div
            id="qr-print-card"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0B0F17] p-7 text-center text-[#F4F6FA] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Reception QR modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer print:hidden"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-xs font-medium text-stone-400">Walk-In Check-In</p>
            <h2 id="reception-qr-title" className="mt-1.5 font-display text-2xl font-bold tracking-tight">
              Reception QR Code
            </h2>
            <p className="mt-1.5 text-xs text-stone-300/70">
              {STUDIO_INFO.shortLocation} · {STUDIO_INFO.timings}
            </p>

            <div
              ref={qrWrapRef}
              className="mx-auto mt-6 inline-flex items-center justify-center rounded-2xl bg-white p-4 shadow-inner"
            >
              <QRCodeCanvas
                value={checkInUrl}
                size={220}
                level="H"
                fgColor="#090A0F"
                bgColor="#FFFFFF"
                includeMargin={false}
              />
            </div>

            <p className="mt-4 text-xs text-stone-300/70">
              Scan with any phone camera to open the Free Trial Pass booking form.
            </p>
            <p className="mt-1 truncate font-mono text-[11px] text-stone-500">{checkInUrl}</p>

            <div className="mt-6 grid grid-cols-2 gap-3 print:hidden">
              <button
                type="button"
                onClick={handleDownloadPNG}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download QR</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#F5F3EE] transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print Card</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
