import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Eye,
  Flame,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  SquareTerminal,
  Timer,
  Trophy,
} from 'lucide-react';
import { DSA5000_CATEGORIES, getDsa5000Detail } from '../../data/dsa5000';
import type { ModuleId } from '../../types/dsa';
import type {
  MockDifficultyMix,
  MockInterviewConfig,
  MockInterviewResult,
  MockLanguage,
  MockPresetId,
  MockProblemProgress,
  MockProblemStatus,
} from '../../types/studyTools';
import {
  computeMockScoreResult,
  formatDuration,
  generateMockProblemSet,
} from '../../lib/studyStorage';

interface MockInterviewViewProps {
  history: MockInterviewResult[];
  onCompleteMock: (result: MockInterviewResult) => void;
  onOpenInTerminal: (payload: {
    id: string;
    title: string;
    subtitle: string;
    language: 'java' | 'cpp' | 'python' | 'js';
    code: string;
  }) => void;
  onNavigateModule: (id: ModuleId) => void;
}

const PRESETS: Array<{
  id: MockPresetId;
  title: string;
  durationMin: number;
  problemCount: number;
  description: string;
}> = [
  {
    id: 'sprint-30',
    title: 'Quick Sprint',
    durationMin: 30,
    problemCount: 2,
    description: '2 focused problems to sharpen speed and clarity before class or work.',
  },
  {
    id: 'interview-45',
    title: 'Mock Interview',
    durationMin: 45,
    problemCount: 3,
    description: 'Classic 45-minute technical screen with Easy, Medium, and Hard mix.',
  },
  {
    id: 'contest-60',
    title: 'Placement Contest',
    durationMin: 60,
    problemCount: 4,
    description: 'Full 60-minute online assessment format with weighted scoring.',
  },
  {
    id: 'custom',
    title: 'Custom Session',
    durationMin: 50,
    problemCount: 3,
    description: 'Choose your own duration (15–120 min) and problem count (1–6).',
  },
];

const MIX_OPTIONS: Array<{ id: MockDifficultyMix; label: string; detail: string }> = [
  { id: 'balanced', label: 'Balanced Mix', detail: 'Easy, Medium & Hard' },
  { id: 'warmup', label: 'Warmup', detail: 'Mostly Easy & Medium' },
  { id: 'placement', label: 'Placement', detail: 'Medium & Hard focus' },
  { id: 'boss', label: 'Advanced Boss', detail: 'Hard & Advanced CP' },
];

const LANG_OPTIONS: Array<{ id: MockLanguage; label: string }> = [
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
  { id: 'js', label: 'JavaScript' },
];

function getStatusLabel(status: MockProblemStatus): string {
  if (status === 'solved') return 'Solved';
  if (status === 'attempted') return 'Attempted';
  return 'Unvisited';
}

export const MockInterviewView: React.FC<MockInterviewViewProps> = ({
  history,
  onCompleteMock,
  onOpenInTerminal,
  onNavigateModule,
}) => {
  const [phase, setPhase] = useState<'setup' | 'live' | 'report'>('setup');

  // Setup state
  const [presetId, setPresetId] = useState<MockPresetId>('interview-45');
  const [customMinutes, setCustomMinutes] = useState(50);
  const [customCount, setCustomCount] = useState(3);
  const [difficultyMix, setDifficultyMix] = useState<MockDifficultyMix>('balanced');
  const [category, setCategory] = useState('All');
  const [language, setLanguage] = useState<MockLanguage>('java');

  // Live session state
  const [activeConfig, setActiveConfig] = useState<MockInterviewConfig | null>(null);
  const [problems, setProblems] = useState<MockProblemProgress[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(45 * 60);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Report state
  const [activeReport, setActiveReport] = useState<MockInterviewResult | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [reviewLang, setReviewLang] = useState<MockLanguage>('java');

  const finishSession = (config: MockInterviewConfig, currentProblems: MockProblemProgress[], elapsed: number) => {
    const result = computeMockScoreResult(config, currentProblems, elapsed);
    setActiveReport(result);
    setReviewLang(config.language);
    setExpandedReviewId(result.problemDetails[0]?.id ?? null);
    setPhase('report');
    setIsPaused(false);
    onCompleteMock(result);
  };

  // Countdown timer ticking every second while live and unpaused
  useEffect(() => {
    if (phase !== 'live' || isPaused || !activeConfig) return;
    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
      setElapsedSec((prev) => prev + 1);
      setProblems((prev) =>
        prev.map((p, idx) =>
          idx === activeIdx ? { ...p, timeSpentSec: p.timeSpentSec + 1 } : p,
        ),
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, isPaused, activeIdx, activeConfig]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (phase === 'live' && remainingSec === 0 && activeConfig && problems.length > 0) {
      finishSession(activeConfig, problems, elapsedSec);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, phase]);

  const activeProblem = problems[activeIdx];
  const activeDetail = useMemo(
    () => (activeProblem ? getDsa5000Detail(activeProblem.summary) : null),
    [activeProblem],
  );

  const solvedCount = problems.filter((p) => p.status === 'solved').length;
  const isTimeLow = phase === 'live' && remainingSec <= 5 * 60;

  const handleStartSession = () => {
    const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1];
    const durationMin = presetId === 'custom' ? Math.max(15, Math.min(120, customMinutes)) : preset.durationMin;
    const problemCount = presetId === 'custom' ? Math.max(1, Math.min(6, customCount)) : preset.problemCount;

    const config: MockInterviewConfig = {
      presetId,
      title: preset.title,
      durationMin,
      problemCount,
      difficultyMix,
      category,
      language,
    };

    const generated = generateMockProblemSet(config);
    setActiveConfig(config);
    setProblems(generated);
    setActiveIdx(0);
    setRemainingSec(durationMin * 60);
    setElapsedSec(0);
    setIsPaused(false);
    setPhase('live');
  };

  const handleSelectProblemTab = (idx: number) => {
    setActiveIdx(idx);
    setProblems((prev) =>
      prev.map((p, i) =>
        i === idx && p.status === 'unvisited' ? { ...p, status: 'attempted' } : p,
      ),
    );
  };

  const handleUpdateProblem = (idx: number, patch: Partial<MockProblemProgress>) => {
    setProblems((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const handleRevealHint = () => {
    if (!activeProblem || activeProblem.hintsRevealed >= 3) return;
    handleUpdateProblem(activeIdx, { hintsRevealed: activeProblem.hintsRevealed + 1 });
  };

  const handleChangeLiveLanguage = (nextLang: MockLanguage) => {
    if (!activeConfig || !activeProblem || !activeDetail) return;
    setActiveConfig({ ...activeConfig, language: nextLang });
    const confirmStarter = activeProblem.code.trim() === '' || activeProblem.code === activeDetail.starterCode[activeConfig.language];
    if (confirmStarter) {
      handleUpdateProblem(activeIdx, { code: activeDetail.starterCode[nextLang] });
    }
  };

  const handleOpenPastReport = (res: MockInterviewResult) => {
    setActiveReport(res);
    setReviewLang(res.language);
    setExpandedReviewId(res.problemDetails[0]?.id ?? null);
    setPhase('report');
  };

  // ============================================================
  // Phase 1: Setup Hub
  // ============================================================
  if (phase === 'setup') {
    const selectedPreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1];
    const displayMin = presetId === 'custom' ? customMinutes : selectedPreset.durationMin;
    const displayCount = presetId === 'custom' ? customCount : selectedPreset.problemCount;

    return (
      <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-8 pb-24 sm:pb-10 space-y-6">
        <section className="anim-fade-up flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-cyan-400">
              Interview Simulation
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#090909] dark:text-white leading-tight">
              Timed Mock Interview &amp; Contest Mode
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B] dark:text-slate-400 max-w-2xl">
              Practice under realistic 45–60 minute pressure with a shuffled Easy/Medium/Hard set
              from the 5,000 DSA Bank, live countdown timer, and a detailed post-session score report.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateModule('streak')}
            className="interactive-lift min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900/70 text-[#18181B] dark:text-slate-100 hover:border-[#090909]/35 whitespace-nowrap shrink-0"
          >
            <Flame className="w-4 h-4 text-[#2563EB] dark:text-cyan-400" />
            Study Streak
          </button>
        </section>

        {/* Configuration Card */}
        <section className="anim-fade-up rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] p-5 sm:p-6 lg:p-8 space-y-6">
          {/* Format Presets */}
          <div className="space-y-3">
            <h2 className="font-display text-sm sm:text-base font-semibold text-[#090909] dark:text-white">
              1. Choose Session Format
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {PRESETS.map((preset) => {
                const active = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPresetId(preset.id)}
                    className={`interactive-press text-left rounded-xl p-4 border transition-colors space-y-1.5 ${
                      active
                        ? 'border-[#090909] bg-[#F7F8FA] ring-1 ring-[#090909]/10 dark:border-cyan-500 dark:bg-cyan-500/10'
                        : 'border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-[#090909]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#090909] dark:text-white">
                        {preset.title}
                      </span>
                      <span className="text-xs font-mono font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
                        {preset.id === 'custom' ? `${customMinutes}m` : `${preset.durationMin}m`}
                      </span>
                    </div>
                    <p className="text-xs text-[#71717A] dark:text-slate-400 leading-relaxed">
                      {preset.description}
                    </p>
                    <p className="pt-1 text-[11px] font-mono tabular-nums text-[#52525B] dark:text-slate-300">
                      {preset.id === 'custom' ? `${customCount} problems` : `${preset.problemCount} problems`}
                    </p>
                  </button>
                );
              })}
            </div>

            {presetId === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <label className="space-y-1.5 text-xs text-[#52525B] dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Duration (minutes)</span>
                    <span className="font-mono font-semibold tabular-nums text-[#090909] dark:text-white">
                      {customMinutes} min
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={120}
                    step={5}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </label>

                <label className="space-y-1.5 text-xs text-[#52525B] dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Problem Count</span>
                    <span className="font-mono font-semibold tabular-nums text-[#090909] dark:text-white">
                      {customCount} {customCount === 1 ? 'problem' : 'problems'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={customCount}
                    onChange={(e) => setCustomCount(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Difficulty Mix & Filters */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-[#E5E7EB] dark:border-slate-800/80">
            <div className="lg:col-span-6 space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-[#090909] dark:text-white">
                2. Difficulty Mix
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {MIX_OPTIONS.map((opt) => {
                  const active = difficultyMix === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDifficultyMix(opt.id)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                        active
                          ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-600 dark:border-cyan-500'
                          : 'bg-white dark:bg-slate-900/60 text-[#18181B] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#090909]/35'
                      }`}
                    >
                      <div className="text-xs font-semibold">{opt.label}</div>
                      <div className={`text-[11px] ${active ? 'text-white/75' : 'text-[#71717A] dark:text-slate-400'}`}>
                        {opt.detail}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <label htmlFor="mock-category" className="block font-display text-sm font-semibold text-[#090909] dark:text-white">
                3. Topic Focus
              </label>
              <select
                id="mock-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-[#090909] dark:text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Categories (Random)</option>
                {DSA5000_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 space-y-2.5">
              <span className="block font-display text-sm font-semibold text-[#090909] dark:text-white">
                4. Code Language
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {LANG_OPTIONS.map((l) => {
                  const active = language === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setLanguage(l.id)}
                      className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white dark:bg-slate-900/60 text-[#18181B] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB]/50'
                      }`}
                    >
                      {l.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Launch Bar */}
          <div className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#52525B] dark:text-slate-400">
              Ready: <span className="font-semibold text-[#090909] dark:text-white">{selectedPreset.title}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{displayMin} min</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{displayCount} problems</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>-20 pts per hint revealed</span>
            </div>

            <button
              type="button"
              onClick={handleStartSession}
              className="interactive-lift min-h-[46px] inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full text-sm font-medium bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap"
            >
              <Timer className="w-4 h-4" />
              Start Timed Session
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Past Attempts History */}
        <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800/80 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
              Past Mock Sessions
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
              {history.length} saved
            </span>
          </div>

          {history.length === 0 ? (
            <div className="p-8 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#090909] dark:text-white">
                No completed mock interviews yet.
              </p>
              <p className="text-xs text-[#71717A] dark:text-slate-400">
                Complete your first timed session above to unlock score tracking and review history.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-transparent text-[#71717A] dark:text-slate-400">
                    <th className="py-3 px-5 font-medium">Session</th>
                    <th className="py-3 px-4 font-medium">Solved</th>
                    <th className="py-3 px-4 font-medium">Score</th>
                    <th className="py-3 px-4 font-medium">Time Used</th>
                    <th className="py-3 px-4 font-medium">Rating</th>
                    <th className="py-3 px-5 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] dark:divide-slate-800/70">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F7F8FA] dark:hover:bg-slate-800/35">
                      <td className="py-3 px-5">
                        <div className="font-semibold text-[#090909] dark:text-white">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#71717A] dark:text-slate-400">
                          {new Date(item.completedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {' · '}
                          {item.category}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#18181B] dark:text-slate-200">
                        {item.totalSolved}/{item.totalProblems}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
                        {item.earnedScore}/{item.maxScore} ({item.scorePct}%)
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[#52525B] dark:text-slate-300">
                        {formatDuration(item.elapsedSec)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#18181B] dark:text-slate-200">
                        {item.gradeLabel}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenPastReport(item)}
                          className="text-xs font-semibold text-[#2563EB] dark:text-cyan-400 hover:underline whitespace-nowrap"
                        >
                          View Report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  // ============================================================
  // Phase 2: Live Timed Workspace
  // ============================================================
  if (phase === 'live' && activeConfig && activeProblem && activeDetail) {
    return (
      <div className="h-full flex flex-col overflow-hidden bg-[#F7F8FA] dark:bg-[#050816]">
        {/* Sticky Contest Topbar */}
        <div className="shrink-0 border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090909] px-3.5 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-sm font-semibold tabular-nums border ${
                isTimeLow
                  ? 'border-rose-500/50 bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                  : 'border-[#E5E7EB] dark:border-zinc-700 bg-[#F7F8FA] dark:bg-zinc-900 text-[#090909] dark:text-white'
              }`}
            >
              {isTimeLow ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <Clock className="w-4 h-4 shrink-0" />}
              {formatDuration(remainingSec)}
            </div>
            <button
              type="button"
              onClick={() => setIsPaused((v) => !v)}
              aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E7EB] dark:border-zinc-700 text-xs font-medium text-[#18181B] dark:text-slate-200 hover:border-[#090909]/40"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
            <span className="hidden md:inline text-xs text-[#71717A] dark:text-slate-400 truncate">
              {activeConfig.title} · <span className="font-mono tabular-nums">{solvedCount}/{problems.length}</span> solved
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => finishSession(activeConfig, problems, elapsedSec)}
              className="interactive-press min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Finish &amp; Score
            </button>
          </div>
        </div>

        {/* Problem Tabs Bar */}
        <div className="shrink-0 border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#0c0c0e] px-3.5 sm:px-5 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {problems.map((p, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={p.summary.id}
                type="button"
                onClick={() => handleSelectProblemTab(idx)}
                className={`min-h-[36px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#090909] text-white border-[#090909] dark:bg-zinc-100 dark:text-zinc-900 dark:border-white'
                    : 'bg-white dark:bg-zinc-900 text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-800 hover:border-[#090909]/35'
                }`}
              >
                <span className="font-mono font-semibold">P{idx + 1}</span>
                <span>{p.summary.tier}</span>
                {p.status === 'solved' && (
                  <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-emerald-400 dark:text-emerald-600' : 'text-emerald-600 dark:text-emerald-400'}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* 2-Column Live Contest Split */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Problem Statement & Hints */}
          <div className="lg:col-span-6 lg:overflow-y-auto p-4 sm:p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24]">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] dark:text-slate-400">
                <span className="font-mono font-semibold text-[#2563EB] dark:text-cyan-400">
                  #{activeProblem.summary.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeProblem.summary.tier}</span>
                <span aria-hidden="true">·</span>
                <span>{activeProblem.summary.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{formatDuration(activeProblem.timeSpentSec)} spent</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#090909] dark:text-white">
                {activeProblem.summary.title}
              </h2>
              <p className="text-xs text-[#52525B] dark:text-slate-400">
                Pattern: {activeProblem.summary.pattern} · Target {activeProblem.summary.timeComplexity} time, {activeProblem.summary.spaceComplexity} space
              </p>
            </div>

            <p className="text-sm text-[#18181B] dark:text-slate-200 leading-relaxed whitespace-pre-line">
              {activeDetail.description}
            </p>

            {/* Sample Cases */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Sample Test Cases
              </h3>
              <div className="space-y-2">
                {activeDetail.sampleCases.slice(0, 2).map((sc, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-zinc-900/60 p-3.5 text-xs font-mono space-y-1"
                  >
                    <div>
                      <span className="text-[#71717A]">Input: </span>
                      <span className="text-[#090909] dark:text-white">{sc.input}</span>
                    </div>
                    <div>
                      <span className="text-[#71717A]">Output: </span>
                      <span className="text-[#2563EB] dark:text-cyan-400 font-semibold">{sc.output}</span>
                    </div>
                    <p className="font-sans text-[#52525B] dark:text-slate-400 pt-0.5">
                      {sc.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Constraints */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                Constraints
              </h3>
              <ul className="list-disc pl-5 text-xs font-mono text-[#52525B] dark:text-slate-300 space-y-1">
                {activeDetail.constraints.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>

            {/* Progressive Hints */}
            <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#090909] dark:text-white">
                  <Lightbulb className="w-3.5 h-3.5 text-[#2563EB] dark:text-amber-400" />
                  Hints ({activeProblem.hintsRevealed}/3 revealed)
                </h3>
                {activeProblem.hintsRevealed < 3 && (
                  <button
                    type="button"
                    onClick={handleRevealHint}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-cyan-400 hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Reveal Next Hint (-20 pts)
                  </button>
                )}
              </div>

              {activeProblem.hintsRevealed > 0 ? (
                <div className="space-y-2">
                  {activeDetail.hints.slice(0, activeProblem.hintsRevealed).map((hint, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-zinc-900/60 p-3 text-xs text-[#18181B] dark:text-slate-200 leading-relaxed"
                    >
                      <span className="font-semibold text-[#2563EB] dark:text-cyan-400 mr-1.5">
                        Hint {idx + 1}:
                      </span>
                      {hint}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  No hints revealed yet. Solve without hints for maximum score.
                </p>
              )}
            </div>
          </div>

          {/* Right: Code Scratchpad & Status Controls */}
          <div className="lg:col-span-6 lg:overflow-y-auto p-4 sm:p-6 space-y-4 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {LANG_OPTIONS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => handleChangeLiveLanguage(l.id)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      activeConfig.language === l.id
                        ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-600 dark:border-cyan-500'
                        : 'bg-white dark:bg-zinc-900 text-[#52525B] dark:text-slate-300 border-[#E5E7EB] dark:border-zinc-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenInTerminal({
                    id: activeProblem.summary.id,
                    title: activeProblem.summary.title,
                    subtitle: `Mock Contest · ${activeProblem.summary.tier} · ${activeProblem.summary.category}`,
                    language: activeConfig.language,
                    code: activeProblem.code,
                  })
                }
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#18181B] dark:text-slate-200 hover:border-[#2563EB]/60"
              >
                <SquareTerminal className="w-3.5 h-3.5" />
                Open in Terminal
              </button>
            </div>

            <div className="flex-1 min-h-[260px] flex flex-col rounded-2xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090909] overflow-hidden">
              <div className="px-4 py-2 border-b border-[#E5E7EB] dark:border-zinc-800 flex items-center justify-between text-[11px] text-[#71717A] dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Code2 className="w-3.5 h-3.5" />
                  Solution Scratchpad ({activeConfig.language.toUpperCase()})
                </span>
                <button
                  type="button"
                  onClick={() => handleUpdateProblem(activeIdx, { code: activeDetail.starterCode[activeConfig.language] })}
                  className="hover:text-[#090909] dark:hover:text-white"
                >
                  Reset Starter
                </button>
              </div>
              <textarea
                value={activeProblem.code}
                onChange={(e) => handleUpdateProblem(activeIdx, { code: e.target.value })}
                spellCheck={false}
                aria-label="Solution code editor"
                className="flex-1 min-h-[220px] w-full p-4 bg-transparent font-mono text-xs sm:text-[13px] leading-relaxed text-[#090909] dark:text-slate-100 focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mock-approach" className="text-xs font-semibold text-[#090909] dark:text-white">
                Approach &amp; Complexity Notes
              </label>
              <textarea
                id="mock-approach"
                value={activeProblem.approachNotes}
                onChange={(e) => handleUpdateProblem(activeIdx, { approachNotes: e.target.value })}
                placeholder="Write your intuition, edge cases, and time/space analysis..."
                rows={3}
                className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-zinc-800 bg-white dark:bg-[#090909] text-xs sm:text-sm text-[#090909] dark:text-slate-100 placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateProblem(activeIdx, { status: 'attempted' })}
                  className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    activeProblem.status === 'attempted'
                      ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:text-cyan-300'
                      : 'border-[#E5E7EB] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#18181B] dark:text-slate-200'
                  }`}
                >
                  Mark Attempted
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateProblem(activeIdx, { status: 'solved' })}
                  className={`min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    activeProblem.status === 'solved'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {activeProblem.status === 'solved' ? 'Marked Solved' : 'Mark Solved'}
                </button>
              </div>

              {activeIdx < problems.length - 1 ? (
                <button
                  type="button"
                  onClick={() => handleSelectProblemTab(activeIdx + 1)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border border-[#E5E7EB] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#090909] dark:text-white"
                >
                  Next Problem
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishSession(activeConfig, problems, elapsedSec)}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#2563EB] hover:bg-[#1d4ed8] text-white"
                >
                  Submit Contest
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // Phase 3: Detailed Score Report
  // ============================================================
  if (phase === 'report' && activeReport) {
    const avgSec = activeReport.totalProblems > 0
      ? Math.round(activeReport.elapsedSec / activeReport.totalProblems)
      : 0;

    return (
      <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-8 pb-24 sm:pb-10 space-y-6">
        {/* Top Score Summary Banner */}
        <section className="anim-fade-up rounded-3xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24] overflow-hidden">
          <div className="p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-cyan-400">
                <Trophy className="w-3.5 h-3.5" />
                <span>Detailed Score Report · {activeReport.title}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.04em] text-[#090909] dark:text-white leading-tight">
                {activeReport.gradeLabel}
              </h1>
              <p className="text-xs sm:text-sm text-[#52525B] dark:text-slate-400">
                Completed on{' '}
                {new Date(activeReport.completedAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                · {activeReport.category} · {activeReport.language.toUpperCase()}
              </p>
            </div>

            <div className="flex items-center gap-6 shrink-0">
              <div>
                <div className="font-display text-4xl sm:text-5xl font-semibold tabular-nums tracking-[-0.04em] text-[#090909] dark:text-white">
                  {activeReport.scorePct}%
                </div>
                <div className="text-xs font-mono tabular-nums text-[#2563EB] dark:text-cyan-400 font-semibold">
                  {activeReport.earnedScore} / {activeReport.maxScore} pts
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC]/70 dark:bg-zinc-950/40 px-6 sm:px-8 lg:px-10 py-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <p className="text-xs text-[#71717A] dark:text-slate-400">Solved</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#090909] dark:text-white">
                {activeReport.totalSolved}/{activeReport.totalProblems}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#71717A] dark:text-slate-400">Total Time</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#090909] dark:text-white">
                {formatDuration(activeReport.elapsedSec)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#71717A] dark:text-slate-400">Avg / Problem</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#090909] dark:text-white">
                {formatDuration(avgSec)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#71717A] dark:text-slate-400">Hint Penalty</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
                -{activeReport.totalHintPenalty} pts
              </p>
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="interactive-lift min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500"
          >
            <RotateCcw className="w-4 h-4" />
            New Mock Interview
          </button>
          <button
            type="button"
            onClick={() => onNavigateModule('streak')}
            className="interactive-lift min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#090909] dark:text-white"
          >
            <Flame className="w-4 h-4 text-[#2563EB] dark:text-cyan-400" />
            View Study Streak
          </button>
        </div>

        {/* Per-Problem Breakdown & Solutions */}
        <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-[#090909] dark:text-white">
              Problem Breakdown &amp; Optimal Solutions
            </h2>
            <div className="flex items-center gap-1">
              {LANG_OPTIONS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setReviewLang(l.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                    reviewLang === l.id
                      ? 'bg-[#090909] text-white dark:bg-cyan-600'
                      : 'text-[#71717A] hover:text-[#090909] dark:hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
            {activeReport.problemDetails.map((d, idx) => {
              const isExpanded = expandedReviewId === d.id;
              const summary = activeReport.problemSummaries.find((s) => s.id === d.id);
              const detail = summary ? getDsa5000Detail(summary) : null;

              return (
                <div key={d.id} className="p-5 space-y-4">
                  <button
                    type="button"
                    onClick={() => setExpandedReviewId(isExpanded ? null : d.id)}
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] dark:text-slate-400">
                        <span className="font-mono font-semibold text-[#090909] dark:text-white">
                          P{idx + 1} · #{d.number}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{d.tier}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getStatusLabel(d.status)}</span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-[#090909] dark:text-white">
                        {d.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums">
                      <span className="text-[#52525B] dark:text-slate-300">
                        {formatDuration(d.timeSpentSec)}
                      </span>
                      <span className="text-[#2563EB] dark:text-cyan-400 font-semibold">
                        {d.earnedPoints}/{d.maxPoints} pts
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[#71717A]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#71717A]" />
                      )}
                    </div>
                  </button>

                  {isExpanded && detail && (
                    <div className="anim-fade-up space-y-4 pt-3 border-t border-[#E5E7EB] dark:border-slate-800/80">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                        <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-zinc-900/50 p-4 space-y-1.5">
                          <div className="font-semibold text-[#090909] dark:text-white">
                            Optimal Strategy
                          </div>
                          <p className="text-[#52525B] dark:text-slate-300">
                            {detail.fivePointAnalysis.optimalApproach}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-zinc-900/50 p-4 space-y-1.5">
                          <div className="font-semibold text-[#090909] dark:text-white">
                            Complexity Proof
                          </div>
                          <p className="text-[#52525B] dark:text-slate-300">
                            {detail.fivePointAnalysis.complexityProof}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#E5E7EB] dark:border-zinc-800 bg-[#090909] text-zinc-100 overflow-hidden">
                        <div className="px-4 py-2 border-b border-zinc-800 text-[11px] font-mono text-zinc-400">
                          Reference Solution ({reviewLang.toUpperCase()})
                        </div>
                        <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto">
                          <code>{detail.code[reviewLang]}</code>
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return null;
};
