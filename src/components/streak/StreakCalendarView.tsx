import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  Clock,
  Flame,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  Trophy,
  Bell,
  ArrowUpRight,
} from 'lucide-react';
import type { ModuleId } from '../../types/dsa';
import type {
  ActivitySource,
  HeatmapCell,
  RevisionReminder,
  StudyStreakState,
} from '../../types/studyTools';
import {
  addDaysKey,
  appendActivityToState,
  computeStreakMetrics,
  formatReadableDate,
  getTodayKey,
} from '../../lib/studyStorage';

interface StreakCalendarViewProps {
  streakState: StudyStreakState;
  onUpdateStreakState: React.Dispatch<React.SetStateAction<StudyStreakState>>;
  onNavigateModule: (id: ModuleId) => void;
  totalNotesCompleted: number;
  totalProblemsSolved: number;
  totalDsa5000Solved: number;
  totalLogicSolved: number;
}

const GOAL_PRESETS = [3, 5, 10, 15];

const SOURCE_LABELS: Record<ActivitySource, string> = {
  notes: 'Learning Notes',
  dsa5000: '5,000 DSA Bank',
  problems: 'Coding Problems',
  logic: 'Logic Questions',
  mcq: 'Placement MCQs',
  mock: 'Mock Interviews',
  manual: 'Manual Logs',
};

const QUICK_SUGGESTIONS = [
  { title: 'Sliding Window & Prefix Sum review', topic: 'Arrays', days: 1, module: 'notes' as ModuleId },
  { title: 'Binary Search on Answer problems', topic: 'Searching', days: 2, module: 'dsa-5000' as ModuleId },
  { title: 'Recursion & Backtracking dry runs', topic: 'Backtracking', days: 3, module: 'logic-questions' as ModuleId },
  { title: 'Tree Traversals & LCA recap', topic: 'Trees', days: 5, module: 'notes' as ModuleId },
];

function getCellClass(level: 0 | 1 | 2 | 3 | 4, isFuture: boolean): string {
  if (isFuture) {
    return 'bg-transparent border border-dashed border-[#E5E7EB]/70 dark:border-zinc-800/60';
  }
  switch (level) {
    case 0:
      return 'bg-[#EBEDF0] dark:bg-zinc-900 border border-black/[0.03] dark:border-white/[0.04]';
    case 1:
      return 'bg-[#BFDBFE] dark:bg-[#1e3a8a]/70';
    case 2:
      return 'bg-[#60A5FA] dark:bg-[#1d4ed8]/85';
    case 3:
      return 'bg-[#2563EB] dark:bg-[#3b82f6]';
    case 4:
      return 'bg-[#090909] dark:bg-[#93c5fd]';
  }
}

export const StreakCalendarView: React.FC<StreakCalendarViewProps> = ({
  streakState,
  onUpdateStreakState,
  onNavigateModule,
  totalNotesCompleted,
  totalProblemsSolved,
  totalDsa5000Solved,
  totalLogicSolved,
}) => {
  const todayKey = getTodayKey();
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);
  const [reminderFilter, setReminderFilter] = useState<'due' | 'upcoming' | 'completed' | 'all'>('due');
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('DSA Revision');
  const [newDueDays, setNewDueDays] = useState<number>(1);
  const [formOpen, setFormOpen] = useState(false);

  const metrics = useMemo(
    () => computeStreakMetrics(streakState.activityByDate, streakState.dailyGoal, 52),
    [streakState.activityByDate, streakState.dailyGoal],
  );

  const todayBucket = streakState.activityByDate[todayKey] ?? { total: 0, bySource: {} };

  const activeCellInfo: HeatmapCell = useMemo(() => {
    if (selectedCell) return selectedCell;
    return {
      date: todayKey,
      count: todayBucket.total,
      level: metrics.goalPct >= 120 ? 4 : metrics.goalPct >= 80 ? 3 : metrics.goalPct >= 40 ? 2 : todayBucket.total > 0 ? 1 : 0,
      bySource: todayBucket.bySource,
      isToday: true,
      isFuture: false,
    };
  }, [selectedCell, todayKey, todayBucket, metrics.goalPct]);

  const filteredReminders = useMemo(() => {
    const sorted = [...streakState.reminders].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    if (reminderFilter === 'due') return sorted.filter((r) => !r.completed && r.dueDate <= todayKey);
    if (reminderFilter === 'upcoming') return sorted.filter((r) => !r.completed && r.dueDate > todayKey);
    if (reminderFilter === 'completed') return sorted.filter((r) => r.completed);
    return sorted;
  }, [streakState.reminders, reminderFilter, todayKey]);

  const dueCount = streakState.reminders.filter((r) => !r.completed && r.dueDate <= todayKey).length;
  const upcomingCount = streakState.reminders.filter((r) => !r.completed && r.dueDate > todayKey).length;
  const completedCount = streakState.reminders.filter((r) => r.completed).length;

  const handleLogPractice = (source: ActivitySource = 'manual', amount = 1) => {
    onUpdateStreakState((prev) => appendActivityToState(prev, source, amount));
  };

  const handleSetDailyGoal = (goal: number) => {
    onUpdateStreakState((prev) => ({
      ...prev,
      dailyGoal: goal,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const item: RevisionReminder = {
      id: `rem-${Date.now()}`,
      title: trimmed,
      topic: newTopic.trim() || 'DSA',
      dueDate: addDaysKey(todayKey, newDueDays),
      intervalDays: Math.max(1, newDueDays),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: [item, ...prev.reminders],
      lastUpdated: new Date().toISOString(),
    }));
    setNewTitle('');
    setNewDueDays(1);
    setFormOpen(false);
  };

  const handleQuickAddSuggestion = (s: (typeof QUICK_SUGGESTIONS)[number]) => {
    const item: RevisionReminder = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: s.title,
      topic: s.topic,
      dueDate: addDaysKey(todayKey, s.days),
      intervalDays: s.days,
      completed: false,
      sourceModule: s.module,
      createdAt: new Date().toISOString(),
    };
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: [item, ...prev.reminders],
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleCompleteReminder = (reminder: RevisionReminder) => {
    onUpdateStreakState((prev) => {
      const updated = prev.reminders.map((r) =>
        r.id === reminder.id
          ? { ...r, completed: true, lastRevisedAt: new Date().toISOString() }
          : r,
      );
      return appendActivityToState(
        { ...prev, reminders: updated, lastUpdated: new Date().toISOString() },
        'notes',
        1,
      );
    });
  };

  const handleScheduleNextCycle = (reminder: RevisionReminder) => {
    const nextInterval = Math.min(30, Math.max(2, reminder.intervalDays * 2));
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === reminder.id
          ? {
              ...r,
              completed: false,
              intervalDays: nextInterval,
              dueDate: addDaysKey(todayKey, nextInterval),
            }
          : r,
      ),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleSnoozeReminder = (reminderId: string, days: number) => {
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === reminderId ? { ...r, dueDate: addDaysKey(todayKey, days) } : r,
      ),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const handleDeleteReminder = (reminderId: string) => {
    onUpdateStreakState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== reminderId),
      lastUpdated: new Date().toISOString(),
    }));
  };

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-8 pb-24 sm:pb-10 space-y-6">
      {/* Header */}
      <section className="anim-fade-up flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-cyan-400">
            Consistency &amp; Retention
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.035em] text-[#090909] dark:text-white leading-tight">
            Daily Study Streak &amp; Heatmap
          </h1>
          <p className="text-xs sm:text-sm text-[#52525B] dark:text-slate-400 max-w-2xl">
            Track your yearly coding activity, hit daily solving targets, and keep spaced-repetition
            revision reminders on schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleLogPractice('manual', 1)}
            className="interactive-lift min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-medium bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Log +1 Practice
          </button>
          <button
            type="button"
            onClick={() => onNavigateModule('mock-interview')}
            className="interactive-lift min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900/70 text-[#18181B] dark:text-slate-100 hover:border-[#090909]/35 dark:hover:border-cyan-400/50 whitespace-nowrap"
          >
            Timed Mock
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4-Column Metric Strip */}
      <section className="anim-fade-up rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB] dark:divide-slate-800/80">
        <div className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#71717A] dark:text-slate-400">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-[#2563EB] dark:text-cyan-400" />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[#090909] dark:text-white">
            {metrics.currentStreak}
            <span className="ml-1.5 text-sm font-normal text-[#71717A] dark:text-slate-400">
              {metrics.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="text-[11px] text-[#71717A] dark:text-slate-400">
            {metrics.currentStreak > 0 ? 'Keep the chain alive today' : 'Log 1 item to start'}
          </p>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#71717A] dark:text-slate-400">
            <span>Longest Streak</span>
            <Trophy className="w-4 h-4 text-[#18181B] dark:text-amber-400" />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[#090909] dark:text-white">
            {metrics.longestStreak}
            <span className="ml-1.5 text-sm font-normal text-[#71717A] dark:text-slate-400">
              {metrics.longestStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
          <p className="text-[11px] text-[#71717A] dark:text-slate-400">
            Personal consistency record
          </p>
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#71717A] dark:text-slate-400">
            <span>Today&apos;s Target</span>
            <Target className="w-4 h-4 text-[#2563EB] dark:text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl sm:text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[#090909] dark:text-white">
              {metrics.todayCount}
              <span className="text-lg font-medium text-[#A1A1AA] dark:text-slate-500">
                /{streakState.dailyGoal}
              </span>
            </span>
            <span className="text-xs font-mono font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
              {metrics.goalPct}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563EB] dark:bg-cyan-400 transition-all duration-300"
              style={{ width: `${metrics.goalPct}%` }}
            />
          </div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#71717A] dark:text-slate-400">
            <span>Active Days (1 yr)</span>
            <CalendarDays className="w-4 h-4 text-[#18181B] dark:text-emerald-400" />
          </div>
          <div className="font-display text-3xl sm:text-4xl font-semibold tabular-nums tracking-[-0.03em] text-[#090909] dark:text-white">
            {metrics.activeDays}
          </div>
          <p className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-slate-400">
            {metrics.totalActivities} logged activities total
          </p>
        </div>
      </section>

      {/* GitHub-Style 52-Week Activity Heatmap */}
      <section className="anim-fade-up rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
              Yearly Activity Heatmap
            </h2>
            <p className="text-xs text-[#71717A] dark:text-slate-400">
              Every solved question, note, quiz, and mock interview updates your calendar automatically.
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] dark:text-slate-400 shrink-0">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className={`w-3 h-3 rounded-[3px] ${getCellClass(lvl, false)}`}
                aria-hidden="true"
              />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Scrollable Grid */}
        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-max">
            {/* Month Labels */}
            <div className="flex pl-8 mb-1.5 text-[10px] font-medium text-[#71717A] dark:text-slate-400">
              {metrics.weeks.map((_, wIdx) => {
                const labelObj = metrics.monthLabels.find((m) => m.weekIndex === wIdx);
                return (
                  <div key={wIdx} className="w-[14px] mr-[3px] shrink-0 overflow-visible whitespace-nowrap">
                    {labelObj ? labelObj.label : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex items-start gap-2">
              {/* Weekday Labels */}
              <div className="flex flex-col gap-[3px] w-6 shrink-0 text-[10px] text-[#71717A] dark:text-slate-500 font-medium">
                <span className="h-[14px] leading-[14px] opacity-0">S</span>
                <span className="h-[14px] leading-[14px]">Mon</span>
                <span className="h-[14px] leading-[14px] opacity-0">T</span>
                <span className="h-[14px] leading-[14px]">Wed</span>
                <span className="h-[14px] leading-[14px] opacity-0">T</span>
                <span className="h-[14px] leading-[14px]">Fri</span>
                <span className="h-[14px] leading-[14px] opacity-0">S</span>
              </div>

              {/* Week Columns */}
              <div className="flex gap-[3px]" role="grid" aria-label="52-week study activity heatmap">
                {metrics.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((cell) => {
                      const isSelected = selectedCell?.date === cell.date;
                      return (
                        <button
                          key={cell.date}
                          type="button"
                          disabled={cell.isFuture}
                          onClick={() => setSelectedCell(cell)}
                          onMouseEnter={() => !cell.isFuture && setSelectedCell(cell)}
                          title={`${formatReadableDate(cell.date)} — ${cell.count} activities`}
                          aria-label={`${formatReadableDate(cell.date)}: ${cell.count} activities`}
                          className={`w-[14px] h-[14px] rounded-[3px] transition-transform duration-150 ${getCellClass(cell.level, cell.isFuture)} ${
                            cell.isFuture
                              ? 'cursor-default'
                              : 'cursor-pointer hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#2563EB]'
                          } ${
                            isSelected || cell.isToday
                              ? 'ring-1 ring-[#090909] dark:ring-white ring-offset-1 ring-offset-white dark:ring-offset-[#090f24]'
                              : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Day Details Bar */}
        <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#18181B] dark:text-slate-200">
            <span className="font-semibold">{formatReadableDate(activeCellInfo.date)}</span>
            <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
            <span className="font-mono font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
              {activeCellInfo.count} {activeCellInfo.count === 1 ? 'activity' : 'activities'}
            </span>
            {activeCellInfo.isToday && (
              <>
                <span className="text-[#A1A1AA]" aria-hidden="true">·</span>
                <span className="text-[#71717A] dark:text-slate-400">Today</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#71717A] dark:text-slate-400">
            {Object.entries(activeCellInfo.bySource).length > 0 ? (
              Object.entries(activeCellInfo.bySource).map(([src, count]) => (
                <span key={src} className="font-mono tabular-nums">
                  {SOURCE_LABELS[src as ActivitySource] ?? src}: {count}
                </span>
              ))
            ) : (
              <span>No recorded items on this date</span>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Split: Daily Goal Config + Revision Reminders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Daily Target Controls & Lifetime Totals */}
        <section className="xl:col-span-4 rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
              Daily Target Tracker
            </h2>
            <p className="text-xs text-[#71717A] dark:text-slate-400">
              Choose how many problems, notes, or quiz logs count as a complete study day.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {GOAL_PRESETS.map((goal) => {
              const active = streakState.dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => handleSetDailyGoal(goal)}
                  className={`interactive-press min-h-[42px] rounded-xl text-xs font-mono font-semibold tabular-nums border transition-colors ${
                    active
                      ? 'bg-[#090909] text-white border-[#090909] dark:bg-cyan-600 dark:border-cyan-500'
                      : 'bg-white dark:bg-slate-900/70 text-[#18181B] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#090909]/40'
                  }`}
                >
                  {goal}/day
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[#E5E7EB] dark:border-slate-800/80">
            <p className="text-xs font-semibold text-[#090909] dark:text-white">
              Cumulative Progress
            </p>
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800/70 text-xs">
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#52525B] dark:text-slate-400">Notes completed</span>
                <span className="font-mono font-semibold tabular-nums text-[#090909] dark:text-white">
                  {totalNotesCompleted}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#52525B] dark:text-slate-400">5,000 DSA Bank solved</span>
                <span className="font-mono font-semibold tabular-nums text-[#2563EB] dark:text-cyan-400">
                  {totalDsa5000Solved}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#52525B] dark:text-slate-400">Coding problems solved</span>
                <span className="font-mono font-semibold tabular-nums text-[#090909] dark:text-white">
                  {totalProblemsSolved}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[#52525B] dark:text-slate-400">Logic questions solved</span>
                <span className="font-mono font-semibold tabular-nums text-[#090909] dark:text-white">
                  {totalLogicSolved}
                </span>
              </div>
            </div>
          </div>

          {/* Suggested Quick Reminders */}
          <div className="space-y-2.5 pt-3 border-t border-[#E5E7EB] dark:border-slate-800/80">
            <p className="text-xs font-semibold text-[#090909] dark:text-white">
              Quick-Add Revision Topics
            </p>
            <div className="space-y-1.5">
              {QUICK_SUGGESTIONS.map((s) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => handleQuickAddSuggestion(s)}
                  className="w-full text-left px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#FAFAFC] dark:bg-slate-900/50 hover:border-[#2563EB]/50 transition-colors flex items-center justify-between gap-2"
                >
                  <span className="text-xs text-[#18181B] dark:text-slate-200 truncate">
                    {s.title}
                  </span>
                  <span className="text-[11px] font-mono text-[#2563EB] dark:text-cyan-400 shrink-0">
                    +{s.days}d
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Revision Reminders Queue */}
        <section className="xl:col-span-8 rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#2563EB] dark:text-cyan-400 shrink-0" />
              <div>
                <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
                  Revision Reminders
                </h2>
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  Spaced-repetition queue for weak concepts and tricky problems
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFormOpen((v) => !v)}
              className="interactive-press min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#090909] text-white hover:bg-[#18181B] dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Reminder
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleAddReminder}
              className="anim-fade-up rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-[#FAFAFC] dark:bg-slate-900/60 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Topic or problem to revise (e.g. LRU Cache)"
                  className="sm:col-span-6 min-h-[40px] px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#090909] dark:text-white placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#2563EB]"
                />
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="Category"
                  className="sm:col-span-3 min-h-[40px] px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#090909] dark:text-white placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#2563EB]"
                />
                <select
                  value={newDueDays}
                  onChange={(e) => setNewDueDays(Number(e.target.value))}
                  aria-label="Reminder schedule"
                  className="sm:col-span-3 min-h-[40px] px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm text-[#090909] dark:text-white focus:outline-none focus:border-[#2563EB]"
                >
                  <option value={0}>Due Today</option>
                  <option value={1}>Tomorrow (+1d)</option>
                  <option value={3}>In 3 days</option>
                  <option value={7}>In 7 days</option>
                  <option value={14}>In 14 days</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#52525B] dark:text-slate-400 hover:text-[#090909] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#2563EB] hover:bg-[#1d4ed8] text-white"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          )}

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F2F4F7] dark:bg-slate-900/80 w-fit">
            {(
              [
                { id: 'due', label: `Due (${dueCount})` },
                { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
                { id: 'completed', label: `Done (${completedCount})` },
                { id: 'all', label: `All (${streakState.reminders.length})` },
              ] as const
            ).map((tab) => {
              const active = reminderFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReminderFilter(tab.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-[#090909] dark:text-white shadow-xs'
                      : 'text-[#52525B] dark:text-slate-400 hover:text-[#090909] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Reminder List */}
          {filteredReminders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-2">
              <p className="text-sm font-medium text-[#090909] dark:text-white">
                {reminderFilter === 'due'
                  ? 'All due revisions are cleared for today.'
                  : 'No reminders in this view yet.'}
              </p>
              <p className="text-xs text-[#71717A] dark:text-slate-400">
                Add a tricky topic or pick one from Quick-Add suggestions to schedule spaced repetition.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E7EB] dark:divide-slate-800/80">
              {filteredReminders.map((rem) => {
                const isOverdue = !rem.completed && rem.dueDate < todayKey;
                const isDueToday = !rem.completed && rem.dueDate === todayKey;
                return (
                  <li
                    key={rem.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            rem.completed
                              ? 'line-through text-[#A1A1AA] dark:text-slate-500'
                              : 'text-[#090909] dark:text-white'
                          }`}
                        >
                          {rem.title}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] dark:text-slate-400">
                        <span>{rem.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3 h-3" />
                          {isOverdue
                            ? `Overdue (${rem.dueDate})`
                            : isDueToday
                              ? 'Due today'
                              : rem.dueDate}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Cycle {rem.intervalDays}d</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {!rem.completed ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCompleteReminder(rem)}
                            className="interactive-press min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#090909] text-white hover:bg-[#18181B] dark:bg-cyan-600 dark:hover:bg-cyan-500"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Revised
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSnoozeReminder(rem.id, 1)}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-slate-700 text-[#52525B] dark:text-slate-300 hover:border-[#090909]/35"
                          >
                            +1d
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSnoozeReminder(rem.id, 3)}
                            className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-slate-700 text-[#52525B] dark:text-slate-300 hover:border-[#090909]/35"
                          >
                            +3d
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleScheduleNextCycle(rem)}
                          className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E5E7EB] dark:border-slate-700 text-[#18181B] dark:text-slate-200 hover:border-[#2563EB]/50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Re-queue (+{Math.min(30, Math.max(2, rem.intervalDays * 2))}d)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReminder(rem.id)}
                        aria-label={`Delete reminder ${rem.title}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#71717A] hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};
