'use client';

import { motion } from 'framer-motion';

/* Studio-stage atmosphere v2 — no blurry color blobs.
   Two swaying spotlight cones from the top corners, a soft horizon
   glow behind the hero, the drifting grid, and the scanline.
   All colors run through theme tokens so light mode works. */
const MotionAtmosphere = ({ intensity = 'default' }) => {
  const dense = intensity === 'dense';

  return (
    <div className="motion-atmosphere" aria-hidden="true">
      {/* Horizon glow — wide band, not a circle */}
      <div
        className="absolute inset-x-0 top-0 h-[42vh]"
        style={{
          background:
            'radial-gradient(75% 100% at 50% 0%, var(--stage-glow-1), transparent 72%)',
          opacity: dense ? 0.9 : 0.7,
        }}
      />

      {/* Spotlight cone — left */}
      <motion.div
        className="absolute -top-[12%] left-[6%] h-[80vh] w-[36vw] origin-top"
        style={{
          background:
            'linear-gradient(to bottom, var(--stage-glow-1), transparent 78%)',
          clipPath: 'polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)',
          opacity: dense ? 0.55 : 0.4,
        }}
        animate={{ rotate: [-6, 5, -6] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Spotlight cone — right */}
      <motion.div
        className="absolute -top-[12%] right-[8%] h-[72vh] w-[30vw] origin-top"
        style={{
          background:
            'linear-gradient(to bottom, var(--stage-glow-2), transparent 80%)',
          clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)',
          opacity: dense ? 0.5 : 0.35,
        }}
        animate={{ rotate: [5, -7, 5] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />

      {/* Bottom counter-glow for depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-[26vh]"
        style={{
          background:
            'radial-gradient(70% 100% at 50% 100%, var(--stage-glow-2), transparent 75%)',
          opacity: 0.5,
        }}
      />

      <div className="motion-grid" />
      <div className="motion-scanline" />
    </div>
  );
};

export default MotionAtmosphere;
