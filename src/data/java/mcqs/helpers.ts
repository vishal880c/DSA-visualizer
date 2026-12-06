import type {
  CompactJavaMcqRow,
  JavaCourseProgress,
  JavaMcqQuestion,
  JavaModuleId,
} from '../../../types/java';
import { JAVA_MODULE_MAP } from '../meta';

export const JAVA_PROGRESS_STORAGE_KEY = 'dsa_java_course_progress';

export function buildJavaMcqs(
  moduleId: JavaModuleId,
  rows: readonly CompactJavaMcqRow[],
): JavaMcqQuestion[] {
  const mod = JAVA_MODULE_MAP[moduleId];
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

export function computeStreaksFromDates(dates: readonly string[]): {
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

export const DEFAULT_JAVA_PROGRESS: JavaCourseProgress = {
  completedModuleIds: [],
  bookmarkedModuleIds: [],
  recentModuleIds: ['java-intro'],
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

export function loadLocalJavaProgress(): JavaCourseProgress {
  if (typeof window === 'undefined') return DEFAULT_JAVA_PROGRESS;
  try {
    const raw = window.localStorage.getItem(JAVA_PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_JAVA_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<JavaCourseProgress>;
    const dates = Array.isArray(parsed.dailyStudyDates)
      ? parsed.dailyStudyDates.filter((d): d is string => typeof d === 'string')
      : [];
    const streaks = computeStreaksFromDates(dates);
    return {
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? (parsed.completedModuleIds as JavaModuleId[])
        : [],
      bookmarkedModuleIds: Array.isArray(parsed.bookmarkedModuleIds)
        ? (parsed.bookmarkedModuleIds as JavaModuleId[])
        : [],
      recentModuleIds:
        Array.isArray(parsed.recentModuleIds) && parsed.recentModuleIds.length > 0
          ? (parsed.recentModuleIds as JavaModuleId[])
          : ['java-intro'],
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
    return DEFAULT_JAVA_PROGRESS;
  }
}

export function saveLocalJavaProgress(progress: JavaCourseProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JAVA_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function withTodayStudyLogged(progress: JavaCourseProgress): JavaCourseProgress {
  const today = getTodayIsoDate();
  if (progress.dailyStudyDates.includes(today)) {
    return progress;
  }
  const updatedDates = [...progress.dailyStudyDates, today].slice(-365);
  const streaks = computeStreaksFromDates(updatedDates);
  return {
    ...progress,
    dailyStudyDates: updatedDates,
    currentStreak: streaks.currentStreak,
    longestStreak: Math.max(progress.longestStreak, streaks.longestStreak),
  };
}
