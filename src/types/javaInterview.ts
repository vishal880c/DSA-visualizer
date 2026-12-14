export type JavaInterviewChapterId =
  | 'ch01-fundamentals'
  | 'ch02-oop'
  | 'ch03-strings'
  | 'ch04-collections'
  | 'ch05-exceptions'
  | 'ch06-multithreading'
  | 'ch07-memory'
  | 'ch08-jvm'
  | 'ch09-modern-java'
  | 'ch10-generics'
  | 'ch11-serialization'
  | 'ch12-file-io'
  | 'ch13-concurrency'
  | 'ch14-design-patterns'
  | 'ch15-spring-boot'
  | 'ch16-coding'
  | 'ch17-scenarios'
  | 'ch18-tricky'
  | 'ch19-rapid-fire'
  | 'ch20-cheat-sheet';

export type JavaInterviewDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface JavaInterviewChapterMeta {
  id: JavaInterviewChapterId;
  order: number;
  title: string;
  shortTitle: string;
  questionRange: string;
  levelLabel: string;
  subtitle: string;
  topics: string[];
  kind: 'deep' | 'rapid-fire' | 'cheat-sheet';
}

export interface JavaInterviewTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface JavaInterviewQuestion {
  id: string;
  qNum: number;
  chapterId: JavaInterviewChapterId;
  difficulty: JavaInterviewDifficulty;
  tags: string[];
  question: string;
  shortAnswer: string;
  detailedExplanation: string;
  codeSnippet?: string;
  runnableCode?: string;
  expectedOutput?: string;
  table?: JavaInterviewTable;
  tip?: string;
  commonMistake?: string;
  followUps?: string[];
}

export interface JavaRapidFireItem {
  id: string;
  qNum: number;
  topic: string;
  question: string;
  answer: string;
}

export interface JavaCheatSheetCard {
  id: string;
  title: string;
  category: 'core' | 'collections' | 'memory-threads' | 'modern-spring' | 'last-minute';
  rows?: Array<[string, string]>;
  bullets?: string[];
  codeBlock?: string;
}

export interface JavaStudyRoadmapPhase {
  phase: string;
  focus: string;
  action: string;
}

export interface JavaInterviewProgress {
  masteredIds: string[];
  bookmarkedIds: string[];
  lastChapterId: JavaInterviewChapterId;
}
