import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Grid3X3,
  Send,
  X,
} from 'lucide-react';
import type { BuiltPracticeSession } from '../../data/mcq/loader';
import { McqFormattedText } from './McqFormattedText';

interface McqQuizSessionProps {
  session: BuiltPracticeSession;
  bookmarkedIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onSubmitQuiz: (payload: {
    selectedAnswers: Record<string, number>;
    markedForReviewIds: string[];
    timeTakenSec: number;
  }) => void;
  onExitSession: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const PALETTE_BLOCK_SIZE = 50;

function formatTimer(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const McqQuizSession: React.FC<McqQuizSessionProps> = ({
  session,
  bookmarkedIds,
  onToggleBookmark,
  onSubmitQuiz,
  onExitSession,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [markedSet, setMarkedSet] = useState<Set<string>>(() => new Set());
  const [visitedSet, setVisitedSet] = useState<Set<string>>(() => {
    const init = new Set<string>();
    if (session.questions[0]) init.add(session.questions[0].id);
    return init;
  });
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [paletteBlockIdx, setPaletteBlockIdx] = useState(0);

  const questions = session.questions;
  const activeQuestion = questions[currentIdx];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeQuestion) return;
    setVisitedSet((prev) => {
      if (prev.has(activeQuestion.id)) return prev;
      const next = new Set(prev);
      next.add(activeQuestion.id);
      return next;
    });
    const targetBlock = Math.floor(currentIdx / PALETTE_BLOCK_SIZE);
    setPaletteBlockIdx(targetBlock);
  }, [currentIdx, activeQuestion]);

  const answeredCount = useMemo(() => Object.keys(selectedAnswers).length, [selectedAnswers]);
  const unattemptedCount = questions.length - answeredCount;
  const markedCount = markedSet.size;
  const progressPct =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const totalPaletteBlocks = Math.max(1, Math.ceil(questions.length / PALETTE_BLOCK_SIZE));
  const paletteStart = paletteBlockIdx * PALETTE_BLOCK_SIZE;
  const paletteEnd = Math.min(questions.length, paletteStart + PALETTE_BLOCK_SIZE);

  if (!activeQuestion) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          No questions matched this practice filter.
        </p>
        <button
          type="button"
          onClick={onExitSession}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
        >
          Back to Placement Hub
        </button>
      </div>
    );
  }

  const chosenOption = selectedAnswers[activeQuestion.id];
  const isMarked = markedSet.has(activeQuestion.id);
  const isBookmarked = bookmarkedIds.includes(activeQuestion.id);

  const handleSelectOption = (optIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [activeQuestion.id]: optIdx,
    }));
  };

  const handleClearChoice = () => {
    setSelectedAnswers((prev) => {
      if (prev[activeQuestion.id] === undefined) return prev;
      const copy = { ...prev };
      delete copy[activeQuestion.id];
      return copy;
    });
  };

  const handleToggleMark = () => {
    setMarkedSet((prev) => {
      const next = new Set(prev);
      if (next.has(activeQuestion.id)) next.delete(activeQuestion.id);
      else next.add(activeQuestion.id);
      return next;
    });
  };

  const renderPaletteGrid = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-slate-900 dark:text-white">
            Question Palette
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {answeredCount}/{questions.length} answered · {markedCount} marked
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobilePaletteOpen(false)}
          aria-label="Close question palette"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {totalPaletteBlocks > 1 && (
        <div className="px-3 pt-2.5 flex flex-wrap gap-1">
          {Array.from({ length: totalPaletteBlocks }).map((_, bIdx) => {
            const start = bIdx * PALETTE_BLOCK_SIZE + 1;
            const end = Math.min(questions.length, (bIdx + 1) * PALETTE_BLOCK_SIZE);
            return (
              <button
                key={bIdx}
                type="button"
                onClick={() => setPaletteBlockIdx(bIdx)}
                className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums border ${
                  paletteBlockIdx === bIdx
                    ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-cyan-500/40'
                }`}
              >
                {start}-{end}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3.5">
        <div className="grid grid-cols-5 gap-2">
          {questions.slice(paletteStart, paletteEnd).map((q, offset) => {
            const idx = paletteStart + offset;
            const isCurr = idx === currentIdx;
            const isAns = selectedAnswers[q.id] !== undefined;
            const isFlagged = markedSet.has(q.id);
            const isVis = visitedSet.has(q.id);

            let style =
              'border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400';
            if (isAns && isFlagged) {
              style =
                'border-purple-500/60 bg-purple-500/20 text-purple-700 dark:text-purple-200 font-semibold';
            } else if (isFlagged) {
              style =
                'border-amber-500/60 bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold';
            } else if (isAns) {
              style =
                'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
            } else if (isVis) {
              style =
                'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-200';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  setMobilePaletteOpen(false);
                }}
                aria-label={`Jump to question ${idx + 1}`}
                className={`h-9 rounded-lg border text-xs font-mono tabular-nums transition-all ${style} ${
                  isCurr ? 'ring-2 ring-cyan-500 ring-offset-1 dark:ring-offset-[#070b1a]' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border border-emerald-500/60 bg-emerald-500/20 shrink-0" />
            <span>Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border border-amber-500/60 bg-amber-500/20 shrink-0" />
            <span>Marked Review</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border border-purple-500/60 bg-purple-500/20 shrink-0" />
            <span>Ans + Marked</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shrink-0" />
            <span>Unanswered</span>
          </div>
        </div>
      </div>

      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowSubmitModal(true)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_16px_rgba(6,182,212,0.28)] transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          Submit Test
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Quiz Top Bar */}
      <header className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#070b1a]/90 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Exit
          </button>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
              {session.title}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
              Q{currentIdx + 1}/{questions.length} · {answeredCount} ans · {progressPct}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono tabular-nums text-slate-800 dark:text-slate-100">
            <Clock className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span>{formatTimer(elapsedSec)}</span>
            <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
              / {session.suggestedMinutes}m
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobilePaletteOpen(true)}
            className="lg:hidden min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-cyan-500" />
            <span className="hidden xs:inline">Palette</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Submit
          </button>
        </div>
      </header>

      {/* Progress Track */}
      <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 shrink-0">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Split Body */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Single Question Workspace */}
        <div className="flex-1 overflow-y-auto p-3.5 pb-20 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Question Metadata Bar (never leaks correct answer) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 font-mono text-cyan-700 dark:text-cyan-300 font-semibold">
                  Q{currentIdx + 1} / {questions.length}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium">
                  {activeQuestion.topicTitle}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {activeQuestion.subtopic}
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-medium capitalize ${
                    activeQuestion.difficulty === 'easy'
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : activeQuestion.difficulty === 'medium'
                        ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {activeQuestion.difficulty}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleMark}
                  className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    isMarked
                      ? 'border-amber-500/60 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-500/40'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {isMarked ? 'Marked' : 'Mark for Review'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(activeQuestion.id)}
                  aria-label="Bookmark question"
                  className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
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

            {/* Question Card */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/90 dark:bg-[#0b1124]/90 shadow-lg space-y-5">
              <div className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
                <McqFormattedText text={activeQuestion.question} />
              </div>

              {/* 4 Clickable Options */}
              <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = chosenOption === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full min-h-[48px] text-left px-4 py-3.5 rounded-xl border text-sm transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-500/12 text-slate-900 dark:text-white shadow-[0_0_16px_rgba(6,182,212,0.16)]'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-cyan-500/45 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md border flex items-center justify-center text-xs font-mono font-semibold shrink-0 mt-0.5 ${
                          isSelected
                            ? 'border-cyan-500 bg-cyan-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="flex-1 leading-relaxed">
                        <McqFormattedText text={opt} />
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Answers and detailed explanations are revealed immediately after you submit the test.
                </span>
                {chosenOption !== undefined && (
                  <button
                    type="button"
                    onClick={handleClearChoice}
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-rose-500 font-medium"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    Clear Choice
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Navigation Controls */}
            <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-cyan-500/50 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors"
                >
                  Next Question
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Review &amp; Submit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Question Navigation Palette */}
        <aside className="hidden lg:flex lg:flex-col w-72 xl:w-80 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-[#070b1a]/90">
          {renderPaletteGrid()}
        </aside>
      </div>

      {/* Mobile Palette Drawer */}
      {mobilePaletteOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobilePaletteOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[88vw] h-full bg-white dark:bg-[#070b1a] border-l border-slate-200 dark:border-slate-800 shadow-2xl">
            {renderPaletteGrid()}
          </aside>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Submit test confirmation"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-[#0b1124] p-5 shadow-2xl space-y-4">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Submit Placement Quiz?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Once submitted, your answers will be scored and full explanations, topic analytics,
              and concept links will unlock.
            </p>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <div className="font-mono font-bold text-base text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {answeredCount}
                </div>
                <div className="text-slate-600 dark:text-slate-300">Answered</div>
              </div>
              <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <div className="font-mono font-bold text-base text-slate-800 dark:text-slate-200 tabular-nums">
                  {unattemptedCount}
                </div>
                <div className="text-slate-600 dark:text-slate-300">Unattempted</div>
              </div>
              <div className="p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10">
                <div className="font-mono font-bold text-base text-amber-600 dark:text-amber-400 tabular-nums">
                  {markedCount}
                </div>
                <div className="text-slate-600 dark:text-slate-300">Marked</div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="min-h-[42px] sm:min-h-0 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={() =>
                  onSubmitQuiz({
                    selectedAnswers,
                    markedForReviewIds: Array.from(markedSet),
                    timeTakenSec: elapsedSec,
                  })
                }
                className="min-h-[42px] sm:min-h-0 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Leave active quiz confirmation"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1124] p-5 shadow-2xl space-y-4">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Leave Active Session?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Your current unsaved quiz selections will be discarded if you exit before submitting.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="min-h-[42px] sm:min-h-0 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={onExitSession}
                className="min-h-[42px] sm:min-h-0 px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Leave Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
