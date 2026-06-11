'use client';

import React, { useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Zap } from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';
import AmbientGlyphs from '@/components/ui/AmbientGlyphs';
import RotatingWord from '@/components/ui/RotatingWord';
import Equalizer from '@/components/ui/Equalizer';
import FloatingStudio, { RecTimecode } from '@/components/ui/FloatingStudio';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { Starburst } from '@/components/ui/Doodles';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const revealUp = {
  hidden: { opacity: 0, y: 22, filter: 'blur(7px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

const HERO_WORDS = ['SCRIPT.', 'HOOK.', 'IDEA.', 'SHORT.', 'BANGER.'];

const FEATURES = [
  'SCRIPT STUDIO',
  'IDEAS ENGINE',
  'HOOK GENERATOR',
  'SFX FINDER',
  'STOCK FOOTAGE',
  'CHANNEL AUDIT',
];

/* ── Password field ──────────────────────────────── */
const PasswordField = ({ value, onChange }) => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="space-y-1">
      <label
        className="block font-mono uppercase tracking-[0.18em]"
        style={{ fontSize: '9px', color: 'var(--text-3)' }}
      >
        Password
      </label>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          required
          value={value}
          onChange={onChange}
          placeholder="••••••••••••"
          className="w-full bg-transparent pb-2 pt-1 text-base font-medium text-[var(--text-1)] outline-none placeholder:text-[var(--text-4)] transition-colors"
          style={{ borderBottom: '1px solid var(--border-strong)' }}
          onFocus={e => (e.currentTarget.style.borderBottomColor = 'var(--accent)')}
          onBlur={e => (e.currentTarget.style.borderBottomColor = 'var(--border-strong)')}
        />
        <button
          type="button"
          onClick={() => setShowPassword(c => !c)}
          className="absolute right-0 top-1/2 -translate-y-1/2 transition-colors"
          style={{ color: 'var(--text-3)' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

/* ── Underline input ─────────────────────────────── */
const UnderlineInput = ({ label, type, value, onChange, placeholder, required }) => (
  <div className="space-y-1">
    <label
      className="block font-mono uppercase tracking-[0.18em]"
      style={{ fontSize: '9px', color: 'var(--text-3)' }}
    >
      {label}
    </label>
    <input
      type={type}
      required={required}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-transparent pb-2 pt-1 text-base font-medium text-[var(--text-1)] outline-none placeholder:text-[var(--text-4)] transition-colors"
      style={{ borderBottom: '1px solid var(--border-strong)' }}
      onFocus={e => (e.currentTarget.style.borderBottomColor = 'var(--accent)')}
      onBlur={e => (e.currentTarget.style.borderBottomColor = 'var(--border-strong)')}
    />
  </div>
);

/* ── Main component ──────────────────────────────── */
const AuthPage = ({ mode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, user } = useContext(AuthContext);
  const router = useRouter();
  const isRegister = mode === 'register';
  const parallaxRef = useRef(null);

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  const handleParallax = e => {
    const el = parallaxRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    el.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister ? { name, email, password } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed');
        return;
      }
      login(data.user, data.token);
      router.push('/dashboard');
    } catch {
      setError('Could not reach the backend. Start the API server and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ background: 'var(--bg)', color: 'var(--text-1)' }}
    >
      <MotionAtmosphere />
      <AmbientGlyphs />
      <div className="relative z-10 grid min-h-screen lg:grid-cols-[52%_48%]">

        {/* ── LEFT COLUMN — animated studio panel ── */}
        <section
          ref={parallaxRef}
          onPointerMove={handleParallax}
          className="glass-panel relative hidden overflow-hidden lg:flex lg:flex-col lg:p-12"
          style={{ borderRight: '1px solid var(--border)' }}
        >
          {/* Red corner glow */}
          <div
            className="pointer-events-none absolute right-0 top-0 h-[50vh] w-[50vh] opacity-30"
            style={{
              background:
                'radial-gradient(circle at top right, rgba(255,51,51,0.35) 0%, transparent 70%)',
            }}
          />
          {/* Diagonal texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, var(--text-1) 0, var(--text-1) 1px, transparent 0, transparent 50%)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Top: brand + live timecode */}
          <div className="relative z-10 flex items-center justify-between">
            <BrandMark />
            <div className="flex items-center gap-3">
              <RecTimecode />
              <ThemeToggle />
            </div>
          </div>

          {/* Middle: kinetic headline */}
          <motion.div
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.12, delayChildren: 0.1 }}
            className="relative z-10 pt-10"
          >
            <motion.p
              variants={revealUp}
              transition={{ duration: 0.6 }}
              className="label mb-5 flex items-center gap-3"
            >
              The Creator&apos;s OS
              <Equalizer bars={5} className="text-[var(--accent)]" style={{ height: 12 }} />
            </motion.p>

            <h1 className="relative leading-none">
              <motion.span
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display block"
                style={{ fontSize: 'clamp(3.6rem, 6.2vw, 5.6rem)', lineHeight: 0.95, color: 'var(--text-1)' }}
              >
                YOUR NEXT
              </motion.span>
              <motion.span
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                <RotatingWord
                  words={HERO_WORDS}
                  className="font-display gradient-text-red"
                  style={{ fontSize: 'clamp(3.6rem, 6.2vw, 5.6rem)', lineHeight: 0.95 }}
                />
              </motion.span>
              <motion.span
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-outline block"
                style={{ fontSize: 'clamp(3.6rem, 6.2vw, 5.6rem)', lineHeight: 0.95 }}
              >
                STARTS HERE.
              </motion.span>
              <Starburst className="spin-slow absolute -top-4 right-[18%] h-9 w-9" />
            </h1>

            <motion.p
              variants={revealUp}
              transition={{ duration: 0.65 }}
              className="serif-accent mt-5 text-2xl"
              style={{ color: 'var(--text-2)' }}
            >
              for creators who <span style={{ color: 'var(--accent)' }}>actually</span> ship.
            </motion.p>
          </motion.div>

          {/* Floating product illustration */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="relative z-0 min-h-[300px] flex-1"
          >
            <FloatingStudio className="h-full w-full" />
          </motion.div>

          {/* Bottom: feature marquee */}
          <div className="relative z-10">
            <div className="mb-4 h-px w-full" style={{ background: 'var(--border)' }} />
            <div className="overflow-hidden">
              <div className="marquee-track">
                {[...FEATURES, ...FEATURES].map((feature, i) => (
                  <span
                    key={i}
                    className="font-display flex items-center px-5"
                    style={{
                      fontSize: '1rem',
                      letterSpacing: '0.1em',
                      color: i % 2 ? 'var(--text-4)' : 'var(--text-3)',
                    }}
                  >
                    {feature}
                    <span className="ml-10" style={{ color: 'var(--accent)', fontSize: '0.6rem' }}>
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── RIGHT COLUMN — form ── */}
        <section className="flex min-h-screen items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="glass-panel-strong glow-ring relative w-full max-w-sm rounded-2xl p-6 sm:p-7"
          >
            {/* Mobile: brand + mini headline */}
            <div className="mb-10 space-y-6 lg:hidden">
              <div className="flex items-center justify-between">
                <BrandMark />
                <RecTimecode />
              </div>
              <div className="leading-none">
                <span
                  className="font-display block"
                  style={{ fontSize: '2.6rem', lineHeight: 0.95, color: 'var(--text-1)' }}
                >
                  YOUR NEXT
                </span>
                <RotatingWord
                  words={HERO_WORDS}
                  className="font-display gradient-text-red"
                  style={{ fontSize: '2.6rem', lineHeight: 0.95 }}
                />
              </div>
            </div>

            {/* Heading */}
            <div className="relative mb-10">
              <Starburst className="spin-slow absolute -top-1 right-0 h-7 w-7" color="var(--accent)" />
              <p className="label mb-3">{isRegister ? 'Create account' : 'Sign in'}</p>
              <h1
                className="font-mono font-bold leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', color: 'var(--text-1)' }}
              >
                {isRegister ? 'Join free.' : 'Welcome back.'}
              </h1>
              <p className="mt-2 text-sm leading-6" style={{ color: 'var(--text-3)' }}>
                {isRegister
                  ? 'Create an account to save audits, scripts, and channel history.'
                  : 'Log in to continue your creator growth dashboard.'}
              </p>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 rounded-lg border px-4 py-3 text-sm font-semibold"
                style={{
                  background: 'rgba(255,51,51,0.08)',
                  borderColor: 'rgba(255,51,51,0.25)',
                  color: '#FF5555',
                }}
              >
                {error}
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-7">
              {isRegister && (
                <UnderlineInput
                  label="Name"
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your creator name"
                />
              )}
              <UnderlineInput
                label="Email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
              <PasswordField value={password} onChange={e => setPassword(e.target.value)} />

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: submitting ? 1 : 1.01 }}
                whileTap={{ scale: submitting ? 1 : 0.98 }}
                className="magnetic-button group mt-2 flex w-full items-center justify-center gap-2.5 rounded-xl py-4 font-sans text-base font-extrabold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  background: 'var(--accent)',
                  boxShadow: '0 0 20px rgba(255,51,51,0.3)',
                }}
                onMouseEnter={e => {
                  if (!submitting) {
                    e.currentTarget.style.background = 'var(--accent-hover)';
                    e.currentTarget.style.boxShadow = '0 0 32px rgba(255,51,51,0.5)';
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'var(--accent)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(255,51,51,0.3)';
                }}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                {isRegister ? 'Create account' : 'Log in'}
                {!submitting && (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                )}
              </motion.button>
            </form>

            {/* Switch link */}
            <p className="mt-8 text-center text-sm" style={{ color: 'var(--text-3)' }}>
              {isRegister ? 'Already have an account? ' : 'New here? '}
              <button
                onClick={() => router.push(isRegister ? '/' : '/register')}
                className="font-semibold transition-colors"
                style={{ color: 'var(--text-2)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-2)')}
              >
                {isRegister ? 'Log in →' : 'Create account →'}
              </button>
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
};

export default AuthPage;
