import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Folder,
  FolderOpen,
  RotateCcw,
  Search,
  SquareTerminal,
} from 'lucide-react';
import type {
  LogicPhaseId,
  LogicQuestion,
  LogicQuestionsProgress,
} from '../../types/logicQuestions';
import { ALL_LOGIC_QUESTIONS, LOGIC_PHASES } from '../../data/logicQuestions';

interface LogicQuestionsViewProps {
  progress: LogicQuestionsProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<LogicQuestionsProgress>>;
  onSolveInTerminal: (question: LogicQuestion) => void;
}

const PAGE_SIZE = 20;

export const LogicQuestionsView: React.FC<LogicQuestionsViewProps> = ({
  progress,
  onUpdateProgress,
  onSolveInTerminal,
}) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<'all' | LogicPhaseId>('all');
  const [selectedLevelId, setSelectedLevelId] = useState<'all' | string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'solved' | 'bookmarked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const solvedSet = useMemo(() => new Set(progress.solvedIds), [progress.solvedIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const toggleSolved = (questionId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.solvedIds.includes(questionId);
      return {
        ...prev,
        solvedIds: exists
          ? prev.solvedIds.filter((id) => id !== questionId)
          : [...prev.solvedIds, questionId],
      };
    });
  };

  const toggleBookmark = (questionId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [...prev.bookmarkedIds, questionId],
      };
    });
  };

  const activePhase = useMemo(
    () =>
      selectedPhaseId === 'all'
        ? null
        : LOGIC_PHASES.find((p) => p.id === selectedPhaseId) ?? null,
    [selectedPhaseId],
  );

  const phaseStats = useMemo(() => {
    const map: Record<string, { total: number; solved: number }> = {};
    for (const phase of LOGIC_PHASES) {
      let total = 0;
      let solved = 0;
      for (const lvl of phase.levels) {
        total += lvl.questions.length;
        for (const item of lvl.questions) {
          if (solvedSet.has(item.id)) solved += 1;
        }
      }
      map[phase.id] = { total, solved };
    }
    return map;
  }, [solvedSet]);

  const levelOptions = useMemo(() => {
    if (!activePhase) return [];
    return activePhase.levels;
  }, [activePhase]);

  const activeLevelNote = useMemo(() => {
    if (!activePhase) return null;
    if (selectedLevelId !== 'all') {
      const lvl = activePhase.levels.find((l) => l.id === selectedLevelId);
      return lvl?.noteOnly ? { title: lvl.title, note: lvl.noteOnly } : null;
    }
    const noteLevel = activePhase.levels.find((l) => Boolean(l.noteOnly));
    return noteLevel?.noteOnly ? { title: noteLevel.title, note: noteLevel.noteOnly } : null;
  }, [activePhase, selectedLevelId]);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_LOGIC_QUESTIONS.filter((item) => {
      if (selectedPhaseId !== 'all' && item.phaseId !== selectedPhaseId) return false;
      if (selectedLevelId !== 'all') {
        const prefix = selectedLevelId.replace(/^p/, 'lq-p') + '-';
        if (!item.id.startsWith(prefix)) return false;
      }
      if (statusFilter === 'solved' && !solvedSet.has(item.id)) return false;
      if (statusFilter === 'pending' && solvedSet.has(item.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedSet.has(item.id)) return false;
      if (q) {
        const hay =
          `${item.prompt} ${item.phaseTitle} ${item.levelTitle} phase ${item.phaseNumber} level ${item.levelNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookmarkedSet, searchQuery, selectedLevelId, selectedPhaseId, solvedSet, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const solvedPct = ALL_LOGIC_QUESTIONS.length
    ? Math.round((solvedSet.size / ALL_LOGIC_QUESTIONS.length) * 100)
    : 0;

  const hasActiveFilters =
    selectedPhaseId !== 'all' ||
    selectedLevelId !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedPhaseId('all');
    setSelectedLevelId('all');
    setStatusFilter('all');
    setSearchQuery('');
    setPage(1);
  };

  return (
    <div className="h-full overflow-y-auto p-3.5 pb-20 sm:p-5 sm:pb-6 lg:p-6 space-y-4 sm:space-y-5">
      {/* Overview Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/95 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <FolderOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>Questions Folder</span>
              <span aria-hidden="true">·</span>
              <span>6 Phases</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{ALL_LOGIC_QUESTIONS.length} Questions</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
              Master Your Logic Building
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Structured logic-building question bank before DSA—covering conditionals, loops, recursion, arrays, strings, and mixed applied challenges. Open any question directly in the Code Terminal to practice.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-2.5 sm:px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
              <div className="mt-0.5 font-display text-base sm:text-lg font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {solvedSet.size}/{ALL_LOGIC_QUESTIONS.length}
              </div>
              <div className="text-[11px] text-slate-500 tabular-nums">{solvedPct}% done</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-2.5 sm:px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Saved</div>
              <div className="mt-0.5 font-display text-base sm:text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {bookmarkedSet.size}
              </div>
              <div className="text-[11px] text-slate-500">Bookmarked</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-2.5 sm:px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Folders</div>
              <div className="mt-0.5 font-display text-base sm:text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                {LOGIC_PHASES.length} Phases
              </div>
              <div className="text-[11px] text-slate-500">Before DSA</div>
            </div>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-cyan-500 transition-all duration-300"
            style={{ width: `${solvedPct}%` }}
          />
        </div>
      </section>

      {/* Phase Folders Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Phase Folders
          </h2>
          {selectedPhaseId !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setSelectedPhaseId('all');
                setSelectedLevelId('all');
                setPage(1);
              }}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              View All Phases
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {LOGIC_PHASES.map((phase) => {
            const isSelected = selectedPhaseId === phase.id;
            const st = phaseStats[phase.id] ?? { total: 0, solved: 0 };
            const pct = st.total > 0 ? Math.round((st.solved / st.total) * 100) : 0;
            const Icon = isSelected ? FolderOpen : Folder;

            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setSelectedPhaseId('all');
                    setSelectedLevelId('all');
                  } else {
                    setSelectedPhaseId(phase.id);
                    setSelectedLevelId('all');
                  }
                  setPage(1);
                }}
                className={`text-left rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? 'border-cyan-500/60 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 hover:border-cyan-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      Phase {phase.phaseNumber} · {phase.shortTitle}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums text-cyan-600 dark:text-cyan-400 shrink-0">
                    {st.solved}/{st.total}
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {phase.goal}
                </p>

                <div className="mt-2.5 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Phase Info & Sub-level Note */}
      {activePhase && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              {activePhase.title}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {activePhase.targetSummary}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Topics covered: {activePhase.topicsCovered}
          </p>
          {activeLevelNote && (
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {activeLevelNote.title}:{' '}
              </span>
              {activeLevelNote.note}
            </div>
          )}
        </section>
      )}

      {/* Search & Level / Status Filter Bar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search questions (e.g., palindrome, triangle, recursion, array)..."
              aria-label="Search logic building questions"
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <select
            aria-label="Filter by Phase"
            value={selectedPhaseId}
            onChange={(e) => {
              setSelectedPhaseId(e.target.value as 'all' | LogicPhaseId);
              setSelectedLevelId('all');
              setPage(1);
            }}
            className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All 6 Phases ({ALL_LOGIC_QUESTIONS.length})</option>
            {LOGIC_PHASES.map((p) => (
              <option key={p.id} value={p.id}>
                Phase {p.phaseNumber}: {p.shortTitle} ({phaseStats[p.id]?.total ?? 0})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Level or Category"
            disabled={!activePhase}
            value={selectedLevelId}
            onChange={(e) => {
              setSelectedLevelId(e.target.value);
              setPage(1);
            }}
            className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 disabled:opacity-50"
          >
            <option value="all">
              {activePhase ? 'All Levels in Phase' : 'Select a Phase for Levels'}
            </option>
            {levelOptions.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.title} ({lvl.questions.length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
            {(['all', 'pending', 'solved', 'bookmarked'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`min-h-[40px] sm:min-h-0 px-3 py-1 rounded-lg text-xs font-medium capitalize border transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              Showing <strong className="text-slate-900 dark:text-white">{filteredQuestions.length}</strong> questions
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline font-medium"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Questions List */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {selectedLevelId === 'p2-l4'
              ? 'Level 4 focuses on Star & Number pattern printing using nested loops in the Code Terminal.'
              : 'No questions match your current filters.'}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Show All {ALL_LOGIC_QUESTIONS.length} Questions
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((item) => {
            const solved = solvedSet.has(item.id);
            const saved = bookmarkedSet.has(item.id);
            return (
              <article
                key={item.id}
                className={`rounded-xl border p-3.5 sm:p-4 transition-colors ${
                  solved
                    ? 'border-emerald-500/35 bg-emerald-500/5 dark:bg-[#081523]/90'
                    : 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 hover:border-cyan-500/35'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSolved(item.id)}
                      aria-label={solved ? 'Mark question pending' : 'Mark question solved'}
                      className="mt-0.5 p-1 -m-1 shrink-0 text-slate-400 hover:text-emerald-500 transition-colors"
                    >
                      {solved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="font-medium text-cyan-600 dark:text-cyan-400">
                          Phase {item.phaseNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.levelTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>Q{item.questionNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.difficultyLabel}</span>
                      </div>

                      <p
                        className={`text-sm font-medium leading-relaxed ${
                          solved
                            ? 'text-slate-700 dark:text-slate-200'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.prompt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pl-0">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.id)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
                      className={`min-h-[40px] min-w-[40px] p-2 rounded-lg border inline-flex items-center justify-center transition-colors ${
                        saved
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSolveInTerminal(item)}
                      className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <SquareTerminal className="w-3.5 h-3.5" />
                      Solve in Terminal
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1 pb-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Page {safePage} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
