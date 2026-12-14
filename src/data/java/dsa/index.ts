import type {
  JavaDsaChapter,
  JavaDsaChapterId,
  JavaDsaProgress,
  JavaDsaTrackId,
} from '../../../types/javaDsa';
import { JAVA_DSA_TRACK1_CHAPTERS } from './track1Foundations';
import { JAVA_DSA_TRACK2_CHAPTERS } from './track2CorePatterns';
import { JAVA_DSA_TRACK3_CHAPTERS } from './track3LinearTrees';
import { JAVA_DSA_TRACK4_CHAPTERS } from './track4RecursionGraph';
import { JAVA_DSA_TRACK5_CHAPTERS } from './track5AdvancedSorting';

export interface JavaDsaTrackMeta {
  id: JavaDsaTrackId;
  order: number;
  label: string;
  description: string;
}

export const JAVA_DSA_TRACKS: JavaDsaTrackMeta[] = [
  {
    id: 'foundations',
    order: 1,
    label: 'Foundations & Complexity',
    description: 'Asymptotic analysis, 25 time-complexity patterns & peak live space rules.',
  },
  {
    id: 'core-patterns',
    order: 2,
    label: 'Arrays, Strings, Hashing & Window Patterns',
    description: 'Memory models, HashMap patterns, Two Pointers, Sliding Window & Binary Search.',
  },
  {
    id: 'linear-tree',
    order: 3,
    label: 'Linear Structures & Trees',
    description: 'Stacks, Monotonic Deques, Linked Lists, DFS/BFS & Binary Search Trees.',
  },
  {
    id: 'recursion-graph',
    order: 4,
    label: 'Recursion, Heaps & Graphs',
    description: 'Call stacks, Backtracking, Merge/Quick Sort, PriorityQueue, Shortest Paths & MST.',
  },
  {
    id: 'advanced-sorting',
    order: 5,
    label: 'Trie, DP, Greedy, Bits & Sorting',
    description: 'Tries, Dynamic Programming, Greedy, Bitmasks, Segment/Fenwick Trees & 9 Sorts.',
  },
];

export const JAVA_DSA_TRACK_LABEL_MAP: Record<JavaDsaTrackId, string> = JAVA_DSA_TRACKS.reduce(
  (acc, t) => {
    acc[t.id] = t.label;
    return acc;
  },
  {} as Record<JavaDsaTrackId, string>,
);

export const JAVA_DSA_CHAPTERS: JavaDsaChapter[] = [
  ...JAVA_DSA_TRACK1_CHAPTERS,
  ...JAVA_DSA_TRACK2_CHAPTERS,
  ...JAVA_DSA_TRACK3_CHAPTERS,
  ...JAVA_DSA_TRACK4_CHAPTERS,
  ...JAVA_DSA_TRACK5_CHAPTERS,
].sort((a, b) => a.order - b.order);

export const JAVA_DSA_CHAPTER_MAP: Record<JavaDsaChapterId, JavaDsaChapter> =
  JAVA_DSA_CHAPTERS.reduce(
    (acc, ch) => {
      acc[ch.id] = ch;
      return acc;
    },
    {} as Record<JavaDsaChapterId, JavaDsaChapter>,
  );

export const DEFAULT_JAVA_DSA_PROGRESS: JavaDsaProgress = {
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  recentChapterIds: [],
};

function storageKey(uid?: string): string {
  return uid ? `java_dsa_notes_progress_v1_${uid}` : 'java_dsa_notes_progress_v1';
}

export function loadLocalJavaDsaProgress(uid?: string): JavaDsaProgress {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_JAVA_DSA_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<JavaDsaProgress>;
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
    return DEFAULT_JAVA_DSA_PROGRESS;
  }
}

export function saveLocalJavaDsaProgress(progress: JavaDsaProgress, uid?: string): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
