import React from 'react';
import { Check, MessageCircle, Calendar, RotateCcw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { buildWhatsAppConfirmUrl, STUDIO_INFO, type TrialLead } from '../config/booking';

interface ConfirmedPassCardProps {
  lead: TrialLead;
  onReset?: () => void;
  compact?: boolean;
}

export const ConfirmedPassCard: React.FC<ConfirmedPassCardProps> = ({
  lead,
  onReset,
  compact = false,
}) => {
  const whatsappUrl = buildWhatsAppConfirmUrl(lead);
  const qrPayload = `${STUDIO_INFO.name} | PASS ${lead.passCode} | ${lead.name} | ${lead.time}`;

  return (
    <div
      className={`rounded-2xl border border-[#10B981]/30 bg-[#081214]/95 text-[#F4F6FA] ${
        compact ? 'p-4' : 'p-6 sm:p-7'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirmed Free Trial Pass</span>
          </div>
          <h4 className={`mt-1 font-display font-bold tracking-tight ${compact ? 'text-base' : 'text-xl'}`}>
            {lead.name}
          </h4>
          <p className="mt-0.5 text-xs text-white/60">
            {STUDIO_INFO.shortLocation} · {STUDIO_INFO.timings}
          </p>
        </div>

        <div className="shrink-0 rounded-lg bg-white p-1.5">
          <QRCodeSVG value={qrPayload} size={compact ? 56 : 72} level="M" fgColor="#05070B" bgColor="#FFFFFF" />
        </div>
      </div>

      <dl
        className={`mt-4 grid gap-x-4 gap-y-2.5 border-t border-white/10 pt-4 text-xs ${
          compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        <div>
          <dt className="text-white/45">Pass Code</dt>
          <dd className="mt-0.5 font-mono font-medium text-[#06B6D4] tabular-nums">{lead.passCode}</dd>
        </div>
        <div>
          <dt className="text-white/45">Phone</dt>
          <dd className="mt-0.5 font-mono text-white/90 tabular-nums">{lead.phone}</dd>
        </div>
        <div>
          <dt className="text-white/45">Goal</dt>
          <dd className="mt-0.5 text-white/90">{lead.goal}</dd>
        </div>
        <div>
          <dt className="text-white/45">Preferred Time</dt>
          <dd className="mt-0.5 inline-flex items-center gap-1 text-white/90">
            <Calendar className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
            <span>{lead.time}</span>
          </dd>
        </div>
      </dl>

      <div className={`mt-5 flex flex-wrap items-center gap-3 ${compact ? 'mt-4' : ''}`}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#05070B] transition-colors hover:bg-[#34D399] whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Confirm on WhatsApp</span>
        </a>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Book Another</span>
          </button>
        )}
      </div>

      <p className="mt-3 text-[11px] text-white/45">
        {lead.sheetSynced
          ? 'Saved locally and synced to studio sheet. Present this pass at reception.'
          : 'Saved locally in Owner Leads. Present this pass at reception on arrival.'}
      </p>
    </div>
  );
};
