import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, MessageCircle, Search, Trash2, X } from 'lucide-react';
import {
  buildWhatsAppConfirmUrl,
  isSheetUrlConfigured,
  saveStoredLeads,
  type LeadStatus,
  type TrialLead,
} from '../config/booking';

interface OwnerLeadsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  leads: TrialLead[];
  onLeadsChange: (leads: TrialLead[]) => void;
}

const STATUS_FILTERS: Array<'All' | LeadStatus> = ['All', 'New', 'Contacted', 'Checked-In'];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const OwnerLeadsDrawer: React.FC<OwnerLeadsDrawerProps> = ({
  isOpen,
  onClose,
  leads,
  onLeadsChange,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const sheetConfigured = isSheetUrlConfigured();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.goal.toLowerCase().includes(q) ||
        lead.passCode.toLowerCase().includes(q)
      );
    });
  }, [leads, query, statusFilter]);

  const updateStatus = (id: string, status: LeadStatus) => {
    const next = leads.map((l) => (l.id === id ? { ...l, status } : l));
    saveStoredLeads(next);
    onLeadsChange(next);
  };

  const deleteLead = (id: string) => {
    const next = leads.filter((l) => l.id !== id);
    saveStoredLeads(next);
    onLeadsChange(next);
  };

  const exportCSV = () => {
    if (leads.length === 0) return;
    const headers = ['Pass Code', 'Name', 'Phone', 'Email', 'Goal', 'Preferred Time', 'Source', 'Status', 'Created At'];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = leads.map((l) =>
      [l.passCode, l.name, l.phone, l.email, l.goal, l.time, l.source, l.status, l.createdAt]
        .map(escape)
        .join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apex-fitness-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-leads-title"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#080B12] text-[#F4F6FA] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
              <div>
                <h2 id="owner-leads-title" className="font-display text-xl font-bold tracking-tight">
                  Owner Leads View
                </h2>
                <p className="mt-1 text-xs text-white/55 tabular-nums">
                  {leads.length} saved {leads.length === 1 ? 'trial' : 'trials'} ·{' '}
                  {sheetConfigured ? 'Google Sheet active' : 'Local storage backup'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {leads.length > 0 && (
                  <button
                    type="button"
                    onClick={exportCSV}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export CSV</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Owner Leads drawer"
                  className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Search & Status Filter */}
            <div className="border-b border-white/10 px-6 py-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, phone, goal, or pass code..."
                  className="w-full rounded-lg border border-white/12 bg-[#05070B] py-2 pl-9 pr-3 text-xs text-[#F4F6FA] placeholder:text-white/35 focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
                {STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`flex-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#FFFFFF] text-[#090A0F]'
                        : 'text-stone-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Leads List */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-6 py-12 text-center">
                  <p className="font-display text-base font-bold text-white/85">
                    {leads.length === 0 ? 'No trial bookings yet' : 'No matching trials'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/50">
                    {leads.length === 0
                      ? 'Bookings from the Free Trial form or the AI Receptionist appear here automatically and persist in this browser.'
                      : 'Try clearing your search or switching the status filter.'}
                  </p>
                </div>
              ) : (
                filtered.map((lead) => (
                  <article
                    key={lead.id}
                    className="rounded-xl border border-white/10 bg-[#0B0F17] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#F4F6FA]">
                          {lead.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-white/55 tabular-nums">
                          <span className="font-mono text-[#06B6D4]">{lead.passCode}</span>
                          {' · '}
                          {lead.source === 'ai_concierge' ? 'AI Receptionist' : 'Web Form'}
                          {' · '}
                          {formatDate(lead.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        aria-label={`Remove ${lead.name}`}
                        className="rounded-md p-1 text-white/35 transition-colors hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs border-t border-white/8 pt-3">
                      <div>
                        <dt className="text-white/40">Phone</dt>
                        <dd className="mt-0.5 font-mono text-white/85 tabular-nums">{lead.phone}</dd>
                      </div>
                      <div>
                        <dt className="text-white/40">Preferred Time</dt>
                        <dd className="mt-0.5 text-white/85">{lead.time}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-white/40">Goal</dt>
                        <dd className="mt-0.5 text-white/85">
                          {lead.goal}
                          {lead.email ? <span className="text-white/45"> · {lead.email}</span> : null}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex items-center justify-between gap-3 border-t border-white/8 pt-3">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) => updateStatus(lead.id, e.target.value as LeadStatus)}
                        className="rounded-lg border border-white/12 bg-[#05070B] px-2.5 py-1.5 text-xs font-medium text-white/90 focus:border-[#06B6D4] focus:outline-none"
                      >
                        <option value="New" className="bg-[#0B0F17]">New</option>
                        <option value="Contacted" className="bg-[#0B0F17]">Contacted</option>
                        <option value="Checked-In" className="bg-[#0B0F17]">Checked-In</option>
                      </select>

                      <a
                        href={buildWhatsAppConfirmUrl(lead)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/35 bg-[#10B981]/10 px-3 py-1.5 text-xs font-medium text-[#10B981] transition-colors hover:bg-[#10B981]/20 whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </article>
                ))
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
