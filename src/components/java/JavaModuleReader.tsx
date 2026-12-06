import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Code2,
  Copy,
  ListChecks,
  Play,
  ThumbsDown,
  ThumbsUp,
  Menu,
  X,
} from 'lucide-react';
import { JAVA_LEVEL_META, JAVA_MODULES, JAVA_MODULE_MAP } from '../../data/java/meta';
import { JAVA_NOTE_MAP } from '../../data/java/notesIndex';
import { JAVA_PROBLEMS_BY_MODULE } from '../../data/java/practiceIndex';
import { JAVA_MCQS_BY_MODULE } from '../../data/java/mcqs';
import type {
  JavaCourseProgress,
  JavaLevel,
  JavaModuleId,
  JavaPracticeTier,
} from '../../types/java';

interface JavaModuleReaderProps {
  selectedModuleId: JavaModuleId;
  progress: JavaCourseProgress;
  onSelectModule: (id: JavaModuleId) => void;
  onToggleComplete: (id: JavaModuleId) => void;
  onToggleBookmark: (id: JavaModuleId) => void;
  onToggleProblemSolved: (problemId: string) => void;
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
  onStartModuleMcq: (id: JavaModuleId) => void;
  focusPracticeSection?: boolean;
}

const TOC_ITEMS = [
  { id: 'sec-def', label: '1. Definition & Explanation' },
  { id: 'sec-syntax', label: '2. Syntax & Mechanics' },
  { id: 'sec-step', label: '3. Step-by-Step & Real World' },
  { id: 'sec-code', label: '4. Java Code Examples' },
  { id: 'sec-tradeoffs', label: '5. Mistakes & Pros/Cons' },
  { id: 'sec-interview', label: '6. Interview & Revision' },
  { id: 'sec-practice', label: '7. Coding Practice Problems' },
];

export const JavaModuleReader: React.FC<JavaModuleReaderProps> = ({
  selectedModuleId,
  progress,
  onSelectModule,
  onToggleComplete,
  onToggleBookmark,
  onToggleProblemSolved,
  onLoadInPlayground,
  onStartModuleMcq,
  focusPracticeSection = false,
}) => {
  const [practiceTierFilter, setPracticeTierFilter] = useState<JavaPracticeTier | 'all'>('all');
  const [expandedProblems, setExpandedProblems] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileModulesOpen, setMobileModulesOpen] = useState(false);

  const modIndex = useMemo(
    () => Math.max(0, JAVA_MODULES.findIndex((m) => m.id === selectedModuleId)),
    [selectedModuleId],
  );
  const currentMeta = JAVA_MODULES[modIndex] ?? JAVA_MODULES[0];
  const note = JAVA_NOTE_MAP[currentMeta.id];
  const problems = JAVA_PROBLEMS_BY_MODULE[currentMeta.id] ?? [];
  const mcqs = JAVA_MCQS_BY_MODULE[currentMeta.id] ?? [];

  const filteredProblems = useMemo(() => {
    if (practiceTierFilter === 'all') return problems;
    return problems.filter((p) => p.tier === practiceTierFilter);
  }, [practiceTierFilter, problems]);

  const isCompleted = progress.completedModuleIds.includes(currentMeta.id);
  const isBookmarked = progress.bookmarkedModuleIds.includes(currentMeta.id);

  const prevModule = modIndex > 0 ? JAVA_MODULES[modIndex - 1] : null;
  const nextModule = modIndex < JAVA_MODULES.length - 1 ? JAVA_MODULES[modIndex + 1] : null;

  const groupedByLevel = useMemo(() => {
    const levels: JavaLevel[] = ['beginner', 'intermediate', 'advanced'];
    return levels.map((lvl) => ({
      level: lvl,
      label: JAVA_LEVEL_META[lvl].label,
      modules: JAVA_MODULES.filter((m) => m.level === lvl),
    }));
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const scrollToSection = (secId: string) => {
    const el = document.getElementById(secId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!note) return null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Mobile Module Selector Trigger (< xl) */}
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setMobileModulesOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 min-w-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate">All 25 Modules (M{currentMeta.order}/{JAVA_MODULES.length})</span>
        </button>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 capitalize shrink-0">
          {currentMeta.level}
        </span>
      </div>

      {/* Mobile Slide-Over Curriculum Drawer */}
      {mobileModulesOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileModulesOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-cyan-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Curriculum (25 Modules)
              </span>
              <button
                type="button"
                onClick={() => setMobileModulesOpen(false)}
                aria-label="Close Java modules list"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-cyan-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3 space-y-3">
              {groupedByLevel.map((group) => (
                <div key={group.level} className="space-y-1">
                  <div className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 px-1 pt-1">
                    {group.label}
                  </div>
                  {group.modules.map((m) => {
                    const active = m.id === currentMeta.id;
                    const done = progress.completedModuleIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onSelectModule(m.id);
                          setMobileModulesOpen(false);
                        }}
                        className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                          active
                            ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-200 font-semibold'
                            : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate tabular-nums">
                          {m.order}. {m.shortTitle}
                        </span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Left Module Navigator (Desktop) */}
      <aside className="hidden xl:block xl:col-span-3 space-y-3">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3 space-y-3 max-h-[78vh] overflow-y-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Curriculum (25 Modules)
          </div>
          {groupedByLevel.map((group) => (
            <div key={group.level} className="space-y-1">
              <div className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 px-1 pt-1">
                {group.label}
              </div>
              {group.modules.map((m) => {
                const active = m.id === currentMeta.id;
                const done = progress.completedModuleIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectModule(m.id)}
                    className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      active
                        ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-200 font-semibold'
                        : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="truncate tabular-nums">
                      {m.order}. {m.shortTitle}
                    </span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="xl:col-span-9 space-y-4 sm:space-y-5 min-w-0">
        {/* Top Module Header & Action Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-cyan-600 dark:text-cyan-400 capitalize tabular-nums">
                Module {currentMeta.order} of {JAVA_MODULES.length} · {currentMeta.level} ·{' '}
                {currentMeta.estimatedMinutes} min read · {problems.length} problems · {mcqs.length} MCQs
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white mt-1">
                {currentMeta.title}
              </h1>
              <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Subtopics: {currentMeta.subtopics.join(' · ')}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!prevModule}
                onClick={() => prevModule && onSelectModule(prevModule.id)}
                title={prevModule ? `Previous: M${prevModule.order} ${prevModule.shortTitle}` : 'First Module'}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium border whitespace-nowrap ${
                  prevModule
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50'
                    : 'border-slate-200 dark:border-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>

              <button
                type="button"
                disabled={!nextModule}
                onClick={() => nextModule && onSelectModule(nextModule.id)}
                title={nextModule ? `Next: M${nextModule.order} ${nextModule.shortTitle}` : 'Last Module'}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  nextModule
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                }`}
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(currentMeta.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border whitespace-nowrap ${
                  isBookmarked
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>

              <button
                type="button"
                onClick={() => onToggleComplete(currentMeta.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Completed'}
              </button>

              <button
                type="button"
                onClick={() => onStartModuleMcq(currentMeta.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Module MCQs ({mcqs.length})
              </button>
            </div>
          </div>

          {/* Table of Contents Jump Links */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-0.5 sm:pb-0">
            {TOC_ITEMS.map((toc) => (
              <button
                key={toc.id}
                type="button"
                onClick={() => scrollToSection(toc.id)}
                className="rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-500 whitespace-nowrap shrink-0"
              >
                {toc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: Definition, Detailed Explanation & Why We Use It */}
        {!focusPracticeSection && (
          <>
            <section
              id="sec-def"
              className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <div>
                <h2 className="text-sm font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                  Simple Definition
                </h2>
                <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                  {note.simpleDefinition}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Detailed Explanation
                </h3>
                {note.detailedExplanation.map((para, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              <div className="rounded-lg border border-purple-500/25 bg-purple-500/10 p-3.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                  Why We Use It
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {note.whyWeUseIt}
                </p>
              </div>
            </section>

            {/* Section 2: Syntax & Working Mechanism */}
            <section
              id="sec-syntax"
              className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Syntax Blueprint
                </h2>
                <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-cyan-300 overflow-x-auto">
                  {note.syntax}
                </pre>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Internal Working Mechanism
                </h2>
                <ol className="space-y-1.5 list-decimal pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {note.workingMechanism.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Section 3: Step-by-Step Trace & Real-World Applications */}
            <section
              id="sec-step"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-2.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Step-by-Step Walkthrough
                </h2>
                <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                  Scenario: {note.stepByStepExample.scenario}
                </p>
                <ol className="space-y-1.5 list-decimal pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {note.stepByStepExample.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-2.5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Real-World Applications
                </h2>
                <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {note.realWorldApplications.map((app, idx) => (
                    <li key={idx}>{app}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Section 4: Java Code Examples */}
            <section
              id="sec-code"
              className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-500" />
                Java Code Examples ({note.codeExamples.length})
              </h2>

              <div className="space-y-4">
                {note.codeExamples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-xs font-semibold text-slate-800 dark:text-white">
                        Example {idx + 1}: {ex.title}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(`ex-${idx}`, ex.code)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                        >
                          {copiedId === `ex-${idx}` ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedId === `ex-${idx}` ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onLoadInPlayground(
                              `M${currentMeta.order}: ${ex.title}`,
                              ex.code,
                              ex.expectedOutput,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          <Play className="w-3 h-3" />
                          Run in Playground
                        </button>
                      </div>
                    </div>

                    <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto">
                      {ex.code}
                    </pre>

                    <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 space-y-2">
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-800 dark:text-white">Explanation: </span>
                        {ex.explanation}
                      </p>
                      <div className="rounded-lg bg-slate-900 text-emerald-300 p-2.5 font-mono text-xs whitespace-pre-wrap">
                        Expected Output:{'\n'}
                        {ex.expectedOutput}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 5: Common Mistakes & Advantages / Disadvantages */}
            <section
              id="sec-tradeoffs"
              className="grid grid-cols-1 lg:grid-cols-3 gap-4"
            >
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Common Mistakes
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {note.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  Advantages
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {note.advantages.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <ThumbsDown className="w-3.5 h-3.5" />
                  Disadvantages &amp; Caveats
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {note.disadvantages.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Section 6: Module Interview Questions & Revision Notes */}
            <section
              id="sec-interview"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Module Interview Questions
                </h2>
                <div className="space-y-3">
                  {note.interviewQuestions.map((qa, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1"
                    >
                      <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400">
                        {qa.difficulty}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {qa.question}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {qa.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Rapid Revision Sheet
                </h2>
                <ul className="space-y-2 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {note.revisionNotes.map((bullet, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </>
        )}

        {/* Section 7: Practice Problems for this Module */}
        <section
          id="sec-practice"
          className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-cyan-500" />
                {currentMeta.shortTitle} Coding Practice Problems ({problems.length} implemented)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Includes Beginner, Intermediate, and Advanced exercises with complexity analysis, expected output, and solutions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setPracticeTierFilter(tier)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize ${
                    practiceTierFilter === tier
                      ? 'bg-cyan-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredProblems.map((prob) => {
              const solved = progress.solvedProblemIds.includes(prob.id);
              const open = Boolean(expandedProblems[prob.id]);
              return (
                <div
                  key={prob.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 overflow-hidden"
                >
                  <div className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 capitalize tabular-nums">
                        {prob.tier} · Time {prob.timeComplexity} · Space {prob.spaceComplexity}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {prob.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {prob.problemStatement}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleProblemSolved(prob.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                          solved
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {solved ? 'Solved' : 'Mark Solved'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProblems((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        {open ? 'Hide Solution' : 'View Solution'}
                        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {open && (
                    <div className="border-t border-slate-200 dark:border-slate-800 p-3.5 space-y-3 bg-white dark:bg-slate-950/70">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Reference Solution
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onLoadInPlayground(
                              prob.title,
                              prob.solutionCode,
                              prob.expectedOutput,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          <Play className="w-3 h-3" />
                          Open in Playground
                        </button>
                      </div>
                      <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-slate-100 overflow-x-auto">
                        {prob.solutionCode}
                      </pre>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">Explanation: </span>
                        {prob.explanation}
                      </p>
                      <div className="rounded-lg bg-slate-900 text-emerald-300 p-2.5 font-mono text-xs whitespace-pre-wrap">
                        Expected Output: {prob.expectedOutput}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Sticky Previous / Next Module Navigation */}
        <div className="sticky bottom-2 sm:bottom-3 z-20 rounded-xl border border-slate-200 dark:border-cyan-500/30 bg-white/95 dark:bg-[#090f24]/95 backdrop-blur-md shadow-lg p-2 sm:p-2.5 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            disabled={!prevModule}
            onClick={() => prevModule && onSelectModule(prevModule.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              prevModule
                ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {prevModule ? `Previous: M${prevModule.order} ${prevModule.shortTitle}` : 'First Module'}
            </span>
          </button>

          <span className="hidden sm:inline-block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
            Module {currentMeta.order} / {JAVA_MODULES.length}
          </span>

          <button
            type="button"
            disabled={!nextModule}
            onClick={() => nextModule && onSelectModule(nextModule.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              nextModule
                ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span className="truncate">
              {nextModule ? `Next: M${nextModule.order} ${nextModule.shortTitle}` : 'Course Complete'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
