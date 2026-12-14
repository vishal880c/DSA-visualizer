import type { LogicPhase, LogicQuestion, LogicQuestionsProgress } from '../../types/logicQuestions';
import { LOGIC_PHASE_1 } from './phase1';
import { LOGIC_PHASE_2 } from './phase2';
import { LOGIC_PHASE_3 } from './phase3';
import { LOGIC_PHASE_4 } from './phase4';
import { LOGIC_PHASE_5 } from './phase5';
import { LOGIC_PHASE_6 } from './phase6';

export const LOGIC_PHASES: LogicPhase[] = [
  LOGIC_PHASE_1,
  LOGIC_PHASE_2,
  LOGIC_PHASE_3,
  LOGIC_PHASE_4,
  LOGIC_PHASE_5,
  LOGIC_PHASE_6,
];

export const ALL_LOGIC_QUESTIONS: LogicQuestion[] = LOGIC_PHASES.flatMap((phase) =>
  phase.levels.flatMap((level) => level.questions),
);

const STORAGE_PREFIX = 'dsa_logic_questions_progress_v1';

function getStorageKey(uid?: string): string {
  return uid ? `${STORAGE_PREFIX}_${uid}` : STORAGE_PREFIX;
}

export function loadLogicQuestionsProgress(uid?: string): LogicQuestionsProgress {
  if (typeof window === 'undefined') {
    return { solvedIds: [], bookmarkedIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return { solvedIds: [], bookmarkedIds: [] };
    const parsed = JSON.parse(raw) as Partial<LogicQuestionsProgress>;
    return {
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds.filter((x) => typeof x === 'string') : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
        ? parsed.bookmarkedIds.filter((x) => typeof x === 'string')
        : [],
    };
  } catch {
    return { solvedIds: [], bookmarkedIds: [] };
  }
}

export function saveLogicQuestionsProgress(progress: LogicQuestionsProgress, uid?: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(uid), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
