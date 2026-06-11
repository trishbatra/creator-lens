'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Clipboard,
  ExternalLink,
  Eye,
  Film,
  Laugh,
  Play,
  Volume2,
  Zap,
} from 'lucide-react';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const ASSET_META = {
  sfx: { icon: Volume2, color: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/20', label: 'SFX' },
  stockVideo: { icon: Film, color: 'text-orange-300', bg: 'bg-orange-400/10', border: 'border-orange-400/20', label: 'Stock' },
  greenScreen: { icon: Play, color: 'text-yellow-300', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', label: 'Green Screen' },
  gif: { icon: Laugh, color: 'text-yellow-300', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', label: 'GIF/Meme' },
};

const queryLinks = {
  sfx: query => `https://pixabay.com/sound-effects/search/${encodeURIComponent(query)}/`,
  stockVideo: query => `https://www.pexels.com/search/videos/${encodeURIComponent(query)}/`,
  greenScreen: query =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} green screen`)}`,
  gif: query => `https://giphy.com/search/${encodeURIComponent(query)}`,
};

const BeatCard = ({ item, index }) => {
  const [open, setOpen] = useState(index === 0);
  const [checkedAssets, setCheckedAssets] = useState({});

  const toggleAsset = key => setCheckedAssets(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="beat-card-v2 overflow-hidden rounded-[22px] border border-[var(--border)]"
    >
      {/* Header – always visible, click to expand */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-[var(--fill-1)]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-black text-violet-300">
          {String(index + 1).padStart(2, '0')}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[var(--fill-2)] px-2.5 py-0.5 text-xs font-black text-[var(--text-3)]">
              {item.timestampHint}
            </span>
          </div>
          <p className="mt-1 truncate text-base font-black text-[var(--text-1)]">{item.scriptBeat}</p>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDown className="h-5 w-5 text-[var(--text-3)]" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-4 px-5 pb-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'Visual', icon: Eye, content: item.visualSuggestion, accent: 'border-l-2 border-rose-300/70' },
                  { label: 'SFX', icon: Volume2, content: item.sfxSuggestion, accent: 'border-l-2 border-amber-300/70' },
                  { label: 'Meme / GIF', icon: Laugh, content: item.memeSuggestion, accent: 'border-l-2 border-amber-300/70' },
                  { label: 'Caption', icon: Clipboard, content: item.captionText, accent: 'border-l-2 border-yellow-300/70' },
                ].map(({ label, icon, content, accent }) => (
                  <div key={label} className={cn('rounded-xl bg-[var(--fill-1)] p-4 pl-4', accent)}>
                    <p className="mb-1.5 flex items-center gap-2 text-xs font-black text-[var(--text-3)]">
                      {React.createElement(icon, { className: 'h-3.5 w-3.5' })}
                      {label}
                    </p>
                    <p className="text-sm font-bold leading-6 text-[var(--text-2)]">{content}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-sm font-bold leading-6 text-[var(--text-2)]">{item.editInstruction}</p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(item.assetSearchQueries || {}).map(([type, queries]) => {
                  const meta = ASSET_META[type] || ASSET_META.sfx;
                  const IconCmp = meta.icon;
                  return (
                    <div key={type} className={cn('rounded-xl border p-3', meta.bg, meta.border)}>
                      <div className="mb-2 flex items-center gap-1.5">
                        <IconCmp className={cn('h-3.5 w-3.5', meta.color)} />
                        <p className={cn('text-xs font-black uppercase tracking-[0.12em]', meta.color)}>
                          {meta.label}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {(queries || []).slice(0, 2).map(query => {
                          const key = `${type}-${query}`;
                          return (
                            <div key={query} className="flex items-center gap-1.5">
                              <button
                                onClick={() => toggleAsset(key)}
                                className={cn(
                                  'h-4 w-4 shrink-0 rounded-full border-2 transition',
                                  checkedAssets[key]
                                    ? 'border-yellow-400 bg-yellow-400'
                                    : 'border-[var(--border-strong)]',
                                )}
                              >
                                {checkedAssets[key] && <Check className="h-2.5 w-2.5 text-white" />}
                              </button>
                              <a
                                href={queryLinks[type]?.(query) || '#'}
                                target="_blank"
                                rel="noreferrer"
                                className={cn(
                                  'flex-1 truncate text-xs font-bold transition hover:text-[var(--text-1)]',
                                  checkedAssets[key] ? 'text-[var(--text-3)] line-through' : meta.color,
                                )}
                              >
                                {query}
                              </a>
                              <ExternalLink className="h-3 w-3 shrink-0 text-[var(--text-3)]" />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
};

export default BeatCard;
