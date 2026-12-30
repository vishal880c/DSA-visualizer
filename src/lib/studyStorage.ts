import { ALL_DSA5000_SUMMARIES, getDsa5000Detail } from '../data/dsa5000';
import type { Dsa5000Summary, Dsa5000Tier } from '../types/dsa5000';
import type {
  ActivitySource,
  DailyActivityBucket,
  HeatmapCell,
  MockDifficultyMix,
  MockInterviewConfig,
  MockInterviewResult,
  MockProblemProgress,
  MockProblemScoreDetail,
  RevisionReminder,
  StreakMetrics,
  StudyStreakState,
} from '../types/studyTools';

const STREAK_KEY_PREFIX = 'dsa_study_streak_v1';
const MOCK_HISTORY_KEY_PREFIX = 'dsa_mock_history_v1';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getStreakStorageKey(uid?: string): string {
  return uid ? `${STREAK_KEY_PREFIX}_${uid}` : STREAK_KEY_PREFIX;
}

function getMockStorageKey(uid?: string): string {
  return uid ? `${MOCK_HISTORY_KEY_PREFIX}_${uid}` : MOCK_HISTORY_KEY_PREFIX;
}

function createStarterReminders(): RevisionReminder[] {
  const today = getTodayKey();
  return [
    {
      id: 'rem-starter-arrays',
      title: 'Two Pointers & Sliding Window patterns',
      topic: 'Arrays & Strings',
      dueDate: today,
      intervalDays: 3,
      completed: false,
      sourceModule: 'notes',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rem-starter-dp',
      title: 'Dynamic Programming memoization vs tabulation',
      topic: 'Dynamic Programming',
      dueDate: addDaysKey(today, 2),
      intervalDays: 5,
      completed: false,
      sourceModule: 'dsa-5000',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rem-starter-graphs',
      title: 'BFS vs DFS and Dijkstra shortest path',
      topic: 'Graphs',
      dueDate: addDaysKey(today, 4),
      intervalDays: 7,
      completed: false,
      sourceModule: 'notes',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createDefaultStreakState(): StudyStreakState {
  return {
    activityByDate: {},
    dailyGoal: 5,
    reminders: createStarterReminders(),
    lastUpdated: new Date().toISOString(),
  };
}

export function loadStreakState(uid?: string): StudyStreakState {
  try {
    const raw =
      localStorage.getItem(getStreakStorageKey(uid)) ??
      localStorage.getItem(STREAK_KEY_PREFIX);
    if (!raw) return createDefaultStreakState();
    const parsed = JSON.parse(raw) as Partial<StudyStreakState>;
    return {
      activityByDate:
        parsed.activityByDate && typeof parsed.activityByDate === 'object'
          ? parsed.activityByDate
          : {},
      dailyGoal:
        typeof parsed.dailyGoal === 'number' && parsed.dailyGoal >= 1 && parsed.dailyGoal <= 100
          ? Math.round(parsed.dailyGoal)
          : 5,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : createStarterReminders(),
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : new Date().toISOString(),
    };
  } catch {
    return createDefaultStreakState();
  }
}

export function saveStreakState(state: StudyStreakState, uid?: string): void {
  try {
    localStorage.setItem(getStreakStorageKey(uid), JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function appendActivityToState(
  prev: StudyStreakState,
  source: ActivitySource,
  amount = 1,
  dateKey = getTodayKey(),
): StudyStreakState {
  if (amount <= 0) return prev;
  const existing: DailyActivityBucket = prev.activityByDate[dateKey] ?? {
    total: 0,
    bySource: {},
  };
  const nextBucket: DailyActivityBucket = {
    total: existing.total + amount,
    bySource: {
      ...existing.bySource,
      [source]: (existing.bySource[source] ?? 0) + amount,
    },
  };
  return {
    ...prev,
    activityByDate: {
      ...prev.activityByDate,
      [dateKey]: nextBucket,
    },
    lastUpdated: new Date().toISOString(),
  };
}

function getHeatLevel(count: number, dailyGoal: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  const ratio = count / Math.max(1, dailyGoal);
  if (ratio < 0.4) return 1;
  if (ratio < 0.8) return 2;
  if (ratio < 1.2) return 3;
  return 4;
}

export function computeStreakMetrics(
  activityByDate: Record<string, DailyActivityBucket>,
  dailyGoal: number,
  weeksCount = 52,
): StreakMetrics {
  const todayKey = getTodayKey();
  const [ty, tm, td] = todayKey.split('-').map(Number);
  const todayDate = new Date(ty, (tm ?? 1) - 1, td ?? 1);

  // Align grid end to the Saturday of the current week
  const endDate = new Date(todayDate);
  const dayOfWeek = endDate.getDay(); // 0=Sun..6=Sat
  const daysToSaturday = 6 - dayOfWeek;
  endDate.setDate(endDate.getDate() + daysToSaturday);

  const totalDays = weeksCount * 7;
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (totalDays - 1));

  const weeks: HeatmapCell[][] = [];
  const monthLabels: Array<{ label: string; weekIndex: number }> = [];
  let prevMonth = -1;

  let activeDays = 0;
  let totalActivities = 0;

  for (let w = 0; w < weeksCount; w++) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + w * 7 + d);
      const y = cellDate.getFullYear();
      const m = cellDate.getMonth();
      const day = cellDate.getDate();
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      if (d === 0 && m !== prevMonth) {
        monthLabels.push({ label: MONTH_NAMES[m] ?? '', weekIndex: w });
        prevMonth = m;
      }

      const isFuture = cellDate.getTime() > todayDate.getTime();
      const bucket = activityByDate[key];
      const count = isFuture ? 0 : bucket?.total ?? 0;

      if (count > 0) {
        activeDays += 1;
        totalActivities += count;
      }

      col.push({
        date: key,
        count,
        level: getHeatLevel(count, dailyGoal),
        bySource: bucket?.bySource ?? {},
        isToday: key === todayKey,
        isFuture,
      });
    }
    weeks.push(col);
  }

  // Current streak (counting back from today, or yesterday if today is still 0)
  let currentStreak = 0;
  let cursor = todayKey;
  if ((activityByDate[cursor]?.total ?? 0) === 0) {
    cursor = addDaysKey(cursor, -1);
  }
  while ((activityByDate[cursor]?.total ?? 0) > 0) {
    currentStreak += 1;
    cursor = addDaysKey(cursor, -1);
  }

  // Longest streak across all recorded dates
  const activeSortedKeys = Object.entries(activityByDate)
    .filter(([, b]) => b.total > 0)
    .map(([k]) => k)
    .sort();

  let longestStreak = 0;
  let running = 0;
  let prevKey = '';
  for (const key of activeSortedKeys) {
    if (prevKey && addDaysKey(prevKey, 1) === key) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevKey = key;
  }

  const todayCount = activityByDate[todayKey]?.total ?? 0;
  const goalPct = Math.min(100, Math.round((todayCount / Math.max(1, dailyGoal)) * 100));

  return {
    currentStreak,
    longestStreak,
    activeDays,
    totalActivities,
    todayCount,
    goalPct,
    weeks,
    monthLabels,
  };
}

// ============================================================
// Timed Mock Interview & Coding Contest Helpers
// ============================================================

export function getTierBasePoints(tier: Dsa5000Tier): number {
  switch (tier) {
    case 'Easy':
      return 100;
    case 'Medium':
      return 200;
    case 'Hard':
      return 350;
    case 'Advanced':
      return 450;
  }
}

export function getTierTargetSeconds(tier: Dsa5000Tier): number {
  switch (tier) {
    case 'Easy':
      return 10 * 60;
    case 'Medium':
      return 18 * 60;
    case 'Hard':
      return 25 * 60;
    case 'Advanced':
      return 30 * 60;
  }
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTierBlueprint(mix: MockDifficultyMix, count: number): Dsa5000Tier[] {
  if (count === 1) {
    return [mix === 'warmup' ? 'Easy' : mix === 'boss' ? 'Hard' : 'Medium'];
  }
  const patterns: Record<MockDifficultyMix, Dsa5000Tier[]> = {
    balanced: ['Easy', 'Medium', 'Hard', 'Medium', 'Easy', 'Advanced'],
    warmup: ['Easy', 'Easy', 'Medium', 'Medium', 'Easy', 'Medium'],
    placement: ['Medium', 'Medium', 'Hard', 'Hard', 'Medium', 'Hard'],
    boss: ['Medium', 'Hard', 'Advanced', 'Hard', 'Advanced', 'Advanced'],
  };
  return Array.from({ length: count }, (_, idx) => patterns[mix][idx % patterns[mix].length]);
}

export function generateMockProblemSet(config: MockInterviewConfig): MockProblemProgress[] {
  const pool =
    config.category === 'All'
      ? ALL_DSA5000_SUMMARIES
      : ALL_DSA5000_SUMMARIES.filter((q) => q.category === config.category);

  const fallbackPool = pool.length >= config.problemCount ? pool : ALL_DSA5000_SUMMARIES;
  const byTier: Record<Dsa5000Tier, Dsa5000Summary[]> = {
    Easy: shuffle(fallbackPool.filter((q) => q.tier === 'Easy')),
    Medium: shuffle(fallbackPool.filter((q) => q.tier === 'Medium')),
    Hard: shuffle(fallbackPool.filter((q) => q.tier === 'Hard')),
    Advanced: shuffle(fallbackPool.filter((q) => q.tier === 'Advanced')),
  };

  const blueprint = getTierBlueprint(config.difficultyMix, config.problemCount);
  const picked: Dsa5000Summary[] = [];
  const usedIds = new Set<string>();

  for (const targetTier of blueprint) {
    const exactMatch = byTier[targetTier].find((q) => !usedIds.has(q.id));
    if (exactMatch) {
      picked.push(exactMatch);
      usedIds.add(exactMatch.id);
      continue;
    }
    const anyMatch = shuffle(fallbackPool).find((q) => !usedIds.has(q.id));
    if (anyMatch) {
      picked.push(anyMatch);
      usedIds.add(anyMatch.id);
    }
  }

  return picked.map((summary, idx) => {
    const detail = getDsa5000Detail(summary);
    return {
      summary,
      status: idx === 0 ? 'attempted' : 'unvisited',
      hintsRevealed: 0,
      timeSpentSec: 0,
      code: detail.starterCode[config.language],
      approachNotes: '',
      confidence: 2,
    };
  });
}

export function computeMockScoreResult(
  config: MockInterviewConfig,
  problems: MockProblemProgress[],
  elapsedSec: number,
): MockInterviewResult {
  const details: MockProblemScoreDetail[] = problems.map((p) => {
    const basePoints = getTierBasePoints(p.summary.tier);
    const maxPoints = basePoints + 25; // includes speed bonus
    const hintPenalty = p.hintsRevealed * 20;
    let earnedPoints = 0;
    let speedBonus = 0;

    if (p.status === 'solved') {
      const target = getTierTargetSeconds(p.summary.tier);
      if (p.timeSpentSec > 0 && p.timeSpentSec <= target) {
        speedBonus = 25;
      }
      earnedPoints = Math.max(Math.round(basePoints * 0.35), basePoints - hintPenalty + speedBonus);
    } else if (p.status === 'attempted') {
      earnedPoints = Math.max(0, Math.round(basePoints * 0.2) - Math.round(hintPenalty * 0.5));
    }

    return {
      id: p.summary.id,
      number: p.summary.number,
      title: p.summary.title,
      tier: p.summary.tier,
      category: p.summary.category,
      pattern: p.summary.pattern,
      status: p.status,
      timeSpentSec: p.timeSpentSec,
      hintsRevealed: p.hintsRevealed,
      basePoints,
      hintPenalty,
      speedBonus,
      earnedPoints,
      maxPoints,
    };
  });

  const earnedScore = details.reduce((acc, d) => acc + d.earnedPoints, 0);
  const maxScore = Math.max(1, details.reduce((acc, d) => acc + d.maxPoints, 0));
  const scorePct = Math.min(100, Math.round((earnedScore / maxScore) * 100));
  const totalSolved = details.filter((d) => d.status === 'solved').length;
  const totalAttempted = details.filter((d) => d.status === 'attempted').length;
  const totalHintsUsed = details.reduce((acc, d) => acc + d.hintsRevealed, 0);
  const totalHintPenalty = details.reduce((acc, d) => acc + d.hintPenalty, 0);

  let gradeLabel = 'Keep Practicing';
  if (scorePct >= 88) gradeLabel = 'Hire Signal';
  else if (scorePct >= 72) gradeLabel = 'Strong Performance';
  else if (scorePct >= 52) gradeLabel = 'Solid Progress';
  else if (scorePct >= 30) gradeLabel = 'Needs Revision';

  return {
    id: `mock-${Date.now()}`,
    completedAt: new Date().toISOString(),
    title: config.title,
    presetId: config.presetId,
    difficultyMix: config.difficultyMix,
    category: config.category,
    language: config.language,
    durationSec: config.durationMin * 60,
    elapsedSec,
    totalSolved,
    totalAttempted,
    totalProblems: problems.length,
    totalHintsUsed,
    totalHintPenalty,
    earnedScore,
    maxScore,
    scorePct,
    gradeLabel,
    problemDetails: details,
    problemSummaries: problems.map((p) => p.summary),
  };
}

export function loadMockHistory(uid?: string): MockInterviewResult[] {
  try {
    const raw =
      localStorage.getItem(getMockStorageKey(uid)) ??
      localStorage.getItem(MOCK_HISTORY_KEY_PREFIX);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MockInterviewResult[]) : [];
  } catch {
    return [];
  }
}

export function saveMockHistory(history: MockInterviewResult[], uid?: string): void {
  try {
    localStorage.setItem(getMockStorageKey(uid), JSON.stringify(history.slice(0, 30)));
  } catch {
    // ignore storage quota errors
  }
}
