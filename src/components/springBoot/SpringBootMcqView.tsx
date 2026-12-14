import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SPRING_BOOT_CHAPTERS, SPRING_BOOT_MCQS } from '../../data/springBoot';
import type {
  SpringBootChapterId,
  SpringBootCourseProgress,
  SpringBootMcq,
  SpringBootMcqDifficulty,
} from '../../types/springBoot';

interface SpringBootMcqViewProps {
  progress: SpringBootCourseProgress;
  initialChapterFilter: SpringBootChapterId | 'all';
  onSubmitQuizAttempt: (
    results: Array<{ question: SpringBootMcq; selectedIndex: number }>,
  ) => void;
  onOpenChapter: (chapterId: SpringBootChapterId) => void;
}

export const SpringBootMcqView: React.FC<SpringBootMcqViewProps> = ({
  progress,
  initialChapterFilter,
  onSubmitQuizAttempt,
  onOpenChapter,
}) => {
  const [chapterFilter, setChapterFilter] = useState<SpringBootChapterId | 'all'>(
    initialChapterFilter,
  );
  const [difficultyFilter, setDifficultyFilter] = useState<SpringBootMcqDifficulty | 'all'>('all');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return SPRING_BOOT_MCQS.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [chapterFilter, difficultyFilter]);

  const handleSelectOption = (question: SpringBootMcq, optionIdx: number) => {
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
      {/* Header & Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-cyan-500" />
              Spring Boot 4.2 Practice MCQs ({SPRING_BOOT_MCQS.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              3 questions per chapter across all 20 chapters · Lifetime score: {progress.quizTotalCorrect}/{progress.quizTotalAnswered} ({accuracy}%) · {progress.mcqCompletedIds.length}/{SPRING_BOOT_MCQS.length} mastered
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetVisible}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Current Session
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="sb-mcq-chapter" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Filter by Chapter
            </label>
            <select
              id="sb-mcq-chapter"
              value={chapterFilter}
              onChange={(e) =>
                setChapterFilter(e.target.value as SpringBootChapterId | 'all')
              }
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All 20 Chapters ({SPRING_BOOT_MCQS.length} MCQs)</option>
              {SPRING_BOOT_CHAPTERS.map((ch) => (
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
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0">
              {(['all', 'easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-3 py-2 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    difficultyFilter === diff
                      ? 'bg-emerald-600 text-white'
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

      {/* Questions List */}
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
                <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 capitalize tabular-nums">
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

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRightOption = oIdx === q.correctIndex;

                  let btnClass =
                    'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50';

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
