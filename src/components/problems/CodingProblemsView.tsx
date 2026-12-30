import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  ExternalLink,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { McqTopicId } from '../../types/mcq';
import type {
  CodingPlatformName,
  CodingProblem,
  CodingProblemsProgress,
  ProblemCompanyTag,
  ProblemDifficulty,
} from '../../types/problems';
import { MCQ_TOPICS } from '../../data/mcq/meta';
import {
  ALL_CODING_PROBLEMS,
  COMPANY_PRESETS,
  PROBLEM_COMPANIES,
  PROBLEM_PLATFORMS,
} from '../../data/problems';
import { ProblemDetailModal } from './ProblemDetailModal';

interface CodingProblemsViewProps {
  progress: CodingProblemsProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<CodingProblemsProgress>>;
  onOpenNote: (noteId: string) => void;
}

const PAGE_SIZE = 16;

const DIFF_BADGE: Record<ProblemDifficulty, string> = {
  Easy: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Hard: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

const PLATFORM_SHORT_BADGE: Record<CodingPlatformName, string> = {
  LeetCode: 'border-amber-500/30 bg-amber-500/8 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20',
  GeeksforGeeks: 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20',
  CodeChef: 'border-orange-500/30 bg-orange-500/8 text-orange-700 dark:text-orange-300 hover:bg-orange-500/20',
  HackerRank: 'border-green-500/30 bg-green-500/8 text-green-700 dark:text-green-300 hover:bg-green-500/20',
  Codeforces: 'border-blue-500/30 bg-blue-500/8 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20',
  InterviewBit: 'border-cyan-500/30 bg-cyan-500/8 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20',
};

export const CodingProblemsView: React.FC<CodingProblemsViewProps> = ({
  progress,
  onUpdateProgress,
  onOpenNote,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<'all' | McqTopicId>('all');
  const [selectedCompany, setSelectedCompany] = useState<'all' | ProblemCompanyTag>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | CodingPlatformName>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | ProblemDifficulty>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'unsolved' | 'bookmarked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [activeProblem, setActiveProblem] = useState<CodingProblem | null>(null);

  const solvedSet = useMemo(() => new Set(progress.solvedProblemIds), [progress.solvedProblemIds]);
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedProblemIds),
    [progress.bookmarkedProblemIds],
  );

  const toggleSolved = (problemId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.solvedProblemIds.includes(problemId);
      return {
        ...prev,
        solvedProblemIds: exists
          ? prev.solvedProblemIds.filter((id) => id !== problemId)
          : [...prev.solvedProblemIds, problemId],
      };
    });
  };

  const toggleBookmark = (problemId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedProblemIds.includes(problemId);
      return {
        ...prev,
        bookmarkedProblemIds: exists
          ? prev.bookmarkedProblemIds.filter((id) => id !== problemId)
          : [...prev.bookmarkedProblemIds, problemId],
      };
    });
  };

  const topicCounts = useMemo(() => {
    const map: Record<string, { total: number; solved: number }> = {};
    for (const p of ALL_CODING_PROBLEMS) {
      if (!map[p.topicId]) map[p.topicId] = { total: 0, solved: 0 };
      map[p.topicId].total += 1;
      if (solvedSet.has(p.id)) map[p.topicId].solved += 1;
    }
    return map;
  }, [solvedSet]);

  const companyCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of ALL_CODING_PROBLEMS) {
      for (const c of p.companies) {
        map[c] = (map[c] ?? 0) + 1;
      }
    }
    return map;
  }, []);

  const difficultyBreakdown = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0, EasyTotal: 0, MediumTotal: 0, HardTotal: 0 };
    for (const p of ALL_CODING_PROBLEMS) {
      if (p.difficulty === 'Easy') {
        counts.EasyTotal += 1;
        if (solvedSet.has(p.id)) counts.Easy += 1;
      } else if (p.difficulty === 'Medium') {
        counts.MediumTotal += 1;
        if (solvedSet.has(p.id)) counts.Medium += 1;
      } else {
        counts.HardTotal += 1;
        if (solvedSet.has(p.id)) counts.Hard += 1;
      }
    }
    return counts;
  }, [solvedSet]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_CODING_PROBLEMS.filter((p) => {
      if (selectedTopic !== 'all' && p.topicId !== selectedTopic) return false;
      if (selectedCompany !== 'all' && !p.companies.includes(selectedCompany)) return false;
      if (selectedPlatform !== 'all' && !p.platforms.some((pl) => pl.name === selectedPlatform)) {
        return false;
      }
      if (selectedDifficulty !== 'all' && p.difficulty !== selectedDifficulty) return false;
      if (statusFilter === 'solved' && !solvedSet.has(p.id)) return false;
      if (statusFilter === 'unsolved' && solvedSet.has(p.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedSet.has(p.id)) return false;
      if (q) {
        const hay = `${p.title} ${p.pattern} ${p.topicTitle} ${p.companies.join(' ')} ${p.platforms
          .map((pl) => `${pl.name} ${pl.code}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    bookmarkedSet,
    searchQuery,
    selectedCompany,
    selectedDifficulty,
    selectedPlatform,
    selectedTopic,
    solvedSet,
    statusFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredProblems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleResetFilters = () => {
    setSelectedTopic('all');
    setSelectedCompany('all');
    setSelectedPlatform('all');
    setSelectedDifficulty('all');
    setStatusFilter('all');
    setSearchQuery('');
    setPage(1);
  };

  const hasActiveFilters =
    selectedTopic !== 'all' ||
    selectedCompany !== 'all' ||
    selectedPlatform !== 'all' ||
    selectedDifficulty !== 'all' ||
    statusFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const solvedPct = ALL_CODING_PROBLEMS.length
    ? Math.round((solvedSet.size / ALL_CODING_PROBLEMS.length) * 100)
    : 0;

  return (
    <div className="h-full overflow-y-auto p-3.5 pb-20 sm:p-5 sm:pb-6 lg:p-6 space-y-4 sm:space-y-5">
      {/* Header & KPI Overview */}
      <section className="anim-fade-up rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
              <Code2 className="w-4 h-4" />
              Curated Company Sheet · 16 Topics × 8 Problems · Multi-Platform Links
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              DSA Coding Problems &amp; Company Practice
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Solve classic interview problems linked directly to LeetCode, GeeksforGeeks, CodeChef, HackerRank, Codeforces, and InterviewBit—with company filters, progressive hints, and Java/Python solutions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Solved</div>
              <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {solvedSet.size} / {ALL_CODING_PROBLEMS.length}
              </div>
              <div className="text-[10px] text-slate-500 tabular-nums">{solvedPct}% complete</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Easy / Med / Hard</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-mono font-semibold tabular-nums">
                <span className="text-emerald-600 dark:text-emerald-400">
                  {difficultyBreakdown.Easy}/{difficultyBreakdown.EasyTotal}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-amber-600 dark:text-amber-400">
                  {difficultyBreakdown.Medium}/{difficultyBreakdown.MediumTotal}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-rose-600 dark:text-rose-400">
                  {difficultyBreakdown.Hard}/{difficultyBreakdown.HardTotal}
                </span>
              </div>
              <div className="text-[10px] text-slate-500">By difficulty tier</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Bookmarked</div>
              <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {bookmarkedSet.size}
              </div>
              <div className="text-[10px] text-slate-500">Saved for revision</div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Platforms</div>
              <div className="mt-0.5 font-display text-lg font-bold tabular-nums text-purple-600 dark:text-purple-400">
                {PROBLEM_PLATFORMS.length} Sites
              </div>
              <div className="text-[10px] text-slate-500">LC · GFG · CC · HR · CF · IB</div>
            </div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${solvedPct}%` }}
          />
        </div>
      </section>

      {/* Company-Specific Practice Sheet Presets */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-purple-500" />
            Company-Specific Question Sheets
          </h2>
          {selectedCompany !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setSelectedCompany('all');
                setPage(1);
              }}
              className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline"
            >
              Clear Company Filter ({selectedCompany})
            </button>
          )}
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:grid sm:grid-cols-4 xl:grid-cols-8 gap-2.5 pb-1 sm:pb-0">
          {COMPANY_PRESETS.map((preset) => {
            const active = selectedCompany === preset.company;
            const count = companyCounts[preset.company] ?? 0;
            return (
              <button
                key={preset.company}
                type="button"
                onClick={() => {
                  setSelectedCompany(active ? 'all' : preset.company);
                  setPage(1);
                }}
                className={`min-w-[148px] sm:min-w-0 shrink-0 text-left p-3 rounded-xl border transition-all ${
                  active
                    ? 'border-cyan-500/60 bg-cyan-500/12 shadow-[0_0_20px_rgba(6,182,212,0.16)]'
                    : 'border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#090f24]/85 hover:border-cyan-500/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold text-slate-900 dark:text-white truncate">
                    {preset.company}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="text-[10px] font-medium text-purple-600 dark:text-purple-400 mt-0.5 truncate">
                  {preset.tier}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-tight">
                  {preset.summary}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Multi-Filter Toolbar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search problem, pattern, LC #, company..."
              className="w-full min-h-[42px] sm:min-h-0 pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Topic Filter */}
          <select
            aria-label="Filter by DSA topic"
            value={selectedTopic}
            onChange={(e) => {
              setSelectedTopic(e.target.value as 'all' | McqTopicId);
              setPage(1);
            }}
            className="min-h-[42px] sm:min-h-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All 16 Topics ({ALL_CODING_PROBLEMS.length})</option>
            {MCQ_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.order}. {t.shortTitle} ({topicCounts[t.id]?.solved ?? 0}/{topicCounts[t.id]?.total ?? 8})
              </option>
            ))}
          </select>

          {/* Company Filter */}
          <select
            aria-label="Filter by Company"
            value={selectedCompany}
            onChange={(e) => {
              setSelectedCompany(e.target.value as 'all' | ProblemCompanyTag);
              setPage(1);
            }}
            className="min-h-[42px] sm:min-h-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Companies</option>
            {PROBLEM_COMPANIES.map((c) => (
              <option key={c} value={c}>
                {c} ({companyCounts[c] ?? 0})
              </option>
            ))}
          </select>

          {/* Platform Filter */}
          <select
            aria-label="Filter by Coding Platform"
            value={selectedPlatform}
            onChange={(e) => {
              setSelectedPlatform(e.target.value as 'all' | CodingPlatformName);
              setPage(1);
            }}
            className="min-h-[42px] sm:min-h-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Platforms</option>
            {PROBLEM_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Difficulty Filter */}
          <select
            aria-label="Filter by Difficulty"
            value={selectedDifficulty}
            onChange={(e) => {
              setSelectedDifficulty(e.target.value as 'all' | ProblemDifficulty);
              setPage(1);
            }}
            className="min-h-[42px] sm:min-h-0 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
            {(['all', 'unsolved', 'solved', 'bookmarked'] as const).map((st) => (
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
              Showing <strong className="text-slate-900 dark:text-white">{filteredProblems.length}</strong> problems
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

      {/* Problem List */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#090f24]/90 p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No coding problems match your current filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Show All {ALL_CODING_PROBLEMS.length} Problems
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((prob) => {
            const solved = solvedSet.has(prob.id);
            const saved = bookmarkedSet.has(prob.id);
            return (
              <article
                key={prob.id}
                className={`rounded-xl border p-4 transition-colors ${
                  solved
                    ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-[#081523]/90'
                    : 'border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#090f24]/90 hover:border-cyan-500/35'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {/* Left: status + title + metadata */}
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSolved(prob.id)}
                      aria-label={solved ? 'Mark problem unsolved' : 'Mark problem solved'}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-500 transition-colors"
                    >
                      {solved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProblem(prob)}
                          className="text-left font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                        >
                          {prob.title}
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${DIFF_BADGE[prob.difficulty]}`}
                        >
                          {prob.difficulty}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-cyan-600 dark:text-cyan-400">
                          {prob.topicTitle}
                        </span>
                        <span>·</span>
                        <span>{prob.pattern}</span>
                        <span>·</span>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {prob.timeComplexity}
                        </span>
                      </div>

                      {/* Company Tags */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {prob.companies.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setSelectedCompany(selectedCompany === c ? 'all' : c);
                              setPage(1);
                            }}
                            className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-colors ${
                              selectedCompany === c
                                ? 'border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200'
                                : 'border-slate-200 dark:border-slate-700/80 bg-slate-100/70 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: platform links + bookmark + solution drawer CTA */}
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end pl-0">
                    {prob.platforms.map((pl) => (
                      <a
                        key={`${prob.id}-${pl.name}-${pl.code}`}
                        href={pl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Solve on ${pl.name}`}
                        className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${PLATFORM_SHORT_BADGE[pl.name]}`}
                      >
                        <span>{pl.code}</span>
                        <ExternalLink className="w-3 h-3 opacity-80" />
                      </a>
                    ))}

                    <button
                      type="button"
                      onClick={() => toggleBookmark(prob.id)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark problem'}
                      className={`min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-1.5 rounded-lg border transition-colors ${
                        saved
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveProblem(prob)}
                      className="min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
                    >
                      Hints &amp; Solution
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
        <div className="flex items-center justify-between pt-2 pb-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Page {safePage} of {totalPages}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <ProblemDetailModal
        problem={activeProblem}
        isSolved={activeProblem ? solvedSet.has(activeProblem.id) : false}
        isBookmarked={activeProblem ? bookmarkedSet.has(activeProblem.id) : false}
        onClose={() => setActiveProblem(null)}
        onToggleSolved={toggleSolved}
        onToggleBookmark={toggleBookmark}
        onOpenNote={onOpenNote}
      />
    </div>
  );
};
