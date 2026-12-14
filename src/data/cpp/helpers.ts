import type { CppCourseProgress } from '../../types/cpp';

export const DEFAULT_CPP_COURSE_PROGRESS: CppCourseProgress = {
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  recentChapterIds: [],
  solvedPracticeIds: [],
  mcqCompletedIds: [],
  mcqWrongIds: [],
  mcqChapterStats: {},
  quizTotalAnswered: 0,
  quizTotalCorrect: 0,
};

function storageKeyFor(uid?: string): string {
  return uid ? `dsa_cpp_course_v1_${uid}` : 'dsa_cpp_course_v1_guest';
}

export function loadLocalCppCourseProgress(uid?: string): CppCourseProgress {
  try {
    const raw = localStorage.getItem(storageKeyFor(uid));
    if (!raw) return DEFAULT_CPP_COURSE_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CppCourseProgress>;
    return {
      completedChapterIds: Array.isArray(parsed.completedChapterIds) ? parsed.completedChapterIds : [],
      bookmarkedChapterIds: Array.isArray(parsed.bookmarkedChapterIds) ? parsed.bookmarkedChapterIds : [],
      recentChapterIds: Array.isArray(parsed.recentChapterIds) ? parsed.recentChapterIds : [],
      solvedPracticeIds: Array.isArray(parsed.solvedPracticeIds) ? parsed.solvedPracticeIds : [],
      mcqCompletedIds: Array.isArray(parsed.mcqCompletedIds) ? parsed.mcqCompletedIds : [],
      mcqWrongIds: Array.isArray(parsed.mcqWrongIds) ? parsed.mcqWrongIds : [],
      mcqChapterStats:
        parsed.mcqChapterStats && typeof parsed.mcqChapterStats === 'object'
          ? parsed.mcqChapterStats
          : {},
      quizTotalAnswered: typeof parsed.quizTotalAnswered === 'number' ? parsed.quizTotalAnswered : 0,
      quizTotalCorrect: typeof parsed.quizTotalCorrect === 'number' ? parsed.quizTotalCorrect : 0,
    };
  } catch {
    return DEFAULT_CPP_COURSE_PROGRESS;
  }
}

export function saveLocalCppCourseProgress(progress: CppCourseProgress, uid?: string): void {
  try {
    localStorage.setItem(storageKeyFor(uid), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
