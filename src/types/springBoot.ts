export type SpringBootTrackId =
  | 'foundations'
  | 'core-web'
  | 'data-tx'
  | 'security-test'
  | 'production';

export type SpringBootChapterId =
  | 'sb-ch01-first-boot-app'
  | 'sb-ch02-reading-writing-data'
  | 'sb-ch03-spring-boot-core'
  | 'sb-ch04-web-mvc-rest'
  | 'sb-ch05-web-runtime-concurrency'
  | 'sb-ch06-data-access'
  | 'sb-ch07-transactions-aop'
  | 'sb-ch08-product-crud-api'
  | 'sb-ch09-annotations'
  | 'sb-ch10-hibernate-orm'
  | 'sb-ch11-db-choices-locking'
  | 'sb-ch12-embedded-servers'
  | 'sb-ch13-security'
  | 'sb-ch14-build-tools'
  | 'sb-ch15-restful-services'
  | 'sb-ch16-testing'
  | 'sb-ch17-deployment'
  | 'sb-ch18-advanced-features'
  | 'sb-ch19-resilience-events'
  | 'sb-ch20-production-runtime';

export type SpringBootCodeLang =
  | 'java'
  | 'xml'
  | 'properties'
  | 'yaml'
  | 'sql'
  | 'http'
  | 'bash'
  | 'groovy'
  | 'json';

export interface SpringBootCodeSnippet {
  title: string;
  language: SpringBootCodeLang;
  code: string;
  notes?: string;
}

export interface SpringBootTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface SpringBootFlowDiagram {
  title: string;
  steps: string[];
  caption?: string;
}

export interface SpringBootSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  flow?: SpringBootFlowDiagram;
  secondaryFlow?: SpringBootFlowDiagram;
  table?: SpringBootTable;
  secondaryTable?: SpringBootTable;
  codeSnippets?: SpringBootCodeSnippet[];
  callout?: {
    label: string;
    text: string;
  };
}

export interface SpringBootChapter {
  id: SpringBootChapterId;
  order: number;
  track: SpringBootTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  overview: string;
  subtopics: string[];
  sections: SpringBootSection[];
  revisionBullets: string[];
}

export type SpringBootMcqDifficulty = 'easy' | 'medium' | 'hard';

export interface SpringBootMcq {
  id: string;
  chapterId: SpringBootChapterId;
  chapterOrder: number;
  chapterTitle: string;
  difficulty: SpringBootMcqDifficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type SpringBootAnnotationCategory =
  | 'core-stereotype'
  | 'configuration'
  | 'dependency-injection'
  | 'web-rest'
  | 'validation'
  | 'jpa-hibernate'
  | 'transactions'
  | 'aop'
  | 'scheduling-async'
  | 'testing-resilience';

export interface SpringBootAnnotationEntry {
  name: string;
  category: SpringBootAnnotationCategory;
  categoryLabel: string;
  packageHint: string;
  summary: string;
  exampleCode: string;
  gotcha: string;
}

export interface SpringBootInterviewQa {
  id: string;
  track: SpringBootTrackId;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  answer: string;
  codeSnippet?: string;
  verifyHint: string;
}

export interface SpringBootCourseProgress {
  completedChapterIds: SpringBootChapterId[];
  bookmarkedChapterIds: SpringBootChapterId[];
  recentChapterIds: SpringBootChapterId[];
  mcqCompletedIds: string[];
  mcqWrongIds: string[];
  mcqChapterStats: Record<string, { attempted: number; correct: number }>;
  quizTotalAnswered: number;
  quizTotalCorrect: number;
}
