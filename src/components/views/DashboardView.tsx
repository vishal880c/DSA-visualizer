import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  ChevronRight,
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
  CalendarDays,
  Timer,
  Server,
  BookmarkCheck,
} from 'lucide-react';
import dsaLightImg from '../../assets/images/dsa_algorithms_light_1798635343085.jpg';
import dsaDarkImg from '../../assets/images/dsa_algorithms_dark_1798635342429.jpg';
import type { LearningStats, ModuleId } from '../../types/dsa';
import { ComplexityMatrix } from '../dashboard/ComplexityMatrix';
import { ContactSection } from '../common/ContactSection';
import { NOTE_TOPICS } from '../../data/notes';
import { getModuleMeta, ICON_EFFECT_CLASS } from '../../lib/navigation';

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

type TrackFilter = 'all' | 'dsa' | 'systems' | 'courses';

interface WorkspaceModuleItem {
  id: ModuleId;
  title: string;
  group: Exclude<TrackFilter, 'all'>;
  summary: string;
  countLabel: string;
  iconBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_MODULES: WorkspaceModuleItem[] = [
  {
    id: 'notes',
    title: 'Learning Notes',
    group: 'dsa',
    summary: `${NOTE_TOPICS.length} guides covering complexity, sliding window, tries, trees, graphs, DP & bit manipulation.`,
    countLabel: `${NOTE_TOPICS.length} Topics`,
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-purple-500/15 dark:text-purple-300',
    icon: BookOpen,
  },
  {
    id: 'dsa-5000',
    title: '5,000 DSA Question Bank',
    group: 'dsa',
    summary: 'Easy, Medium, Hard & Advanced questions with Java, C++, Python & JS solutions.',
    countLabel: '5,000 Qs',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
    icon: Flame,
  },
  {
    id: 'problems',
    title: 'Coding Problems',
    group: 'dsa',
    summary: '128 interview problems across LeetCode, GFG, CodeChef & HackerRank with solutions.',
    countLabel: '128 Problems',
    iconBg: 'bg-zinc-100 text-[#18181B] dark:bg-amber-500/15 dark:text-amber-300',
    icon: Terminal,
  },
  {
    id: 'logic-questions',
    title: 'Logic Questions',
    group: 'dsa',
    summary: '280 progressive logic-building challenges across 6 phases from loops to recursion.',
    countLabel: '280 Questions',
    iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: FolderOpen,
  },
  {
    id: 'placement',
    title: 'Placement MCQs',
    group: 'dsa',
    summary: '1,600 curated MCQs across 16 DSA topics with Daily 20 drills and explanations.',
    countLabel: '1,600 MCQs',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: ClipboardCheck,
  },
  {
    id: 'mock-interview',
    title: 'Mock Interview & Contest',
    group: 'dsa',
    summary: 'Timed 30, 45, or 60-minute sets with hints, scratchpad & post-session report.',
    countLabel: '45–60 Min',
    iconBg: 'bg-zinc-100 text-[#090909] dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: Timer,
  },
  {
    id: 'revision-queue',
    title: 'Revision & Company Sheets',
    group: 'dsa',
    summary: 'Spaced-repetition queue, unified bookmarks & TCS, Infosys, Amazon, Google sheets.',
    countLabel: 'Queue + Sheets',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: BookmarkCheck,
  },
  {
    id: 'streak',
    title: 'Study Streak & Heatmap',
    group: 'dsa',
    summary: '52-week activity heatmap, daily solving target & revision reminders.',
    countLabel: '52 Weeks',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: CalendarDays,
  },
  {
    id: 'system-design',
    title: 'System Design & CS Notes',
    group: 'systems',
    summary: 'Complete 40-chapter syllabus: OS, DBMS & SQL, Computer Networks & LLD/HLD.',
    countLabel: '40 Chapters',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
    icon: Server,
  },
  {
    id: 'terminal',
    title: 'Code Terminal',
    group: 'systems',
    summary: 'Write, compile & run Java, C++17, Python 3 & JavaScript with custom stdin.',
    countLabel: '4 Languages',
    iconBg: 'bg-zinc-100 text-[#090909] dark:bg-sky-500/15 dark:text-sky-300',
    icon: SquareTerminal,
  },
  {
    id: 'chatbot',
    title: 'AI Chatbot',
    group: 'systems',
    summary: 'Multi-turn tutor for algorithms, debugging, Java, Python & interview prep.',
    countLabel: 'AI Tutor',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
    icon: Bot,
  },
  {
    id: 'java-course',
    title: 'Java Full Course',
    group: 'courses',
    summary: '25 modules, DSA guide, live sandbox, 150 problems, 375 MCQs & interview Q&As.',
    countLabel: '25 Modules',
    iconBg: 'bg-slate-100 text-[#18181B] dark:bg-blue-500/15 dark:text-blue-300',
    icon: GraduationCap,
  },
  {
    id: 'python-course',
    title: 'Python Full Course',
    group: 'courses',
    summary: '30 modules, 18-chapter guide, live Python 3 sandbox, MCQs & 15 projects.',
    countLabel: '30 Modules',
    iconBg: 'bg-sky-50 text-sky-700 dark:bg-teal-500/15 dark:text-teal-300',
    icon: TerminalSquare,
  },
  {
    id: 'spring-boot-course',
    title: 'Spring Boot Full Course',
    group: 'courses',
    summary: '20 chapters from HTTP, IoC & JPA to Security JWT, OAuth2 & Virtual Threads.',
    countLabel: '20 Chapters',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: Layers,
  },
  {
    id: 'javascript-course',
    title: 'JavaScript Full Course',
    group: 'courses',
    summary: '18 chapters covering Scope, Prototypes, Classes, Event Loop, DOM & Patterns.',
    countLabel: '18 Chapters',
    iconBg: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    icon: FileCode2,
  },
  {
    id: 'cpp-course',
    title: 'C++ Full Course',
    group: 'courses',
    summary: '24 chapters covering C++17, OOPs (vtable, Rule of 5), STL & DSA guide.',
    countLabel: '24 Chapters',
    iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: Cpu,
  },
];

const ROADMAP_STEPS: Array<{
  step: string;
  id: ModuleId;
  title: string;
  subtitle: string;
  tag: string;
  spanClass: string;
  icon: React.ComponentType<{ className?: string }>;
  iconClass: string;
  featured?: boolean;
}> = [
  {
    step: '01',
    id: 'notes',
    title: 'Learning Notes',
    subtitle: 'Core DSA patterns, Big-O complexity tables & structured revision guides.',
    tag: `${NOTE_TOPICS.length} Topics`,
    spanClass: 'lg:col-span-7',
    icon: BookOpen,
    iconClass:
      'bg-blue-50 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white dark:bg-cyan-500/15 dark:text-cyan-300 dark:group-hover:bg-cyan-500 dark:group-hover:text-slate-950',
  },
  {
    step: '02',
    id: 'logic-questions',
    title: 'Logic Questions',
    subtitle: '280 phased drills from loops and arrays to recursion.',
    tag: '280 Drills',
    spanClass: 'lg:col-span-5',
    icon: FolderOpen,
    iconClass:
      'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300 dark:group-hover:bg-indigo-500 dark:group-hover:text-white',
  },
  {
    step: '03',
    id: 'dsa-5000',
    title: '5,000 DSA Bank',
    subtitle: 'Easy to Advanced graded practice with multi-language code.',
    tag: '5,000 Qs',
    spanClass: 'lg:col-span-5',
    icon: Flame,
    iconClass:
      'bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white dark:bg-amber-500/15 dark:text-amber-300 dark:group-hover:bg-amber-500 dark:group-hover:text-slate-950',
  },
  {
    step: '04',
    id: 'mock-interview',
    title: 'Mock Interview & Contest',
    subtitle: 'Timed 30, 45, or 60-minute sets with hints, scratchpad & score breakdown.',
    tag: '45–60 Min',
    spanClass: 'lg:col-span-7',
    icon: Timer,
    iconClass:
      'bg-[#2563EB] text-white dark:bg-cyan-500 dark:text-slate-950',
    featured: true,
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
  const [filter, setFilter] = useState<TrackFilter>('all');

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

  const filterCounts = useMemo(() => {
    const counts = { all: WORKSPACE_MODULES.length, dsa: 0, systems: 0, courses: 0 };
    for (const item of WORKSPACE_MODULES) {
      counts[item.group] += 1;
    }
    return counts;
  }, []);

  const filteredModules = useMemo(() => {
    if (filter === 'all') return WORKSPACE_MODULES;
    return WORKSPACE_MODULES.filter((item) => item.group === filter);
  }, [filter]);

  const courseProgressList: Array<{
    id: ModuleId;
    name: string;
    done: number;
    total: number;
    barClass: string;
  }> = [
    { id: 'java-course', name: 'Java Full Course', done: javaModulesDone, total: 25, barClass: 'bg-[#2563EB] dark:bg-blue-400' },
    { id: 'python-course', name: 'Python Full Course', done: pythonModulesDone, total: 30, barClass: 'bg-sky-600 dark:bg-teal-400' },
    { id: 'cpp-course', name: 'C++ Full Course', done: cppChaptersDone, total: 24, barClass: 'bg-indigo-600 dark:bg-indigo-400' },
    { id: 'spring-boot-course', name: 'Spring Boot', done: springBootChaptersDone, total: 20, barClass: 'bg-emerald-600 dark:bg-emerald-400' },
    { id: 'javascript-course', name: 'JavaScript', done: jsChaptersDone, total: 18, barClass: 'bg-amber-500 dark:bg-amber-400' },
  ];

  const kpiItems: Array<{
    id: ModuleId;
    label: string;
    value: string;
    denom: string;
    pct: number;
    meta: string;
    barClass: string;
  }> = [
    {
      id: 'notes',
      label: 'Learning Notes',
      value: `${notesCompleted}`,
      denom: `/${NOTE_TOPICS.length}`,
      pct: notesPct,
      meta: `${notesPct}%`,
      barClass: 'bg-[#090909] dark:bg-purple-400',
    },
    {
      id: 'problems',
      label: 'Coding Problems',
      value: `${problemsSolved}`,
      denom: '/128',
      pct: problemsPct,
      meta: `${problemsPct}%`,
      barClass: 'bg-[#2563EB] dark:bg-cyan-400',
    },
    {
      id: dsa5000Solved > 0 ? 'dsa-5000' : 'logic-questions',
      label: dsa5000Solved > 0 ? '5,000 DSA Bank' : 'Logic Questions',
      value: dsa5000Solved > 0 ? `${dsa5000Solved}` : `${logicSolved}`,
      denom: dsa5000Solved > 0 ? '/5,000' : '/280',
      pct: dsa5000Solved > 0 ? dsa5kPct : logicPct,
      meta: dsa5000Solved > 0 ? `${dsa5kPct}%` : `${logicPct}%`,
      barClass: 'bg-indigo-600 dark:bg-indigo-400',
    },
    {
      id: 'java-course',
      label: stats.quizzesAnswered > 0 ? 'Courses · Quiz Acc.' : 'Course Chapters',
      value: `${totalCourseChaptersDone}`,
      denom: '/117',
      pct: coursesPct,
      meta: stats.quizzesAnswered > 0 ? `${quizAccuracy}% acc` : `${coursesPct}%`,
      barClass: 'bg-emerald-600 dark:bg-emerald-400',
    },
  ];

  const filterTabs: Array<{ id: TrackFilter; label: string; count: number }> = [
    { id: 'all', label: 'All Tracks', count: filterCounts.all },
    { id: 'dsa', label: 'DSA & Prep', count: filterCounts.dsa },
    { id: 'systems', label: 'CS & Tools', count: filterCounts.systems },
    { id: 'courses', label: 'Courses', count: filterCounts.courses },
  ];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8 pb-24 sm:pb-10">
      <div className="max-w-[1280px] mx-auto space-y-6 sm:space-y-8">
        {/* Open Asymmetric Animated Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 sm:space-y-5 min-w-0">
            <div className="space-y-3">
              <div
                style={{ '--stagger': 0 } as React.CSSProperties}
                className="anim-stagger inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#2563EB]/25 bg-blue-50/80 dark:border-cyan-400/25 dark:bg-cyan-500/10 text-[11px] font-semibold tracking-[0.04em] uppercase text-[#2563EB] dark:text-cyan-300"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] dark:bg-cyan-400 anim-pulse-dot" />
                <span>Coding &amp; Interview Workspace</span>
              </div>

              <h1
                style={{ '--stagger': 1 } as React.CSSProperties}
                className="anim-stagger font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold text-[#090909] dark:text-white leading-[1.04] tracking-[-0.038em] text-balance"
              >
                Master{' '}
                <span className="italic font-medium studio-accent-gradient anim-gradient-text pr-1">
                  algorithms
                </span>
                , systems &amp; logic.
              </h1>
            </div>

            <p
              style={{ '--stagger': 2 } as React.CSSProperties}
              className="anim-stagger max-w-xl text-sm sm:text-[15px] text-[#52525B] dark:text-slate-300 leading-relaxed"
            >
              Structured DSA notes, 40 CS &amp; system design chapters, 5 full language courses,
              5,000 practice questions, and a live 4-language compiler.
            </p>

            <div
              style={{ '--stagger': 3 } as React.CSSProperties}
              className="anim-stagger flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={() => onSelectModule('notes')}
                className="group card-sheen interactive-lift min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 shadow-sm hover:shadow-lg whitespace-nowrap shrink-0"
              >
                Continue Notes
                <ArrowUpRight className="w-4 h-4 icon-fx icon-fx-nudge-up" />
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('mock-interview')}
                className="card-sheen interactive-lift min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900/70 text-[#18181B] dark:text-slate-100 hover:border-[#2563EB]/50 dark:hover:border-cyan-400/50 whitespace-nowrap shrink-0"
              >
                Start Mock Interview
              </button>
            </div>

            <div
              style={{ '--stagger': 4 } as React.CSSProperties}
              className="anim-stagger flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#71717A] dark:text-slate-400 pt-1"
            >
              <span>Guided roadmaps</span>
              <span aria-hidden="true">·</span>
              <span>Company sheets</span>
              <span aria-hidden="true">·</span>
              <span>Java, C++17, Python 3 &amp; JS compiler</span>
            </div>
          </div>

          {/* Tilted Floating Showcase Card Stack */}
          <div
            style={{ '--stagger': 2 } as React.CSSProperties}
            className="anim-stagger lg:col-span-5 flex items-center justify-center min-w-0 py-2"
          >
            <div className="hero-card-stack relative w-full max-w-[440px]">
              {/* Soft tilted back-plate peeking behind the main showcase card */}
              <div
                aria-hidden="true"
                className="anim-backplate absolute inset-0 rounded-[26px] bg-gradient-to-br from-blue-200/75 via-indigo-100/70 to-cyan-200/75 dark:from-cyan-500/22 dark:via-indigo-500/18 dark:to-purple-500/22 border border-[#2563EB]/15 dark:border-cyan-400/20"
              />
              <div className="anim-hero-float relative rounded-[24px] overflow-hidden bg-white dark:bg-[#0f0f12] border border-[#E5E7EB] dark:border-slate-700/80 shadow-[0_20px_48px_-22px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_56px_-20px_rgba(0,0,0,0.65)]">
                <div className="min-h-[215px] max-h-[280px] flex items-center justify-center">
                  <img
                    src={dsaLightImg}
                    alt="Data structures and algorithms illustration showing a binary search tree, linked list, sorting array bars, and shortest-path graph"
                    referrerPolicy="no-referrer"
                    className="block dark:hidden w-full h-full object-contain p-3.5 transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <img
                    src={dsaDarkImg}
                    alt="Data structures and algorithms illustration showing a binary search tree, linked list, sorting array bars, and shortest-path graph"
                    referrerPolicy="no-referrer"
                    className="hidden dark:block w-full h-full object-contain p-2.5 transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                <div className="px-4 py-3 bg-[#090909]/92 dark:bg-[#0b1124]/88 backdrop-blur-md text-white flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">DSA &amp; CS Prep Suite</p>
                    <p className="text-[11px] text-slate-300 truncate">
                      {NOTE_TOPICS.length} notes · 40 CS chapters · 5 courses
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-blue-300 dark:text-cyan-300 whitespace-nowrap shrink-0">
                    5,000+ Qs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Standalone 4-Column Progress Row */}
        <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/90 grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#E5E7EB] dark:divide-slate-800/80 overflow-hidden">
          {kpiItems.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectModule(item.id)}
              style={{ '--stagger': idx } as React.CSSProperties}
              className="group anim-stagger card-sheen text-left p-4 sm:p-5 hover:bg-[#F7F8FA] dark:hover:bg-slate-800/40 transition-colors space-y-2.5 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#71717A] dark:text-slate-400 truncate group-hover:text-[#090909] dark:group-hover:text-slate-200 transition-colors">
                  {item.label}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-[#71717A] dark:text-slate-400 shrink-0">
                  {item.meta}
                </span>
              </div>
              <div className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.03em] tabular-nums text-[#090909] dark:text-white leading-none transition-transform duration-200 origin-left group-hover:scale-[1.04]">
                {item.value}
                <span className="text-sm font-medium text-[#A1A1AA] dark:text-slate-500">
                  {item.denom}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full anim-bar-fill transition-all duration-300 ${item.barClass}`}
                  style={{ width: `${item.pct}%`, '--stagger': idx } as React.CSSProperties}
                />
              </div>
            </button>
          ))}
        </section>

        {/* Asymmetric Numbered Bento Roadmap (01, 02, 03, 04) */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-2 px-0.5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
                Guided Study Path
              </h2>
              <p className="text-xs text-[#71717A] dark:text-slate-400">
                Follow steps 01 to 04 for structured interview mastery
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectModule('revision-queue')}
              className="group inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
            >
              Revision Queue
              <ArrowRight className="w-3.5 h-3.5 icon-fx icon-fx-nudge" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            {ROADMAP_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const fx = ICON_EFFECT_CLASS[getModuleMeta(item.id).iconEffect];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={`group bento-card card-sheen anim-stagger ${item.spanClass} text-left rounded-[22px] p-5 sm:p-6 min-h-[168px] flex flex-col justify-between bg-white dark:bg-[#090f24]/90 border ${
                    item.featured
                      ? 'border-[#2563EB]/45 dark:border-cyan-400/45 shadow-[0_10px_28px_-16px_rgba(37,99,235,0.28)] dark:shadow-[0_12px_32px_-16px_rgba(34,211,238,0.22)]'
                      : 'border-[#E5E7EB] dark:border-slate-800/90 hover:border-[#2563EB]/35 dark:hover:border-cyan-400/35'
                  }`}
                >
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 icon-badge-fx transition-colors duration-300 ${item.iconClass}`}
                    >
                      <Icon className={`w-5 h-5 icon-fx ${fx}`} />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50/90 text-amber-700 border border-amber-200/80 dark:bg-amber-500/12 dark:text-amber-300 dark:border-amber-400/20 whitespace-nowrap shrink-0">
                      {item.tag}
                    </span>
                  </div>

                  <div className="relative z-10 mt-6 pr-12 space-y-1.5">
                    <h3
                      className={`font-display text-lg sm:text-xl font-semibold tracking-[-0.02em] transition-colors ${
                        item.featured
                          ? 'text-[#2563EB] dark:text-cyan-300'
                          : 'text-[#090909] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-cyan-300'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#52525B] dark:text-slate-400 leading-relaxed max-w-md">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Subtle large watermark step number */}
                  <span
                    aria-hidden="true"
                    className="bento-watermark pointer-events-none select-none absolute -bottom-3 right-4 font-display font-bold text-[4.5rem] sm:text-[5.2rem] leading-none tracking-[-0.05em] text-[#090909]/[0.055] dark:text-white/[0.06]"
                  >
                    {item.step}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bento Command Center: Tabbed Explorer + Course Progress Side Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Filterable Workspace Directory */}
          <section className="lg:col-span-8 rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/95 overflow-hidden">
            <div className="p-4 sm:px-5 border-b border-[#E5E7EB] dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
                  Workspace Directory
                </h2>
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  {filteredModules.length} modules showing · click any row to open
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter workspace tracks"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F4F7] dark:bg-slate-900/90 overflow-x-auto max-w-full"
              >
                {filterTabs.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(tab.id)}
                      className={`interactive-press px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-[#090909] dark:text-white shadow-sm scale-[1.02]'
                          : 'text-[#52525B] dark:text-slate-400 hover:text-[#090909] dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                      <span className="ml-1.5 font-mono text-[11px] opacity-65 tabular-nums">
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div key={filter} className="divide-y divide-[#E5E7EB] dark:divide-slate-800/70">
              {filteredModules.map((mod, idx) => {
                const Icon = mod.icon;
                const fx = ICON_EFFECT_CLASS[getModuleMeta(mod.id).iconEffect];
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => onSelectModule(mod.id)}
                    style={{ '--stagger': idx } as React.CSSProperties}
                    className="group anim-row-enter w-full px-4 py-3.5 sm:px-5 flex items-center gap-3.5 text-left hover:bg-[#F7F8FA] dark:hover:bg-slate-800/40 transition-all duration-200 hover:pl-6"
                  >
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 icon-badge-fx ${mod.iconBg}`}
                    >
                      <Icon className={`w-4 h-4 icon-fx ${fx}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#090909] dark:text-slate-100 truncate group-hover:text-[#2563EB] dark:group-hover:text-cyan-300 transition-colors">
                          {mod.title}
                        </h3>
                        <span className="hidden sm:inline text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400 whitespace-nowrap shrink-0">
                          {mod.countLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#52525B] dark:text-slate-400 truncate">
                        {mod.summary}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#A1A1AA] dark:text-slate-600 group-hover:text-[#090909] dark:group-hover:text-cyan-300 icon-fx icon-fx-nudge shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right: Language Courses Progress Snapshot */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/95 p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
                  Course Progress
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                  {totalCourseChaptersDone}/117
                </span>
              </div>

              <div className="space-y-3.5">
                {courseProgressList.map((course, idx) => {
                  const pct = Math.min(100, Math.round((course.done / course.total) * 100));
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => onSelectModule(course.id)}
                      style={{ '--stagger': idx } as React.CSSProperties}
                      className="group anim-row-enter w-full text-left space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#18181B] dark:text-slate-200 group-hover:text-[#2563EB] dark:group-hover:text-cyan-300 transition-colors truncate">
                          {course.name}
                        </span>
                        <span className="font-mono tabular-nums text-[#71717A] dark:text-slate-400 shrink-0">
                          {course.done}/{course.total}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full anim-bar-fill transition-all duration-300 ${course.barClass}`}
                          style={{ width: `${pct}%`, '--stagger': idx } as React.CSSProperties}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bento-card card-sheen rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/95 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#090909] dark:text-white">
                  Daily Streak &amp; Calendar
                </h3>
                <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400 icon-fx icon-fx-bounce" />
              </div>
              <p className="text-xs text-[#52525B] dark:text-slate-400 leading-relaxed">
                Keep your 52-week coding heatmap active and review bookmarked questions every day.
              </p>
              <button
                type="button"
                onClick={() => onSelectModule('streak')}
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-cyan-400"
              >
                Open Streak Tracker
                <ArrowUpRight className="w-3.5 h-3.5 icon-fx icon-fx-nudge-up" />
              </button>
            </section>
          </aside>
        </div>

        <ComplexityMatrix />

        <ContactSection />

        <footer className="pt-2 pb-4 text-center text-xs font-medium text-[#71717A] dark:text-slate-400">
          made by <span className="text-[#090909] dark:text-cyan-400 font-semibold">@vishal</span>
        </footer>
      </div>
    </div>
  );
};
