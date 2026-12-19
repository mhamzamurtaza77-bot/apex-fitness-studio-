import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X, ArrowUpRight, Loader2 } from 'lucide-react';
import { submitTrialBooking, type TrialLead } from '../config/booking';
import { ConfirmedPassCard } from './ConfirmedPassCard';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  pass?: TrialLead;
  isError?: boolean;
}

interface AIConciergeProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const QUICK_PROMPTS = [
  'Memberships & pricing',
  'Opening timings',
  'Book a free trial',
  'Location in F-7',
];

const INITIAL_MESSAGE: ChatItem = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Welcome to Apex Fitness Studio in F-7 Markaz, Islamabad. Ask me about memberships, timings, or facilities—or tell me your name, phone, goal, and preferred time to generate your Free Trial Pass.",
};

export const AIConcierge: React.FC<AIConciergeProps> = ({ isOpen, setIsOpen }) => {
  const [messages, setMessages] = useState<ChatItem[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, loading]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 200);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const apiHistory = nextHistory
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content:
              typeof data?.error === 'string'
                ? data.error
                : 'Unable to reach the receptionist right now. Please try again or use the Free Trial form.',
            isError: true,
          },
        ]);
        return;
      }

      let bookedPass: TrialLead | undefined;
      if (data?.bookingReady && data?.bookingData?.name && data?.bookingData?.phone) {
        bookedPass = await submitTrialBooking({
          name: String(data.bookingData.name),
          phone: String(data.bookingData.phone),
          email: data.bookingData.email ? String(data.bookingData.email) : '',
          goal: data.bookingData.goal ? String(data.bookingData.goal) : 'General Fitness',
          time: data.bookingData.time ? String(data.bookingData.time) : '7:00 PM – 9:30 PM',
          source: 'ai_concierge',
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content:
            typeof data?.reply === 'string' && data.reply.trim()
              ? data.reply
              : 'Happy to help! How can I assist with your visit to Apex Fitness Studio?',
          pass: bookedPass,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Network connection interrupted. Please check your connection or book directly via the Free Trial form.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.section
            key="panel"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            aria-label="24/7 AI Receptionist"
            className="flex w-[360px] max-w-[calc(100vw-2rem)] max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090D14]/95 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <div>
                <h3 className="font-display text-sm font-bold tracking-tight text-[#F4F6FA]">
                  Apex Receptionist
                </h3>
                <p className="text-[11px] text-white/55">24/7 · F-7 Markaz, Islamabad</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Receptionist"
                className="rounded-lg p-1.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm min-h-[240px]"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#FFFFFF] text-[#090A0F] font-medium'
                        : msg.isError
                          ? 'border border-rose-500/30 bg-rose-950/35 text-rose-200'
                          : 'border border-white/10 bg-white/[0.05] text-stone-200'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.pass && (
                    <div className="mt-2.5 w-full">
                      <ConfirmedPassCard lead={msg.pass} compact />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-stone-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-stone-200" aria-hidden="true" />
                    <span>Replying...</span>
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="rounded-lg border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-stone-300 transition-colors hover:border-stone-200/40 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/10 bg-[#090A0F]/90 p-3 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about plans or book a trial..."
                aria-label="Message Apex Receptionist"
                className="flex-1 rounded-lg border border-white/12 bg-[#12141B] px-3 py-2 text-xs text-[#F5F3EE] placeholder:text-stone-500 focus:border-stone-300/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFFFFF] text-[#090A0F] transition-colors hover:bg-stone-200 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            <div className="border-t border-white/5 bg-[#090A0F]/90 px-3 py-1.5 flex items-center justify-between text-[10px] text-stone-400">
              <span>AI answers · Free trial booking</span>
              <a
                href="#trial"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-0.5 text-stone-200 hover:underline"
              >
                <span>Open form</span>
                <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            </div>
          </motion.section>
        ) : (
          <motion.button
            key="launcher"
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open 24/7 AI Receptionist"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#11131A]/95 px-4 py-3 text-xs font-semibold text-[#F5F3EE] shadow-2xl transition-colors hover:border-stone-200/50 cursor-pointer"
          >
            <MessageSquare className="h-4 w-4 text-stone-200" aria-hidden="true" />
            <span>Ask Reception</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
