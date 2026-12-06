import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Code2, Lightbulb, Play, Search } from 'lucide-react';
import { JAVA_INTERVIEW_BANK, JAVA_INTERVIEW_CATEGORIES } from '../../data/java/interviewBank';
import type { JavaInterviewCategoryId } from '../../types/java';

interface JavaInterviewViewProps {
  onLoadInPlayground: (title: string, code: string) => void;
}

export const JavaInterviewView: React.FC<JavaInterviewViewProps> = ({
  onLoadInPlayground,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<JavaInterviewCategoryId | 'all'>('all');
  const [difficulty, setDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return JAVA_INTERVIEW_BANK.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.followUpTip.toLowerCase().includes(q)
      );
    });
  }, [difficulty, search, selectedCategory]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Java Interview Preparation Hub
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              8 interview tracks covering Beginner, Intermediate, and Senior Java architectural depth ({JAVA_INTERVIEW_BANK.length} curated Q&amp;As).
            </p>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search interview questions..."
                aria-label="Search Java interview questions"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    difficulty === lvl
                      ? 'bg-purple-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Strip */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-0.5 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-cyan-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            All Categories ({JAVA_INTERVIEW_BANK.length})
          </button>
          {JAVA_INTERVIEW_CATEGORIES.map((cat) => {
            const count = JAVA_INTERVIEW_BANK.filter((i) => i.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-cyan-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                {cat.title} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {filteredEntries.map((entry, idx) => {
          const isOpen = Boolean(expandedIds[entry.id]);
          const catTitle =
            JAVA_INTERVIEW_CATEGORIES.find((c) => c.id === entry.category)?.title ?? entry.category;

          return (
            <div
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleExpand(entry.id)}
                className="w-full text-left p-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 tabular-nums">
                    Q{idx + 1} · {catTitle} · {entry.difficulty}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {entry.question}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed pt-2">
                    {entry.answer}
                  </p>

                  {entry.codeSnippet && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-b border-slate-800">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                          Java Illustration
                        </span>
                        <button
                          type="button"
                          onClick={() => onLoadInPlayground(entry.question.slice(0, 48), entry.codeSnippet!)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:text-cyan-300"
                        >
                          <Play className="w-3 h-3" />
                          Open in Playground
                        </button>
                      </div>
                      <pre className="p-3 font-mono text-xs text-slate-100 overflow-x-auto">
                        {entry.codeSnippet}
                      </pre>
                    </div>
                  )}

                  <div className="rounded-lg border border-purple-500/25 bg-purple-500/10 p-3 flex items-start gap-2 text-xs text-purple-800 dark:text-purple-200">
                    <Lightbulb className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Interviewer Follow-Up Tip: </span>
                      {entry.followUpTip}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredEntries.length === 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No interview questions matched your current category or search filter.
          </div>
        )}
      </div>
    </div>
  );
};
