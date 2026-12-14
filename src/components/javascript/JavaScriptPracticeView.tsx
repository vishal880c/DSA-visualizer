import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  Search,
} from 'lucide-react';
import { JS_CHAPTERS, JS_PRACTICE_PROBLEMS } from '../../data/javascript';
import type { JsChapterId, JsCourseProgress } from '../../types/javascript';

interface JavaScriptPracticeViewProps {
  progress: JsCourseProgress;
  initialChapterFilter: JsChapterId | 'all';
  onToggleSolved: (practiceId: string) => void;
  onOpenChapter: (chapterId: JsChapterId) => void;
  onRunInSandbox: (code: string, title: string) => void;
}

export const JavaScriptPracticeView: React.FC<JavaScriptPracticeViewProps> = ({
  progress,
  initialChapterFilter,
  onToggleSolved,
  onOpenChapter,
  onRunInSandbox,
}) => {
  const [chapterFilter, setChapterFilter] = useState<JsChapterId | 'all'>(initialChapterFilter);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'PDF Practice Zone' | 'Extended Mastery'>('all');
  const [query, setQuery] = useState('');
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JS_PRACTICE_PROBLEMS.filter((item) => {
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q)
      );
    });
  }, [chapterFilter, sourceFilter, query]);

  const toggleHint = (id: string) => {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSolution = (id: string) => {
    setOpenSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Header & Filters */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-amber-500" />
              Practice Zone ({JS_PRACTICE_PROBLEMS.length} Coding Exercises)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Every Sheryians PDF Practice Zone drill plus Ch 9–18 Extended Mastery exercises · Solved: {progress.solvedPracticeIds.length}/{JS_PRACTICE_PROBLEMS.length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="js-prac-chapter" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Chapter
            </label>
            <select
              id="js-prac-chapter"
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value as JsChapterId | 'all')}
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All 18 Chapters ({JS_PRACTICE_PROBLEMS.length} Drills)</option>
              {JS_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.order}: {ch.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Source Track
            </span>
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
              {(['all', 'PDF Practice Zone', 'Extended Mastery'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceFilter(src)}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sourceFilter === src
                      ? 'bg-amber-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {src === 'all' ? 'All' : src === 'PDF Practice Zone' ? 'PDF Drills' : 'Extended Ch 9–18'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="js-prac-search" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Search Exercises
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="js-prac-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search closures, sort, fetch..."
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Exercise Cards */}
      <div className="space-y-3.5">
        {filteredProblems.map((prob, idx) => {
          const isSolved = progress.solvedPracticeIds.includes(prob.id);
          const hintVisible = Boolean(openHints[prob.id]);
          const solutionVisible = Boolean(openSolutions[prob.id]);

          return (
            <article
              key={prob.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-medium text-amber-600 dark:text-amber-400 tabular-nums">
                  Drill {idx + 1} · Chapter {prob.chapterOrder}: {prob.chapterTitle} · {prob.source} · {prob.difficulty}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenChapter(prob.chapterId)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
                  >
                    <BookOpen className="w-3 h-3" />
                    Chapter {prob.chapterOrder}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSolved(prob.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                      isSolved
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isSolved ? 'Solved' : 'Mark Solved'}
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  {prob.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {prob.prompt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRunInSandbox(prob.starterCode, prob.title)}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white px-3 py-2 sm:py-1.5 text-xs font-semibold whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  Try in Sandbox
                </button>
                <button
                  type="button"
                  onClick={() => toggleHint(prob.id)}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  {hintVisible ? 'Hide Hint' : 'Show Hint'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSolution(prob.id)}
                  className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
                >
                  {solutionVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {solutionVisible ? 'Hide Solution' : 'View Solution'}
                </button>
              </div>

              {hintVisible && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                  <span className="font-semibold">Hint: </span>
                  {prob.hint}
                </div>
              )}

              {solutionVisible && (
                <div className="space-y-2">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Reference Solution
                      </span>
                      <button
                        type="button"
                        onClick={() => onRunInSandbox(prob.solutionCode, `Solution: ${prob.title}`)}
                        className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                      >
                        <Play className="w-3 h-3" />
                        Run Solution
                      </button>
                    </div>
                    <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                      {prob.solutionCode}
                    </pre>
                    <div className="px-3.5 py-2 bg-slate-900 text-emerald-300 font-mono text-xs border-t border-slate-800 whitespace-pre-wrap">
                      Expected output:{'\n'}
                      {prob.expectedOutput}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
