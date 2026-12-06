import type {
  CompactPythonMcqRow,
  PythonCourseProgress,
  PythonMcqQuestion,
  PythonModuleId,
} from '../../../types/python';
import { PYTHON_MODULE_MAP } from '../meta';

export const PYTHON_PROGRESS_STORAGE_KEY = 'dsa_python_course_progress';

export function buildPythonMcqs(
  moduleId: PythonModuleId,
  rows: readonly CompactPythonMcqRow[],
): PythonMcqQuestion[] {
  const mod = PYTHON_MODULE_MAP[moduleId];
  return rows.map((row, idx) => ({
    id: `${moduleId}-mcq-${String(idx + 1).padStart(3, '0')}`,
    moduleId,
    moduleTitle: mod.title,
    subtopic: row[1],
    difficulty: row[0],
    companyTags: [...row[2]],
    question: row[3],
    options: [row[4][0], row[4][1], row[4][2], row[4][3]],
    correctIndex: row[5],
    explanation: row[6],
  }));
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computePythonStreaksFromDates(dates: readonly string[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (dates.length === 0) return { currentStreak: 0, longestStreak: 0 };
  const sorted = Array.from(new Set(dates)).sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${sorted[i]}T00:00:00Z`).getTime();
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  const today = getTodayIsoDate();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const lastDate = sorted[sorted.length - 1];
  let current = 0;
  if (lastDate === today || lastDate === yesterday) {
    current = 1;
    for (let i = sorted.length - 1; i > 0; i -= 1) {
      const prev = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
      const curr = new Date(`${sorted[i]}T00:00:00Z`).getTime();
      if (Math.round((curr - prev) / 86400000) === 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

export const DEFAULT_PYTHON_PROGRESS: PythonCourseProgress = {
  completedModuleIds: [],
  bookmarkedModuleIds: [],
  recentModuleIds: ['py-intro'],
  solvedProblemIds: [],
  mcqCompletedIds: [],
  mcqWrongIds: [],
  mcqModuleStats: {},
  quizTotalAnswered: 0,
  quizTotalCorrect: 0,
  dailyGoalMinutes: 30,
  dailyStudyDates: [],
  currentStreak: 0,
  longestStreak: 0,
};

export function loadLocalPythonProgress(): PythonCourseProgress {
  if (typeof window === 'undefined') return DEFAULT_PYTHON_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PYTHON_PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PYTHON_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PythonCourseProgress>;
    const dates = Array.isArray(parsed.dailyStudyDates)
      ? parsed.dailyStudyDates.filter((d): d is string => typeof d === 'string')
      : [];
    const streaks = computePythonStreaksFromDates(dates);
    return {
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? (parsed.completedModuleIds as PythonModuleId[])
        : [],
      bookmarkedModuleIds: Array.isArray(parsed.bookmarkedModuleIds)
        ? (parsed.bookmarkedModuleIds as PythonModuleId[])
        : [],
      recentModuleIds:
        Array.isArray(parsed.recentModuleIds) && parsed.recentModuleIds.length > 0
          ? (parsed.recentModuleIds as PythonModuleId[])
          : ['py-intro'],
      solvedProblemIds: Array.isArray(parsed.solvedProblemIds) ? parsed.solvedProblemIds : [],
      mcqCompletedIds: Array.isArray(parsed.mcqCompletedIds) ? parsed.mcqCompletedIds : [],
      mcqWrongIds: Array.isArray(parsed.mcqWrongIds) ? parsed.mcqWrongIds : [],
      mcqModuleStats:
        parsed.mcqModuleStats && typeof parsed.mcqModuleStats === 'object'
          ? parsed.mcqModuleStats
          : {},
      quizTotalAnswered:
        typeof parsed.quizTotalAnswered === 'number' ? parsed.quizTotalAnswered : 0,
      quizTotalCorrect:
        typeof parsed.quizTotalCorrect === 'number' ? parsed.quizTotalCorrect : 0,
      dailyGoalMinutes:
        typeof parsed.dailyGoalMinutes === 'number' ? parsed.dailyGoalMinutes : 30,
      dailyStudyDates: dates,
      currentStreak: Math.max(streaks.currentStreak, parsed.currentStreak ?? 0),
      longestStreak: Math.max(streaks.longestStreak, parsed.longestStreak ?? 0),
    };
  } catch {
    return DEFAULT_PYTHON_PROGRESS;
  }
}

export function saveLocalPythonProgress(progress: PythonCourseProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PYTHON_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function withTodayPythonStudyLogged(
  progress: PythonCourseProgress,
): PythonCourseProgress {
  const today = getTodayIsoDate();
  if (progress.dailyStudyDates.includes(today)) {
    return progress;
  }
  const updatedDates = [...progress.dailyStudyDates, today].slice(-365);
  const streaks = computePythonStreaksFromDates(updatedDates);
  return {
    ...progress,
    dailyStudyDates: updatedDates,
    currentStreak: streaks.currentStreak,
    longestStreak: Math.max(progress.longestStreak, streaks.longestStreak),
  };
}
