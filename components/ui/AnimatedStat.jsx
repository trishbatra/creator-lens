'use client';

import { useEffect, useRef } from 'react';
import { motion, useInView, animate } from 'framer-motion';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const AnimatedStat = ({ icon: Icon, label, value, delay = 0 }) => {
  const numRef = useRef(null);
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: true });
  const rawNum =
    typeof value === 'number'
      ? value
      : Number(String(value ?? '0').replace(/[^0-9]/g, '')) || 0;

  useEffect(() => {
    if (!isInView || !numRef.current || rawNum === 0) return;
    const el = numRef.current;
    const ctrl = animate(0, rawNum, {
      duration: 1.6,
      ease: 'easeOut',
      delay,
      onUpdate: v => {
        el.textContent =
          v >= 1000 ? `${(v / 1000).toFixed(1)}K` : Math.round(v).toLocaleString();
      },
    });
    return ctrl.stop;
  }, [isInView, rawNum, delay]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, scale: 1.01 }}
      className="group relative overflow-hidden rounded-xl border transition-all duration-200"
      style={{
        background: 'var(--surface)',
        borderColor: 'var(--border)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--border-strong)';
        e.currentTarget.style.boxShadow = '0 0 28px rgba(255,51,51,0.12)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Content */}
      <div className="relative z-10 p-4">
        <div className="mb-3 flex items-center gap-2">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ background: 'var(--surface-3)' }}
          >
            <Icon className="h-4 w-4" style={{ color: 'var(--text-3)' }} />
          </div>
          <p
            className="font-mono uppercase tracking-[0.2em] truncate"
            style={{ fontSize: '9px', color: 'var(--text-3)' }}
          >
            {label}
          </p>
        </div>

        <p
          ref={numRef}
          className="font-display leading-none tracking-normal"
          style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', color: 'var(--text-1)' }}
        >
          {rawNum > 0 ? rawNum.toLocaleString() : (value ?? 'N/A')}
        </p>
      </div>

      {/* Red bottom accent bar */}
      <div
        className="absolute bottom-0 left-0 h-[2px] w-full transition-all duration-300 group-hover:opacity-100"
        style={{
          background: 'linear-gradient(90deg, var(--accent) 0%, transparent 100%)',
          opacity: 0.4,
        }}
      />
    </motion.div>
  );
};

export default AnimatedStat;
