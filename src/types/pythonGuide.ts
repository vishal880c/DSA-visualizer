export type PythonGuideTrackId =
  | 'basics-operators'
  | 'control-structures'
  | 'functions-modules'
  | 'oop-files'
  | 'advanced-async';

export type PythonGuideChapterId =
  | 'pyg-ch01-intro'
  | 'pyg-ch02-setup'
  | 'pyg-ch03-syntax'
  | 'pyg-ch04-data-types'
  | 'pyg-ch05-operators'
  | 'pyg-ch06-strings'
  | 'pyg-ch07-control-flow'
  | 'pyg-ch08-loops'
  | 'pyg-ch09-data-structures'
  | 'pyg-ch10-functions'
  | 'pyg-ch11-advanced-functions'
  | 'pyg-ch12-scope-legb'
  | 'pyg-ch13-modules-packages'
  | 'pyg-ch14-oop'
  | 'pyg-ch15-advanced-oop'
  | 'pyg-ch16-files-errors'
  | 'pyg-ch17-advanced-python'
  | 'pyg-ch18-concurrency-async';

export interface PythonGuideCodeBlock {
  title: string;
  code: string;
  runnableCode?: string;
  expectedOutput?: string;
  notes?: string;
}

export interface PythonGuideTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface PythonGuideFlowDiagram {
  title: string;
  steps: string[];
  caption?: string;
}

export interface PythonGuideSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  asciiDiagram?: string;
  flow?: PythonGuideFlowDiagram;
  table?: PythonGuideTable;
  secondaryTable?: PythonGuideTable;
  codeSnippets?: PythonGuideCodeBlock[];
  callout?: {
    label: string;
    text: string;
  };
}

export interface PythonGuideChapter {
  id: PythonGuideChapterId;
  order: number;
  track: PythonGuideTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  overview: string;
  subtopics: string[];
  sections: PythonGuideSection[];
  revisionBullets: string[];
}

export interface PythonGuideProgress {
  completedChapterIds: PythonGuideChapterId[];
  bookmarkedChapterIds: PythonGuideChapterId[];
  recentChapterIds: PythonGuideChapterId[];
}
