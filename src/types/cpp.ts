export type CppTrackId =
  | 'cpp-basics'
  | 'cpp-oops'
  | 'cpp-stl'
  | 'dsa-linear'
  | 'dsa-trees-graphs'
  | 'dsa-algo-prep';

export type CppChapterId =
  | 'cpp-ch01-intro-pipeline'
  | 'cpp-ch02-types-operators'
  | 'cpp-ch03-control-flow'
  | 'cpp-ch04-functions-recursion'
  | 'cpp-ch05-arrays-strings'
  | 'cpp-ch06-pointers-references-memory'
  | 'cpp-ch07-classes-objects'
  | 'cpp-ch08-constructors-raii'
  | 'cpp-ch09-encapsulation-abstraction'
  | 'cpp-ch10-inheritance-diamond'
  | 'cpp-ch11-polymorphism-templates'
  | 'cpp-ch12-stl-containers'
  | 'cpp-ch13-stl-algorithms-lambdas'
  | 'cpp-ch14-dsa-intro-complexity'
  | 'cpp-ch15-arrays-address-math'
  | 'cpp-ch16-linked-lists'
  | 'cpp-ch17-skip-lists'
  | 'cpp-ch18-stacks-queues'
  | 'cpp-ch19-trees-traversals'
  | 'cpp-ch20-bst-avl'
  | 'cpp-ch21-btrees-bplustrees'
  | 'cpp-ch22-graphs-bfs-dfs-mst'
  | 'cpp-ch23-searching-algorithms'
  | 'cpp-ch24-sorting-algorithms';

export interface CppCodeSnippet {
  title: string;
  code: string;
  stdin?: string;
  output?: string;
  notes?: string;
}

export interface CppTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface CppFlowDiagram {
  title: string;
  steps: string[];
  caption?: string;
}

export interface CppSection {
  id: string;
  title: string;
  definition?: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  flow?: CppFlowDiagram;
  table?: CppTable;
  secondaryTable?: CppTable;
  codeSnippets?: CppCodeSnippet[];
  callout?: {
    label: string;
    text: string;
  };
}

export interface CppChapter {
  id: CppChapterId;
  order: number;
  track: CppTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  sourceNote?: string;
  definition: string;
  overview: string;
  subtopics: string[];
  sections: CppSection[];
  commonConfusions: string[];
  mindsetRule: string;
  revisionBullets: string[];
}

export interface CppPracticeProblem {
  id: string;
  chapterId: CppChapterId;
  chapterOrder: number;
  chapterTitle: string;
  source: 'PDF DSA & C++' | 'OOPs Deep Dive' | 'STL & Algorithms';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  prompt: string;
  hint: string;
  starterCode: string;
  solutionCode: string;
  stdin?: string;
  expectedOutput: string;
}

export type CppMcqDifficulty = 'easy' | 'medium' | 'hard';

export interface CppMcq {
  id: string;
  chapterId: CppChapterId;
  chapterOrder: number;
  chapterTitle: string;
  difficulty: CppMcqDifficulty;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type CppInterviewCategory =
  | 'C++ & Memory'
  | 'OOPs Deep Dive'
  | 'DSA Concepts & Trees/Graphs'
  | 'Complexity & Sorting';

export interface CppInterviewQa {
  id: string;
  number?: number;
  source: 'PDF DSA Bank (50 Q&As)' | 'C++ & OOPs Mastery';
  category: CppInterviewCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  codeSnippet?: string;
  answer: string;
  keyTakeaway: string;
}

export interface CppSandboxPreset {
  id: string;
  label: string;
  track: CppTrackId;
  code: string;
  stdin: string;
}

export interface CppCourseProgress {
  completedChapterIds: CppChapterId[];
  bookmarkedChapterIds: CppChapterId[];
  recentChapterIds: CppChapterId[];
  solvedPracticeIds: string[];
  mcqCompletedIds: string[];
  mcqWrongIds: string[];
  mcqChapterStats: Record<string, { attempted: number; correct: number }>;
  quizTotalAnswered: number;
  quizTotalCorrect: number;
}
