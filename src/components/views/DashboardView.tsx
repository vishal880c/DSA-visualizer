import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  ClipboardCheck,
  FileCode2,
  FolderOpen,
  GraduationCap,
  Layers,
  SquareTerminal,
  Terminal,
  TerminalSquare,
  Cpu,
  Flame,
} from 'lucide-react';
import type { LearningStats, ModuleId } from '../../types/dsa';
import { ComplexityMatrix } from '../dashboard/ComplexityMatrix';
import { ContactSection } from '../common/ContactSection';
import { NOTE_TOPICS } from '../../data/notes';

interface DashboardViewProps {
  onSelectModule: (id: ModuleId) => void;
  stats: LearningStats;
  notesCompleted: number;
  problemsSolved: number;
  logicSolved: number;
  dsa5000Solved: number;
  javaModulesDone: number;
  pythonModulesDone: number;
  springBootChaptersDone: number;
  jsChaptersDone: number;
  cppChaptersDone: number;
}

interface WorkspaceModuleCard {
  id: ModuleId;
  title: string;
  category: string;
  summary: string;
  badge: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_MODULES: WorkspaceModuleCard[] = [
  {
    id: 'notes',
    title: 'Learning Notes',
    category: 'DSA Curriculum',
    summary: `${NOTE_TOPICS.length} comprehensive guides covering complexity, arrays, sliding window, two pointers, tries, intervals, trees, graphs, backtracking, DP, and bit manipulation.`,
    badge: `${NOTE_TOPICS.length} Topics`,
    accent: 'text-purple-600 dark:text-purple-400 border-purple-500/25 hover:border-purple-500/55',
    icon: BookOpen,
  },
  {
    id: 'placement',
    title: 'Placement MCQs',
    category: 'Mock Tests & Drills',
    summary: '1,600 curated MCQs across 16 DSA topics with Daily 20 challenges, company patterns, and AI explanations.',
    badge: '1,600 MCQs',
    accent: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/25 hover:border-emerald-500/55',
    icon: ClipboardCheck,
  },
  {
    id: 'problems',
    title: 'Coding Problems',
    category: 'Company Practice Sheet',
    summary: '128 interview problems linked to LeetCode, GFG, CodeChef, and HackerRank with Java & Python solutions.',
    badge: '128 Problems',
    accent: 'text-amber-600 dark:text-amber-400 border-amber-500/25 hover:border-amber-500/55',
    icon: Terminal,
  },
  {
    id: 'logic-questions',
    title: 'Logic Questions',
    category: 'Phased Logic Builder',
    summary: '280 progressive logic-building challenges across 6 phases from conditionals and loops to recursion and arrays.',
    badge: '280 Questions',
    accent: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/25 hover:border-indigo-500/55',
    icon: FolderOpen,
  },
  {
    id: 'dsa-5000',
    title: '5,000 DSA Question Bank',
    category: 'All 4 Tiers · Answer & Discuss',
    summary: '5,000 DSA questions across Easy (1,300), Medium (1,700), Hard (1,200) & Advanced (800) with Java/C++/Python/JS answers & solution discussions.',
    badge: '5,000 Qs',
    accent: 'text-cyan-600 dark:text-cyan-400 border-cyan-500/25 hover:border-cyan-500/55',
    icon: Flame,
  },
  {
    id: 'java-course',
    title: 'Java Full Course',
    category: 'Beginner to Advanced',
    summary: '25 Java modules, 23-chapter DSA guide, live Java sandbox, 150 problems, 375 MCQs, 140 OOPs Q&As & 314 Java interview Q&As.',
    badge: '25 + 454 Q&As',
    accent: 'text-blue-600 dark:text-blue-400 border-blue-500/25 hover:border-blue-500/55',
    icon: GraduationCap,
  },
  {
    id: 'python-course',
    title: 'Python Full Course',
    category: 'Beginner to Advanced',
    summary: '30 Python modules, 18-chapter Complete Python Guide, live Python 3 sandbox, practice problems, MCQs, 15 projects & AI tutor.',
    badge: '30 + 18 Guide',
    accent: 'text-teal-600 dark:text-teal-400 border-teal-500/25 hover:border-teal-500/55',
    icon: TerminalSquare,
  },
  {
    id: 'spring-boot-course',
    title: 'Spring Boot Full Course',
    category: 'Boot 4.2 & Java 25',
    summary: '20 chapters from HTTP/IoC/MVC & Data JPA to Product CRUD blueprint, Security JWT/OAuth2, Resilience & Virtual Threads.',
    badge: '20 Chapters',
    accent: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/25 hover:border-emerald-500/55',
    icon: Layers,
  },
  {
    id: 'javascript-course',
    title: 'JavaScript Full Course',
    category: 'Basic to Advanced',
    summary: '18 structured chapters (all 8 PDF modules + Scope, this, Prototypes, Classes, Event Loop, Fetch, DOM & Patterns) + live JS sandbox.',
    badge: '18 Chapters',
    accent: 'text-amber-600 dark:text-amber-400 border-amber-500/25 hover:border-amber-500/55',
    icon: FileCode2,
  },
  {
    id: 'cpp-course',
    title: 'C++ Full Course',
    category: 'Basics, OOPs & DSA',
    summary: '24 chapters covering C++17 foundations, deep OOPs (vtable, diamond, Rule of 5), STL, full PDF DSA (Skip List, AVL, B+ Tree, Graphs, 7 Sorts) & 70 Q&As.',
    badge: '24 Chapters + 70 Q&As',
    accent: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/25 hover:border-indigo-500/55',
    icon: Cpu,
  },
  {
    id: 'terminal',
    title: 'Code Terminal',
    category: 'Multi-Language IDE',
    summary: 'Write, compile, and execute Java, C++ 17, Python 3, and JavaScript code with custom stdin and saved snippets.',
    badge: '4 Languages',
    accent: 'text-sky-600 dark:text-sky-400 border-sky-500/25 hover:border-sky-500/55',
    icon: SquareTerminal,
  },
  {
    id: 'chatbot',
    title: 'AI Chatbot',
    category: 'Coding & Study Mentor',
    summary: 'Ask algorithm, debugging, Java, Python, or placement prep questions with multi-turn streaming responses.',
    badge: 'AI Assistant',
    accent: 'text-cyan-600 dark:text-cyan-400 border-cyan-500/25 hover:border-cyan-500/55',
    icon: Bot,
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  onSelectModule,
  stats,
  notesCompleted,
  problemsSolved,
  logicSolved,
  dsa5000Solved,
  javaModulesDone,
  pythonModulesDone,
  springBootChaptersDone,
  jsChaptersDone,
  cppChaptersDone,
}) => {
  const quizAccuracy =
    stats.quizzesAnswered > 0
      ? Math.round((stats.quizzesCorrect / stats.quizzesAnswered) * 100)
      : 0;

  const totalCourseChaptersDone =
    javaModulesDone +
    pythonModulesDone +
    springBootChaptersDone +
    jsChaptersDone +
    cppChaptersDone;

  const notesPct = Math.min(100, Math.round((notesCompleted / Math.max(1, NOTE_TOPICS.length)) * 100));
  const problemsPct = Math.min(100, Math.round((problemsSolved / 128) * 100));
  const logicPct = Math.min(100, Math.round((logicSolved / 280) * 100));
  const dsa5kPct = Math.min(100, Math.round((dsa5000Solved / 5000) * 100));
  const coursesPct = Math.min(100, Math.round((totalCourseChaptersDone / 117) * 100));

  const quickLaunchItems: Array<{
    id: ModuleId;
    label: string;
    count: string;
    accent: string;
  }> = [
    { id: 'dsa-5000', label: '5,000 DSA Bank', count: '5,000 Qs', accent: 'text-cyan-600 dark:text-cyan-400' },
    { id: 'cpp-course', label: 'C++ Full Course', count: '24 Ch', accent: 'text-indigo-600 dark:text-indigo-400' },
    { id: 'java-course', label: 'Java Full Course', count: '25 Mod', accent: 'text-blue-600 dark:text-blue-400' },
    { id: 'python-course', label: 'Python Course', count: '30 Mod', accent: 'text-teal-600 dark:text-teal-400' },
    { id: 'javascript-course', label: 'JS Full Course', count: '18 Ch', accent: 'text-amber-600 dark:text-amber-400' },
    { id: 'spring-boot-course', label: 'Spring Boot', count: '20 Ch', accent: 'text-emerald-600 dark:text-emerald-400' },
    { id: 'problems', label: 'Coding Bank', count: '128 Qs', accent: 'text-orange-600 dark:text-orange-400' },
    { id: 'logic-questions', label: 'Logic Builder', count: '280 Qs', accent: 'text-violet-600 dark:text-violet-400' },
  ];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-6 pb-20 sm:pb-6 space-y-5 sm:space-y-6">
      {/* Hero Workspace Banner */}
      <section className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-white via-slate-50/90 to-cyan-50/40 dark:from-[#0a1026] dark:via-[#080d1f] dark:to-[#0d1736] p-4 sm:p-6 lg:p-8 overflow-hidden shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-20 w-80 h-80 rounded-full bg-cyan-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 w-72 h-72 rounded-full bg-indigo-500/12 blur-3xl"
        />

        <div className="relative grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Focal Headline & Primary Actions */}
          <div className="xl:col-span-7 space-y-4 min-w-0">
            <p className="text-xs font-medium text-cyan-700 dark:text-cyan-400 tracking-wide">
              Complete Coding &amp; Interview Workspace · Java, C++, Python, JS &amp; Spring Boot
            </p>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
              Master Data Structures, Algorithms &amp; Placement Prep
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Study structured DSA notes, master 5 structured language courses, solve 280 logic
              questions and 128 company-tagged problems, practice 1,600 MCQs, and execute code live
              across Java, C++17, Python 3, and JavaScript.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectModule('notes')}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_8px_24px_rgba(6,182,212,0.28)] transition-colors whitespace-nowrap shrink-0"
              >
                Start Learning Notes
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('terminal')}
                className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap shrink-0"
              >
                <SquareTerminal className="w-4 h-4 text-sky-500" />
                Code Terminal
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('placement')}
                className="flex-1 sm:flex-none min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50 transition-colors whitespace-nowrap shrink-0"
              >
                <ClipboardCheck className="w-4 h-4 text-emerald-500" />
                Placement MCQs
              </button>
            </div>
          </div>

          {/* Right Quick-Launch Dock (Cleanly Wrapped 2-Column Grid — Zero Horizontal Overflow) */}
          <div className="xl:col-span-5 min-w-0">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/75 dark:bg-slate-950/55 p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Quick Launch · Courses &amp; Practice
                </span>
                <span className="tabular-nums">8 tracks</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {quickLaunchItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModule(item.id)}
                    className="group text-left min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/75 hover:border-cyan-500/50 dark:hover:border-cyan-400/45 px-2.5 sm:px-3 py-2.5 transition-colors flex items-center justify-between gap-1.5 sm:gap-2 min-w-0"
                  >
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.label}
                    </span>
                    <span className={`text-[11px] font-mono font-semibold tabular-nums shrink-0 ${item.accent}`}>
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Progress Metric Strip */}
        <div className="relative mt-6 pt-5 border-t border-slate-200/90 dark:border-slate-800/90 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Learning Notes</span>
              <span className="tabular-nums">{notesPct}%</span>
            </div>
            <div className="text-lg sm:text-xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {notesCompleted} / {NOTE_TOPICS.length}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-purple-500 transition-all"
                style={{ width: `${notesPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Coding Problems</span>
              <span className="tabular-nums">{problemsPct}%</span>
            </div>
            <div className="text-lg sm:text-xl font-display font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
              {problemsSolved} / 128
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-cyan-500 transition-all"
                style={{ width: `${problemsPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>5,000 DSA Bank</span>
              <span className="tabular-nums">{dsa5000Solved > 0 ? `${dsa5kPct}%` : `${logicPct}% logic`}</span>
            </div>
            <div className="text-lg sm:text-xl font-display font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              {dsa5000Solved > 0 ? `${dsa5000Solved} / 5,000` : `${logicSolved} / 280`}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${dsa5000Solved > 0 ? dsa5kPct : logicPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Courses &amp; Quizzes</span>
              <span className="tabular-nums">
                {stats.quizzesAnswered > 0 ? `${quizAccuracy}% quiz` : `${coursesPct}%`}
              </span>
            </div>
            <div className="text-lg sm:text-xl font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {totalCourseChaptersDone} / 117
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${coursesPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Workspace Modules Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Learning Workspace Modules
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Jump directly into any study track, compiler, or practice bank
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {WORKSPACE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className={`group text-left rounded-2xl border bg-white dark:bg-[#090f24]/95 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between gap-4 ${mod.accent}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {mod.badge}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {mod.category}
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {mod.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold">
                  <span>Open workspace</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <ComplexityMatrix />

      <ContactSection />

      <footer className="pt-2 pb-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        made by <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>😁
      </footer>
    </div>
  );
};
