import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { STUDIO_INFO } from '../config/booking';

export type LegalDocType = 'privacy' | 'terms' | 'cookies' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

const LEGAL_CONTENT: Record<
  Exclude<LegalDocType, null>,
  { title: string; updated: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: `When you request a Free Trial Pass through ${STUDIO_INFO.name} (either via our booking form or the AI Receptionist), we collect your name, phone number, fitness goal, preferred visit time, and optional email address. If you submit a booking, these details are stored locally in your browser for quick pass recall and forwarded to our studio reception sheet when connected.`,
      },
      {
        heading: '2. How We Use Your Details',
        body: 'Your contact details are used exclusively to confirm your complimentary studio session, assist with membership onboarding at our F-7 Markaz, Islamabad facility, and share training updates you directly request via WhatsApp or email. We do not sell, rent, or trade member information to third parties.',
      },
      {
        heading: '3. AI Receptionist Conversations',
        body: 'Messages submitted in the AI Receptionist panel are processed in real time solely to answer questions about studio hours, memberships, and trial bookings. Avoid submitting sensitive medical diagnoses or payment card information in chat.',
      },
      {
        heading: '4. Data Retention & Removal',
        body: `You may remove locally saved trial records at any time from the Owner Leads View or clear your browser storage. To request removal from studio reception records, contact ${STUDIO_INFO.email} or visit our front desk in F-7 Markaz.`,
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Studio Access & Hours',
        body: `${STUDIO_INFO.name} operates daily from ${STUDIO_INFO.timings} at ${STUDIO_INFO.location}. Guests attending a complimentary Free Trial Pass must present their digital pass code or QR confirmation at reception prior to entering the strength or conditioning floor.`,
      },
      {
        heading: '2. Memberships & Pricing',
        body: 'Standard Access is billed monthly at PKR 5,000 and Personal Training is billed monthly at PKR 12,000. All membership fees are payable at the studio reception unless otherwise arranged in writing. Rates may be adjusted with 30 days advance notice to active members.',
      },
      {
        heading: '3. Health & Safety Conduct',
        body: 'Members and trial guests agree to train responsibly, re-rack weights, use clean indoor athletic footwear, and inform a coach immediately of any prior injury or discomfort. If you have an existing medical condition, please consult a qualified physician before beginning high-intensity exercise.',
      },
      {
        heading: '4. Facility Etiquette',
        body: 'Respectful behavior toward fellow athletes and coaches is required at all times. Apex Fitness Studio reserves the right to suspend studio access in cases of unsafe conduct or repeated damage to equipment.',
      },
    ],
  },
  cookies: {
    title: 'Cookie & Refund Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Essential Storage & Cookies',
        body: 'We use essential browser storage to remember your cookie preference, persist offline studio information for Progressive Web App support, and save your generated Free Trial Pass locally so you can access it cleanly even on weak mobile signal.',
      },
      {
        heading: '2. Performance & Experience Preferences',
        body: 'Selecting "Accept All" enables enhanced interface preference caching to keep the studio photography gallery and scroll transitions responsive across repeat visits. Choosing "Essential Only" keeps only the minimum storage required for bookings and pass display.',
      },
      {
        heading: '3. Free Trial & Membership Refunds',
        body: 'Free Trial Passes carry zero charge. Monthly Standard (PKR 5,000) and Personal Training (PKR 12,000) memberships may be frozen once for travel or medical reasons with prior notice to reception. Unused fees are non-refundable after 7 days from activation; billing errors or duplicate charges are refunded in full within 7 business days.',
      },
    ],
  },
};

export const LegalModal: React.FC<LegalModalProps> = ({ docType, onClose }) => {
  const doc = docType ? LEGAL_CONTENT[docType] : null;

  return (
    <AnimatePresence>
      {doc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0F17] text-[#F4F6FA] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
              <div>
                <h2 id="legal-modal-title" className="font-display text-2xl font-bold tracking-tight">
                  {doc.title}
                </h2>
                <p className="mt-1 text-xs text-white/50">
                  {STUDIO_INFO.name} · {doc.updated}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close legal policy"
                className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-white/75">
              {doc.sections.map((sec) => (
                <section key={sec.heading}>
                  <h3 className="font-display text-base font-semibold text-[#F4F6FA]">
                    {sec.heading}
                  </h3>
                  <p className="mt-1.5">{sec.body}</p>
                </section>
              ))}
            </div>

            <div className="border-t border-white/10 px-6 py-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-white/10 px-5 py-2 text-xs font-semibold text-[#F4F6FA] transition-colors hover:bg-white/15 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
