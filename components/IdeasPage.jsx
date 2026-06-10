'use client';

import React, { useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Film,
  Globe2,
  Hash,
  Languages,
  LayoutTemplate,
  Loader2,
  Minus,
  PenLine,
  Plus,
  RefreshCcw,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';
import ScriptModal from '@/components/ScriptModal';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const setupReveal = {
  hidden: { opacity: 0, y: 22, filter: 'blur(8px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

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
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 12;
  const [setup, setSetup] = useState({
    country: 'India',
    audience: ['Gen Z (13-24)'],
    language: 'Hinglish',
    preferredLength: 'shorts',
    shortsCount: 5,
    longCount: 3,
    vibes: ['mind-blowing', 'science'],
  });
  const [customCountry, setCustomCountry] = useState('');

  const toggleAudience = a => {
    if (a === 'All') {
      setSetup(s => ({ ...s, audience: ['All'] }));
    } else {
      setSetup(s => ({
        ...s,
        audience: s.audience.includes(a)
          ? s.audience.filter(x => x !== a)
          : [...s.audience.filter(x => x !== 'All'), a],
      }));
    }
  };

  const toggleVibe = key =>
    setSetup(s => ({
      ...s,
      vibes: s.vibes.includes(key)
        ? s.vibes.filter(v => v !== key)
        : [...s.vibes, key],
    }));

  const vibeOptions = [
    { key: 'mind-blowing', label: 'Mind-blowing' },
    { key: 'comedy', label: 'Comedy' },
    { key: 'science', label: 'Science' },
    { key: 'mystery', label: 'Mystery' },
    { key: 'psychology', label: 'Psychology' },
    { key: 'history', label: 'History' },
    { key: 'money', label: 'Money & hustle' },
  ];

  const [toast, setToast] = useState(null);
  const showToast = msg => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const [activeIdea, setActiveIdea] = useState(null);
  const [hookOptions, setHookOptions] = useState(null);
  const [selectedHook, setSelectedHook] = useState(null);
  const [isGeneratingHooks, setIsGeneratingHooks] = useState(false);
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

  const handleGenerateHooks = async () => {
    if (!activeIdea) return;
    setIsGeneratingHooks(true);
    try {
      const res = await fetch('/api/generate-hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: activeIdea.title,
          language: scriptPrefs.language,
          approach: scriptPrefs.approach,
          reasoning: activeIdea.reasoning || '',
        }),
      });
      const data = await res.json();
      if (res.ok) { setHookOptions(data.hooks || []); setSelectedHook(null); }
    } catch { /* silent */ }
    finally { setIsGeneratingHooks(false); }
  };

  const generateIdeas = async (isRefresh = false) => {
    isRefresh ? setIsRefreshing(true) : setIsLoading(true);
    try {
      const res = await fetch('/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...setup,
          country: setup.country === 'Other' && customCountry.trim() ? customCountry.trim() : setup.country,
          verdict: channelVerdict,
          stats: channelStats,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setIdeas(data);
        setView('ideas');
        setActiveFilter('all');
        if (data.truncated) showToast('Some ideas couldn\'t be generated — token limit hit. Try requesting fewer next time.');
      }
    } catch {
      /* silent */
    } finally {
      isRefresh ? setIsRefreshing(false) : setIsLoading(false);
    }
  };

  const handleGenerateScript = async (styleOverride = '') => {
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
          extraNotes: styleOverride || scriptPrefs.notes,
          targetSeconds: scriptPrefs.targetSeconds ?? 60,
          selectedHook: selectedHook || '',
        }),
      });
      const data = await res.json();
      if (res.ok) setGeneratedScript(data.script);
    } catch { /* silent */ }
    finally { setIsGeneratingScript(false); }
  };

  const closeModal = () => {
    setActiveIdea(null);
    setHookOptions(null);
    setSelectedHook(null);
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

  const countryOptions = Object.entries(countryFlags).map(([label, flag]) => ({
    label,
    flag,
    note: label === 'Other' ? 'Custom region' : label === 'India' ? 'Hinglish-first' : 'Local trends',
  }));

  const audienceOptions = [
    { label: 'All', note: 'Broad reach', icon: Users },
    { label: 'Gen Z (13-24)', note: 'Fast hooks, high energy', icon: Zap },
    { label: 'Millennials (25-35)', note: 'Useful, relatable angles', icon: Target },
    { label: 'General public', note: 'Simple mass appeal', icon: Globe2 },
    { label: 'Professionals', note: 'Sharper, practical ideas', icon: Film },
    { label: 'Students', note: 'Curiosity and shortcuts', icon: Sparkles },
    { label: 'Parents', note: 'Trust and clarity', icon: Users },
  ];

  const languageOptions = [
    { label: 'Hinglish', note: 'Natural Indian internet tone' },
    { label: 'Hindi', note: 'Desi-first storytelling' },
    { label: 'English', note: 'Global and clean' },
  ];

  const formatOptions = [
    { val: 'shorts', label: 'Shorts', sub: '15-60s', icon: Zap },
    { val: 'long', label: 'Long-form', sub: '8-15 min', icon: Film },
  ];

  const allIdeas = [
    ...(ideas?.shorts || []).map(i => ({ ...i, type: 'short' })),
    ...(ideas?.longForm || []).map(i => ({ ...i, type: 'long' })),
  ];

  const totalRequestedIdeas = setup.shortsCount + setup.longCount;
  const resolvedCountry =
    setup.country === 'Other' && customCountry.trim() ? customCountry.trim() : setup.country;

  const SoftChip = ({ active, children, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold transition-all duration-200',
        active ? 'text-white' : 'text-[var(--text-3)] hover:text-[var(--text-1)]',
      )}
      style={{
        border: active ? '1px solid rgba(255,51,51,0.48)' : '1px solid var(--border)',
        background: active
          ? 'linear-gradient(135deg, rgba(255,51,51,0.18), rgba(255,51,51,0.06))'
          : 'rgba(255,255,255,0.035)',
        boxShadow: active ? '0 0 22px rgba(255,51,51,0.16), inset 0 1px 0 rgba(255,255,255,0.06)' : 'none',
      }}
    >
      {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
      {children}
    </button>
  );

  const FormSection = ({ children, className = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 26, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2, margin: '-80px' }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );

  const ChoiceCard = ({ active, icon: Icon, title, note, meta, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className="interactive-card group relative min-h-[104px] overflow-hidden rounded-2xl p-4 text-left transition-all duration-200"
      style={{
        border: active ? '1px solid rgba(255,51,51,0.5)' : '1px solid var(--border)',
        background: active
          ? 'linear-gradient(145deg, rgba(255,51,51,0.16), rgba(255,255,255,0.04))'
          : 'rgba(255,255,255,0.035)',
        boxShadow: active ? '0 16px 44px rgba(255,51,51,0.12)' : 'none',
      }}
    >
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          {(Icon || meta) && (
            <div
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-all duration-200"
              style={{
                background: active ? 'rgba(255,51,51,0.16)' : 'var(--surface-3)',
                color: active ? 'var(--accent)' : 'var(--text-3)',
              }}
            >
              {Icon ? <Icon className="h-4 w-4" /> : <span className="text-lg">{meta}</span>}
            </div>
          )}
          <span
            className="ml-auto grid h-6 w-6 shrink-0 place-items-center rounded-full transition-all duration-200"
            style={{
              border: active ? '1px solid rgba(255,51,51,0.55)' : '1px solid var(--border)',
              background: active ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
              color: active ? '#fff' : 'transparent',
            }}
          >
            <Check className="h-3.5 w-3.5" />
          </span>
        </div>
        <div>
          <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
            {title}
          </p>
          <p className="mt-1 text-xs leading-5" style={{ color: 'var(--text-3)' }}>
            {note}
          </p>
        </div>
      </div>
    </button>
  );

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--text-1)' }}>
      <MotionAtmosphere intensity="dense" />
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 left-1/2 z-[200] -translate-x-1/2 rounded-xl px-5 py-3 text-sm font-semibold shadow-2xl"
            style={{
              background: 'var(--surface-2)',
              border: '1px solid rgba(255,51,51,0.3)',
              color: 'var(--text-1)',
              whiteSpace: 'nowrap',
            }}
          >
            ⚠️ {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <ScriptModal
        activeIdea={activeIdea}
        closeScriptModal={closeModal}
        hookOptions={hookOptions}
        setHookOptions={setHookOptions}
        selectedHook={selectedHook}
        setSelectedHook={setSelectedHook}
        handleGenerateHooks={handleGenerateHooks}
        isGeneratingHooks={isGeneratingHooks}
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
          background: 'rgba(8,8,8,0.78)',
          borderBottom: '1px solid var(--border)',
          boxShadow: '0 18px 45px rgba(0,0,0,0.28)',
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
        <div className="relative z-10 mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:py-14">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
            className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_330px] 2xl:grid-cols-[minmax(0,1fr)_350px]"
          >
            <div className="min-w-0">
              <motion.div variants={setupReveal} className="mb-8">
                <p className="label mb-4">.01 SETUP</p>
                <h1
                  className="font-display gradient-text-red leading-none"
                  style={{ fontSize: 'clamp(3.5rem, 8vw, 6rem)' }}
                >
                  FIND YOUR
                </h1>
                <h1
                  className="font-display leading-none"
                  style={{ fontSize: 'clamp(3.5rem, 8vw, 6rem)', color: 'var(--text-1)' }}
                >
                  BEST IDEAS.
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-6" style={{ color: 'var(--text-3)' }}>
                  Build a simple creator brief. Every choice below sharpens the ideas so they feel made for your channel, not copied from a trend list.
                </p>
              </motion.div>

              <motion.section
                variants={setupReveal}
                className="glass-panel-strong interactive-card overflow-hidden rounded-3xl p-5 sm:p-6"
                style={{ border: '1px solid var(--border)' }}
              >
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                      Idea brief
                    </p>
                    <p className="mt-1 text-xs leading-5" style={{ color: 'var(--text-3)' }}>
                      Start broad, then add flavor. You can edit this later.
                    </p>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}
                  >
                    {totalRequestedIdeas} ideas
                  </span>
                </div>

                <div className="space-y-8">
                  <FormSection>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                        <Globe2 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                          Your market
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                          Local context changes hooks, references, and pacing.
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {countryOptions.map(({ label, flag, note }) => (
                        <ChoiceCard
                          key={label}
                          active={setup.country === label}
                          title={`${flag} ${label}`}
                          note={note}
                          onClick={() => setSetup(s => ({ ...s, country: label }))}
                        />
                      ))}
                    </div>
                    <AnimatePresence>
                      {setup.country === 'Other' && (
                        <motion.input
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          type="text"
                          placeholder="Type your country..."
                          value={customCountry}
                          onChange={e => setCustomCountry(e.target.value)}
                          className="mt-3 w-full rounded-2xl px-4 py-3 outline-none"
                          style={{
                            background: 'rgba(255,255,255,0.035)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-1)',
                            fontFamily: 'Space Grotesk, sans-serif',
                            fontSize: '13px',
                            fontWeight: 700,
                          }}
                          onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.5)')}
                          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                        />
                      )}
                    </AnimatePresence>
                  </FormSection>

                  <FormSection>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                            Who should watch?
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                            Choose one or more audiences.
                          </p>
                        </div>
                      </div>
                      {setup.audience.length === 0 && (
                        <span className="font-mono text-[10px] font-bold" style={{ color: 'var(--accent)' }}>
                          Pick at least one
                        </span>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {audienceOptions.map(({ label, note, icon }) => (
                        <ChoiceCard
                          key={label}
                          active={setup.audience.includes(label)}
                          icon={icon}
                          title={label}
                          note={note}
                          onClick={() => toggleAudience(label)}
                        />
                      ))}
                    </div>
                  </FormSection>

                  <FormSection className="grid gap-5 xl:grid-cols-2">
                    <div>
                      <div className="mb-4 flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                          <Languages className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                            Voice
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                            The language the script should feel native in.
                          </p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {languageOptions.map(({ label, note }) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => setSetup(s => ({ ...s, language: label }))}
                            className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-all duration-200"
                            style={{
                              border: setup.language === label ? '1px solid rgba(255,51,51,0.5)' : '1px solid var(--border)',
                              background: setup.language === label ? 'rgba(255,51,51,0.12)' : 'rgba(255,255,255,0.035)',
                            }}
                          >
                            <span>
                              <span className="block font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                                {label}
                              </span>
                              <span className="mt-1 block text-xs" style={{ color: 'var(--text-3)' }}>
                                {note}
                              </span>
                            </span>
                            {setup.language === label && <Check className="h-4 w-4 text-[var(--accent)]" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-4 flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                          <LayoutTemplate className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                            Format focus
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                            This sets the default idea style.
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                        {formatOptions.map(({ val, label, sub, icon }) => (
                          <ChoiceCard
                            key={val}
                            active={setup.preferredLength === val}
                            icon={icon}
                            title={label}
                            note={sub}
                            onClick={() => setSetup(s => ({ ...s, preferredLength: val }))}
                          />
                        ))}
                      </div>
                    </div>
                  </FormSection>

                  <FormSection>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                        <Hash className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                          Output size
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                          Ask for enough options without making the ideas generic.
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        { key: 'shortsCount', label: 'Shorts', min: 1, icon: Zap },
                        { key: 'longCount', label: 'Long-form', min: 0, icon: Film },
                      ].map(({ key, label, min, icon: Icon }) => (
                        <div
                          key={key}
                          className="interactive-card overflow-hidden rounded-2xl p-4"
                          style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid var(--border)' }}
                        >
                          <div className="mb-4 flex items-center gap-2">
                            <Icon className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                            <span className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                              {label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => setSetup(s => ({ ...s, [key]: Math.max(min, s[key] - 1) }))}
                              disabled={setup[key] <= min}
                              className="grid h-10 w-10 place-items-center rounded-xl transition-all duration-150 disabled:opacity-30"
                              style={{ background: 'var(--surface-3)', color: 'var(--text-2)' }}
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="font-display text-5xl leading-none" style={{ color: 'var(--text-1)' }}>
                              {setup[key]}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSetup(s => ({ ...s, [key]: s[key] + 1 }))}
                              className="grid h-10 w-10 place-items-center rounded-xl transition-all duration-150"
                              style={{ background: 'var(--surface-3)', color: 'var(--text-2)' }}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {totalRequestedIdeas === 0 && (
                      <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                        At least 1 idea needed
                      </p>
                    )}
                  </FormSection>

                  <FormSection>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
                            Content vibe
                          </p>
                          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                            Add the creative texture you want.
                          </p>
                        </div>
                      </div>
                      {setup.vibes.length === 0 && (
                        <span className="font-mono text-[10px] font-bold" style={{ color: 'var(--accent)' }}>
                          Pick at least one
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {vibeOptions.map(({ key, label }) => (
                        <SoftChip
                          key={key}
                          active={setup.vibes.includes(key)}
                          onClick={() => toggleVibe(key)}
                        >
                          {label}
                        </SoftChip>
                      ))}
                    </div>
                  </FormSection>
                </div>
              </motion.section>
            </div>

            <motion.aside variants={setupReveal} className="xl:pt-40">
              <div className="glass-panel sticky top-24 overflow-hidden rounded-3xl p-5" style={{ border: '1px solid var(--border)' }}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl" style={{ background: 'var(--accent)', boxShadow: '0 0 24px rgba(255,51,51,0.3)' }}>
                    <Sparkles className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                      Your generator brief
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                      Live preview before you generate.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    ['Market', `${countryFlags[setup.country]} ${resolvedCountry}`],
                    ['Audience', setup.audience.length ? setup.audience.join(', ') : 'Choose audience'],
                    ['Language', setup.language],
                    ['Focus', setup.preferredLength === 'shorts' ? 'Shorts-first' : 'Long-form-first'],
                    ['Vibe', setup.vibes.length ? setup.vibes.map(v => vibeOptions.find(o => o.key === v)?.label || v).join(', ') : 'Choose vibe'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-3)' }}>
                        {label}
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-5" style={{ color: 'var(--text-1)' }}>
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(255,51,51,0.1)', border: '1px solid rgba(255,51,51,0.22)' }}>
                    <p className="font-display text-4xl leading-none" style={{ color: 'var(--text-1)' }}>
                      {setup.shortsCount}
                    </p>
                    <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>
                      Shorts
                    </p>
                  </div>
                  <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(123,97,255,0.1)', border: '1px solid rgba(123,97,255,0.22)' }}>
                    <p className="font-display text-4xl leading-none" style={{ color: 'var(--text-1)' }}>
                      {setup.longCount}
                    </p>
                    <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: 'var(--accent-3)' }}>
                      Long
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={() => generateIdeas(false)}
                  disabled={isLoading || setup.audience.length === 0 || setup.vibes.length === 0 || totalRequestedIdeas === 0}
                  whileHover={{ scale: isLoading || setup.audience.length === 0 ? 1 : 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="magnetic-button mt-5 flex w-full items-center justify-center gap-2.5 rounded-2xl py-4 font-sans text-base font-extrabold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ background: 'var(--accent)', boxShadow: '0 0 28px rgba(255,51,51,0.36)' }}
                  onMouseEnter={e => {
                    if (!isLoading && setup.audience.length > 0 && setup.vibes.length > 0) {
                      e.currentTarget.style.background = 'var(--accent-hover)';
                      e.currentTarget.style.boxShadow = '0 0 38px rgba(255,51,51,0.52)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--accent)';
                    e.currentTarget.style.boxShadow = '0 0 28px rgba(255,51,51,0.36)';
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating {totalRequestedIdeas} ideas...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Generate {totalRequestedIdeas} ideas
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.aside>
          </motion.div>
        </div>
      ) : (
        /* ─────────────────── IDEAS VIEW ─────────────────── */
        <div className="relative z-10 mx-auto max-w-5xl px-5 py-10 sm:px-8">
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
                  countryFlags[setup.country] + ' ' + (setup.country === 'Other' && customCountry.trim() ? customCountry.trim() : setup.country),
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

          {/* Filter tabs — sticky when scrolling large lists */}
          <div
            className="mb-6 flex gap-0 backdrop-blur-xl"
            style={{
              borderBottom: '1px solid var(--border)',
              position: 'sticky',
              top: '64px',
              zIndex: 30,
              background: 'rgba(8,8,8,0.92)',
              marginLeft: '-1.25rem',
              marginRight: '-1.25rem',
              paddingLeft: '1.25rem',
              paddingRight: '1.25rem',
            }}
          >
            {[
              { key: 'all', label: `All  ${allIdeas.length}` },
              { key: 'short', label: `⚡ Shorts  ${ideas?.shorts?.length || 0}` },
              { key: 'long', label: `🎬 Long-form  ${ideas?.longForm?.length || 0}` },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => { setActiveFilter(f.key); setCurrentPage(1); }}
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

          {/* Ideas grid */}
          {(() => {
            const filtered = allIdeas.filter(
              item => activeFilter === 'all' || activeFilter === item.type,
            );
            const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
            const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
            return (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence initial={false}>
                    {paginated.map((item, pageIdx) => {
                      const globalIdx = (currentPage - 1) * PAGE_SIZE + pageIdx;
                      const isShort = item.type === 'short';
                      const accentColor = isShort ? 'var(--accent)' : 'var(--accent-3)';
                      const accentBg = isShort ? 'rgba(255,51,51,0.08)' : 'rgba(123,97,255,0.08)';
                      const accentBorder = isShort ? 'rgba(255,51,51,0.25)' : 'rgba(123,97,255,0.25)';
                      return (
                        <motion.article
                          key={`${item.type}::${item.title}`}
                          layout
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-200"
                          style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            minHeight: '200px',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.borderColor = accentBorder;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = `0 8px 32px ${isShort ? 'rgba(255,51,51,0.1)' : 'rgba(123,97,255,0.1)'}`;
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          {/* Top strip */}
                          <div
                            className="h-0.5 w-full"
                            style={{ background: `linear-gradient(90deg, ${accentColor}, transparent)` }}
                          />

                          <div className="flex flex-1 flex-col p-5">
                            {/* Header row */}
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="rounded-md px-2 py-0.5 font-mono font-bold uppercase"
                                  style={{
                                    fontSize: '9px',
                                    letterSpacing: '0.14em',
                                    background: accentBg,
                                    color: accentColor,
                                  }}
                                >
                                  {isShort ? '⚡ Short' : '🎬 Long-form'}
                                </span>
                                {item.vibe && (
                                  <span
                                    className="rounded-md px-2 py-0.5 font-mono uppercase"
                                    style={{
                                      fontSize: '9px',
                                      letterSpacing: '0.1em',
                                      fontWeight: 600,
                                      background: 'var(--surface-3)',
                                      color: 'var(--text-2)',
                                    }}
                                  >
                                    {item.vibe}
                                  </span>
                                )}
                              </div>
                              <span
                                className="font-display"
                                style={{ fontSize: '1.75rem', color: 'var(--text-4)', lineHeight: 1 }}
                              >
                                {String(globalIdx + 1).padStart(2, '0')}
                              </span>
                            </div>

                            {/* Title */}
                            <h3
                              className="font-mono font-bold leading-snug flex-1"
                              style={{ fontSize: '0.9375rem', color: 'var(--text-1)' }}
                            >
                              {item.title}
                            </h3>

                            {/* Reasoning */}
                            <p
                              className="mt-2 line-clamp-2 text-xs leading-5"
                              style={{ color: 'var(--text-3)' }}
                            >
                              {item.reasoning}
                            </p>

                            {/* Actions */}
                            <div className="mt-4 flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setGeneratedScript(null);
                                  setActiveIdea({ title: item.title, type: item.type, reasoning: item.reasoning });
                                  setScriptPrefs(p => ({
                                    ...p,
                                    targetSeconds: item.type === 'long' ? 300 : 60,
                                  }));
                                }}
                                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 font-mono text-xs font-bold text-white transition-all duration-150"
                                style={{ background: accentColor }}
                                onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                              >
                                <PenLine className="h-3 w-3" />
                                Write script
                              </button>
                              <button
                                onClick={() => navigator.clipboard.writeText(item.title).catch(() => {})}
                                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-all duration-150"
                                style={{ border: '1px solid var(--border)', color: 'var(--text-3)' }}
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
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-between">
                    <button
                      onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      disabled={currentPage === 1}
                      className="rounded-lg px-4 py-2 font-mono text-xs font-semibold transition-all duration-150 disabled:opacity-30"
                      style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)' }}
                      onMouseEnter={e => { if (currentPage !== 1) { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                    >
                      ← Prev
                    </button>

                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="h-8 w-8 rounded-lg font-mono text-xs font-bold transition-all duration-150"
                          style={{
                            background: currentPage === page ? 'var(--accent)' : 'var(--surface-2)',
                            border: currentPage === page ? '1px solid var(--accent)' : '1px solid var(--border)',
                            color: currentPage === page ? 'white' : 'var(--text-3)',
                          }}
                        >
                          {page}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      disabled={currentPage === totalPages}
                      className="rounded-lg px-4 py-2 font-mono text-xs font-semibold transition-all duration-150 disabled:opacity-30"
                      style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)' }}
                      onMouseEnter={e => { if (currentPage !== totalPages) { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default IdeasPage;
