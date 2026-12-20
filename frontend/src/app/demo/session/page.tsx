'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { plural } from '@/lib/plural';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LIVE_SESSIONS, createdSession, type Q } from '../data';

// ─── Data ─────────────────────────────────────────────────────────────────────

type Participant = {
  name: string;
  color: string;
  echoes: number;
};

// Supporter avatars take the colour the person already has on their own
// question. A hand-kept table here had drifted from the seeds, so the same
// name showed in two different colours on one card.
const AUTHOR_COLORS: Record<string, string> = Object.fromEntries(
  [...LIVE_SESSIONS.flatMap(x => x.seed), ...createdSession('').seed].map(q => [q.author, q.authorColor]),
);

const isAnonName = (name: string) => /^anon/i.test(name);

// ─── Sub-components ───────────────────────────────────────────────────────────

function Avatar({ name, color, size = 'sm' }: { name: string; color: string; size?: 'xs' | 'sm' }) {
  const cls = { xs: 'w-5 h-5 text-[9px]', sm: 'w-6 h-6 text-[10px]' };
  return (
    <div
      className={`${cls[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
      style={{ backgroundColor: color }}
    >
      {name[0].toUpperCase()}
    </div>
  );
}

// ─── Question Cards ───────────────────────────────────────────────────────────

function TopQuestionCard({
  q, view, isNew, showFlash, noCredits, spotlighted, onEcho, onStar, onAnswer, onSpotlight, onHide,
}: {
  q: Q; view: 'audience' | 'host'; isNew?: boolean; showFlash?: boolean; noCredits?: boolean; spotlighted?: boolean;
  onEcho(): void; onStar(): void; onAnswer(): void; onSpotlight(): void; onHide(): void;
}) {
  return (
    <div className={`rounded-2xl border border-brand-orange/60 bg-brand-card p-5 shadow-orange-glow ${isNew ? 'animate-fade-up' : ''}`}>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-bold text-brand-orange tracking-wide whitespace-nowrap">🔥 TOP QUESTION</span>
        {view === 'host' && (
          // Full width under the label on a phone. Beside it, the label was
          // squeezed onto two lines.
          <div className="w-full sm:w-auto sm:ml-auto flex gap-2 flex-wrap sm:justify-end">
            <button onClick={onSpotlight} title={spotlighted ? 'Clear Now Answering' : 'Mark as Now Answering'} className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${spotlighted ? 'border-amber-400/50 text-amber-300 bg-amber-500/20' : 'border-brand-border/60 text-white/70 hover:border-amber-400/40 hover:text-amber-300'}`}>
              🎙 Now Answering
            </button>
            <button onClick={onStar} className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${q.starred ? 'border-yellow-500/40 text-yellow-400 bg-yellow-500/10' : 'border-brand-border/60 text-white/70 hover:border-yellow-500/40 hover:text-yellow-400'}`}>
              ★ {q.starred ? 'Starred' : 'Star'}
            </button>
            <button onClick={onAnswer} className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${q.answered ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' : 'border-brand-border/60 text-white/70 hover:border-green-500/40 hover:text-green-400'}`}>
              {q.answered ? '✓ Answered' : 'Mark as answered'}
            </button>
            <button onClick={onHide} className="text-xs px-2.5 py-1 rounded-lg border border-brand-border/60 text-white/70 hover:border-red-500/40 hover:text-red-400 transition-all">
              Hide
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-4 sm:gap-6">
        <div className="flex-1 min-w-0">
          <p className="text-base sm:text-lg font-bold leading-snug mb-3">{q.text}</p>
          <div className="flex items-center gap-2 text-xs text-white/70 flex-wrap">
            {q.starred && <span className="text-yellow-400 font-semibold">★ Starred</span>}
            {q.answered && <span className="text-emerald-400 font-semibold">✓ Answered</span>}
            <Avatar name={q.author} color={q.authorColor} size="xs" />
            <span className="font-medium text-white/60">{q.author}</span>
            {q.mine && <span className="text-brand-orange/60 font-medium">Your question</span>}
            <span>·</span>
            <span>{q.ago}</span>
          </div>
          {q.host_reply && (
            <div className="mt-3 pl-3 border-l-2 border-brand-orange/40">
              <p className="text-xs text-brand-orange/70 font-semibold mb-1">Host reply</p>
              <p className="text-sm text-white/80">{q.host_reply}</p>
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-center gap-3 min-w-[72px]">
          <div className="relative w-full">
            {showFlash && (
              <span
                className="absolute -top-5 left-1/2 text-xs font-bold text-brand-amber pointer-events-none"
                style={{ animation: 'floatUp 0.65s ease-out forwards' }}
              >
                +1
              </span>
            )}
            <button
              onClick={onEcho}
              disabled={q.echoed || q.mine || !!noCredits}
              className={`w-full flex flex-col items-center gap-1 px-3 py-3 rounded-xl border transition-all duration-150 active:scale-95 ${
                q.echoed
                  ? 'border-brand-amber/50 bg-brand-amber/10 text-brand-amber'
                  : noCredits
                  ? 'border-brand-border/30 text-white/50 cursor-not-allowed'
                  : 'border-brand-border text-white/80 hover:border-brand-orange/60 hover:bg-brand-orange/10 hover:text-brand-orange'
              }`}
            >
              <span className="text-xl font-black leading-none">↑</span>
              <span className="text-2xl font-black leading-none">{q.echoes}</span>
              <span className="text-[10px] font-semibold tracking-wide opacity-60">Echoes</span>
            </button>
          </div>

          {q.supporters && (
            <div className="flex -space-x-1.5">
              {q.supporters.slice(0, 4).map((s, i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-full border-2 border-brand-bg flex items-center justify-center text-[8px] font-bold text-white"
                  style={{ backgroundColor: AUTHOR_COLORS[s] ?? '#7C3AED' }}
                >
                  {s[0].toUpperCase()}
                </div>
              ))}
              <div className="w-5 h-5 rounded-full border-2 border-brand-bg bg-brand-border text-white/70 text-[8px] flex items-center justify-center font-semibold">
                +38
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({
  q, view, isNew, showFlash, noCredits, spotlighted, onEcho, onStar, onAnswer, onSpotlight, onHide,
}: {
  q: Q; view: 'audience' | 'host'; isNew?: boolean; showFlash?: boolean; noCredits?: boolean; spotlighted?: boolean;
  onEcho(): void; onStar(): void; onAnswer(): void; onSpotlight(): void; onHide(): void;
}) {
  return (
    <div
      className={`flex gap-3 rounded-2xl border bg-brand-card p-4 transition-all duration-200 ${
        q.hidden     ? 'border-brand-border/30 opacity-40' :
        q.starred    ? 'border-yellow-500/40 bg-yellow-500/5' :
        q.answered   ? 'border-emerald-500/30 bg-emerald-500/5 opacity-70' :
                       'border-brand-border hover:border-brand-border/80'
      } ${isNew ? 'animate-fade-up' : ''}`}
    >
      <div className="shrink-0 flex flex-col items-center w-10 relative">
        {showFlash && (
          <span
            className="absolute -top-4 left-1/2 text-xs font-bold text-brand-amber pointer-events-none"
            style={{ animation: 'floatUp 0.65s ease-out forwards' }}
          >
            +1
          </span>
        )}
        {q.answered ? (
          <div className="flex flex-col items-center gap-0.5 text-emerald-400 pt-1">
            <span className="text-lg font-bold leading-none">✓</span>
            <span className="text-sm font-bold">{q.echoes}</span>
          </div>
        ) : (
          <button
            onClick={onEcho}
            disabled={q.echoed || q.mine || !!noCredits}
            className={`flex flex-col items-center gap-0.5 w-full py-2 rounded-xl transition-all active:scale-95 ${
              q.echoed ? 'text-brand-amber' : noCredits ? 'text-white/50 cursor-not-allowed' : 'text-white/65 hover:text-brand-orange'
            }`}
          >
            <span className="text-lg font-black leading-none">↑</span>
            <span className="text-sm font-bold">{q.echoes}</span>
          </button>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm sm:text-[15px] leading-relaxed mb-2">{q.text}</p>

        {q.host_reply && (
          <div className="mb-2 pl-3 border-l-2 border-brand-orange/40">
            <p className="text-xs text-brand-orange/70 font-semibold mb-0.5">Host reply</p>
            <p className="text-xs text-white/80">{q.host_reply}</p>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-white/65">
            <Avatar name={q.author} color={q.authorColor} size="xs" />
            <span>{q.author}</span>
            {q.mine && <span className="text-brand-orange/60 font-medium">Your question</span>}
          </div>
          <div className="flex items-center gap-2 text-xs text-white/60 shrink-0 flex-wrap">
            {q.starred  && <span className="text-yellow-400 font-semibold">★ Starred</span>}
            {q.answered && <span className="text-[11px] font-semibold text-emerald-400">✓ Answered</span>}
            <span>{q.ago}</span>
          </div>
        </div>
        {/* Host controls get their own row. They sat on the meta line inside a
            shrink-0 group, so on a phone they could not wrap and ran off the
            edge of the card. */}
            {view === 'host' && (
          <div className="flex gap-1.5 flex-wrap mt-2">
                <button
                  onClick={onSpotlight}
                  title={spotlighted ? 'Clear Now Answering' : 'Mark as Now Answering'}
                  className={`px-2 py-0.5 rounded border transition-all text-[11px] ${
                    spotlighted
                      ? 'border-amber-400/50 text-amber-300 bg-amber-500/20'
                      : 'border-brand-border text-white/65 hover:border-amber-400/40 hover:text-amber-300'
                  }`}
                >
                  🎙 Now Answering
                </button>
                <button
                  onClick={onStar}
                  className={`px-2 py-0.5 rounded border transition-all text-[11px] ${
                    q.starred
                      ? 'border-yellow-500/40 text-yellow-400'
                      : 'border-brand-border text-white/65 hover:border-yellow-500/40 hover:text-yellow-400'
                  }`}
                >
                  ★ {q.starred ? 'Starred' : 'Star'}
                </button>
                <button
                  onClick={onAnswer}
                  className={`px-2 py-0.5 rounded border transition-all text-[11px] ${
                    q.answered
                      ? 'border-emerald-500/40 text-emerald-400 hover:border-red-500/40 hover:text-red-400'
                      : 'border-brand-border text-white/65 hover:border-emerald-500/40 hover:text-emerald-400'
                  }`}
                >
                  {q.answered ? '✓ Answered' : 'Mark as answered'}
                </button>
                <button
                  onClick={onHide}
                  className="px-2 py-0.5 rounded border text-[11px] border-brand-border text-white/65 hover:border-red-500/40 hover:text-red-400 transition-all"
                >
                  {q.hidden ? 'Unhide' : 'Hide'}
                </button>
              </div>
            )}
      </div>
    </div>
  );
}

// ─── Spotlight Card ───────────────────────────────────────────────────────────

function SpotlightCard({
  q, view, showFlash, noCredits, onEcho, onStar, onAnswer, onSpotlight, onHide,
}: {
  q: Q; view: 'audience' | 'host'; showFlash?: boolean; noCredits?: boolean;
  onEcho(): void; onStar(): void; onAnswer(): void; onSpotlight(): void; onHide(): void;
}) {
  // Amber, as the product draws it. It was purple here, so the demo and the
  // real room disagreed about what "now answering" looks like.
  return (
    <div className="rounded-2xl border border-amber-400/50 bg-brand-card p-5" style={{ boxShadow: '0 0 20px rgba(245,158,11,0.15)' }}>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-bold text-amber-300 tracking-wide whitespace-nowrap">🎙 NOW ANSWERING</span>
        {view === 'host' && (
          // Full width under the label on a phone. Beside it, the label was
          // squeezed onto two lines.
          <div className="w-full sm:w-auto sm:ml-auto flex gap-2 flex-wrap sm:justify-end">
            <button onClick={onSpotlight} title="Clear Now Answering" className="text-xs px-2.5 py-1 rounded-lg border border-amber-400/50 text-amber-300 bg-amber-500/20 transition-all hover:bg-amber-500/30">
              🎙 Now Answering
            </button>
            <button onClick={onStar} className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${q.starred ? 'border-yellow-500/40 text-yellow-400 bg-yellow-500/10' : 'border-brand-border/60 text-white/70 hover:border-yellow-500/40 hover:text-yellow-400'}`}>
              ★ {q.starred ? 'Starred' : 'Star'}
            </button>
            <button onClick={onAnswer} className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${q.answered ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' : 'border-brand-border/60 text-white/70 hover:border-green-500/40 hover:text-green-400'}`}>
              {q.answered ? '✓ Answered' : 'Mark as answered'}
            </button>
            <button onClick={onHide} className="text-xs px-2.5 py-1 rounded-lg border border-brand-border/60 text-white/70 hover:border-red-500/40 hover:text-red-400 transition-all">
              Hide
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-4 sm:gap-6">
        <div className="flex-1 min-w-0">
          <p className="text-base sm:text-lg font-bold leading-snug mb-3">{q.text}</p>
          <div className="flex items-center gap-2 text-xs text-white/70 flex-wrap">
            {q.starred && <span className="text-yellow-400 font-semibold">★ Starred</span>}
            <Avatar name={q.author} color={q.authorColor} size="xs" />
            <span className="font-medium text-white/60">{q.author}</span>
            {q.mine && <span className="text-brand-orange/60 font-medium">Your question</span>}
            <span>·</span>
            <span>{q.ago}</span>
          </div>
          {q.host_reply && (
            <div className="mt-3 pl-3 border-l-2 border-amber-400/40">
              <p className="text-xs text-amber-300/70 font-semibold mb-1">Host reply</p>
              <p className="text-sm text-white/80">{q.host_reply}</p>
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-center gap-3 min-w-[72px]">
          <div className="relative w-full">
            {showFlash && (
              <span
                className="absolute -top-5 left-1/2 text-xs font-bold text-brand-amber pointer-events-none"
                style={{ animation: 'floatUp 0.65s ease-out forwards' }}
              >
                +1
              </span>
            )}
            <button
              onClick={onEcho}
              disabled={q.echoed || q.mine || !!noCredits}
              className={`w-full flex flex-col items-center gap-1 px-3 py-3 rounded-xl border transition-all duration-150 active:scale-95 ${
                q.echoed
                  ? 'border-brand-amber/50 bg-brand-amber/10 text-brand-amber'
                  : noCredits
                  ? 'border-brand-border/30 text-white/50 cursor-not-allowed'
                  : 'border-brand-border text-white/80 hover:border-amber-400/60 hover:bg-amber-500/10 hover:text-amber-300'
              }`}
            >
              <span className="text-xl font-black leading-none">↑</span>
              <span className="text-2xl font-black leading-none">{q.echoes}</span>
              <span className="text-[10px] font-semibold tracking-wide opacity-60">Echoes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page (inner, reads search params) ───────────────────────────────────

function SessionPageInner() {
  const params = useSearchParams();
  // ?s= names a room from Discover; ?title= is one the create form just made.
  // Everything the room shows about itself — code, host, attendance — comes
  // from that one record, so it agrees with the card that opened it.
  const titleParam = params.get('title');
  const session = useMemo(
    () => titleParam
      ? createdSession(titleParam)
      : LIVE_SESSIONS.find(x => x.key === params.get('s')) ?? LIVE_SESSIONS[0],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [titleParam, params.get('s')],
  );
  const isHostParam = params.get('host') === 'true';
  const requiresApproval = params.get('approval') === 'true';
  const creditsParam = Math.min(6, Math.max(1, Number(params.get('credits') ?? 6) || 6));

  const [qs, setQs]             = useState<Q[]>(() => session.seed);
  const [sort, setSort]         = useState<'top' | 'recent' | 'answered' | 'starred' | 'hidden'>('top');
  const [view, setView]         = useState<'audience' | 'host'>(isHostParam ? 'host' : 'audience');
  const [draft, setDraft]       = useState('');
  const [isAnon, setIsAnon]     = useState(false);
  const [anonCounter, setAnonCounter] = useState(0);
  const [credits, setCredits]   = useState(creditsParam);
  const [submitted, setSubmitted] = useState(false);
  const [attending, setAttending] = useState(session.attendees);
  const [showPending, setShowPending] = useState(true);
  const [newIds, setNewIds]     = useState<Set<number>>(new Set());
  const [echoFlash, setEchoFlash]       = useState<Record<number, boolean>>({});
  const [spotlightedId, setSpotlightedId] = useState<number | null>(null);
  const guestName = 'stellar_wave_88';

  useEffect(() => {
    const t = setInterval(() => {
      if (Math.random() > 0.5) setAttending(n => n + 1);
    }, 5500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setQs(prev => {
        const eligible = prev.filter(q => !q.answered && !q.hidden && !q.pending && !q.mine && q.id < 90);
        if (!eligible.length) return prev;
        const target = eligible[Math.floor(Math.random() * eligible.length)];
        return prev.map(q => q.id === target.id ? { ...q, echoes: q.echoes + 1 } : q);
      });
    }, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const newQ: Q = {
        id: 99,
        text: session.autoQ,
        echoes: 0, echoed: false, answered: false, starred: false, hidden: false,
        // With approval on, the room's next question lands in the host's queue
        // instead of the feed — the one place the setting can be seen working.
        pending: requiresApproval,
        author: 'new_arrival_52', authorColor: '#0891B2',
        ago: 'just now', ts: Date.now(),
      };
      setQs(prev => prev.some(x => x.id === 99) ? prev : [...prev, newQ]);
      setNewIds(prev => new Set([...prev, 99]));
    }, 9000);
    return () => clearTimeout(t);
  }, [session, requiresApproval]);

  // The Hidden tab exists only in host view, as in the product.
  useEffect(() => {
    if (view === 'audience' && sort === 'hidden') setSort('top');
  }, [view, sort]);

  function echo(id: number) {
    if (view === 'audience' && credits <= 0) return;
    // Bail before spending anything if the echo would not land. The map below
    // already ignored an-already-echoed question, but the credit was taken
    // regardless — so a second press cost a credit and changed nothing. Every
    // echo button is disabled once echoed, so this was unreachable through the
    // UI; it is the kind of thing that stops being unreachable the moment a new
    // control forgets the disabled prop.
    const target = qs.find(q => q.id === id);
    if (!target || target.echoed || target.mine) return;

    setQs(prev => prev.map(q => q.id === id && !q.echoed ? { ...q, echoes: q.echoes + 1, echoed: true } : q));
    if (view === 'audience') setCredits(c => c - 1);
    setEchoFlash(prev => ({ ...prev, [id]: true }));
    setTimeout(() => setEchoFlash(prev => ({ ...prev, [id]: false })), 650);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || credits === 0) return;
    const id = Date.now();
    const seededAnon = qs.filter(q => isAnonName(q.author) && !q.mine).length;
    const anonLabel = isAnon ? `Anon${seededAnon + anonCounter + 1}` : null;
    if (isAnon) setAnonCounter(c => c + 1);
    setQs(prev => [...prev, {
      id, text, echoes: 0, echoed: false, answered: false, starred: false, hidden: false,
      pending: requiresApproval, mine: true,
      author: anonLabel ?? guestName, authorColor: isAnon ? '#6B7280' : '#0891B2',
      ago: 'just now', ts: Date.now(),
    }]);
    setNewIds(prev => new Set([...prev, id]));
    setDraft('');
    setCredits(c => c - 1);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  }

  function toggleStar(id: number) {
    setQs(prev => prev.map(q => q.id === id ? { ...q, starred: !q.starred } : q));
  }

  function toggleAnswer(id: number) {
    // Marking answered also clears the spotlight (matches production)
    setQs(prev => prev.map(q => q.id === id ? { ...q, answered: !q.answered } : q));
    if (spotlightedId === id) setSpotlightedId(null);
  }

  function approve(id: number) {
    setQs(prev => prev.map(q => q.id === id ? { ...q, pending: false, ago: 'just now', ts: Date.now() } : q));
    setNewIds(prev => new Set([...prev, id]));
  }

  function reject(id: number) {
    setQs(prev => prev.filter(q => q.id !== id));
  }

  function toggleSpotlight(id: number) {
    setSpotlightedId(prev => prev === id ? null : id);
  }

  function toggleHide(id: number) {
    setQs(prev => prev.map(q => q.id === id ? { ...q, hidden: !q.hidden } : q));
    if (spotlightedId === id) setSpotlightedId(null);
  }

  // Pending questions are in no feed: the author sees theirs in a strip above
  // it, the host sees them in the approval queue. Hidden ones live only on the
  // host's Hidden tab — inline, a hidden question could still be drawn as the
  // Top Question, and the audience's Top Questions sidebar listed them.
  const pendingQs   = qs.filter(q => q.pending);
  const myPending   = pendingQs.filter(q => q.mine);
  const hiddenQs    = qs.filter(q => q.hidden && !q.pending);
  const visibleQs   = qs.filter(q => !q.hidden && !q.pending);

  const allSorted = [...visibleQs].sort((a, b) => {
    if (sort === 'recent')  return b.ts - a.ts;
    if (sort === 'starred') return (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || b.echoes - a.echoes;
    return b.echoes - a.echoes;
  });

  // visibleQs, not qs: a hidden question that happened to be spotlighted was
  // still drawn at the top of the audience view, which is the one thing hiding
  // is for.
  const spotlightedQ = spotlightedId ? visibleQs.find(q => q.id === spotlightedId) ?? null : null;

  // The spotlight card sits above the list, so it has to obey the same tab
  // filter the list does. It did not, so a question marked Now Answering was
  // pinned to the top of every tab — including Answered, where it had not been
  // answered, and Starred, where it was not starred.
  const pinned =
    !spotlightedQ                ? null :
    sort === 'answered'          ? (spotlightedQ.answered ? spotlightedQ : null) :
    sort === 'starred'           ? (spotlightedQ.starred  ? spotlightedQ : null) :
    spotlightedQ;

  // Only exclude it from the list when it is actually drawn above. Excluding on
  // spotlightedId regardless meant a spotlighted question vanished from the tabs
  // that were not showing the card — visible on none of them at once.
  const pinnedId     = pinned ? pinned.id : -1;
  const unanswered   = allSorted.filter(q => !q.answered && q.id !== pinnedId);
  const answeredList = allSorted.filter(q => q.answered && q.id !== pinnedId);
  const starredList  = allSorted.filter(q => q.starred  && q.id !== pinnedId);
  const featuredQ    = sort === 'top' && !pinned ? (unanswered[0] ?? null) : null;
  const listQs       = sort === 'hidden'
    ? [...hiddenQs].sort((a, b) => b.ts - a.ts)
    : sort === 'answered'
    ? answeredList
    : sort === 'starred'
    ? starredList
    : sort === 'top'
      ? [...unanswered.slice(pinned ? 0 : 1), ...answeredList]
      : [...unanswered, ...answeredList];

  const totalAsked  = visibleQs.length;
  const awaitingAns = visibleQs.filter(q => !q.answered).length;
  const answeredCnt = visibleQs.filter(q => q.answered).length;

  // ── Top Participants: echoes received per author ──────────────────────────
  const topParticipants = useMemo((): Participant[] => {
    const map = new Map<string, { color: string; echoes: number }>();
    visibleQs.forEach(q => {
      if (isAnonName(q.author)) return;
      const prev = map.get(q.author);
      map.set(q.author, {
        color: q.authorColor,
        echoes: (prev?.echoes ?? 0) + q.echoes,
      });
    });
    return [...map.entries()]
      .map(([name, { color, echoes }]) => ({ name, color, echoes }))
      .sort((a, b) => b.echoes - a.echoes)
      .slice(0, 5);
    // visibleQs is derived inline, so it gets a fresh identity every render.
    // Depending on it would recompute this memo constantly; qs + view are its
    // only actual inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs, view]);

  // ── Duplicate detection ───────────────────────────────────────────────────
  const similar = useMemo(() => {
    if (draft.length < 12) return [];
    const words = draft.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    if (!words.length) return [];
    return visibleQs
      .filter(q => !q.answered)
      .filter(q => words.some(w => q.text.toLowerCase().includes(w)))
      .slice(0, 2);
    // See above — visibleQs is a per-render derivation of qs + view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, qs, view]);

  return (
    <>
      <style>{`
        @keyframes floatUp {
          from { opacity: 1; transform: translateY(0) translateX(-50%); }
          to   { opacity: 0; transform: translateY(-22px) translateX(-50%); }
        }
      `}</style>

      <div className="min-h-screen lg:h-screen bg-brand-bg text-white font-sans flex flex-col">

        {/* Header */}
        <header className="border-b border-brand-border bg-brand-bg/95 backdrop-blur shrink-0 z-20 sticky top-0">
          <div className="px-4 sm:px-6 py-3 flex items-center gap-2 sm:gap-3">
            <Link
              href="/demo"
              className="text-white/65 hover:text-white/70 transition-colors text-sm font-medium flex items-center gap-1 shrink-0"
            >
              <span className="sm:hidden">←</span>
              <span className="hidden sm:inline">← Discover</span>
            </Link>
            <span className="hidden sm:block text-brand-border/40 shrink-0">/</span>
            <Link href="/" className="font-display text-lg font-bold shrink-0">
              Guest<span className="text-brand-orange">Speak</span>
            </Link>
            <span className="hidden sm:block text-[10px] font-bold text-brand-orange/60 bg-brand-orange/10 border border-brand-orange/20 px-1.5 py-0.5 rounded-full tracking-wider shrink-0">
              DEMO
            </span>

            <div className="hidden sm:flex items-center gap-2.5 mx-auto min-w-0">
              <span className="badge-live">Live</span>
              <h1 className="font-display font-bold text-base sm:text-lg truncate max-w-xs">{session.title}</h1>
            </div>

            <div className="flex items-center gap-3 ml-auto shrink-0">
              {/* lg+ only: below that the session strip carries attendance. At
                  tablet width this pushed the Audience/Host toggle off-screen. */}
              <div className="hidden lg:flex items-center gap-4 text-sm text-white/80">
                <span>
                  <span className="text-brand-amber font-bold">{attending}</span>
                  <span className="ml-1">attendees</span>
                </span>
              </div>
              <div className="flex bg-brand-card border border-brand-border rounded-lg overflow-hidden text-sm">
                <button
                  onClick={() => setView('audience')}
                  className={`px-3 sm:px-4 py-1.5 font-semibold transition-all ${
                    view === 'audience' ? 'bg-brand-orange text-brand-bg' : 'text-white/80 hover:text-white'
                  }`}
                >
                  Audience
                </button>
                <button
                  onClick={() => setView('host')}
                  className={`px-3 sm:px-4 py-1.5 font-semibold transition-all ${
                    view === 'host' ? 'bg-brand-orange text-brand-bg' : 'text-white/80 hover:text-white'
                  }`}
                >
                  🎤 Host
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Session strip — below lg only. The title, join code and attendance
            otherwise live in the left sidebar, which is hidden below lg, so a
            phone showed a room with no name and no way to tell anyone how to
            get in. The real room keeps its title and Code chip on every width. */}
        <div className="lg:hidden border-b border-brand-border bg-brand-card/40 px-4 py-2.5">
          <div className="flex items-start gap-2 mb-1.5 sm:hidden">
            <span className="badge-live shrink-0 mt-0.5">Live</span>
            <h1 className="font-display font-bold text-[15px] leading-snug line-clamp-2">{session.title}</h1>
          </div>
          <div className="flex items-center gap-3">
          <p className="flex-1 min-w-0 text-xs text-white/65 truncate">
            <span className="hidden sm:inline">Hosted by </span><span className="text-brand-amber font-semibold">{session.host}</span>
            <span> · {attending} attendees</span>
          </p>
          <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-brand-border">
            <span className="text-white/60 text-xs">Code</span>
            <span className="text-sm font-bold text-brand-amber tracking-widest font-mono">{session.code}</span>
          </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 lg:overflow-hidden">

          {/* Left Sidebar */}
          <aside className="hidden lg:flex flex-col w-52 xl:w-56 border-r border-brand-border shrink-0 overflow-y-auto">
            <div className="p-4 flex flex-col gap-5 h-full">
              <div>
                <p className="text-[10px] font-bold text-white/55 uppercase tracking-widest mb-3">📋 Session</p>
                <h2 className="font-display font-bold text-[15px] leading-snug mb-1">{session.title}</h2>
                <p className="text-xs text-white/70 mb-1">Live now on GuestSpeak</p>
                <p className="text-xs text-white/65">
                  Hosted by <span className="text-brand-amber font-semibold">{session.host}</span>
                </p>
                {requiresApproval && (
                  <p className="text-xs text-white/65 mt-1">Questions need host approval</p>
                )}
              </div>

              <div className="flex flex-col gap-2 text-xs text-white/70">
                <span className="flex items-center gap-2">📅 {session.startedLabel}</span>
                <span className="flex items-center gap-2">⏱ {session.remainingLabel}</span>
                <span className="flex items-center gap-2">📍 Streaming live</span>
              </div>

              <div className="border-t border-brand-border/40 pt-4 flex flex-col gap-3">
                {[
                  { label: 'Questions asked', value: totalAsked },
                  { label: 'Awaiting answer',  value: awaitingAns },
                  { label: 'Answered',          value: answeredCnt },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-xs text-white/65">{s.label}</span>
                    <span className="text-lg font-bold">{s.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-auto border-t border-brand-border/40 pt-4">
                <div className="rounded-xl bg-brand-purple/15 border border-brand-purple/25 p-3.5 text-center">
                  <p className="text-xs font-bold text-white/60 mb-1">Join the conversation</p>
                  <p className="text-[11px] text-white/60 mb-3">Ask your own question, or Echo the ones you love.</p>
                  <div className="bg-brand-bg rounded-lg px-3 py-2 mb-3">
                    <p className="text-[10px] text-white/55 mb-0.5">Join code</p>
                    <p className="text-base font-bold text-brand-amber tracking-[0.2em]">{session.code}</p>
                  </div>
                  <p className="text-xs text-brand-orange font-semibold">guestspeak.app</p>
                </div>
              </div>
            </div>
          </aside>

          {/* Center Feed */}
          <div className="flex-1 min-w-0 flex flex-col lg:min-h-0">

            {/* Sort tabs — always visible, never scrolls away */}
            <div className="shrink-0 flex items-center border-b border-brand-border bg-brand-bg z-10 overflow-x-auto gap-0">
              {[
                { id: 'top',      label: '🔥 Top' },
                { id: 'recent',   label: '🕐 Recent' },
                { id: 'answered', label: 'Answered' },
                { id: 'starred',  label: '★ Starred' },
                ...(view === 'host'
                  ? [{ id: 'hidden', label: `🚫 Hidden${hiddenQs.length ? ` (${hiddenQs.length})` : ''}` }]
                  : []),
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setSort(t.id as typeof sort)}
                  className={`px-3 sm:px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-all whitespace-nowrap ${
                    sort === t.id
                      ? 'border-brand-orange text-white'
                      : 'border-transparent text-white/75 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              {view === 'audience' && (
                <button
                  onClick={() => document.getElementById('ask-input')?.focus()}
                  className="ml-auto hidden sm:flex items-center gap-1.5 bg-orange-gradient text-white font-bold text-xs sm:text-sm px-3 sm:px-4 py-1.5 rounded-lg shadow-orange-glow hover:brightness-110 transition-all my-2 mx-3 shrink-0"
                >
                  ✏️ Ask a question
                </button>
              )}
            </div>

            <main className="flex-1 lg:overflow-y-auto">
            <div className="p-4 sm:p-5 flex flex-col gap-3 pb-28 lg:pb-6">
              {view === 'host' && requiresApproval && (
                <div className={`rounded-2xl border ${pendingQs.length ? 'border-amber-500/40 bg-amber-500/[0.04]' : 'border-brand-border bg-brand-card'}`}>
                  <button
                    onClick={() => setShowPending(v => !v)}
                    className="w-full flex items-center justify-between px-4 py-3"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Pending approval</span>
                      {pendingQs.length > 0 && (
                        <span className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full">{pendingQs.length}</span>
                      )}
                    </span>
                    <svg className={`w-4 h-4 text-white/60 transition-transform ${showPending ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
                  </button>
                  {showPending && (
                    <div className="px-4 pb-4 flex flex-col gap-3">
                      {pendingQs.length === 0 && (
                        <p className="text-xs text-white/55">Nothing waiting. New questions land here before the room sees them.</p>
                      )}
                      {pendingQs.map(q => (
                        <div key={q.id} className="rounded-xl border border-brand-border bg-brand-bg/60 p-3">
                          <p className="text-sm text-white/90 leading-relaxed mb-1">{q.text}</p>
                          <p className="text-xs text-white/55 mb-3">{q.author} · {q.ago}</p>
                          <div className="flex gap-2">
                            <button onClick={() => approve(q.id)} className="flex-1 text-sm py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold hover:bg-emerald-500/20 transition-colors">✓ Approve</button>
                            <button onClick={() => reject(q.id)} className="flex-1 text-sm py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 font-semibold hover:bg-red-500/20 transition-colors">✕ Reject</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {view === 'audience' && myPending.map(q => (
                <div key={q.id} className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.04] p-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Waiting for approval</span>
                    <span className="text-xs text-white/60">Only you can see this</span>
                  </div>
                  <p className="text-sm text-white leading-relaxed">{q.text}</p>
                </div>
              ))}

              {pinned && sort !== 'hidden' && (
                <SpotlightCard
                  q={pinned}
                  view={view}
                  showFlash={!!echoFlash[pinned.id]}
                  noCredits={credits === 0 && view === 'audience'}
                  onEcho={() => echo(pinned.id)}
                  onStar={() => toggleStar(pinned.id)}
                  onAnswer={() => toggleAnswer(pinned.id)}
                  onSpotlight={() => toggleSpotlight(pinned.id)}
                  onHide={() => toggleHide(pinned.id)}
                />
              )}

              {featuredQ && (
                <TopQuestionCard
                  q={featuredQ}
                  view={view}
                  isNew={newIds.has(featuredQ.id)}
                  showFlash={!!echoFlash[featuredQ.id]}
                  noCredits={credits === 0 && view === 'audience'}
                  spotlighted={spotlightedId === featuredQ.id}
                  onEcho={() => echo(featuredQ.id)}
                  onStar={() => toggleStar(featuredQ.id)}
                  onAnswer={() => toggleAnswer(featuredQ.id)}
                  onSpotlight={() => toggleSpotlight(featuredQ.id)}
                  onHide={() => toggleHide(featuredQ.id)}
                />
              )}

              {sort === 'answered' && answeredList.length === 0 && (
                <div className="text-center py-16 text-white/55 text-sm">Nothing answered yet — the host is just warming up</div>
              )}
              {sort === 'starred' && starredList.length === 0 && !pinned && (
                <div className="text-center py-16 text-white/55 text-sm">Nothing starred yet</div>
              )}
              {sort === 'hidden' && hiddenQs.length === 0 && (
                <div className="text-center py-16 text-white/55 text-sm">
                  Nothing hidden. Questions you hide are kept here, out of the audience&apos;s view.
                </div>
              )}

              {listQs.map(q => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  view={view}
                  isNew={newIds.has(q.id)}
                  showFlash={!!echoFlash[q.id]}
                  noCredits={credits === 0 && view === 'audience'}
                  spotlighted={spotlightedId === q.id}
                  onEcho={() => echo(q.id)}
                  onStar={() => toggleStar(q.id)}
                  onAnswer={() => toggleAnswer(q.id)}
                  onSpotlight={() => toggleSpotlight(q.id)}
                  onHide={() => toggleHide(q.id)}
                />
              ))}
            </div>
            </main>
          </div>

          {/* Right Sidebar */}
          <aside className="hidden xl:flex flex-col w-64 border-l border-brand-border shrink-0 overflow-y-auto min-h-0">
            {/* Top Questions */}
            <div className="p-4 border-b border-brand-border/40">
              <p className="text-[10px] font-bold text-white/55 uppercase tracking-widest mb-3">Top Questions</p>
              <div className="flex flex-col gap-3">
                {[...visibleQs]
                  .filter(q => !q.answered)
                  .sort((a, b) => b.echoes - a.echoes)
                  .slice(0, 5)
                  .map((q, i) => (
                    <div key={q.id} className="flex items-start gap-2.5">
                      <span className={`text-xs font-bold w-4 shrink-0 mt-0.5 ${i === 0 ? 'text-brand-amber' : 'text-white/55'}`}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white/80 leading-relaxed line-clamp-2">{q.text}</p>
                        <p className="text-[11px] text-brand-orange mt-0.5">{plural(q.echoes, 'echo', 'echoes')}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Top Participants */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-bold text-white/55 uppercase tracking-widest">Top Participants</p>
                <p className="text-[10px] text-white/50">Echoes received</p>
              </div>
              <div className="flex flex-col gap-3">
                {topParticipants.map((p, i) => (
                  <div key={p.name} className="flex items-center gap-2.5">
                    <span className={`text-xs font-bold w-4 text-center shrink-0 ${i === 0 ? 'text-brand-amber' : 'text-white/55'}`}>
                      {i + 1}
                    </span>
                    <Avatar name={p.name} color={p.color} size="xs" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white/70 truncate">{p.name}</p>
                      <p className="text-[11px] text-white/60">{plural(p.echoes, 'echo', 'echoes')} received</p>
                    </div>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? 'bg-brand-amber/20 text-brand-amber' : 'bg-white/5 text-white/65'}`}>
                      {p.echoes}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Ask Bar */}
        <div className="border-t border-brand-border bg-brand-bg/95 backdrop-blur shrink-0 z-20 sticky bottom-0 lg:relative">
          {/* Duplicate detection panel */}
          {view === 'audience' && similar.length > 0 && draft.length > 0 && (
            <div className="border-b border-brand-border/60 px-4 sm:px-6 py-3 bg-brand-amber/5">
              <p className="text-[11px] font-bold text-brand-amber uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                <span>💡</span> Similar questions already asked
              </p>
              <div className="flex flex-col gap-2">
                {similar.map(q => (
                  <div key={q.id} className="flex items-center gap-3">
                    <span className="text-brand-orange/60 text-xs font-bold shrink-0">↑ {q.echoes}</span>
                    <p className="flex-1 text-xs text-white/85 line-clamp-1">{q.text}</p>
                    <button
                      onClick={() => { echo(q.id); setDraft(''); }}
                      disabled={q.echoed || credits === 0}
                      className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-brand-orange/10 border border-brand-orange/30 text-brand-orange hover:bg-brand-orange/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {q.echoed ? '✓ Echoed' : '↑ Echo instead'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {view === 'audience' ? (
            <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              {/* On a phone too. This was `hidden sm:block`, so the one thing
                  that explains why the room's questions are worth anything —
                  that you only get a few — was invisible on the device the
                  audience actually uses. Same gap the real session page had.

                  Stacked above the input rather than beside it: inline, the
                  label and meter took a third of a 375px row off the textarea.
                  Dots on the phone, matching the live product's meter; the
                  desktop layout is unchanged. */}
              <div className="flex items-center gap-2 shrink-0 sm:flex-col sm:gap-0 sm:text-center">
                <span className="text-xs text-white/55 sm:mb-0.5">Credits</span>
                <div className="flex gap-1 sm:hidden" aria-hidden>
                  {Array.from({ length: creditsParam }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        i < credits ? 'bg-brand-orange' : 'bg-brand-border/60'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm sm:text-lg font-bold text-brand-orange leading-none">{credits}</span>
              </div>

              {submitted ? (
                <div className="flex-1 py-2 text-center text-sm text-green-400 font-semibold animate-fade-up">
                  {requiresApproval
                    ? '✓ Sent to the host — the room sees it once it’s approved'
                    : '✓ Question submitted — the room can Echo it now'}
                </div>
              ) : credits === 0 ? (
                <div className="flex-1 py-2 text-center text-sm text-white/55">
                  {/* Credits come back in the product — +1 every 10 minutes — so
                      "out for this session" told the audience something untrue. */}
                  No credits remaining — you&apos;ll earn another in 10 minutes
                </div>
              ) : (
                <form onSubmit={submit} className="flex-1 flex items-end gap-2">
                  <div className="relative flex-1">
                    <textarea
                      id="ask-input"
                      rows={2}
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 pr-12
                                 text-white text-sm resize-none
                                 focus:outline-none focus:border-brand-purple transition-colors"
                      placeholder="Ask a question…"
                      value={draft}
                      onChange={e => setDraft(e.target.value.slice(0, 300))}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e as any); } }}
                    />
                    {draft.length > 0 && (
                      <span className={`absolute right-3 bottom-3 text-[11px] tabular-nums pointer-events-none ${
                        draft.length >= 280 ? 'text-red-400' : 'text-white/55'
                      }`}>
                        {300 - draft.length} left
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 self-end">
                    <button
                      type="button"
                      onClick={() => setIsAnon(v => !v)}
                      className={`hidden sm:flex items-center gap-1.5 shrink-0 text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                        isAnon
                          ? 'border-brand-purple/60 text-brand-purple-light bg-brand-purple/10'
                          : 'border-brand-border text-white/65 hover:border-white/20'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2z" />
                        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3" />
                        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3" />
                      </svg>
                      {isAnon ? 'Anon on' : 'Anon off'}
                    </button>
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      className="shrink-0 btn-primary px-4 py-3 disabled:opacity-40 disabled:cursor-not-allowed min-w-[64px] text-center"
                    >
                      Ask
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="px-4 sm:px-6 py-3 flex items-center gap-3 text-sm">
              <span className="font-semibold text-brand-amber">🎤 Host view</span>
              <span className="text-white/60 hidden sm:inline">
                — Spotlight what you&apos;re answering, star, mark answered or hide{requiresApproval ? ', and approve what reaches the room' : ''}
              </span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Page (wrapped in Suspense for useSearchParams) ───────────────────────────

export default function SessionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-brand-bg" />}>
      <SessionPageInner />
    </Suspense>
  );
}
