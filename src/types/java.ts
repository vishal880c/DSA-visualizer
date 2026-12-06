export type JavaLevel = 'beginner' | 'intermediate' | 'advanced';

export type JavaModuleId =
  | 'java-intro'
  | 'java-basics'
  | 'java-operators'
  | 'java-io'
  | 'java-conditionals'
  | 'java-loops'
  | 'java-patterns'
  | 'java-arrays'
  | 'java-strings'
  | 'java-methods'
  | 'java-oop'
  | 'java-oop-pillars'
  | 'java-advanced-oop'
  | 'java-packages-modifiers'
  | 'java-exceptions'
  | 'java-collections'
  | 'java-generics'
  | 'java-multithreading'
  | 'java-8-modern'
  | 'java-file-io'
  | 'java-jdbc'
  | 'java-jvm-internals'
  | 'java-advanced-features'
  | 'java-testing-tools'
  | 'java-backend-dev';

export type JavaCompanyTag =
  | 'TCS'
  | 'Infosys'
  | 'Wipro'
  | 'Accenture'
  | 'Cognizant'
  | 'Capgemini';

export type JavaMcqDifficulty = 'easy' | 'medium' | 'hard';
export type JavaPracticeTier = 'beginner' | 'intermediate' | 'advanced';

export interface JavaCodeExample {
  title: string;
  code: string;
  expectedOutput: string;
  explanation: string;
}

export interface JavaModuleInterviewQa {
  question: string;
  answer: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface JavaModuleMeta {
  id: JavaModuleId;
  order: number;
  level: JavaLevel;
  title: string;
  shortTitle: string;
  subtopics: string[];
  estimatedMinutes: number;
  targetProblems: { beginner: number; intermediate: number; advanced: number; total: number };
  targetMcqs: { easy: number; medium: number; hard: number; total: number };
}

export interface JavaTopicNote {
  moduleId: JavaModuleId;
  simpleDefinition: string;
  detailedExplanation: string[];
  whyWeUseIt: string;
  syntax: string;
  workingMechanism: string[];
  stepByStepExample: {
    scenario: string;
    steps: string[];
  };
  realWorldApplications: string[];
  codeExamples: JavaCodeExample[];
  commonMistakes: string[];
  advantages: string[];
  disadvantages: string[];
  interviewQuestions: JavaModuleInterviewQa[];
  revisionNotes: string[];
}

export interface JavaPracticeProblem {
  id: string;
  moduleId: JavaModuleId;
  tier: JavaPracticeTier;
  title: string;
  problemStatement: string;
  solutionCode: string;
  explanation: string;
  expectedOutput: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface JavaMcqQuestion {
  id: string;
  moduleId: JavaModuleId;
  moduleTitle: string;
  subtopic: string;
  difficulty: JavaMcqDifficulty;
  companyTags: JavaCompanyTag[];
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type CompactJavaMcqRow = readonly [
  JavaMcqDifficulty,
  string,
  readonly JavaCompanyTag[],
  string,
  readonly [string, string, string, string],
  number,
  string,
];

export type JavaInterviewCategoryId =
  | 'core-java'
  | 'oop'
  | 'collections'
  | 'exceptions'
  | 'multithreading'
  | 'java-8'
  | 'jvm'
  | 'spring-boot';

export interface JavaInterviewEntry {
  id: string;
  category: JavaInterviewCategoryId;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  answer: string;
  codeSnippet?: string;
  followUpTip: string;
}

export interface JavaProjectFile {
  filename: string;
  code: string;
}

export interface JavaProjectSpec {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  conceptsUsed: string[];
  features: string[];
  architectureSteps: string[];
  files: JavaProjectFile[];
  expectedOutput: string;
}

export interface JavaCourseProgress {
  completedModuleIds: JavaModuleId[];
  bookmarkedModuleIds: JavaModuleId[];
  recentModuleIds: JavaModuleId[];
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
