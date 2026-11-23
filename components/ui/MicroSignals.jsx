'use client';

import { motion } from 'framer-motion';

/* Tiny animated accents that sit next to section labels (.00 PROFILE etc).
   Equalizer was being reused everywhere — these give each page its own
   signal. All colored via currentColor like Equalizer. */

/* Blinking REC dot with an expanding ring */
export const RecPulse = ({ size = 10, className = '', style = {} }) => (
  <span
    className={`relative inline-flex items-center justify-center ${className}`}
    style={{ width: size * 2, height: size * 2, ...style }}
    aria-hidden="true"
  >
    <motion.span
      className="absolute inset-0 rounded-full"
      style={{ border: '1.5px solid currentColor' }}
      animate={{ scale: [0.5, 1.15], opacity: [0.8, 0] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
    />
    <motion.span
      className="rounded-full"
      style={{ width: size * 0.7, height: size * 0.7, background: 'currentColor' }}
      animate={{ opacity: [1, 0.35, 1] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
    />
  </span>
);

/* A small waveform line that keeps redrawing itself */
export const WaveDraw = ({ width = 42, className = '', style = {} }) => (
  <svg
    viewBox="0 0 60 16"
    className={className}
    style={{ width, height: (width * 16) / 60, ...style }}
    aria-hidden="true"
  >
    <motion.path
      d="M1 8 C5 8 6 3 10 3 C14 3 14 13 18 13 C22 13 22 5 26 5 C30 5 30 11 34 11 C38 11 38 2 42 2 C46 2 46 12 50 12 C54 12 55 8 59 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
      transition={{ duration: 2.6, times: [0, 0.7, 1], repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);

/* Three dots pulsing in sequence — "on air" feel */
export const SignalDots = ({ size = 5, className = '', style = {} }) => (
  <span className={`inline-flex items-center gap-[5px] ${className}`} style={style} aria-hidden="true">
    {[0, 1, 2].map(i => (
      <motion.span
        key={i}
        className="rounded-full"
        style={{ width: size, height: size, background: 'currentColor' }}
        animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.15, 0.8] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.22 }}
      />
    ))}
  </span>
);

/* Timeline ticks with a playhead sweeping across */
export const TimelineTicks = ({ ticks = 7, width = 46, className = '', style = {} }) => (
  <span
    className={`relative inline-flex items-end gap-[3px] ${className}`}
    style={{ width, height: 12, ...style }}
    aria-hidden="true"
  >
    {Array.from({ length: ticks }).map((_, i) => (
      <span
        key={i}
        style={{
          flex: 1,
          height: i % 3 === 0 ? '100%' : '55%',
          background: 'currentColor',
          opacity: 0.45,
          borderRadius: 1,
        }}
      />
    ))}
    <motion.span
      className="absolute bottom-0 top-0 w-[2px] rounded-full"
      style={{ background: 'currentColor' }}
      animate={{ left: ['0%', '96%'] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
    />
  </span>
);
