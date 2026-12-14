export type OopsStageId =
  | 'stage1-fundamentals'
  | 'stage2-encapsulation'
  | 'stage3-inheritance'
  | 'stage4-polymorphism'
  | 'stage5-abstraction'
  | 'stage6-relationships'
  | 'stage7-keywords'
  | 'stage8-comparisons';

export type OopsDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface OopsStageMeta {
  id: OopsStageId;
  order: number;
  title: string;
  shortTitle: string;
  questionRange: string;
  focusLabel: string;
  summary: string;
  subsections: string[];
  topics: string[];
}

export interface OopsComparisonTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface OopsInterviewQuestion {
  id: string;
  qNum: number;
  stageId: OopsStageId;
  subsection: string;
  difficulty: OopsDifficulty;
  question: string;
  quickAnswer: string;
  detailedExplanation: string;
  keyPoints: string[];
  comparisonTable?: OopsComparisonTable;
  codeSnippet?: string;
  runnableCode?: string;
  expectedOutput?: string;
  realWorldAnalogy?: string;
  commonMistake?: string;
  interviewTip?: string;
  followUps?: string[];
}

export interface OopsReferenceMatrix {
  id: string;
  stageId: OopsStageId;
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
}

export interface OopsInterviewProgress {
  masteredIds: string[];
  bookmarkedIds: string[];
  lastStageId: OopsStageId;
}
