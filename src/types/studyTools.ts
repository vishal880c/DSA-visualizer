import type { Dsa5000Summary, Dsa5000Tier } from './dsa5000';
import type { ModuleId } from './dsa';

export type ActivitySource =
  | 'notes'
  | 'dsa5000'
  | 'problems'
  | 'logic'
  | 'mcq'
  | 'mock'
  | 'manual';

export interface DailyActivityBucket {
  total: number;
  bySource: Partial<Record<ActivitySource, number>>;
}

export interface RevisionReminder {
  id: string;
  title: string;
  topic: string;
  dueDate: string; // YYYY-MM-DD
  intervalDays: number;
  completed: boolean;
  sourceModule?: ModuleId;
  createdAt: string;
  lastRevisedAt?: string;
}

export interface StudyStreakState {
  activityByDate: Record<string, DailyActivityBucket>;
  dailyGoal: number;
  reminders: RevisionReminder[];
  lastUpdated: string;
}

export interface HeatmapCell {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  bySource: Partial<Record<ActivitySource, number>>;
  isToday: boolean;
  isFuture: boolean;
}

export interface StreakMetrics {
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  totalActivities: number;
  todayCount: number;
  goalPct: number;
  weeks: HeatmapCell[][];
  monthLabels: Array<{ label: string; weekIndex: number }>;
}

export type MockPresetId = 'sprint-30' | 'interview-45' | 'contest-60' | 'custom';
export type MockDifficultyMix = 'balanced' | 'warmup' | 'placement' | 'boss';
export type MockLanguage = 'java' | 'cpp' | 'python' | 'js';
export type MockProblemStatus = 'unvisited' | 'attempted' | 'solved';

export interface MockProblemProgress {
  summary: Dsa5000Summary;
  status: MockProblemStatus;
  hintsRevealed: number;
  timeSpentSec: number;
  code: string;
  approachNotes: string;
  confidence: 1 | 2 | 3;
}

export interface MockInterviewConfig {
  presetId: MockPresetId;
  title: string;
  durationMin: number;
  problemCount: number;
  difficultyMix: MockDifficultyMix;
  category: string; // 'All' or exact category name
  language: MockLanguage;
}

export interface MockProblemScoreDetail {
  id: string;
  number: number;
  title: string;
  tier: Dsa5000Tier;
  category: string;
  pattern: string;
  status: MockProblemStatus;
  timeSpentSec: number;
  hintsRevealed: number;
  basePoints: number;
  hintPenalty: number;
  speedBonus: number;
  earnedPoints: number;
  maxPoints: number;
}

export interface MockInterviewResult {
  id: string;
  completedAt: string;
  title: string;
  presetId: MockPresetId;
  difficultyMix: MockDifficultyMix;
  category: string;
  language: MockLanguage;
  durationSec: number;
  elapsedSec: number;
  totalSolved: number;
  totalAttempted: number;
  totalProblems: number;
  totalHintsUsed: number;
  totalHintPenalty: number;
  earnedScore: number;
  maxScore: number;
  scorePct: number;
  gradeLabel: string;
  problemDetails: MockProblemScoreDetail[];
  problemSummaries: Dsa5000Summary[];
}
