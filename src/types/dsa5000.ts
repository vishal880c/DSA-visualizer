export type Dsa5000Tier = 'Easy' | 'Medium' | 'Hard' | 'Advanced';

export interface Dsa5000Summary {
  id: string;
  number: number;
  title: string;
  tier: Dsa5000Tier;
  category: string;
  pattern: string;
  companies: string[];
  archetypeId: string;
  variantNote: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface Dsa5000SampleCase {
  input: string;
  output: string;
  explanation: string;
}

export interface Dsa5000DryRunStep {
  step: number;
  state: string;
  action: string;
}

export interface Dsa5000ApproachComparison {
  name: string;
  time: string;
  space: string;
  tradeoff: string;
}

export interface Dsa5000DiscussionPost {
  id: string;
  author: string;
  role: string;
  title: string;
  body: string;
  approachTag: string;
  createdAt: string;
}

export interface Dsa5000Detail {
  summary: Dsa5000Summary;
  description: string;
  requirements: string[];
  sampleCases: Dsa5000SampleCase[];
  constraints: string[];
  intuition: string;
  formulaInvariant: string;
  hints: [string, string, string];
  answerSummary: string;
  code: {
    java: string;
    cpp: string;
    python: string;
    js: string;
  };
  starterCode: {
    java: string;
    cpp: string;
    python: string;
    js: string;
  };
  fivePointAnalysis: {
    bruteForce: string;
    optimalApproach: string;
    complexityProof: string;
    edgeCases: string[];
    followUpVariations: string[];
  };
  dryRunTrace: Dsa5000DryRunStep[];
  approachesComparison: Dsa5000ApproachComparison[];
  interviewerFollowUps: {
    question: string;
    answer: string;
  }[];
  starterDiscussions: Dsa5000DiscussionPost[];
}

export interface Dsa5000Progress {
  solvedIds: string[];
  bookmarkedIds: string[];
  notesById: Record<string, string>;
  discussionsById: Record<string, Dsa5000DiscussionPost[]>;
}
