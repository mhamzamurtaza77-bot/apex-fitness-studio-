import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowRight, Dumbbell } from 'lucide-react';
import { readStoredLeads, STUDIO_INFO, type TrialLead } from './config/booking';
import { Navbar } from './components/Navbar';
import { InteractiveShowcase } from './components/InteractiveShowcase';
import { AIConcierge } from './components/AIConcierge';
import { ReceptionQRModal } from './components/ReceptionQRModal';
import { OwnerLeadsDrawer } from './components/OwnerLeadsDrawer';
import { CookieBanner } from './components/CookieBanner';
import { LegalModal, type LegalDocType } from './components/LegalModal';
import { Footer } from './components/Footer';
import { MagneticButton } from './components/MagneticButton';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const HERO_IMAGE_SRC = '/src/assets/images/apex_hero_interior_1797700764357.jpg';

export default function App() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1.0, 1.07]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '5%']);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [leadsOpen, setLeadsOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [leads, setLeads] = useState<TrialLead[]>(() => readStoredLeads());

  useEffect(() => {
    const syncLeads = () => setLeads(readStoredLeads());
    window.addEventListener('apex:leads-updated', syncLeads);
    window.addEventListener('storage', syncLeads);
    return () => {
      window.removeEventListener('apex:leads-updated', syncLeads);
      window.removeEventListener('storage', syncLeads);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[#090A0F] text-[#F5F3EE]">
        <Navbar
          onOpenQR={() => setQrOpen(true)}
          onOpenLeads={() => setLeadsOpen(true)}
          leadsCount={leads.length}
        />

        <OfflineIndicator />

        <main>
          {/* Editorial 2-Column Split Hero */}
          <section
            ref={heroSectionRef}
            className="relative flex min-h-[100svh] w-full items-stretch bg-[#090A0F] pt-24 pb-10 lg:pt-28 lg:pb-12"
          >
            {/* Subtle warm-stone ambient light bleed on obsidian */}
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_38%,rgba(196,162,120,0.09)_0%,rgba(9,10,15,0)_55%)]"
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
              {/* Left Editorial Copy Column */}
              <div className="flex flex-col justify-between py-2 lg:col-span-6 lg:py-8">
                <div className="my-auto max-w-xl">
                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: APPLE_EASE }}
                    className="text-xs font-medium tracking-wide text-stone-400"
                  >
                    {STUDIO_INFO.shortLocation} · {STUDIO_INFO.days} {STUDIO_INFO.timings}
                  </motion.p>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.07, ease: APPLE_EASE }}
                    className="mt-5 font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.035em] text-[#F5F3EE]"
                  >
                    Built for strength without noise.
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.78, delay: 0.14, ease: APPLE_EASE }}
                    className="mt-5 max-w-md text-base leading-relaxed text-stone-300/80"
                  >
                    Architectural training studio with warm honed stone, calibrated steel, dedicated 1-on-1 coaching, and a private recovery suite in the heart of Jinnah Super.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.78, delay: 0.22, ease: APPLE_EASE }}
                    className="mt-9 flex flex-wrap items-center gap-4"
                  >
                    <MagneticButton
                      href="#trial"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-[#090A0F] transition-colors hover:bg-stone-200 whitespace-nowrap"
                    >
                      <span>Book Free Trial</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </MagneticButton>

                    <a
                      href="#spaces"
                      className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-stone-300 transition-colors hover:text-[#FFFFFF] whitespace-nowrap"
                    >
                      <span>Explore Spaces</span>
                      <ArrowDownRight className="h-4 w-4 text-stone-400" aria-hidden="true" />
                    </a>

                    <PWAInstallButton variant="subtle" />
                  </motion.div>
                </div>

                {/* Bottom Tabular Highlights */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.34, ease: APPLE_EASE }}
                  className="mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-stone-400 tabular-nums lg:mt-0"
                >
                  <div>
                    <span className="block font-display text-lg font-bold text-[#F5F3EE] sm:text-xl">
                      PKR 5,000
                    </span>
                    <span className="mt-0.5 block">Standard / month</span>
                  </div>
                  <div>
                    <span className="block font-display text-lg font-bold text-[#F5F3EE] sm:text-xl">
                      PKR 12,000
                    </span>
                    <span className="mt-0.5 block">Personal Training</span>
                  </div>
                  <div>
                    <span className="block font-display text-lg font-bold text-[#F5F3EE] sm:text-xl">
                      6 AM – 11 PM
                    </span>
                    <span className="mt-0.5 block">Open daily</span>
                  </div>
                </motion.div>
              </div>

              {/* Right Full-Height Moody Editorial Photography Frame */}
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.12, ease: APPLE_EASE }}
                className="relative min-h-[420px] overflow-hidden rounded-3xl border border-stone-200/12 bg-[#111217] lg:col-span-6 lg:min-h-[calc(100svh-10rem)]"
              >
                {!heroImgFailed ? (
                  <motion.img
                    src={HERO_IMAGE_SRC}
                    alt="Apex Fitness Studio luxury dark interior with honed warm travertine stone walls, matte black Olympic racks, and recessed warm architectural lighting"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    style={{ scale: heroImageScale, y: heroImageY }}
                    className="h-full w-full object-cover object-center will-change-transform"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_35%,rgba(196,162,120,0.18),#111217_72%)]"
                    aria-hidden="true"
                  >
                    <Dumbbell className="h-14 w-14 text-stone-500/40" />
                  </div>
                )}

                {/* Subtle dark editorial vignette & bottom depth scrim */}
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(9,10,15,0.58)_100%)]"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#090A0F]/85 via-[#090A0F]/28 to-transparent"
                  aria-hidden="true"
                />

                {/* Quiet editorial caption anchored bottom-left of frame */}
                <div className="pointer-events-none absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-xs text-stone-200/85">
                  <div>
                    <p className="font-medium text-[#FFFFFF]">Main Strength Gallery</p>
                    <p className="mt-0.5 text-stone-300/70">Warm stone · Calibrated iron · F-7 Markaz</p>
                  </div>
                  <p className="font-mono text-[11px] text-stone-300/60 tabular-nums whitespace-nowrap">
                    01 / 04
                  </p>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Studio Spaces Bento, Tilt Memberships & Quick Free Trial Form */}
          <InteractiveShowcase onOpenConcierge={() => setConciergeOpen(true)} />
        </main>

        <Footer
          onOpenLegal={(doc) => setLegalDoc(doc)}
          onOpenQR={() => setQrOpen(true)}
          onOpenLeads={() => setLeadsOpen(true)}
        />

        {/* Interactive Modals, Drawers & Floating Controls */}
        <ReceptionQRModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />

        <OwnerLeadsDrawer
          isOpen={leadsOpen}
          onClose={() => setLeadsOpen(false)}
          leads={leads}
          onLeadsChange={setLeads}
        />

        <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />

        <CookieBanner onOpenPolicy={() => setLegalDoc('cookies')} />

        <AIConcierge isOpen={conciergeOpen} setIsOpen={setConciergeOpen} />
      </div>
    </MotionConfig>
  );
}
