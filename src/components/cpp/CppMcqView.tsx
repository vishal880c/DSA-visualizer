import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, RotateCcw, XCircle } from 'lucide-react';
import { CPP_CHAPTERS, CPP_MCQS } from '../../data/cpp';
import type { CppChapterId, CppCourseProgress, CppMcq } from '../../types/cpp';

interface CppMcqViewProps {
  progress: CppCourseProgress;
  initialChapterFilter: CppChapterId | 'all';
  onSubmitQuizAttempt: (results: Array<{ question: CppMcq; selectedIndex: number }>) => void;
  onOpenChapter: (chId: CppChapterId) => void;
}

export const CppMcqView: React.FC<CppMcqViewProps> = ({
  progress,
  initialChapterFilter,
  onSubmitQuizAttempt,
  onOpenChapter,
}) => {
  const [chapterFilter, setChapterFilter] = useState<CppChapterId | 'all'>(initialChapterFilter);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const visibleMcqs = useMemo(() => {
    if (chapterFilter === 'all') return CPP_MCQS;
    return CPP_MCQS.filter((m) => m.chapterId === chapterFilter);
  }, [chapterFilter]);

  const answeredCount = visibleMcqs.filter((m) => answers[m.id] !== undefined).length;
  const correctInBatch = visibleMcqs.filter((m) => answers[m.id] === m.correctIndex).length;

  const handleSelectOption = (mcqId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [mcqId]: idx }));
  };

  const handleSubmit = () => {
    const results = visibleMcqs
      .filter((m) => answers[m.id] !== undefined)
      .map((m) => ({ question: m, selectedIndex: answers[m.id] }));
    if (results.length === 0) return;
    onSubmitQuizAttempt(results);
    setSubmitted(true);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            C++, OOPs &amp; DSA Verification MCQs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Mastered {progress.mcqCompletedIds.length} / {CPP_MCQS.length} · Batch Selected:{' '}
            {answeredCount} / {visibleMcqs.length}
          </p>
        </div>

        <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
          <select
            value={chapterFilter}
            onChange={(e) => {
              setChapterFilter(e.target.value as CppChapterId | 'all');
              setSubmitted(false);
              setAnswers({});
            }}
            aria-label="Filter MCQs by chapter"
            className="w-full sm:w-auto sm:max-w-[220px] min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="all">All 24 Chapters ({CPP_MCQS.length} MCQs)</option>
            {CPP_CHAPTERS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Ch {ch.order}: {ch.shortTitle}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Quiz
            </button>

            <button
              type="button"
              disabled={submitted || answeredCount === 0}
              onClick={handleSubmit}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-3.5 py-2 sm:py-1.5 text-xs font-semibold whitespace-nowrap"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Submit Answers
            </button>
          </div>
        </div>
      </section>

      {submitted && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-emerald-800 dark:text-emerald-200 tabular-nums">
            Score: {correctInBatch} / {answeredCount} correct (
            {answeredCount > 0 ? Math.round((correctInBatch / answeredCount) * 100) : 0}%)
          </span>
          <span className="text-xs text-emerald-700 dark:text-emerald-300">
            Explanations unlocked below each question.
          </span>
        </div>
      )}

      <div className="space-y-3.5">
        {visibleMcqs.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = isAnswered && picked === q.correctIndex;

          return (
            <article
              key={q.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>
                  Q{idx + 1} · Ch {q.chapterOrder}: {q.chapterTitle} · {q.difficulty}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenChapter(q.chapterId)}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                >
                  Review Ch {q.chapterOrder}
                </button>
              </div>

              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                {q.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isThisPicked = picked === oIdx;
                  const isTrueOpt = oIdx === q.correctIndex;
                  let styleClass =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 hover:border-indigo-500/45';

                  if (submitted) {
                    if (isTrueOpt) {
                      styleClass =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200';
                    } else if (isThisPicked && !isTrueOpt) {
                      styleClass =
                        'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200';
                    }
                  } else if (isThisPicked) {
                    styleClass =
                      'border-indigo-600 bg-indigo-500/12 text-indigo-800 dark:text-indigo-200';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelectOption(q.id, oIdx)}
                      className={`min-h-[44px] sm:min-h-0 text-left rounded-xl border px-3.5 py-3 sm:py-2.5 text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {submitted && isTrueOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                      {submitted && isThisPicked && !isTrueOpt && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200'
                      : 'border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <span className="font-semibold">Explanation: </span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
