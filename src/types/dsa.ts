export type ModuleId =
  | 'dashboard'
  | 'notes'
  | 'placement'
  | 'problems'
  | 'logic-questions'
  | 'dsa-5000'
  | 'java-course'
  | 'python-course'
  | 'javascript-course'
  | 'spring-boot-course'
  | 'cpp-course'
  | 'terminal'
  | 'chatbot'
  | 'contact'
  | 'admin'
  | 'settings';

export type CodeLanguage = 'java' | 'python';

export interface SearchableEntry {
  id: string;
  moduleId: ModuleId;
  title: string;
  subtitle: string;
  operation?: string;
  keywords: string[];
}

export interface LearningStats {
  operationsRun: number;
  modulesExplored: ModuleId[];
  quizzesAnswered: number;
  quizzesCorrect: number;
}

export interface AppSettings {
  defaultLanguage: CodeLanguage;
  defaultSpeed: number;
  showGrid: boolean;
  showReflections: boolean;
  autoPlayOnRun: boolean;
}
