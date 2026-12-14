import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { JS_CHAPTERS, JS_MCQS } from '../../data/javascript';
import type {
  JsChapterId,
  JsCourseProgress,
  JsMcq,
  JsMcqDifficulty,
} from '../../types/javascript';

interface JavaScriptMcqViewProps {
  progress: JsCourseProgress;
  initialChapterFilter: JsChapterId | 'all';
  onSubmitQuizAttempt: (
    results: Array<{ question: JsMcq; selectedIndex: number }>,
  ) => void;
  onOpenChapter: (chapterId: JsChapterId) => void;
}

export const JavaScriptMcqView: React.FC<JavaScriptMcqViewProps> = ({
  progress,
  initialChapterFilter,
  onSubmitQuizAttempt,
  onOpenChapter,
}) => {
  const [chapterFilter, setChapterFilter] = useState<JsChapterId | 'all'>(
    initialChapterFilter,
  );
  const [difficultyFilter, setDifficultyFilter] = useState<JsMcqDifficulty | 'all'>('all');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return JS_MCQS.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [chapterFilter, difficultyFilter]);

  const handleSelectOption = (question: JsMcq, optionIdx: number) => {
    if (submittedIds[question.id]) return;
    setSelectedAnswers((prev) => ({ ...prev, [question.id]: optionIdx }));
    setSubmittedIds((prev) => ({ ...prev, [question.id]: true }));
    onSubmitQuizAttempt([{ question, selectedIndex: optionIdx }]);
  };

  const handleResetVisible = () => {
    setSelectedAnswers({});
    setSubmittedIds({});
  };

  const accuracy =
    progress.quizTotalAnswered > 0
      ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
      : 0;

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-amber-500" />
              JavaScript Concept &amp; Code MCQs ({JS_MCQS.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              3 questions per chapter across all 18 chapters · Lifetime score: {progress.quizTotalCorrect}/{progress.quizTotalAnswered} ({accuracy}%) · {progress.mcqCompletedIds.length}/{JS_MCQS.length} mastered
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetVisible}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-amber-500/40 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Current Session
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="js-mcq-chapter" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Filter by Chapter
            </label>
            <select
              id="js-mcq-chapter"
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value as JsChapterId | 'all')}
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All 18 Chapters ({JS_MCQS.length} MCQs)</option>
              {JS_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.order}: {ch.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Difficulty
            </span>
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
              {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-3.5 sm:px-3 py-2 text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors ${
                    difficultyFilter === diff
                      ? 'bg-amber-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-3.5">
        {filteredQuestions.map((q, idx) => {
          const picked = selectedAnswers[q.id];
          const isSubmitted = Boolean(submittedIds[q.id]);
          const isCorrect = isSubmitted && picked === q.correctIndex;
          const previouslyMastered = progress.mcqCompletedIds.includes(q.id);

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] font-medium text-amber-600 dark:text-amber-400 capitalize tabular-nums">
                  Q{idx + 1} · Chapter {q.chapterOrder}: {q.chapterTitle} · {q.difficulty}
                  {previouslyMastered ? ' · Mastered' : ''}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChapter(q.chapterId)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
                >
                  <BookOpen className="w-3 h-3" />
                  Read Chapter {q.chapterOrder}
                </button>
              </div>

              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                {q.question}
              </h3>

              {q.codeSnippet && (
                <pre className="p-3 rounded-lg bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                  {q.codeSnippet}
                </pre>
              )}

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRightOption = oIdx === q.correctIndex;

                  let btnClass =
                    'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-amber-500/50';

                  if (isSubmitted) {
                    if (isRightOption) {
                      btnClass =
                        'border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100 font-medium';
                    } else if (isPicked && !isRightOption) {
                      btnClass =
                        'border-rose-500/60 bg-rose-500/15 text-rose-900 dark:text-rose-100';
                    } else {
                      btnClass =
                        'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(q, oIdx)}
                      className={`w-full min-h-[44px] sm:min-h-0 text-left rounded-lg border px-3.5 py-3 sm:py-2.5 text-xs sm:text-sm transition-colors flex items-center justify-between gap-3 ${btnClass}`}
                    >
                      <span className="leading-relaxed">
                        <span className="font-mono font-semibold mr-2">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        {opt}
                      </span>
                      {isSubmitted && isRightOption && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                      {isSubmitted && isPicked && !isRightOption && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isSubmitted && (
                <div
                  className={`rounded-lg border p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                      : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-100'
                  }`}
                >
                  <span className="font-semibold">
                    {isCorrect ? 'Correct: ' : 'Explanation: '}
                  </span>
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
