'use client';

import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Film,
  History,
  Loader2,
  LogOut,
  PenLine,
  Play,
  Plus,
  RefreshCcw,
  Rocket,
  Search,
  Sparkles,
  Target,
  Users,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { jsPDF } from 'jspdf';
import { useGoogleLogin } from '@react-oauth/google';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import AnimatedStat from '@/components/ui/AnimatedStat';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';
import AmbientGlyphs from '@/components/ui/AmbientGlyphs';
import RotatingWord from '@/components/ui/RotatingWord';
import TiltCard from '@/components/ui/TiltCard';
import { CommentCard, SfxCard, StatCard, SubsCard } from '@/components/ui/FloatingStudio';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { Starburst } from '@/components/ui/Doodles';
import ScriptModal, { stripMarkdown } from '@/components/ScriptModal';
import EditSection from '@/components/EditSection';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.3 },
};

const revealUp = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggered = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
};

/* ── Marquee ticker items ── */
const TICKER_ITEMS = [
  'SCRIPT STUDIO',
  'IDEAS ENGINE',
  'SFX FINDER',
  'HOOK GENERATOR',
  'STOCK FOOTAGE',
  'CHANNEL AUDIT',
  'SCRIPT STUDIO',
  'IDEAS ENGINE',
  'SFX FINDER',
  'HOOK GENERATOR',
  'STOCK FOOTAGE',
  'CHANNEL AUDIT',
];

const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const router = useRouter();
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('strategy');
  const [isDragging, setIsDragging] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [expandedAudits, setExpandedAudits] = useState({});

  const [verdictExpanded, setVerdictExpanded] = useState(false);
  const [activeIdea, setActiveIdea] = useState(null);
  const [scriptPrefs, setScriptPrefs] = useState({
    approach: 'straight-up',
    pacing: 'Fast & Energetic',
    cta: 'Subscribe for more',
    language: 'Hinglish',
    notes: '',
    targetSeconds: 60,
  });
  const [editPreloadScript, setEditPreloadScript] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isRefreshingIdeas, setIsRefreshingIdeas] = useState(false);
  const [generatedScript, setGeneratedScript] = useState(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);
  const stageRef = useRef(null);

  const fetchHistory = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/history', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setHistory(await res.json());
    } catch {
      console.error('Failed to fetch history');
    }
  }, [token]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    return () => previews.forEach(preview => URL.revokeObjectURL(preview));
  }, [previews]);

  const stats = results?.extractedStats || {};
  const chartData = useMemo(
    () => [
      { name: 'Subscribers', Current: Number(stats.subscribers) || 0, Goal: 1000 },
      { name: 'Watch hours', Current: Number(stats.watchTimeHours) || 0, Goal: 4000 },
    ],
    [stats.subscribers, stats.watchTimeHours],
  );

  const connectYouTube = useGoogleLogin({
    onSuccess: async tokenResponse => {
      setLoading(true);
      try {
        const response = await fetch('/api/analyze-oauth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ accessToken: tokenResponse.access_token }),
        });
        const data = await response.json();
        if (response.ok) {
          setResults(data);
          setActiveTab('strategy');
          fetchHistory();
        } else {
          alert(data.error || 'API Error.');
        }
      } catch {
        alert('Failed to connect to backend.');
      } finally {
        setLoading(false);
      }
    },
    scope:
      'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',
  });

  const addFiles = incomingFiles => {
    const validFiles = incomingFiles.filter(file => file.type.startsWith('image/'));
    if (!validFiles.length) return;
    setFiles(currentFiles => {
      const merged = [...currentFiles, ...validFiles].slice(0, 3);
      const addedFiles = merged.slice(currentFiles.length);
      setPreviews(currentPreviews =>
        [...currentPreviews, ...addedFiles.map(f => URL.createObjectURL(f))].slice(0, 3),
      );
      return merged;
    });
  };

  const handleFileChange = event => addFiles(Array.from(event.target.files));

  const analyzeManual = async () => {
    if (!files.length) return;
    setLoading(true);
    setResults(null);
    const formData = new FormData();
    files.forEach(file => formData.append('screenshots', file));
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setResults(data);
        setActiveTab('strategy');
        fetchHistory();
      } else {
        alert(data.error || 'API Error.');
      }
    } catch {
      alert('Failed to connect.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!activeIdea) return;
    setIsGeneratingScript(true);
    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: activeIdea.title,
          type: activeIdea.type,
          reasoning: activeIdea.reasoning || '',
          approach: scriptPrefs.approach,
          pacing: scriptPrefs.pacing,
          cta: scriptPrefs.cta,
          language: scriptPrefs.language,
          extraNotes: scriptPrefs.notes,
          targetSeconds: scriptPrefs.targetSeconds ?? 60,
        }),
      });
      const data = await response.json();
      if (response.ok) setGeneratedScript(data.script);
      else alert('Failed to generate script.');
    } catch {
      alert('API Error.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const refreshIdeas = async () => {
    if (!results || isRefreshingIdeas) return;
    setIsRefreshingIdeas(true);
    try {
      const res = await fetch('/api/refresh-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          existingShorts: (results.shorts || []).map(s => s.title),
          existingLongForm: (results.longForm || []).map(l => l.title),
          verdict: results.verdict || '',
          stats: results.extractedStats || {},
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setResults(prev => ({ ...prev, shorts: data.shorts, longForm: data.longForm }));
      }
    } catch {
      // silently fail
    } finally {
      setIsRefreshingIdeas(false);
    }
  };

  const resetAll = () => {
    setFiles([]);
    setPreviews([]);
    setResults(null);
    setActiveTab('strategy');
    setVerdictExpanded(false);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const viewPastAnalysis = pastResult => {
    setResults(pastResult);
    setActiveTab('strategy');
    window.scrollTo(0, 0);
  };

  const removeFile = index => {
    setFiles(currentFiles => currentFiles.filter((_, fileIndex) => fileIndex !== index));
    setPreviews(currentPreviews =>
      currentPreviews.filter((_, previewIndex) => previewIndex !== index),
    );
  };

  const closeScriptModal = () => {
    setActiveIdea(null);
    setGeneratedScript(null);
    setScriptPrefs({
      approach: 'straight-up',
      pacing: 'Fast & Energetic',
      cta: 'Subscribe for more',
      language: 'Hinglish',
      notes: '',
      targetSeconds: 60,
    });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedScript || '').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const moveSpotlight = event => {
    const target = stageRef.current;
    if (!target) return;
    target.style.setProperty('--cursor-x', `${event.clientX}px`);
    target.style.setProperty('--cursor-y', `${event.clientY}px`);
  };

  const exportPDF = () => {
    if (!results) return;
    const doc = new jsPDF();
    let y = 20;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxLineWidth = pageWidth - margin * 2;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('CreatorLens Strategic Report', margin, y);
    y += 14;

    doc.setFontSize(13);
    doc.setTextColor(220, 38, 38);
    doc.text('Verdict', margin, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(35, 35, 35);
    const verdictLines = doc.splitTextToSize(results.verdict || '', maxLineWidth);
    doc.text(verdictLines, margin, y);
    y += verdictLines.length * 5 + 10;

    const printList = (title, items) => {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42);
      doc.text(title, margin, y);
      y += 9;
      items?.forEach((item, index) => {
        if (y > 265) { doc.addPage(); y = 20; }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        const titleLines = doc.splitTextToSize(`${index + 1}. ${item.title}`, maxLineWidth);
        doc.text(titleLines, margin, y);
        y += titleLines.length * 5 + 2;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const reasonLines = doc.splitTextToSize(item.reasoning || '', maxLineWidth - 8);
        doc.text(reasonLines, margin + 4, y);
        y += reasonLines.length * 4.5 + 7;
      });
      y += 4;
    };

    printList('Shorts Ideas', results.shorts);
    printList('Long-form Ideas', results.longForm);
    doc.save('CreatorLens-Report.pdf');
  };

  /* ── Idea card ── */
  const ideaCard = (item, index, type) => {
    const key = `${type}-${index}`;
    const isShort = type === 'short';
    const numDisplay = String(index + 1).padStart(2, '0');

    return (
      <motion.article
        key={key}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="group relative overflow-hidden rounded-xl transition-all duration-200"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = isShort
            ? 'rgba(255,51,51,0.3)'
            : 'rgba(123,97,255,0.3)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border)';
        }}
      >
        {/* Hover accent bar */}
        <div
          className="idea-accent-bar"
          style={{ background: isShort ? 'var(--accent)' : 'var(--accent-3)' }}
        />

        <div className="p-5 pl-6">
          {/* Top row: number + type badge */}
          <div className="mb-3 flex items-start justify-between">
            <span
              className="font-display leading-none"
              style={{ fontSize: '3rem', color: 'var(--text-4)', lineHeight: 1 }}
            >
              {numDisplay}
            </span>
            <span
              className="mt-1 rounded-md px-2 py-0.5 font-mono font-bold uppercase"
              style={{
                fontSize: '9px',
                letterSpacing: '0.14em',
                background: isShort ? 'rgba(255,51,51,0.1)' : 'rgba(123,97,255,0.1)',
                color: isShort ? 'var(--accent)' : 'var(--accent-3)',
              }}
            >
              {isShort ? 'SHORT' : 'LONG-FORM'}
            </span>
          </div>

          {/* Title */}
          <h3
            className="mb-2 font-mono font-bold leading-snug"
            style={{ fontSize: '0.9375rem', color: 'var(--text-1)' }}
          >
            {item.title}
          </h3>

          {/* Reasoning */}
          <p
            className="mb-4 line-clamp-2 text-xs leading-5"
            style={{ color: 'var(--text-3)' }}
          >
            {item.reasoning}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setGeneratedScript(null);
                setActiveIdea({ title: item.title, type, reasoning: item.reasoning });
                setScriptPrefs(p => ({ ...p, targetSeconds: type === 'long' ? 300 : 60 }));
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 font-mono text-xs font-bold text-white transition-all duration-150"
              style={{ background: isShort ? 'var(--accent)' : 'var(--accent-3)' }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              <PenLine className="h-3 w-3" />
              Write Script
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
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
            </motion.button>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={moveSpotlight}
      className="relative min-h-screen overflow-hidden"
      style={{ background: 'var(--bg)', color: 'var(--text-1)' }}
    >
      <MotionAtmosphere intensity="dense" />
      <AmbientGlyphs />
      <ScriptModal
        activeIdea={activeIdea}
        closeScriptModal={closeScriptModal}
        generatedScript={generatedScript}
        setGeneratedScript={setGeneratedScript}
        scriptPrefs={scriptPrefs}
        setScriptPrefs={setScriptPrefs}
        handleGenerateScript={handleGenerateScript}
        isGeneratingScript={isGeneratingScript}
        copyToClipboard={copyToClipboard}
        copied={copied}
        onGoToEdit={() => {
          setEditPreloadScript(stripMarkdown(generatedScript ?? ''));
          setActiveTab('edit');
          closeScriptModal();
        }}
      />

      {/* ─────────────────── STICKY NAV ─────────────────── */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl"
        style={{
          background: 'var(--nav-bg)',
          borderBottom: '1px solid var(--border)',
          boxShadow: '0 18px 45px rgba(0,0,0,0.28)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8">
          <BrandMark compact />

          {/* Desktop tabs */}
          <div
            className="nav-chip hidden rounded-xl p-1 md:flex"
          >
            {[
              { key: 'strategy', label: results ? 'Strategy' : 'Audit', icon: BarChart3 },
              { key: 'edit', label: 'Edit Section', icon: Wand2 },
            ].map(({ key, label, icon: IconComponent }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-sm font-semibold transition-all duration-200',
                  activeTab === key
                    ? 'tab-active'
                    : 'text-[var(--text-3)] hover:text-[var(--text-1)]',
                )}
              >
                <IconComponent className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggle />
            {results && (
              <button
                onClick={exportPDF}
                className="hidden items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150 sm:flex"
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
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            )}
            <div
              className="hidden rounded-lg px-3 py-2 font-mono text-xs font-semibold sm:block"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--text-3)',
              }}
            >
              {user?.name ? `Hi, ${user.name.split(' ')[0]}` : 'Creator'}
            </div>
            <button
              onClick={logout}
              className="grid h-9 w-9 place-items-center rounded-lg transition-all duration-150"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--surface-2)',
                color: 'var(--text-3)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)';
                e.currentTarget.style.color = 'var(--accent)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.color = 'var(--text-3)';
              }}
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile tab bar */}
      <div
        className="mx-auto mb-4 mt-4 grid max-w-[1440px] grid-cols-2 gap-1.5 px-5 md:hidden"
        style={{
          background: 'var(--surface-2)',
          borderRadius: '10px',
          padding: '6px',
          border: '1px solid var(--border)',
          margin: '16px 20px',
        }}
      >
        {[
          { key: 'strategy', label: results ? 'Strategy' : 'Audit', icon: BarChart3 },
          { key: 'edit', label: 'Edit Section', icon: Wand2 },
        ].map(({ key, label, icon: IconComponent }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 font-mono text-sm font-semibold transition-all duration-200',
              activeTab === key
                ? 'tab-active'
                : 'text-[var(--text-3)] hover:text-[var(--text-1)]',
            )}
          >
            <IconComponent className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <main className="relative z-10 mx-auto max-w-[1440px] px-5 pb-16 sm:px-8">
        {activeTab === 'edit' ? (
          <EditSection token={token} preloadScript={editPreloadScript} />
        ) : !results ? (
          /* ─────────────────── HERO STATE ─────────────────── */
          <div className="flex flex-col items-center">

            {/* Marquee ticker */}
            <div
              className="glass-panel mb-0 mt-6 w-full overflow-hidden rounded-xl py-3"
              style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
            >
              <div className="marquee-track">
                {TICKER_ITEMS.map((item, i) => (
                  <React.Fragment key={i}>
                    <span
                      className="font-display px-6"
                      style={{ fontSize: '1rem', color: 'var(--text-4)', letterSpacing: '0.1em' }}
                    >
                      {item}
                    </span>
                    <span
                      style={{ color: 'var(--accent)', fontSize: '0.6rem', alignSelf: 'center' }}
                    >
                      ●
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Hero typography */}
            <motion.div
              variants={staggered}
              initial="hidden"
              animate="visible"
              className="relative z-10 mx-auto mt-12 max-w-5xl px-4 text-center"
            >
              <p className="label mb-6">.01</p>

              {/* Floating product cards flanking the headline */}
              <div className="pointer-events-none absolute -left-40 top-10 hidden -rotate-6 xl:block">
                <motion.div
                  animate={{ y: [0, -11, 0] }}
                  transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <SfxCard />
                </motion.div>
              </div>
              <div className="pointer-events-none absolute -right-36 top-28 hidden rotate-6 xl:block">
                <motion.div
                  animate={{ y: [0, -9, 0] }}
                  transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
                >
                  <StatCard />
                </motion.div>
              </div>
              <div className="pointer-events-none absolute -left-48 top-56 hidden rotate-3 xl:block">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
                >
                  <CommentCard />
                </motion.div>
              </div>
              <div className="pointer-events-none absolute -right-40 top-72 hidden -rotate-3 xl:block">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5.9, repeat: Infinity, ease: 'easeInOut', delay: 2.2 }}
                >
                  <SubsCard />
                </motion.div>
              </div>

              <motion.div variants={staggered} className="relative leading-none">
                <motion.p
                  variants={revealUp}
                  className="font-display block"
                  style={{ fontSize: 'clamp(4.5rem, 10vw, 8rem)', color: 'var(--text-1)', lineHeight: 0.9 }}
                >
                  GROW YOUR
                </motion.p>
                <motion.p variants={revealUp} className="block">
                  <RotatingWord
                    words={['CHANNEL.', 'VIEWS.', 'HOOKS.', 'STORY.', 'EMPIRE.']}
                    className="font-display gradient-text-red"
                    style={{ fontSize: 'clamp(4.5rem, 10vw, 8rem)', lineHeight: 0.9 }}
                  />
                </motion.p>
                <Starburst className="spin-slow absolute -top-3 right-[12%] h-10 w-10" />
              </motion.div>

              <motion.p
                variants={revealUp}
                className="mx-auto mt-6 max-w-xl text-base leading-7"
                style={{ color: 'var(--text-3)' }}
              >
                Connect your channel or drop Studio screenshots.
                <br />
                The AI breaks down exactly what&apos;s working, what&apos;s not, and what to post next.
              </motion.p>
            </motion.div>

            {/* Tool cards */}
            <motion.div
              variants={staggered}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-80px' }}
              className="mt-12 grid w-full max-w-4xl gap-4 px-4 sm:grid-cols-2"
            >

              {/* Card 1: YouTube OAuth */}
              <motion.div variants={revealUp}>
              <TiltCard
                className="glass-panel interactive-card flex h-full flex-col overflow-hidden rounded-2xl p-6"
                style={{
                  border: '1px solid var(--border)',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.25)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                {/* Badge */}
                <div className="mb-4 flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono font-bold uppercase"
                    style={{
                      fontSize: '9px',
                      letterSpacing: '0.15em',
                      background: 'rgba(255,51,51,0.12)',
                      color: 'var(--accent)',
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                    LIVE DATA
                  </span>
                </div>

                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(255,51,51,0.1)' }}
                >
                  <Play className="h-5 w-5 fill-current" style={{ color: 'var(--accent)' }} />
                </div>

                <h2
                  className="mb-2 font-mono font-bold"
                  style={{ fontSize: '1.125rem', color: 'var(--text-1)' }}
                >
                  Connect YouTube
                </h2>
                <p
                  className="mb-6 flex-1 text-sm leading-6"
                  style={{ color: 'var(--text-3)' }}
                >
                  Securely connect your channel to analyze real-time subscriber momentum, total views, and upload performance.
                </p>

                <button
                  onClick={() => connectYouTube()}
                  disabled={loading}
                  className="magnetic-button flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-sans text-sm font-bold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{
                    background: 'var(--accent)',
                    boxShadow: '0 0 16px rgba(255,51,51,0.25)',
                  }}
                  onMouseEnter={e => {
                    if (!loading) {
                      e.currentTarget.style.background = 'var(--accent-hover)';
                      e.currentTarget.style.boxShadow = '0 0 28px rgba(255,51,51,0.45)';
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--accent)';
                    e.currentTarget.style.boxShadow = '0 0 16px rgba(255,51,51,0.25)';
                  }}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" />
                  )}
                  {loading ? 'Connecting...' : 'Connect'}
                </button>
              </TiltCard>
              </motion.div>

              {/* Card 2: Screenshots */}
              <motion.div variants={revealUp}>
              <TiltCard
                className="glass-panel interactive-card flex h-full flex-col overflow-hidden rounded-2xl p-6"
                style={{
                  border: '1px solid var(--border)',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                {/* Badge */}
                <div className="mb-4 flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono font-bold uppercase"
                    style={{
                      fontSize: '9px',
                      letterSpacing: '0.15em',
                      background: 'var(--surface-3)',
                      color: 'var(--text-3)',
                    }}
                  >
                    SCREENSHOTS
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!files.length ? (
                  <>
                    <div
                      className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{ background: 'var(--surface-3)' }}
                    >
                      <Search className="h-5 w-5" style={{ color: 'var(--text-3)' }} />
                    </div>

                    <h2
                      className="mb-2 font-mono font-bold"
                      style={{ fontSize: '1.125rem', color: 'var(--text-1)' }}
                    >
                      Drop Studio Images
                    </h2>
                    <p
                      className="mb-6 flex-1 text-sm leading-6"
                      style={{ color: 'var(--text-3)' }}
                    >
                      Upload up to 3 screenshots from YouTube Studio for an instant channel analysis.
                    </p>

                    <button
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={e => { e.preventDefault(); setIsDragging(false); }}
                      onDrop={e => {
                        e.preventDefault();
                        setIsDragging(false);
                        addFiles(Array.from(e.dataTransfer.files));
                      }}
                      className="interactive-card flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed py-6 transition-all duration-200"
                      style={{
                        borderColor: isDragging ? 'var(--accent)' : 'var(--border-strong)',
                        background: isDragging ? 'rgba(255,51,51,0.05)' : 'var(--surface-2)',
                      }}
                      onMouseEnter={e => {
                        if (!isDragging) {
                          e.currentTarget.style.borderColor = 'var(--text-3)';
                          e.currentTarget.style.background = 'var(--surface-3)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isDragging) {
                          e.currentTarget.style.borderColor = 'var(--border-strong)';
                          e.currentTarget.style.background = 'var(--surface-2)';
                        }
                      }}
                    >
                      <Search className="h-5 w-5" style={{ color: 'var(--text-3)' }} />
                      <span
                        className="font-mono text-sm font-semibold"
                        style={{ color: isDragging ? 'var(--text-1)' : 'var(--text-3)' }}
                      >
                        {isDragging ? 'Drop it here' : 'Drag & drop or click'}
                      </span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <h2
                        className="mb-3 font-mono font-bold"
                        style={{ fontSize: '1.125rem', color: 'var(--text-1)' }}
                      >
                        Drop Studio Images
                      </h2>
                      <div className="grid grid-cols-3 gap-2">
                        {previews.map((src, index) => (
                          <div
                            key={src}
                            className="group relative overflow-hidden rounded-xl transition-transform hover:scale-105"
                            style={{ border: '1px solid var(--border)' }}
                          >
                            <img src={src} alt="Preview" className="h-20 w-full object-cover" />
                            <button
                              onClick={() => removeFile(index)}
                              className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-md bg-black/80 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100"
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--accent)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.8)')}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                        {previews.length < 3 && (
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="grid h-20 place-items-center rounded-xl border-2 border-dashed transition-all duration-150"
                            style={{
                              borderColor: 'var(--border-strong)',
                              color: 'var(--text-3)',
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.borderColor = 'var(--text-3)';
                              e.currentTarget.style.color = 'var(--text-2)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.borderColor = 'var(--border-strong)';
                              e.currentTarget.style.color = 'var(--text-3)';
                            }}
                          >
                            <Plus className="h-5 w-5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={analyzeManual}
                      disabled={loading}
                      className="magnetic-button mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-sans text-sm font-bold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                      style={{ background: 'var(--accent)', boxShadow: '0 0 16px rgba(255,51,51,0.25)' }}
                      onMouseEnter={e => {
                        if (!loading) {
                          e.currentTarget.style.background = 'var(--accent-hover)';
                          e.currentTarget.style.boxShadow = '0 0 28px rgba(255,51,51,0.45)';
                        }
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'var(--accent)';
                        e.currentTarget.style.boxShadow = '0 0 16px rgba(255,51,51,0.25)';
                      }}
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      {loading ? 'Analyzing...' : 'Analyze'}
                    </button>
                  </div>
                )}
              </TiltCard>
              </motion.div>
            </motion.div>

            {/* ── Recent Audits ── */}
            {history.length > 0 && (
              <motion.div
                variants={revealUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-80px' }}
                className="mt-16 w-full max-w-4xl px-4"
              >
                {/* Section label */}
                <div
                  className="mb-6 flex flex-wrap items-center justify-between gap-4 pb-4"
                  style={{ borderBottom: '1px solid var(--border)' }}
                >
                  <div>
                    <p className="label mb-1">.02</p>
                    <h2
                      className="font-mono font-bold"
                      style={{ fontSize: '1.25rem', color: 'var(--text-1)' }}
                    >
                      RECENT AUDITS
                    </h2>
                  </div>
                  {history.length > 4 && (
                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono text-xs"
                        style={{ color: 'var(--text-3)' }}
                      >
                        {historyPage} / {Math.ceil(history.length / 4)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <motion.button
                          onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                          disabled={historyPage === 1}
                          whileHover={historyPage === 1 ? {} : { scale: 1.08, y: -1 }}
                          whileTap={historyPage === 1 ? {} : { scale: 0.95 }}
                          className="group grid h-10 w-10 place-items-center rounded-xl transition-all duration-200"
                          style={{
                            border: '1px solid var(--border)',
                            background: 'var(--fill-1)',
                            color: 'var(--text-3)',
                            opacity: historyPage === 1 ? 0.2 : 1,
                            cursor: historyPage === 1 ? 'not-allowed' : 'pointer',
                          }}
                          onMouseEnter={e => {
                            if (historyPage !== 1) {
                              e.currentTarget.style.borderColor = 'rgba(255, 51, 51, 0.4)';
                              e.currentTarget.style.color = 'var(--accent)';
                              e.currentTarget.style.background = 'rgba(255, 51, 51, 0.05)';
                            }
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-3)';
                            e.currentTarget.style.background = 'var(--fill-1)';
                          }}
                        >
                          <ChevronLeft className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                        </motion.button>
                        <motion.button
                          onClick={() =>
                            setHistoryPage(p => Math.min(Math.ceil(history.length / 4), p + 1))
                          }
                          disabled={historyPage >= Math.ceil(history.length / 4)}
                          whileHover={historyPage >= Math.ceil(history.length / 4) ? {} : { scale: 1.08, y: -1 }}
                          whileTap={historyPage >= Math.ceil(history.length / 4) ? {} : { scale: 0.95 }}
                          className="group grid h-10 w-10 place-items-center rounded-xl transition-all duration-200"
                          style={{
                            border: '1px solid var(--border)',
                            background: 'var(--fill-1)',
                            color: 'var(--text-3)',
                            opacity: historyPage >= Math.ceil(history.length / 4) ? 0.2 : 1,
                            cursor: historyPage >= Math.ceil(history.length / 4) ? 'not-allowed' : 'pointer',
                          }}
                          onMouseEnter={e => {
                            if (historyPage < Math.ceil(history.length / 4)) {
                              e.currentTarget.style.borderColor = 'rgba(255, 51, 51, 0.4)';
                              e.currentTarget.style.color = 'var(--accent)';
                              e.currentTarget.style.background = 'rgba(255, 51, 51, 0.05)';
                            }
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-3)';
                            e.currentTarget.style.background = 'var(--fill-1)';
                          }}
                        >
                          <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </motion.button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {history.slice((historyPage - 1) * 4, historyPage * 4).map((item, index) => {
                    const auditKey = item._id || `${historyPage}-${index}`;
                    const isExpanded = !!expandedAudits[auditKey];
                    const isChannel = item.extractedStats?.subscribers > 0;
                    return (
                      <motion.div
                        key={auditKey}
                        whileHover={{ y: -4 }}
                        transition={{ duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
                        onClick={() => viewPastAnalysis(item)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={e => { if (e.key === 'Enter') viewPastAnalysis(item); }}
                        className="group relative flex w-full cursor-pointer flex-col rounded-2xl p-5 text-left"
                        style={{
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          transition: 'border-color 0.2s ease',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.32)')}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                      >
                        {/* Header */}
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                              style={{
                                background: isChannel ? 'rgba(255,51,51,0.1)' : 'var(--surface-3)',
                                color: isChannel ? 'var(--accent)' : 'var(--text-3)',
                              }}
                            >
                              <Activity className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                                {isChannel ? 'Channel Audit' : 'Screenshot Audit'}
                              </p>
                              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
                                {new Date(item.date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--accent)]"
                            style={{ color: 'var(--text-4)' }}
                          />
                        </div>

                        {/* Stats */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] font-bold">
                          {item.extractedStats?.subscribers !== undefined && (
                            <span className="flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
                              <Users className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
                              {Number(item.extractedStats.subscribers).toLocaleString()} subs
                            </span>
                          )}
                          {item.extractedStats?.videos !== undefined && (
                            <span className="flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
                              <Film className="h-3 w-3 shrink-0" style={{ color: 'var(--accent-2)' }} />
                              {Number(item.extractedStats.videos).toLocaleString()} videos
                            </span>
                          )}
                          {item.extractedStats?.views !== undefined && item.extractedStats.views > 0 && (
                            <span className="flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
                              <Eye className="h-3 w-3 shrink-0" style={{ color: 'var(--accent-3)' }} />
                              {Number(item.extractedStats.views).toLocaleString()} views
                            </span>
                          )}
                        </div>

                        {/* Verdict + read more */}
                        {item.verdict && (
                          <div className="mt-4 flex-1">
                            <p
                              className={cn('text-xs leading-5 transition-all duration-200', !isExpanded && 'line-clamp-3')}
                              style={{ color: 'var(--text-2)' }}
                            >
                              {item.verdict}
                            </p>
                            {item.verdict.length > 170 && (
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  setExpandedAudits(prev => ({ ...prev, [auditKey]: !isExpanded }));
                                }}
                                className="mt-2 flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition-colors"
                                style={{ color: 'var(--accent)' }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'var(--accent)')}
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                                <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', isExpanded && 'rotate-180')} />
                              </button>
                            )}
                          </div>
                        )}

                        {/* Footer */}
                        <div className="mt-4 flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                          <div className="flex items-center gap-3 font-mono text-[9px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                            {item.shorts?.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Sparkles className="h-3 w-3" style={{ color: 'var(--accent)' }} />
                                {item.shorts.length} shorts
                              </span>
                            )}
                            {item.longForm?.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Play className="h-3 w-3" style={{ color: 'var(--accent-3)' }} />
                                {item.longForm.length} long-form
                              </span>
                            )}
                          </div>
                          <span
                            className="rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition-all duration-200 group-hover:text-white"
                            style={{ border: '1px solid var(--border)', color: 'var(--text-3)' }}
                          >
                            Open audit →
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          /* ─────────────────── RESULTS STATE ─────────────────── */
          <div className="space-y-5 pt-6">
            {/* Action bar */}
            <div
              className="glass-panel interactive-card flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-xl px-5 py-4"
              style={{ border: '1px solid var(--border)' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                  style={{ background: 'var(--accent)' }}
                >
                  <Rocket className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                    Channel audit complete
                  </p>
                  <p className="font-mono text-xs" style={{ color: 'var(--text-3)' }}>
                    Pick an idea → write script → edit lab
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetAll}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150"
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
                  <RefreshCcw className="h-3.5 w-3.5" />
                  New audit
                </button>
                <button
                  onClick={exportPDF}
                  className="magnetic-button flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-bold text-white transition-all duration-150"
                  style={{ background: 'var(--accent)' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--accent-hover)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--accent)';
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export PDF
                </button>
              </div>
            </div>

            {/* Results panel */}
            <section
              className="glass-panel-strong min-w-0 rounded-2xl p-5 sm:p-6"
              style={{ border: '1px solid var(--border)' }}
            >
              {/* Inner tabs */}
              <div className="mb-6 flex items-center gap-0" style={{ borderBottom: '1px solid var(--border)' }}>
                {[
                  { key: 'strategy', label: 'Strategy', icon: Sparkles },
                  { key: 'data', label: 'Data', icon: BarChart3 },
                ].map(({ key, label, icon: IconComponent }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className="flex items-center gap-2 px-5 pb-3 pt-1 font-mono text-sm font-semibold transition-all duration-200"
                    style={{
                      color: activeTab === key ? 'var(--text-1)' : 'var(--text-3)',
                      borderBottom:
                        activeTab === key ? '2px solid var(--accent)' : '2px solid transparent',
                      marginBottom: '-1px',
                    }}
                  >
                    <IconComponent className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              <AnimatePresence initial={false}>
                {activeTab === 'strategy' ? (
                  <motion.div key="strategy" {...fadeIn} className="space-y-5">
                    {/* Stats row */}
                    <div className="grid grid-cols-3 gap-3">
                      <AnimatedStat icon={Users} label="Subscribers" value={stats.subscribers ?? 0} delay={0} />
                      <AnimatedStat icon={Activity} label="Views" value={stats.views ?? 0} delay={0.1} />
                      <AnimatedStat icon={Play} label="Videos" value={stats.videos ?? 0} delay={0.2} />
                    </div>

                    {/* Verdict card — editorial */}
                    <motion.article
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="relative overflow-hidden rounded-xl p-6"
                      style={{
                        background: 'var(--fill-1)',
                        borderLeft: '3px solid var(--accent)',
                        border: '1px solid var(--border)',
                        borderLeftColor: 'var(--accent)',
                        borderLeftWidth: '3px',
                      }}
                    >
                      {/* Background glow */}
                      <div
                        className="pointer-events-none absolute right-0 top-0 h-40 w-40 opacity-20"
                        style={{
                          background: 'radial-gradient(circle, rgba(255,51,51,0.3) 0%, transparent 70%)',
                        }}
                      />
                      <div className="relative z-10">
                        <p className="label mb-3">Brutal Verdict</p>
                        <div
                          className={cn(
                            'text-sm font-medium leading-7 whitespace-pre-line transition-all duration-300',
                            !verdictExpanded && 'line-clamp-[10]',
                          )}
                          style={{ color: 'var(--text-2)' }}
                        >
                          {results.verdict}
                        </div>
                        {results.verdict && results.verdict.length > 280 && (
                          <button
                            onClick={() => setVerdictExpanded(v => !v)}
                            className="mt-4 flex items-center gap-1.5 font-mono text-xs font-semibold transition-colors"
                            style={{ color: 'var(--accent)' }}
                            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
                            onMouseLeave={e => (e.currentTarget.style.color = 'var(--accent)')}
                          >
                            {verdictExpanded ? 'Show less' : 'Show more'}
                            <ChevronDown
                              className={cn(
                                'h-3.5 w-3.5 transition-transform duration-200',
                                verdictExpanded && 'rotate-180',
                              )}
                            />
                          </button>
                        )}
                      </div>
                    </motion.article>

                    {/* Generate Ideas CTA */}
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="flex flex-col items-center gap-4 rounded-xl p-8 text-center"
                      style={{
                        background: 'var(--fill-1)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        className="grid h-11 w-11 place-items-center rounded-xl"
                        style={{ background: 'rgba(200,255,71,0.1)' }}
                      >
                        <Sparkles className="h-5 w-5" style={{ color: 'var(--accent-2)' }} />
                      </div>
                      <div>
                        <p
                          className="font-mono font-bold"
                          style={{ fontSize: '1.0625rem', color: 'var(--text-1)' }}
                        >
                          Ready to find your next idea?
                        </p>
                        <p
                          className="mt-1 text-sm"
                          style={{ color: 'var(--text-3)' }}
                        >
                          Tell us your audience, country, and format — we&apos;ll generate ideas built specifically for you.
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          sessionStorage.setItem('ideasSetupData', JSON.stringify({ results, stats }));
                          router.push('/ideas');
                        }}
                        className="magnetic-button flex items-center gap-2 rounded-xl px-7 py-3.5 font-sans text-sm font-bold text-white transition-all duration-150"
                        style={{ background: 'var(--accent)', boxShadow: '0 0 16px rgba(255,51,51,0.25)' }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'var(--accent-hover)';
                          e.currentTarget.style.boxShadow = '0 0 28px rgba(255,51,51,0.4)';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'var(--accent)';
                          e.currentTarget.style.boxShadow = '0 0 16px rgba(255,51,51,0.25)';
                        }}
                      >
                        <Zap className="h-4 w-4" />
                        Generate my ideas
                      </motion.button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div key="data" {...fadeIn} className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <AnimatedStat icon={Users} label="Subscribers" value={stats.subscribers ?? 0} delay={0} />
                      <AnimatedStat icon={Activity} label="Views" value={stats.views ?? 0} delay={0.1} />
                      <AnimatedStat icon={Play} label="Videos" value={stats.videos ?? 0} delay={0.2} />
                    </div>
                    <div
                      className="rounded-xl p-5"
                      style={{ border: '1px solid var(--border)', background: 'var(--surface-2)' }}
                    >
                      <div className="mb-5 flex items-center gap-2">
                        <Target className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                        <h2
                          className="font-mono font-bold"
                          style={{ fontSize: '1rem', color: 'var(--text-1)' }}
                        >
                          Monetization progress
                        </h2>
                      </div>
                      <div className="h-[320px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={chartData}
                            margin={{ top: 16, right: 16, left: 0, bottom: 8 }}
                            barSize={40}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--fill-2)" vertical={false} />
                            <XAxis
                              dataKey="name"
                              stroke="var(--text-4)"
                              tick={{ fill: 'var(--text-3)', fontSize: 12, fontWeight: 600 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis
                              stroke="var(--text-4)"
                              tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'var(--surface-2)',
                                border: '1px solid var(--border-strong)',
                                borderRadius: '10px',
                                color: 'var(--text-1)',
                                fontWeight: 700,
                                fontSize: '13px',
                              }}
                              cursor={{ fill: 'var(--fill-1)' }}
                            />
                            <Legend
                              wrapperStyle={{
                                paddingTop: 16,
                                fontWeight: 700,
                                fontSize: '12px',
                                color: 'var(--text-3)',
                              }}
                            />
                            <Bar dataKey="Current" fill="var(--accent)" radius={[6, 6, 0, 0]} name="Current" />
                            <Bar dataKey="Goal" fill="var(--accent-3)" radius={[6, 6, 0, 0]} name="Goal" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
