export type LogicPhaseId =
  | 'phase-1'
  | 'phase-2'
  | 'phase-3'
  | 'phase-4'
  | 'phase-5'
  | 'phase-6';

export interface LogicQuestion {
  id: string;
  phaseId: LogicPhaseId;
  phaseNumber: number;
  phaseTitle: string;
  levelNumber: number;
  levelTitle: string;
  questionNumber: number;
  prompt: string;
  difficultyLabel: 'Beginner' | 'Intermediate' | 'Core' | 'Applied' | 'Challenge';
}

export interface LogicLevel {
  id: string;
  levelNumber: number;
  title: string;
  subtitle?: string;
  noteOnly?: string;
  questions: LogicQuestion[];
}

export interface LogicPhase {
  id: LogicPhaseId;
  phaseNumber: number;
  title: string;
  shortTitle: string;
  goal: string;
  topicsCovered: string;
  targetSummary: string;
  levels: LogicLevel[];
}

export interface LogicQuestionsProgress {
  solvedIds: string[];
  bookmarkedIds: string[];
}
