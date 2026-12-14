import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareText, Play, Search } from 'lucide-react';
import { JS_INTERVIEW_QA, JS_TRACKS, JS_TRACK_LABEL_MAP } from '../../data/javascript';
import type { JsInterviewQa, JsTrackId } from '../../types/javascript';

interface JavaScriptInterviewViewProps {
  onRunInSandbox?: (code: string, title: string) => void;
}

export const JavaScriptInterviewView: React.FC<JavaScriptInterviewViewProps> = ({
  onRunInSandbox,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | JsInterviewQa['category']>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | JsTrackId>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JS_INTERVIEW_QA.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keyTakeaway.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, trackFilter, query]);

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-amber-500" />
            JavaScript Interview &amp; Output Prediction Hub ({JS_INTERVIEW_QA.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Senior-grade interview explanations covering Hoisting/TDZ, Coercion, Closures, this Binding, Prototypes, Event Loop tracing, and Memory Safety.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="js-iq-cat" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Category
            </label>
            <select
              id="js-iq-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | JsInterviewQa['category'])}
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All Categories ({JS_INTERVIEW_QA.length})</option>
              <option value="Concept Deep Dive">Concept Deep Dive</option>
              <option value="Output Prediction">Output Prediction Traps</option>
              <option value="Debugging & Architecture">Debugging &amp; Architecture</option>
            </select>
          </div>

          <div>
            <label htmlFor="js-iq-track" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Track
            </label>
            <select
              id="js-iq-track"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value as 'all' | JsTrackId)}
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="all">All 5 Tracks</option>
              {JS_TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="js-iq-search" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Search Questions
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="js-iq-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search TDZ, Event Loop, Proxy..."
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-3">
        {filtered.map((item, idx) => {
          const isOpen = expandedIds[item.id] ?? idx < 3;
          return (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-medium text-amber-600 dark:text-amber-400 tabular-nums">
                    Q{idx + 1} · {item.category} · {item.difficulty} · {JS_TRACK_LABEL_MAP[item.track]}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    {item.question}
                  </h3>
                </div>
                <span className="p-1 text-slate-400 shrink-0">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  {item.codeSnippet && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Trace Snippet
                        </span>
                        {onRunInSandbox && (
                          <button
                            type="button"
                            onClick={() => onRunInSandbox(item.codeSnippet!, item.question)}
                            className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                          >
                            <Play className="w-3 h-3" />
                            Run in Sandbox
                          </button>
                        )}
                      </div>
                      <pre className="p-3 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                        {item.codeSnippet}
                      </pre>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.answer}
                  </p>

                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-900 dark:text-emerald-100">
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
