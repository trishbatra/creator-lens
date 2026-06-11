'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  Download,
  ExternalLink,
  Film,
  Languages,
  Laugh,
  Loader2,
  Play,
  Sparkles,
  TimerReset,
  Upload,
  Volume2,
  Wand2,
  Zap,
  FileText,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import ToggleGroup from '@/components/ui/ToggleGroup';
import BeatCard from '@/components/ui/BeatCard';
import ChecklistItem from '@/components/ui/ChecklistItem';
import { CommentCard, SfxCard, StatCard, SubsCard } from '@/components/ui/FloatingStudio';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.3 },
};

const STYLE_META = {
  Funny:          { icon: Laugh,    color: 'rgba(255,51,51,0.12)',  ring: 'rgba(255,51,51,0.5)' },
  Documentary:    { icon: Film,     color: 'rgba(123,97,255,0.12)', ring: 'rgba(123,97,255,0.5)' },
  Explainer:      { icon: () => <span className="h-5 w-5">🔍</span>, color: 'rgba(200,255,71,0.08)', ring: 'rgba(200,255,71,0.4)' },
  Dramatic:       { icon: () => <span className="h-5 w-5">⚡</span>, color: 'rgba(255,51,51,0.10)',  ring: 'rgba(255,51,51,0.45)' },
  'Fast meme edit': { icon: Zap,   color: 'rgba(255,51,51,0.15)',  ring: 'rgba(255,51,51,0.6)' },
};

const StylePicker = ({ value, onChange }) => {
  const selectedStyles = Array.isArray(value) ? value : [value].filter(Boolean);
  return (
    <div>
      <p className="label mb-3" style={{ color: 'var(--text-3)' }}>Edit style</p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(STYLE_META).map(([style, meta]) => {
          const isSelected = selectedStyles.includes(style);
          const IconComponent = meta.icon;
          return (
            <button
              key={style}
              onClick={() => onChange(style)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold transition-all duration-200"
              style={{
                border: isSelected ? `1px solid ${meta.ring}` : '1px solid var(--border)',
                background: isSelected ? meta.color : 'var(--fill-1)',
                color: isSelected ? 'var(--text-1)' : 'var(--text-3)',
              }}
            >
              <IconComponent className="h-3.5 w-3.5" />
              {style}
              {isSelected && <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const EditProgressBar = ({ beats, style }) => {
  const pct = Math.min(100, Math.round((beats / 10) * 100));
  return (
    <div className="rounded-xl p-5" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-sm font-bold" style={{ color: 'var(--text-1)' }}>Beat coverage</p>
        <span className="font-mono text-sm font-bold" style={{ color: 'var(--accent)' }}>
          {beats} beats / {style}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--surface-3)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(to right, var(--accent), #ff8c33)' }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
      <p className="mt-2 text-xs font-semibold" style={{ color: 'var(--text-3)' }}>{pct}% of ideal 10-beat timeline</p>
    </div>
  );
};

const editPlanToText = plan => {
  if (!plan) return '';
  const timeline = plan.timeline
    ?.map((item, index) =>
      [`${index + 1}. ${item.timestampHint || ''} ${item.scriptBeat || ''}`.trim(),
       `Visual: ${item.visualSuggestion || ''}`, `SFX: ${item.sfxSuggestion || ''}`,
       `Meme/GIF: ${item.memeSuggestion || ''}`, `Caption: ${item.captionText || ''}`,
       `Edit: ${item.editInstruction || ''}`, ''].join('\n'))
    .join('\n');
  const sources = plan.assetSources
    ?.map(s => `${s.type}: ${s.name} - ${s.url}\nLicense: ${s.licenseNote}`)
    .join('\n\n');
  return `EDIT PLAN\n\n${plan.summary || ''}\n\nTIMELINE\n${timeline || ''}\nASSET SOURCES\n${sources || ''}\n\nCHECKLIST\n${plan.checklist?.map(i => `- ${i}`).join('\n') || ''}`;
};

const EditSection = ({ token, preloadScript }) => {
  const [script, setScript] = useState('');
  useEffect(() => { if (preloadScript) setScript(preloadScript); }, [preloadScript]);

  const [footageNotes, setFootageNotes] = useState('');
  const [videoType, setVideoType] = useState('Shorts');
  const [styles, setStyles] = useState(['Fast meme edit']);
  const [language, setLanguage] = useState('Hinglish');
  const [scriptFile, setScriptFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editCopied, setEditCopied] = useState(false);
  const [activeAssetTab, setActiveAssetTab] = useState('all');
  const scriptFileRef = useRef(null);

  const videoTypes = ['Shorts', 'Reel', 'Long-form clip'];
  const languages = ['Hinglish', 'Hindi', 'English'];
  const charCount = script.length;
  const charPct = Math.min(100, (charCount / 12000) * 100);
  const styleLabel = styles.join(' + ');

  const toggleStyle = style => {
    setStyles(cur => cur.includes(style)
      ? (cur.length === 1 ? cur : cur.filter(s => s !== style))
      : [...cur, style]);
  };

  const handleScriptFile = file => {
    if (!file) return;
    const allowed = file.type === 'text/plain' || file.type === 'application/pdf' || /\.(txt|pdf)$/i.test(file.name);
    if (!allowed) { setEditError('Upload a .txt or .pdf script file.'); return; }
    setScriptFile(file);
    setEditError('');
  };

  const generateEditPlan = async () => {
    if (!scriptFile && script.trim().length < 20) {
      setEditError('Paste a script or upload a .txt/.pdf file with at least 20 characters.');
      return;
    }
    setEditLoading(true); setEditError(''); setEditPlan(null);
    const formData = new FormData();
    formData.append('script', script.slice(0, 12000));
    formData.append('footageNotes', footageNotes);
    formData.append('videoType', videoType);
    formData.append('style', styleLabel);
    formData.append('language', language);
    if (scriptFile) formData.append('scriptFile', scriptFile);
    try {
      const response = await fetch('/api/edit-plan', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
      const data = await response.json();
      if (!response.ok) { setEditError(data.error || 'Failed to generate edit plan.'); return; }
      setEditPlan(data);
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then(m => m.default({ particleCount: 120, spread: 80, origin: { y: 0.55 }, colors: ['#FF3333', '#C8FF47', '#7B61FF', '#ffffff'] }));
      }
    } catch { setEditError('Could not reach the backend.'); }
    finally { setEditLoading(false); }
  };

  const copyEditPlan = () => { navigator.clipboard.writeText(editPlanToText(editPlan)).catch(() => {}); setEditCopied(true); setTimeout(() => setEditCopied(false), 1800); };

  const exportEditPlanPdf = () => {
    if (!editPlan) return;
    const doc = new jsPDF(); const margin = 18; const width = doc.internal.pageSize.getWidth() - margin * 2; let y = 18;
    const addText = (text, size = 10, bold = false) => {
      if (y > 270) { doc.addPage(); y = 18; }
      doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size);
      const lines = doc.splitTextToSize(text || '', width); doc.text(lines, margin, y);
      y += lines.length * (size * 0.42) + 5;
    };
    addText('CreatorLens Edit Plan', 18, true); addText(editPlan.summary, 11); addText('Timeline', 14, true);
    editPlan.timeline?.forEach((item, i) => { addText(`${i + 1}. ${item.timestampHint || ''} ${item.scriptBeat || ''}`, 11, true); addText(`Visual: ${item.visualSuggestion}\nSFX: ${item.sfxSuggestion}\nMeme: ${item.memeSuggestion}\nCaption: ${item.captionText}\nEdit: ${item.editInstruction}`, 9); });
    addText('Checklist', 14, true); addText(editPlan.checklist?.map(i => `- ${i}`).join('\n'), 10);
    doc.save('CreatorLens-Edit-Plan.pdf');
  };

  const filteredSources = editPlan?.assetSources?.filter(s => activeAssetTab === 'all' || s.type === activeAssetTab) || [];
  const assetTypes = ['all', ...new Set(editPlan?.assetSources?.map(s => s.type) || [])];

  return (
    <motion.div {...fadeIn} className="space-y-6">

      {/* ── Hero banner ── */}
      <section
        className="glass-panel-strong interactive-card relative overflow-hidden rounded-2xl p-7 sm:p-10"
        style={{ border: '1px solid var(--border)' }}
      >
        {/* Red glow top-right */}
        <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 opacity-20"
          style={{ background: 'radial-gradient(circle at top right, rgba(255,51,51,0.5) 0%, transparent 70%)' }} />
        {/* Subtle grid pattern */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg,white 0,white 1px,transparent 0,transparent 40px),repeating-linear-gradient(90deg,white 0,white 1px,transparent 0,transparent 40px)' }} />

        <div className="relative z-10 flex min-h-[160px] flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="label mb-4" style={{ color: 'var(--accent)' }}>.03  EDIT LAB</p>
            <h1
              className="font-display leading-none"
              style={{ fontSize: 'clamp(2.8rem, 6vw, 5rem)', color: 'var(--text-1)', lineHeight: 0.95 }}
            >
              SCRIPT IN.{' '}
              <span className="gradient-text-red">EDIT MAP OUT.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 font-medium" style={{ color: 'var(--text-3)' }}>
              Beat-by-beat visual plan · SFX hunts · free stock links · caption cuts · editor checklist.
            </p>
          </motion.div>

          {editPlan && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-3">
              <button
                onClick={copyEditPlan}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold font-mono transition-all duration-200"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border-strong)', color: 'var(--text-2)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-2)'; }}
              >
                {editCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {editCopied ? 'Copied!' : 'Copy plan'}
              </button>
              <button
                onClick={exportEditPlanPdf}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold font-mono text-white transition-all duration-200"
                style={{ background: 'var(--accent)', boxShadow: '0 0 16px rgba(255,51,51,0.3)' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--accent-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent)')}
              >
                <Download className="h-4 w-4" /> Export PDF
              </button>
            </motion.div>
          )}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">

        {/* ── Input panel ── */}
        <div className="space-y-4">
          <section className="glass-panel interactive-card overflow-hidden rounded-2xl p-5" style={{ border: '1px solid var(--border)' }}>

            {/* Header */}
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: 'rgba(255,51,51,0.12)', color: 'var(--accent)' }}>
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-mono text-base font-bold" style={{ color: 'var(--text-1)' }}>Script Input</h2>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>Paste or upload your script</p>
              </div>
            </div>

            <div className="space-y-4">

              {/* Script textarea */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="label" style={{ color: 'var(--text-3)' }}>YOUR SCRIPT</span>
                  <span className="font-mono text-[11px] font-bold tabular-nums" style={{ color: charCount > 10000 ? 'var(--accent)' : 'var(--text-3)' }}>
                    {charCount.toLocaleString()} / 12,000
                  </span>
                </div>
                <textarea
                  value={script}
                  onChange={e => setScript(e.target.value)}
                  placeholder="Hook: 'Did you know 73% of creators...' / Build up / Payoff..."
                  className="h-48 w-full resize-none rounded-xl px-4 py-3.5 text-sm leading-6 text-[var(--text-1)] outline-none transition-colors"
                  style={{ background: 'var(--fill-1)', border: '1px solid transparent', fontFamily: "'Space Grotesk', monospace" }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'transparent')}
                />
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full" style={{ background: 'var(--surface-3)' }}>
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: `${charPct}%`, background: 'linear-gradient(to right, var(--accent), #ff8c33)' }} />
                </div>
              </div>

              {/* File upload */}
              <div>
                <input ref={scriptFileRef} type="file" accept=".txt,.pdf,text/plain,application/pdf" onChange={e => handleScriptFile(e.target.files?.[0])} className="hidden" />
                <motion.button
                  type="button"
                  onClick={() => scriptFileRef.current?.click()}
                  onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onDrop={e => { e.preventDefault(); setIsDragOver(false); handleScriptFile(e.dataTransfer.files?.[0]); }}
                  animate={isDragOver ? { scale: 1.02 } : { scale: 1 }}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-4 text-sm font-bold font-mono transition-all duration-200"
                  style={scriptFile
                    ? { borderColor: 'rgba(200,255,71,0.4)', background: 'rgba(200,255,71,0.05)', color: '#C8FF47' }
                    : { borderColor: 'var(--border-strong)', background: 'var(--surface-2)', color: 'var(--text-3)' }}
                  onMouseEnter={e => { if (!scriptFile) e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)'; }}
                  onMouseLeave={e => { if (!scriptFile) e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
                >
                  {scriptFile ? <><CheckCircle2 className="h-4 w-4" />{scriptFile.name}</> : <><Upload className="h-4 w-4" /> Drop .txt / .pdf or click to browse</>}
                </motion.button>
                {scriptFile && (
                  <button onClick={() => setScriptFile(null)} className="mt-1.5 text-xs font-bold transition-colors" style={{ color: 'var(--accent)' }}>
                    Remove file
                  </button>
                )}
              </div>

              {/* Footage notes */}
              <div>
                <span className="label mb-2 block" style={{ color: 'var(--text-3)' }}>RAW FOOTAGE NOTES (optional)</span>
                <textarea
                  value={footageNotes}
                  onChange={e => setFootageNotes(e.target.value)}
                  placeholder="e.g. talking-head + screen recording + 1 outdoor B-roll clip"
                  className="h-20 w-full resize-none rounded-xl px-4 py-3 text-sm leading-6 text-[var(--text-1)] outline-none transition-colors"
                  style={{ background: 'var(--fill-1)', border: '1px solid transparent', fontFamily: 'Outfit, sans-serif' }}
                  onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.3)')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'transparent')}
                />
              </div>

              {/* Video type + language */}
              <div className="grid gap-4 sm:grid-cols-2">
                <ToggleGroup label="Video type" icon={Play} options={videoTypes} value={videoType} onChange={setVideoType} />
                <ToggleGroup label="Language" icon={Languages} options={languages} value={language} onChange={setLanguage} />
              </div>

              <StylePicker value={styles} onChange={toggleStyle} />

              {editError && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="rounded-xl px-4 py-3 text-sm font-bold"
                  style={{ background: 'rgba(255,51,51,0.08)', border: '1px solid rgba(255,51,51,0.25)', color: 'var(--accent)' }}>
                  {editError}
                </motion.div>
              )}

              {/* Generate button */}
              <button
                type="button"
                onClick={generateEditPlan}
                disabled={editLoading}
                className="magnetic-button relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-4 font-mono font-bold text-white transition-all duration-200 disabled:opacity-50"
                style={{ background: 'var(--accent)', boxShadow: '0 0 20px rgba(255,51,51,0.25)' }}
                onMouseEnter={e => { if (!editLoading) e.currentTarget.style.background = 'var(--accent-hover)'; }}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent)')}
              >
                {editLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5" />}
                {editLoading ? 'Building your edit plan...' : 'Generate Edit Plan'}
                {!editLoading && <Zap className="h-4 w-4 opacity-70" />}
              </button>
            </div>
          </section>
        </div>

        {/* ── Results panel ── */}
        <section className="glass-panel min-w-0 rounded-2xl p-5" style={{ border: '1px solid var(--border)' }}>
          <AnimatePresence initial={false}>
            {!editPlan ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="relative grid min-h-[580px] place-items-center overflow-hidden rounded-xl p-8 text-center">
                {/* Floating studio cards */}
                <div className="pointer-events-none absolute left-4 top-10 hidden -rotate-6 lg:block">
                  <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut' }}>
                    <SfxCard />
                  </motion.div>
                </div>
                <div className="pointer-events-none absolute right-4 top-24 hidden rotate-6 lg:block">
                  <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}>
                    <StatCard />
                  </motion.div>
                </div>
                <div className="pointer-events-none absolute bottom-10 left-8 hidden rotate-3 lg:block">
                  <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}>
                    <CommentCard />
                  </motion.div>
                </div>
                <div className="pointer-events-none absolute bottom-16 right-8 hidden -rotate-3 lg:block">
                  <motion.div animate={{ y: [0, -11, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 2.1 }}>
                    <SubsCard />
                  </motion.div>
                </div>

                <div className="relative z-10 max-w-md">
                  <motion.div
                    animate={{ rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl"
                    style={{ background: 'rgba(255,51,51,0.12)', border: '1px solid rgba(255,51,51,0.3)' }}
                  >
                    <Wand2 className="h-7 w-7" style={{ color: 'var(--accent)' }} />
                  </motion.div>
                  <h2 className="font-display text-4xl" style={{ color: 'var(--text-1)' }}>YOUR EDIT MAP</h2>
                  <p className="text-outline mt-1 font-display text-4xl">LIVES HERE.</p>
                  <p className="mt-4 text-sm leading-6 font-medium" style={{ color: 'var(--text-3)' }}>
                    Paste a script on the left and hit Generate. You will get beat-by-beat visual instructions, SFX hunts, meme ideas, stock links, and a full checklist.
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-3)' }}>
                    Beat map
                    <span style={{ color: 'var(--accent)' }}>✦</span>
                    SFX hunt
                    <span style={{ color: 'var(--accent)' }}>✦</span>
                    Caption cuts
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

                {/* Summary */}
                <div className="interactive-card relative overflow-hidden rounded-xl p-6" style={{ background: 'var(--fill-1)', borderLeft: '3px solid var(--accent)', border: '1px solid var(--border)', borderLeftColor: 'var(--accent)' }}>
                  <div className="absolute right-4 top-4">
                    <span className="rounded-full px-3 py-1 text-xs font-bold font-mono" style={{ background: 'rgba(255,51,51,0.1)', border: '1px solid rgba(255,51,51,0.25)', color: 'var(--accent)' }}>
                      {styleLabel}
                    </span>
                  </div>
                  <p className="label mb-2" style={{ color: 'var(--accent)' }}>Edit Summary</p>
                  <p className="max-w-2xl text-base font-semibold leading-7" style={{ color: 'var(--text-1)' }}>{editPlan.summary}</p>
                </div>

                <EditProgressBar beats={editPlan.timeline?.length || 0} style={styleLabel} />

                {/* Timeline */}
                <div>
                  <h2 className="mb-4 flex items-center gap-2 font-mono text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    <TimerReset className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                    Timeline Beats
                    <span className="ml-2 rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: 'var(--surface-3)', color: 'var(--text-3)' }}>
                      {editPlan.timeline?.length}
                    </span>
                  </h2>
                  <div className="space-y-3">
                    {editPlan.timeline?.map((item, index) => <BeatCard key={`beat-${index}`} item={item} index={index} />)}
                  </div>
                </div>

                {/* Asset sources */}
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-mono text-base font-bold" style={{ color: 'var(--text-1)' }}>
                      <ExternalLink className="h-5 w-5" style={{ color: 'var(--accent-2)' }} /> Free Asset Links
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {assetTypes.map(type => (
                        <button key={type} onClick={() => setActiveAssetTab(type)}
                          className="rounded-full px-3 py-1 text-xs font-bold font-mono capitalize transition-all duration-150"
                          style={activeAssetTab === type
                            ? { background: 'var(--accent)', color: '#fff' }
                            : { background: 'var(--surface-3)', color: 'var(--text-3)', border: '1px solid var(--border)' }}>
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <AnimatePresence>
                      {filteredSources.map((source, i) => (
                        <motion.a key={source.url || i} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                          href={source.url} target="_blank" rel="noreferrer"
                          className="group block rounded-xl p-4 transition-all duration-200"
                          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(200,255,71,0.3)'; e.currentTarget.style.background = 'rgba(200,255,71,0.04)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface-2)'; }}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-bold font-mono uppercase" style={{ background: 'var(--surface-3)', color: 'var(--text-3)' }}>{source.type}</span>
                            <ExternalLink className="h-4 w-4 transition-colors" style={{ color: 'var(--text-3)' }} />
                          </div>
                          <p className="font-bold font-mono text-sm" style={{ color: 'var(--text-1)' }}>{source.name}</p>
                          <p className="mt-1.5 text-xs leading-5 font-medium" style={{ color: 'var(--text-3)' }}>{source.licenseNote}</p>
                        </motion.a>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Checklist */}
                <div>
                  <h2 className="mb-4 flex items-center gap-2 font-mono text-base font-bold" style={{ color: 'var(--text-1)' }}>
                    <CheckCircle2 className="h-5 w-5" style={{ color: 'var(--accent-2)' }} /> Editor Checklist
                    <span className="text-xs font-medium" style={{ color: 'var(--text-3)' }}>(click to check off)</span>
                  </h2>
                  <div className="space-y-2">
                    {editPlan.checklist?.map((item, index) => <ChecklistItem key={`cl-${index}`} text={item} />)}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </motion.div>
  );
};

export default EditSection;
