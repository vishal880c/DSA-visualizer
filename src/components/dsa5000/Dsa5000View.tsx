import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  FileText,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  Map as MapIcon,
  MessagesSquare,
  Search,
  Sparkles,
  TerminalSquare,
  X,
} from 'lucide-react';
import type {
  Dsa5000DiscussionPost,
  Dsa5000Progress,
  Dsa5000Summary,
  Dsa5000Tier,
} from '../../types/dsa5000';
import {
  ALL_DSA5000_SUMMARIES,
  DSA5000_BATCHES,
  DSA5000_CATEGORIES,
  DSA5000_COMPANIES,
  DSA5000_TIER_COUNTS,
  getDsa5000Detail,
} from '../../data/dsa5000';
import { Dsa5000DiscussPanel } from './Dsa5000DiscussPanel';

type CodeLang = 'java' | 'cpp' | 'python' | 'js';
type DetailTab = 'problem' | 'code' | 'analysis' | 'discuss' | 'notes';
type StatusFilter = 'All' | 'Solved' | 'Unsolved' | 'Bookmarked';

interface Dsa5000ViewProps {
  progress: Dsa5000Progress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<Dsa5000Progress>>;
  onOpenInTerminal: (payload: {
    id: string;
    title: string;
    subtitle: string;
    language: CodeLang;
    code: string;
  }) => void;
}

const PAGE_SIZE = 40;

const TIER_STYLES: Record<Dsa5000Tier, string> = {
  Easy: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Hard: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
  Advanced: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30',
};

const LANG_TABS: Array<{ id: CodeLang; label: string }> = [
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
  { id: 'js', label: 'JavaScript' },
];

export const Dsa5000View: React.FC<Dsa5000ViewProps> = ({
  progress,
  onUpdateProgress,
  onOpenInTerminal,
}) => {
  const [tierFilter, setTierFilter] = useState<'All' | Dsa5000Tier>('All');
  const [batchId, setBatchId] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [companyFilter, setCompanyFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState<string>(ALL_DSA5000_SUMMARIES[0].id);
  const [activeTab, setActiveTab] = useState<DetailTab>('problem');
  const [codeLang, setCodeLang] = useState<CodeLang>('java');
  const [showStarterInCodeTab, setShowStarterInCodeTab] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const detailPanelRef = useRef<HTMLElement>(null);

  const solvedSet = useMemo(() => new Set(progress.solvedIds), [progress.solvedIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const activeBatch = useMemo(
    () => DSA5000_BATCHES.find((b) => b.id === batchId) ?? DSA5000_BATCHES[0],
    [batchId],
  );

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_DSA5000_SUMMARIES.filter((item) => {
      if (tierFilter !== 'All' && item.tier !== tierFilter) return false;
      if (item.number < activeBatch.start || item.number > activeBatch.end) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (companyFilter !== 'All' && !item.companies.includes(companyFilter)) return false;
      if (statusFilter === 'Solved' && !solvedSet.has(item.id)) return false;
      if (statusFilter === 'Unsolved' && solvedSet.has(item.id)) return false;
      if (statusFilter === 'Bookmarked' && !bookmarkedSet.has(item.id)) return false;

      if (q) {
        const cleanNum = q.startsWith('#') || q.startsWith('q') ? q.slice(1) : q;
        const matchesNum = String(item.number) === cleanNum || `#${item.number}`.includes(q);
        const matchesText =
          item.title.toLowerCase().includes(q) ||
          item.pattern.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.companies.some((c) => c.toLowerCase().includes(q));
        if (!matchesNum && !matchesText) return false;
      }
      return true;
    });
  }, [
    tierFilter,
    activeBatch,
    categoryFilter,
    companyFilter,
    statusFilter,
    searchQuery,
    solvedSet,
    bookmarkedSet,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [tierFilter, batchId, categoryFilter, companyFilter, statusFilter, searchQuery]);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const selectedSummary: Dsa5000Summary = useMemo(() => {
    const exact = ALL_DSA5000_SUMMARIES.find((item) => item.id === selectedId);
    if (exact) return exact;
    return filteredQuestions[0] ?? ALL_DSA5000_SUMMARIES[0];
  }, [selectedId, filteredQuestions]);

  const detail = useMemo(() => getDsa5000Detail(selectedSummary), [selectedSummary]);

  useEffect(() => {
    setRevealedHints({});
    setNoteDraft(progress.notesById[selectedSummary.id] ?? '');
  }, [selectedSummary.id, progress.notesById]);

  const isSolved = solvedSet.has(selectedSummary.id);
  const isBookmarked = bookmarkedSet.has(selectedSummary.id);

  const handleToggleSolved = (id: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.solvedIds.includes(id);
      return {
        ...prev,
        solvedIds: exists ? prev.solvedIds.filter((x) => x !== id) : [...prev.solvedIds, id],
      };
    });
  };

  const handleToggleBookmark = (id: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((x) => x !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  };

  const handleSaveNote = (text: string) => {
    setNoteDraft(text);
    onUpdateProgress((prev) => ({
      ...prev,
      notesById: {
        ...prev.notesById,
        [selectedSummary.id]: text,
      },
    }));
  };

  const handleAddDiscussion = (post: Omit<Dsa5000DiscussionPost, 'id' | 'createdAt'>) => {
    const created: Dsa5000DiscussionPost = {
      ...post,
      id: `u-disc-${Date.now()}`,
      createdAt: 'Just now',
    };
    onUpdateProgress((prev) => {
      const existing = prev.discussionsById[selectedSummary.id] ?? [];
      return {
        ...prev,
        discussionsById: {
          ...prev.discussionsById,
          [selectedSummary.id]: [created, ...existing],
        },
      };
    });
  };

  const handleDeleteDiscussion = (postId: string) => {
    onUpdateProgress((prev) => {
      const existing = prev.discussionsById[selectedSummary.id] ?? [];
      return {
        ...prev,
        discussionsById: {
          ...prev.discussionsById,
          [selectedSummary.id]: existing.filter((p) => p.id !== postId),
        },
      };
    });
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSelectProblem = (item: Dsa5000Summary) => {
    setSelectedId(item.id);
    setMobileShowDetail(true);
    window.requestAnimationFrame(() => {
      if (scrollContainerRef.current && window.innerWidth < 1024) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (detailPanelRef.current && scrollContainerRef.current) {
        const containerTop = scrollContainerRef.current.getBoundingClientRect().top;
        const panelTop = detailPanelRef.current.getBoundingClientRect().top;
        if (panelTop < containerTop) {
          detailPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  };

  const tierCards: Array<{
    id: 'All' | Dsa5000Tier;
    eyebrow: string;
    label: string;
    count: number;
    activeRing: string;
  }> = [
    {
      id: 'All',
      eyebrow: 'ALL',
      label: 'All Questions',
      count: DSA5000_TIER_COUNTS.All,
      activeRing: 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.14)]',
    },
    {
      id: 'Easy',
      eyebrow: 'EASY',
      label: 'Easy Fundamentals',
      count: DSA5000_TIER_COUNTS.Easy,
      activeRing: 'border-emerald-500 bg-emerald-500/10',
    },
    {
      id: 'Medium',
      eyebrow: 'MEDIUM',
      label: 'Medium Essentials',
      count: DSA5000_TIER_COUNTS.Medium,
      activeRing: 'border-amber-500 bg-amber-500/10',
    },
    {
      id: 'Hard',
      eyebrow: 'HARD',
      label: 'Hard Placement',
      count: DSA5000_TIER_COUNTS.Hard,
      activeRing: 'border-rose-500 bg-rose-500/10',
    },
    {
      id: 'Advanced',
      eyebrow: 'ADVANCED',
      label: 'Advanced CP Boss',
      count: DSA5000_TIER_COUNTS.Advanced,
      activeRing: 'border-violet-500 bg-violet-500/10',
    },
  ];

  const activeSolutionCode = detail.code[codeLang];
  const activeStarterCode = detail.starterCode[codeLang];
  const solvedCount = progress.solvedIds.length;
  const solvedPct = ((solvedCount / ALL_DSA5000_SUMMARIES.length) * 100).toFixed(1);

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 pb-24 sm:pb-24 space-y-4"
    >
      {/* Top Hero Banner */}
      <section className="anim-fade-up relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-white via-slate-50 to-indigo-50/70 dark:from-[#091229] dark:via-[#081024] dark:to-[#131036] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Master 5,000 DSA Question Bank
                </h1>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/35">
                  ALL 4 TIERS
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold tabular-nums bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  {solvedCount} / 5,000 Solved ({solvedPct}%)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Curated catalog covering Easy ({DSA5000_TIER_COUNTS.Easy.toLocaleString()}), Medium (
                {DSA5000_TIER_COUNTS.Medium.toLocaleString()}), Hard (
                {DSA5000_TIER_COUNTS.Hard.toLocaleString()}), and Advanced Boss (
                {DSA5000_TIER_COUNTS.Advanced.toLocaleString()}) with complete 5-Point Analysis,
                Multi-Language Answers &amp; Solution Discussion.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRoadmapOpen((v) => !v)}
            className="w-full lg:w-auto min-h-[42px] px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white shadow-[0_6px_20px_rgba(6,182,212,0.28)] inline-flex items-center justify-center gap-2 shrink-0 transition-all"
          >
            <MapIcon className="w-4 h-4" />
            {roadmapOpen ? 'Close 5000 Roadmap View' : 'Open 5000 Roadmap View'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Expandable 5000 Roadmap View */}
        {roadmapOpen && (
          <div className="anim-scale-in mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                20-Batch Mastery Roadmap (Q1 – Q5000 · Click any batch to jump)
              </p>
              <button
                type="button"
                onClick={() => setRoadmapOpen(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                Hide
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
              {DSA5000_BATCHES.slice(1).map((b) => {
                const batchSolved = ALL_DSA5000_SUMMARIES.slice(b.start - 1, b.end).filter((q) =>
                  solvedSet.has(q.id),
                ).length;
                const active = batchId === b.id;
                const tierTag =
                  b.end <= 1300
                    ? 'Easy'
                    : b.start <= 1300
                      ? 'Easy-Med'
                      : b.end <= 3000
                        ? 'Medium'
                        : b.end <= 4200
                          ? 'Hard'
                          : 'Advanced';
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setTierFilter('All');
                      setBatchId(b.id);
                      const firstInBatch = ALL_DSA5000_SUMMARIES[b.start - 1];
                      if (firstInBatch) setSelectedId(firstInBatch.id);
                      setRoadmapOpen(false);
                    }}
                    className={`text-left rounded-xl border p-2.5 transition-colors ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/65 hover:border-cyan-500/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        Q{b.start}–{b.end}
                      </span>
                      <span className="text-[10px] font-semibold text-cyan-600 dark:text-cyan-400">
                        {tierTag}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{batchSolved}/250 solved</span>
                      <span>{Math.round((batchSolved / 250) * 100)}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 5 Tier Filter Cards Row */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {tierCards.map((card, idx) => {
          const isActive = tierFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              style={{ '--stagger': idx } as React.CSSProperties}
              onClick={() => setTierFilter(card.id)}
              className={`anim-stagger interactive-lift text-left rounded-xl border p-3.5 ${
                isActive
                  ? card.activeRing
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <p className="text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                {card.eyebrow}
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white truncate">
                {card.label}
              </p>
              <p className="mt-0.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {card.count} Problems
              </p>
            </button>
          );
        })}
      </section>

      {/* Search + Batch + Category + Status + Company Filter Bar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] p-3.5 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search Input */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by problem #, title, pattern, company..."
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl text-base sm:text-xs bg-slate-50 dark:bg-[#060a18] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Batch Select */}
          <div className="md:col-span-3 flex items-center gap-2">
            <label
              htmlFor="dsa5k-batch"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0"
            >
              Batch:
            </label>
            <select
              id="dsa5k-batch"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-50 dark:bg-[#060a18] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              {DSA5000_BATCHES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <div className="md:col-span-3 flex items-center gap-2">
            <label
              htmlFor="dsa5k-cat"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0"
            >
              Category:
            </label>
            <select
              id="dsa5k-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-50 dark:bg-[#060a18] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">All Categories ({DSA5000_CATEGORIES.length})</option>
              {DSA5000_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>
          </div>

          {/* Status Select */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by completion status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-50 dark:bg-[#060a18] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="All">Status: All</option>
              <option value="Solved">Solved ({solvedSet.size})</option>
              <option value="Unsolved">Unsolved</option>
              <option value="Bookmarked">Saved ({bookmarkedSet.size})</option>
            </select>
          </div>
        </div>

        {/* Company Tag Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Building2 className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => setCompanyFilter('All')}
            className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              companyFilter === 'All'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
            }`}
          >
            All Companies
          </button>
          {DSA5000_COMPANIES.map((company) => (
            <button
              key={company}
              type="button"
              onClick={() => setCompanyFilter(companyFilter === company ? 'All' : company)}
              className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                companyFilter === company
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40'
              }`}
            >
              {company}
            </button>
          ))}
        </div>
      </section>

      {/* Split Master-Detail Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANE: Sticky Full-Height Paginated Question Cards */}
        <section
          className={`lg:col-span-5 xl:col-span-4 lg:sticky lg:top-0 lg:flex lg:flex-col lg:h-[calc(100dvh-6.25rem)] gap-2.5 ${
            mobileShowDetail ? 'hidden lg:flex' : 'flex flex-col'
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            <span>
              Showing {pageItems.length} of {filteredQuestions.length.toLocaleString()} Problems
            </span>
            <span>
              Page {safePage} of {totalPages}
            </span>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] text-slate-700 dark:text-slate-200 hover:border-cyan-500/45 disabled:opacity-40 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>Jump</span>
              <input
                type="number"
                min={1}
                max={totalPages}
                value={safePage}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isFinite(val) && val >= 1) {
                    setPage(Math.min(totalPages, Math.floor(val)));
                  }
                }}
                aria-label="Jump to page number"
                className="w-16 min-h-[36px] px-2 py-1 rounded-lg text-center text-base sm:text-xs font-mono bg-white dark:bg-[#080e22] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] text-slate-700 dark:text-slate-200 hover:border-cyan-500/45 disabled:opacity-40 inline-flex items-center gap-1"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Scrollable List */}
          <div className="space-y-2.5 lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 pb-2">
            {pageItems.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  No problems match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTierFilter('All');
                    setBatchId('all');
                    setCategoryFilter('All');
                    setCompanyFilter('All');
                    setStatusFilter('All');
                    setSearchQuery('');
                  }}
                  className="min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 text-white"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              pageItems.map((item, idx) => {
                const isSelected = item.id === selectedSummary.id;
                const itemSolved = solvedSet.has(item.id);
                const visibleCompanies = item.companies.slice(0, 3);
                const extraCompanies = item.companies.length - visibleCompanies.length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    style={{ '--stagger': Math.min(idx, 10) } as React.CSSProperties}
                    onClick={() => handleSelectProblem(item)}
                    className={`anim-stagger interactive-lift w-full text-left rounded-2xl border p-3.5 space-y-2 ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/8 shadow-[0_0_20px_rgba(6,182,212,0.14)]'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
                          #{item.number}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                          {item.title}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold border shrink-0 ${
                          TIER_STYLES[item.tier]
                        }`}
                      >
                        {item.tier}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-medium truncate">
                        {item.category}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 truncate text-right">
                        {item.pattern}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex flex-wrap items-center gap-1">
                        {visibleCompanies.map((c) => (
                          <span
                            key={c}
                            className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                          >
                            {c}
                          </span>
                        ))}
                        {extraCompanies > 0 && (
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            +{extraCompanies}
                          </span>
                        )}
                      </div>
                      {itemSolved && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT PANE: Problem Detail + Answer + Discuss Solution */}
        <section
          ref={detailPanelRef}
          className={`lg:col-span-7 xl:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#080e22] p-4 sm:p-6 space-y-5 min-w-0 ${
            mobileShowDetail ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Mobile Back to Question List */}
          <div className="lg:hidden pb-2 border-b border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMobileShowDetail(false)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to 5,000 Question List
            </button>
          </div>

          {/* Detail Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 tabular-nums">
                Question #{selectedSummary.number}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  TIER_STYLES[selectedSummary.tier]
                }`}
              >
                {selectedSummary.tier} Tier
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                {selectedSummary.category}
              </span>
            </div>

            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {selectedSummary.title}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400 mr-1">Pattern:</span>
              <span className="px-2.5 py-0.5 rounded-md font-medium bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
                {selectedSummary.pattern}
              </span>
              {selectedSummary.companies.map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                >
                  {c}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onOpenInTerminal({
                    id: selectedSummary.id,
                    title: selectedSummary.title,
                    subtitle: `DSA 5000 #${selectedSummary.number} · ${selectedSummary.tier} · ${selectedSummary.category}`,
                    language: codeLang,
                    code: activeSolutionCode,
                  })
                }
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border border-cyan-500/35 hover:bg-cyan-500/20 inline-flex items-center gap-1.5 transition-colors"
              >
                <TerminalSquare className="w-4 h-4" />
                Run Solution in Terminal
              </button>

              <button
                type="button"
                onClick={() => handleToggleSolved(selectedSummary.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                  isSolved
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-emerald-500/40'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSolved ? 'Solved' : 'Mark Solved'}
              </button>

              <button
                type="button"
                onClick={() => handleToggleBookmark(selectedSummary.id)}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                className={`min-h-[40px] px-3 py-2 rounded-xl border inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                  isBookmarked
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-500/40'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Detail Sub-Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'problem', label: 'Problem & Hints', icon: HelpCircle },
                { id: 'code', label: 'Answer & Code', icon: Code2 },
                { id: 'analysis', label: '5-Point Analysis', icon: Layers },
                { id: 'discuss', label: 'Discuss Solution', icon: MessagesSquare },
                { id: 'notes', label: 'Personal Notes', icon: FileText },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-600 dark:text-slate-400 border border-transparent hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Animated Tab Content Stage */}
          <div key={`${selectedSummary.id}-${activeTab}`} className="anim-fade-up space-y-4">
          {/* TAB 1: PROBLEM & HINTS (includes Problem, Test Cases, Constraints, Core Intuition, Hints & Complete Solution Code) */}
          {activeTab === 'problem' && (
            <div className="space-y-4">
              {/* Quick Action Bar */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060b1b] p-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenInTerminal({
                      id: selectedSummary.id,
                      title: selectedSummary.title,
                      subtitle: `DSA 5000 #${selectedSummary.number} · ${selectedSummary.tier} · ${selectedSummary.category}`,
                      language: codeLang,
                      code: activeStarterCode,
                    })
                  }
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white inline-flex items-center gap-2 transition-all"
                >
                  <TerminalSquare className="w-4 h-4" />
                  Open Code Editor &amp; Run Test Cases
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('discuss')}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-cyan-500/50 inline-flex items-center gap-2 transition-colors"
                >
                  <MessagesSquare className="w-4 h-4 text-cyan-500" />
                  Discuss Solution &amp; Dry Run
                </button>
              </div>

              {/* Problem Description */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#060b1b] p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Problem Description
                </p>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  {detail.description}
                </p>
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    ### Requirements:
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
                    {detail.requirements.map((req) => (
                      <li key={req}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sample Test Cases */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Sample Test Cases
                </p>
                {detail.sampleCases.map((tc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-3.5 space-y-1 text-xs font-mono"
                  >
                    <p>
                      <span className="text-cyan-600 dark:text-cyan-400 font-bold">Input:</span>{' '}
                      <span className="text-slate-800 dark:text-slate-100">{tc.input}</span>
                    </p>
                    <p>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">Output:</span>{' '}
                      <span className="text-slate-800 dark:text-slate-100">{tc.output}</span>
                    </p>
                    <p className="font-sans text-slate-600 dark:text-slate-300 pt-0.5">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        Explanation:
                      </span>{' '}
                      {tc.explanation}
                    </p>
                  </div>
                ))}
              </div>

              {/* Constraints & Bounds */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Constraints &amp; Bounds
                </p>
                <ul className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {detail.constraints.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>

              {/* Core Intuition & Trick */}
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Core Intuition &amp; Trick
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('formula', detail.formulaInvariant)}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 inline-flex items-center gap-1"
                  >
                    {copiedKey === 'formula' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'formula' ? 'Copied' : 'Copy Formula'}
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                  {detail.intuition}
                </p>
                <div className="rounded-lg border border-amber-500/25 bg-white/80 dark:bg-[#060a18] px-3 py-2 text-xs font-mono text-cyan-700 dark:text-cyan-300 overflow-x-auto">
                  {detail.formulaInvariant}
                </div>
              </div>

              {/* Progressive Socratic Hints */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" />
                  Progressive Socratic Hints (Unblur Step by Step)
                </p>
                {detail.hints.map((hint, idx) => {
                  const revealed = Boolean(revealedHints[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060b1b] p-3.5 hover:border-indigo-500/40 transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-indigo-700 dark:text-indigo-300">
                          Hint {idx + 1}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {revealed ? 'Click to hide' : 'Click to reveal'}
                        </span>
                      </div>
                      <p
                        className={`text-xs text-slate-700 dark:text-slate-200 leading-relaxed transition-all ${
                          revealed ? 'blur-0' : 'blur-[5px] select-none opacity-75'
                        }`}
                      >
                        {hint}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Complete Multi-Language Answer & Solution Code */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#060b1b] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-bold text-cyan-700 dark:text-cyan-300">
                      Complete {LANG_TABS.find((t) => t.id === codeLang)?.label} Answer &amp; Solution Code
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {LANG_TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCodeLang(t.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          codeLang === t.id
                            ? 'bg-cyan-600 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => void handleCopy(`code-${codeLang}`, activeSolutionCode)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-100 inline-flex items-center gap-1"
                    >
                      {copiedKey === `code-${codeLang}` ? (
                        <Check className="w-3 h-3 text-emerald-500" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedKey === `code-${codeLang}` ? 'Copied' : 'Copy Code'}
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-100 overflow-x-auto bg-white dark:bg-[#050816]">
                  <code>{activeSolutionCode}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 2: ANSWER & MULTI-LANGUAGE CODE */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Final Answer Summary
                </p>
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {detail.answerSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {LANG_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCodeLang(t.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        codeLang === t.id
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowStarterInCodeTab((v) => !v)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                  >
                    {showStarterInCodeTab ? 'Show Full Solution' : 'Show Starter Template'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInTerminal({
                        id: selectedSummary.id,
                        title: selectedSummary.title,
                        subtitle: `DSA 5000 #${selectedSummary.number} · ${selectedSummary.tier} · ${selectedSummary.category}`,
                        language: codeLang,
                        code: showStarterInCodeTab ? activeStarterCode : activeSolutionCode,
                      })
                    }
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5"
                  >
                    <TerminalSquare className="w-3.5 h-3.5" />
                    Test in Live Terminal
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {showStarterInCodeTab ? 'Starter Practice Boilerplate' : 'Accepted Optimal Answer'} ·{' '}
                    {LANG_TABS.find((t) => t.id === codeLang)?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        'tab-code',
                        showStarterInCodeTab ? activeStarterCode : activeSolutionCode,
                      )
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1"
                  >
                    {copiedKey === 'tab-code' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === 'tab-code' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-100 overflow-x-auto bg-white dark:bg-[#050816]">
                  <code>{showStarterInCodeTab ? activeStarterCode : activeSolutionCode}</code>
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: 5-POINT ANALYSIS */}
          {activeTab === 'analysis' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-1.5">
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  1. Brute-Force Baseline &amp; Bottleneck
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {detail.fivePointAnalysis.bruteForce}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-1.5">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  2. Optimal Pattern &amp; Invariant
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {detail.fivePointAnalysis.optimalApproach}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-1.5">
                <p className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                  3. Formal Time &amp; Space Proof
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {detail.fivePointAnalysis.complexityProof}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-2">
                <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  4. Corner &amp; Edge Cases Checklist
                </p>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
                  {detail.fivePointAnalysis.edgeCases.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#060b1b] p-4 space-y-2">
                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  5. Interviewer Follow-Up Variations
                </p>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
                  {detail.fivePointAnalysis.followUpVariations.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: DISCUSS SOLUTION */}
          {activeTab === 'discuss' && (
            <Dsa5000DiscussPanel
              detail={detail}
              userDiscussions={progress.discussionsById[selectedSummary.id] ?? []}
              onAddDiscussion={handleAddDiscussion}
              onDeleteDiscussion={handleDeleteDiscussion}
              preferredLang={codeLang}
            />
          )}

          {/* TAB 5: PERSONAL NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Personal Revision Notes for Q#{selectedSummary.number}
                </p>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                  Auto-saved locally
                </span>
              </div>
              <textarea
                value={noteDraft}
                onChange={(e) => handleSaveNote(e.target.value)}
                rows={10}
                placeholder="Write your mistakes, time/space breakdown, dry run sketch, or interview reminder for this problem..."
                className="w-full p-3.5 rounded-xl text-base sm:text-xs font-mono bg-slate-50 dark:bg-[#060b1b] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
          )}
          </div>
        </section>
      </div>
    </div>
  );
};
