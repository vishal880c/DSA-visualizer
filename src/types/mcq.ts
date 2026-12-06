import type { ModuleId } from './dsa';

export type McqDifficulty = 'easy' | 'medium' | 'hard';

export type CompanyTag =
  | 'TCS NQT'
  | 'Infosys'
  | 'Wipro'
  | 'Accenture'
  | 'Cognizant'
  | 'Capgemini'
  | 'Product-Based';

export type McqTopicId =
  | 'dsa-fundamentals'
  | 'complexity-analysis'
  | 'arrays'
  | 'strings'
  | 'linked-lists'
  | 'stack'
  | 'queue'
  | 'recursion'
  | 'searching'
  | 'sorting'
  | 'trees-bst'
  | 'graphs'
  | 'hashing'
  | 'heap'
  | 'greedy'
  | 'dynamic-programming';

export type VisualizerRef = {
  moduleId: Exclude<ModuleId, 'dashboard' | 'settings' | 'notes' | 'placement' | 'problems'>;
  subOp?: string;
  label: string;
};

export interface McqTopicMeta {
  id: McqTopicId;
  order: number;
  title: string;
  shortTitle: string;
  subtopics: string[];
  relatedNoteId: string;
  defaultVisualizer: VisualizerRef;
  targetTotal: number;
  targetEasy: number;
  targetMedium: number;
  targetHard: number;
}

export interface PlacementMcq {
  id: string;
  topicId: McqTopicId;
  topicTitle: string;
  subtopic: string;
  difficulty: McqDifficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  companyTags: CompanyTag[];
  relatedNoteId: string;
  relatedVisualizer: VisualizerRef;
}

export type CompactMcqRow = readonly [
  difficulty: McqDifficulty,
  subtopic: string,
  companyTags: readonly CompanyTag[],
  question: string,
  options: readonly [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
  visualizerOverride?: VisualizerRef,
];

export type PracticeMode =
  | 'topic'
  | 'easy'
  | 'medium'
  | 'hard'
  | 'company'
  | 'full_mock'
  | 'daily_20'
  | 'wrong_answers'
  | 'bookmarked';

export interface QuizBreakdownItem {
  key: string;
  label: string;
  total: number;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracyPct: number;
}

export interface McqMockResult {
  id: string;
  timestamp: number;
  mode: PracticeMode;
  title: string;
  companyFilter?: CompanyTag;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  score: number;
  accuracyPct: number;
  timeTakenSec: number;
  topicBreakdown: QuizBreakdownItem[];
  difficultyBreakdown: QuizBreakdownItem[];
  questionIds: string[];
  selectedAnswers: Record<string, number>;
  markedForReviewIds: string[];
}

export interface McqUserProgress {
  completedQuestionIds: string[];
  wrongQuestionIds: string[];
  bookmarkedQuestionIds: string[];
  lastSelectedByQuestion: Record<string, number>;
  topicStats: Record<string, { attempted: number; correct: number }>;
  mockHistory: McqMockResult[];
  dailyCompletedDates: string[];
  currentStreak: number;
  longestStreak: number;
}

export interface TopicBankStatus {
  topicId: McqTopicId;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  valid: boolean;
}
