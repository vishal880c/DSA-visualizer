import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageSquareText,
  Play,
  Search,
} from 'lucide-react';
import {
  PYTHON_INTERVIEW_BANK,
  PYTHON_INTERVIEW_CATEGORIES,
} from '../../data/python/interviewBank';
import type { PythonInterviewCategoryId } from '../../types/python';

interface PythonInterviewViewProps {
  onLoadInPlayground: (title: string, code: string) => void;
}

export const PythonInterviewView: React.FC<PythonInterviewViewProps> = ({
  onLoadInPlayground,
}) => {
  const [selectedCat, setSelectedCat] = useState<PythonInterviewCategoryId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [searchText, setSearchText] = useState('');
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of PYTHON_INTERVIEW_CATEGORIES) map[c.id] = c.label;
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return PYTHON_INTERVIEW_BANK.filter((item) => {
      if (selectedCat !== 'all' && item.category !== selectedCat) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.followUpTip.toLowerCase().includes(q)
      );
    });
  }, [difficultyFilter, searchText, selectedCat]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquareText className="w-4.5 h-4.5 text-emerald-500" />
              Python Interview Preparation Hub ({PYTHON_INTERVIEW_BANK.length} Q&amp;As · 13 Categories)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Covers Python Basics through Decorators, GIL/Multithreading, Memory Internals, Django, Flask, FastAPI, and SQL Integration.
            </p>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search interview Q&As..."
                aria-label="Search Python interview questions"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as 'all' | 'Easy' | 'Medium' | 'Hard')
              }
              aria-label="Filter interview difficulty"
              className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="all">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {/* 13 Category Tabs */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
              selectedCat === 'all'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            All 13 Topics ({PYTHON_INTERVIEW_BANK.length})
          </button>
          {PYTHON_INTERVIEW_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                selectedCat === cat.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const isOpen = openMap[item.id] ?? true;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenMap((prev) => ({ ...prev, [item.id]: !isOpen }))}
                className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {categoryLabelMap[item.category]} · {item.difficulty}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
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
                <div className="px-4 pb-4 pt-1 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-2">
                    {item.answer}
                  </p>

                  {item.codeSnippet && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
                        <span>Python Snippet</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(item.id, item.codeSnippet ?? '')}
                            className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                          >
                            {copiedId === item.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            {copiedId === item.id ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onLoadInPlayground(item.question, item.codeSnippet ?? '')}
                            className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold"
                          >
                            <Play className="w-3 h-3" />
                            Run in Playground
                          </button>
                        </div>
                      </div>
                      <pre className="p-3 font-mono text-xs text-slate-100 overflow-x-auto">
                        {item.codeSnippet}
                      </pre>
                    </div>
                  )}

                  <div className="rounded-lg border border-purple-500/25 bg-purple-500/10 p-2.5 text-xs text-purple-800 dark:text-purple-200">
                    <span className="font-semibold">Interviewer Follow-up Tip: </span>
                    {item.followUpTip}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No interview questions match your filter.
          </div>
        )}
      </div>
    </div>
  );
};
