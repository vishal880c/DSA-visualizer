import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import {
  PYTHON_LEARNING_PATH_STEPS,
  PYTHON_LEVEL_META,
  PYTHON_MODULES,
  PYTHON_MODULE_MAP,
} from '../../data/python/meta';
import { PYTHON_NOTES_MAP } from '../../data/python/notesIndex';
import { ALL_PYTHON_PROBLEMS, PYTHON_PROBLEMS_BY_MODULE } from '../../data/python/practiceIndex';
import { ALL_PYTHON_MCQS, PYTHON_MCQS_BY_MODULE } from '../../data/python/mcqs';
import type {
  PythonCourseProgress,
  PythonLevel,
  PythonModuleId,
} from '../../types/python';

interface PythonDashboardOverviewProps {
  progress: PythonCourseProgress;
  onOpenModule: (moduleId: PythonModuleId) => void;
  onOpenPlayground: () => void;
  onStartModuleMcq: (moduleId: PythonModuleId) => void;
  onOpenDsa: () => void;
  onOpenInterview: () => void;
  onOpenProjects: () => void;
  onChangeDailyGoal: (minutes: number) => void;
  guideChaptersDone?: number;
  onOpenPythonGuide?: () => void;
}

const GOAL_OPTIONS = [15, 30, 45, 60, 90];

export const PythonDashboardOverview: React.FC<PythonDashboardOverviewProps> = ({
  progress,
  onOpenModule,
  onOpenPlayground,
  onStartModuleMcq,
  onOpenDsa,
  onOpenInterview,
  onOpenProjects,
  onChangeDailyGoal,
  guideChaptersDone = 0,
  onOpenPythonGuide,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<PythonLevel | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const completedSet = useMemo(
    () => new Set(progress.completedModuleIds),
    [progress.completedModuleIds],
  );
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedModuleIds),
    [progress.bookmarkedModuleIds],
  );

  const totalCoursePct = Math.round(
    (progress.completedModuleIds.length / PYTHON_MODULES.length) * 100,
  );
  const quizAccuracyPct =
    progress.quizTotalAnswered > 0
      ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
      : 0;

  const levelBreakdown = useMemo(() => {
    const levels: PythonLevel[] = ['beginner', 'intermediate', 'advanced'];
    return levels.map((lvl) => {
      const mods = PYTHON_MODULES.filter((m) => m.level === lvl);
      const done = mods.filter((m) => completedSet.has(m.id)).length;
      return {
        level: lvl,
        label: PYTHON_LEVEL_META[lvl].label,
        total: mods.length,
        done,
        pct: Math.round((done / mods.length) * 100),
      };
    });
  }, [completedSet]);

  const weakModules = useMemo(() => {
    return PYTHON_MODULES.filter((m) => {
      const stat = progress.mcqModuleStats[m.id];
      if (!stat || stat.attempted < 3) return false;
      return (stat.correct / stat.attempted) * 100 < 65;
    });
  }, [progress.mcqModuleStats]);

  const strongModules = useMemo(() => {
    return PYTHON_MODULES.filter((m) => {
      const stat = progress.mcqModuleStats[m.id];
      if (!stat || stat.attempted < 3) return false;
      return (stat.correct / stat.attempted) * 100 >= 80;
    });
  }, [progress.mcqModuleStats]);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PYTHON_MODULES.filter((m) => {
      if (levelFilter !== 'all' && m.level !== levelFilter) return false;
      if (onlyBookmarked && !bookmarkedSet.has(m.id)) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.subtopics.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [bookmarkedSet, levelFilter, onlyBookmarked, searchQuery]);

  const totalTargetProblems = useMemo(
    () => PYTHON_MODULES.reduce((acc, m) => acc + m.targetProblems.total, 0),
    [],
  );
  const totalTargetMcqs = useMemo(
    () => PYTHON_MODULES.reduce((acc, m) => acc + m.targetMcqs.total, 0),
    [],
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Course Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {totalCoursePct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.completedModuleIds.length} / {PYTHON_MODULES.length} modules
            </span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${totalCoursePct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Python Quiz Accuracy</span>
            <TrendingUp className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {quizAccuracyPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.quizTotalCorrect} / {progress.quizTotalAnswered} correct
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.solvedProblemIds.length} / {ALL_PYTHON_PROBLEMS.length} live problems solved
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-amber-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Python Study Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {progress.currentStreak} days
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Best {progress.longestStreak} days
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.dailyStudyDates.length} active learning days
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-purple-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Daily Target</span>
            <Target className="w-4 h-4 text-purple-500" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <select
              value={progress.dailyGoalMinutes}
              onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
              aria-label="Daily Python study goal minutes"
              className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-base sm:text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
            >
              {GOAL_OPTIONS.map((mins) => (
                <option key={mins} value={mins}>
                  {mins} min / day
                </option>
              ))}
            </select>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.bookmarkedModuleIds.length} bookmarked · {ALL_PYTHON_MCQS.length} MCQs live
          </p>
        </div>
      </div>

      {/* 18-Chapter Complete Python Guide Callout */}
      {onOpenPythonGuide && (
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Workflow className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                <span>Complete Python Guide · 5 Tracks</span>
                <span>·</span>
                <span>{guideChaptersDone} / 18 chapters completed</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                18-Chapter Python Reference &amp; Deep-Dive Guide
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Setup, Syntax, Types, Operators, Strings, match-case, Loops, Collections, Functions, LEGB Scope, Modules, OOP, Dunders, @dataclass, Files/CSV/JSON, Decorators, Generators, Regex &amp; Asyncio — runnable directly in Python Playground.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPythonGuide}
            className="w-full sm:w-auto min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Open 18-Chapter Guide
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Level Progress + 8-Step Learning Path */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-500" />
            Track Progress Across 3 Levels
          </h3>

          <div className="space-y-3">
            {levelBreakdown.map((item) => (
              <div key={item.level} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setLevelFilter(item.level)}
                    className="font-medium text-slate-700 dark:text-slate-200 hover:text-cyan-500 text-left"
                  >
                    {item.label}
                  </button>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                    {item.done}/{item.total} ({item.pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            {progress.recentModuleIds.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Recently Studied Modules
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {progress.recentModuleIds.slice(0, 4).map((modId) => {
                    const m = PYTHON_MODULE_MAP[modId];
                    if (!m) return null;
                    return (
                      <button
                        key={modId}
                        type="button"
                        onClick={() => onOpenModule(modId)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 whitespace-nowrap"
                      >
                        M{m.order}: {m.shortTitle}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {weakModules.length > 0 && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-200">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Weak Topics Needing Revision (&lt; 65% MCQ)
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {weakModules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onOpenModule(m.id)}
                      className="underline hover:text-cyan-400 font-medium"
                    >
                      M{m.order} {m.shortTitle}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {strongModules.length > 0 && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-800 dark:text-emerald-200">
                <div className="font-semibold flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-500" />
                  Strong Topics Mastery (&ge; 80% MCQ)
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {strongModules.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onOpenModule(m.id)}
                      className="underline hover:text-emerald-400 font-medium"
                    >
                      M{m.order} {m.shortTitle}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 8-Step Path */}
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              8-Step Python Mastery Workflow
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Select a step to jump in
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PYTHON_LEARNING_PATH_STEPS.map((item) => {
              const handleStep = () => {
                const latest = progress.recentModuleIds[0] ?? 'py-intro';
                if (item.step === 1 || item.step === 2 || item.step === 4) {
                  onOpenModule(latest);
                } else if (item.step === 3) {
                  onOpenPlayground();
                } else if (item.step === 5) {
                  onStartModuleMcq(latest);
                } else if (item.step === 6) {
                  onOpenDsa();
                } else if (item.step === 7) {
                  onOpenInterview();
                } else {
                  onOpenProjects();
                }
              };
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={handleStep}
                  className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    Step {item.step}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.detail}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 30-Module Searchable Catalog */}
      <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              All 30 Python Modules &amp; Live Content Inventory
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              30/30 detailed 15-section notes ready · {ALL_PYTHON_PROBLEMS.length} live coding problems (roadmap target {totalTargetProblems}) · {ALL_PYTHON_MCQS.length} live MCQs (roadmap target {totalTargetMcqs})
            </p>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Python topics..."
                aria-label="Search Python modules"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    levelFilter === lvl
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : lvl}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  onlyBookmarked
                    ? 'bg-purple-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                Bookmarked ({progress.bookmarkedModuleIds.length})
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredModules.map((mod) => {
            const isDone = completedSet.has(mod.id);
            const isSaved = bookmarkedSet.has(mod.id);
            const note = PYTHON_NOTES_MAP[mod.id];
            const problems = PYTHON_PROBLEMS_BY_MODULE[mod.id] ?? [];
            const mcqs = PYTHON_MCQS_BY_MODULE[mod.id] ?? [];
            const stat = progress.mcqModuleStats[mod.id];
            const solvedCount = problems.filter((p) =>
              progress.solvedProblemIds.includes(p.id),
            ).length;

            return (
              <div
                key={mod.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 flex flex-col justify-between gap-3 hover:border-emerald-500/40 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 capitalize tabular-nums">
                      Module {mod.order} · {mod.level} · {mod.estimatedMinutes} min
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSaved && <BookmarkCheck className="w-3.5 h-3.5 text-purple-500" />}
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </div>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {mod.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {note?.definition}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {mod.subtopics.slice(0, 4).join(' · ')}
                    {mod.subtopics.length > 4 ? ` · +${mod.subtopics.length - 4} more` : ''}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums flex flex-wrap items-center justify-between gap-1">
                    <span>{note?.practicalExamples.length ?? 0} examples + program</span>
                    <span>
                      Problems: {solvedCount}/{problems.length} · MCQs: {mcqs.length}
                      {stat ? ` (${stat.correct}/${stat.attempted})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenModule(mod.id)}
                      className="flex-1 min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isDone ? 'Review Module' : 'Study Module'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartModuleMcq(mod.id)}
                      className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/40 whitespace-nowrap"
                    >
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      Quiz
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredModules.length === 0 && (
          <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
            No Python modules match the active search or bookmark filter.
          </p>
        )}
      </div>
    </div>
  );
};
