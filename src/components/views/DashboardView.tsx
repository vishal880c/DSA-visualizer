import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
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
  Zap,
  ShieldCheck,
  Compass,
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
  countLabel: string;
  iconBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_MODULES: WorkspaceModuleCard[] = [
  {
    id: 'notes',
    title: 'Learning Notes',
    category: 'DSA Curriculum',
    summary: `${NOTE_TOPICS.length} structured guides covering complexity, arrays, sliding window, two pointers, tries, trees, graphs, backtracking, DP, and bit manipulation.`,
    countLabel: `${NOTE_TOPICS.length} Topics`,
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-purple-500/15 dark:text-purple-300',
    icon: BookOpen,
  },
  {
    id: 'placement',
    title: 'Placement MCQs',
    category: 'Mock Tests & Drills',
    summary: '1,600 curated MCQs across 16 DSA topics with Daily 20 challenges, company patterns, and clear solution explanations.',
    countLabel: '1,600 MCQs',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: ClipboardCheck,
  },
  {
    id: 'problems',
    title: 'Coding Problems',
    category: 'Company Practice Sheet',
    summary: '128 interview problems linked to LeetCode, GFG, CodeChef, and HackerRank with Java & Python solutions.',
    countLabel: '128 Problems',
    iconBg: 'bg-zinc-100 text-[#18181B] dark:bg-amber-500/15 dark:text-amber-300',
    icon: Terminal,
  },
  {
    id: 'logic-questions',
    title: 'Logic Questions',
    category: 'Phased Logic Builder',
    summary: '280 progressive logic-building challenges across 6 phases from conditionals and loops to recursion and arrays.',
    countLabel: '280 Questions',
    iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: FolderOpen,
  },
  {
    id: 'dsa-5000',
    title: '5,000 DSA Question Bank',
    category: 'All 4 Tiers · Answer & Discuss',
    summary: '5,000 DSA questions across Easy (1,300), Medium (1,700), Hard (1,200) & Advanced (800) with Java, C++, Python & JS answers and discussions.',
    countLabel: '5,000 Qs',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
    icon: Flame,
  },
  {
    id: 'streak',
    title: 'Study Streak & Heatmap',
    category: 'Consistency & Reminders',
    summary: 'GitHub-style 52-week activity heatmap, daily solving goal tracker, and spaced-repetition revision reminders synced with your progress.',
    countLabel: '52 Weeks',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: CalendarDays,
  },
  {
    id: 'mock-interview',
    title: 'Mock Interview & Contest',
    category: 'Timed Simulation',
    summary: '30, 45, or 60-minute countdown sessions with shuffled Easy/Medium/Hard sets, hints, scratchpad, and a detailed post-session score report.',
    countLabel: '45–60 Min',
    iconBg: 'bg-zinc-100 text-[#090909] dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: Timer,
  },
  {
    id: 'system-design',
    title: 'System Design & CS Notes',
    category: 'OS, DBMS, CN & LLD/HLD',
    summary: 'Complete 40-chapter syllabus: OS (10), DBMS & SQL (10), Computer Networks (10), and LLD/HLD System Design (10) with diagrams, formulas & Q&As.',
    countLabel: '40 Chapters',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
    icon: Server,
  },
  {
    id: 'revision-queue',
    title: 'Revision & Company Sheets',
    category: 'Spaced Repetition · Bookmarks',
    summary: 'Quick-revision queue for weak topics, unified bookmarks across all modules, plus TCS, Infosys, Amazon, Google & Microsoft sheets.',
    countLabel: 'Queue + Sheets',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: BookmarkCheck,
  },
  {
    id: 'java-course',
    title: 'Java Full Course',
    category: 'Beginner to Advanced',
    summary: '25 Java modules, 23-chapter DSA guide, live Java sandbox, 150 problems, 375 MCQs, 140 OOPs Q&As & 314 interview Q&As.',
    countLabel: '25 Modules',
    iconBg: 'bg-slate-100 text-[#18181B] dark:bg-blue-500/15 dark:text-blue-300',
    icon: GraduationCap,
  },
  {
    id: 'python-course',
    title: 'Python Full Course',
    category: 'Beginner to Advanced',
    summary: '30 Python modules, 18-chapter Complete Python Guide, live Python 3 sandbox, practice problems, MCQs, and 15 real projects.',
    countLabel: '30 Modules',
    iconBg: 'bg-sky-50 text-sky-700 dark:bg-teal-500/15 dark:text-teal-300',
    icon: TerminalSquare,
  },
  {
    id: 'spring-boot-course',
    title: 'Spring Boot Full Course',
    category: 'Boot 4.2 & Java 25',
    summary: '20 chapters from HTTP, IoC, MVC & Data JPA to Product CRUD blueprint, Security JWT/OAuth2, Resilience & Virtual Threads.',
    countLabel: '20 Chapters',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    icon: Layers,
  },
  {
    id: 'javascript-course',
    title: 'JavaScript Full Course',
    category: 'Basic to Advanced',
    summary: '18 structured chapters covering Scope, this, Prototypes, Classes, Event Loop, Fetch, DOM & Patterns with live JS sandbox.',
    countLabel: '18 Chapters',
    iconBg: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    icon: FileCode2,
  },
  {
    id: 'cpp-course',
    title: 'C++ Full Course',
    category: 'Basics, OOPs & DSA',
    summary: '24 chapters covering C++17 foundations, deep OOPs (vtable, diamond, Rule of 5), STL, full DSA guide & 70 interview Q&As.',
    countLabel: '24 Chapters',
    iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    icon: Cpu,
  },
  {
    id: 'terminal',
    title: 'Code Terminal',
    category: 'Multi-Language IDE',
    summary: 'Write, compile, and execute Java, C++ 17, Python 3, and JavaScript code with custom stdin and saved snippets.',
    countLabel: '4 Languages',
    iconBg: 'bg-zinc-100 text-[#090909] dark:bg-sky-500/15 dark:text-sky-300',
    icon: SquareTerminal,
  },
  {
    id: 'chatbot',
    title: 'AI Chatbot',
    category: 'Coding & Study Mentor',
    summary: 'Ask algorithm, debugging, Java, Python, or placement prep questions with multi-turn streaming explanations.',
    countLabel: 'AI Tutor',
    iconBg: 'bg-blue-50 text-[#2563EB] dark:bg-cyan-500/15 dark:text-cyan-300',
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
  }> = [
    { id: 'dsa-5000', label: '5,000 DSA Bank', count: '5,000' },
    { id: 'system-design', label: 'System Design', count: '40 Ch' },
    { id: 'revision-queue', label: 'Revision Queue', count: 'Sheets' },
    { id: 'streak', label: 'Study Streak', count: 'Heatmap' },
    { id: 'mock-interview', label: 'Mock Interview', count: 'Timed' },
    { id: 'cpp-course', label: 'C++ Course', count: '24 Ch' },
    { id: 'java-course', label: 'Java Course', count: '25 Mod' },
    { id: 'python-course', label: 'Python Course', count: '30 Mod' },
  ];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-8 pb-24 sm:pb-10 space-y-6 sm:space-y-8">
      {/* Editorial Studio Hero */}
      <section className="anim-fade-up relative rounded-3xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          {/* Left Typography Column */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-cyan-400">
              Coding &amp; Interview Workspace
            </p>

            <div className="space-y-1.5">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-medium text-[#090909] dark:text-white leading-[1.03] tracking-[-0.04em] text-balance">
                Master algorithms,
                <br />
                systems &amp; logic.
              </h1>
              <p className="font-display text-xl sm:text-3xl lg:text-[2.15rem] font-medium tracking-[-0.03em] leading-[1.15] studio-accent-gradient">
                Modern Interview Prep
              </p>
            </div>

            <p className="max-w-xl text-sm sm:text-[15px] text-[#52525B] dark:text-slate-300 leading-relaxed">
              Structured DSA notes, 5 complete language courses, 5,000 practice questions with
              solutions, 1,600 placement MCQs, and a live compiler across Java, C++17, Python 3,
              and JavaScript.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectModule('notes')}
                className="interactive-lift w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-full text-sm font-medium bg-[#090909] hover:bg-[#18181B] text-white dark:bg-cyan-600 dark:hover:bg-cyan-500 whitespace-nowrap shrink-0"
              >
                Start Learning Notes
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectModule('dsa-5000')}
                className="interactive-lift w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900/70 text-[#18181B] dark:text-slate-100 hover:border-[#090909]/40 dark:hover:border-cyan-400/50 whitespace-nowrap shrink-0"
              >
                Explore 5,000 Questions
              </button>
            </div>

            {/* Quiet 3-Item Capability Row (inspired by clean Studio hero strip) */}
            <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 max-w-xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-cyan-500/15 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-[#2563EB] dark:text-cyan-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#090909] dark:text-white leading-tight">
                    Structured
                  </p>
                  <p className="text-[11px] text-[#71717A] dark:text-slate-400 truncate">
                    Guided roadmaps
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#090909] dark:text-white leading-tight">
                    Placement Ready
                  </p>
                  <p className="text-[11px] text-[#71717A] dark:text-slate-400 truncate">
                    Company patterns
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#090909] dark:text-white leading-tight">
                    Live Execution
                  </p>
                  <p className="text-[11px] text-[#71717A] dark:text-slate-400 truncate">
                    4 compilers built in
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right DSA & Algorithm Visual (Theme-Aware: Light White / Dark Matte Black) */}
          <div className="lg:col-span-5 flex items-center justify-center min-w-0">
            <div className="relative w-full max-w-[480px] lg:max-w-none aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-[#0f0f12] border border-[#E5E7EB]/80 dark:border-zinc-800/90">
              <img
                src={dsaLightImg}
                alt="Data structures and algorithms illustration showing a binary search tree, linked list, sorting array bars, and shortest-path graph"
                referrerPolicy="no-referrer"
                className="block dark:hidden w-full h-full object-contain p-2 transition-transform duration-500 hover:scale-[1.02]"
              />
              <img
                src={dsaDarkImg}
                alt="Data structures and algorithms illustration showing a binary search tree, linked list, sorting array bars, and shortest-path graph"
                referrerPolicy="no-referrer"
                className="hidden dark:block w-full h-full object-contain p-1 transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Hairline Metric Strip (Intellify-style bold black numbers + calm grey labels) */}
        <div className="border-t border-[#E5E7EB] dark:border-slate-800/90 px-5 py-5 sm:px-8 lg:px-12 bg-[#FAFAFC]/70 dark:bg-slate-950/30 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[#090909] dark:text-white">
                {notesCompleted}/{NOTE_TOPICS.length}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                {notesPct}%
              </span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-slate-400">Learning notes completed</p>
            <div className="h-1 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#090909] dark:bg-purple-400 transition-all duration-300"
                style={{ width: `${notesPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[#090909] dark:text-white">
                {problemsSolved}/128
              </span>
              <span className="text-xs font-mono tabular-nums text-[#2563EB] dark:text-cyan-400">
                {problemsPct}%
              </span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-slate-400">Coding problems solved</p>
            <div className="h-1 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2563EB] dark:bg-cyan-400 transition-all duration-300"
                style={{ width: `${problemsPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[#090909] dark:text-white">
                {dsa5000Solved > 0 ? `${dsa5000Solved}` : `${logicSolved}`}
                <span className="text-base font-medium text-[#A1A1AA] dark:text-slate-500">
                  {dsa5000Solved > 0 ? '/5,000' : '/280'}
                </span>
              </span>
              <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                {dsa5000Solved > 0 ? `${dsa5kPct}%` : `${logicPct}%`}
              </span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-slate-400">
              {dsa5000Solved > 0 ? '5,000 DSA bank solved' : 'Logic questions solved'}
            </p>
            <div className="h-1 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2563EB] dark:bg-indigo-400 transition-all duration-300"
                style={{ width: `${dsa5000Solved > 0 ? dsa5kPct : logicPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] tabular-nums text-[#090909] dark:text-white">
                {totalCourseChaptersDone}/117
              </span>
              <span className="text-xs font-mono tabular-nums text-[#71717A] dark:text-slate-400">
                {stats.quizzesAnswered > 0 ? `${quizAccuracy}%` : `${coursesPct}%`}
              </span>
            </div>
            <p className="text-xs text-[#52525B] dark:text-slate-400">
              {stats.quizzesAnswered > 0 ? 'Course chapters · quiz accuracy' : 'Course chapters completed'}
            </p>
            <div className="h-1 w-full rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#18181B] dark:bg-emerald-400 transition-all duration-300"
                style={{ width: `${coursesPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Clean Quick-Launch Track Strip */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm sm:text-base font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
            Quick Launch
          </h2>
          <span className="text-xs text-[#71717A] dark:text-slate-400">
            Jump directly into any track
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5">
          {quickLaunchItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              style={{ '--stagger': idx } as React.CSSProperties}
              onClick={() => onSelectModule(item.id)}
              className="anim-stagger interactive-lift group text-left min-h-[48px] rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24] hover:border-[#090909]/40 dark:hover:border-cyan-400/50 px-3.5 py-2.5 flex flex-col justify-between gap-0.5 min-w-0"
            >
              <span className="text-xs font-semibold text-[#090909] dark:text-slate-100 truncate">
                {item.label}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-[#71717A] group-hover:text-[#2563EB] dark:text-slate-400 dark:group-hover:text-cyan-300 transition-colors">
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Workspace Modules Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.03em] text-[#090909] dark:text-white">
            Learning Workspace Modules
          </h2>
          <span className="text-xs text-[#71717A] dark:text-slate-400">
            16 integrated tracks · synced with your progress
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {WORKSPACE_MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                style={{ '--stagger': idx } as React.CSSProperties}
                onClick={() => onSelectModule(mod.id)}
                className="anim-stagger interactive-lift group text-left rounded-2xl border border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#090f24]/95 hover:border-[#090909]/35 dark:hover:border-cyan-500/45 p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${mod.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-medium text-[#71717A] dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {mod.countLabel}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-[#71717A] dark:text-slate-400">
                      {mod.category}
                    </p>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[#090909] dark:text-white">
                      {mod.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-[#52525B] dark:text-slate-300 leading-relaxed">
                    {mod.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3.5 border-t border-[#E5E7EB] dark:border-slate-800/80 text-xs font-semibold text-[#18181B] dark:text-slate-200 group-hover:text-[#2563EB] dark:group-hover:text-cyan-300 transition-colors">
                  <span>Open workspace</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <ComplexityMatrix />

      <ContactSection />

      <footer className="pt-2 pb-4 text-center text-xs font-medium text-[#71717A] dark:text-slate-400">
        made by <span className="text-[#090909] dark:text-cyan-400 font-semibold">@vishal</span>
      </footer>
    </div>
  );
};
