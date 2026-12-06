import type { McqTopicId, VisualizerRef } from './mcq';

export type CodingPlatformName =
  | 'LeetCode'
  | 'GeeksforGeeks'
  | 'CodeChef'
  | 'HackerRank'
  | 'Codeforces'
  | 'InterviewBit';

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemCompanyTag =
  | 'Google'
  | 'Amazon'
  | 'Microsoft'
  | 'Meta'
  | 'Flipkart'
  | 'Adobe'
  | 'Goldman Sachs'
  | 'Walmart'
  | 'TCS NQT'
  | 'Infosys'
  | 'Wipro'
  | 'Accenture'
  | 'Cognizant'
  | 'Capgemini';

export interface PlatformLink {
  name: CodingPlatformName;
  code: string;
  url: string;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface CodingProblem {
  id: string;
  topicId: McqTopicId;
  topicTitle: string;
  title: string;
  pattern: string;
  difficulty: ProblemDifficulty;
  platforms: PlatformLink[];
  companies: ProblemCompanyTag[];
  statement: string;
  examples: ProblemExample[];
  constraints: string[];
  hints: string[];
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  javaCode: string;
  pythonCode: string;
  relatedNoteId: string;
  relatedVisualizer: VisualizerRef;
}

export interface CodingProblemsProgress {
  solvedProblemIds: string[];
  bookmarkedProblemIds: string[];
}
