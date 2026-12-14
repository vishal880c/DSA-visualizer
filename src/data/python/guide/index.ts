import type {
  PythonGuideChapter,
  PythonGuideChapterId,
  PythonGuideProgress,
  PythonGuideTrackId,
} from '../../../types/pythonGuide';
import { PYTHON_GUIDE_TRACK1_CHAPTERS } from './track1Basics';
import { PYTHON_GUIDE_TRACK2_CHAPTERS } from './track2ControlStructures';
import { PYTHON_GUIDE_TRACK3_CHAPTERS } from './track3FunctionsModules';
import { PYTHON_GUIDE_TRACK4_CHAPTERS } from './track4OopFiles';
import { PYTHON_GUIDE_TRACK5_CHAPTERS } from './track5AdvancedAsync';

export interface PythonGuideTrackMeta {
  id: PythonGuideTrackId;
  order: number;
  label: string;
  description: string;
}

export const PYTHON_GUIDE_TRACKS: PythonGuideTrackMeta[] = [
  {
    id: 'basics-operators',
    order: 1,
    label: 'Foundations & Operators',
    description: 'History, environment/venv setup, syntax rules, data types, mutability & precedence.',
  },
  {
    id: 'control-structures',
    order: 2,
    label: 'Strings, Flow, Loops & Structures',
    description: 'String methods & f-strings, match-case, iterator protocol, lists/tuples/dicts/sets & collections.',
  },
  {
    id: 'functions-modules',
    order: 3,
    label: 'Functions, Scope & Modules',
    description: '*args/**kwargs, lambda/map/filter/reduce, closures, LEGB scope, stdlib & packages.',
  },
  {
    id: 'oop-files',
    order: 4,
    label: 'OOP, Files & Error Handling',
    description: 'Classes, MRO, dunders, @classmethod/@property/ABC/@dataclass, file I/O, exceptions & CSV/JSON.',
  },
  {
    id: 'advanced-async',
    order: 5,
    label: 'Decorators, Regex & Asyncio',
    description: 'Decorators, yield generators, context managers, regex, threading, multiprocessing & asyncio.',
  },
];

export const PYTHON_GUIDE_TRACK_LABEL_MAP: Record<PythonGuideTrackId, string> =
  PYTHON_GUIDE_TRACKS.reduce(
    (acc, t) => {
      acc[t.id] = t.label;
      return acc;
    },
    {} as Record<PythonGuideTrackId, string>,
  );

export const PYTHON_GUIDE_CHAPTERS: PythonGuideChapter[] = [
  ...PYTHON_GUIDE_TRACK1_CHAPTERS,
  ...PYTHON_GUIDE_TRACK2_CHAPTERS,
  ...PYTHON_GUIDE_TRACK3_CHAPTERS,
  ...PYTHON_GUIDE_TRACK4_CHAPTERS,
  ...PYTHON_GUIDE_TRACK5_CHAPTERS,
].sort((a, b) => a.order - b.order);

export const PYTHON_GUIDE_CHAPTER_MAP: Record<PythonGuideChapterId, PythonGuideChapter> =
  PYTHON_GUIDE_CHAPTERS.reduce(
    (acc, ch) => {
      acc[ch.id] = ch;
      return acc;
    },
    {} as Record<PythonGuideChapterId, PythonGuideChapter>,
  );

export const DEFAULT_PYTHON_GUIDE_PROGRESS: PythonGuideProgress = {
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  recentChapterIds: [],
};

function storageKey(uid?: string): string {
  return uid ? `python_complete_guide_v1_${uid}` : 'python_complete_guide_v1';
}

export function loadLocalPythonGuideProgress(uid?: string): PythonGuideProgress {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_PYTHON_GUIDE_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PythonGuideProgress>;
    return {
      completedChapterIds: Array.isArray(parsed.completedChapterIds)
        ? parsed.completedChapterIds
        : [],
      bookmarkedChapterIds: Array.isArray(parsed.bookmarkedChapterIds)
        ? parsed.bookmarkedChapterIds
        : [],
      recentChapterIds: Array.isArray(parsed.recentChapterIds) ? parsed.recentChapterIds : [],
    };
  } catch {
    return DEFAULT_PYTHON_GUIDE_PROGRESS;
  }
}

export function saveLocalPythonGuideProgress(progress: PythonGuideProgress, uid?: string): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
