import type { ModuleId } from './dsa';

export type PythonLevel = 'beginner' | 'intermediate' | 'advanced';

export type PythonModuleId =
  | 'py-intro'
  | 'py-fundamentals'
  | 'py-data-types'
  | 'py-operators'
  | 'py-io'
  | 'py-conditionals'
  | 'py-loops'
  | 'py-patterns'
  | 'py-strings'
  | 'py-collections'
  | 'py-functions'
  | 'py-advanced-functions'
  | 'py-modules-packages'
  | 'py-exceptions'
  | 'py-file-handling'
  | 'py-oop'
  | 'py-oop-principles'
  | 'py-iterators-generators'
  | 'py-regex'
  | 'py-advanced-python'
  | 'py-concurrency'
  | 'py-async'
  | 'py-memory'
  | 'py-database'
  | 'py-api-dev'
  | 'py-testing'
  | 'py-type-hints'
  | 'py-backend'
  | 'py-data-analysis'
  | 'py-deployment';

export type PythonCompanyTag =
  | 'TCS'
  | 'Infosys'
  | 'Wipro'
  | 'Accenture'
  | 'Cognizant'
  | 'Capgemini'
  | 'Product-based';

export type PythonMcqDifficulty = 'easy' | 'medium' | 'hard';
export type PythonPracticeTier = 'beginner' | 'intermediate' | 'advanced';

export interface PythonCodeExample {
  title: string;
  explanation: string;
  code: string;
  expectedOutput: string;
}

export interface PythonModuleInterviewQa {
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  answer: string;
}

export interface PythonModuleMeta {
  id: PythonModuleId;
  order: number;
  level: PythonLevel;
  title: string;
  shortTitle: string;
  subtopics: string[];
  estimatedMinutes: number;
  targetProblems: { beginner: number; intermediate: number; advanced: number; total: number };
  targetMcqs: { easy: number; medium: number; hard: number; total: number };
}

export interface PythonTopicNote {
  moduleId: PythonModuleId;
  definition: string;
  introduction: string;
  whyWeUseIt: string;
  detailedExplanation: string[];
  syntax: string;
  stepByStepWorking: string[];
  practicalExamples: PythonCodeExample[];
  realWorldApplications: string[];
  completeProgram: {
    title: string;
    code: string;
    expectedOutput: string;
    explanation: string;
  };
  advantages: string[];
  disadvantages: string[];
  commonErrors: string[];
  bestPractices: string[];
  interviewQuestions: PythonModuleInterviewQa[];
  revisionNotes: string[];
}

export interface PythonPracticeProblem {
  id: string;
  moduleId: PythonModuleId;
  tier: PythonPracticeTier;
  title: string;
  problemStatement: string;
  solutionCode: string;
  explanation: string;
  expectedOutput: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface PythonMcqQuestion {
  id: string;
  moduleId: PythonModuleId;
  moduleTitle: string;
  subtopic: string;
  difficulty: PythonMcqDifficulty;
  companyTags: PythonCompanyTag[];
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type CompactPythonMcqRow = readonly [
  PythonMcqDifficulty,
  string,
  readonly PythonCompanyTag[],
  string,
  readonly [string, string, string, string],
  number,
  string,
];

export type PythonInterviewCategoryId =
  | 'python-basics'
  | 'data-types'
  | 'strings-collections'
  | 'functions'
  | 'oop'
  | 'exception-handling'
  | 'file-handling'
  | 'decorators-generators'
  | 'multithreading'
  | 'memory-management'
  | 'django-flask'
  | 'fastapi'
  | 'database-integration';

export interface PythonInterviewEntry {
  id: string;
  category: PythonInterviewCategoryId;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  answer: string;
  codeSnippet?: string;
  followUpTip: string;
}

export interface PythonDsaTopic {
  id: string;
  title: string;
  visualizerModuleId: Extract<
    ModuleId,
    'arrays' | 'stack' | 'queue' | 'linked-list' | 'trees' | 'sorting' | 'searching'
  >;
  visualizerSubOp?: string;
  tagline: string;
  howPythonImplementsIt: string;
  stepByStepExplanation: string[];
  pythonCode: string;
  javaComparisonCode: string;
  expectedOutput: string;
  timeComplexity: string;
  spaceComplexity: string;
  challenge: {
    title: string;
    prompt: string;
    starterCode: string;
    solutionCode: string;
  };
}

export interface PythonProjectFile {
  filename: string;
  code: string;
}

export interface PythonProjectSpec {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  conceptsUsed: string[];
  features: string[];
  architectureSteps: string[];
  files: PythonProjectFile[];
  expectedOutput: string;
}

export interface PythonCourseProgress {
  completedModuleIds: PythonModuleId[];
  bookmarkedModuleIds: PythonModuleId[];
  recentModuleIds: PythonModuleId[];
  solvedProblemIds: string[];
  mcqCompletedIds: string[];
  mcqWrongIds: string[];
  mcqModuleStats: Record<string, { attempted: number; correct: number }>;
  quizTotalAnswered: number;
  quizTotalCorrect: number;
  dailyGoalMinutes: number;
  dailyStudyDates: string[];
  currentStreak: number;
  longestStreak: number;
}

export type PythonTutorMode =
  | 'explain_code'
  | 'debug_error'
  | 'explain_concept'
  | 'generate_example'
  | 'coding_hint'
  | 'practice_question'
  | 'compare_java_python';

export interface PythonTutorResponse {
  mode: PythonTutorMode;
  title: string;
  explanation: string;
  stepByStepBreakdown: string[];
  codeSnippet: string;
  expectedOutput: string;
  javaComparison?: string;
  bestPracticeTip: string;
  followUpQuestion: string;
}
