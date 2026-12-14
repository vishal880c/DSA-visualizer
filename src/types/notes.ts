export type NoteCategory =
  | 'Foundations'
  | 'Linear Structures'
  | 'Core Techniques'
  | 'Search & Sort'
  | 'Hierarchical Structures'
  | 'Indexing & Lookup'
  | 'Network Structures'
  | 'Optimization Paradigms';

export type NoteDiagramKind =
  | 'dsa-overview'
  | 'complexity-curves'
  | 'arrays-1d-2d'
  | 'strings'
  | 'linked-list'
  | 'stack'
  | 'queue'
  | 'recursion'
  | 'searching'
  | 'sorting'
  | 'trees'
  | 'bst'
  | 'trie'
  | 'graphs'
  | 'hashing'
  | 'heap'
  | 'sliding-window'
  | 'two-pointer'
  | 'intervals'
  | 'backtracking'
  | 'greedy'
  | 'dp'
  | 'dp-2d'
  | 'bit-manipulation';

export interface NoteOperationMeta {
  name: string;
  description: string;
  complexity: string;
  syntax?: string;
}

export interface NotePatternDetail {
  name: string;
  useCase: string;
  explanation: string;
  complexity?: string;
  codeJava?: string;
  codePython?: string;
}

export interface NoteTypeVariant {
  name: string;
  description: string;
}

export interface NoteInterviewQuestion {
  question: string;
  keyInsight: string;
}

export interface NoteMcqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface NoteConceptualQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface NoteCodingQuestion {
  id: string;
  title: string;
  prompt: string;
  approach: string;
  complexity: string;
  solutionJava: string;
  solutionPython: string;
}

export interface NoteTopic {
  id: string;
  order: number;
  title: string;
  category: NoteCategory;
  subtopics: string[];
  readingTimeMin: number;
  visualizerLink?: {
    moduleId: string;
    subOp?: string;
    label: string;
  };
  diagram: {
    kind: NoteDiagramKind;
    caption: string;
  };
  definition: string;
  whyUse: string[];
  stepByStep: string[];
  types: NoteTypeVariant[];
  operations: NoteOperationMeta[];
  patterns?: NotePatternDetail[];
  realWorldExamples: string[];
  advantages: string[];
  disadvantages: string[];
  complexity: {
    best: string;
    average: string;
    worst: string;
    space: string;
    note: string;
  };
  javaCode: string[];
  pythonCode: string[];
  interviewQuestions: NoteInterviewQuestion[];
  importantPoints: string[];
  practice: {
    mcqs: NoteMcqQuestion[];
    conceptual: NoteConceptualQuestion[];
    coding: NoteCodingQuestion[];
    revisionSummary: string[];
  };
}

export interface NotesProgress {
  completedIds: string[];
  bookmarkedIds: string[];
  lastTopicId?: string;
  mcqScores: Record<string, { answered: number; correct: number }>;
}
