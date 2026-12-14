import type { JsCourseProgress } from '../../types/javascript';

const STORAGE_PREFIX = 'dsa_js_full_course_progress_v1';

export const DEFAULT_JS_COURSE_PROGRESS: JsCourseProgress = {
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  recentChapterIds: ['js-ch01-variables-declarations'],
  solvedPracticeIds: [],
  mcqCompletedIds: [],
  mcqWrongIds: [],
  mcqChapterStats: {},
  quizTotalAnswered: 0,
  quizTotalCorrect: 0,
};

function getStorageKey(uid?: string): string {
  return uid ? `${STORAGE_PREFIX}_${uid}` : STORAGE_PREFIX;
}

export function loadLocalJsCourseProgress(uid?: string): JsCourseProgress {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_JS_COURSE_PROGRESS };
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return { ...DEFAULT_JS_COURSE_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<JsCourseProgress>;
    return {
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      bookmarkedChapterIds: Array.isArray(parsed.bookmarkedChapterIds)
        ? parsed.bookmarkedChapterIds
        : [],
      recentChapterIds:
        Array.isArray(parsed.recentChapterIds) && parsed.recentChapterIds.length > 0
          ? parsed.recentChapterIds
          : ['js-ch01-variables-declarations'],
      solvedPracticeIds: Array.isArray(parsed.solvedPracticeIds)
        ? parsed.solvedPracticeIds
        : [],
      mcqCompletedIds: Array.isArray(parsed.mcqCompletedIds) ? parsed.mcqCompletedIds : [],
      mcqWrongIds: Array.isArray(parsed.mcqWrongIds) ? parsed.mcqWrongIds : [],
      mcqChapterStats:
        parsed.mcqChapterStats && typeof parsed.mcqChapterStats === 'object'
          ? parsed.mcqChapterStats
          : {},
      quizTotalAnswered:
        typeof parsed.quizTotalAnswered === 'number' ? parsed.quizTotalAnswered : 0,
      quizTotalCorrect:
        typeof parsed.quizTotalCorrect === 'number' ? parsed.quizTotalCorrect : 0,
    };
  } catch {
    return { ...DEFAULT_JS_COURSE_PROGRESS };
  }
}

export function saveLocalJsCourseProgress(
  progress: JsCourseProgress,
  uid?: string,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(uid), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
