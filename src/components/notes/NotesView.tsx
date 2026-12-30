import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Check,
  ListTree,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { NOTE_CATEGORIES, NOTE_TOPICS, getNoteTopicById } from '../../data/notes';
import type { NotesProgress } from '../../types/notes';
import { TopicDiagram } from './TopicDiagram';
import { NotesPracticeSection } from './NotesPracticeSection';

interface NotesViewProps {
  initialTopicId?: string;
  progress: NotesProgress;
  onToggleCompleted: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onSelectTopic: (topicId: string) => void;
  onSaveMcqScore: (topicId: string, answered: number, correct: number) => void;
}

type TopicFilter = 'all' | 'bookmarked' | 'completed' | 'remaining';

const TOC_SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'section-definition', label: '1. Definition & Intro' },
  { id: 'section-why', label: '2. Why We Use It' },
  { id: 'section-steps', label: '3. Step-by-Step Guide' },
  { id: 'section-diagram', label: '4. Visual Diagram' },
  { id: 'section-types', label: '5. Types & Variants' },
  { id: 'section-operations', label: '6. Key Operations' },
  { id: 'section-examples', label: '7. Real-World Uses' },
  { id: 'section-proscons', label: '8. Pros & Cons' },
  { id: 'section-complexity', label: '9. Time & Space' },
  { id: 'section-code', label: '10. Java & Python' },
  { id: 'section-interview', label: '11. Interview Q&A' },
  { id: 'section-points', label: '12. Key Takeaways' },
  { id: 'section-practice', label: '13. Practice & Quiz' },
];

export const NotesView: React.FC<NotesViewProps> = ({
  initialTopicId,
  progress,
  onToggleCompleted,
  onToggleBookmark,
  onSelectTopic,
  onSaveMcqScore,
}) => {
  const [activeTopicId, setActiveTopicId] = useState<string>(
    () => getNoteTopicById(initialTopicId ?? progress.lastTopicId).id,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<TopicFilter>('all');
  const [codeLang, setCodeLang] = useState<'java' | 'python'>('java');
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileTopicsOpen, setMobileTopicsOpen] = useState(false);

  const articleScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTopicId) {
      const match = getNoteTopicById(initialTopicId);
      setActiveTopicId(match.id);
    }
  }, [initialTopicId]);

  const activeTopic = useMemo(() => getNoteTopicById(activeTopicId), [activeTopicId]);
  const activeIndex = NOTE_TOPICS.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = activeIndex > 0 ? NOTE_TOPICS[activeIndex - 1] : null;
  const nextTopic = activeIndex < NOTE_TOPICS.length - 1 ? NOTE_TOPICS[activeIndex + 1] : null;

  const isCompleted = progress.completedIds.includes(activeTopic.id);
  const isBookmarked = progress.bookmarkedIds.includes(activeTopic.id);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NOTE_TOPICS.filter((topic) => {
      if (filterMode === 'bookmarked' && !progress.bookmarkedIds.includes(topic.id)) return false;
      if (filterMode === 'completed' && !progress.completedIds.includes(topic.id)) return false;
      if (filterMode === 'remaining' && progress.completedIds.includes(topic.id)) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.category.toLowerCase().includes(q) ||
        topic.subtopics.some((s) => s.toLowerCase().includes(q)) ||
        topic.definition.toLowerCase().includes(q)
      );
    });
  }, [filterMode, progress.bookmarkedIds, progress.completedIds, searchQuery]);

  const handleChooseTopic = (id: string) => {
    setActiveTopicId(id);
    onSelectTopic(id);
    setMobileTopicsOpen(false);
    articleScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCode = async () => {
    const text = (codeLang === 'java' ? activeTopic.javaCode : activeTopic.pythonCode).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const visibleTocSections = useMemo(() => {
    if (!activeTopic.patterns || activeTopic.patterns.length === 0) return TOC_SECTIONS;
    const idx = TOC_SECTIONS.findIndex((s) => s.id === 'section-operations');
    return [
      ...TOC_SECTIONS.slice(0, idx + 1),
      { id: 'section-patterns', label: '6b. Patterns & Code' },
      ...TOC_SECTIONS.slice(idx + 1),
    ];
  }, [activeTopic.patterns]);

  const completedCount = progress.completedIds.length;
  const completionPct = Math.round((completedCount / NOTE_TOPICS.length) * 100);

  const topicBrowserBody = (
    <div className="flex flex-col h-full bg-white/90 dark:bg-[#070b1a] p-3.5 gap-3">
      <div className="flex items-center justify-between lg:hidden">
        <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
          DSA Curriculum ({NOTE_TOPICS.length})
        </span>
        <button
          type="button"
          onClick={() => setMobileTopicsOpen(false)}
          aria-label="Close topic browser"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Curriculum Progress Summary */}
      <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">Curriculum Mastery</span>
          <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
            {completedCount}/{NOTE_TOPICS.length} ({completionPct}%)
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
          <span>Bookmarked: {progress.bookmarkedIds.length}</span>
          <span>Remaining: {NOTE_TOPICS.length - completedCount}</span>
        </div>
      </div>

      {/* Topic Search */}
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search notes & concepts..."
          aria-label="Search DSA learning notes"
          className="w-full min-h-[42px] sm:min-h-0 pl-8 pr-2.5 py-2 sm:py-1.5 text-base sm:text-xs rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Filter Segmented Control */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'bookmarked', label: 'Saved' },
            { id: 'completed', label: 'Done' },
            { id: 'remaining', label: 'Todo' },
          ] as Array<{ id: TopicFilter; label: string }>
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterMode(f.id)}
            className={`py-1 rounded-md font-medium transition-colors ${
              filterMode === f.id
                ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Categorized Topic List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {filteredTopics.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            No matching topics found.
          </p>
        ) : (
          NOTE_CATEGORIES.map((category) => {
            const group = filteredTopics.filter((t) => t.category === category);
            if (group.length === 0) return null;
            return (
              <div key={category} className="space-y-1">
                <div className="px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {category}
                </div>
                {group.map((topic) => {
                  const active = topic.id === activeTopic.id;
                  const done = progress.completedIds.includes(topic.id);
                  const saved = progress.bookmarkedIds.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleChooseTopic(topic.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'border-cyan-500/50 bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 font-semibold'
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate flex items-center gap-2 min-w-0">
                        <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                          {String(topic.order).padStart(2, '0')}
                        </span>
                        <span className="truncate">{topic.title}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        {saved && <Bookmark className="w-3 h-3 text-purple-400 fill-purple-400" />}
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">
      {/* Desktop Left Curriculum Navigator */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 shrink-0 border-r border-slate-200 dark:border-slate-800/90 overflow-hidden">
        {topicBrowserBody}
      </aside>

      {/* Mobile Topics Drawer */}
      {mobileTopicsOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="anim-page-enter fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileTopicsOpen(false)}
            aria-hidden="true"
          />
          <aside className="anim-drawer-left relative z-10 w-80 max-w-[85vw] h-full border-r border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {topicBrowserBody}
          </aside>
        </div>
      )}

      {/* Main Reading Workspace */}
      <div ref={articleScrollRef} className="flex-1 min-w-0 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
        <article key={activeTopic.id} className="anim-fade-up max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-10">
          {/* Mobile Topic Switcher Bar */}
          <div className="space-y-2 lg:hidden">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileTopicsOpen(true)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-500" />
                Topics ({activeTopic.order}/{NOTE_TOPICS.length})
              </button>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedCount}/{NOTE_TOPICS.length} completed
              </span>
            </div>

            {/* Horizontal Section Jump Strip for phones/tablets */}
            <div className="xl:hidden flex overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
              {visibleTocSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0 hover:border-cyan-500/40"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Hero Header */}
          <header className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400 font-semibold">
                Topic {String(activeTopic.order).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeTopic.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {activeTopic.readingTimeMin} min read
              </span>
            </div>

            <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 dark:text-white text-balance">
              {activeTopic.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Subtopics: {activeTopic.subtopics.join(' · ')}
            </p>

            {/* Primary Actions: Mark Done + Bookmark */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 pt-1">

              <button
                type="button"
                onClick={() => onToggleCompleted(activeTopic.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {isCompleted ? 'Completed' : 'Mark Done'}
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(activeTopic.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
                  isBookmarked
                    ? 'border-purple-500/60 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-purple-500/50'
                }`}
              >
                <Bookmark className={`w-4 h-4 shrink-0 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
            </div>
          </header>

          {/* 1. Definition & Introduction */}
          <section id="section-definition" className="space-y-2.5">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              01. Definition &amp; Introduction
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
              {activeTopic.definition}
            </p>
          </section>

          {/* 2. Why We Use It */}
          <section id="section-why" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              02. Why We Use {activeTopic.title}
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
              {activeTopic.whyUse.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </section>

          {/* 3. How It Works Step by Step */}
          <section id="section-steps" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              03. How It Works Step by Step
            </h2>
            <ol className="space-y-2.5">
              {activeTopic.stepByStep.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/80 text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                >
                  <span className="font-mono tabular-nums text-xs font-semibold text-cyan-600 dark:text-cyan-400 mt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Visual Diagram */}
          <section id="section-diagram" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              04. Architecture &amp; Visual Diagram
            </h2>
            <TopicDiagram kind={activeTopic.diagram.kind} caption={activeTopic.diagram.caption} />
          </section>

          {/* 5. Types & Classifications */}
          <section id="section-types" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              05. Types &amp; Classifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeTopic.types.map((t, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/80 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-cyan-600 dark:text-cyan-300">
                    {t.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {t.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Important Operations */}
          <section id="section-operations" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              06. Important Operations
            </h2>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/80 overflow-x-auto">
              {(() => {
                const hasSyntax = activeTopic.operations.some((op) => Boolean(op.syntax));
                return (
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4 font-semibold">Operation</th>
                        {hasSyntax && <th className="py-3 px-4 font-semibold">Syntax</th>}
                        <th className="py-3 px-4 font-semibold">Behavior</th>
                        <th className="py-3 px-4 font-semibold text-right">Complexity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {activeTopic.operations.map((op, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                          <td className="py-2.5 px-3 sm:px-4 font-medium text-slate-900 dark:text-white sm:whitespace-nowrap">
                            {op.name}
                          </td>
                          {hasSyntax && (
                            <td className="py-2.5 px-3 sm:px-4 font-mono text-xs text-purple-700 dark:text-purple-300">
                              {op.syntax ? <code>{op.syntax}</code> : '—'}
                            </td>
                          )}
                          <td className="py-2.5 px-3 sm:px-4 text-slate-600 dark:text-slate-300">
                            {op.description}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                            {op.complexity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </section>

          {/* Patterns & Core Problem Recipes */}
          {activeTopic.patterns && activeTopic.patterns.length > 0 && (
            <section id="section-patterns" className="space-y-3">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                Core Patterns &amp; Problem Templates
              </h2>
              <div className="space-y-3.5">
                {activeTopic.patterns.map((pat, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/80 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                        {pat.name}
                      </h3>
                      {pat.complexity && (
                        <span className="font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                          {pat.complexity}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-purple-700 dark:text-purple-300">
                      Use Case: {pat.useCase}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {pat.explanation}
                    </p>
                    {pat.codeJava && (
                      <pre className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-3 overflow-x-auto text-xs font-mono leading-relaxed">
                        <code>{pat.codeJava}</code>
                      </pre>
                    )}
                    {pat.codePython && (
                      <pre className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-300 p-3 overflow-x-auto text-xs font-mono leading-relaxed">
                        <code>{pat.codePython}</code>
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Real-World Examples */}
          <section id="section-examples" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              07. Real-World Applications
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
              {activeTopic.realWorldExamples.map((ex, idx) => (
                <li key={idx}>{ex}</li>
              ))}
            </ul>
          </section>

          {/* 8. Advantages & Disadvantages */}
          <section id="section-proscons" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              08. Advantages &amp; Disadvantages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/15 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  Advantages
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-4 leading-relaxed">
                  {activeTopic.advantages.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 dark:bg-rose-950/15 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                  Disadvantages &amp; Tradeoffs
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-4 leading-relaxed">
                  {activeTopic.disadvantages.map((dis, idx) => (
                    <li key={idx}>{dis}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 9. Time & Space Complexity */}
          <section id="section-complexity" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              09. Time &amp; Space Complexity
            </h2>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 p-4 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 text-xs">Best Case</div>
                  <div className="mt-1 font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {activeTopic.complexity.best}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 text-xs">Average Case</div>
                  <div className="mt-1 font-mono tabular-nums font-semibold text-cyan-600 dark:text-cyan-400">
                    {activeTopic.complexity.average}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 text-xs">Worst Case</div>
                  <div className="mt-1 font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                    {activeTopic.complexity.worst}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400 text-xs">Space</div>
                  <div className="mt-1 font-mono tabular-nums font-semibold text-purple-600 dark:text-purple-400">
                    {activeTopic.complexity.space}
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTopic.complexity.note}
              </p>
            </div>
          </section>

          {/* 10. Java & Python Implementations */}
          <section id="section-code" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                10. Java &amp; Python Implementation
              </h2>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-900 text-xs">
                  <button
                    type="button"
                    onClick={() => setCodeLang('java')}
                    className={`px-3 py-1 rounded-md font-medium transition-colors ${
                      codeLang === 'java' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Java
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeLang('python')}
                    className={`px-3 py-1 rounded-md font-medium transition-colors ${
                      codeLang === 'python' ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Python
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:border-cyan-500"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
              {(codeLang === 'java' ? activeTopic.javaCode : activeTopic.pythonCode).map(
                (line, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="w-5 shrink-0 select-none text-right text-slate-500 tabular-nums">
                      {idx + 1}
                    </span>
                    <code className="whitespace-pre">{line}</code>
                  </div>
                ),
              )}
            </pre>
          </section>

          {/* 11. Common Interview Questions */}
          <section id="section-interview" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              11. Common Interview Questions
            </h2>
            <div className="space-y-3">
              {activeTopic.interviewQuestions.map((iq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/80 p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {iq.question}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {iq.keyInsight}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 12. Important Points to Remember */}
          <section id="section-points" className="space-y-3">
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              12. Important Points to Remember
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5 leading-relaxed">
              {activeTopic.importantPoints.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </section>

          {/* Practice & Revision */}
          <NotesPracticeSection
            key={activeTopic.id}
            topic={activeTopic}
            savedScore={progress.mcqScores[activeTopic.id]}
            onSaveMcqScore={onSaveMcqScore}
          />

          {/* Prev / Next Topic Navigation */}
          <nav
            aria-label="Topic pagination"
            className="pt-6 pb-16 sm:pb-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
          >
            {prevTopic ? (
              <button
                type="button"
                onClick={() => handleChooseTopic(prevTopic.id)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 hover:border-cyan-500/60 text-left transition-colors min-w-0"
              >
                <ChevronLeft className="w-4 h-4 text-cyan-500 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Previous Topic</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {prevTopic.title}
                  </div>
                </div>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextTopic && (
              <button
                type="button"
                onClick={() => handleChooseTopic(nextTopic.id)}
                className="flex items-center justify-end gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24]/90 hover:border-cyan-500/60 text-right transition-colors min-w-0"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Next Topic</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {nextTopic.title}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-cyan-500 shrink-0" />
              </button>
            )}
          </nav>
        </article>
      </div>

      {/* Right Sticky Table of Contents */}
      <aside className="hidden xl:flex xl:flex-col w-60 shrink-0 border-l border-slate-200 dark:border-slate-800/90 bg-white/70 dark:bg-[#070b1a]/80 p-4 overflow-y-auto">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
          <ListTree className="w-4 h-4 text-cyan-500" />
          On This Page
        </div>
        <nav className="mt-3 space-y-1" aria-label="Table of contents">
          {visibleTocSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className="w-full text-left px-2.5 py-1.5 rounded-md text-xs text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors truncate"
            >
              {sec.label}
            </button>
          ))}
        </nav>
      </aside>
    </div>
  );
};
