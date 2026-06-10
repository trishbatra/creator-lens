'use client';

import React, { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  PenLine,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const revealUp = {
  hidden: { opacity: 0, y: 22, filter: 'blur(7px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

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
          className="w-full bg-transparent pb-2 pt-1 text-base font-medium text-white outline-none placeholder:text-[var(--text-4)] transition-colors"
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
      className="w-full bg-transparent pb-2 pt-1 text-base font-medium text-white outline-none placeholder:text-[var(--text-4)] transition-colors"
      style={{ borderBottom: '1px solid var(--border-strong)' }}
      onFocus={e => (e.currentTarget.style.borderBottomColor = 'var(--accent)')}
      onBlur={e => (e.currentTarget.style.borderBottomColor = 'var(--border-strong)')}
    />
  </div>
);

/* ── Feature chip ────────────────────────────────── */
const FeatureIcon = ({ icon: IconComponent, label }) => (
  <div className="flex items-center gap-2">
    <div
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
      style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}
    >
      <IconComponent className="h-3.5 w-3.5" />
    </div>
    <span className="font-mono text-[11px]" style={{ color: 'var(--text-3)' }}>
      {label}
    </span>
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

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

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
    <main className="relative min-h-screen overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--text-1)' }}>
      <MotionAtmosphere />
      <div className="relative z-10 grid min-h-screen lg:grid-cols-[45%_55%]">

        {/* ── LEFT COLUMN — editorial panel ── */}
        <section
          className="glass-panel relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12"
          style={{ borderRight: '1px solid var(--border)' }}
        >
          {/* Background red corner glow */}
          <div
            className="pointer-events-none absolute right-0 top-0 h-[50vh] w-[50vh] opacity-30"
            style={{
              background:
                'radial-gradient(circle at top right, rgba(255,51,51,0.35) 0%, transparent 70%)',
            }}
          />
          {/* Diagonal decorative line */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 top-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, white 0, white 1px, transparent 0, transparent 50%)',
              backgroundSize: '40px 40px',
            }}
          />
          <motion.div
            className="motion-orbit right-[-7rem] top-[22%] h-72 w-72 opacity-60"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="motion-orbit bottom-[14%] left-[-8rem] h-56 w-56 opacity-35"
            animate={{ rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          />

          {/* Top: BrandMark */}
          <div className="relative z-10">
            <BrandMark />
          </div>

          {/* Center: editorial text block */}
          <motion.div
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.12, delayChildren: 0.12 }}
            className="relative z-10 flex-1 flex flex-col justify-center py-12"
          >
            {/* Section label */}
            <motion.p variants={revealUp} transition={{ duration: 0.6 }} className="label mb-6">The Creator's OS</motion.p>

            {/* Big stacked editorial text */}
            <div className="space-y-0 leading-none">
              <motion.p
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display gradient-text-red block"
                style={{ fontSize: 'clamp(4.5rem, 8vw, 7rem)', lineHeight: 0.95 }}
              >
                GROW.
              </motion.p>
              <motion.p
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display block"
                style={{
                  fontSize: 'clamp(4.5rem, 8vw, 7rem)',
                  lineHeight: 0.95,
                  color: 'var(--text-1)',
                }}
              >
                CREATE.
              </motion.p>
              <motion.p
                variants={revealUp}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="font-display block"
                style={{
                  fontSize: 'clamp(4.5rem, 8vw, 7rem)',
                  lineHeight: 0.95,
                  color: 'var(--text-3)',
                }}
              >
                DOMINATE.
              </motion.p>
            </div>

            {/* Feature dot list */}
            <motion.div variants={revealUp} transition={{ duration: 0.65 }} className="mt-8 flex flex-wrap gap-x-3 gap-y-1">
              {[
                'Script Writer',
                'Idea Engine',
                'Hook Generator',
                'SFX Finder',
                'Stock Footage',
                'Channel Audit',
              ].map((feat, i) => (
                <React.Fragment key={feat}>
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: 'var(--text-3)' }}
                  >
                    {feat}
                  </span>
                  {i < 5 && (
                    <span style={{ color: 'var(--text-4)', fontSize: '11px' }}>·</span>
                  )}
                </React.Fragment>
              ))}
            </motion.div>
          </motion.div>

          {/* Bottom: social proof + feature icons */}
          <div className="relative z-10">
            {/* Divider */}
            <div
              className="mb-6 h-px w-full"
              style={{ background: 'var(--border)' }}
            />
            <p
              className="mb-4 font-mono text-[11px]"
              style={{ color: 'var(--text-3)' }}
            >
              Trusted by creators who ship.
            </p>
            <div className="grid grid-cols-3 gap-3">
              <FeatureIcon icon={Search} label="Channel audit" />
              <FeatureIcon icon={Sparkles} label="Ideas engine" />
              <FeatureIcon icon={PenLine} label="Script writer" />
            </div>
          </div>
        </section>

        {/* ── RIGHT COLUMN — form ── */}
        <section
          className="flex min-h-screen items-center justify-center px-6 py-12"
          style={{ background: 'transparent' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="glass-panel-strong interactive-card w-full max-w-sm overflow-hidden rounded-2xl p-6 sm:p-7"
          >
            {/* Mobile: BrandMark */}
            <div className="mb-10 lg:hidden">
              <BrandMark />
            </div>

            {/* Heading */}
            <div className="mb-10">
              <p className="label mb-3">
                {isRegister ? 'Create account' : 'Sign in'}
              </p>
              <h1
                className="font-mono font-bold leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', color: 'var(--text-1)' }}
              >
                {isRegister ? 'Join free.' : 'Welcome back.'}
              </h1>
              <p
                className="mt-2 text-sm leading-6"
                style={{ color: 'var(--text-3)' }}
              >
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
              <PasswordField
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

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
            <p
              className="mt-8 text-center text-sm"
              style={{ color: 'var(--text-3)' }}
            >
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
