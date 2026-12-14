import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Play, Search } from 'lucide-react';
import { CPP_INTERVIEW_QA } from '../../data/cpp';
import type { CppInterviewCategory } from '../../types/cpp';

interface CppInterviewViewProps {
  onRunInSandbox: (code: string, title: string, stdin?: string) => void;
}

const CATEGORIES: Array<CppInterviewCategory | 'All'> = [
  'All',
  'DSA Concepts & Trees/Graphs',
  'Complexity & Sorting',
  'OOPs Deep Dive',
  'C++ & Memory',
];

export const CppInterviewView: React.FC<CppInterviewViewProps> = ({ onRunInSandbox }) => {
  const [category, setCategory] = useState<CppInterviewCategory | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'PDF DSA Bank (50 Q&As)' | 'C++ & OOPs Mastery'>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandAll, setExpandAll] = useState(false);

  const filteredQa = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CPP_INTERVIEW_QA.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.answer.toLowerCase().includes(q) &&
        !item.keyTakeaway.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, sourceFilter, search]);

  const toggleAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    const map: Record<string, boolean> = {};
    for (const item of filteredQa) map[item.id] = next;
    setExpanded(map);
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              70 Interview Q&amp;As — All 50 PDF DSA Questions + 20 C++ &amp; OOPs Deep Dives
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Showing {filteredQa.length} of {CPP_INTERVIEW_QA.length} Q&amp;As
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search interview bank..."
                aria-label="Search C++ interview Q&As"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(
                    e.target.value as 'all' | 'PDF DSA Bank (50 Q&As)' | 'C++ & OOPs Mastery',
                  )
                }
                aria-label="Filter interview Q&As by source"
                className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">All Sources (70)</option>
                <option value="PDF DSA Bank (50 Q&As)">PDF 50 DSA Questions</option>
                <option value="C++ & OOPs Mastery">C++ &amp; OOPs Mastery (20)</option>
              </select>

              <button
                type="button"
                onClick={toggleAll}
                className="min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                {expandAll ? 'Collapse All' : 'Expand All'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] sm:min-h-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-2.5">
        {filteredQa.map((item) => {
          const isOpen = Boolean(expanded[item.id]);
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>Q{item.number ?? '-'}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.difficulty}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-indigo-600 dark:text-indigo-400">{item.source}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    {item.question}
                  </h3>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.answer}
                  </p>

                  {item.codeSnippet && (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800">
                        <span className="text-[11px] font-mono text-slate-400">C++ Reference</span>
                        <button
                          type="button"
                          onClick={() =>
                            onRunInSandbox(
                              `#include <iostream>\nusing namespace std;\n\n${item.codeSnippet}\n\nint main() { return 0; }`,
                              `Q${item.number}: ${item.category}`,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded bg-indigo-600 hover:bg-indigo-500 px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          Run in Sandbox
                        </button>
                      </div>
                      <pre className="p-3 text-xs font-mono text-slate-100 overflow-x-auto">
                        <code>{item.codeSnippet}</code>
                      </pre>
                    </div>
                  )}

                  <div className="rounded-lg border border-sky-500/25 bg-sky-50/70 dark:bg-sky-950/25 px-3 py-2 text-xs text-sky-900 dark:text-sky-200">
                    <span className="font-semibold">Key Takeaway: </span>
                    {item.keyTakeaway}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
