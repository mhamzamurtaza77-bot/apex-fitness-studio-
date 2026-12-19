/**
 * Apex Fitness Studio — Booking & Google Sheet Integration Configuration
 *
 * Replace GOOGLE_SHEET_URL below with your deployed Google Apps Script Web App URL
 * to forward every Free Trial booking (from the form or AI Receptionist) directly
 * into your Google Sheet. All bookings are also persisted locally in localStorage
 * for instant access inside the Owner Leads View.
 */
export const GOOGLE_SHEET_URL =
  'https://script.google.com/macros/s/YOUR_GOOGLE_APPS_SCRIPT_DEPLOYMENT_ID/exec';

export const STUDIO_INFO = {
  name: 'Apex Fitness Studio',
  location: 'Jinnah Super Market, F-7 Markaz, Islamabad',
  shortLocation: 'F-7 Markaz, Islamabad',
  timings: '6:00 AM – 11:00 PM',
  days: 'Open Daily',
  phoneDisplay: '+92 300 123 4567',
  whatsappNumber: '923001234567',
  email: 'frontdesk@apexfitness.pk',
} as const;

export const STORAGE_KEYS = {
  leads: 'apex_fitness_trial_leads_v1',
  cookieConsent: 'apex_fitness_cookie_consent_v1',
} as const;

export type BookingSource = 'trial_form' | 'ai_concierge';
export type LeadStatus = 'New' | 'Contacted' | 'Checked-In';

export interface TrialLead {
  id: string;
  passCode: string;
  name: string;
  phone: string;
  email: string;
  goal: string;
  time: string;
  source: BookingSource;
  status: LeadStatus;
  createdAt: string;
  sheetSynced: boolean;
}

export interface BookingInput {
  name: string;
  phone: string;
  email?: string;
  goal: string;
  time: string;
  source: BookingSource;
}

export function generatePassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `APX-${suffix}`;
}

export function readStoredLeads(): TrialLead[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.leads);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TrialLead[]) : [];
  } catch {
    return [];
  }
}

export function saveStoredLeads(leads: TrialLead[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(leads));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function buildWhatsAppConfirmUrl(lead: TrialLead): string {
  const lines = [
    `Hi Apex Fitness Studio, I'd like to confirm my Free Trial Pass.`,
    `Pass Code: ${lead.passCode}`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Goal: ${lead.goal}`,
    `Preferred Time: ${lead.time}`,
    lead.email ? `Email: ${lead.email}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(lines)}`;
}

export async function submitTrialBooking(input: BookingInput): Promise<TrialLead> {
  const payload = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: (input.email ?? '').trim(),
    goal: input.goal.trim(),
    time: input.time.trim(),
    source: input.source,
  };

  let sheetSynced = false;
  const isConfigured =
    GOOGLE_SHEET_URL.startsWith('https://script.google.com/') &&
    !GOOGLE_SHEET_URL.includes('YOUR_GOOGLE_APPS_SCRIPT_DEPLOYMENT_ID');

  if (isConfigured) {
    try {
      await fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      sheetSynced = true;
    } catch {
      sheetSynced = false;
    }
  } else {
    // Still attempt the configured POST if user replaced host, otherwise skip failing loudly
    try {
      if (GOOGLE_SHEET_URL && !GOOGLE_SHEET_URL.includes('YOUR_GOOGLE_APPS_SCRIPT_DEPLOYMENT_ID')) {
        await fetch(GOOGLE_SHEET_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        sheetSynced = true;
      }
    } catch {
      sheetSynced = false;
    }
  }

  const lead: TrialLead = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    passCode: generatePassCode(),
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    goal: payload.goal,
    time: payload.time,
    source: payload.source,
    status: 'New',
    createdAt: new Date().toISOString(),
    sheetSynced,
  };

  const existing = readStoredLeads();
  saveStoredLeads([lead, ...existing]);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('apex:leads-updated', { detail: lead }));
  }

  return lead;
}

export function isSheetUrlConfigured(): boolean {
  return (
    Boolean(GOOGLE_SHEET_URL) &&
    !GOOGLE_SHEET_URL.includes('YOUR_GOOGLE_APPS_SCRIPT_DEPLOYMENT_ID')
  );
}
