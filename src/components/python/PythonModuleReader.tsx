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
  Menu,
  Play,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { PYTHON_LEVEL_META, PYTHON_MODULES } from '../../data/python/meta';
import { PYTHON_NOTES_MAP } from '../../data/python/notesIndex';
import { PYTHON_PROBLEMS_BY_MODULE } from '../../data/python/practiceIndex';
import { PYTHON_MCQS_BY_MODULE } from '../../data/python/mcqs';
import type {
  PythonCourseProgress,
  PythonLevel,
  PythonModuleId,
  PythonPracticeTier,
} from '../../types/python';

interface PythonModuleReaderProps {
  selectedModuleId: PythonModuleId;
  progress: PythonCourseProgress;
  onSelectModule: (id: PythonModuleId) => void;
  onToggleComplete: (id: PythonModuleId) => void;
  onToggleBookmark: (id: PythonModuleId) => void;
  onToggleProblemSolved: (problemId: string) => void;
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
  onStartModuleMcq: (id: PythonModuleId) => void;
  focusPracticeSection?: boolean;
}

const TOC_ITEMS = [
  { id: 'py-sec-def', label: '1. Definition & Intro' },
  { id: 'py-sec-syntax', label: '2. Syntax & Working' },
  { id: 'py-sec-examples', label: '3. Practical Examples' },
  { id: 'py-sec-program', label: '4. Complete Program' },
  { id: 'py-sec-tradeoffs', label: '5. Errors & Best Practices' },
  { id: 'py-sec-interview', label: '6. Interview & Revision' },
  { id: 'py-sec-practice', label: '7. Coding Practice' },
];

export const PythonModuleReader: React.FC<PythonModuleReaderProps> = ({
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
  const [practiceTierFilter, setPracticeTierFilter] = useState<PythonPracticeTier | 'all'>('all');
  const [expandedProblems, setExpandedProblems] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileModulesOpen, setMobileModulesOpen] = useState(false);

  const modIndex = useMemo(
    () => Math.max(0, PYTHON_MODULES.findIndex((m) => m.id === selectedModuleId)),
    [selectedModuleId],
  );
  const currentMeta = PYTHON_MODULES[modIndex] ?? PYTHON_MODULES[0];
  const note = PYTHON_NOTES_MAP[currentMeta.id];
  const problems = PYTHON_PROBLEMS_BY_MODULE[currentMeta.id] ?? [];
  const mcqs = PYTHON_MCQS_BY_MODULE[currentMeta.id] ?? [];

  const filteredProblems = useMemo(() => {
    if (practiceTierFilter === 'all') return problems;
    return problems.filter((p) => p.tier === practiceTierFilter);
  }, [practiceTierFilter, problems]);

  const isCompleted = progress.completedModuleIds.includes(currentMeta.id);
  const isBookmarked = progress.bookmarkedModuleIds.includes(currentMeta.id);

  const prevModule = modIndex > 0 ? PYTHON_MODULES[modIndex - 1] : null;
  const nextModule = modIndex < PYTHON_MODULES.length - 1 ? PYTHON_MODULES[modIndex + 1] : null;

  const groupedByLevel = useMemo(() => {
    const levels: PythonLevel[] = ['beginner', 'intermediate', 'advanced'];
    return levels.map((lvl) => ({
      level: lvl,
      label: PYTHON_LEVEL_META[lvl].label,
      modules: PYTHON_MODULES.filter((m) => m.level === lvl),
    }));
  }, []);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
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
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setMobileModulesOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 min-w-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            All 30 Modules (M{currentMeta.order}/{PYTHON_MODULES.length})
          </span>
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
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-emerald-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Python Curriculum (30)
              </span>
              <button
                type="button"
                onClick={() => setMobileModulesOpen(false)}
                aria-label="Close Python modules drawer"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3 space-y-3">
              {groupedByLevel.map((group) => (
                <div key={group.level} className="space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 px-1 pt-1">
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
                            ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 font-semibold'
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
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3 space-y-3 max-h-[78vh] overflow-y-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Curriculum (30 Modules)
          </div>
          {groupedByLevel.map((group) => (
            <div key={group.level} className="space-y-1">
              <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 px-1 pt-1">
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
                        ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 font-semibold'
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
        {/* Top Header */}
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 capitalize tabular-nums">
                Module {currentMeta.order} of {PYTHON_MODULES.length} · {currentMeta.level} ·{' '}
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
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium border whitespace-nowrap ${
                  prevModule
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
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
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  nextModule
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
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

          {!focusPracticeSection && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-0.5 sm:pb-0">
              {TOC_ITEMS.map((toc) => (
                <button
                  key={toc.id}
                  type="button"
                  onClick={() => scrollToSection(toc.id)}
                  className="rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-emerald-500/50 hover:text-emerald-500 whitespace-nowrap shrink-0"
                >
                  {toc.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {!focusPracticeSection && (
          <>
            {/* 1. Definition, Introduction, Why We Use It & Detailed Explanation */}
            <section
              id="py-sec-def"
              className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <div>
                <h2 className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Definition
                </h2>
                <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                  {note.definition}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Introduction
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {note.introduction}
                </p>
              </div>

              <div className="rounded-lg border border-purple-500/25 bg-purple-500/10 p-3.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                  Why We Use It
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {note.whyWeUseIt}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Detailed Explanation
                </h3>
                {note.detailedExplanation.map((para, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            </section>

            {/* 2. Syntax, Step-by-Step Working & Real-World Applications */}
            <section
              id="py-sec-syntax"
              className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  Syntax Reference
                </h2>
                <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-emerald-300 overflow-x-auto">
                  {note.syntax}
                </pre>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Step-by-Step Working
                  </h3>
                  <ol className="space-y-1.5 list-decimal pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {note.stepByStepWorking.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                    Real-World Applications
                  </h3>
                  <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {note.realWorldApplications.map((app, i) => (
                      <li key={i} className="leading-relaxed">
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 3. Practical Examples */}
            <section
              id="py-sec-examples"
              className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
            >
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-500" />
                Practical Examples ({note.practicalExamples.length})
              </h2>

              <div className="space-y-4">
                {note.practicalExamples.map((ex, idx) => (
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
                          onClick={() => handleCopy(`py-ex-${idx}`, ex.code)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                        >
                          {copiedId === `py-ex-${idx}` ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedId === `py-ex-${idx}` ? 'Copied' : 'Copy'}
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
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold"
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

            {/* 4. Complete Python Program */}
            <section
              id="py-sec-program"
              className="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Complete Module Program
                  </div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {note.completeProgram.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('py-complete-prog', note.completeProgram.code)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                  >
                    {copiedId === 'py-complete-prog' ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedId === 'py-complete-prog' ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLoadInPlayground(
                        note.completeProgram.title,
                        note.completeProgram.code,
                        note.completeProgram.expectedOutput,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    Run Full Program
                  </button>
                </div>
              </div>

              <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-slate-100 overflow-x-auto">
                {note.completeProgram.code}
              </pre>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-slate-800 dark:text-white">How It Works: </span>
                {note.completeProgram.explanation}
              </p>
              <div className="rounded-lg bg-slate-900 text-emerald-300 p-2.5 font-mono text-xs whitespace-pre-wrap">
                Expected Output:{'\n'}
                {note.completeProgram.expectedOutput}
              </div>
            </section>

            {/* 5. Advantages, Disadvantages, Common Errors, Best Practices */}
            <section
              id="py-sec-tradeoffs"
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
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

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Common Errors
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {note.commonErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Best Practices
                </h3>
                <ul className="space-y-1.5 list-disc pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {note.bestPractices.map((bp, i) => (
                    <li key={i}>{bp}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 6. Interview Questions & Rapid Revision Sheet */}
            <section
              id="py-sec-interview"
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-3">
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

              <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-3">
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

        {/* 7. Coding Practice Problems */}
        <section
          id="py-sec-practice"
          className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-emerald-500" />
                {currentMeta.shortTitle} Coding Practice ({problems.length} live problems · roadmap target {currentMeta.targetProblems.total})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Beginner, Intermediate, and Advanced challenges with complexity notes, expected output, and one-click Playground execution.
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
                      ? 'bg-emerald-600 text-white'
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
                      <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 capitalize tabular-nums">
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
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                        >
                          <Play className="w-3 h-3" />
                          Run in Playground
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
                        Expected Output:{'\n'}
                        {prob.expectedOutput}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Sticky Bottom Prev/Next Module Navigation */}
        <div className="sticky bottom-2 sm:bottom-3 z-20 rounded-xl border border-slate-200 dark:border-emerald-500/30 bg-white/95 dark:bg-[#090f24]/95 backdrop-blur-md shadow-lg p-2 sm:p-2.5 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            disabled={!prevModule}
            onClick={() => prevModule && onSelectModule(prevModule.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              prevModule
                ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {prevModule ? `Previous: M${prevModule.order} ${prevModule.shortTitle}` : 'First Module'}
            </span>
          </button>

          <span className="hidden sm:inline-block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
            Module {currentMeta.order} / {PYTHON_MODULES.length}
          </span>

          <button
            type="button"
            disabled={!nextModule}
            onClick={() => nextModule && onSelectModule(nextModule.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              nextModule
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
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
