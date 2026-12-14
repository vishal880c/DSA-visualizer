import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { JAVA_COMPANY_FILTERS, JAVA_MODULES, JAVA_MODULE_MAP } from '../../data/java/meta';
import { ALL_JAVA_MCQS } from '../../data/java/mcqs';
import type {
  JavaCompanyTag,
  JavaCourseProgress,
  JavaMcqDifficulty,
  JavaMcqQuestion,
  JavaModuleId,
} from '../../types/java';

interface JavaMcqQuizViewProps {
  progress: JavaCourseProgress;
  initialModuleFilter?: JavaModuleId | 'all';
  onSubmitQuizAttempt: (results: Array<{ question: JavaMcqQuestion; selectedIndex: number }>) => void;
  onOpenModuleNote: (moduleId: JavaModuleId) => void;
}

export const JavaMcqQuizView: React.FC<JavaMcqQuizViewProps> = ({
  progress,
  initialModuleFilter = 'all',
  onSubmitQuizAttempt,
  onOpenModuleNote,
}) => {
  const [moduleFilter, setModuleFilter] = useState<JavaModuleId | 'all'>(initialModuleFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<JavaMcqDifficulty | 'all'>('all');
  const [companyFilter, setCompanyFilter] = useState<JavaCompanyTag | 'all'>('all');
  const [wrongOnly, setWrongOnly] = useState<boolean>(false);

  const [sessionQuestions, setSessionQuestions] = useState<JavaMcqQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [confirmSubmit, setConfirmSubmit] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  const matchingPool = useMemo(() => {
    const wrongSet = new Set(progress.mcqWrongIds);
    return ALL_JAVA_MCQS.filter((q) => {
      if (moduleFilter !== 'all' && q.moduleId !== moduleFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (companyFilter !== 'all' && !q.companyTags.includes(companyFilter)) return false;
      if (wrongOnly && !wrongSet.has(q.id)) return false;
      return true;
    });
  }, [companyFilter, difficultyFilter, moduleFilter, progress.mcqWrongIds, wrongOnly]);

  useEffect(() => {
    if (!sessionQuestions || submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionQuestions, submitted]);

  const startSession = (maxQuestions: number) => {
    const picked = matchingPool.slice(0, maxQuestions);
    if (picked.length === 0) return;
    setSessionQuestions(picked);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setSubmitted(false);
    setConfirmSubmit(false);
    setElapsedSeconds(0);
  };

  const handleFinalizeSubmit = () => {
    if (!sessionQuestions) return;
    setSubmitted(true);
    setConfirmSubmit(false);
    const results = sessionQuestions
      .filter((q) => selectedAnswers[q.id] !== undefined)
      .map((q) => ({ question: q, selectedIndex: selectedAnswers[q.id] }));
    if (results.length > 0) {
      onSubmitQuizAttempt(results);
    }
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Landing / Filter Builder View
  if (!sessionQuestions) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-500" />
                Java Placement &amp; Mastery MCQ Bank ({ALL_JAVA_MCQS.length} Verified Questions)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Filter across all 25 Java modules, Easy/Medium/Hard tiers, and company-style patterns (TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini).
              </p>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              Solved: {progress.mcqCompletedIds.length} · Accuracy:{' '}
              {progress.quizTotalAnswered > 0
                ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
                : 0}
              %
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Java Module
              </label>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value as JavaModuleId | 'all')}
                aria-label="Filter Java MCQs by module"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100"
              >
                <option value="all">All 25 Modules ({ALL_JAVA_MCQS.length})</option>
                {JAVA_MODULES.map((m) => (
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
                onChange={(e) => setDifficultyFilter(e.target.value as JavaMcqDifficulty | 'all')}
                aria-label="Filter Java MCQs by difficulty"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Company Style Focus
              </label>
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value as JavaCompanyTag | 'all')}
                aria-label="Filter Java MCQs by company tag"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Companies</option>
                {JAVA_COMPANY_FILTERS.map((c) => (
                  <option key={c.tag} value={c.tag}>
                    {c.tag} Style
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setWrongOnly((w) => !w)}
                className={`w-full min-h-[42px] sm:min-h-0 rounded-lg px-3 py-2 text-xs font-medium border flex items-center justify-center gap-1.5 ${
                  wrongOnly
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                Wrong Answers ({progress.mcqWrongIds.length})
              </button>
            </div>
          </div>

          {/* Launch Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
              {matchingPool.length} questions match current filters
            </span>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={matchingPool.length === 0}
                onClick={() => startSession(15)}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-4 py-2 text-xs font-semibold whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                Start Quiz (Up to 15 Qs)
              </button>
              <button
                type="button"
                disabled={matchingPool.length === 0}
                onClick={() => startSession(30)}
                className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 disabled:opacity-50 text-purple-700 dark:text-purple-300 px-4 py-2 text-xs font-semibold whitespace-nowrap"
              >
                Mock Set (Up to 30 Qs)
              </button>
            </div>
          </div>
        </div>

        {/* Company Focus Reference Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {JAVA_COMPANY_FILTERS.map((company) => {
            const count = ALL_JAVA_MCQS.filter((q) => q.companyTags.includes(company.tag)).length;
            return (
              <button
                key={company.tag}
                type="button"
                onClick={() => setCompanyFilter(company.tag)}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  <span>{company.tag} Style Pattern</span>
                  <span className="tabular-nums">{count} Qs</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {company.focus}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Quiz or Submitted Review
  const activeQ = sessionQuestions[currentIdx] ?? sessionQuestions[0];
  const answeredCount = sessionQuestions.filter((q) => selectedAnswers[q.id] !== undefined).length;
  const correctCount = submitted
    ? sessionQuestions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length
    : 0;
  const accuracy =
    submitted && sessionQuestions.length > 0
      ? Math.round((correctCount / sessionQuestions.length) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Quiz Top Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSessionQuestions(null)}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Exit Quiz
          </button>
          <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            Question {currentIdx + 1} / {sessionQuestions.length} · Answered {answeredCount}/
            {sessionQuestions.length}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-cyan-500" />
            {formatDuration(elapsedSeconds)}
          </span>
          {!submitted ? (
            !confirmSubmit ? (
              <button
                type="button"
                onClick={() => setConfirmSubmit(true)}
                className="min-h-[40px] sm:min-h-0 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
              >
                Submit Quiz
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFinalizeSubmit}
                  className="min-h-[40px] sm:min-h-0 rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold"
                >
                  Confirm Submit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="min-h-[40px] sm:min-h-0 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )
          ) : (
            <button
              type="button"
              onClick={() => startSession(sessionQuestions.length)}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake
            </button>
          )}
        </div>
      </div>

      {/* Results Summary Banner when Submitted */}
      {submitted && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Quiz Completed — Score {correctCount} / {sessionQuestions.length} ({accuracy}%)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              Attempted: {answeredCount} · Unattempted: {sessionQuestions.length - answeredCount} · Time:{' '}
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Select any question below or on the palette to inspect full explanations.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-600 dark:text-cyan-400">
            <span className="capitalize">
              M{JAVA_MODULE_MAP[activeQ.moduleId]?.order}: {activeQ.moduleTitle} · {activeQ.subtopic} ·{' '}
              {activeQ.difficulty}
            </span>
            <span>{activeQ.companyTags.join(' · ')}</span>
          </div>

          <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
            {activeQ.question}
          </h3>

          <div className="space-y-2.5">
            {activeQ.options.map((opt, optIdx) => {
              const chosen = selectedAnswers[activeQ.id] === optIdx;
              const isCorrect = activeQ.correctIndex === optIdx;
              let rowStyle =
                'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-cyan-500/40 text-slate-800 dark:text-slate-200';
              if (submitted) {
                if (isCorrect) {
                  rowStyle =
                    'border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
                } else if (chosen && !isCorrect) {
                  rowStyle =
                    'border-rose-500/60 bg-rose-500/15 text-rose-900 dark:text-rose-100';
                }
              } else if (chosen) {
                rowStyle =
                  'border-cyan-500 bg-cyan-500/15 text-cyan-900 dark:text-cyan-100';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={submitted}
                  onClick={() =>
                    setSelectedAnswers((prev) => ({ ...prev, [activeQ.id]: optIdx }))
                  }
                  className={`w-full min-h-[48px] sm:min-h-0 text-left rounded-xl border p-3.5 text-xs sm:text-sm flex items-start justify-between gap-3 transition-colors ${rowStyle}`}
                >
                  <span>
                    <span className="font-bold mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                    {opt}
                  </span>
                  {submitted && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  {submitted && chosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {submitted && (
            <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                Answer Explanation (Correct Option {String.fromCharCode(65 + activeQ.correctIndex)})
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeQ.explanation}
              </p>
              <button
                type="button"
                onClick={() => onOpenModuleNote(activeQ.moduleId)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Open Module Notes: {activeQ.moduleTitle}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 justify-center inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={currentIdx >= sessionQuestions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(sessionQuestions.length - 1, i + 1))}
              className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 justify-center inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 text-white px-3.5 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Question Palette */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3 self-start">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Question Palette
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-5 gap-2">
            {sessionQuestions.map((q, idx) => {
              const sel = selectedAnswers[q.id];
              const isCurrent = idx === currentIdx;
              let style =
                'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300';
              if (submitted) {
                style =
                  sel === q.correctIndex
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                    : sel !== undefined
                      ? 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-200'
                      : style;
              } else if (sel !== undefined) {
                style = 'border-cyan-500 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 rounded-lg border text-xs font-semibold tabular-nums ${style} ${
                    isCurrent ? 'ring-2 ring-purple-500' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
