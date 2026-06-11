'use client';

import React, { useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bookmark,
  ChevronDown,
  Copy,
  Eye,
  Film,
  Lightbulb,
  LogOut,
  PenLine,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';
import AmbientGlyphs from '@/components/ui/AmbientGlyphs';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Equalizer from '@/components/ui/Equalizer';
import { Starburst } from '@/components/ui/Doodles';
import { StatCard, SubsCard } from '@/components/ui/FloatingStudio';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const StatTile = ({ icon: Icon, label, value, accent }) => (
  <div
    className="flex items-center gap-3 rounded-2xl p-4"
    style={{ background: 'var(--fill-1)', border: '1px solid var(--border)' }}
  >
    <div
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
      style={{ background: `color-mix(in srgb, ${accent} 12%, transparent)`, color: accent }}
    >
      <Icon className="h-4 w-4" />
    </div>
    <div>
      <p className="font-display text-2xl leading-none" style={{ color: 'var(--text-1)' }}>
        {Number(value || 0).toLocaleString()}
      </p>
      <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-3)' }}>
        {label}
      </p>
    </div>
  </div>
);

const ProfilePage = () => {
  const { user, token, logout } = useContext(AuthContext);
  const router = useRouter();

  const [saved, setSaved] = useState([]);
  const [latestAudit, setLatestAudit] = useState(null);
  const [auditCount, setAuditCount] = useState(0);
  const [tab, setTab] = useState('idea');
  const [expandedScript, setExpandedScript] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!token) return;
    try {
      const [savedRes, historyRes] = await Promise.all([
        fetch('/api/saved', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/history', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (savedRes.ok) setSaved(await savedRes.json());
      if (historyRes.ok) {
        const history = await historyRes.json();
        setAuditCount(history.length);
        setLatestAudit(history[0] || null);
      }
    } catch {
      /* silent */
    }
  }, [token]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const deleteItem = async id => {
    setSaved(prev => prev.filter(i => i._id !== id));
    try {
      await fetch(`/api/saved?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      /* silent */
    }
  };

  const copyItem = item => {
    navigator.clipboard.writeText(item.kind === 'script' ? item.content || item.title : item.title).catch(() => {});
    setCopiedId(item._id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const ideas = saved.filter(i => i.kind === 'idea');
  const scripts = saved.filter(i => i.kind === 'script');
  const list = tab === 'idea' ? ideas : scripts;
  const stats = latestAudit?.extractedStats || {};
  const initials = (user?.name || 'C')
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: 'var(--bg)', color: 'var(--text-1)' }}>
      <MotionAtmosphere />
      <AmbientGlyphs />

      {/* ── Header ── */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl"
        style={{ background: 'var(--nav-bg)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <BrandMark compact />
          <div className="flex items-center gap-3">
            <ThemeToggle />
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
            <button
              onClick={logout}
              className="grid h-9 w-9 place-items-center rounded-lg transition-all duration-150"
              style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-3)' }}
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

      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8">
        {/* ── Identity ── */}
        <div className="relative mb-10">
          <div className="pointer-events-none absolute right-0 top-0 hidden rotate-3 xl:block">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
              <SubsCard />
            </motion.div>
          </div>
          <p className="label mb-4 flex items-center gap-3">
            .00 PROFILE
            <Equalizer bars={4} className="text-[var(--accent)]" style={{ height: 10 }} />
          </p>
          <div className="flex items-center gap-5">
            <div
              className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl font-display text-3xl text-white"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-3))',
                boxShadow: '0 0 32px rgba(255,51,51,0.3)',
              }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h1
                className="font-display relative inline-block leading-none"
                style={{ fontSize: 'clamp(2.4rem, 6vw, 4rem)', color: 'var(--text-1)' }}
              >
                {(user?.name || 'CREATOR').toUpperCase()}
                <Starburst className="spin-slow absolute -right-9 -top-2 h-7 w-7" />
              </h1>
              <p className="mt-1 truncate font-mono text-sm" style={{ color: 'var(--text-3)' }}>
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* ── Channel snapshot ── */}
        <div className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
              <Activity className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Channel snapshot
            </p>
            {latestAudit && (
              <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
                Last audit ·{' '}
                {new Date(latestAudit.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            )}
          </div>
          {latestAudit ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatTile icon={Users} label="Subscribers" value={stats.subscribers} accent="#FF3333" />
              <StatTile icon={Eye} label="Views" value={stats.views} accent="#7B61FF" />
              <StatTile icon={Film} label="Videos" value={stats.videos} accent="#C8FF47" />
              <StatTile icon={Activity} label="Audits run" value={auditCount} accent="#FF8C42" />
            </div>
          ) : (
            <div
              className="flex items-center justify-between gap-4 rounded-2xl p-5"
              style={{ background: 'var(--fill-1)', border: '1px solid var(--border)' }}
            >
              <p className="text-sm" style={{ color: 'var(--text-3)' }}>
                No audits yet — run your first channel audit to see your stats here.
              </p>
              <button
                onClick={() => router.push('/dashboard')}
                className="shrink-0 rounded-lg px-4 py-2 font-mono text-xs font-bold text-white"
                style={{ background: 'var(--accent)' }}
              >
                Run audit →
              </button>
            </div>
          )}
        </div>

        {/* ── Saved items ── */}
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
              Saved
            </p>
          </div>
          <div className="mb-6 flex gap-0" style={{ borderBottom: '1px solid var(--border)' }}>
            {[
              { key: 'idea', label: `💡 Ideas  ${ideas.length}` },
              { key: 'script', label: `📝 Scripts  ${scripts.length}` },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="px-4 pb-3 pt-2 font-mono text-xs font-semibold transition-all duration-200"
                style={{
                  color: tab === t.key ? 'var(--text-1)' : 'var(--text-3)',
                  borderBottom: tab === t.key ? '2px solid var(--accent)' : '2px solid transparent',
                  marginBottom: '-1px',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <div className="rounded-2xl py-14 text-center" style={{ background: 'var(--fill-1)', border: '1px solid var(--border)' }}>
              {tab === 'idea' ? (
                <Lightbulb className="mx-auto h-7 w-7" style={{ color: 'var(--text-4)' }} />
              ) : (
                <PenLine className="mx-auto h-7 w-7" style={{ color: 'var(--text-4)' }} />
              )}
              <p className="mt-3 font-mono text-sm font-bold" style={{ color: 'var(--text-2)' }}>
                {tab === 'idea' ? 'No saved ideas yet' : 'No saved scripts yet'}
              </p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5" style={{ color: 'var(--text-3)' }}>
                {tab === 'idea'
                  ? 'Hit the bookmark icon on any idea card to keep it here.'
                  : 'Generate a script and hit Save — it will live here forever.'}
              </p>
              <button
                onClick={() => router.push(tab === 'idea' ? '/ideas' : '/dashboard')}
                className="mt-5 rounded-lg px-4 py-2 font-mono text-xs font-bold text-white"
                style={{ background: 'var(--accent)' }}
              >
                {tab === 'idea' ? 'Find ideas →' : 'Write a script →'}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {list.map(item => (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-xl"
                    style={{ background: 'var(--fill-1)', border: '1px solid var(--border)' }}
                  >
                    <div className="flex items-start justify-between gap-4 p-4">
                      <button
                        className={cn('min-w-0 flex-1 text-left', item.kind === 'script' && 'cursor-pointer')}
                        onClick={() =>
                          item.kind === 'script' && setExpandedScript(e => (e === item._id ? null : item._id))
                        }
                      >
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded-md px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest"
                            style={{
                              background: item.ideaType === 'long' ? 'rgba(123,97,255,0.1)' : 'rgba(255,51,51,0.1)',
                              color: item.ideaType === 'long' ? 'var(--accent-3)' : 'var(--accent)',
                            }}
                          >
                            {item.kind === 'script' ? '📝 Script' : item.ideaType === 'long' ? '🎬 Long-form' : '⚡ Short'}
                          </span>
                          {item.vibe && (
                            <span
                              className="rounded-md px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider"
                              style={{ background: 'var(--fill-2)', color: 'var(--text-2)' }}
                            >
                              {item.vibe}
                            </span>
                          )}
                          <span className="font-mono text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-4)' }}>
                            {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <p className="font-mono text-sm font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                          {item.title}
                        </p>
                        {item.kind === 'idea' && item.content && (
                          <p className="mt-1 line-clamp-2 text-xs leading-5" style={{ color: 'var(--text-3)' }}>
                            {item.content}
                          </p>
                        )}
                        {item.kind === 'script' && (
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                            {expandedScript === item._id ? 'Click to collapse' : 'Click to read'}
                          </p>
                        )}
                      </button>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          onClick={() => copyItem(item)}
                          className="grid h-8 w-8 place-items-center rounded-lg transition-all duration-150"
                          style={{
                            border: '1px solid var(--border)',
                            color: copiedId === item._id ? 'var(--accent-2)' : 'var(--text-3)',
                          }}
                          title={item.kind === 'script' ? 'Copy script' : 'Copy title'}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteItem(item._id)}
                          className="grid h-8 w-8 place-items-center rounded-lg transition-all duration-150"
                          style={{ border: '1px solid var(--border)', color: 'var(--text-3)' }}
                          onMouseEnter={e => {
                            e.currentTarget.style.color = 'var(--accent)';
                            e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.color = 'var(--text-3)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                          }}
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <AnimatePresence initial={false}>
                      {item.kind === 'script' && expandedScript === item._id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div
                            className="script-body whitespace-pre-wrap px-4 pb-4 pt-1 text-sm"
                            style={{ color: 'var(--text-2)', borderTop: '1px solid var(--border)' }}
                          >
                            {item.content}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
