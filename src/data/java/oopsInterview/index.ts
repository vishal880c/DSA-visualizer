import type {
  OopsInterviewProgress,
  OopsInterviewQuestion,
  OopsStageId,
} from '../../../types/oopsInterview';
import {
  OOPS_STAGES,
  OOPS_STAGE_MAP,
  OOPS_SUMMARY_MATRICES,
} from './stagesMeta';
import { OOPS_PART1_QUESTIONS } from './part1FundamentalsEncapsulation';
import { OOPS_PART2_QUESTIONS } from './part2InheritancePolymorphism';
import { OOPS_PART3_QUESTIONS } from './part3AbstractionRelationshipsKeywords';
import { OOPS_PART4_QUESTIONS } from './part4ComparisonTopics';

export { OOPS_STAGES, OOPS_STAGE_MAP, OOPS_SUMMARY_MATRICES };

export const OOPS_QUESTIONS: OopsInterviewQuestion[] = [
  ...OOPS_PART1_QUESTIONS,
  ...OOPS_PART2_QUESTIONS,
  ...OOPS_PART3_QUESTIONS,
  ...OOPS_PART4_QUESTIONS,
].sort((a, b) => a.qNum - b.qNum);

export const OOPS_QUESTIONS_BY_STAGE: Record<OopsStageId, OopsInterviewQuestion[]> =
  OOPS_STAGES.reduce(
    (acc, stage) => {
      acc[stage.id] = OOPS_QUESTIONS.filter((q) => q.stageId === stage.id);
      return acc;
    },
    {} as Record<OopsStageId, OopsInterviewQuestion[]>,
  );

export const DEFAULT_OOPS_INTERVIEW_PROGRESS: OopsInterviewProgress = {
  masteredIds: [],
  bookmarkedIds: [],
  lastStageId: 'stage1-fundamentals',
};

function storageKey(uid?: string): string {
  return uid ? `java_oops_interview_v1_${uid}` : 'java_oops_interview_v1';
}

export function loadLocalOopsInterviewProgress(uid?: string): OopsInterviewProgress {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_OOPS_INTERVIEW_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<OopsInterviewProgress>;
    const lastStageId =
      parsed.lastStageId && parsed.lastStageId in OOPS_STAGE_MAP
        ? parsed.lastStageId
        : 'stage1-fundamentals';
    return {
      masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      lastStageId,
    };
  } catch {
    return DEFAULT_OOPS_INTERVIEW_PROGRESS;
  }
}

export function saveLocalOopsInterviewProgress(
  progress: OopsInterviewProgress,
  uid?: string,
): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}
