import type { SpringBootChapter, SpringBootChapterId, SpringBootMcq } from '../../types/springBoot';
import { CHAPTERS_1_TO_4 } from './chapters1to4';
import { CHAPTERS_5_TO_8 } from './chapters5to8';
import { CHAPTERS_9_TO_12 } from './chapters9to12';
import { CHAPTERS_13_TO_16 } from './chapters13to16';
import { CHAPTERS_17_TO_20 } from './chapters17to20';
import { SPRING_BOOT_ANNOTATIONS } from './annotationsRef';
import { SPRING_BOOT_INTERVIEW_QA } from './interviewQa';
import { SPRING_BOOT_MCQS } from './mcqs';
import { CATALOG_BLUEPRINT_FILES, CATALOG_ENDPOINT_DEMOS } from './catalogBlueprint';
import { SPRING_BOOT_TRACKS, TRACK_LABEL_MAP } from './meta';

export const SPRING_BOOT_CHAPTERS: SpringBootChapter[] = [
  ...CHAPTERS_1_TO_4,
  ...CHAPTERS_5_TO_8,
  ...CHAPTERS_9_TO_12,
  ...CHAPTERS_13_TO_16,
  ...CHAPTERS_17_TO_20,
];

export const SPRING_BOOT_CHAPTER_MAP: Record<SpringBootChapterId, SpringBootChapter> =
  SPRING_BOOT_CHAPTERS.reduce(
    (acc, ch) => {
      acc[ch.id] = ch;
      return acc;
    },
    {} as Record<SpringBootChapterId, SpringBootChapter>,
  );

export const SPRING_BOOT_MCQS_BY_CHAPTER: Record<SpringBootChapterId, SpringBootMcq[]> =
  SPRING_BOOT_CHAPTERS.reduce(
    (acc, ch) => {
      acc[ch.id] = SPRING_BOOT_MCQS.filter((q) => q.chapterId === ch.id);
      return acc;
    },
    {} as Record<SpringBootChapterId, SpringBootMcq[]>,
  );

export {
  SPRING_BOOT_TRACKS,
  TRACK_LABEL_MAP,
  SPRING_BOOT_ANNOTATIONS,
  SPRING_BOOT_INTERVIEW_QA,
  SPRING_BOOT_MCQS,
  CATALOG_BLUEPRINT_FILES,
  CATALOG_ENDPOINT_DEMOS,
};

export {
  DEFAULT_SPRING_BOOT_PROGRESS,
  loadLocalSpringBootProgress,
  saveLocalSpringBootProgress,
} from './helpers';
