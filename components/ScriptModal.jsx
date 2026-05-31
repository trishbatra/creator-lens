'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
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
  Sparkles,
  TimerReset,
  Wand2,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import ToggleGroup from '@/components/ui/ToggleGroup';

const cn = (...classes) => classes.filter(Boolean).join(' ');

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

export const stripMarkdown = text =>
  (text || '')
    .split('\n')
    .filter(
      l =>
        !l.startsWith('> Delivery:') &&
        !l.startsWith('> Visual:') &&
        l.trim() !== '---',
    )
    .join('\n')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^#+\s/gm, '')
    .replace(/^>\s*/gm, '')
    .trim();

const renderBoldLine = (line, i) => {
  const parts = [];
  let lastIdx = 0;
  let k = 0;
  const boldRe = /\*\*(.*?)\*\*/g;
  let m;
  while ((m = boldRe.exec(line)) !== null) {
    if (m.index > lastIdx) parts.push(<span key={k++}>{line.slice(lastIdx, m.index)}</span>);
    parts.push(
      <mark
        key={k++}
        className="rounded-sm px-0.5 font-bold not-italic"
        style={{ background: 'rgba(255,51,51,0.2)', color: 'var(--text-1)' }}
      >
        {m[1]}
      </mark>,
    );
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < line.length) parts.push(<span key={k++}>{line.slice(lastIdx)}</span>);
  return (
    <p key={i} className="leading-7">
      {parts.length ? parts : line}
    </p>
  );
};

export const renderScript = text => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.trim() === '') return <div key={i} className="h-2" />;
    if (line.trim() === '---')
      return (
        <hr key={i} className="my-4" style={{ borderColor: 'var(--border)' }} />
      );

    if (line.startsWith('## '))
      return (
        <p
          key={i}
          className="mb-2 mt-6 font-mono uppercase tracking-[0.2em]"
          style={{ fontSize: '10px', color: 'var(--accent)' }}
        >
          {line.slice(3)}
        </p>
      );
    if (line.startsWith('### '))
      return (
        <p
          key={i}
          className="mb-1 mt-4 text-xs font-bold"
          style={{ color: 'var(--accent-hover)' }}
        >
          {line.slice(4)}
        </p>
      );

    if (line.startsWith('> Delivery:'))
      return (
        <p
          key={i}
          className="mb-0.5 mt-1 flex items-start gap-1.5 text-[11px] font-semibold"
          style={{ color: 'var(--text-3)' }}
        >
          <span className="mt-0.5 shrink-0">🎙</span>
          <span>{line.slice(12)}</span>
        </p>
      );

    if (line.startsWith('> Visual:'))
      return (
        <p
          key={i}
          className="mb-2 mt-0.5 flex items-start gap-1.5 text-[11px] font-semibold"
          style={{ color: 'rgba(251,146,60,0.8)' }}
        >
          <span className="mt-0.5 shrink-0">👁</span>
          <span>{line.slice(10)}</span>
        </p>
      );

    if (line.startsWith('> '))
      return (
        <p
          key={i}
          className="my-1 pl-3 text-xs"
          style={{ borderLeft: '2px solid var(--border)', color: 'var(--text-3)' }}
        >
          {line.slice(2)}
        </p>
      );

    return renderBoldLine(line, i);
  });
};

const ScriptModal = ({
  activeIdea,
  closeScriptModal,
  generatedScript,
  setGeneratedScript,
  scriptPrefs,
  setScriptPrefs,
  handleGenerateScript,
  isGeneratingScript,
  copyToClipboard,
  copied,
  onGoToEdit,
}) => {
  const [showDownload, setShowDownload] = useState(false);
  const downloadRef = useRef(null);

  useEffect(() => {
    const handler = e => {
      if (downloadRef.current && !downloadRef.current.contains(e.target))
        setShowDownload(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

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
        if (y > 270) {
          doc.addPage();
          y = 18;
        }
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
            style={{
              maxHeight: '90vh',
              background: 'var(--surface)',
              border: '1px solid var(--border-strong)',
            }}
          >
            {/* ── Header ── */}
            <div
              className="sticky top-0 z-10 flex items-start justify-between px-6 py-5"
              style={{
                background: 'var(--surface)',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div className="flex-1 min-w-0 pr-4">
                <p className="label mb-1.5">Script Studio</p>
                <h2
                  className="font-mono font-bold leading-snug"
                  style={{
                    fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
                    color: 'var(--text-1)',
                  }}
                >
                  {activeIdea.title}
                </h2>
              </div>
              <button
                onClick={closeScriptModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-200"
                style={{ background: 'var(--surface-3)', color: 'var(--text-3)' }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = 'var(--text-1)';
                  e.currentTarget.style.background = 'var(--surface-2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = 'var(--text-3)';
                  e.currentTarget.style.background = 'var(--surface-3)';
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {!generatedScript ? (
                <div className="space-y-8">
                  {/* ── Approach cards ── */}
                  <div>
                    <p className="label mb-4">Your approach</p>
                    <div className="grid grid-cols-2 gap-2">
                      {approachOptions.map(opt => (
                        <button
                          key={opt.value}
                          onClick={() => setScriptPrefs({ ...scriptPrefs, approach: opt.value })}
                          className="flex flex-col gap-1 rounded-xl px-4 py-3 text-left transition-all duration-200"
                          style={{
                            background:
                              scriptPrefs.approach === opt.value
                                ? 'rgba(255,51,51,0.1)'
                                : 'var(--surface-2)',
                            border:
                              scriptPrefs.approach === opt.value
                                ? '1px solid rgba(255,51,51,0.4)'
                                : '1px solid var(--border)',
                            color:
                              scriptPrefs.approach === opt.value
                                ? 'var(--text-1)'
                                : 'var(--text-3)',
                          }}
                          onMouseEnter={e => {
                            if (scriptPrefs.approach !== opt.value) {
                              e.currentTarget.style.borderColor = 'var(--border-strong)';
                              e.currentTarget.style.color = 'var(--text-2)';
                            }
                          }}
                          onMouseLeave={e => {
                            if (scriptPrefs.approach !== opt.value) {
                              e.currentTarget.style.borderColor = 'var(--border)';
                              e.currentTarget.style.color = 'var(--text-3)';
                            }
                          }}
                        >
                          <span className="text-xs font-bold font-mono">{opt.label}</span>
                          <span className="text-[10px] font-medium opacity-60">{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ── Language ── */}
                  <div
                    className="rounded-xl p-4"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
                  >
                    <ToggleGroup
                      label="Language"
                      icon={Languages}
                      options={languageOptions}
                      value={scriptPrefs.language}
                      onChange={value => setScriptPrefs({ ...scriptPrefs, language: value })}
                    />
                  </div>

                  {/* ── CTA ── */}
                  <div
                    className="rounded-xl p-4"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
                  >
                    <ToggleGroup
                      label="Call to action"
                      icon={Clipboard}
                      options={ctaOptions}
                      value={scriptPrefs.cta}
                      onChange={value => setScriptPrefs({ ...scriptPrefs, cta: value })}
                    />
                  </div>

                  {/* ── Duration slider ── */}
                  {(() => {
                    const isLong = activeIdea?.type === 'long';
                    const sliderMin = isLong ? 120 : 15;
                    const sliderMax = isLong ? 900 : 90;
                    const sliderStep = isLong ? 30 : 5;
                    const currentSecs = scriptPrefs.targetSeconds ?? (isLong ? 300 : 60);
                    const advice = durationAdvice(currentSecs, isLong);
                    return (
                      <div>
                        <p className="label mb-4">Target duration</p>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span
                              className="font-mono text-xs"
                              style={{ color: 'var(--text-3)' }}
                            >
                              {formatSecs(sliderMin)}
                            </span>
                            <span
                              className="font-display"
                              style={{ fontSize: '2rem', color: 'var(--text-1)', lineHeight: 1 }}
                            >
                              {formatSecs(currentSecs)}
                            </span>
                            <span
                              className="font-mono text-xs"
                              style={{ color: 'var(--text-3)' }}
                            >
                              {formatSecs(sliderMax)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={sliderMin}
                            max={sliderMax}
                            step={sliderStep}
                            value={currentSecs}
                            onChange={e =>
                              setScriptPrefs({ ...scriptPrefs, targetSeconds: Number(e.target.value) })
                            }
                            className="duration-slider"
                          />
                          <div className="flex items-center gap-2">
                            <div
                              className="h-2 w-2 rounded-full flex-shrink-0"
                              style={{ background: advice.dot }}
                            />
                            <p
                              className="text-xs font-semibold"
                              style={{ color: advice.color }}
                            >
                              {advice.text}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* ── Notes textarea ── */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="label">Your angle</p>
                      <span
                        className="rounded-full px-2 py-0.5 font-mono"
                        style={{
                          fontSize: '9px',
                          background: 'rgba(255,51,51,0.08)',
                          color: 'var(--text-3)',
                        }}
                      >
                        Optional — but better script
                      </span>
                    </div>
                    <textarea
                      value={scriptPrefs.notes}
                      onChange={event =>
                        setScriptPrefs({ ...scriptPrefs, notes: event.target.value })
                      }
                      placeholder={`Tell me your spin on "${activeIdea?.title || 'this idea'}"\n\nE.g. the specific angle you want, any facts you already know, the hook line you're thinking of, or what makes your take different.`}
                      className="h-32 w-full resize-none rounded-xl px-4 py-3 text-sm font-medium outline-none transition-all duration-200 placeholder:text-[var(--text-4)]"
                      style={{
                        background: 'var(--surface-2)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-1)',
                      }}
                      onFocus={e => (e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)')}
                      onBlur={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                    />
                  </div>

                  {/* ── Generate button ── */}
                  <motion.button
                    onClick={handleGenerateScript}
                    disabled={isGeneratingScript}
                    whileHover={{ scale: isGeneratingScript ? 1 : 1.01 }}
                    whileTap={{ scale: isGeneratingScript ? 1 : 0.98 }}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl py-4 font-sans font-extrabold text-base text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      background: 'var(--accent)',
                      boxShadow: '0 0 20px rgba(255,51,51,0.3)',
                    }}
                    onMouseEnter={e => {
                      if (!isGeneratingScript) {
                        e.currentTarget.style.background = 'var(--accent-hover)';
                        e.currentTarget.style.boxShadow = '0 0 32px rgba(255,51,51,0.5)';
                      }
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'var(--accent)';
                      e.currentTarget.style.boxShadow = '0 0 20px rgba(255,51,51,0.3)';
                    }}
                  >
                    {isGeneratingScript ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <PenLine className="h-4 w-4" />
                    )}
                    {isGeneratingScript ? 'Writing script...' : 'Generate script'}
                  </motion.button>
                </div>
              ) : (
                /* ── Generated script view ── */
                <div className="space-y-5">
                  {/* Action bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="label">Generated draft</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Copy */}
                      <button
                        onClick={copyToClipboard}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200"
                        style={{
                          background: 'var(--surface-2)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-2)',
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'var(--accent)';
                          e.currentTarget.style.borderColor = 'var(--accent)';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'var(--surface-2)';
                          e.currentTarget.style.borderColor = 'var(--border)';
                          e.currentTarget.style.color = 'var(--text-2)';
                        }}
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>

                      {/* Edit Section */}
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

                      {/* Download dropdown */}
                      <div ref={downloadRef} className="relative">
                        <button
                          onClick={() => setShowDownload(d => !d)}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-mono font-bold transition-all duration-200"
                          style={{
                            background: 'var(--surface-2)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-2)',
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.borderColor = 'var(--border-strong)';
                            e.currentTarget.style.color = 'var(--text-1)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-2)';
                          }}
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                          <ChevronDown
                            className={cn(
                              'h-3 w-3 transition-transform duration-200',
                              showDownload && 'rotate-180',
                            )}
                          />
                        </button>
                        <AnimatePresence>
                          {showDownload && (
                            <motion.div
                              initial={{ opacity: 0, y: -6, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.97 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-0 top-full z-20 mt-1.5 min-w-[150px] overflow-hidden rounded-xl shadow-2xl"
                              style={{
                                background: 'var(--surface-2)',
                                border: '1px solid var(--border-strong)',
                              }}
                            >
                              <button
                                onClick={downloadTxt}
                                className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-bold transition-all duration-150"
                                style={{ color: 'var(--text-2)' }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.background = 'var(--surface-3)';
                                  e.currentTarget.style.color = 'var(--text-1)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color = 'var(--text-2)';
                                }}
                              >
                                <FileText className="h-4 w-4" style={{ color: 'var(--accent-2)' }} />
                                Download .txt
                              </button>
                              <button
                                onClick={downloadPdf}
                                className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-bold transition-all duration-150"
                                style={{ color: 'var(--text-2)' }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.background = 'var(--surface-3)';
                                  e.currentTarget.style.color = 'var(--text-1)';
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.background = 'transparent';
                                  e.currentTarget.style.color = 'var(--text-2)';
                                }}
                              >
                                <FileImage className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                                Download PDF
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {/* Script content */}
                  <div
                    className="script-body rounded-xl p-5"
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-2)',
                    }}
                  >
                    {renderScript(generatedScript)}
                  </div>

                  <button
                    onClick={() => setGeneratedScript(null)}
                    className="text-sm font-semibold transition-colors"
                    style={{ color: 'var(--text-3)' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
                  >
                    ← Adjust settings and regenerate
                  </button>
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
