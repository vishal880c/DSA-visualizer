import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  HelpCircle,
  Send,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Lightbulb,
  BookOpen,
  Code2,
  Clock,
  Footprints,
  Eye,
  RotateCcw,
} from 'lucide-react';
import type { CodeBlock, CodeLanguage, ComplexityInfo } from '../../types/dsa';

type TutorSubMode = 'algorithm' | 'steps' | 'code' | 'complexity' | 'practice';

interface StepWalkthroughItem {
  stepNumber: number;
  beginnerExplanation: string;
}

interface AiExplainResponse {
  mode: string;
  title: string;
  simpleExplanation: string;
  complexityBreakdown: string;
  javaExplanation?: string;
  pythonExplanation?: string;
  keyTakeaway: string;
  stepWalkthrough?: StepWalkthroughItem[];
}

interface PracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hints: string[];
  explanation: string;
}

interface AiTutorPanelProps {
  moduleName: string;
  operationName: string;
  stepDescription: string;
  stepExplanation: string;
  dataStateSummary: string;
  code: CodeBlock;
  language: CodeLanguage;
  activeCodeLineJava: number;
  activeCodeLinePython: number;
  complexity: ComplexityInfo;
  steps: Array<{ id: number; description: string }>;
  currentStepIndex: number;
  onSelectStep: (idx: number) => void;
  onQuizAnswered: (isCorrect: boolean) => void;
}

export const AiTutorPanel: React.FC<AiTutorPanelProps> = ({
  moduleName,
  operationName,
  stepDescription,
  stepExplanation,
  dataStateSummary,
  code,
  language,
  activeCodeLineJava,
  activeCodeLinePython,
  complexity,
  steps,
  currentStepIndex,
  onSelectStep,
  onQuizAnswered,
}) => {
  const [subMode, setSubMode] = useState<TutorSubMode>('algorithm');
  const [followUp, setFollowUp] = useState('');
  const [hintModeActive, setHintModeActive] = useState(false);
  const [hintDepth, setHintDepth] = useState(1);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState<number>(0);

  // Per-topic/step response cache to keep navigation snappy & protect API quota
  const cacheRef = useRef<Record<string, AiExplainResponse>>({});
  const [activeResponse, setActiveResponse] = useState<AiExplainResponse | null>(null);
  const [autoExplainSteps, setAutoExplainSteps] = useState(false);

  // Practice Quiz + Progressive Hints state
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [revealedHintsCount, setRevealedHintsCount] = useState<Record<string, number>>({});
  const [extraHints, setExtraHints] = useState<Record<string, { hint: string; guidingQuestion: string }>>({});
  const [extraHintLoading, setExtraHintLoading] = useState<Record<string, boolean>>({});

  // Countdown timer when rate-limited
  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timer = window.setTimeout(() => {
      setRetryCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [retryCountdown]);

  const contextKeyPrefix = useMemo(
    () => `${moduleName}::${operationName}`,
    [moduleName, operationName],
  );

  const handleFetchTutor = async (
    requestMode: 'algorithm' | 'step' | 'all_steps' | 'code' | 'complexity' | 'hint' | 'custom',
    options?: { customQuestion?: string; forceRefresh?: boolean; nextHintDepth?: number },
  ) => {
    const cacheKey =
      requestMode === 'step'
        ? `${contextKeyPrefix}::step::${currentStepIndex}::${stepDescription}`
        : requestMode === 'all_steps'
          ? `${contextKeyPrefix}::all_steps::${steps.length}::${steps[0]?.description ?? ''}`
          : requestMode === 'code'
            ? `${contextKeyPrefix}::code::${activeCodeLineJava}::${activeCodeLinePython}`
            : requestMode === 'algorithm' || requestMode === 'complexity'
              ? `${contextKeyPrefix}::${requestMode}`
              : null;

    if (cacheKey && !options?.forceRefresh && cacheRef.current[cacheKey]) {
      setActiveResponse(cacheRef.current[cacheKey]);
      setErrorMsg(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const payload: Record<string, unknown> = {
        mode: requestMode,
        module: moduleName,
        operation: operationName,
        stepDescription: `${stepDescription}${stepExplanation ? ` (${stepExplanation})` : ''}`,
        dataState: dataStateSummary,
        timeComplexity: `Best ${complexity.best}, Average ${complexity.average}, Worst ${complexity.worst}`,
        spaceComplexity: complexity.space,
        complexitySummary: complexity.summary,
        preferredLanguage: language,
        activeLineJava: activeCodeLineJava,
        activeLinePython: activeCodeLinePython,
      };

      if (requestMode === 'code') {
        payload.javaCode = code.java;
        payload.pythonCode = code.python;
      }
      if (requestMode === 'all_steps') {
        payload.steps = steps.slice(0, 20).map((s) => ({ description: s.description }));
      }
      if (requestMode === 'hint') {
        payload.hintLevel = options?.nextHintDepth ?? hintDepth;
        if (options?.customQuestion?.trim()) {
          payload.question = options.customQuestion.trim();
        }
      }
      if (requestMode === 'custom') {
        payload.question = options?.customQuestion?.trim() || followUp.trim();
        payload.javaCode = code.java;
        payload.pythonCode = code.python;
      }

      const resp = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();

      if (!resp.ok) {
        if (resp.status === 429) {
          const retrySec = Number(data?.retryAfterSec ?? resp.headers.get('Retry-After') ?? 10);
          if (Number.isFinite(retrySec) && retrySec > 0) {
            setRetryCountdown(retrySec);
          }
        }
        setErrorMsg(data?.error || `AI request failed (${resp.status}).`);
        return;
      }

      const typed = data as AiExplainResponse;
      if (cacheKey) {
        cacheRef.current[cacheKey] = typed;
      }
      setActiveResponse(typed);
      if (requestMode === 'custom') {
        setFollowUp('');
      }
    } catch {
      setErrorMsg('Network error reaching AI Tutor service. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Optional auto-explain when learner enables step-by-step live narration
  useEffect(() => {
    if (!autoExplainSteps || subMode !== 'steps' || loading) return;
    const key = `${contextKeyPrefix}::step::${currentStepIndex}::${stepDescription}`;
    if (cacheRef.current[key]) {
      setActiveResponse(cacheRef.current[key]);
      return;
    }
    void handleFetchTutor('step');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExplainSteps, subMode, currentStepIndex, contextKeyPrefix, stepDescription]);

  const handleGeneratePractice = async () => {
    setQuizLoading(true);
    setQuizError(null);
    setSelectedAnswers({});
    setRevealedAnswers({});
    setRevealedHintsCount({});
    setExtraHints({});

    try {
      const resp = await fetch('/api/ai/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: moduleName,
          topic: operationName,
          difficulty,
          count: 3,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        if (resp.status === 429) {
          const retrySec = Number(data?.retryAfterSec ?? resp.headers.get('Retry-After') ?? 10);
          if (Number.isFinite(retrySec) && retrySec > 0) {
            setRetryCountdown(retrySec);
          }
        }
        setQuizError(data?.error || `Request failed (${resp.status}).`);
        return;
      }
      setQuestions(Array.isArray(data.questions) ? data.questions : []);
    } catch {
      setQuizError('Network error generating practice questions. Please try again.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleShowNextHint = async (q: PracticeQuestion) => {
    const shown = revealedHintsCount[q.id] ?? 0;
    if (shown < q.hints.length) {
      setRevealedHintsCount((prev) => ({ ...prev, [q.id]: shown + 1 }));
      return;
    }

    // All built-in progressive hints shown — request an adaptive AI Socratic hint
    setExtraHintLoading((prev) => ({ ...prev, [q.id]: true }));
    try {
      const resp = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: moduleName,
          topic: operationName,
          problemText: q.question,
          previousHints: q.hints,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setQuizError(data?.error || `Hint request failed (${resp.status}).`);
        return;
      }
      setExtraHints((prev) => ({
        ...prev,
        [q.id]: {
          hint: String(data.hint ?? ''),
          guidingQuestion: String(data.guidingQuestion ?? ''),
        },
      }));
    } catch {
      setQuizError('Unable to fetch a hint right now.');
    } finally {
      setExtraHintLoading((prev) => ({ ...prev, [q.id]: false }));
    }
  };

  const handleChooseOption = (q: PracticeQuestion, optionIdx: number) => {
    if (selectedAnswers[q.id] !== undefined || revealedAnswers[q.id]) return;
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));
    onQuizAnswered(optionIdx === q.correctIndex);
  };

  const handleRevealAnswer = (qId: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [qId]: true }));
  };

  const modeTabs: Array<{
    id: TutorSubMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'algorithm', label: 'Algo', icon: BookOpen },
    { id: 'steps', label: 'Steps', icon: Footprints },
    { id: 'code', label: 'Code', icon: Code2 },
    { id: 'complexity', label: 'Big-O', icon: Clock },
    { id: 'practice', label: 'Quiz', icon: HelpCircle },
  ];

  return (
    <div className="space-y-4 text-xs">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-500 dark:text-purple-400" />
            Gemini AI Tutor
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {moduleName} · {operationName} · Step {currentStepIndex + 1}/{steps.length}
          </p>
        </div>
        {retryCountdown > 0 && (
          <span className="text-[11px] font-mono tabular-nums text-amber-600 dark:text-amber-400 shrink-0">
            Retry in {retryCountdown}s
          </span>
        )}
      </div>

      {/* Mode Selector */}
      <div
        className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        role="tablist"
        aria-label="AI Tutor Modes"
      >
        {modeTabs.map((tab) => {
          const Icon = tab.icon;
          const active = subMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSubMode(tab.id);
                setErrorMsg(null);
              }}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tutor Contextual Action Cards */}
      {subMode !== 'practice' && (
        <div className="space-y-3">
          {subMode === 'algorithm' && (
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Get a beginner-friendly overview of how <span className="font-semibold text-slate-900 dark:text-white">{operationName}</span> in{' '}
                <span className="font-semibold text-slate-900 dark:text-white">{moduleName}</span> works, with an everyday analogy and key invariants.
              </p>
              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() => handleFetchTutor('algorithm')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 transition-colors"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookOpen className="w-3.5 h-3.5" />}
                Explain Selected Algorithm
              </button>
            </div>
          )}

          {subMode === 'steps' && (
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                  Active Step {currentStepIndex + 1} of {steps.length}
                </span>
                <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoExplainSteps}
                    onChange={(e) => setAutoExplainSteps(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 accent-cyan-500"
                  />
                  Auto-narrate steps
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading || retryCountdown > 0}
                  onClick={() => handleFetchTutor('step')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Explain This Step
                </button>
                <button
                  type="button"
                  disabled={loading || retryCountdown > 0 || steps.length === 0}
                  onClick={() => handleFetchTutor('all_steps')}
                  className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Footprints className="w-3.5 h-3.5" />}
                  Explain All Steps
                </button>
              </div>
            </div>
          )}

          {subMode === 'code' && (
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed tabular-nums">
                Walk through both <span className="font-semibold">Java</span> (line {activeCodeLineJava}) and{' '}
                <span className="font-semibold">Python</span> (line {activeCodeLinePython}) implementations side by side.
              </p>
              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() => handleFetchTutor('code')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 transition-colors"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Code2 className="w-3.5 h-3.5" />}
                Explain Java &amp; Python Code
              </button>
            </div>
          )}

          {subMode === 'complexity' && (
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
                <div className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  Best: <span className="text-emerald-500 font-semibold">{complexity.best}</span>
                </div>
                <div className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  Avg: <span className="text-cyan-500 font-semibold">{complexity.average}</span>
                </div>
                <div className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  Worst: <span className="text-amber-500 font-semibold">{complexity.worst}</span>
                </div>
                <div className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  Space: <span className="text-purple-500 font-semibold">{complexity.space}</span>
                </div>
              </div>
              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() => handleFetchTutor('complexity')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 transition-colors"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Clock className="w-3.5 h-3.5" />}
                Explain Time &amp; Space Complexity
              </button>
            </div>
          )}

          {/* Custom Question + Socratic Hint Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (hintModeActive) {
                const nextDepth = hintDepth >= 3 ? 1 : hintDepth;
                setHintDepth((d) => (d >= 3 ? 1 : d + 1));
                void handleFetchTutor('hint', {
                  customQuestion: followUp.trim() || undefined,
                  nextHintDepth: nextDepth,
                });
              } else if (followUp.trim()) {
                void handleFetchTutor('custom', { customQuestion: followUp });
              }
            }}
            className="space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                placeholder={
                  hintModeActive
                    ? 'Ask for a hint without spoiling the answer...'
                    : 'Ask about this algorithm, step, Java, or Python...'
                }
                className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={loading || retryCountdown > 0 || (!hintModeActive && !followUp.trim())}
                aria-label={hintModeActive ? 'Get Socratic Hint' : 'Send question to AI Tutor'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 ${
                  hintModeActive
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500'
                }`}
              >
                {hintModeActive ? <Lightbulb className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                {hintModeActive ? 'Hint' : 'Ask'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setHintModeActive((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border transition-colors ${
                  hintModeActive
                    ? 'border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Lightbulb className="w-3 h-3" />
                {hintModeActive ? 'Hint-Only Mode On' : 'Hint-Only Mode'}
              </button>

              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() => {
                  const next = hintDepth >= 3 ? 1 : hintDepth + 1;
                  setHintDepth(next);
                  void handleFetchTutor('hint', {
                    customQuestion: followUp.trim() || undefined,
                    nextHintDepth: hintDepth,
                  });
                }}
                className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline disabled:opacity-40 font-medium"
              >
                <Lightbulb className="w-3 h-3" />
                Step Hint ({hintDepth}/3)
              </button>
            </div>
          </form>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
              <button
                type="button"
                disabled={loading || retryCountdown > 0}
                onClick={() =>
                  handleFetchTutor(
                    subMode === 'steps' ? 'step' : subMode,
                    { forceRefresh: true },
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-[11px] font-medium disabled:opacity-50"
              >
                <RotateCcw className="w-3 h-3" />
                {retryCountdown > 0 ? `Wait ${retryCountdown}s` : 'Try Again'}
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="p-4 rounded-xl border border-cyan-500/25 bg-cyan-500/5 dark:bg-cyan-950/20 flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-500 shrink-0" />
              <span>Gemini AI Tutor is preparing your explanation...</span>
            </div>
          )}

          {/* Response Display */}
          {!loading && activeResponse && (
            <div className="space-y-3 p-3.5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 dark:bg-cyan-950/20">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  {activeResponse.title}
                </span>
                {activeResponse.mode === 'hint' && (
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Hint Only
                  </span>
                )}
              </div>

              <div>
                <div className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                  {activeResponse.mode === 'hint' ? 'Socratic Hint' : 'Beginner-Friendly Explanation'}
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeResponse.simpleExplanation}
                </p>
              </div>

              {/* Step-by-step walkthrough if present */}
              {activeResponse.stepWalkthrough && activeResponse.stepWalkthrough.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5">
                  <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                    Step-by-Step Walkthrough (click a step to jump in 3D)
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                    {activeResponse.stepWalkthrough.map((item) => {
                      const targetIdx = Math.max(0, Math.min(steps.length - 1, item.stepNumber - 1));
                      const isActive = targetIdx === currentStepIndex;
                      return (
                        <button
                          key={item.stepNumber}
                          type="button"
                          onClick={() => onSelectStep(targetIdx)}
                          className={`w-full text-left p-2 rounded-lg border text-[11px] transition-colors flex items-start gap-2 ${
                            isActive
                              ? 'border-cyan-500/60 bg-cyan-500/15 text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                          }`}
                        >
                          <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400 shrink-0 font-semibold">
                            #{item.stepNumber}
                          </span>
                          <span className="leading-relaxed">{item.beginnerExplanation}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Java & Python side-by-side breakdown when present */}
              {(activeResponse.javaExplanation || activeResponse.pythonExplanation) && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-2">
                  {activeResponse.javaExplanation && (
                    <div>
                      <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        Java Implementation
                      </div>
                      <p className="mt-0.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeResponse.javaExplanation}
                      </p>
                    </div>
                  )}
                  {activeResponse.pythonExplanation && (
                    <div>
                      <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                        Python Implementation
                      </div>
                      <p className="mt-0.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeResponse.pythonExplanation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                  {activeResponse.mode === 'code'
                    ? 'Java vs Python Comparison'
                    : activeResponse.mode === 'hint'
                      ? 'What To Check Next'
                      : 'Time & Space Complexity'}
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeResponse.complexityBreakdown}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Key Takeaway
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeResponse.keyTakeaway}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Practice Quiz + Progressive Hints (Never reveals answer upfront) */}
      {subMode === 'practice' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  Interactive DSA Practice
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Use progressive hints before revealing the solution
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
                aria-label="Practice question difficulty"
                className="w-full sm:flex-1 px-2.5 py-2 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <button
                type="button"
                onClick={handleGeneratePractice}
                disabled={quizLoading || retryCountdown > 0}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {quizLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <HelpCircle className="w-3.5 h-3.5" />}
                Generate Questions
              </button>
            </div>
          </div>

          {quizError && (
            <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{quizError}</span>
            </div>
          )}

          {quizLoading && (
            <div className="p-4 rounded-xl border border-purple-500/25 bg-purple-500/5 flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-purple-500 shrink-0" />
              <span>Generating practice questions and progressive hints...</span>
            </div>
          )}

          {!quizLoading && questions.length > 0 && (
            <div className="space-y-3">
              {questions.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isAnswered = chosen !== undefined;
                const isRevealed = Boolean(revealedAnswers[q.id]);
                const showSolution = isAnswered || isRevealed;
                const hintsShownCount = revealedHintsCount[q.id] ?? 0;
                const visibleHints = q.hints.slice(0, hintsShownCount);
                const extraHint = extraHints[q.id];
                const isLoadingExtraHint = Boolean(extraHintLoading[q.id]);

                return (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5"
                  >
                    <p className="font-medium text-slate-800 dark:text-slate-100 leading-snug">
                      {qIdx + 1}. {q.question}
                    </p>

                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = optIdx === q.correctIndex;
                        const isSelected = chosen === optIdx;
                        let btnStyle =
                          'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50';
                        if (showSolution) {
                          if (isCorrect) {
                            btnStyle =
                              'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                          } else if (isSelected) {
                            btnStyle =
                              'border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                          } else {
                            btnStyle =
                              'border-slate-200 dark:border-slate-800 opacity-55 text-slate-500 dark:text-slate-400';
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={showSolution}
                            onClick={() => handleChooseOption(q, optIdx)}
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {showSolution && isCorrect && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            )}
                            {showSolution && isSelected && !isCorrect && (
                              <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hint-First Controls (No Spoilers) */}
                    {!showSolution && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isLoadingExtraHint || retryCountdown > 0}
                          onClick={() => handleShowNextHint(q)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-[11px] font-medium disabled:opacity-50 transition-colors"
                        >
                          {isLoadingExtraHint ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Lightbulb className="w-3 h-3" />
                          )}
                          {hintsShownCount < q.hints.length
                            ? `Show Hint (${hintsShownCount}/${q.hints.length})`
                            : 'Ask AI Hint'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRevealAnswer(q.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-[11px] font-medium transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          Reveal Answer
                        </button>
                      </div>
                    )}

                    {/* Progressive Hints Display */}
                    {(visibleHints.length > 0 || extraHint) && (
                      <div className="space-y-1.5 pt-1">
                        {visibleHints.map((hint, hIdx) => (
                          <div
                            key={hIdx}
                            className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/8 text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed"
                          >
                            <span className="font-semibold">Hint {hIdx + 1}: </span>
                            {hint}
                          </div>
                        ))}
                        {extraHint && (
                          <div className="p-2.5 rounded-lg border border-amber-500/35 bg-amber-500/12 text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed space-y-1">
                            <div>
                              <span className="font-semibold">AI Tutor Hint: </span>
                              {extraHint.hint}
                            </div>
                            {extraHint.guidingQuestion && (
                              <div className="text-amber-700 dark:text-amber-300 italic">
                                Think about: {extraHint.guidingQuestion}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Answer Explanation (only shown once answered or explicitly revealed) */}
                    {showSolution && (
                      <div className="p-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          Explanation:{' '}
                        </span>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
