import type {
  JavaInterviewChapterId,
  JavaInterviewProgress,
  JavaInterviewQuestion,
} from '../../../types/javaInterview';
import {
  JAVA_INTERVIEW_CHAPTERS,
  JAVA_INTERVIEW_CHAPTER_MAP,
} from './chaptersMeta';
import { JAVA_INTERVIEW_PART1 } from './part1Core';
import { JAVA_INTERVIEW_PART2 } from './part2JvmModern';
import { JAVA_INTERVIEW_PART3 } from './part3DepthSpring';
import { JAVA_INTERVIEW_PART4 } from './part4CodingScenarioTricky';
import {
  JAVA_CHEAT_SHEET_CARDS,
  JAVA_INTERVIEW_ROADMAP,
  JAVA_RAPID_FIRE_ITEMS,
} from './part5RapidAndCheatSheet';

export {
  JAVA_INTERVIEW_CHAPTERS,
  JAVA_INTERVIEW_CHAPTER_MAP,
  JAVA_RAPID_FIRE_ITEMS,
  JAVA_CHEAT_SHEET_CARDS,
  JAVA_INTERVIEW_ROADMAP,
};

export const JAVA_INTERVIEW_QUESTIONS: JavaInterviewQuestion[] = [
  ...JAVA_INTERVIEW_PART1,
  ...JAVA_INTERVIEW_PART2,
  ...JAVA_INTERVIEW_PART3,
  ...JAVA_INTERVIEW_PART4,
].sort((a, b) => a.qNum - b.qNum);

export const JAVA_INTERVIEW_QUESTIONS_BY_CHAPTER: Record<
  JavaInterviewChapterId,
  JavaInterviewQuestion[]
> = JAVA_INTERVIEW_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = JAVA_INTERVIEW_QUESTIONS.filter((q) => q.chapterId === ch.id);
    return acc;
  },
  {} as Record<JavaInterviewChapterId, JavaInterviewQuestion[]>,
);

export const DEFAULT_JAVA_INTERVIEW_PROGRESS: JavaInterviewProgress = {
  masteredIds: [],
  bookmarkedIds: [],
  lastChapterId: 'ch01-fundamentals',
};

function storageKey(uid?: string): string {
  return uid ? `java_interview_hub_v2_${uid}` : 'java_interview_hub_v2';
}

export function loadLocalJavaInterviewProgress(uid?: string): JavaInterviewProgress {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_JAVA_INTERVIEW_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<JavaInterviewProgress>;
    const lastChapterId =
      parsed.lastChapterId && parsed.lastChapterId in JAVA_INTERVIEW_CHAPTER_MAP
        ? parsed.lastChapterId
        : 'ch01-fundamentals';
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      lastChapterId,
    };
  } catch {
    return DEFAULT_JAVA_INTERVIEW_PROGRESS;
  }
}

export function saveLocalJavaInterviewProgress(
  progress: JavaInterviewProgress,
  uid?: string,
): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
