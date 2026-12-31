export type ModuleId =
  | 'dashboard'
  | 'notes'
  | 'placement'
  | 'problems'
  | 'logic-questions'
  | 'dsa-5000'
  | 'streak'
  | 'mock-interview'
  | 'system-design'
  | 'revision-queue'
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

export type AppTheme =
  | 'light'
  | 'fresh-cream'
  | 'mint-studio'
  | 'paper-editorial'
  | 'sky-cloud'
  | 'rose-quartz'
  | 'sand'
  | 'arctic'
  | 'dark'
  | 'midnight-neon'
  | 'crimson-glass'
  | 'obsidian-emerald'
  | 'aurora-violet'
  | 'sunset-ember'
  | 'ocean-abyss'
  | 'graphite-pro'
  | 'aurora'
  | 'forest'
  | 'sunset'
  | 'rose'
  | 'ocean'
  | 'spider'
  | 'iron'
  | 'cyber';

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
