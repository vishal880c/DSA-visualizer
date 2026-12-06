import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Bookmark,
  Boxes,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  History,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Search,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { ModuleId } from '../../types/dsa';
import type {
  CompanyTag,
  McqDifficulty,
  McqMockResult,
  McqTopicId,
  McqUserProgress,
  PlacementMcq,
  VisualizerRef,
} from '../../types/mcq';
import { COMPANY_FILTERS, MCQ_TOPICS } from '../../data/mcq/meta';
import {
  applyCompletedQuizToProgress,
  buildPracticeSession,
  buildSimilarQuestionsSession,
  getTodayDateKey,
  loadAllTopics,
  loadTopicQuestions,
  scoreQuizAttempt,
  toggleMcqBookmark,
  type BuiltPracticeSession,
  type PracticeSessionRequest,
} from '../../data/mcq/loader';
import { McqQuizSession } from './McqQuizSession';
import { McqResultAnalysis } from './McqResultAnalysis';
import { McqQuestionExplorer } from './McqQuestionExplorer';
import { McqAiModal } from './McqAiModal';

type HubTab = 'hub' | 'explorer' | 'history';

interface PlacementPrepViewProps {
  progress: McqUserProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<McqUserProgress>>;
  onOpenNote: (noteId: string) => void;
  onOpenVisualizer: (moduleId: ModuleId, subOp?: string) => void;
  onRecordPracticeAnswers?: (totalAnswered: number, totalCorrect: number) => void;
}

export const PlacementPrepView: React.FC<PlacementPrepViewProps> = ({
  progress,
  onUpdateProgress,
  onOpenNote,
  onOpenVisualizer,
  onRecordPracticeAnswers,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('hub');

  // Configurator state for custom launchers
  const [selectedTopicId, setSelectedTopicId] = useState<McqTopicId>('arrays');
  const [topicDifficultyFilter, setTopicDifficultyFilter] = useState<'all' | McqDifficulty>('all');
  const [topicCount, setTopicCount] = useState<number>(25);
  const [selectedCompany, setSelectedCompany] = useState<CompanyTag>('TCS NQT');
  const [companyCount, setCompanyCount] = useState<number>(30);
  const [fullMockCount, setFullMockCount] = useState<number>(60);

  // Lazy-loading banner state
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Active Quiz or Post-Submit Result view
  const [activeSession, setActiveSession] = useState<BuiltPracticeSession | null>(null);
  const [activeResult, setActiveResult] = useState<{
    result: McqMockResult;
    questions: PlacementMcq[];
  } | null>(null);

  // AI Explanation Modal target
  const [aiModalTarget, setAiModalTarget] = useState<{
    question: PlacementMcq;
    userSelectedIndex?: number;
  } | null>(null);

  const todayKey = getTodayDateKey();
  const dailyDoneToday = progress.dailyCompletedDates.includes(todayKey);

  // Overall accuracy & weak/strong topic insights
  const diagnostics = useMemo(() => {
    let totalAttempted = 0;
    let totalCorrect = 0;
    const topicPerformance: Array<{
      id: McqTopicId;
      title: string;
      shortTitle: string;
      attempted: number;
      correct: number;
      accuracyPct: number;
    }> = [];

    for (const meta of MCQ_TOPICS) {
      const stat = progress.topicStats[meta.id];
      if (stat && stat.attempted > 0) {
        totalAttempted += stat.attempted;
        totalCorrect += stat.correct;
        topicPerformance.push({
          id: meta.id,
          title: meta.title,
          shortTitle: meta.shortTitle,
          attempted: stat.attempted,
          correct: stat.correct,
          accuracyPct: Math.round((stat.correct / stat.attempted) * 100),
        });
      }
    }

    const overallAccuracy =
      totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    const sortedAsc = [...topicPerformance].sort((a, b) => a.accuracyPct - b.accuracyPct);
    const sortedDesc = [...topicPerformance].sort((a, b) => b.accuracyPct - a.accuracyPct);

    return {
      solvedCount: progress.completedQuestionIds.length,
      overallAccuracy,
      weakTopics: sortedAsc.filter((t) => t.accuracyPct < 75).slice(0, 4),
      strongTopics: sortedDesc.filter((t) => t.accuracyPct >= 75).slice(0, 4),
    };
  }, [progress]);

  const handleOpenVisualizerRef = (ref: VisualizerRef) => {
    onOpenVisualizer(ref.moduleId, ref.subOp);
  };

  const handleToggleBookmark = (questionId: string) => {
    onUpdateProgress((prev) => toggleMcqBookmark(prev, questionId));
  };

  const startSession = async (req: PracticeSessionRequest) => {
    setActionNotice(null);
    setLoadingMsg('Preparing practice session...');
    try {
      let pool: PlacementMcq[];
      if (req.mode === 'topic' && req.topicId) {
        pool = await loadTopicQuestions(req.topicId);
      } else {
        pool = await loadAllTopics((loaded, total) => {
          setLoadingMsg(`Loading DSA question bank (${loaded}/${total} topics)...`);
        });
      }

      const built = buildPracticeSession(req, pool, progress);
      if (built.questions.length === 0) {
        setActionNotice(
          req.mode === 'wrong_answers'
            ? 'Your Wrong Answers queue is currently empty — great work!'
            : req.mode === 'bookmarked'
              ? 'No bookmarked questions yet. Save any question during a quiz or in the Question Explorer.'
              : 'No questions matched this filter combination.',
        );
        return;
      }
      setActiveResult(null);
      setActiveSession(built);
    } finally {
      setLoadingMsg(null);
    }
  };

  const handlePracticeSimilar = async (anchor: PlacementMcq) => {
    setActionNotice(null);
    setLoadingMsg(`Building similar drill on ${anchor.subtopic}...`);
    try {
      const topicPool = await loadTopicQuestions(anchor.topicId);
      const built = buildSimilarQuestionsSession(anchor, topicPool, 10);
      setActiveResult(null);
      setActiveSession(built);
    } finally {
      setLoadingMsg(null);
    }
  };

  const handleRetakeIncorrect = (incorrectQuestions: PlacementMcq[]) => {
    if (incorrectQuestions.length === 0) return;
    setActiveResult(null);
    setActiveSession({
      mode: 'wrong_answers',
      title: `Incorrect Questions Retry (${incorrectQuestions.length} Qs)`,
      questions: incorrectQuestions,
      suggestedMinutes: Math.max(10, Math.ceil(incorrectQuestions.length * 1.25)),
    });
  };

  const handleSubmitQuiz = (payload: {
    selectedAnswers: Record<string, number>;
    markedForReviewIds: string[];
    timeTakenSec: number;
  }) => {
    if (!activeSession) return;
    const result = scoreQuizAttempt({
      session: activeSession,
      selectedAnswers: payload.selectedAnswers,
      markedForReviewIds: payload.markedForReviewIds,
      timeTakenSec: payload.timeTakenSec,
    });
    const questions = activeSession.questions;
    onUpdateProgress((prev) => applyCompletedQuizToProgress(prev, result, questions));
    if (result.attempted > 0 && onRecordPracticeAnswers) {
      onRecordPracticeAnswers(result.attempted, result.correct);
    }
    setActiveSession(null);
    setActiveResult({ result, questions });
  };

  const handleOpenHistoryResult = async (mock: McqMockResult) => {
    setLoadingMsg('Loading questions for saved mock review...');
    try {
      const all = await loadAllTopics();
      const byId = new Map(all.map((q) => [q.id, q]));
      const reconstructed = mock.questionIds
        .map((id) => byId.get(id))
        .filter((q): q is PlacementMcq => Boolean(q));
      setActiveResult({ result: mock, questions: reconstructed });
    } finally {
      setLoadingMsg(null);
    }
  };

  // Active Quiz Mode View
  if (activeSession) {
    return (
      <McqQuizSession
        session={activeSession}
        bookmarkedIds={progress.bookmarkedQuestionIds}
        onToggleBookmark={handleToggleBookmark}
        onSubmitQuiz={handleSubmitQuiz}
        onExitSession={() => setActiveSession(null)}
      />
    );
  }

  // Post-Submission Result Analysis View
  if (activeResult) {
    return (
      <>
        <McqResultAnalysis
          result={activeResult.result}
          questions={activeResult.questions}
          bookmarkedIds={progress.bookmarkedQuestionIds}
          onToggleBookmark={handleToggleBookmark}
          onOpenNote={onOpenNote}
          onOpenVisualizer={handleOpenVisualizerRef}
          onExplainWithAi={(q, userChoice) =>
            setAiModalTarget({ question: q, userSelectedIndex: userChoice })
          }
          onPracticeSimilar={handlePracticeSimilar}
          onRetakeIncorrect={handleRetakeIncorrect}
          onBackToHub={() => setActiveResult(null)}
        />
        <McqAiModal
          question={aiModalTarget?.question ?? null}
          userSelectedIndex={aiModalTarget?.userSelectedIndex}
          onClose={() => setAiModalTarget(null)}
          onOpenNote={onOpenNote}
          onOpenVisualizer={handleOpenVisualizerRef}
        />
      </>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-3.5 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        {/* Hero Header */}
        <header className="p-4 sm:p-6 rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-white via-slate-50 to-cyan-50/50 dark:from-[#0b1124] dark:via-[#0d1630] dark:to-[#111738] shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              <ClipboardCheck className="w-4 h-4" />
              DSA Placement Preparation &amp; MCQ Practice
            </div>
            <h1 className="font-display font-bold text-xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              1,600 Placement-Ready MCQs Across 16 DSA Topics
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              100 curated questions per topic (40 Easy · 35 Medium · 25 Hard), company-style mock
              patterns, daily streak drills, full performance analytics, and direct links to DSA
              Notes, 3D Visualizers, and AI explanations.
            </p>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('hub')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'hub'
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              Practice Hub
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('explorer')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'explorer'
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Question Bank (1,600)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Mock History ({progress.mockHistory.length})
            </button>
          </div>
        </header>

        {/* Loading / Notice Banners */}
        {loadingMsg && (
          <div className="p-3.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 flex items-center gap-2.5 text-xs font-medium text-cyan-700 dark:text-cyan-300">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{loadingMsg}</span>
          </div>
        )}

        {actionNotice && (
          <div className="p-3.5 rounded-xl border border-amber-500/35 bg-amber-500/10 flex items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{actionNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-[11px] font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: PLACEMENT PRACTICE HUB */}
        {activeTab === 'hub' && (
          <div className="space-y-6">
            {/* KPI Progress Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/80 dark:bg-[#0b1124]/80">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Questions Solved
                </div>
                <div className="mt-1 font-display font-bold text-xl text-cyan-600 dark:text-cyan-400 tabular-nums">
                  {diagnostics.solvedCount}{' '}
                  <span className="text-xs font-normal text-slate-500">/ 1,600</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/80 dark:bg-[#0b1124]/80">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Overall Accuracy
                </div>
                <div className="mt-1 font-display font-bold text-xl text-purple-600 dark:text-purple-400 tabular-nums">
                  {diagnostics.overallAccuracy}%
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/80 dark:bg-[#0b1124]/80">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Daily Streak
                </div>
                <div className="mt-1 font-display font-bold text-xl text-amber-600 dark:text-amber-400 tabular-nums flex items-center gap-1.5">
                  <Flame className="w-4 h-4 shrink-0" />
                  {progress.currentStreak}d
                  <span className="text-[11px] font-normal text-slate-500">
                    (Best {progress.longestStreak}d)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void startSession({ mode: 'wrong_answers' })}
                className="p-4 rounded-xl border border-rose-500/25 bg-white/80 dark:bg-[#0b1124]/80 text-left hover:border-rose-500/50 transition-colors"
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>Wrong Queue</span>
                  <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
                </div>
                <div className="mt-1 font-display font-bold text-xl text-rose-600 dark:text-rose-400 tabular-nums">
                  {progress.wrongQuestionIds.length}
                </div>
              </button>

              <button
                type="button"
                onClick={() => void startSession({ mode: 'bookmarked' })}
                className="p-4 rounded-xl border border-purple-500/25 bg-white/80 dark:bg-[#0b1124]/80 text-left hover:border-purple-500/50 transition-colors col-span-2 sm:col-span-1"
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <span>Bookmarked</span>
                  <Bookmark className="w-3.5 h-3.5 text-purple-500" />
                </div>
                <div className="mt-1 font-display font-bold text-xl text-purple-600 dark:text-purple-400 tabular-nums">
                  {progress.bookmarkedQuestionIds.length}
                </div>
              </button>
            </div>

            {/* Primary Practice Mode Launchers */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {/* 1. Daily 20 Challenge */}
              <div className="p-5 rounded-2xl border border-amber-500/30 bg-white/85 dark:bg-[#0b1124]/85 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <CalendarCheck className="w-4 h-4" />
                      Daily 20 Challenge
                    </span>
                    {dailyDoneToday && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed Today
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    Today’s Mixed Placement Set
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Deterministic daily 20-question mix (8 Easy, 7 Medium, 5 Hard) across all 16
                    topics to build your placement streak.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={Boolean(loadingMsg)}
                  onClick={() => void startSession({ mode: 'daily_20' })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white disabled:opacity-50 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  {dailyDoneToday ? 'Replay Today’s 20 Qs' : 'Start Daily 20'}
                </button>
              </div>

              {/* 2. Full Placement Mock */}
              <div className="p-5 rounded-2xl border border-cyan-500/30 bg-white/85 dark:bg-[#0b1124]/85 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                    <Award className="w-4 h-4" />
                    Full DSA Placement Mock
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    Balanced 16-Topic Mock Exam
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Simulates campus technical screening rounds with 40% Easy, 35% Medium, and 25%
                    Hard distribution.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={fullMockCount}
                    onChange={(e) => setFullMockCount(Number(e.target.value))}
                    aria-label="Full mock question count"
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100"
                  >
                    <option value={40}>40 Qs</option>
                    <option value={60}>60 Qs</option>
                    <option value={100}>100 Qs</option>
                  </select>
                  <button
                    type="button"
                    disabled={Boolean(loadingMsg)}
                    onClick={() => void startSession({ mode: 'full_mock', count: fullMockCount })}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Launch Mock Test
                  </button>
                </div>
              </div>

              {/* 3. Company-Style Pattern Practice */}
              <div className="p-5 rounded-2xl border border-purple-500/30 bg-white/85 dark:bg-[#0b1124]/85 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400">
                    <Building2 className="w-4 h-4" />
                    Company-Style Practice
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    Target Recruitment Patterns
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Original pattern-inspired questions (not official or previous-year company papers).
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedCompany}
                      onChange={(e) => setSelectedCompany(e.target.value as CompanyTag)}
                      aria-label="Select company pattern"
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100"
                    >
                      {COMPANY_FILTERS.map((c) => (
                        <option key={c.tag} value={c.tag}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={companyCount}
                      onChange={(e) => setCompanyCount(Number(e.target.value))}
                      aria-label="Company quiz question count"
                      className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
                    >
                      <option value={20}>20 Qs</option>
                      <option value={30}>30 Qs</option>
                      <option value={50}>50 Qs</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(loadingMsg)}
                    onClick={() =>
                      void startSession({
                        mode: 'company',
                        companyFilter: selectedCompany,
                        count: companyCount,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start {selectedCompany} Drill
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Topic & Difficulty Launchers + Revision Drills */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Custom Topic Practice Builder */}
              <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-500" />
                      Custom Topic Practice Builder
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Pick any of the 16 DSA topics, difficulty tier, and question count (up to 100)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Topic
                    </label>
                    <select
                      value={selectedTopicId}
                      onChange={(e) => setSelectedTopicId(e.target.value as McqTopicId)}
                      aria-label="Choose practice topic"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
                    >
                      {MCQ_TOPICS.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.order}. {t.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={topicDifficultyFilter}
                      onChange={(e) =>
                        setTopicDifficultyFilter(e.target.value as 'all' | McqDifficulty)
                      }
                      aria-label="Choose difficulty"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
                    >
                      <option value="all">Mixed (40E / 35M / 25H)</option>
                      <option value="easy">Easy (40)</option>
                      <option value="medium">Medium (35)</option>
                      <option value="hard">Hard (25)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Length
                    </label>
                    <select
                      value={topicCount}
                      onChange={(e) => setTopicCount(Number(e.target.value))}
                      aria-label="Choose question count"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
                    >
                      <option value={15}>15 Questions</option>
                      <option value={25}>25 Questions</option>
                      <option value={50}>50 Questions</option>
                      <option value={100}>Full 100 Questions</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(loadingMsg)}
                      onClick={() => void startSession({ mode: 'easy', count: 30 })}
                      className="px-3 py-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                    >
                      Easy Mix (30 Qs)
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(loadingMsg)}
                      onClick={() => void startSession({ mode: 'medium', count: 30 })}
                      className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                    >
                      Medium Mix (30 Qs)
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(loadingMsg)}
                      onClick={() => void startSession({ mode: 'hard', count: 25 })}
                      className="px-3 py-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/20"
                    >
                      Hard Mix (25 Qs)
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={Boolean(loadingMsg)}
                    onClick={() =>
                      void startSession({
                        mode: 'topic',
                        topicId: selectedTopicId,
                        difficulty:
                          topicDifficultyFilter === 'all' ? undefined : topicDifficultyFilter,
                        count: topicCount,
                      })
                    }
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start Topic Quiz
                  </button>
                </div>
              </div>

              {/* Weak vs Strong Topics Diagnostic Card */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85 space-y-3">
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  Weak vs Strong Topics
                </h3>
                {diagnostics.weakTopics.length === 0 && diagnostics.strongTopics.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Complete at least one quiz to unlock personalized weak-topic and strong-topic
                    diagnostics.
                  </p>
                ) : (
                  <div className="space-y-3 text-xs">
                    {diagnostics.weakTopics.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <TrendingDown className="w-3.5 h-3.5" />
                          Needs Focus (&lt;75%)
                        </div>
                        {diagnostics.weakTopics.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-rose-500/8 border border-rose-500/20"
                          >
                            <span className="truncate pr-2 text-slate-800 dark:text-slate-200">
                              {t.shortTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void startSession({ mode: 'topic', topicId: t.id, count: 20 })
                              }
                              className="font-mono font-semibold text-rose-600 dark:text-rose-400 hover:underline shrink-0"
                            >
                              {t.accuracyPct}% · Drill
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {diagnostics.strongTopics.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          Strong Areas (≥75%)
                        </div>
                        {diagnostics.strongTopics.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-emerald-500/8 border border-emerald-500/20"
                          >
                            <span className="truncate pr-2 text-slate-800 dark:text-slate-200">
                              {t.shortTitle}
                            </span>
                            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                              {t.accuracyPct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 16-Topic Grid */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                    All 16 DSA Topics (100 MCQs Each)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Every topic includes 40 Easy, 35 Medium, and 25 Hard questions synced with Notes
                    and 3D Visualizers
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {MCQ_TOPICS.map((topic) => {
                  const stat = progress.topicStats[topic.id];
                  const acc =
                    stat && stat.attempted > 0
                      ? Math.round((stat.correct / stat.attempted) * 100)
                      : null;

                  return (
                    <div
                      key={topic.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b1124]/85 hover:border-cyan-500/45 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                            TOPIC {String(topic.order).padStart(2, '0')}
                          </span>
                          <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            100 Qs · 40E/35M/25H
                          </span>
                        </div>

                        <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                          {topic.title}
                        </h3>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {topic.subtopics.join(' · ')}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="text-slate-500 dark:text-slate-400">
                            {stat ? `${stat.attempted} attempts` : 'Not attempted'}
                          </span>
                          {acc !== null && (
                            <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                              {acc}% accuracy
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={Boolean(loadingMsg)}
                            onClick={() =>
                              void startSession({ mode: 'topic', topicId: topic.id, count: 25 })
                            }
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50"
                          >
                            <Play className="w-3 h-3" />
                            Practice 25
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenNote(topic.relatedNoteId)}
                            title="Read Concept Notes"
                            aria-label={`Read notes for ${topic.title}`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/50"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenVisualizerRef(topic.defaultVisualizer)}
                            title={topic.defaultVisualizer.label}
                            aria-label={`Visualize ${topic.title}`}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/50"
                          >
                            <Boxes className="w-3.5 h-3.5 text-purple-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: QUESTION EXPLORER */}
        {activeTab === 'explorer' && (
          <McqQuestionExplorer
            bookmarkedIds={progress.bookmarkedQuestionIds}
            completedIds={progress.completedQuestionIds}
            onToggleBookmark={handleToggleBookmark}
            onOpenNote={onOpenNote}
            onOpenVisualizer={handleOpenVisualizerRef}
            onExplainWithAi={(q) => setAiModalTarget({ question: q })}
            onPracticeSimilar={handlePracticeSimilar}
          />
        )}

        {/* TAB 3: MOCK HISTORY */}
        {activeTab === 'history' && (
          <section className="space-y-4">
            {progress.mockHistory.length === 0 ? (
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0b1124]/80 text-center space-y-2">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  No completed mock tests yet.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Launch a Topic Quiz, Daily 20, Company Drill, or Full Mock from the Practice Hub.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {progress.mockHistory.map((mock) => (
                  <div
                    key={mock.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b1124]/85 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono uppercase text-cyan-600 dark:text-cyan-400 font-semibold">
                          {mock.mode.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {new Date(mock.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                        {mock.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {mock.correct}/{mock.totalQuestions}
                        </span>
                        <span className="font-mono text-purple-600 dark:text-purple-400 font-semibold">
                          {mock.accuracyPct}%
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {Math.floor(mock.timeTakenSec / 60)}m {mock.timeTakenSec % 60}s
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(loadingMsg)}
                        onClick={() => void handleOpenHistoryResult(mock)}
                        className="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-semibold hover:bg-cyan-500/20"
                      >
                        Review Solutions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* AI Modal from Question Explorer */}
      <McqAiModal
        question={aiModalTarget?.question ?? null}
        userSelectedIndex={aiModalTarget?.userSelectedIndex}
        onClose={() => setAiModalTarget(null)}
        onOpenNote={onOpenNote}
        onOpenVisualizer={handleOpenVisualizerRef}
      />
    </div>
  );
};
