import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Info,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { PYTHON_COMPANY_FILTERS, PYTHON_MODULES } from '../../data/python/meta';
import { ALL_PYTHON_MCQS } from '../../data/python/mcqs';
import type {
  PythonCompanyTag,
  PythonCourseProgress,
  PythonMcqDifficulty,
  PythonMcqQuestion,
  PythonModuleId,
} from '../../types/python';

interface PythonMcqQuizViewProps {
  progress: PythonCourseProgress;
  initialModuleFilter?: PythonModuleId | 'all';
  onSubmitQuizAttempt: (
    results: Array<{ question: PythonMcqQuestion; selectedIndex: number }>,
  ) => void;
  onOpenModuleNote: (moduleId: PythonModuleId) => void;
}

const QUESTION_COUNT_CHOICES = [5, 10, 15, 25];

export const PythonMcqQuizView: React.FC<PythonMcqQuizViewProps> = ({
  progress,
  initialModuleFilter = 'all',
  onSubmitQuizAttempt,
  onOpenModuleNote,
}) => {
  const [moduleFilter, setModuleFilter] = useState<PythonModuleId | 'all' | 'weak'>(
    initialModuleFilter,
  );
  const [difficultyFilter, setDifficultyFilter] = useState<PythonMcqDifficulty | 'all'>('all');
  const [companyFilter, setCompanyFilter] = useState<PythonCompanyTag | 'all'>('all');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [quizStarted, setQuizStarted] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activePool, setActivePool] = useState<PythonMcqQuestion[]>([]);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  useEffect(() => {
    if (!quizStarted || quizSubmitted) return;
    const timer = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [quizStarted, quizSubmitted]);

  const wrongSet = useMemo(() => new Set(progress.mcqWrongIds), [progress.mcqWrongIds]);

  const matchingQuestions = useMemo(() => {
    return ALL_PYTHON_MCQS.filter((q) => {
      if (moduleFilter === 'weak') {
        if (!wrongSet.has(q.id)) return false;
      } else if (moduleFilter !== 'all' && q.moduleId !== moduleFilter) {
        return false;
      }
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (companyFilter !== 'all' && !q.companyTags.includes(companyFilter)) return false;
      return true;
    });
  }, [companyFilter, difficultyFilter, moduleFilter, wrongSet]);

  const startQuiz = () => {
    if (matchingQuestions.length === 0) return;
    const shuffled = [...matchingQuestions].sort(() => Math.random() - 0.5);
    setActivePool(shuffled.slice(0, Math.min(questionCount, shuffled.length)));
    setAnswers({});
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setQuizSubmitted(false);
    setQuizStarted(true);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (quizSubmitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleFinishQuiz = () => {
    if (quizSubmitted) return;
    const payload = activePool
      .filter((q) => answers[q.id] !== undefined)
      .map((q) => ({ question: q, selectedIndex: answers[q.id] }));
    if (payload.length > 0) {
      onSubmitQuizAttempt(payload);
    }
    setQuizSubmitted(true);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const currentQuestion = activePool[currentIdx];

  const batchSummary = useMemo(() => {
    if (!quizSubmitted) return null;
    let correct = 0;
    for (const q of activePool) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    return {
      total: activePool.length,
      correct,
      pct: activePool.length > 0 ? Math.round((correct / activePool.length) * 100) : 0,
    };
  }, [activePool, answers, quizSubmitted]);

  const totalTargetMcqs = useMemo(
    () => PYTHON_MODULES.reduce((sum, m) => sum + m.targetMcqs.total, 0),
    [],
  );

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-4.5 h-4.5 text-emerald-500" />
              Python MCQ Question Bank ({ALL_PYTHON_MCQS.length} live questions across all 30 modules)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Original placement-style practice aligned with service &amp; product company patterns (roadmap target {totalTargetMcqs} MCQs).
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs tabular-nums">
            <span className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-slate-700 dark:text-slate-200">
              Mastered: {progress.mcqCompletedIds.length}
            </span>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-amber-700 dark:text-amber-300">
              Retry Queue: {progress.mcqWrongIds.length}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
          <Info className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
          Company tags represent original placement-style interview practice tailored to each recruiter&apos;s recurring Python screening patterns.
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Module Filter
            </label>
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value as PythonModuleId | 'all' | 'weak')}
              aria-label="Filter Python MCQs by module"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All 30 Python Modules</option>
              <option value="weak">Wrong Answers Retry ({progress.mcqWrongIds.length})</option>
              {PYTHON_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  M{m.order}: {m.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Difficulty
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as PythonMcqDifficulty | 'all')}
              aria-label="Filter Python MCQs by difficulty"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Company Pattern Focus
            </label>
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value as PythonCompanyTag | 'all')}
              aria-label="Filter Python MCQs by company tag"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Companies (7)</option>
              {PYTHON_COMPANY_FILTERS.map((c) => (
                <option key={c.tag} value={c.tag}>
                  {c.tag} — {c.focus.split(',')[0]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Quiz Length
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                aria-label="Number of Python MCQ questions"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 tabular-nums"
              >
                {QUESTION_COUNT_CHOICES.map((c) => (
                  <option key={c} value={c}>
                    {c} Questions
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={matchingQuestions.length === 0}
              onClick={startQuiz}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white px-4 py-1.5 text-xs font-semibold whitespace-nowrap min-h-[42px] sm:min-h-0 sm:h-[32px]"
            >
              {quizStarted ? 'New Quiz' : `Start (${matchingQuestions.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Empty Filter */}
      {!quizStarted && matchingQuestions.length === 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No Python MCQs match these filters. Try widening the module or company filter.
        </div>
      )}

      {/* Ready Preview */}
      {!quizStarted && matchingQuestions.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
              {matchingQuestions.length} matching questions ready
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Instant evaluation, explanation walkthroughs, weak-topic analytics, and retry queue persistence.
            </p>
          </div>
          <button
            type="button"
            onClick={startQuiz}
            className="w-full sm:w-auto justify-center min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold"
          >
            <Target className="w-4 h-4" />
            Launch Timed Practice Session
          </button>
        </div>
      )}

      {/* Active Quiz Session */}
      {quizStarted && currentQuestion && (
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                Question {currentIdx + 1} / {activePool.length}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 dark:text-slate-300 capitalize">
                {currentQuestion.difficulty}
              </span>
              <span className="text-slate-400">·</span>
              <button
                type="button"
                onClick={() => onOpenModuleNote(currentQuestion.moduleId)}
                className="text-purple-600 dark:text-purple-400 hover:underline font-medium"
              >
                {currentQuestion.moduleTitle} ({currentQuestion.subtopic})
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs tabular-nums text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                {formatTimer(elapsedSeconds)}
              </span>
              {!quizSubmitted && (
                <button
                  type="button"
                  onClick={handleFinishQuiz}
                  className="min-h-[40px] sm:min-h-0 rounded-lg bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 sm:py-1 text-xs font-semibold"
                >
                  Submit Quiz ({Object.keys(answers).length}/{activePool.length})
                </button>
              )}
            </div>
          </div>

          {batchSummary && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-200 tabular-nums">
                  Score: {batchSummary.correct} / {batchSummary.total} ({batchSummary.pct}%) in{' '}
                  {formatTimer(elapsedSeconds)}
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                  Missed questions were added to your Retry Queue; accuracy stats updated in your Python Dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={startQuiz}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Practice Another Set
              </button>
            </div>
          )}

          {/* Question */}
          <div className="space-y-3">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Placement Pattern: {currentQuestion.companyTags.join(' · ')}
            </div>
            <pre className="font-sans text-sm sm:text-base font-medium text-slate-900 dark:text-white whitespace-pre-wrap leading-relaxed">
              {currentQuestion.question}
            </pre>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              {currentQuestion.options.map((opt, optIdx) => {
                const selected = answers[currentQuestion.id] === optIdx;
                const isCorrectOpt = optIdx === currentQuestion.correctIndex;

                let btnClass =
                  'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50';
                if (quizSubmitted) {
                  if (isCorrectOpt) {
                    btnClass =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                  } else if (selected && !isCorrectOpt) {
                    btnClass =
                      'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                  }
                } else if (selected) {
                  btnClass =
                    'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                    className={`w-full min-h-[44px] sm:min-h-0 text-left rounded-xl border px-3.5 py-3 sm:py-2.5 text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${btnClass}`}
                  >
                    <span>
                      <span className="font-mono font-bold mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </span>
                    {quizSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                    {quizSubmitted && selected && !isCorrectOpt && (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {quizSubmitted && (
              <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-xs text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-cyan-700 dark:text-cyan-300">Explanation: </span>
                {currentQuestion.explanation}
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {activePool.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                const active = idx === currentIdx;
                let dotClass = 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300';
                if (quizSubmitted) {
                  dotClass =
                    answers[q.id] === q.correctIndex
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                      : 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-200';
                } else if (active) {
                  dotClass = 'border-emerald-500 bg-emerald-600 text-white';
                } else if (answered) {
                  dotClass = 'border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 min-w-[36px] sm:h-7 sm:min-w-[28px] px-1.5 rounded-md border text-[11px] font-semibold tabular-nums ${dotClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="w-full sm:w-auto flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="flex-1 sm:flex-none min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentIdx >= activePool.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(activePool.length - 1, i + 1))}
                className="flex-1 sm:flex-none min-h-[42px] sm:min-h-0 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Next Question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
