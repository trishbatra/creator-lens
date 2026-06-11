'use client';

import { motion } from 'framer-motion';

/* Studio-themed ambient backdrop: faint outlined YouTube/creator glyphs
   drifting at the edges. Colors run through theme tokens (--ghost-*) so
   they show in both dark and light mode. */

const stroke = { fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

const PlayGlyph = props => (
  <svg viewBox="0 0 48 48" {...props}>
    <rect x="4" y="8" width="40" height="32" rx="9" stroke="currentColor" {...stroke} />
    <path d="M20 17 L32 24 L20 31 Z" stroke="currentColor" {...stroke} />
  </svg>
);

const WaveGlyph = props => (
  <svg viewBox="0 0 56 32" {...props}>
    <path d="M3 16 V16 M11 10 V22 M19 4 V28 M27 12 V20 M35 7 V25 M43 13 V19 M51 9 V23" stroke="currentColor" {...stroke} />
  </svg>
);

const SparkGlyph = props => (
  <svg viewBox="0 0 40 40" {...props}>
    <path d="M20 3 L23 17 L37 20 L23 23 L20 37 L17 23 L3 20 L17 17 Z" stroke="currentColor" {...stroke} />
  </svg>
);

const BellGlyph = props => (
  <svg viewBox="0 0 40 44" {...props}>
    <path d="M20 5 C13 5 9 11 9 17 V26 L5 32 H35 L31 26 V17 C31 11 27 5 20 5 Z" stroke="currentColor" {...stroke} />
    <path d="M16 36 C16 39 18 41 20 41 C22 41 24 39 24 36" stroke="currentColor" {...stroke} />
  </svg>
);

const RecGlyph = props => (
  <svg viewBox="0 0 40 40" {...props}>
    <circle cx="20" cy="20" r="16" stroke="currentColor" {...stroke} />
    <circle cx="20" cy="20" r="6" fill="currentColor" stroke="none" />
  </svg>
);

const HeartGlyph = props => (
  <svg viewBox="0 0 40 36" {...props}>
    <path d="M20 33 C8 24 3 17 3 11 C3 6 7 3 11.5 3 C15 3 18 5 20 8 C22 5 25 3 28.5 3 C33 3 37 6 37 11 C37 17 32 24 20 33 Z" stroke="currentColor" {...stroke} />
  </svg>
);

const ThumbGlyph = props => (
  <svg viewBox="0 0 44 42" {...props}>
    <path d="M4 20 H11 V38 H4 Z" stroke="currentColor" {...stroke} />
    <path d="M11 36 L16 38 H32 C35 38 37 36 36.5 33 L39 22 C39.5 19 37.5 17 35 17 H25 L27 8 C27.5 4.5 24 2 21.5 4.5 L11 20" stroke="currentColor" {...stroke} />
  </svg>
);

const CameraGlyph = props => (
  <svg viewBox="0 0 48 36" {...props}>
    <rect x="3" y="6" width="28" height="24" rx="6" stroke="currentColor" {...stroke} />
    <path d="M31 14 L45 7 V29 L31 22" stroke="currentColor" {...stroke} />
    <circle cx="12" cy="13" r="2.5" stroke="currentColor" {...stroke} />
  </svg>
);

const CcGlyph = props => (
  <svg viewBox="0 0 48 36" {...props}>
    <rect x="3" y="3" width="42" height="30" rx="7" stroke="currentColor" {...stroke} />
    <path d="M20 14 C18 12 13 12.5 13 18 C13 23.5 18 24 20 22" stroke="currentColor" {...stroke} />
    <path d="M35 14 C33 12 28 12.5 28 18 C28 23.5 33 24 35 22" stroke="currentColor" {...stroke} />
  </svg>
);

const SubBtnGlyph = props => (
  <svg viewBox="0 0 56 26" {...props}>
    <rect x="2" y="2" width="52" height="22" rx="6" stroke="currentColor" {...stroke} />
    <path d="M10 13 H30 M10 8.5 H38" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    <path d="M42 8 L48 13 L42 18" stroke="currentColor" {...stroke} />
  </svg>
);

const TimerGlyph = props => (
  <svg viewBox="0 0 40 44" {...props}>
    <circle cx="20" cy="25" r="15" stroke="currentColor" {...stroke} />
    <path d="M20 17 V25 L26 28 M15 3 H25 M20 3 V8" stroke="currentColor" {...stroke} />
  </svg>
);

/* [Glyph, top, left, size(px), color, depth(float px), duration, rotate] */
const GLYPHS = [
  [PlayGlyph,   '12%', '4%',  44, 'var(--ghost-1)',          14, 17, -8],
  [SparkGlyph,  '26%', '92%', 30, 'rgba(255,51,51,0.16)',    18, 14, 12],
  [WaveGlyph,   '62%', '3%',  52, 'rgba(200,255,71,0.14)',   12, 19, 6],
  [BellGlyph,   '78%', '91%', 36, 'var(--ghost-1)',          16, 16, -10],
  [RecGlyph,    '7%',  '70%', 30, 'rgba(255,51,51,0.13)',    12, 21, 0],
  [HeartGlyph,  '88%', '34%', 30, 'rgba(123,97,255,0.18)',   15, 18, 9],
  [SparkGlyph,  '46%', '96%', 20, 'var(--ghost-2)',          10, 13, -14],
  [ThumbGlyph,  '34%', '2%',  36, 'var(--ghost-1)',          14, 20, 7],
  [CameraGlyph, '90%', '74%', 44, 'var(--ghost-1)',          13, 18, -6],
  [CcGlyph,     '5%',  '38%', 38, 'var(--ghost-2)',          11, 22, 4],
  [SubBtnGlyph, '70%', '94%', 48, 'rgba(255,51,51,0.12)',    14, 19, 8],
  [TimerGlyph,  '92%', '8%',  32, 'rgba(200,255,71,0.12)',   12, 17, -9],
  [PlayGlyph,   '52%', '1%',  24, 'var(--ghost-2)',          10, 15, 11],
];

const AmbientGlyphs = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
    {GLYPHS.map(([Glyph, top, left, size, color, depth, duration, rot], i) => (
      <motion.div
        key={i}
        className="absolute"
        style={{ top, left, width: size, color }}
        animate={{ y: [0, -depth, 0], rotate: [rot, rot + 6, rot] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay: i * 1.3 }}
      >
        <Glyph style={{ width: '100%', height: 'auto' }} />
      </motion.div>
    ))}
  </div>
);

export default AmbientGlyphs;
