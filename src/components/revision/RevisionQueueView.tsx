import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Plus,
  RotateCcw,
  Search,
  SquareTerminal,
  Trash2,
} from 'lucide-react';
import type { ModuleId } from '../../types/dsa';
import type { NotesProgress } from '../../types/notes';
import type { CodingProblemsProgress } from '../../types/problems';
import type { Dsa5000Progress, Dsa5000Summary, Dsa5000Tier } from '../../types/dsa5000';
import type { RevisionReminder, StudyStreakState } from '../../types/studyTools';
import { NOTE_TOPICS } from '../../data/notes';
import { ALL_CODING_PROBLEMS } from '../../data/problems';
import {
  ALL_DSA5000_SUMMARIES,
  DSA5000_COMPANIES,
  getDsa5000Detail,
} from '../../data/dsa5000';
import { CS_CHAPTERS, type SystemDesignProgress } from '../../data/systemDesign';
import {
  addDaysKey,
  appendActivityToState,
  formatReadableDate,
  getTodayKey,
} from '../../lib/studyStorage';

interface RevisionQueueViewProps {
  notesProgress: NotesProgress;
  problemsProgress: CodingProblemsProgress;
  dsa5000Progress: Dsa5000Progress;
  systemDesignProgress: SystemDesignProgress;
  streakState: StudyStreakState;
  onUpdateStreakState: React.Dispatch<React.SetStateAction<StudyStreakState>>;
  onOpenNote: (topicId: string) => void;
  onOpenSystemDesign: (chapterId: string) => void;
  onOpenInTerminal: (payload: {
    id: string;
    title: string;
    subtitle: string;
    language: 'java' | 'cpp' | 'python' | 'js';
    code: string;
  }) => void;
  onToggleDsa5000Solved: (id: string) => void;
  onToggleDsa5000Bookmark: (id: string) => void;
  onToggleProblemSolved: (id: string) => void;
  onToggleProblemBookmark: (id: string) => void;
  onToggleNoteBookmark: (id: string) => void;
  onToggleSystemDesignBookmark: (id: string) => void;
  onNavigateModule: (id: ModuleId) => void;
}

type ActiveTab = 'queue' | 'bookmarks' | 'companies';
type BookmarkSourceFilter = 'all' | 'notes' | 'dsa5000' | 'problems' | 'system-design';
type QueueFilter = 'due' | 'upcoming' | 'completed';
type CodeLang = 'java' | 'cpp' | 'python' | 'js';

const PRIORITY_COMPANIES = [
  'TCS',
  'Infosys',
  'Amazon',
  'Google',
  'Microsoft',
  'Meta',
  'Wipro',
  'Accenture',
  'Flipkart',
  'Adobe',
  'Goldman Sachs',
  'Oracle',
  'Apple',
  'Bloomberg',
];

const TIER_STYLES: Record<Dsa5000Tier, string> = {
  Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  Medium:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  Hard: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  Advanced:
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
};

const PAGE_SIZE = 25;

export const RevisionQueueView: React.FC<RevisionQueueViewProps> = ({
  notesProgress,
  problemsProgress,
  dsa5000Progress,
  systemDesignProgress,
  streakState,
  onUpdateStreakState,
  onOpenNote,
  onOpenSystemDesign,
  onOpenInTerminal,
  onToggleDsa5000Solved,
  onToggleDsa5000Bookmark,
  onToggleProblemSolved,
  onToggleProblemBookmark,
  onToggleNoteBookmark,
  onToggleSystemDesignBookmark,
  onNavigateModule,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('queue');

  // Queue state
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('due');
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('Arrays & Hashing');
  const [newInterval, setNewInterval] = useState(1);

  // Bookmarks state
  const [bookmarkSource, setBookmarkSource] = useState<BookmarkSourceFilter>('all');
  const [bookmarkSearch, setBookmarkSearch] = useState('');
  const [expandedDsaId, setExpandedDsaId] = useState<string | null>(null);
  const [previewLang, setPreviewLang] = useState<CodeLang>('java');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Company sheet state
  const [selectedCompany, setSelectedCompany] = useState<string>('Amazon');
  const [companySearch, setCompanySearch] = useState('');
  const [companyTierFilter, setCompanyTierFilter] = useState<'All' | Dsa5000Tier>('All');
  const [companyPage, setCompanyPage] = useState(1);

  const todayKey = getTodayKey();

  // Merge priority companies + remaining DSA5000 companies cleanly
  const allCompanyOptions = useMemo(() => {
    const merged = new Set<string>(PRIORITY_COMPANIES);
    DSA5000_COMPANIES.forEach((c) => merged.add(c));
    return Array.from(merged);
  }, []);

  // Revision Queue buckets
  const { dueItems, upcomingItems, completedItems } = useMemo(() => {
    const due: RevisionReminder[] = [];
    const upcoming: RevisionReminder[] = [];
    const completed: RevisionReminder[] = [];
    for (const r of streakState.reminders) {
      if (r.completed) {
        completed.push(r);
      } else if (r.dueDate <= todayKey) {
        due.push(r);
      } else {
        upcoming.push(r);
      }
    }
    due.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    completed.sort((a, b) => (b.lastRevisedAt ?? '').localeCompare(a.lastRevisedAt ?? ''));
    return { dueItems: due, upcomingItems: upcoming, completedItems: completed };
  }, [streakState.reminders, todayKey]);

  const visibleQueueItems =
    queueFilter === 'due'
      ? dueItems
      : queueFilter === 'upcoming'
        ? upcomingItems
        : completedItems;

  // Add spaced-repetition item
  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const item: RevisionReminder = {
      id: `rem-${Date.now()}`,
      title,
      topic: newTopic.trim() || 'DSA Revision',
      dueDate: addDaysKey(todayKey, newInterval === 1 ? 0 : newInterval),
      intervalDays: newInterval,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: [item, ...prev.reminders],
      lastUpdated: new Date().toISOString(),
    }));
    setNewTitle('');
    if (newInterval === 1) setQueueFilter('due');
    else setQueueFilter('upcoming');
  };

  // Schedule spaced repetition rating
  const handleRateReminder = (id: string, days: number, markMastered = false) => {
    const nextDue = addDaysKey(todayKey, days);
    onUpdateStreakState((prev) => {
      const updated = appendActivityToState(prev, 'manual', 1);
      return {
        ...updated,
        reminders: prev.reminders.map((r) =>
          r.id === id
            ? {
                ...r,
                dueDate: nextDue,
                intervalDays: days,
                completed: markMastered,
                lastRevisedAt: new Date().toISOString(),
              }
            : r,
        ),
        lastUpdated: new Date().toISOString(),
      };
    });
  };

  const handleRestoreReminder = (id: string) => {
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: false, dueDate: todayKey } : r,
      ),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleDeleteReminder = (id: string) => {
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  // Unified Bookmarks aggregation
  const bookmarkedNotes = useMemo(
    () => NOTE_TOPICS.filter((t) => notesProgress.bookmarkedIds.includes(t.id)),
    [notesProgress.bookmarkedIds],
  );
  const bookmarkedSystemDesign = useMemo(
    () => CS_CHAPTERS.filter((c) => systemDesignProgress.bookmarkedIds.includes(c.id)),
    [systemDesignProgress.bookmarkedIds],
  );
  const bookmarkedProblems = useMemo(
    () => ALL_CODING_PROBLEMS.filter((p) => problemsProgress.bookmarkedProblemIds.includes(p.id)),
    [problemsProgress.bookmarkedProblemIds],
  );
  const bookmarkedDsa5000 = useMemo(
    () => ALL_DSA5000_SUMMARIES.filter((q) => dsa5000Progress.bookmarkedIds.includes(q.id)),
    [dsa5000Progress.bookmarkedIds],
  );

  const totalBookmarks =
    bookmarkedNotes.length +
    bookmarkedSystemDesign.length +
    bookmarkedProblems.length +
    bookmarkedDsa5000.length;

  const bmQuery = bookmarkSearch.trim().toLowerCase();

  const filteredBmNotes = useMemo(
    () =>
      (bookmarkSource === 'all' || bookmarkSource === 'notes')
        ? bookmarkedNotes.filter(
            (n) =>
              !bmQuery ||
              n.title.toLowerCase().includes(bmQuery) ||
              n.category.toLowerCase().includes(bmQuery),
          )
        : [],
    [bookmarkSource, bookmarkedNotes, bmQuery],
  );

  const filteredBmCs = useMemo(
    () =>
      (bookmarkSource === 'all' || bookmarkSource === 'system-design')
        ? bookmarkedSystemDesign.filter(
            (c) =>
              !bmQuery ||
              c.title.toLowerCase().includes(bmQuery) ||
              c.track.toLowerCase().includes(bmQuery),
          )
        : [],
    [bookmarkSource, bookmarkedSystemDesign, bmQuery],
  );

  const filteredBmProblems = useMemo(
    () =>
      (bookmarkSource === 'all' || bookmarkSource === 'problems')
        ? bookmarkedProblems.filter(
            (p) =>
              !bmQuery ||
              p.title.toLowerCase().includes(bmQuery) ||
              p.pattern.toLowerCase().includes(bmQuery) ||
              p.topicTitle.toLowerCase().includes(bmQuery),
          )
        : [],
    [bookmarkSource, bookmarkedProblems, bmQuery],
  );

  const filteredBmDsa = useMemo(
    () =>
      (bookmarkSource === 'all' || bookmarkSource === 'dsa5000')
        ? bookmarkedDsa5000.filter(
            (q) =>
              !bmQuery ||
              q.title.toLowerCase().includes(bmQuery) ||
              q.category.toLowerCase().includes(bmQuery) ||
              q.pattern.toLowerCase().includes(bmQuery),
          )
        : [],
    [bookmarkSource, bookmarkedDsa5000, bmQuery],
  );

  // Company-Wise Sheet matching (matches TCS -> TCS NQT, etc.)
  const companyMatches = useMemo(() => {
    const target = selectedCompany.toLowerCase();
    const dsaList = ALL_DSA5000_SUMMARIES.filter((q) =>
      q.companies.some((c) => {
        const lower = c.toLowerCase();
        return lower === target || lower.includes(target) || target.includes(lower);
      }),
    );
    const codingList = ALL_CODING_PROBLEMS.filter((p) =>
      p.companies.some((c) => {
        const lower = c.toLowerCase();
        return lower === target || lower.includes(target) || target.includes(lower);
      }),
    );
    return { dsaList, codingList };
  }, [selectedCompany]);

  const dsaSolvedSet = useMemo(() => new Set(dsa5000Progress.solvedIds), [dsa5000Progress.solvedIds]);
  const dsaBmSet = useMemo(
    () => new Set(dsa5000Progress.bookmarkedIds),
    [dsa5000Progress.bookmarkedIds],
  );
  const probSolvedSet = useMemo(
    () => new Set(problemsProgress.solvedProblemIds),
    [problemsProgress.solvedProblemIds],
  );
  const probBmSet = useMemo(
    () => new Set(problemsProgress.bookmarkedProblemIds),
    [problemsProgress.bookmarkedProblemIds],
  );

  const companyTotalCount = companyMatches.dsaList.length + companyMatches.codingList.length;
  const companySolvedCount =
    companyMatches.dsaList.filter((q) => dsaSolvedSet.has(q.id)).length +
    companyMatches.codingList.filter((p) => probSolvedSet.has(p.id)).length;
  const companyPct = Math.round((companySolvedCount / Math.max(1, companyTotalCount)) * 100);

  const filteredCompanyDsa = useMemo(() => {
    const q = companySearch.trim().toLowerCase();
    return companyMatches.dsaList.filter((item) => {
      if (companyTierFilter !== 'All' && item.tier !== companyTierFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        String(item.number).includes(q)
      );
    });
  }, [companyMatches.dsaList, companySearch, companyTierFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanyDsa.length / PAGE_SIZE));
  const safePage = Math.min(companyPage, totalPages);
  const paginatedCompanyDsa = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCompanyDsa.slice(start, start + PAGE_SIZE);
  }, [filteredCompanyDsa, safePage]);

  const handleCopyCode = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleAddDsaToQueue = (summary: Dsa5000Summary) => {
    const exists = streakState.reminders.some(
      (r) => !r.completed && r.title.toLowerCase() === summary.title.toLowerCase(),
    );
    if (exists) {
      setActiveTab('queue');
      setQueueFilter('due');
      return;
    }
    const item: RevisionReminder = {
      id: `rem-dsa-${summary.id}-${Date.now()}`,
      title: `#${summary.number} ${summary.title}`,
      topic: `${summary.category} · ${summary.tier}`,
      dueDate: todayKey,
      intervalDays: 1,
      completed: false,
      sourceModule: 'dsa-5000',
      createdAt: new Date().toISOString(),
    };
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: [item, ...prev.reminders],
      lastUpdated: new Date().toISOString(),
    }));
    setActiveTab('queue');
    setQueueFilter('due');
  };

  const renderDsaExpandedPanel = (item: Dsa5000Summary) => {
    const detail = getDsa5000Detail(item);
    const code = detail.code[previewLang];
    const copyKey = `dsa-${item.id}-${previewLang}`;
    return (
      <div className="mt-3 pt-3 border-t border-[#E5E7EB] dark:border-zinc-800 space-y-3">
        <p className="text-xs sm:text-sm text-[#27272A] dark:text-slate-300 leading-relaxed">
          <span className="font-semibold text-[#090909] dark:text-white">Intuition: </span>
          {detail.intuition}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(['java', 'cpp', 'python', 'js'] as CodeLang[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setPreviewLang(lang)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase font-semibold transition-colors ${
                  previewLang === lang
                    ? 'bg-[#090909] text-white dark:bg-cyan-500/20 dark:text-cyan-200'
                    : 'bg-[#F4F4F5] text-[#52525B] dark:bg-zinc-800 dark:text-slate-400 hover:text-[#090909]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyCode(copyKey, code)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300 hover:text-[#090909] dark:hover:text-white"
            >
              {copiedId === copyKey ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenInTerminal({
                  id: item.id,
                  title: `#${item.number} ${item.title}`,
                  subtitle: `${item.category} · ${item.pattern}`,
                  language: previewLang,
                  code,
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 text-white"
            >
              <SquareTerminal className="w-3 h-3" /> Run in Terminal
            </button>
          </div>
        </div>

        <pre className="p-3.5 rounded-xl bg-[#090909] text-zinc-100 border border-zinc-800 text-xs font-mono leading-relaxed overflow-x-auto max-h-72">
          <code>{code}</code>
        </pre>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#71717A] dark:text-slate-400">
          <span>Time: {item.timeComplexity}</span>
          <span>·</span>
          <span>Space: {item.spaceComplexity}</span>
          <span>·</span>
          <button
            type="button"
            onClick={() => handleAddDsaToQueue(item)}
            className="text-[#2563EB] dark:text-cyan-400 font-sans font-semibold hover:underline"
          >
            + Add to Revision Queue
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-7 pb-24 sm:pb-10 space-y-5">
      {/* Header Summary Card */}
      <section className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.1em] text-[#2563EB] dark:text-cyan-400">
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>Revision, Bookmarks &amp; Company Sheets</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#090909] dark:text-white">
              Spaced-Repetition Hub
            </h1>
            <p className="text-sm text-[#52525B] dark:text-slate-300 max-w-2xl leading-relaxed">
              Review weak topics on schedule, access every bookmarked note and problem in one
              place, and drill curated company sheets for TCS, Infosys, Amazon, Google, and more.
            </p>
          </div>

          {/* 3-Tab Segmented Switch */}
          <div className="inline-flex p-1 rounded-xl border border-[#E5E7EB] dark:border-zinc-800 bg-[#F7F8FA] dark:bg-zinc-900 self-start lg:self-auto overflow-x-auto max-w-full">
            {(
              [
                { id: 'queue', label: 'Revision Queue', count: dueItems.length, icon: CalendarClock },
                { id: 'bookmarks', label: 'All Bookmarks', count: totalBookmarks, icon: Bookmark },
                { id: 'companies', label: 'Company Sheets', count: allCompanyOptions.length, icon: Building2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#090909] text-white dark:bg-cyan-500/20 dark:text-cyan-200'
                      : 'text-[#52525B] dark:text-slate-400 hover:text-[#090909] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                  <span className="font-mono text-[11px] tabular-nums opacity-75">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E5E7EB] dark:border-zinc-800/80">
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Due Today
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#2563EB] dark:text-cyan-400">
              {dueItems.length}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Upcoming
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#090909] dark:text-white">
              {upcomingItems.length}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Bookmarks
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#090909] dark:text-white">
              {totalBookmarks}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Mastered
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {completedItems.length}
            </p>
          </div>
        </div>
      </section>

      {/* ================= TAB 1: SPACED-REPETITION QUEUE ================= */}
      {activeTab === 'queue' && (
        <div className="space-y-5">
          {/* Quick Add Mistake / Weak Topic Form */}
          <form
            onSubmit={handleAddReminder}
            className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <label className="md:col-span-5 space-y-1.5 min-w-0">
              <span className="block text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Mistake / Weak Question or Concept
              </span>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. LRU Cache edge case or Dijkstra priority queue..."
                className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm bg-[#FAFAFC] dark:bg-zinc-900 border border-[#E5E7EB] dark:border-zinc-700 text-[#090909] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
            </label>

            <label className="md:col-span-3 space-y-1.5 min-w-0">
              <span className="block text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Topic
              </span>
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="DP, Graphs, OS..."
                className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm bg-[#FAFAFC] dark:bg-zinc-900 border border-[#E5E7EB] dark:border-zinc-700 text-[#090909] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
            </label>

            <label className="md:col-span-2 space-y-1.5 min-w-0">
              <span className="block text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                First Review
              </span>
              <select
                value={newInterval}
                onChange={(e) => setNewInterval(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl text-sm bg-[#FAFAFC] dark:bg-zinc-900 border border-[#E5E7EB] dark:border-zinc-700 text-[#090909] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              >
                <option value={1}>Today / 1d</option>
                <option value={3}>In 3 days</option>
                <option value={7}>In 7 days</option>
                <option value={14}>In 14 days</option>
              </select>
            </label>

            <button
              type="submit"
              className="md:col-span-2 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl text-xs font-semibold bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add to Queue
            </button>
          </form>

          {/* Queue Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(
                [
                  { id: 'due', label: 'Due Now', count: dueItems.length },
                  { id: 'upcoming', label: 'Upcoming', count: upcomingItems.length },
                  { id: 'completed', label: 'Mastered', count: completedItems.length },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQueueFilter(f.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                    queueFilter === f.id
                      ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                      : 'bg-white dark:bg-[#090f24] text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800'
                  }`}
                >
                  {f.label}{' '}
                  <span className="font-mono text-[11px] opacity-75 ml-1">{f.count}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigateModule('streak')}
              className="text-xs font-semibold text-[#2563EB] dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
            >
              Open Study Streak Heatmap
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Queue Items List */}
          <div className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] divide-y divide-[#E5E7EB] dark:divide-zinc-800/80 overflow-hidden">
            {visibleQueueItems.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="font-display text-base font-semibold text-[#090909] dark:text-white">
                  {queueFilter === 'due'
                    ? 'All caught up for today'
                    : queueFilter === 'upcoming'
                      ? 'No upcoming revisions scheduled'
                      : 'No mastered items yet'}
                </p>
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  Add a weak concept above or push any question from the Company Sheets tab.
                </p>
              </div>
            ) : (
              visibleQueueItems.map((item) => {
                const isOverdue = !item.completed && item.dueDate < todayKey;
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded-md bg-[#F4F4F5] dark:bg-zinc-800 text-[#52525B] dark:text-slate-300">
                          {item.topic}
                        </span>
                        <span
                          className={
                            isOverdue
                              ? 'text-rose-600 dark:text-rose-400 font-semibold'
                              : 'text-[#71717A] dark:text-slate-400'
                          }
                        >
                          {item.completed
                            ? `Mastered · ${item.intervalDays}d cycle`
                            : item.dueDate === todayKey
                              ? 'Due today'
                              : isOverdue
                                ? `Overdue · ${formatReadableDate(item.dueDate)}`
                                : `Due ${formatReadableDate(item.dueDate)}`}
                        </span>
                      </div>
                      <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                        {item.title}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {item.completed ? (
                        <button
                          type="button"
                          onClick={() => handleRestoreReminder(item.id)}
                          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-700 text-[#18181B] dark:text-slate-200 hover:border-[#090909]/40"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Re-queue
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRateReminder(item.id, 1, false)}
                            className="min-h-[38px] px-3 rounded-lg text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                          >
                            Again · 1d
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRateReminder(item.id, 3, false)}
                            className="min-h-[38px] px-3 rounded-lg text-xs font-semibold border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
                          >
                            Good · 3d
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRateReminder(item.id, 7, false)}
                            className="min-h-[38px] px-3 rounded-lg text-xs font-semibold border border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-300"
                          >
                            Easy · 7d
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRateReminder(item.id, 14, true)}
                            className="min-h-[38px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <Check className="w-3.5 h-3.5" /> Mastered
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteReminder(item.id)}
                        aria-label="Delete revision item"
                        className="min-h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-zinc-800 text-[#71717A] hover:text-rose-600 hover:border-rose-300 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: UNIFIED BOOKMARKS ================= */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {(
                [
                  { id: 'all', label: 'All', count: totalBookmarks },
                  { id: 'dsa5000', label: '5,000 DSA', count: bookmarkedDsa5000.length },
                  { id: 'problems', label: 'Coding Sheet', count: bookmarkedProblems.length },
                  { id: 'notes', label: 'Notes', count: bookmarkedNotes.length },
                  { id: 'system-design', label: 'System Design', count: bookmarkedSystemDesign.length },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setBookmarkSource(src.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                    bookmarkSource === src.id
                      ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                      : 'bg-white dark:bg-[#090f24] text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800'
                  }`}
                >
                  {src.label} <span className="font-mono text-[11px] opacity-75 ml-1">{src.count}</span>
                </button>
              ))}
            </div>

            <label className="relative md:max-w-xs w-full">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={bookmarkSearch}
                onChange={(e) => setBookmarkSearch(e.target.value)}
                placeholder="Filter saved items..."
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-[#090f24] border border-[#E5E7EB] dark:border-zinc-800 text-[#090909] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
            </label>
          </div>

          {filteredBmNotes.length === 0 &&
          filteredBmCs.length === 0 &&
          filteredBmProblems.length === 0 &&
          filteredBmDsa.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-10 text-center space-y-3">
              <Bookmark className="w-6 h-6 mx-auto text-[#71717A]" />
              <p className="font-display text-base font-semibold text-[#090909] dark:text-white">
                No bookmarked items here yet
              </p>
              <p className="text-xs text-[#71717A] dark:text-slate-400 max-w-md mx-auto">
                Click the bookmark icon on any Learning Note, System Design chapter, Coding
                Problem, or 5,000 DSA Bank question to collect it here for quick revision.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('companies')}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-[#090909] text-white dark:bg-cyan-600"
              >
                Browse Company Sheets
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Saved Notes */}
              {filteredBmNotes.map((note) => (
                <div
                  key={`note-${note.id}`}
                  className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#71717A] dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300 font-semibold">
                        Note
                      </span>
                      <span>{note.category}</span>
                      <span>·</span>
                      <span>{note.readingTimeMin}m read</span>
                    </div>
                    <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                      {note.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenNote(note.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold bg-[#090909] text-white dark:bg-cyan-600"
                    >
                      Open Note <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleNoteBookmark(note.id)}
                      aria-label="Remove bookmark"
                      className="min-h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-zinc-700 text-[#2563EB] dark:text-cyan-400"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Saved System Design Chapters */}
              {filteredBmCs.map((ch) => (
                <div
                  key={`cs-${ch.id}`}
                  className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#71717A] dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 font-semibold">
                        CS / SD · CH {ch.number}
                      </span>
                      <span className="uppercase">{ch.track}</span>
                    </div>
                    <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                      {ch.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenSystemDesign(ch.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold bg-[#090909] text-white dark:bg-cyan-600"
                    >
                      Open Sheet <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSystemDesignBookmark(ch.id)}
                      aria-label="Remove bookmark"
                      className="min-h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-zinc-700 text-[#2563EB] dark:text-cyan-400"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Saved Coding Problems */}
              {filteredBmProblems.map((prob) => (
                <div
                  key={`prob-${prob.id}`}
                  className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#71717A] dark:text-slate-400">
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 font-semibold">
                        Coding Sheet
                      </span>
                      <span>{prob.difficulty}</span>
                      <span>·</span>
                      <span>{prob.pattern}</span>
                    </div>
                    <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                      {prob.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInTerminal({
                          id: prob.id,
                          title: prob.title,
                          subtitle: `${prob.topicTitle} · ${prob.difficulty}`,
                          language: 'java',
                          code: prob.javaCode,
                        })
                      }
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold bg-[#2563EB] text-white"
                    >
                      <SquareTerminal className="w-3.5 h-3.5" /> Terminal
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleProblemBookmark(prob.id)}
                      aria-label="Remove bookmark"
                      className="min-h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-zinc-700 text-[#2563EB] dark:text-cyan-400"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Saved 5,000 DSA Bank Items */}
              {filteredBmDsa.map((item) => {
                const isOpen = expandedDsaId === item.id;
                const solved = dsaSolvedSet.has(item.id);
                return (
                  <div
                    key={`dsa-${item.id}`}
                    className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="text-[#71717A] dark:text-slate-400">#{item.number}</span>
                          <span className={`px-2 py-0.5 rounded-md border font-semibold ${TIER_STYLES[item.tier]}`}>
                            {item.tier}
                          </span>
                          <span className="text-[#71717A] dark:text-slate-400">{item.category}</span>
                        </div>
                        <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                          {item.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedDsaId(isOpen ? null : item.id)}
                          className="min-h-[38px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-700 text-[#18181B] dark:text-slate-200"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          {isOpen ? 'Hide Solution' : 'Solution'}
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleDsa5000Solved(item.id)}
                          className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                            solved
                              ? 'bg-emerald-600 text-white'
                              : 'border border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300'
                          }`}
                        >
                          {solved ? 'Solved' : 'Mark Solved'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleDsa5000Bookmark(item.id)}
                          aria-label="Remove bookmark"
                          className="min-h-[38px] w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] dark:border-zinc-700 text-[#2563EB] dark:text-cyan-400"
                        >
                          <Bookmark className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>

                    {isOpen && renderDsaExpandedPanel(item)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: COMPANY-WISE SHEETS ================= */}
      {activeTab === 'companies' && (
        <div className="space-y-5">
          {/* Company Selector Grid */}
          <section className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="font-display text-base font-bold text-[#090909] dark:text-white">
                  {selectedCompany} Preparation Sheet
                </h2>
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  Pulls matching questions from the 5,000 DSA Bank &amp; Coding Problems Sheet.
                </p>
              </div>
              <span className="font-mono text-sm font-bold tabular-nums text-[#2563EB] dark:text-cyan-400">
                {companySolvedCount} / {companyTotalCount} solved ({companyPct}%)
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2563EB] dark:bg-cyan-400 transition-all duration-300"
                style={{ width: `${companyPct}%` }}
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allCompanyOptions.map((company) => {
                const active = selectedCompany === company;
                return (
                  <button
                    key={company}
                    type="button"
                    onClick={() => {
                      setSelectedCompany(company);
                      setCompanyPage(1);
                      setExpandedDsaId(null);
                    }}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/20 dark:text-cyan-200 dark:border-cyan-500/40'
                        : 'bg-[#FAFAFC] dark:bg-zinc-900 text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800 hover:border-[#090909]/35'
                    }`}
                  >
                    {company}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {(['All', 'Easy', 'Medium', 'Hard', 'Advanced'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setCompanyTierFilter(tier);
                    setCompanyPage(1);
                  }}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border whitespace-nowrap ${
                    companyTierFilter === tier
                      ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                      : 'bg-white dark:bg-[#090f24] text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            <label className="relative md:max-w-xs w-full">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={companySearch}
                onChange={(e) => {
                  setCompanySearch(e.target.value);
                  setCompanyPage(1);
                }}
                placeholder={`Search ${selectedCompany} questions...`}
                className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-[#090f24] border border-[#E5E7EB] dark:border-zinc-800 text-[#090909] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
              />
            </label>
          </div>

          {/* Curated Coding Problems for Selected Company */}
          {companyMatches.codingList.length > 0 && companyTierFilter === 'All' && !companySearch && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Core Placement Sheet Matches ({companyMatches.codingList.length})
              </h3>
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] divide-y divide-[#E5E7EB] dark:divide-zinc-800/80 overflow-hidden">
                {companyMatches.codingList.slice(0, 12).map((prob) => {
                  const solved = probSolvedSet.has(prob.id);
                  const saved = probBmSet.has(prob.id);
                  return (
                    <div
                      key={prob.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-300 font-semibold">
                            {prob.difficulty}
                          </span>
                          <span className="text-[#71717A] dark:text-slate-400">{prob.pattern}</span>
                          <span className="text-[#71717A] dark:text-slate-400">·</span>
                          <span className="text-[#71717A] dark:text-slate-400">{prob.timeComplexity}</span>
                        </div>
                        <p className="font-display text-sm font-semibold text-[#090909] dark:text-white">
                          {prob.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInTerminal({
                              id: prob.id,
                              title: prob.title,
                              subtitle: `${selectedCompany} Sheet · ${prob.difficulty}`,
                              language: 'java',
                              code: prob.javaCode,
                            })
                          }
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-700 text-[#18181B] dark:text-slate-200 hover:border-[#2563EB]"
                        >
                          <SquareTerminal className="w-3.5 h-3.5" /> Code
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleProblemSolved(prob.id)}
                          className={`min-h-[36px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold ${
                            solved
                              ? 'bg-emerald-600 text-white'
                              : 'border border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {solved ? 'Solved' : 'Solve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleProblemBookmark(prob.id)}
                          aria-label={saved ? 'Remove bookmark' : 'Bookmark problem'}
                          className={`min-h-[36px] w-[36px] inline-flex items-center justify-center rounded-lg border ${
                            saved
                              ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300'
                              : 'border-[#E5E7EB] dark:border-zinc-700 text-[#71717A]'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 5,000 DSA Bank Company Matches */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-[#71717A] dark:text-slate-400">
              <span className="uppercase tracking-[0.08em]">
                5,000 DSA Bank · {selectedCompany} ({filteredCompanyDsa.length})
              </span>
              <span className="tabular-nums">
                Page {safePage} / {totalPages}
              </span>
            </div>

            {paginatedCompanyDsa.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-8 text-center text-sm text-[#71717A]">
                No DSA bank problems match the current filters for {selectedCompany}.
              </div>
            ) : (
              <div className="space-y-2.5">
                {paginatedCompanyDsa.map((item) => {
                  const solved = dsaSolvedSet.has(item.id);
                  const saved = dsaBmSet.has(item.id);
                  const isOpen = expandedDsaId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                            <span className="px-2 py-0.5 rounded bg-[#F4F4F5] dark:bg-zinc-800 text-[#52525B] dark:text-slate-300 tabular-nums font-semibold">
                              #{item.number}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md border font-semibold ${TIER_STYLES[item.tier]}`}>
                              {item.tier}
                            </span>
                            <span className="text-[#71717A] dark:text-slate-400">{item.category}</span>
                            <span className="text-[#71717A] dark:text-slate-400">·</span>
                            <span className="text-[#71717A] dark:text-slate-400">{item.pattern}</span>
                          </div>
                          <p className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
                            {item.title}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedDsaId(isOpen ? null : item.id)}
                            className="min-h-[36px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-700 text-[#18181B] dark:text-slate-200 hover:border-[#2563EB]"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                            {isOpen ? 'Hide' : 'Solution'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleDsa5000Solved(item.id)}
                            className={`min-h-[36px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold ${
                              solved
                                ? 'bg-emerald-600 text-white'
                                : 'border border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {solved ? 'Solved' : 'Solve'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleDsa5000Bookmark(item.id)}
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
                            className={`min-h-[36px] w-[36px] inline-flex items-center justify-center rounded-lg border ${
                              saved
                                ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300'
                                : 'border-[#E5E7EB] dark:border-zinc-700 text-[#71717A]'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {isOpen && renderDsaExpandedPanel(item)}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCompanyPage((p) => Math.max(1, p - 1))}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] text-[#090909] dark:text-white disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCompanyPage((p) => Math.min(totalPages, p + 1))}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] text-[#090909] dark:text-white disabled:opacity-40"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
