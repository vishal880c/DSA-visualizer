export type JsTrackId =
  | 'foundations'
  | 'functions-structures'
  | 'objects-prototypes'
  | 'async-dom'
  | 'advanced-patterns';

export type JsChapterId =
  | 'js-ch01-variables-declarations'
  | 'js-ch02-data-types-system'
  | 'js-ch03-operators'
  | 'js-ch04-control-flow'
  | 'js-ch05-loops'
  | 'js-ch06-functions'
  | 'js-ch07-arrays'
  | 'js-ch08-objects'
  | 'js-ch09-strings-es6-utils'
  | 'js-ch10-scope-closures-deep'
  | 'js-ch11-this-prototypes'
  | 'js-ch12-oop-classes'
  | 'js-ch13-collections-iterators'
  | 'js-ch14-errors-modules'
  | 'js-ch15-async-event-loop'
  | 'js-ch16-async-await-fetch'
  | 'js-ch17-dom-events-browser'
  | 'js-ch18-advanced-patterns';

export type JsCodeLang = 'javascript' | 'html' | 'json';

export interface JsCodeSnippet {
  title: string;
  language: JsCodeLang;
  code: string;
  output?: string;
  notes?: string;
}

export interface JsTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface JsFlowDiagram {
  title: string;
  steps: string[];
  caption?: string;
}

export interface JsSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  flow?: JsFlowDiagram;
  table?: JsTable;
  secondaryTable?: JsTable;
  codeSnippets?: JsCodeSnippet[];
  callout?: {
    label: string;
    text: string;
  };
}

export interface JsPracticePrompt {
  id: string;
  chapterId: JsChapterId;
  chapterOrder: number;
  chapterTitle: string;
  source: 'PDF Practice Zone' | 'Extended Mastery';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  prompt: string;
  hint: string;
  starterCode: string;
  solutionCode: string;
  expectedOutput: string;
}

export interface JsChapter {
  id: JsChapterId;
  order: number;
  track: JsTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  pdfSourceNote?: string;
  overview: string;
  subtopics: string[];
  sections: JsSection[];
  commonConfusions: string[];
  mindsetRule: string;
  revisionBullets: string[];
}

export type JsMcqDifficulty = 'easy' | 'medium' | 'hard';

export interface JsMcq {
  id: string;
  chapterId: JsChapterId;
  chapterOrder: number;
  chapterTitle: string;
  difficulty: JsMcqDifficulty;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface JsInterviewQa {
  id: string;
  track: JsTrackId;
  category: 'Concept Deep Dive' | 'Output Prediction' | 'Debugging & Architecture';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  codeSnippet?: string;
  answer: string;
  keyTakeaway: string;
}

export interface JsSandboxPreset {
  id: string;
  label: string;
  track: JsTrackId;
  code: string;
}

export interface JsCourseProgress {
  completedChapterIds: JsChapterId[];
  bookmarkedChapterIds: JsChapterId[];
  recentChapterIds: JsChapterId[];
  solvedPracticeIds: string[];
  mcqCompletedIds: string[];
  mcqWrongIds: string[];
  mcqChapterStats: Record<string, { attempted: number; correct: number }>;
  quizTotalAnswered: number;
  quizTotalCorrect: number;
}
