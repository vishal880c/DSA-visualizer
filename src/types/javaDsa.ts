export type JavaDsaTrackId =
  | 'foundations'
  | 'core-patterns'
  | 'linear-tree'
  | 'recursion-graph'
  | 'advanced-sorting';

export type JavaDsaChapterId =
  | 'dsa-ch01-time-complexity'
  | 'dsa-ch02-space-complexity'
  | 'dsa-ch03-array'
  | 'dsa-ch04-string'
  | 'dsa-ch05-hashing'
  | 'dsa-ch06-two-pointer'
  | 'dsa-ch07-sliding-window'
  | 'dsa-ch08-more-array-patterns'
  | 'dsa-ch09-stack'
  | 'dsa-ch10-queue'
  | 'dsa-ch11-linked-list'
  | 'dsa-ch12-tree'
  | 'dsa-ch13-recursion'
  | 'dsa-ch14-backtracking'
  | 'dsa-ch15-divide-and-conquer'
  | 'dsa-ch16-heap'
  | 'dsa-ch17-graphs'
  | 'dsa-ch18-trie'
  | 'dsa-ch19-dynamic-programming'
  | 'dsa-ch20-greedy'
  | 'dsa-ch21-bit-manipulation'
  | 'dsa-ch22-range-structures'
  | 'dsa-ch23-sorting';

export interface JavaDsaCodeBlock {
  title: string;
  code: string;
  /** Optional complete Main wrapper used when user clicks "Run in Playground" */
  runnableCode?: string;
  expectedOutput?: string;
  notes?: string;
}

export interface JavaDsaTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface JavaDsaFlowDiagram {
  title: string;
  steps: string[];
  caption?: string;
}

export interface JavaDsaSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  asciiDiagram?: string;
  flow?: JavaDsaFlowDiagram;
  table?: JavaDsaTable;
  secondaryTable?: JavaDsaTable;
  codeSnippets?: JavaDsaCodeBlock[];
  callout?: {
    label: string;
    text: string;
  };
}

export interface JavaDsaChapter {
  id: JavaDsaChapterId;
  order: number;
  track: JavaDsaTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  overview: string;
  subtopics: string[];
  sections: JavaDsaSection[];
  revisionBullets: string[];
}

export interface JavaDsaProgress {
  completedChapterIds: JavaDsaChapterId[];
  bookmarkedChapterIds: JavaDsaChapterId[];
  recentChapterIds: JavaDsaChapterId[];
}
