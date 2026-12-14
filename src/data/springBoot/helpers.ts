import type { SpringBootCourseProgress } from '../../types/springBoot';

const STORAGE_PREFIX = 'dsa_spring_boot_progress_v1';

export const DEFAULT_SPRING_BOOT_PROGRESS: SpringBootCourseProgress = {
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  recentChapterIds: ['sb-ch01-first-boot-app'],
  mcqCompletedIds: [],
  mcqWrongIds: [],
  mcqChapterStats: {},
  quizTotalAnswered: 0,
  quizTotalCorrect: 0,
};

function getStorageKey(uid?: string): string {
  return uid ? `${STORAGE_PREFIX}_${uid}` : STORAGE_PREFIX;
}

export function loadLocalSpringBootProgress(uid?: string): SpringBootCourseProgress {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_SPRING_BOOT_PROGRESS };
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return { ...DEFAULT_SPRING_BOOT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SpringBootCourseProgress>;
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
          : ['sb-ch01-first-boot-app'],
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
    return { ...DEFAULT_SPRING_BOOT_PROGRESS };
  }
}

export function saveLocalSpringBootProgress(
  progress: SpringBootCourseProgress,
  uid?: string,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(uid), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
