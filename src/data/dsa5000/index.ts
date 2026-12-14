import type { Dsa5000Detail, Dsa5000Progress, Dsa5000Summary, Dsa5000Tier } from '../../types/dsa5000';
import {
  ALL_DSA5000_SUMMARIES,
  DSA5000_COMPANIES,
  hydrateDsa5000Detail,
} from './catalogBuilder';

export { ALL_DSA5000_SUMMARIES, DSA5000_COMPANIES };

export const DSA5000_TIER_COUNTS: Record<'All' | Dsa5000Tier, number> = {
  All: ALL_DSA5000_SUMMARIES.length,
  Easy: ALL_DSA5000_SUMMARIES.filter((q) => q.tier === 'Easy').length,
  Medium: ALL_DSA5000_SUMMARIES.filter((q) => q.tier === 'Medium').length,
  Hard: ALL_DSA5000_SUMMARIES.filter((q) => q.tier === 'Hard').length,
  Advanced: ALL_DSA5000_SUMMARIES.filter((q) => q.tier === 'Advanced').length,
};

export interface Dsa5000CategoryOption {
  name: string;
  count: number;
}

export const DSA5000_CATEGORIES: Dsa5000CategoryOption[] = (() => {
  const counts = new Map<string, number>();
  for (const q of ALL_DSA5000_SUMMARIES) {
    counts.set(q.category, (counts.get(q.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
})();

export interface Dsa5000BatchOption {
  id: string;
  label: string;
  start: number;
  end: number;
}

export const DSA5000_BATCHES: Dsa5000BatchOption[] = [
  { id: 'all', label: 'All Batches (Q1 - Q5000)', start: 1, end: 5000 },
  ...Array.from({ length: 20 }, (_, i) => {
    const start = i * 250 + 1;
    const end = (i + 1) * 250;
    return {
      id: `batch-${start}-${end}`,
      label: `Batch ${i + 1}: Q${start} - Q${end}`,
      start,
      end,
    };
  }),
];

const detailCache = new Map<string, Dsa5000Detail>();

export function getDsa5000Detail(summary: Dsa5000Summary): Dsa5000Detail {
  const cached = detailCache.get(summary.id);
  if (cached) return cached;
  const hydrated = hydrateDsa5000Detail(summary);
  detailCache.set(summary.id, hydrated);
  return hydrated;
}

const PROGRESS_STORAGE_KEY_PREFIX = 'dsa_5000_progress_v1';

const DEFAULT_PROGRESS: Dsa5000Progress = {
  solvedIds: [],
  bookmarkedIds: [],
  notesById: {},
  discussionsById: {},
};

function getProgressKey(uid?: string): string {
  return uid ? `${PROGRESS_STORAGE_KEY_PREFIX}_${uid}` : PROGRESS_STORAGE_KEY_PREFIX;
}

export function loadDsa5000Progress(uid?: string): Dsa5000Progress {
  try {
    const raw =
      localStorage.getItem(getProgressKey(uid)) ??
      localStorage.getItem(PROGRESS_STORAGE_KEY_PREFIX);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<Dsa5000Progress>;
    return {
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      notesById:
        parsed.notesById && typeof parsed.notesById === 'object' && !Array.isArray(parsed.notesById)
          ? parsed.notesById
          : {},
      discussionsById:
        parsed.discussionsById &&
        typeof parsed.discussionsById === 'object' &&
        !Array.isArray(parsed.discussionsById)
          ? parsed.discussionsById
          : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveDsa5000Progress(progress: Dsa5000Progress, uid?: string): void {
  try {
    localStorage.setItem(getProgressKey(uid), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
