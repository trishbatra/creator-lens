'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AudioLines, Bell, Heart, Play, Sparkles, TrendingUp } from 'lucide-react';
import Equalizer from './Equalizer';
import { Starburst, Squiggle } from './Doodles';

/* ── Live REC timecode (ticks at 12fps, formatted HH:MM:SS:FF) ── */
export const RecTimecode = ({ className = '' }) => {
  const [frames, setFrames] = useState(172);
  useEffect(() => {
    const id = setInterval(() => setFrames(f => f + 2), 1000 / 12);
    return () => clearInterval(id);
  }, []);
  const pad = n => String(n).padStart(2, '0');
  const ff = frames % 24;
  const ss = Math.floor(frames / 24) % 60;
  const mm = Math.floor(frames / 1440) % 60;
  const hh = Math.floor(frames / 86400) % 24;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] ${className}`}
      style={{
        background: 'rgba(255,51,51,0.1)',
        border: '1px solid rgba(255,51,51,0.3)',
        color: 'var(--accent)',
      }}
    >
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
      REC {pad(hh)}:{pad(mm)}:{pad(ss)}:{pad(ff)}
    </span>
  );
};

/* ── Mini video player ── */
export const PlayerCard = () => (
  <div
    className="glass-panel-strong w-64 rounded-2xl p-3"
    style={{ border: '1px solid var(--border-strong)' }}
  >
    <div
      className="relative mb-3 h-32 overflow-hidden rounded-xl"
      style={{
        background:
          'linear-gradient(135deg, rgba(255,51,51,0.3), rgba(123,97,255,0.22) 55%, rgba(200,255,71,0.12))',
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        style={{ background: 'var(--accent)', boxShadow: '0 0 32px rgba(255,51,51,0.65)' }}
      >
        <Play className="ml-0.5 h-5 w-5 fill-current text-white" />
      </motion.div>
      <span
        className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-white"
        style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)' }}
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
        REC
      </span>
    </div>
    <div className="mb-2.5 flex items-center justify-between px-0.5">
      <p className="font-mono text-[11px] font-bold" style={{ color: 'var(--text-1)' }}>
        how_i_got_100k.mp4
      </p>
      <span
        className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold"
        style={{ background: 'rgba(200,255,71,0.14)', color: 'var(--accent-2)' }}
      >
        4K
      </span>
    </div>
    <div className="h-1 overflow-hidden rounded-full" style={{ background: 'var(--surface-3)' }}>
      <motion.div
        animate={{ scaleX: [0, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        className="h-full w-full origin-left rounded-full"
        style={{ background: 'linear-gradient(90deg, var(--accent), #FF8C42)' }}
      />
    </div>
  </div>
);

/* ── Rising views stat ── */
export const StatCard = () => (
  <div className="glass-panel w-44 rounded-xl p-3" style={{ border: '1px solid var(--border-strong)' }}>
    <div className="mb-1 flex items-center justify-between">
      <span className="label" style={{ fontSize: '8px' }}>
        Views · 7 days
      </span>
      <TrendingUp className="h-3.5 w-3.5" style={{ color: 'var(--accent-2)' }} />
    </div>
    <p className="font-display text-2xl leading-none" style={{ color: 'var(--text-1)' }}>
      +128.4K
    </p>
    <svg viewBox="0 0 120 32" className="mt-2 h-8 w-full" fill="none" aria-hidden="true">
      <path
        d="M2 27 L18 23 L34 25 L52 15 L70 18 L88 8 L118 3"
        stroke="var(--accent-2)"
        strokeWidth="2"
        strokeLinecap="round"
        className="draw-loop"
        style={{ '--dash': 150 }}
      />
      <circle cx="118" cy="3" r="2.5" fill="var(--accent-2)" />
    </svg>
  </div>
);

/* ── SFX finder chip ── */
export const SfxCard = () => (
  <div
    className="glass-panel flex w-48 items-center gap-3 rounded-xl p-3"
    style={{ border: '1px solid var(--border-strong)' }}
  >
    <div
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
      style={{ background: 'rgba(255,51,51,0.12)' }}
    >
      <AudioLines className="h-4 w-4" style={{ color: 'var(--accent)' }} />
    </div>
    <div className="min-w-0 flex-1">
      <p className="truncate font-mono text-[11px] font-bold" style={{ color: 'var(--text-1)' }}>
        whoosh_04.wav
      </p>
      <Equalizer bars={9} className="mt-1.5 text-[var(--accent-2)]" style={{ height: 10 }} />
    </div>
  </div>
);

/* ── Hook idea card ── */
export const IdeaCard = () => (
  <div
    className="glass-panel w-60 rounded-xl p-3.5"
    style={{ border: '1px solid var(--border-strong)', borderLeft: '3px solid var(--accent)' }}
  >
    <p className="label mb-1.5 flex items-center gap-1.5" style={{ fontSize: '8px' }}>
      <Sparkles className="h-3 w-3" style={{ color: 'var(--accent)' }} />
      Hook idea
    </p>
    <p className="text-xs font-semibold leading-5" style={{ color: 'var(--text-1)' }}>
      &ldquo;Everyone&apos;s stealing this editing trick — and nobody credits the guy who invented it.&rdquo;
    </p>
  </div>
);

/* ── Pinned comment ── */
export const CommentCard = () => (
  <div
    className="glass-panel w-56 rounded-xl p-3.5"
    style={{ border: '1px solid var(--border-strong)' }}
  >
    <div className="mb-2 flex items-center gap-2">
      <div
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold text-white"
        style={{ background: 'linear-gradient(135deg, var(--accent-3), var(--accent))' }}
      >
        AK
      </div>
      <div className="min-w-0">
        <p className="truncate font-mono text-[10px] font-bold" style={{ color: 'var(--text-1)' }}>
          @aakash.edits
        </p>
        <p className="font-mono text-[8px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-3)' }}>
          Pinned by creator
        </p>
      </div>
    </div>
    <p className="text-[11px] leading-4" style={{ color: 'var(--text-2)' }}>
      bro the hook on this one is ILLEGAL 🔥 dropped a sub instantly
    </p>
    <div className="mt-2 flex items-center gap-1.5">
      <motion.span
        animate={{ scale: [1, 1.3, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="inline-flex"
      >
        <Heart className="h-3 w-3 fill-current" style={{ color: 'var(--accent)' }} />
      </motion.span>
      <span className="font-mono text-[9px] font-bold" style={{ color: 'var(--text-3)' }}>
        2.1K
      </span>
    </div>
  </div>
);

/* ── Live subscriber counter ── */
export const SubsCard = () => {
  const [subs, setSubs] = useState(1024);
  useEffect(() => {
    const id = setInterval(() => setSubs(s => s + Math.ceil(Math.random() * 3)), 1800);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      className="glass-panel flex w-48 items-center gap-3 rounded-xl p-3"
      style={{ border: '1px solid var(--border-strong)' }}
    >
      <motion.div
        animate={{ rotate: [0, -14, 12, -8, 0] }}
        transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.4, ease: 'easeInOut' }}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
        style={{ background: 'rgba(200,255,71,0.12)' }}
      >
        <Bell className="h-4 w-4" style={{ color: 'var(--accent-2)' }} />
      </motion.div>
      <div>
        <p className="font-display text-xl leading-none" style={{ color: 'var(--text-1)' }}>
          +{subs.toLocaleString()}
        </p>
        <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em]" style={{ color: 'var(--text-3)' }}>
          Subs this week
        </p>
      </div>
    </div>
  );
};

/* ── Entrance + idle float wrapper ──
   The card swoops in from a side with a spring, lands, then keeps
   bobbing forever. Mount-only (no whileInView) so it never replays
   on state changes or scroll. */
export const CardFly = ({
  children,
  from = 'left',
  delay = 0,
  rotate = 0,
  bob = 11,
  duration = 6,
  className = '',
  style = {},
}) => {
  const offX = from === 'left' ? -160 : from === 'right' ? 160 : 0;
  const offY = from === 'up' ? -130 : from === 'down' ? 130 : 44;
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, x: offX, y: offY, rotate: rotate + (from === 'right' ? 18 : -18), scale: 0.7 }}
      animate={{ opacity: 1, x: 0, y: 0, rotate, scale: 1 }}
      transition={{
        delay,
        type: 'spring',
        stiffness: 68,
        damping: 13,
        mass: 1.05,
        opacity: { delay, duration: 0.4, ease: 'easeOut' },
      }}
    >
      <motion.div
        animate={{ y: [0, -bob, 0] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay: delay + 1.1 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

/* ── Full floating composition ──
   Each card sits in a .parallax-layer (driven by --mx/--my CSS vars set
   by the parent's pointermove) and bobs on its own transform loop. */
const FloatingStudio = ({ className = '' }) => (
  <div className={`pointer-events-none relative select-none ${className}`} aria-hidden="true">
    {/* Morphing glow blob behind everything */}
    <div
      className="blob-morph absolute left-[18%] top-[12%] h-72 w-72"
      style={{
        background:
          'radial-gradient(circle at 35% 35%, rgba(255,51,51,0.22), rgba(123,97,255,0.14) 60%, transparent 75%)',
        filter: 'blur(34px)',
        opacity: 0.85,
      }}
    />

    <div className="parallax-layer absolute left-[2%] top-[6%]" style={{ '--depth': 16 }}>
      <CardFly from="left" delay={0.15} rotate={-3} bob={12} duration={5.4}>
        <PlayerCard />
      </CardFly>
    </div>

    <div className="parallax-layer absolute right-[4%] top-[0%]" style={{ '--depth': 32 }}>
      <CardFly from="right" delay={0.35} rotate={4} bob={9} duration={6.2}>
        <StatCard />
      </CardFly>
    </div>

    <div className="parallax-layer absolute bottom-[4%] left-[14%]" style={{ '--depth': 38 }}>
      <CardFly from="left" delay={0.55} rotate={2} bob={10} duration={5.8}>
        <SfxCard />
      </CardFly>
    </div>

    <div className="parallax-layer absolute bottom-[14%] right-[2%]" style={{ '--depth': 24 }}>
      <CardFly from="right" delay={0.75} rotate={-4} bob={11} duration={6.6}>
        <IdeaCard />
      </CardFly>
    </div>

    <Starburst className="spin-slow absolute right-[30%] top-[38%] h-8 w-8 opacity-90" />
    <Squiggle className="absolute bottom-[2%] right-[28%] h-5 w-24 opacity-70" />
  </div>
);

export default FloatingStudio;
