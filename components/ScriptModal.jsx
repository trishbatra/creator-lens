'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Clipboard,
  Copy,
  Download,
  FileImage,
  FileText,
  Languages,
  Loader2,
  PenLine,
  RefreshCcw,
  Sparkles,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import ToggleGroup from '@/components/ui/ToggleGroup';
import ScriptEditor from '@/components/ScriptEditor';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const parseScriptSection = text => {
  const lines = (text || '').split('\n');
  let inScript = false;
  const result = [];
  for (const line of lines) {
    if (line.startsWith('## SCRIPT')) { inScript = true; continue; }
    if (line.startsWith('## ') && !line.startsWith('## SCRIPT')) { inScript = false; continue; }
    if (inScript) result.push(line);
  }
  return result.join('\n').trim();
};

const replaceScriptSection = (fullText, newScript) => {
  const lines = (fullText || '').split('\n');
  const out = [];
  let inScript = false;
  let replaced = false;
  for (const line of lines) {
    if (line.startsWith('## SCRIPT')) {
      inScript = true;
      out.push(line);
      if (!replaced) { out.push(newScript); replaced = true; }
      continue;
    }
    if (line.startsWith('## ') && inScript) { inScript = false; out.push(line); continue; }
    if (!inScript) out.push(line);
  }
  return out.join('\n');
};

const formatSecs = s =>
  s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const durationAdvice = (s, isLong) => {
  if (isLong) {
    if (s < 180) return { text: 'Short for long-form — consider more depth', color: '#FBBF24', dot: '#FBBF24' };
    if (s <= 480) return { text: 'Great long-form length ✓', color: '#34D399', dot: '#34D399' };
    return { text: 'Very long — make sure content earns it', color: '#FBBF24', dot: '#FBBF24' };
  }
  if (s <= 70) return { text: 'Ideal length for Shorts ✓', color: '#34D399', dot: '#34D399' };
  if (s <= 90) return { text: 'Not ideal — may work', color: '#FBBF24', dot: '#FBBF24' };
  return { text: 'Too long — viewers will drop off', color: '#FF5555', dot: '#FF5555' };
};

export const stripToSpokenOnly = text => {
  if (!text) return '';
  const lines = text.split('\n');
  let inScript = false;
  const result = [];
  for (const line of lines) {
    if (line.startsWith('## SCRIPT')) { inScript = true; continue; }
    if (line.startsWith('## ') && !line.startsWith('## SCRIPT')) { inScript = false; continue; }
    if (inScript && line.trim() && line.trim() !== '---') {
      result.push(line.replace(/\*\*(.*?)\*\*/g, '$1').trim());
    }
  }
  if (result.length > 0) return result.join('\n').trim();
  // fallback for old format
  return (text || '')
    .split('\n')
    .filter(l => {
      const t = l.trim();
      return t && t !== '---' && !l.startsWith('> ') && !l.startsWith('## ') && !/^Hook \d/i.test(t);
    })
    .map(l => l.replace(/\*\*(.*?)\*\*/g, '$1').trim())
    .filter(Boolean)
    .join('\n')
    .trim();
};

export const stripMarkdown = text =>
  (text || '')
    .split('\n')
    .filter(l => !l.startsWith('> Delivery:') && !l.startsWith('> Visual:') && l.trim() !== '---')
    .join('\n')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .replace(/^>\s*/gm, '')
    .trim();

export const renderScript = text => {
  if (!text) return null;
  let section = '';

  return text.split('\n').map((line, i) => {
    if (line.trim() === '') return <div key={i} className="h-3" />;

    if (line.trim() === '---')
      return <hr key={i} className="my-5" style={{ borderColor: 'var(--border)' }} />;

    if (line.startsWith('## ')) {
      section = line.slice(3).trim();
      const isDirection = section === 'DIRECTION';
      return (
        <p
          key={i}
          className="mb-2 mt-7 font-mono uppercase tracking-[0.22em] first:mt-0"
          style={{ fontSize: '9px', color: isDirection ? 'var(--text-3)' : 'var(--accent)' }}
        >
          {section}
        </p>
      );
    }

    // DIRECTION section — parse labeled lines and bullet points
    if (section === 'DIRECTION') {
      if (line.startsWith('- ')) {
        return (
          <p key={i} className="mb-1 pl-3 text-xs leading-5" style={{ color: 'var(--text-3)', borderLeft: '2px solid var(--border)' }}>
            {line.slice(2)}
          </p>
        );
      }
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0 && colonIdx < 20) {
        const label = line.slice(0, colonIdx).trim();
        const value = line.slice(colonIdx + 1).trim();
        if (value) return (
          <p key={i} className="mb-2 text-xs leading-5">
            <span className="mr-2 font-mono font-bold uppercase" style={{ fontSize: '9px', color: 'var(--text-3)', letterSpacing: '0.1em' }}>{label}</span>
            <span style={{ color: 'var(--text-2)' }}>{value}</span>
          </p>
        );
      }
      return (
        <p key={i} className="mb-1 text-xs leading-5" style={{ color: 'var(--text-3)' }}>{line}</p>
      );
    }

    // HOOK section — prominent
    if (section === 'HOOK') {
      return (
        <p key={i} className="text-base font-semibold leading-relaxed" style={{ color: 'var(--text-1)' }}>
          {line}
        </p>
      );
    }

    // SCRIPT section — natural paragraph text
    return (
      <p key={i} className="text-sm leading-7" style={{ color: 'var(--text-1)' }}>
        {line}
      </p>
    );
  });
};

const HOOK_ANGLES = [
  { label: 'Shock', emoji: '🔥' },
  { label: 'Curiosity', emoji: '🤔' },
  { label: 'Relatable', emoji: '👤' },
  { label: 'Stats', emoji: '📊' },
  { label: 'Humor', emoji: '😂' },
];

const ScriptModal = ({
  activeIdea,
  closeScriptModal,
  hookOptions,
  setHookOptions,
  selectedHook,
  setSelectedHook,
  handleGenerateHooks,
  isGeneratingHooks,
  generatedScript,
  setGeneratedScript,
  scriptPrefs,
  setScriptPrefs,
  handleGenerateScript,
  isGeneratingScript,
  copyToClipboard,
  copied,
  onGoToEdit,
  token,
}) => {
  const [showDownload, setShowDownload] = useState(false);
  const [copiedSpoken, setCopiedSpoken] = useState(false);
  const [subView, setSubView] = useState(null); // 'editing' | 'style' | null
  const [styleNote, setStyleNote] = useState('');
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved'
  const downloadRef = useRef(null);

  // A regenerated script is a new document — let it be saved again
  useEffect(() => {
    setSaveState('idle');
  }, [generatedScript]);

  const saveScript = async () => {
    if (!generatedScript || !token || saveState !== 'idle') return;
    setSaveState('saving');
    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          kind: 'script',
          title: activeIdea?.title || 'Untitled script',
          content: generatedScript,
          language: scriptPrefs?.language || '',
        }),
      });
      setSaveState(res.ok ? 'saved' : 'idle');
    } catch {
      setSaveState('idle');
    }
  };

  useEffect(() => {
    const handler = e => {
      if (downloadRef.current && !downloadRef.current.contains(e.target))
        setShowDownload(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const copySpokenOnly = () => {
    navigator.clipboard.writeText(stripToSpokenOnly(generatedScript ?? '')).then(() => {
      setCopiedSpoken(true);
      setTimeout(() => setCopiedSpoken(false), 2000);
    });
  };

  const downloadTxt = () => {
    const blob = new Blob([stripMarkdown(generatedScript ?? '')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CreatorLens-Script.txt';
    a.click();
    URL.revokeObjectURL(url);
    setShowDownload(false);
  };

  const downloadPdf = () => {
    const plain = stripMarkdown(generatedScript ?? '');
    const doc = new jsPDF();
    const margin = 18;
    const width = doc.internal.pageSize.getWidth() - margin * 2;
    let y = 18;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    plain.split('\n').forEach(line => {
      const wrapped = doc.splitTextToSize(line || ' ', width);
      wrapped.forEach(l => {
        if (y > 270) { doc.addPage(); y = 18; }
        doc.text(l, margin, y);
        y += 6;
      });
    });
    doc.save('CreatorLens-Script.pdf');
    setShowDownload(false);
  };

  const approachOptions = [
    { value: 'straight-up', label: 'Straight-up & punchy', desc: 'Hook → fact → done. Zero fluff.' },
    { value: 'build-curiosity', label: 'Build curiosity', desc: 'Tease first, reveal after.' },
    { value: 'educate', label: 'Educate & impress', desc: 'Teach one thing really well.' },
    { value: 'humor-first', label: 'Humor first', desc: 'Make them laugh, then land the point.' },
  ];
  const ctaOptions = ['Subscribe for more', 'Comment your thoughts', 'Watch the next video', 'None'];
  const languageOptions = ['Hinglish', 'Hindi', 'English'];

  // Derive current view
  const view = generatedScript ? 'script' : hookOptions ? 'hooks' : 'setup';

  const handleSaveEdit = newContent => {
    const updated = replaceScriptSection(generatedScript, newContent);
    setGeneratedScript(updated);
    setSubView(null);
  };

  const handleChangeStyle = () => {
    if (!styleNote.trim()) return;
    handleGenerateScript(styleNote);
    setSubView(null);
    setStyleNote('');
  };

  return (
    <AnimatePresence>
      {activeIdea && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] grid place-items-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 18 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-3xl overflow-y-auto rounded-2xl shadow-2xl"
            style={{ maxHeight: '90vh', background: 'var(--surface)', border: '1px solid var(--border-strong)' }}
          >
            {/* Header */}
            <div
              className="sticky top-0 z-10 flex items-start justify-between px-6 py-5"
              style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}
            >
              <div className="flex-1 min-w-0 pr-4">
                <div className="mb-1.5 flex items-center gap-2">
                  <p className="label">Script Studio</p>
                  {view !== 'setup' && (
                    <div className="flex items-center gap-1">
                      {['setup', 'hooks', 'script'].map((s, idx) => (
                        <div
                          key={s}
                          className="h-1 rounded-full transition-all duration-300"
                          style={{
                            width: view === s ? '20px' : '6px',
                            background: view === s ? 'var(--accent)' : idx < ['setup','hooks','script'].indexOf(view) ? 'var(--accent)' : 'var(--border)',
                            opacity: idx < ['setup','hooks','script'].indexOf(view) ? 0.4 : 1,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <h2
                  className="font-mono font-bold leading-snug"
                  style={{ fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', color: 'var(--text-1)' }}
                >
                  {activeIdea.title}
                </h2>
              </div>
              <button
                onClick={closeScriptModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-200"
                style={{ background: 'var(--surface-3)', color: 'var(--text-3)' }}
                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-1)'; e.currentTarget.style.background = 'var(--surface-2)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.background = 'var(--surface-3)'; }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {/* ── STEP 1: SETUP ── */}
              {view === 'setup' && (
                <div className="space-y-8">
                  {/* Approach */}
                  <div>
                    <p className="label mb-3">Your approach</p>
                    <div className="grid gap-1 sm:grid-cols-2">
                      {approachOptions.map(opt => {
                        const selected = scriptPrefs.approach === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => setScriptPrefs({ ...scriptPrefs, approach: opt.value })}
                            className="flex items-start gap-3 rounded-xl px-3 py-3 text-left transition-all duration-200"
                            style={{ background: selected ? 'rgba(255,51,51,0.07)' : 'transparent' }}
                            onMouseEnter={e => { if (!selected) e.currentTarget.style.background = 'var(--fill-1)'; }}
                            onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
                          >
                            <span
                              className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full transition-all duration-200"
                              style={{ border: selected ? '1.5px solid var(--accent)' : '1.5px solid var(--text-4)' }}
                            >
                              {selected && <span className="h-2 w-2 rounded-full" style={{ background: 'var(--accent)' }} />}
                            </span>
                            <span>
                              <span
                                className="block font-mono text-xs font-bold transition-colors duration-200"
                                style={{ color: selected ? 'var(--text-1)' : 'var(--text-2)' }}
                              >
                                {opt.label}
                              </span>
                              <span className="mt-0.5 block text-[11px] font-medium" style={{ color: 'var(--text-3)' }}>
                                {opt.desc}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Language */}
                  <ToggleGroup
                    label="Language"
                    icon={Languages}
                    options={languageOptions}
                    value={scriptPrefs.language}
                    onChange={value => setScriptPrefs({ ...scriptPrefs, language: value })}
                  />

                  {/* CTA */}
                  <ToggleGroup
                    label="Call to action"
                    icon={Clipboard}
                    options={ctaOptions}
                    value={scriptPrefs.cta}
                    onChange={value => setScriptPrefs({ ...scriptPrefs, cta: value })}
                  />

                  {/* Notes */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="label">Your angle</p>
                      <span className="rounded-full px-2 py-0.5 font-mono" style={{ fontSize: '9px', background: 'rgba(255,51,51,0.08)', color: 'var(--text-3)' }}>
                        Optional — but better script
                      </span>
                    </div>
                    <textarea
                      value={scriptPrefs.notes}
                      onChange={e => setScriptPrefs({ ...scriptPrefs, notes: e.target.value })}
                      placeholder={`Tell me your spin on "${activeIdea?.title || 'this idea'}"\n\nE.g. the specific angle, facts you already know, what makes your take different.`}
                      className="h-28 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all duration-200 placeholder:text-[var(--text-4)]"
                      style={{ background: 'var(--fill-1)', border: '1px solid transparent', color: 'var(--text-1)' }}
                      onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)')}
                      onBlur={e => (e.currentTarget.style.borderColor = 'transparent')}
                    />
                  </div>

                  {/* Generate hooks button */}
                  <motion.button
                    onClick={handleGenerateHooks}
                    disabled={isGeneratingHooks}
                    whileHover={{ scale: isGeneratingHooks ? 1 : 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl py-4 font-sans font-extrabold text-base text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{ background: 'var(--accent)', boxShadow: '0 0 20px rgba(255,51,51,0.3)' }}
                    onMouseEnter={e => { if (!isGeneratingHooks) { e.currentTarget.style.background = 'var(--accent-hover)'; e.currentTarget.style.boxShadow = '0 0 32px rgba(255,51,51,0.5)'; }}}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(255,51,51,0.3)'; }}
                  >
                    {isGeneratingHooks ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
                    {isGeneratingHooks ? 'Generating hooks...' : 'Generate hook options'}
                  </motion.button>
                </div>
              )}

              {/* ── STEP 2: PICK A HOOK ── */}
              {view === 'hooks' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="label mb-1">Pick your hook</p>
                      <p className="text-xs" style={{ color: 'var(--text-3)' }}>Choose the opening that fits your energy. The full script builds from this.</p>
                    </div>
                    <button
                      onClick={() => { setHookOptions(null); setSelectedHook(null); }}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-3)', background: 'var(--surface-2)' }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-1)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                    >
                      ← Back
                    </button>
                  </div>

                  <div className="space-y-1">
                    {(hookOptions || []).map((hook, idx) => {
                      const angle = HOOK_ANGLES[idx] || { label: `Hook ${idx + 1}`, emoji: '⚡' };
                      const isSelected = selectedHook === hook;
                      return (
                        <motion.button
                          key={idx}
                          onClick={() => setSelectedHook(isSelected ? null : hook)}
                          whileTap={{ scale: 0.995 }}
                          className="relative w-full rounded-xl p-4 pl-6 text-left transition-all duration-200"
                          style={{ background: isSelected ? 'rgba(255,51,51,0.07)' : 'transparent' }}
                          onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--fill-1)'; }}
                          onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                        >
                          {/* Accent rail */}
                          <span
                            className="absolute bottom-4 left-1.5 top-4 w-[3px] rounded-full transition-all duration-200"
                            style={{ background: isSelected ? 'var(--accent)' : 'var(--surface-3)' }}
                          />
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <span
                                className="font-mono text-[9px] font-bold uppercase tracking-widest"
                                style={{ color: isSelected ? 'var(--accent)' : 'var(--text-3)' }}
                              >
                                {angle.emoji} {angle.label}
                              </span>
                              <p
                                className="mt-1.5 text-sm leading-relaxed transition-colors duration-200"
                                style={{ color: isSelected ? 'var(--text-1)' : 'var(--text-2)' }}
                              >
                                {hook}
                              </p>
                            </div>
                            <span
                              className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full transition-all duration-200"
                              style={{
                                border: isSelected ? 'none' : '1.5px solid var(--text-4)',
                                background: isSelected ? 'var(--accent)' : 'transparent',
                              }}
                            >
                              {isSelected && <Check className="h-3 w-3 text-white" />}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={handleGenerateHooks}
                      disabled={isGeneratingHooks}
                      className="flex items-center gap-1.5 rounded-xl px-4 py-3 font-mono text-xs font-bold transition-all disabled:opacity-40"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-2)', background: 'var(--surface-2)' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                    >
                      {isGeneratingHooks ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCcw className="h-3.5 w-3.5" />}
                      {isGeneratingHooks ? 'Generating...' : 'New hooks'}
                    </button>

                    <motion.button
                      onClick={() => handleGenerateScript()}
                      disabled={!selectedHook || isGeneratingScript}
                      whileHover={{ scale: !selectedHook || isGeneratingScript ? 1 : 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 font-sans font-extrabold text-sm text-white transition-all disabled:cursor-not-allowed disabled:opacity-40"
                      style={{ background: 'var(--accent)', boxShadow: selectedHook ? '0 0 20px rgba(255,51,51,0.3)' : 'none' }}
                    >
                      {isGeneratingScript ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
                      {isGeneratingScript ? 'Writing script...' : selectedHook ? 'Write this script' : 'Select a hook first'}
                    </motion.button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: SCRIPT ── */}
              {view === 'script' && (
                <div className="space-y-5">
                  {/* Action bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="label">Your script</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={copySpokenOnly}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200"
                        style={{
                          background: copiedSpoken ? 'rgba(255,51,51,0.1)' : 'var(--surface-2)',
                          border: copiedSpoken ? '1px solid rgba(255,51,51,0.4)' : '1px solid var(--border)',
                          color: copiedSpoken ? 'var(--accent)' : 'var(--text-2)',
                        }}
                        onMouseEnter={e => { if (!copiedSpoken) { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'white'; }}}
                        onMouseLeave={e => { if (!copiedSpoken) { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}}
                      >
                        {copiedSpoken ? <Check className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                        {copiedSpoken ? 'Copied' : 'Copy spoken'}
                      </button>

                      <button
                        onClick={copyToClipboard}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200"
                        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'white'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface-2)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy full'}
                      </button>

                      <button
                        onClick={saveScript}
                        disabled={saveState === 'saving'}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200 disabled:opacity-60"
                        style={{
                          background: saveState === 'saved' ? 'rgba(101,163,13,0.12)' : 'var(--surface-2)',
                          border: saveState === 'saved' ? '1px solid rgba(101,163,13,0.45)' : '1px solid var(--border)',
                          color: saveState === 'saved' ? 'var(--accent-2)' : 'var(--text-2)',
                        }}
                        onMouseEnter={e => { if (saveState === 'idle') { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}}
                        onMouseLeave={e => { if (saveState === 'idle') { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}}
                      >
                        {saveState === 'saving' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : saveState === 'saved' ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        {saveState === 'saved' ? 'Saved' : 'Save'}
                      </button>

                      <button
                        onClick={onGoToEdit}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold text-white transition-all duration-200"
                        style={{ background: 'var(--accent-3)' }}
                        onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        Edit Section
                      </button>

                      <div ref={downloadRef} className="relative">
                        <button
                          onClick={() => setShowDownload(d => !d)}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200"
                          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                          <ChevronDown className={cn('h-3 w-3 transition-transform duration-200', showDownload && 'rotate-180')} />
                        </button>
                        <AnimatePresence>
                          {showDownload && (
                            <motion.div
                              initial={{ opacity: 0, y: -6, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.97 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-0 top-full z-20 mt-1.5 min-w-[150px] overflow-hidden rounded-xl shadow-2xl"
                              style={{ background: 'var(--surface-2)', border: '1px solid var(--border-strong)' }}
                            >
                              <button onClick={downloadTxt} className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-bold transition-all duration-150" style={{ color: 'var(--text-2)' }} onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                                <FileText className="h-4 w-4" style={{ color: 'var(--accent-2)' }} />
                                Download .txt
                              </button>
                              <button onClick={downloadPdf} className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-bold transition-all duration-150" style={{ color: 'var(--text-2)' }} onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                                <FileImage className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                                Download PDF
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {subView === 'editing' ? (
                    <ScriptEditor
                      initialContent={parseScriptSection(generatedScript)}
                      onSave={handleSaveEdit}
                      onCancel={() => setSubView(null)}
                    />
                  ) : subView === 'style' ? (
                    <div className="space-y-4 rounded-xl p-5" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                      <div>
                        <p className="label mb-1">Change style</p>
                        <p className="text-xs mb-4" style={{ color: 'var(--text-3)' }}>Tell me what to change — tone, length, language, energy, anything.</p>
                        <textarea
                          value={styleNote}
                          onChange={e => setStyleNote(e.target.value)}
                          placeholder="e.g. 'Make it shorter and funnier', 'More serious and educational', 'Rewrite in English', 'Add more shocking facts'…"
                          rows={3}
                          className="w-full resize-none rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all placeholder:text-[var(--text-4)]"
                          style={{ background: 'var(--surface-3)', border: '1px solid var(--border)', color: 'var(--text-1)' }}
                          onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)')}
                          onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                          autoFocus
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => { setSubView(null); setStyleNote(''); }} className="text-sm font-semibold transition-colors" style={{ color: 'var(--text-3)' }} onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')} onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}>
                          ← Cancel
                        </button>
                        <motion.button
                          onClick={handleChangeStyle}
                          disabled={!styleNote.trim() || isGeneratingScript}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-sm font-bold text-white transition-all disabled:opacity-40"
                          style={{ background: 'var(--accent)' }}
                        >
                          {isGeneratingScript ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                          {isGeneratingScript ? 'Rewriting...' : 'Rewrite with this style'}
                        </motion.button>
                      </div>
                    </div>
                  ) : (
                    <div className="script-body rounded-xl p-6" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>
                      {renderScript(generatedScript)}
                    </div>
                  )}

                  {!subView && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        onClick={() => setSubView('editing')}
                        className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition-all"
                        style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                      >
                        <PenLine className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleGenerateScript()}
                        disabled={isGeneratingScript}
                        className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition-all disabled:opacity-40"
                        style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                      >
                        {isGeneratingScript ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCcw className="h-3.5 w-3.5" />}
                        {isGeneratingScript ? 'Regenerating...' : 'Regenerate'}
                      </button>
                      <button
                        onClick={() => setSubView('style')}
                        className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition-all"
                        style={{ border: '1px solid rgba(123,97,255,0.3)', background: 'rgba(123,97,255,0.08)', color: 'var(--accent-3)' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(123,97,255,0.14)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(123,97,255,0.08)'; }}
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Change style
                      </button>
                      <button
                        onClick={() => setGeneratedScript(null)}
                        className="ml-auto text-xs font-semibold transition-colors"
                        style={{ color: 'var(--text-4)' }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-2)')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-4)')}
                      >
                        ← Try another hook
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScriptModal;
