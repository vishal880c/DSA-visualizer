import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  Search,
} from 'lucide-react';
import { CPP_CHAPTERS, CPP_PRACTICE_PROBLEMS } from '../../data/cpp';
import type { CppChapterId, CppCourseProgress } from '../../types/cpp';

interface CppPracticeViewProps {
  progress: CppCourseProgress;
  initialChapterFilter: CppChapterId | 'all';
  onToggleSolved: (practiceId: string) => void;
  onOpenChapter: (chId: CppChapterId) => void;
  onRunInSandbox: (code: string, title: string, stdin?: string) => void;
}

export const CppPracticeView: React.FC<CppPracticeViewProps> = ({
  progress,
  initialChapterFilter,
  onToggleSolved,
  onOpenChapter,
  onRunInSandbox,
}) => {
  const [chapterFilter, setChapterFilter] = useState<CppChapterId | 'all'>(initialChapterFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [search, setSearch] = useState('');
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CPP_PRACTICE_PROBLEMS.filter((p) => {
      if (chapterFilter !== 'all' && p.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.prompt.toLowerCase().includes(q) &&
        !p.chapterTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [chapterFilter, difficultyFilter, search]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              C++ Practice Coding Drills
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.solvedPracticeIds.length} / {CPP_PRACTICE_PROBLEMS.length} solved · Covering
              C++, OOPs, STL &amp; PDF DSA exercises
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search drills..."
                aria-label="Search C++ coding drills"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value as CppChapterId | 'all')}
              aria-label="Filter drills by chapter"
              className="w-full sm:w-auto sm:max-w-[200px] min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="all">All 24 Chapters</option>
              {CPP_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.order}: {ch.shortTitle}
                </option>
              ))}
            </select>

            <div className="flex overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
              {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`min-h-[36px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 sm:py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    difficultyFilter === lvl
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lvl === 'all' ? 'All' : lvl}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {filteredProblems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-8 text-center text-sm text-slate-500">
          No coding drills match the current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProblems.map((prob) => {
            const solved = progress.solvedPracticeIds.includes(prob.id);
            const showHint = Boolean(openHints[prob.id]);
            const showSol = Boolean(openSolutions[prob.id]);

            return (
              <article
                key={prob.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>Ch {prob.chapterOrder} · {prob.chapterTitle}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{prob.difficulty}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{prob.source}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {prob.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChapter(prob.chapterId)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500/45 whitespace-nowrap"
                    >
                      Read Ch {prob.chapterOrder}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSolved(prob.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                        solved
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500/50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {solved ? 'Solved' : 'Mark Solved'}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {prob.prompt}
                </p>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                  <span className="font-sans font-semibold text-slate-500 dark:text-slate-400">
                    Expected Output:{' '}
                  </span>
                  {prob.expectedOutput}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onRunInSandbox(prob.starterCode, `${prob.title} (Starter)`, prob.stdin)}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 sm:py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Solve in C++17 Sandbox
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))}
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSolutions((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                    }
                    className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
                  >
                    {showSol ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showSol ? 'Hide Solution' : 'Reveal C++ Solution'}
                  </button>
                </div>

                {showHint && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/25 p-3 text-xs text-amber-900 dark:text-amber-200">
                    <span className="font-semibold">Hint: </span>
                    {prob.hint}
                  </div>
                )}

                {showSol && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                    <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                        <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                        Reference C++17 Solution
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onRunInSandbox(prob.solutionCode, `${prob.title} (Solution)`, prob.stdin)
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white whitespace-nowrap"
                      >
                        <Play className="w-3 h-3" />
                        Run Solution
                      </button>
                    </div>
                    <pre className="p-3.5 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
                      <code>{prob.solutionCode}</code>
                    </pre>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
