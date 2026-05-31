'use client';

import React, { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Copy,
  Film,
  Loader2,
  PenLine,
  RefreshCcw,
  Zap,
} from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import ScriptModal from '@/components/ScriptModal';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const IdeasPage = () => {
  const { token } = useContext(AuthContext);
  const router = useRouter();

  const [channelData, setChannelData] = useState({});
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('ideasSetupData');
      if (stored) setChannelData(JSON.parse(stored));
    } catch {}
  }, []);

  const channelStats = channelData.stats || {};
  const channelVerdict = channelData.results?.verdict || '';

  const [view, setView] = useState('setup');
  const [isLoading, setIsLoading] = useState(false);
  const [ideas, setIdeas] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [setup, setSetup] = useState({
    country: 'India',
    audience: ['Gen Z (13-24)'],
    language: 'Hinglish',
    preferredLength: 'shorts',
  });

  const toggleAudience = a =>
    setSetup(s => ({
      ...s,
      audience: s.audience.includes(a)
        ? s.audience.filter(x => x !== a)
        : [...s.audience, a],
    }));

  const [activeIdea, setActiveIdea] = useState(null);
  const [generatedScript, setGeneratedScript] = useState(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scriptPrefs, setScriptPrefs] = useState({
    approach: 'straight-up',
    pacing: 'Fast & Energetic',
    cta: 'Subscribe for more',
    language: setup.language,
    notes: '',
    targetSeconds: 60,
  });

  const generateIdeas = async (isRefresh = false) => {
    isRefresh ? setIsRefreshing(true) : setIsLoading(true);
    try {
      const res = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...setup, verdict: channelVerdict, stats: channelStats }),
      });
      const data = await res.json();
      if (res.ok) {
        setIdeas(data);
        setView('ideas');
        setActiveFilter('all');
      }
    } catch {
      /* silent */
    } finally {
      isRefresh ? setIsRefreshing(false) : setIsLoading(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!activeIdea) return;
    setIsGeneratingScript(true);
    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: activeIdea.title,
          type: activeIdea.type,
          reasoning: activeIdea.reasoning || '',
          approach: scriptPrefs.approach,
          cta: scriptPrefs.cta,
          language: scriptPrefs.language,
          extraNotes: scriptPrefs.notes,
          targetSeconds: scriptPrefs.targetSeconds ?? 60,
        }),
      });
      const data = await res.json();
      if (res.ok) setGeneratedScript(data.script);
    } catch {
      /* silent */
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const closeModal = () => {
    setActiveIdea(null);
    setGeneratedScript(null);
    setScriptPrefs(p => ({ ...p, notes: '', approach: 'straight-up', targetSeconds: 60 }));
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript || '').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const countryFlags = {
    India: '🇮🇳',
    US: '🇺🇸',
    UK: '🇬🇧',
    Canada: '🇨🇦',
    Australia: '🇦🇺',
    Other: '🌍',
  };

  const allIdeas = [
    ...(ideas?.shorts || []).map(i => ({ ...i, type: 'short' })),
    ...(ideas?.longForm || []).map(i => ({ ...i, type: 'long' })),
  ];

  /* Pill button style helper */
  const pillBtn = (active) => ({
    padding: '6px 14px',
    borderRadius: '6px',
    border: active ? '1px solid rgba(255,51,51,0.5)' : '1px solid var(--border)',
    background: active ? 'rgba(255,51,51,0.1)' : 'var(--surface-2)',
    color: active ? 'var(--text-1)' : 'var(--text-3)',
    fontSize: '12px',
    fontFamily: 'Space Grotesk, sans-serif',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  });

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--text-1)' }}>
      <ScriptModal
        activeIdea={activeIdea}
        closeScriptModal={closeModal}
        generatedScript={generatedScript}
        setGeneratedScript={setGeneratedScript}
        scriptPrefs={scriptPrefs}
        setScriptPrefs={setScriptPrefs}
        handleGenerateScript={handleGenerateScript}
        isGeneratingScript={isGeneratingScript}
        copyToClipboard={copyToClipboard}
        copied={copied}
        onGoToEdit={() => router.push('/dashboard')}
      />

      {/* ── Header ── */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl"
        style={{
          background: 'rgba(8,8,8,0.92)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <BrandMark compact />
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-1.5 font-mono text-xs font-semibold transition-colors"
            style={{ color: 'var(--text-3)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
          >
            <ChevronDown className="h-3.5 w-3.5 rotate-90" />
            Dashboard
          </button>
        </div>
      </header>

      {view === 'setup' ? (
        /* ─────────────────── SETUP FORM ─────────────────── */
        <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
          {/* Section header */}
          <div className="mb-10" data-animate>
            <p className="label mb-4">.01 SETUP</p>
            <h1
              className="font-display gradient-text-red leading-none"
              style={{ fontSize: 'clamp(3.5rem, 8vw, 5.5rem)' }}
            >
              FIND YOUR
            </h1>
            <h1
              className="font-display leading-none"
              style={{ fontSize: 'clamp(3.5rem, 8vw, 5.5rem)', color: 'var(--text-1)' }}
            >
              BEST IDEAS.
            </h1>
            <p className="mt-4 text-sm leading-6" style={{ color: 'var(--text-3)' }}>
              Tell us about your channel — we&apos;ll generate ideas that actually fit.
            </p>
          </div>

          {/* Form */}
          <div className="space-y-8">
            {/* Country */}
            <div data-animate>
              <p
                className="mb-3 font-mono font-semibold uppercase tracking-[0.18em]"
                style={{ fontSize: '10px', color: 'var(--text-2)' }}
              >
                Your country
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(countryFlags).map(([c, flag]) => (
                  <button
                    key={c}
                    onClick={() => setSetup(s => ({ ...s, country: c }))}
                    style={pillBtn(setup.country === c)}
                    onMouseEnter={e => {
                      if (setup.country !== c) {
                        e.currentTarget.style.borderColor = 'var(--border-strong)';
                        e.currentTarget.style.color = 'var(--text-2)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (setup.country !== c) {
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.color = 'var(--text-3)';
                      }
                    }}
                  >
                    {flag} {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Audience */}
            <div data-animate>
              <div className="mb-3 flex items-center justify-between">
                <p
                  className="font-mono font-semibold uppercase tracking-[0.18em]"
                  style={{ fontSize: '10px', color: 'var(--text-2)' }}
                >
                  Target audience
                </p>
                <span
                  className="font-mono"
                  style={{ fontSize: '9px', color: 'var(--text-4)' }}
                >
                  Select all that apply
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  'Gen Z (13-24)',
                  'Millennials (25-35)',
                  'General public',
                  'Professionals',
                  'Students',
                  'Parents',
                ].map(a => {
                  const sel = setup.audience.includes(a);
                  return (
                    <button
                      key={a}
                      onClick={() => toggleAudience(a)}
                      style={pillBtn(sel)}
                      onMouseEnter={e => {
                        if (!sel) {
                          e.currentTarget.style.borderColor = 'var(--border-strong)';
                          e.currentTarget.style.color = 'var(--text-2)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!sel) {
                          e.currentTarget.style.borderColor = 'var(--border)';
                          e.currentTarget.style.color = 'var(--text-3)';
                        }
                      }}
                    >
                      {sel && (
                        <span style={{ marginRight: '4px', color: 'var(--accent)' }}>✓</span>
                      )}
                      {a}
                    </button>
                  );
                })}
              </div>
              {setup.audience.length === 0 && (
                <p
                  className="mt-2 text-xs font-semibold"
                  style={{ color: 'var(--accent)' }}
                >
                  Pick at least one
                </p>
              )}
            </div>

            {/* Language */}
            <div data-animate>
              <p
                className="mb-3 font-mono font-semibold uppercase tracking-[0.18em]"
                style={{ fontSize: '10px', color: 'var(--text-2)' }}
              >
                Video language
              </p>
              <div className="flex flex-wrap gap-2">
                {['Hinglish', 'Hindi', 'English'].map(l => (
                  <button
                    key={l}
                    onClick={() => setSetup(s => ({ ...s, language: l }))}
                    style={pillBtn(setup.language === l)}
                    onMouseEnter={e => {
                      if (setup.language !== l) {
                        e.currentTarget.style.borderColor = 'var(--border-strong)';
                        e.currentTarget.style.color = 'var(--text-2)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (setup.language !== l) {
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.color = 'var(--text-3)';
                      }
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Format */}
            <div data-animate>
              <p
                className="mb-3 font-mono font-semibold uppercase tracking-[0.18em]"
                style={{ fontSize: '10px', color: 'var(--text-2)' }}
              >
                Preferred format
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { val: 'shorts', label: '⚡ Shorts', sub: '15–60s' },
                  { val: 'medium', label: '🎬 Medium', sub: '2–5 min' },
                  { val: 'long', label: '🎥 Long-form', sub: '8–15 min' },
                ].map(({ val, label, sub }) => (
                  <button
                    key={val}
                    onClick={() => setSetup(s => ({ ...s, preferredLength: val }))}
                    style={pillBtn(setup.preferredLength === val)}
                    onMouseEnter={e => {
                      if (setup.preferredLength !== val) {
                        e.currentTarget.style.borderColor = 'var(--border-strong)';
                        e.currentTarget.style.color = 'var(--text-2)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (setup.preferredLength !== val) {
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.color = 'var(--text-3)';
                      }
                    }}
                    className="flex items-center gap-2"
                  >
                    {label}
                    <span style={{ fontSize: '10px', color: 'var(--text-4)', fontWeight: 400 }}>
                      {sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate button */}
          <motion.button
            onClick={() => generateIdeas(false)}
            disabled={isLoading || setup.audience.length === 0}
            whileHover={{ scale: isLoading || setup.audience.length === 0 ? 1 : 1.01 }}
            whileTap={{ scale: 0.98 }}
            data-animate
            className="mt-10 flex w-full items-center justify-center gap-2.5 rounded-xl py-4 font-sans font-extrabold text-base text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: 'var(--accent)',
              boxShadow: '0 0 24px rgba(255,51,51,0.3)',
            }}
            onMouseEnter={e => {
              if (!isLoading && setup.audience.length > 0) {
                e.currentTarget.style.background = 'var(--accent-hover)';
                e.currentTarget.style.boxShadow = '0 0 36px rgba(255,51,51,0.5)';
              }
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'var(--accent)';
              e.currentTarget.style.boxShadow = '0 0 24px rgba(255,51,51,0.3)';
            }}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                Generate my ideas
              </>
            )}
          </motion.button>
        </div>
      ) : (
        /* ─────────────────── IDEAS VIEW ─────────────────── */
        <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
          {/* Section header */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label mb-3">.02 IDEAS</p>
              <h1
                className="font-display leading-none"
                style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', color: 'var(--text-1)' }}
              >
                YOUR IDEAS.
              </h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  countryFlags[setup.country] + ' ' + setup.country,
                  setup.language,
                  ...setup.audience,
                ].map(tag => (
                  <span
                    key={tag}
                    className="rounded-md px-2.5 py-1 font-mono"
                    style={{
                      fontSize: '10px',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-3)',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setView('setup')}
                className="rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150"
                style={{
                  border: '1px solid var(--border)',
                  background: 'var(--surface-2)',
                  color: 'var(--text-3)',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = 'var(--text-1)';
                  e.currentTarget.style.borderColor = 'var(--border-strong)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = 'var(--text-3)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                Edit setup
              </button>
              <button
                onClick={() => generateIdeas(true)}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150 disabled:opacity-50"
                style={{
                  border: '1px solid rgba(255,51,51,0.3)',
                  background: 'rgba(255,51,51,0.08)',
                  color: 'var(--accent)',
                }}
                onMouseEnter={e => {
                  if (!isRefreshing) {
                    e.currentTarget.style.background = 'rgba(255,51,51,0.14)';
                  }
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,51,51,0.08)';
                }}
              >
                <RefreshCcw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* Filter tabs — underline style */}
          <div
            className="mb-6 flex gap-0"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            {[
              { key: 'all', label: `All  ${allIdeas.length}` },
              { key: 'short', label: `⚡ Shorts  ${ideas?.shorts?.length || 0}` },
              { key: 'long', label: `🎬 Long-form  ${ideas?.longForm?.length || 0}` },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className="px-4 pb-3 pt-1 font-mono text-xs font-semibold transition-all duration-200"
                style={{
                  color: activeFilter === f.key ? 'var(--text-1)' : 'var(--text-3)',
                  borderBottom:
                    activeFilter === f.key
                      ? '2px solid var(--accent)'
                      : '2px solid transparent',
                  marginBottom: '-1px',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Ideas list */}
          <motion.div layout className="space-y-3">
            <AnimatePresence initial={false}>
              {allIdeas.map((item, idx) => {
                const isShort = item.type === 'short';
                const visible = activeFilter === 'all' || activeFilter === item.type;
                if (!visible) return null;
                const idxDisplay = String(idx + 1).padStart(2, '0');
                return (
                  <motion.article
                    key={`${item.type}::${item.title}`}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="group relative overflow-hidden rounded-xl transition-all duration-200"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = isShort
                        ? 'rgba(255,51,51,0.3)'
                        : 'rgba(123,97,255,0.3)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    {/* Hover left accent bar */}
                    <div
                      className="idea-accent-bar"
                      style={{
                        background: isShort ? 'var(--accent)' : 'var(--accent-3)',
                      }}
                    />

                    <div className="flex items-start gap-4 p-5 pl-6">
                      {/* Number */}
                      <span
                        className="font-display leading-none flex-shrink-0 mt-0.5"
                        style={{
                          fontSize: '2.5rem',
                          color: 'var(--text-4)',
                          lineHeight: 1,
                        }}
                      >
                        {idxDisplay}
                      </span>

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2">
                          <span
                            className="rounded-md px-2 py-0.5 font-mono font-bold uppercase"
                            style={{
                              fontSize: '9px',
                              letterSpacing: '0.12em',
                              background: isShort
                                ? 'rgba(255,51,51,0.1)'
                                : 'rgba(123,97,255,0.1)',
                              color: isShort ? 'var(--accent)' : 'var(--accent-3)',
                            }}
                          >
                            {isShort ? 'SHORT' : 'LONG-FORM'}
                          </span>
                        </div>
                        <h3
                          className="font-mono font-bold leading-snug"
                          style={{ fontSize: '0.9375rem', color: 'var(--text-1)' }}
                        >
                          {item.title}
                        </h3>
                        <p
                          className="mt-1.5 line-clamp-2 text-xs leading-5"
                          style={{ color: 'var(--text-3)' }}
                        >
                          {item.reasoning}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex shrink-0 items-center gap-2 self-center">
                        <button
                          onClick={() => {
                            setGeneratedScript(null);
                            setActiveIdea({
                              title: item.title,
                              type: item.type,
                              reasoning: item.reasoning,
                            });
                            setScriptPrefs(p => ({
                              ...p,
                              targetSeconds: item.type === 'long' ? 300 : 60,
                            }));
                          }}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-bold text-white transition-all duration-150"
                          style={{ background: isShort ? 'var(--accent)' : 'var(--accent-3)' }}
                          onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                        >
                          <PenLine className="h-3 w-3" />
                          Script
                        </button>
                        <button
                          onClick={() => navigator.clipboard.writeText(item.title).catch(() => {})}
                          className="grid h-8 w-8 place-items-center rounded-lg transition-all duration-150"
                          style={{
                            border: '1px solid var(--border)',
                            color: 'var(--text-3)',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.borderColor = 'var(--border-strong)';
                            e.currentTarget.style.color = 'var(--text-1)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-3)';
                          }}
                          title="Copy title"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default IdeasPage;
