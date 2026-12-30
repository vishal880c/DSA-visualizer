import { OS_CHAPTERS } from './osNotes';
import { DBMS_CHAPTERS } from './dbmsNotes';
import { CN_CHAPTERS } from './cnNotes';
import { LLD_CHAPTERS } from './lldNotes';
import type { CsChapter, SystemDesignProgress } from './types';

export {
  CS_TRACKS,
  type CsChapter,
  type CsComparisonTable,
  type CsInterviewQA,
  type CsNoteSection,
  type CsTrackId,
  type CsTrackMeta,
  type SystemDesignProgress,
} from './types';

export const CS_CHAPTERS: CsChapter[] = [
  ...OS_CHAPTERS,
  ...DBMS_CHAPTERS,
  ...CN_CHAPTERS,
  ...LLD_CHAPTERS,
];

const STORAGE_KEY_PREFIX = 'dsa_system_design_progress_v1';

export function loadSystemDesignProgress(uid?: string): SystemDesignProgress {
  try {
    const key = uid ? `${STORAGE_KEY_PREFIX}_${uid}` : STORAGE_KEY_PREFIX;
    const raw = localStorage.getItem(key) ?? localStorage.getItem(STORAGE_KEY_PREFIX);
    if (!raw) return { completedIds: [], bookmarkedIds: [] };
    const parsed = JSON.parse(raw) as Partial<SystemDesignProgress>;
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
    };
  } catch {
    return { completedIds: [], bookmarkedIds: [] };
  }
}

export function saveSystemDesignProgress(progress: SystemDesignProgress, uid?: string): void {
  try {
    const key = uid ? `${STORAGE_KEY_PREFIX}_${uid}` : STORAGE_KEY_PREFIX;
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}
