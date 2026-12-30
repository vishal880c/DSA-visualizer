import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  Database,
  Layers,
  Network,
  Search,
  Server,
  Sigma,
  Sparkles,
} from 'lucide-react';
import {
  CS_CHAPTERS,
  CS_TRACKS,
  type CsChapter,
  type CsTrackId,
  type SystemDesignProgress,
} from '../../data/systemDesign';
import type { ModuleId } from '../../types/dsa';

interface SystemDesignViewProps {
  progress: SystemDesignProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<SystemDesignProgress>>;
  onNavigateModule: (id: ModuleId) => void;
  initialChapterId?: string;
}

const TRACK_ICONS: Record<CsTrackId, React.ComponentType<{ className?: string }>> = {
  os: Cpu,
  dbms: Database,
  cn: Network,
  lld: Layers,
};

export const SystemDesignView: React.FC<SystemDesignViewProps> = ({
  progress,
  onUpdateProgress,
  onNavigateModule,
  initialChapterId,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<'all' | CsTrackId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    if (initialChapterId && CS_CHAPTERS.some((c) => c.id === initialChapterId)) {
      return initialChapterId;
    }
    return CS_CHAPTERS[0].id;
  });
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(initialChapterId));
  const [expandedQaIdx, setExpandedQaIdx] = useState<Record<string, boolean>>({});
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const detailArticleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (initialChapterId && CS_CHAPTERS.some((c) => c.id === initialChapterId)) {
      const target = CS_CHAPTERS.find((c) => c.id === initialChapterId);
      setActiveChapterId(initialChapterId);
      if (target) setSelectedTrack('all');
      setMobileDetailOpen(true);
    }
  }, [initialChapterId]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CS_CHAPTERS.filter((ch) => {
      if (selectedTrack !== 'all' && ch.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.overview.toLowerCase().includes(q) ||
        ch.number.includes(q) ||
        (ch.formula?.toLowerCase().includes(q) ?? false) ||
        (ch.sections?.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.body.toLowerCase().includes(q) ||
            (s.bullets?.some((b) => b.toLowerCase().includes(q)) ?? false),
        ) ?? false) ||
        ch.keyPoints.some((pt) => pt.toLowerCase().includes(q)) ||
        ch.qaList.some(
          (qa) => qa.question.toLowerCase().includes(q) || qa.answer.toLowerCase().includes(q),
        )
      );
    });
  }, [selectedTrack, searchQuery]);

  // Keep right reading pane synced with active track / search filter
  useEffect(() => {
    if (filteredChapters.length === 0) return;
    if (!filteredChapters.some((c) => c.id === activeChapterId)) {
      setActiveChapterId(filteredChapters[0].id);
    }
  }, [filteredChapters, activeChapterId]);

  const activeChapter: CsChapter = useMemo(() => {
    return (
      filteredChapters.find((c) => c.id === activeChapterId) ??
      CS_CHAPTERS.find((c) => c.id === activeChapterId) ??
      filteredChapters[0] ??
      CS_CHAPTERS[0]
    );
  }, [activeChapterId, filteredChapters]);

  const selectChapter = (id: string, openMobile = true) => {
    setActiveChapterId(id);
    if (openMobile) setMobileDetailOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (detailArticleRef.current) {
      detailArticleRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const completedSet = useMemo(() => new Set(progress.completedIds), [progress.completedIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const completedCount = progress.completedIds.length;
  const bookmarkedCount = progress.bookmarkedIds.length;
  const totalChapters = CS_CHAPTERS.length;
  const totalReadHours = Math.round(
    (CS_CHAPTERS.reduce((sum, c) => sum + c.readMin, 0) / 60) * 10,
  ) / 10;
  const progressPct = Math.round((completedCount / Math.max(1, totalChapters)) * 100);

  const toggleCompleted = (id: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.completedIds.includes(id);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((item) => item !== id)
          : [...prev.completedIds, id],
      };
    });
  };

  const toggleBookmark = (id: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((item) => item !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  };

  const handleCopyCode = async (chapterId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodeId(chapterId);
      window.setTimeout(() => {
        setCopiedCodeId((curr) => (curr === chapterId ? null : curr));
      }, 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const currentIdx = CS_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = currentIdx > 0 ? CS_CHAPTERS[currentIdx - 1] : null;
  const nextChapter = currentIdx < CS_CHAPTERS.length - 1 ? CS_CHAPTERS[currentIdx + 1] : null;
  const activeTrackMeta = CS_TRACKS.find((t) => t.id === activeChapter.track) ?? CS_TRACKS[0];
  const selectedTrackMeta =
    selectedTrack === 'all' ? null : CS_TRACKS.find((t) => t.id === selectedTrack) ?? null;
  const isCompleted = completedSet.has(activeChapter.id);
  const isBookmarked = bookmarkedSet.has(activeChapter.id);

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-7 pb-24 sm:pb-10 space-y-5"
    >
      {/* Header & Roadmap Stats Strip */}
      <section className="rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.1em] text-[#2563EB] dark:text-cyan-400">
              <Server className="w-3.5 h-3.5" />
              <span>Complete CS Fundamentals &amp; System Design Syllabus</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#090909] dark:text-white">
              Full Engineering Interview Notes
            </h1>
            <p className="text-sm text-[#52525B] dark:text-slate-300 max-w-2xl leading-relaxed">
              Complete {totalChapters}-chapter syllabus across Operating Systems, DBMS &amp; SQL,
              Computer Networks, Low-Level Design (LLD), and High-Level System Design (HLD) — with
              deep theory notes, formulas, diagrams, code snippets, pitfalls, and interview Q&amp;As.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateModule('revision-queue')}
              className="interactive-press min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-700 bg-[#FAFAFC] dark:bg-zinc-900 text-[#090909] dark:text-slate-100 hover:border-[#090909]/40 dark:hover:border-cyan-400/50"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#2563EB] dark:text-cyan-400" />
              Revision Queue ({bookmarkedCount} saved)
            </button>
          </div>
        </div>

        {/* Hairline 4-metric overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E5E7EB] dark:border-zinc-800/80">
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Tracks
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#090909] dark:text-white">
              {CS_TRACKS.length}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Full Chapters
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#090909] dark:text-white">
              {totalChapters}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Completed
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#2563EB] dark:text-cyan-400">
              {completedCount}/{totalChapters}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Est. Study Time
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#090909] dark:text-white">
              {totalReadHours}h
            </p>
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563EB] dark:bg-cyan-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#71717A] dark:text-slate-400">
            <span>Full Syllabus Completion</span>
            <span className="tabular-nums">{progressPct}%</span>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setSelectedTrack('all')}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                selectedTrack === 'all'
                  ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                  : 'bg-white dark:bg-[#090f24] text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800 hover:border-[#090909]/30 dark:hover:border-zinc-600'
              }`}
            >
              All ({totalChapters})
            </button>
            {CS_TRACKS.map((track) => {
              const Icon = TRACK_ICONS[track.id];
              const trackChs = CS_CHAPTERS.filter((c) => c.track === track.id);
              const trackDone = trackChs.filter((c) => completedSet.has(c.id)).length;
              const active = selectedTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrack(track.id)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/40'
                      : 'bg-white dark:bg-[#090f24] text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800 hover:border-[#090909]/30 dark:hover:border-zinc-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {track.shortLabel}
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    {trackDone > 0 ? `${trackDone}/${trackChs.length}` : trackChs.length}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="relative flex-1 md:max-w-xs min-w-0">
            <Search className="w-4 h-4 text-[#71717A] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Banker's, 3NF, CIDR, Kafka..."
              aria-label="Search System Design and CS Fundamentals chapters"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-[#090f24] border border-[#E5E7EB] dark:border-zinc-800 text-[#090909] dark:text-slate-100 placeholder:text-[#71717A] dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            />
          </label>
        </div>

        {selectedTrackMeta && (
          <p className="text-xs text-[#52525B] dark:text-slate-400 px-1">
            <span className="font-semibold text-[#090909] dark:text-slate-200">
              {selectedTrackMeta.label}:
            </span>{' '}
            {selectedTrackMeta.description}
          </p>
        )}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Chapter List (Left Column) */}
        <aside
          className={`lg:col-span-4 xl:col-span-4 rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] overflow-hidden lg:sticky lg:top-0 ${
            mobileDetailOpen ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Chapter Roadmap
            </span>
            <span className="text-xs font-mono tabular-nums text-[#52525B] dark:text-slate-300">
              {filteredChapters.length} showing
            </span>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-medium text-[#090909] dark:text-slate-200">
                No matching chapters found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTrack('all');
                }}
                className="text-xs font-semibold text-[#2563EB] dark:text-cyan-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-zinc-800/80 max-h-[70vh] overflow-y-auto">
              {filteredChapters.map((ch) => {
                const isSelected = ch.id === activeChapter.id;
                const done = completedSet.has(ch.id);
                const saved = bookmarkedSet.has(ch.id);
                const trackMeta = CS_TRACKS.find((t) => t.id === ch.track);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => selectChapter(ch.id, true)}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#EFF6FF] dark:bg-cyan-500/10'
                        : 'hover:bg-[#F7F8FA] dark:hover:bg-zinc-900/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex items-center justify-center w-8 h-7 rounded-lg text-xs font-mono font-semibold tabular-nums shrink-0 ${
                        done
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : isSelected
                            ? 'bg-[#2563EB] text-white dark:bg-cyan-500/25 dark:text-cyan-200'
                            : 'bg-[#F4F4F5] text-[#52525B] dark:bg-zinc-800 dark:text-slate-300'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : ch.number}
                    </span>

                    <div className="flex-1 min-w-0 space-y-1">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          isSelected
                            ? 'text-[#090909] dark:text-white'
                            : 'text-[#18181B] dark:text-slate-200'
                        }`}
                      >
                        {ch.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#71717A] dark:text-slate-400">
                        <span>{trackMeta?.shortLabel}</span>
                        <span>·</span>
                        <span>{ch.readMin}m read</span>
                        {saved && (
                          <>
                            <span>·</span>
                            <span className="text-[#2563EB] dark:text-cyan-400">Saved</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Chapter Content Pane (Right Column) */}
        <article
          ref={detailArticleRef}
          className={`lg:col-span-8 xl:col-span-8 rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090f24] p-5 sm:p-7 space-y-6 ${
            mobileDetailOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Mobile Back Trigger */}
          <button
            type="button"
            onClick={() => setMobileDetailOpen(false)}
            className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] dark:text-slate-300 hover:text-[#090909] dark:hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to chapter list
          </button>

          {/* Title & Action Bar */}
          <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-zinc-800">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#71717A] dark:text-slate-400">
                <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300 font-semibold">
                  CH {activeChapter.number}
                </span>
                <span>{activeTrackMeta.label}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {activeChapter.readMin} min read
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#090909] dark:text-white">
                {activeChapter.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleBookmark(activeChapter.id)}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark chapter'}
                className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                  isBookmarked
                    ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#2563EB] dark:bg-cyan-500/15 dark:border-cyan-500/40 dark:text-cyan-300'
                    : 'bg-white dark:bg-zinc-900 border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300 hover:border-[#090909]/30'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => toggleCompleted(activeChapter.id)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl text-xs font-semibold transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          </header>

          {/* Overview */}
          <section className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Overview
            </h3>
            <p className="text-sm sm:text-[15px] text-[#27272A] dark:text-slate-200 leading-relaxed">
              {activeChapter.overview}
            </p>
          </section>

          {/* Deep Structured Study Sections */}
          {activeChapter.sections && activeChapter.sections.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-cyan-400" />
                <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                  Complete Concept Notes
                </h3>
              </div>
              <div className="space-y-4">
                {activeChapter.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5E7EB] dark:border-zinc-800/90 bg-[#FAFAFC]/70 dark:bg-zinc-900/35 p-4 sm:p-5 space-y-2.5"
                  >
                    <h4 className="font-display text-base font-bold text-[#090909] dark:text-white tracking-[-0.015em]">
                      {sec.heading}
                    </h4>
                    <p className="text-sm text-[#27272A] dark:text-slate-300 leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {sec.bullets.map((b, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2.5 text-sm text-[#27272A] dark:text-slate-300 leading-relaxed"
                          >
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2563EB] dark:bg-cyan-400 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Key Formula Strip */}
          {activeChapter.formula && (
            <section className="rounded-xl border border-[#2563EB]/25 dark:border-cyan-500/30 bg-[#EFF6FF]/60 dark:bg-cyan-500/10 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.08em] text-[#2563EB] dark:text-cyan-300 font-semibold">
                <Sigma className="w-3.5 h-3.5" />
                <span>Key Formula / Rule</span>
              </div>
              <p className="font-mono text-xs sm:text-sm text-[#090909] dark:text-cyan-100 leading-relaxed break-words">
                {activeChapter.formula}
              </p>
            </section>
          )}

          {/* ASCII Architecture / Flow Diagram */}
          {activeChapter.diagram && (
            <section className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                {activeChapter.diagramTitle ?? 'Architecture Diagram'}
              </h3>
              <pre className="p-4 rounded-xl bg-[#FAFAFC] dark:bg-[#050505] border border-[#E5E7EB] dark:border-zinc-800 text-xs font-mono leading-relaxed text-[#18181B] dark:text-cyan-200 overflow-x-auto">
                {activeChapter.diagram}
              </pre>
            </section>
          )}

          {/* Code / SQL / Pattern Snippet */}
          {activeChapter.code && (
            <section className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                  {activeChapter.codeTitle ?? 'Reference Implementation'}
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopyCode(activeChapter.id, activeChapter.code ?? '')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-zinc-700 text-[#52525B] dark:text-slate-300 hover:text-[#090909] dark:hover:text-white transition-colors"
                >
                  {copiedCodeId === activeChapter.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-[#090909] text-zinc-100 border border-zinc-800 text-xs font-mono leading-relaxed overflow-x-auto">
                <code>{activeChapter.code}</code>
              </pre>
            </section>
          )}

          {/* Comparison Table */}
          {activeChapter.table && (
            <section className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                {activeChapter.table.title}
              </h3>
              <div className="rounded-xl border border-[#E5E7EB] dark:border-zinc-800 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#FAFAFC] dark:bg-zinc-900/80 border-b border-[#E5E7EB] dark:border-zinc-800">
                      {activeChapter.table.headers.map((header) => (
                        <th
                          key={header}
                          className="px-4 py-2.5 font-display text-xs font-semibold text-[#090909] dark:text-white whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB] dark:divide-zinc-800/80">
                    {activeChapter.table.rows.map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        {row.map((cell, cellIdx) => (
                          <td
                            key={cellIdx}
                            className={`px-4 py-2.5 align-top ${
                              cellIdx === 0
                                ? 'font-semibold text-[#090909] dark:text-slate-100 whitespace-nowrap'
                                : 'text-[#52525B] dark:text-slate-300'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* High-Yield Revision Points */}
          <section className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
              Quick Revision Takeaways
            </h3>
            <ul className="space-y-2.5">
              {activeChapter.keyPoints.map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm text-[#27272A] dark:text-slate-200 leading-relaxed"
                >
                  <span className="mt-0.5 w-5 h-5 rounded-md bg-[#F4F4F5] dark:bg-zinc-800 text-[11px] font-mono font-semibold text-[#52525B] dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Common Exam & Interview Pitfalls */}
          {activeChapter.pitfalls && activeChapter.pitfalls.length > 0 && (
            <section className="rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.08em] text-amber-800 dark:text-amber-300 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Common Exam &amp; Interview Traps</span>
              </div>
              <ul className="space-y-1.5 text-sm text-amber-950 dark:text-amber-100/90 leading-relaxed">
                {activeChapter.pitfalls.map((p, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs mt-0.5">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Interview Q&As Accordion */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB] dark:text-cyan-400" />
              <h3 className="text-xs font-mono uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Rapid-Fire Interview Q&amp;A ({activeChapter.qaList.length})
              </h3>
            </div>
            <div className="space-y-2">
              {activeChapter.qaList.map((qa, idx) => {
                const key = `${activeChapter.id}-${idx}`;
                const open = Boolean(expandedQaIdx[key]);
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-[#E5E7EB] dark:border-zinc-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedQaIdx((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      aria-expanded={open}
                      className="w-full min-h-[46px] px-4 py-3 flex items-center justify-between gap-3 text-left bg-[#FAFAFC]/70 dark:bg-zinc-900/40 hover:bg-[#F4F4F5] dark:hover:bg-zinc-900/80 transition-colors"
                    >
                      <span className="text-sm font-semibold text-[#090909] dark:text-slate-100">
                        {qa.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#71717A] transition-transform duration-200 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <div className="px-4 py-3.5 border-t border-[#E5E7EB] dark:border-zinc-800 text-sm text-[#27272A] dark:text-slate-300 leading-relaxed">
                        {qa.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Footer Chapter Navigation */}
          <footer className="pt-5 border-t border-[#E5E7EB] dark:border-zinc-800 flex items-center justify-between gap-3">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => selectChapter(prevChapter.id, true)}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-800 text-[#18181B] dark:text-slate-200 hover:border-[#090909]/35 dark:hover:border-cyan-400/40"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-[240px]">
                  {prevChapter.number} · {prevChapter.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => selectChapter(nextChapter.id, true)}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#E5E7EB] dark:border-zinc-800 text-[#18181B] dark:text-slate-200 hover:border-[#090909]/35 dark:hover:border-cyan-400/40"
              >
                <span className="truncate max-w-[150px] sm:max-w-[240px]">
                  {nextChapter.number} · {nextChapter.title}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </footer>
        </article>
      </div>
    </div>
  );
};
