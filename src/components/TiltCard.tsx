import React, { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

interface TiltCardProps {
  children: React.ReactNode;
  accent?: 'cyan' | 'emerald';
  className?: string;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  accent = 'cyan',
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);

  const rotateX = useSpring(rotateXRaw, { stiffness: 180, damping: 20, mass: 0.5 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 180, damping: 20, mass: 0.5 });

  const accentRgb = accent === 'emerald' ? '231, 229, 228' : '214, 189, 152';
  const spotlightBorder = useMotionTemplate`radial-gradient(360px circle at ${spotX}px ${spotY}px, rgba(${accentRgb}, 0.38), transparent 70%)`;
  const spotlightGlow = useMotionTemplate`radial-gradient(420px circle at ${spotX}px ${spotY}px, rgba(${accentRgb}, 0.06), transparent 70%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    spotX.set(px);
    spotY.set(py);

    const nx = (px / rect.width - 0.5) * 2;
    const ny = (py / rect.height - 0.5) * 2;
    rotateYRaw.set(nx * 5.5);
    rotateXRaw.set(-ny * 5.5);
  };

  const handleEnter = () => setHovered(true);
  const handleLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full rounded-2xl p-[1px] transition-colors ${className}`}
      >
        {/* Hairline border base + cursor-tracking spotlight border */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10"
          aria-hidden="true"
        />
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            background: spotlightBorder,
            opacity: hovered ? 1 : 0,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
            padding: '1px',
          }}
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col overflow-hidden rounded-[15px] bg-[#0B0F17]/85 p-8 backdrop-blur-xl">
          <motion.div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{ background: spotlightGlow, opacity: hovered ? 1 : 0 }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full flex-col">{children}</div>
        </div>
      </motion.div>
    </div>
  );
};
