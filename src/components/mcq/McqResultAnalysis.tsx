import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  HelpCircle,
  MinusCircle,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';
import type { McqMockResult, PlacementMcq, VisualizerRef } from '../../types/mcq';
import { McqFormattedText } from './McqFormattedText';

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'unattempted' | 'marked';

interface McqResultAnalysisProps {
  result: McqMockResult;
  questions: PlacementMcq[];
  bookmarkedIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onOpenNote: (noteId: string) => void;
  onOpenVisualizer: (ref: VisualizerRef) => void;
  onExplainWithAi: (question: PlacementMcq, userSelectedIndex?: number) => void;
  onPracticeSimilar: (question: PlacementMcq) => void;
  onRetakeIncorrect?: (incorrectQuestions: PlacementMcq[]) => void;
  onBackToHub: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const PAGE_SIZE = 10;

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export const McqResultAnalysis: React.FC<McqResultAnalysisProps> = ({
  result,
  questions,
  bookmarkedIds,
  onToggleBookmark,
  onOpenNote,
  onOpenVisualizer,
  onExplainWithAi,
  onPracticeSimilar,
  onRetakeIncorrect,
  onBackToHub,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [page, setPage] = useState(1);

  const markedSet = useMemo(() => new Set(result.markedForReviewIds), [result.markedForReviewIds]);
  const bookmarkSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const incorrectQuestions = useMemo(
    () =>
      questions.filter((q) => {
        const sel = result.selectedAnswers[q.id];
        return typeof sel === 'number' && sel !== q.correctIndex;
      }),
    [questions, result.selectedAnswers],
  );

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const sel = result.selectedAnswers[q.id];
      const isAttempted = typeof sel === 'number';
      const isCorrect = isAttempted && sel === q.correctIndex;
      if (filter === 'correct') return isCorrect;
      if (filter === 'incorrect') return isAttempted && !isCorrect;
      if (filter === 'unattempted') return !isAttempted;
      if (filter === 'marked') return markedSet.has(q.id);
      return true;
    });
  }, [questions, result.selectedAnswers, filter, markedSet]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleQuestions = filteredQuestions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleChangeFilter = (next: ReviewFilter) => {
    setFilter(next);
    setPage(1);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6">
        {/* Top Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToHub}
              className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Hub
            </button>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-white">
                Test Result &amp; Performance Analysis
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {result.title} · {new Date(result.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          {incorrectQuestions.length > 0 && onRetakeIncorrect && (
            <button
              type="button"
              onClick={() => onRetakeIncorrect(incorrectQuestions)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry {incorrectQuestions.length} Incorrect
            </button>
          )}
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Score
            </div>
            <div className="mt-1 font-display font-bold text-xl text-cyan-600 dark:text-cyan-400 tabular-nums">
              {result.score} / {result.totalQuestions}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Accuracy
            </div>
            <div className="mt-1 font-display font-bold text-xl text-purple-600 dark:text-purple-400 tabular-nums flex items-center gap-1.5">
              <Target className="w-4 h-4 shrink-0" />
              {result.accuracyPct}%
            </div>
          </div>

          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/8">
            <div className="text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Correct
            </div>
            <div className="mt-1 font-display font-bold text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
              {result.correct}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/8">
            <div className="text-[11px] uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Incorrect
            </div>
            <div className="mt-1 font-display font-bold text-xl text-rose-600 dark:text-rose-400 tabular-nums">
              {result.incorrect}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b1124]/85">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Unattempted
            </div>
            <div className="mt-1 font-display font-bold text-xl text-slate-700 dark:text-slate-200 tabular-nums">
              {result.unattempted}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b1124]/85">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Time Taken
            </div>
            <div className="mt-1 font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-500 shrink-0" />
              {formatDuration(result.timeTakenSec)}
            </div>
          </div>
        </div>

        {/* Analytics Breakdown: Topic-Wise + Difficulty-Wise */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Topic-wise Performance Table */}
          <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85 space-y-3">
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
              Topic-Wise Performance
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-medium">Topic</th>
                    <th className="py-2 px-2 font-medium text-right">Total</th>
                    <th className="py-2 px-2 font-medium text-right">Correct</th>
                    <th className="py-2 px-2 font-medium text-right">Wrong</th>
                    <th className="py-2 pl-2 font-medium text-right">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {result.topicBreakdown.map((row) => (
                    <tr key={row.key}>
                      <td className="py-2 pr-3 font-medium text-slate-800 dark:text-slate-200">
                        {row.label}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {row.total}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                        {row.correct}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums text-rose-600 dark:text-rose-400 font-semibold">
                        {row.incorrect}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                        {row.accuracyPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Difficulty Breakdown */}
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85 space-y-4">
            <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
              Difficulty Breakdown
            </h3>
            <div className="space-y-3.5">
              {result.difficultyBreakdown.map((d) => {
                const barColor =
                  d.key === 'easy'
                    ? 'bg-emerald-500'
                    : d.key === 'medium'
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <div key={d.key} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {d.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {d.correct}/{d.total} ({d.accuracyPct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${barColor} transition-all`}
                        style={{ width: `${d.accuracyPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question-by-Question Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Detailed Answer Review &amp; Concept Links
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing {filteredQuestions.length} question{filteredQuestions.length === 1 ? '' : 's'}
              </p>
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 w-full sm:w-auto pb-0.5">
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  { id: 'incorrect', label: `Incorrect (${result.incorrect})` },
                  { id: 'correct', label: `Correct (${result.correct})` },
                  { id: 'unattempted', label: `Unattempted (${result.unattempted})` },
                  { id: 'marked', label: `Marked (${markedSet.size})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleChangeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleQuestions.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0b1124]/70 text-center text-xs text-slate-500 dark:text-slate-400">
              No questions match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleQuestions.map((q) => {
                const originalIndex = questions.findIndex((item) => item.id === q.id);
                const chosen = result.selectedAnswers[q.id];
                const isAttempted = typeof chosen === 'number';
                const isCorrect = isAttempted && chosen === q.correctIndex;
                const isBookmarked = bookmarkSet.has(q.id);
                const isMarked = markedSet.has(q.id);

                return (
                  <article
                    key={q.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0b1124]/90 space-y-4"
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                          Q{originalIndex >= 0 ? originalIndex + 1 : ''}
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {q.topicTitle} · {q.subtopic}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize ${
                            q.difficulty === 'easy'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : q.difficulty === 'medium'
                                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                        {isMarked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-medium">
                            <Flag className="w-3 h-3" />
                            Marked
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Correct
                          </span>
                        ) : isAttempted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                            <XCircle className="w-4 h-4" />
                            Incorrect
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <MinusCircle className="w-4 h-4" />
                            Unattempted
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => onToggleBookmark(q.id)}
                          aria-label="Bookmark question"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                            isBookmarked
                              ? 'border-purple-500/60 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          {isBookmarked ? 'Saved' : 'Save'}
                        </button>
                      </div>
                    </div>

                    {/* Question Text */}
                    <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                      <McqFormattedText text={q.question} />
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, optIdx) => {
                        const isRightOpt = optIdx === q.correctIndex;
                        const isUserChoice = chosen === optIdx;
                        let boxCls =
                          'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300';
                        if (isRightOpt) {
                          boxCls =
                            'border-emerald-500/60 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-medium';
                        } else if (isUserChoice) {
                          boxCls =
                            'border-rose-500/60 bg-rose-500/12 text-rose-800 dark:text-rose-200 font-medium';
                        }
                        return (
                          <div
                            key={optIdx}
                            className={`px-3 py-2.5 rounded-xl border flex items-start justify-between gap-2 ${boxCls}`}
                          >
                            <div className="flex items-start gap-2">
                              <span className="font-mono font-semibold shrink-0">
                                {OPTION_LETTERS[optIdx]})
                              </span>
                              <McqFormattedText text={opt} />
                            </div>
                            {isRightOpt && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            )}
                            {isUserChoice && !isRightOpt && (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="p-3.5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 dark:bg-cyan-950/20 text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-1.5">
                      <div className="font-semibold text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" />
                        Explanation
                      </div>
                      <McqFormattedText text={q.explanation} />
                      <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Pattern tags:</span>
                        {q.companyTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Learning Integrations Action Bar */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenNote(q.relatedNoteId)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                        <span className="truncate">Read Concept</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenVisualizer(q.relatedVisualizer)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
                      >
                        <Boxes className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Visualize</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onExplainWithAi(q, chosen)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 text-xs font-medium text-purple-700 dark:text-purple-300 hover:bg-purple-500/20"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Explain with AI</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPracticeSimilar(q)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                      >
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Practice Similar</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
