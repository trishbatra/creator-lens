'use client';

import React, { useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Film,
  Lightbulb,
  Loader2,
  LogOut,
  Pencil,
  PenLine,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { AuthContext } from '@/components/providers/AuthProvider';
import BrandMark from '@/components/ui/BrandMark';
import MotionAtmosphere from '@/components/ui/MotionAtmosphere';
import AmbientGlyphs from '@/components/ui/AmbientGlyphs';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { SignalDots } from '@/components/ui/MicroSignals';
import { Starburst, ScribbleUnderline } from '@/components/ui/Doodles';
import { CardFly, CommentCard, SfxCard, StatCard, SubsCard } from '@/components/ui/FloatingStudio';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const PAGE_SIZE = 6;

/* Mount-only reveal — no whileInView, so nothing replays on state changes */
const reveal = {
  hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const Float = ({ children, className = '', delay = 0, rotate = 0, from = 'right' }) => (
  <div className={cn('pointer-events-none absolute', className)}>
    <CardFly from={from} delay={delay} rotate={rotate} bob={12} duration={6.5}>
      {children}
    </CardFly>
  </div>
);

const StatTile = ({ icon: Icon, label, value, accent }) => (
  <motion.div
    variants={reveal}
    whileHover={{ y: -3 }}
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
  </motion.div>
);

const ProfilePage = () => {
  const { user, token, logout, updateUser } = useContext(AuthContext);
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const startEditing = () => {
    setNameDraft(user?.name || '');
    setPasswordDraft('');
    setSaveError('');
    setIsEditing(true);
  };

  const saveProfile = async () => {
    if (isSavingProfile) return;
    setIsSavingProfile(true);
    setSaveError('');
    try {
      const body = { name: nameDraft };
      if (passwordDraft) body.password = passwordDraft;
      const res = await fetch('/api/auth/update', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || 'Could not save changes.');
        return;
      }
      updateUser({ name: data.name });
      setIsEditing(false);
    } catch {
      setSaveError('Could not save changes.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const [saved, setSaved] = useState([]);
  const [latestAudit, setLatestAudit] = useState(null);
  const [auditCount, setAuditCount] = useState(0);
  const [tab, setTab] = useState('idea');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);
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

  const switchTab = key => {
    setTab(key);
    setPage(1);
    setExpandedId(null);
  };

  const ideas = saved.filter(i => i.kind === 'idea');
  const scripts = saved.filter(i => i.kind === 'script');
  const list = tab === 'idea' ? ideas : scripts;
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = list.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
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

      <motion.main
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }}
        className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-10 sm:px-8"
      >
        {/* Floating studio cards in the side gutters */}
        <Float className="right-0 top-0 hidden xl:block" rotate={3} from="right" delay={0.25}>
          <SubsCard />
        </Float>
        <Float className="-left-44 top-44 hidden 2xl:block" rotate={-6} from="left" delay={0.45}>
          <SfxCard />
        </Float>
        <Float className="-right-48 top-[24rem] hidden 2xl:block" rotate={6} from="right" delay={0.65}>
          <StatCard />
        </Float>
        <Float className="-left-52 bottom-16 hidden 2xl:block" rotate={-3} from="left" delay={0.85}>
          <CommentCard />
        </Float>

        {/* ── Identity ── */}
        <motion.div variants={reveal} className="relative mb-10">
          <p className="label mb-4 flex items-center gap-3">
            .00 PROFILE
            <SignalDots className="text-[var(--accent)]" />
          </p>
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl font-display text-3xl text-white"
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-3))',
                boxShadow: '0 0 32px rgba(255,51,51,0.3)',
              }}
            >
              {initials}
            </motion.div>
            <div className="min-w-0 flex-1">
              {isEditing ? (
                <div className="max-w-md space-y-3">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-3)' }}>
                      Your name
                    </label>
                    <input
                      value={nameDraft}
                      onChange={e => setNameDraft(e.target.value)}
                      autoFocus
                      maxLength={60}
                      className="w-full rounded-xl px-4 py-3 font-mono text-sm font-bold outline-none transition-all duration-150 focus:border-[var(--accent)]"
                      style={{ background: 'var(--fill-1)', border: '1px solid var(--border)', color: 'var(--text-1)' }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-3)' }}>
                      New password <span style={{ color: 'var(--text-4)' }}>(leave blank to keep current)</span>
                    </label>
                    <input
                      type="password"
                      value={passwordDraft}
                      onChange={e => setPasswordDraft(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl px-4 py-3 font-mono text-sm outline-none transition-all duration-150 focus:border-[var(--accent)]"
                      style={{ background: 'var(--fill-1)', border: '1px solid var(--border)', color: 'var(--text-1)' }}
                    />
                  </div>
                  {saveError && (
                    <p className="font-mono text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                      {saveError}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={saveProfile}
                      disabled={isSavingProfile || nameDraft.trim().length < 2}
                      className="flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-bold text-white transition-all duration-150 disabled:opacity-40"
                      style={{ background: 'var(--accent)' }}
                    >
                      {isSavingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-bold transition-all duration-150"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-2)' }}
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <h1
                      className="font-display relative inline-block leading-none"
                      style={{ fontSize: 'clamp(2.4rem, 6vw, 4rem)', color: 'var(--text-1)' }}
                    >
                      {(user?.name || 'CREATOR').toUpperCase()}
                      <Starburst className="spin-slow absolute -right-9 -top-2 h-7 w-7" />
                      <ScribbleUnderline className="absolute -bottom-3 left-0 w-2/3" />
                    </h1>
                    <button
                      onClick={startEditing}
                      className="mt-2 grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-all duration-150"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-3)' }}
                      onMouseEnter={e => {
                        e.currentTarget.style.color = 'var(--accent)';
                        e.currentTarget.style.borderColor = 'rgba(255,51,51,0.4)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.color = 'var(--text-3)';
                        e.currentTarget.style.borderColor = 'var(--border)';
                      }}
                      title="Edit profile"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-3 truncate font-mono text-sm" style={{ color: 'var(--text-3)' }}>
                    {user?.email}
                  </p>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Channel snapshot ── */}
        <motion.div variants={reveal} className="mb-12">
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
            <motion.div
              variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <StatTile icon={Users} label="Subscribers" value={stats.subscribers} accent="#FF3333" />
              <StatTile icon={Eye} label="Views" value={stats.views} accent="#7B61FF" />
              <StatTile icon={Film} label="Videos" value={stats.videos} accent="#C8FF47" />
              <StatTile icon={Activity} label="Audits run" value={auditCount} accent="#FF8C42" />
            </motion.div>
          ) : (
            <div
              className="flex items-center justify-between gap-4 rounded-2xl p-5"
              style={{ background: 'var(--fill-1)', border: '1px dashed var(--border-strong)' }}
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
        </motion.div>

        {/* ── Saved items ── */}
        <motion.div variants={reveal}>
          <div className="mb-1 flex items-center gap-2">
            <Bookmark className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--text-2)' }}>
              Saved
            </p>
          </div>
          <div className="mb-2 flex gap-0" style={{ borderBottom: '1px solid var(--border)' }}>
            {[
              { key: 'idea', label: `💡 Ideas  ${ideas.length}` },
              { key: 'script', label: `📝 Scripts  ${scripts.length}` },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => switchTab(t.key)}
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
            <div className="rounded-2xl py-14 text-center" style={{ background: 'var(--fill-1)' }}>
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
            <>
              <div>
                <AnimatePresence initial={false}>
                  {paginated.map(item => {
                    const isOpen = expandedId === item._id;
                    const railColor =
                      item.kind === 'script' ? 'var(--accent-3)' : item.ideaType === 'long' ? 'var(--accent-3)' : 'var(--accent)';
                    return (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="group relative transition-colors duration-150 hover:bg-[var(--fill-1)]"
                        style={{ borderBottom: '1px solid var(--border)' }}
                      >
                        {/* Accent rail appears on hover / open */}
                        <span
                          className={cn(
                            'absolute bottom-3 left-0 top-3 w-[3px] rounded-full transition-opacity duration-150',
                            isOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-60',
                          )}
                          style={{ background: railColor }}
                        />
                        <div className="flex items-start justify-between gap-4 py-4 pl-4 pr-1">
                          <button
                            className="min-w-0 flex-1 cursor-pointer text-left"
                            onClick={() => setExpandedId(e => (e === item._id ? null : item._id))}
                          >
                            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                              <span
                                className="rounded-md px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest"
                                style={{
                                  background:
                                    item.kind === 'script' || item.ideaType === 'long'
                                      ? 'rgba(123,97,255,0.1)'
                                      : 'rgba(255,51,51,0.1)',
                                  color: item.kind === 'script' || item.ideaType === 'long' ? 'var(--accent-3)' : 'var(--accent)',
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
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-4)' }}>
                              {isOpen ? 'Click to collapse ↑' : 'Click to read ↓'}
                            </p>
                          </button>
                          <div className="flex shrink-0 items-center gap-1.5 pt-1">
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
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div
                                className={cn('px-4 pb-5 pt-1 text-sm leading-6', item.kind === 'script' && 'script-body whitespace-pre-wrap')}
                                style={{ color: 'var(--text-2)' }}
                              >
                                {item.content || 'No details saved with this one.'}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150 disabled:opacity-30"
                    style={{ border: '1px solid var(--border)', color: 'var(--text-2)' }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className="grid h-8 w-8 place-items-center rounded-lg font-mono text-xs font-bold transition-all duration-150"
                        style={
                          p === safePage
                            ? { background: 'var(--accent)', color: 'white' }
                            : { border: '1px solid var(--border)', color: 'var(--text-3)' }
                        }
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={safePage === totalPages}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all duration-150 disabled:opacity-30"
                    style={{ border: '1px solid var(--border)', color: 'var(--text-2)' }}
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </motion.main>
    </div>
  );
};

export default ProfilePage;
