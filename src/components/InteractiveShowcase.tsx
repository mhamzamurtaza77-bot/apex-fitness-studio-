import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Dumbbell, Clock, MapPin } from 'lucide-react';
import { submitTrialBooking, STUDIO_INFO, type TrialLead } from '../config/booking';
import { TiltCard } from './TiltCard';
import { MagneticButton } from './MagneticButton';
import { ConfirmedPassCard } from './ConfirmedPassCard';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface StudioSpace {
  id: string;
  index: string;
  title: string;
  spec: string;
  description: string;
  image: string;
  alt: string;
  spanClass: string;
  aspectClass: string;
}

const STUDIO_SPACES: StudioSpace[] = [
  {
    id: 'strength',
    index: '01',
    title: 'Strength Floor',
    spec: 'Calibrated Olympic Steel · 6 AM – 11 PM',
    description:
      'Power racks, knurled brushed-steel dumbbells, and competition-grade platforms engineered for focused progressive overload without waiting for stations.',
    image: '/src/assets/images/apex_strength_floor_1797610887008.jpg',
    alt: 'Apex Fitness Studio dark architectural strength floor with dumbbells and Olympic barbells',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'conditioning',
    index: '02',
    title: 'Conditioning Zone',
    spec: 'Sprint Turf · Kettlebells · Row Ergometers',
    description:
      'Dedicated matte-charcoal turf lane paired with competition ergometers and cast-iron bells for metabolic power and athletic stamina.',
    image: '/src/assets/images/apex_conditioning_zone_1797610889185.jpg',
    alt: 'Functional conditioning studio with sprint turf track, kettlebells, and rowing machines',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full',
  },
  {
    id: 'coaching',
    index: '03',
    title: '1-on-1 Coaching',
    spec: 'Certified Coaches · Bi-Weekly Body Tracking',
    description:
      'Private technical supervision, biomechanics cues, and structured 8-week training blocks tailored to your schedule and recovery.',
    image: '/src/assets/images/apex_personal_training_1797610887201.jpg',
    alt: 'Strength coach observing an athlete setting up a barbell deadlift in a dark minimalist gym',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-auto lg:h-full',
  },
  {
    id: 'recovery',
    index: '04',
    title: 'Recovery Suite',
    spec: 'Cold Plunge · Charred Cedar Lounge',
    description:
      'Quiet stone cold-plunge basin, linen locker service, and low-lit architectural acoustics to bring your nervous system back down after heavy sets.',
    image: '/src/assets/images/apex_recovery_lounge_1797610888671.jpg',
    alt: 'Minimalist dark stone cold plunge recovery room with charred cedar walls',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
];

const SpaceCard: React.FC<{ space: StudioSpace; delay: number }> = ({ space, delay }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: APPLE_EASE }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F17] ${space.spanClass} ${space.aspectClass} min-h-[290px]`}
    >
      {!imgFailed ? (
        <img
          src={space.image}
          alt={space.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(6,182,212,0.16),#0B0F17_70%)]"
          aria-hidden="true"
        >
          <Dumbbell className="h-12 w-12 text-white/20" />
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070B]/95 via-[#05070B]/48 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mt-auto p-6 sm:p-7">
        <p className="text-xs font-medium text-stone-300/80">
          <span className="font-mono text-stone-200">{space.index}.</span> {space.spec}
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F6FA]">
          {space.title}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">{space.description}</p>
      </div>
    </motion.article>
  );
};

const GOAL_OPTIONS = [
  'Strength & Muscle Gain',
  'Fat Loss & Conditioning',
  'Personal Training (1-on-1)',
  'General Fitness & Mobility',
];

const TIME_OPTIONS = [
  '6:00 AM – 8:00 AM',
  '8:00 AM – 11:00 AM',
  '12:00 PM – 4:00 PM',
  '4:00 PM – 7:00 PM',
  '7:00 PM – 9:30 PM',
  '9:30 PM – 11:00 PM',
];

interface InteractiveShowcaseProps {
  onOpenConcierge: () => void;
}

export const InteractiveShowcase: React.FC<InteractiveShowcaseProps> = ({ onOpenConcierge }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState(GOAL_OPTIONS[0]);
  const [time, setTime] = useState(TIME_OPTIONS[4]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedLead, setConfirmedLead] = useState<TrialLead | null>(null);

  const selectMembershipAndScroll = (selectedGoal: string) => {
    setGoal(selectedGoal);
    setConfirmedLead(null);
    const el = document.getElementById('trial');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid mobile number (e.g. 0300-1234567).');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }

    setSubmitting(true);
    try {
      const lead = await submitTrialBooking({
        name,
        phone,
        email,
        goal,
        time,
        source: 'trial_form',
      });
      setConfirmedLead(lead);
    } catch {
      setErrorMsg('Could not save your booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmedLead(null);
    setName('');
    setPhone('');
    setEmail('');
    setErrorMsg(null);
  };

  return (
    <div className="relative z-10 bg-[#090A0F]">
      {/* Studio Spaces Asymmetric Bento Grid */}
      <section id="spaces" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24 lg:px-10 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: APPLE_EASE }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-white/10 pb-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-stone-400">F-7 Markaz · Islamabad</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl lg:text-5xl">
              Engineered for quiet focus.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/65">
            Four purpose-built zones under one obsidian roof. No overcrowding, no distractions—just calibrated equipment and dedicated coaching daily from 6 AM to 11 PM.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          {STUDIO_SPACES.map((space, idx) => (
            <SpaceCard key={space.id} space={space} delay={idx * 0.06} />
          ))}
        </div>
      </section>

      {/* Memberships with 3D Perspective Tilt & Spotlight Borders */}
      <section id="memberships" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 lg:px-10 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: APPLE_EASE }}
          className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-xs font-medium text-[#10B981]">Transparent Monthly Plans</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F6FA] sm:text-4xl lg:text-5xl">
              Two tiers. Zero hidden fees.
            </h2>
          </div>
          <p className="text-xs text-white/60 tabular-nums">
            Open daily 6:00 AM – 11:00 PM · No long-term lock-in
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch">
          {/* Standard Plan */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: APPLE_EASE }}
          >
            <TiltCard accent="cyan">
              <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <p className="text-xs font-medium text-stone-400">01. Open Studio Access</p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.025em] text-[#F5F3EE]">
                    Standard
                  </h3>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F3EE] tabular-nums sm:text-4xl">
                    PKR 5,000
                  </div>
                  <p className="text-xs text-stone-400">per month</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-white/70">
                Full daily access to our strength floor, conditioning turf, ergometers, and recovery locker suites across all operating hours.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-white/85 flex-1">
                {[
                  'Daily access from 6:00 AM to 11:00 PM',
                  'Calibrated barbells, racks, and full dumbbell wall',
                  'Conditioning turf, kettlebells, and rowing ergs',
                  'Recovery lounge & private locker suite access',
                  'Complimentary first-day movement orientation',
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-4">
                <MagneticButton
                  onClick={() => selectMembershipAndScroll('Strength & Muscle Gain')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/8 px-6 py-3 text-sm font-semibold text-[#F5F3EE] transition-colors hover:border-stone-200/45 hover:bg-white/14 whitespace-nowrap cursor-pointer"
                >
                  <span>Try Standard Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </div>
            </TiltCard>
          </motion.div>

          {/* Personal Training Plan */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.08, ease: APPLE_EASE }}
          >
            <TiltCard accent="emerald">
              <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <p className="text-xs font-medium text-[#10B981]">02. Dedicated Coaching</p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F6FA]">
                    Personal Training
                  </h3>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F6FA] tabular-nums sm:text-4xl">
                    PKR 12,000
                  </div>
                  <p className="text-xs text-white/55">per month</p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-white/70">
                Everything inside Standard plus a dedicated certified coach guiding every session, tracking body composition, and adjusting nutrition.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-white/85 flex-1">
                {[
                  'Full Standard Access (6:00 AM – 11:00 PM daily)',
                  'Dedicated 1-on-1 certified strength & conditioning coach',
                  'Custom progressive training block tailored to goals',
                  'Bi-weekly body composition & strength assessments',
                  'Direct nutrition planning and habit accountability',
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-4">
                <MagneticButton
                  onClick={() => selectMembershipAndScroll('Personal Training (1-on-1)')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 whitespace-nowrap cursor-pointer"
                >
                  <span>Book Coaching Trial</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Quick Free Trial Booking Form + Studio Details */}
      <section id="trial" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 lg:px-10 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
          {/* Left Editorial Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: APPLE_EASE }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium text-[#06B6D4]">Complimentary First Session</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F6FA] sm:text-4xl">
              Claim your free trial pass.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              Reserve your visit in 30 seconds. Receive an instant digital pass code and optional WhatsApp confirmation—no payment card required at booking.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white/90">{STUDIO_INFO.location}</p>
                  <p className="text-xs text-white/55">Dedicated parking right outside Jinnah Super</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white/90">
                    {STUDIO_INFO.days} · {STUDIO_INFO.timings}
                  </p>
                  <p className="text-xs text-white/55">Walk-in QR check-in available at front desk</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenConcierge}
              className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-stone-200 underline underline-offset-4 decoration-white/25 transition-colors hover:text-[#FFFFFF] hover:decoration-white cursor-pointer"
            >
              <span>Prefer chat? Book with our 24/7 AI Receptionist</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>

          {/* Right Booking Form / Confirmed Pass */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: APPLE_EASE }}
            className="lg:col-span-7"
          >
            {confirmedLead ? (
              <ConfirmedPassCard lead={confirmedLead} onReset={handleReset} />
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-white/10 bg-[#0B0F17]/90 p-6 backdrop-blur-xl sm:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="trial-name" className="block text-xs font-medium text-white/75">
                      Full Name <span className="text-[#06B6D4]">*</span>
                    </label>
                    <input
                      id="trial-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Bilal Ahmed"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#05070B] px-3.5 py-2.5 text-sm text-[#F4F6FA] placeholder:text-white/30 transition-colors focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="trial-phone" className="block text-xs font-medium text-white/75">
                      Phone Number <span className="text-[#06B6D4]">*</span>
                    </label>
                    <input
                      id="trial-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#05070B] px-3.5 py-2.5 text-sm font-mono text-[#F4F6FA] placeholder:text-white/30 transition-colors focus:border-[#06B6D4] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="trial-email" className="block text-xs font-medium text-white/75">
                      Email Address <span className="text-white/40">(Optional)</span>
                    </label>
                    <input
                      id="trial-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#05070B] px-3.5 py-2.5 text-sm text-[#F4F6FA] placeholder:text-white/30 transition-colors focus:border-[#06B6D4] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="trial-goal" className="block text-xs font-medium text-white/75">
                      Fitness Goal
                    </label>
                    <select
                      id="trial-goal"
                      name="goal"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#05070B] px-3.5 py-2.5 text-sm text-[#F4F6FA] transition-colors focus:border-[#06B6D4] focus:outline-none"
                    >
                      {GOAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0B0F17] text-[#F4F6FA]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="trial-time" className="block text-xs font-medium text-white/75">
                      Preferred Time
                    </label>
                    <select
                      id="trial-time"
                      name="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#05070B] px-3.5 py-2.5 text-sm text-[#F4F6FA] transition-colors focus:border-[#06B6D4] focus:outline-none"
                    >
                      {TIME_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0B0F17] text-[#F4F6FA]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="mt-4 text-xs font-medium text-rose-400">
                    {errorMsg}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <MagneticButton
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                  >
                    <span>{submitting ? 'Generating Pass...' : 'Get Free Trial Pass'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </MagneticButton>
                  <p className="text-[11px] text-stone-400">
                    Instant pass · No card required
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
};
