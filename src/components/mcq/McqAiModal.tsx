import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  X,
  Loader2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { PlacementMcq } from '../../types/mcq';
import { McqFormattedText } from './McqFormattedText';

interface AiExplainPayload {
  title: string;
  simpleExplanation: string;
  complexityBreakdown: string;
  javaExplanation?: string;
  pythonExplanation?: string;
  keyTakeaway: string;
}

interface BonusAiQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface McqAiModalProps {
  question: PlacementMcq | null;
  userSelectedIndex?: number;
  onClose: () => void;
  onOpenNote: (noteId: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

async function parseJsonSafe<T>(resp: Response): Promise<T | null> {
  try {
    const raw = await resp.text();
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export const McqAiModal: React.FC<McqAiModalProps> = ({
  question,
  userSelectedIndex,
  onClose,
  onOpenNote,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [explanationData, setExplanationData] = useState<AiExplainPayload | null>(null);

  const [bonusLoading, setBonusLoading] = useState(false);
  const [bonusError, setBonusError] = useState<string | null>(null);
  const [bonusQuestions, setBonusQuestions] = useState<BonusAiQuestion[]>([]);
  const [bonusSelections, setBonusSelections] = useState<Record<string, number>>({});

  const activeQuestionIdRef = useRef<string | null>(question?.id ?? null);
  activeQuestionIdRef.current = question?.id ?? null;
  const explainAbortRef = useRef<AbortController | null>(null);
  const bonusAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const t = window.setTimeout(() => setRetryCountdown((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [retryCountdown]);

  const fetchExplanation = async (q: PlacementMcq) => {
    explainAbortRef.current?.abort();
    const controller = new AbortController();
    explainAbortRef.current = controller;

    setLoading(true);
    setErrorMsg(null);
    setExplanationData(null);

    const userAttemptText =
      typeof userSelectedIndex === 'number'
        ? `User selected option ${LETTERS[userSelectedIndex]} ("${q.options[userSelectedIndex]}").`
        : 'User left this question unattempted or is reviewing from the bank.';

    const promptQuestion = [
      `Explain this DSA Placement MCQ in simple, beginner-friendly English:`,
      `Question: ${q.question}`,
      `Options: A) ${q.options[0]} | B) ${q.options[1]} | C) ${q.options[2]} | D) ${q.options[3]}`,
      `Correct Answer: ${LETTERS[q.correctIndex]}) ${q.options[q.correctIndex]}`,
      userAttemptText,
      `Please explain why the correct option works, why common distractors fail, and any relevant time/space complexity.`,
    ].join('\n');

    try {
      const resp = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'custom',
          module: q.topicTitle,
          operation: q.subtopic,
          stepDescription: q.question.slice(0, 450),
          dataState: q.explanation.slice(0, 450),
          preferredLanguage: 'java',
          question: promptQuestion.slice(0, 490),
        }),
        signal: controller.signal,
      });
      const data = await parseJsonSafe<AiExplainPayload & { error?: string; retryAfterSec?: number }>(resp);
      if (controller.signal.aborted || activeQuestionIdRef.current !== q.id) return;
      if (!resp.ok) {
        if (resp.status === 429) {
          const retrySec = Number(data?.retryAfterSec ?? resp.headers.get('Retry-After') ?? 10);
          if (Number.isFinite(retrySec) && retrySec > 0) setRetryCountdown(retrySec);
        }
        setErrorMsg(data?.error || `AI explanation unavailable (${resp.status}).`);
        return;
      }
      if (!data) {
        setErrorMsg('Received an unexpected response from AI Tutor endpoint.');
        return;
      }
      setExplanationData({
        title: String(data.title ?? `${q.topicTitle} · ${q.subtopic}`),
        simpleExplanation: String(data.simpleExplanation ?? ''),
        complexityBreakdown: String(data.complexityBreakdown ?? ''),
        javaExplanation: data.javaExplanation ? String(data.javaExplanation) : undefined,
        pythonExplanation: data.pythonExplanation ? String(data.pythonExplanation) : undefined,
        keyTakeaway: String(data.keyTakeaway ?? ''),
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (controller.signal.aborted || activeQuestionIdRef.current !== q.id) return;
      setErrorMsg(
        'Could not connect to AI Tutor endpoint. The built-in explanation remains available in your review.',
      );
    } finally {
      if (explainAbortRef.current === controller) {
        explainAbortRef.current = null;
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    explainAbortRef.current?.abort();
    bonusAbortRef.current?.abort();
    setBonusLoading(false);
    setBonusQuestions([]);
    setBonusSelections({});
    setBonusError(null);

    if (!question) {
      setLoading(false);
      setErrorMsg(null);
      setExplanationData(null);
      return;
    }

    void fetchExplanation(question);
    return () => {
      explainAbortRef.current?.abort();
      bonusAbortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id]);

  const handleGenerateBonusAiDrill = async () => {
    if (!question) return;
    const reqQuestionId = question.id;
    bonusAbortRef.current?.abort();
    const controller = new AbortController();
    bonusAbortRef.current = controller;

    setBonusLoading(true);
    setBonusError(null);
    setBonusSelections({});

    const mappedDifficulty =
      question.difficulty === 'easy'
        ? 'beginner'
        : question.difficulty === 'hard'
          ? 'advanced'
          : 'intermediate';

    try {
      const resp = await fetch('/api/ai/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: question.topicTitle,
          topic: question.subtopic,
          difficulty: mappedDifficulty,
          count: 2,
        }),
        signal: controller.signal,
      });
      const data = await parseJsonSafe<{ questions?: BonusAiQuestion[]; error?: string; retryAfterSec?: number }>(resp);
      if (controller.signal.aborted || activeQuestionIdRef.current !== reqQuestionId) return;
      if (!resp.ok) {
        if (resp.status === 429) {
          const retrySec = Number(data?.retryAfterSec ?? resp.headers.get('Retry-After') ?? 10);
          if (Number.isFinite(retrySec) && retrySec > 0) setRetryCountdown(retrySec);
        }
        setBonusError(data?.error || `Could not generate AI bonus questions (${resp.status}).`);
        return;
      }
      setBonusQuestions(Array.isArray(data?.questions) ? data.questions : []);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (controller.signal.aborted || activeQuestionIdRef.current !== reqQuestionId) return;
      setBonusError('Network error while generating bonus AI questions.');
    } finally {
      if (bonusAbortRef.current === controller) {
        bonusAbortRef.current = null;
        setBonusLoading(false);
      }
    }
  };

  if (!question) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="AI Explanation"
    >
      <div className="w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-cyan-500/30 bg-white dark:bg-[#0b1124] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/80">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-purple-500 dark:text-purple-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white truncate">
                AI Concept Tutor · {question.subtopic}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {question.topicTitle} · {question.id}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI explanation modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 text-sm">
          {/* Question Reference */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Question Reference ({question.difficulty})
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
              <McqFormattedText text={question.question} />
            </div>
            <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium pt-1">
              Correct Answer: {LETTERS[question.correctIndex]}) {question.options[question.correctIndex]}
            </div>
          </div>

          {loading && (
            <div className="p-5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-500 shrink-0" />
              <span>Generating step-by-step AI breakdown...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl border border-rose-500/35 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200">
                <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                  Built-in Explanation:{' '}
                </span>
                <McqFormattedText text={question.explanation} />
              </div>
              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() => void fetchExplanation(question)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 font-medium disabled:opacity-50"
              >
                <RotateCcw className="w-3 h-3" />
                {retryCountdown > 0 ? `Retry in ${retryCountdown}s` : 'Retry AI Explanation'}
              </button>
            </div>
          )}

          {!loading && explanationData && (
            <div className="space-y-3 p-4 rounded-xl border border-cyan-500/25 bg-cyan-500/5 dark:bg-cyan-950/20 text-xs">
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {explanationData.title}
              </div>

              <div>
                <div className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                  Simple Walkthrough
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {explanationData.simpleExplanation}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                  Complexity &amp; Analysis
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {explanationData.complexityBreakdown}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Interview Takeaway
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {explanationData.keyTakeaway}
                </p>
              </div>
            </div>
          )}

          {/* Optional AI Bonus Questions */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Want 2 fresh AI-generated follow-up questions on {question.subtopic}?
              </span>
              <button
                type="button"
                disabled={bonusLoading || retryCountdown > 0}
                onClick={handleGenerateBonusAiDrill}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 transition-colors"
              >
                {bonusLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <HelpCircle className="w-3.5 h-3.5" />
                )}
                Generate 2 AI Practice Questions
              </button>
            </div>

            {bonusError && (
              <div className="p-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300">
                {bonusError}
              </div>
            )}

            {bonusQuestions.length > 0 && (
              <div className="space-y-3">
                {bonusQuestions.map((bq, idx) => {
                  const chosen = bonusSelections[bq.id];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={bq.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-2 text-xs"
                    >
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        AI Follow-up {idx + 1}: {bq.question}
                      </div>
                      <div className="space-y-1.5">
                        {bq.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === bq.correctIndex;
                          const isSelected = chosen === optIdx;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50';
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                            } else if (isSelected) {
                              cls =
                                'border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                            } else {
                              cls = 'border-slate-200 dark:border-slate-800 opacity-60';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setBonusSelections((prev) => ({ ...prev, [bq.id]: optIdx }))
                              }
                              className={`w-full min-h-[40px] sm:min-h-0 text-left px-3 py-2 sm:py-1.5 rounded-lg border flex items-center justify-between gap-2 ${cls}`}
                            >
                              <span>
                                {LETTERS[optIdx]}) {opt}
                              </span>
                              {answered && isCorrect && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              )}
                              {answered && isSelected && !isCorrect && (
                                <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-slate-700 dark:text-slate-200">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Explanation:{' '}
                          </span>
                          {bq.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer quick links */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNote(question.relatedNoteId);
                }}
                className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
                Read Concept Notes
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] sm:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700"
            >
              Done
            </button>
        </div>
      </div>
    </div>
  );
};
