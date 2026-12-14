import { CPP_TRACKS, CPP_TRACK_LABEL_MAP, CPP_SANDBOX_PRESETS } from './meta';
import {
  DEFAULT_CPP_COURSE_PROGRESS,
  loadLocalCppCourseProgress,
  saveLocalCppCourseProgress,
} from './helpers';
import { CPP_CHAPTERS_BASICS } from './chaptersBasics';
import { CPP_CHAPTERS_OOPS } from './chaptersOops';
import { CPP_CHAPTERS_STL } from './chaptersStl';
import { CPP_CHAPTERS_DSA_LINEAR } from './chaptersDsaLinear';
import { CPP_CHAPTERS_DSA_TREES_GRAPHS } from './chaptersDsaTreesGraphs';
import { CPP_CHAPTERS_DSA_ALGOS } from './chaptersDsaAlgos';
import { CPP_PRACTICE_PROBLEMS } from './practiceProblems';
import { CPP_MCQS } from './mcqs';
import { CPP_INTERVIEW_QA } from './interviewQa';
import type { CppChapter, CppChapterId } from '../../types/cpp';

export const CPP_CHAPTERS: CppChapter[] = [
  ...CPP_CHAPTERS_BASICS,
  ...CPP_CHAPTERS_OOPS,
  ...CPP_CHAPTERS_STL,
  ...CPP_CHAPTERS_DSA_LINEAR,
  ...CPP_CHAPTERS_DSA_TREES_GRAPHS,
  ...CPP_CHAPTERS_DSA_ALGOS,
];

export const CPP_CHAPTER_MAP: Record<CppChapterId, CppChapter> = CPP_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch;
    return acc;
  },
  {} as Record<CppChapterId, CppChapter>,
);

export {
  CPP_TRACKS,
  CPP_TRACK_LABEL_MAP,
  CPP_SANDBOX_PRESETS,
  DEFAULT_CPP_COURSE_PROGRESS,
  loadLocalCppCourseProgress,
  saveLocalCppCourseProgress,
  CPP_PRACTICE_PROBLEMS,
  CPP_MCQS,
  CPP_INTERVIEW_QA,
};
