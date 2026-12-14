import type { JsChapter, JsChapterId, JsMcq, JsPracticePrompt } from '../../types/javascript';
import { JS_CHAPTERS_1_TO_4 } from './chapters1to4';
import { JS_CHAPTERS_5_TO_8 } from './chapters5to8';
import { JS_CHAPTERS_9_TO_12 } from './chapters9to12';
import { JS_CHAPTERS_13_TO_18 } from './chapters13to18';
import { JS_MCQS } from './mcqs';
import { JS_PRACTICE_PROBLEMS } from './practiceProblems';

export const JS_CHAPTERS: JsChapter[] = [
  ...JS_CHAPTERS_1_TO_4,
  ...JS_CHAPTERS_5_TO_8,
  ...JS_CHAPTERS_9_TO_12,
  ...JS_CHAPTERS_13_TO_18,
].sort((a, b) => a.order - b.order);

export const JS_CHAPTER_MAP: Record<JsChapterId, JsChapter> = JS_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<JsChapterId, JsChapter>,
);

export const JS_MCQS_BY_CHAPTER: Record<JsChapterId, JsMcq[]> = JS_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = JS_MCQS.filter((q) => q.chapterId === ch.id);
    return acc;
  },
  {} as Record<JsChapterId, JsMcq[]>,
);

export const JS_PRACTICE_BY_CHAPTER: Record<JsChapterId, JsPracticePrompt[]> = JS_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = JS_PRACTICE_PROBLEMS.filter((p) => p.chapterId === ch.id);
    return acc;
  },
  {} as Record<JsChapterId, JsPracticePrompt[]>,
);

export { JS_TRACKS, JS_TRACK_LABEL_MAP, JS_SANDBOX_PRESETS } from './meta';
export { JS_MCQS } from './mcqs';
export { JS_PRACTICE_PROBLEMS } from './practiceProblems';
export { JS_INTERVIEW_QA } from './interviewQa';
export {
  DEFAULT_JS_COURSE_PROGRESS,
  loadLocalJsCourseProgress,
  saveLocalJsCourseProgress,
} from './helpers';
