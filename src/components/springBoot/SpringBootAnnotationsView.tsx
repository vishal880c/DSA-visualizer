import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Search, Tag } from 'lucide-react';
import { SPRING_BOOT_ANNOTATIONS } from '../../data/springBoot';
import type { SpringBootAnnotationCategory } from '../../types/springBoot';

const CATEGORY_TABS: Array<{ id: SpringBootAnnotationCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Categories' },
  { id: 'core-stereotype', label: 'Core & Stereotypes' },
  { id: 'configuration', label: 'Configuration' },
  { id: 'dependency-injection', label: 'DI & Scope' },
  { id: 'web-rest', label: 'Web & REST' },
  { id: 'validation', label: 'Validation' },
  { id: 'jpa-hibernate', label: 'JPA & Hibernate' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'aop', label: 'AOP' },
  { id: 'scheduling-async', label: 'Scheduling & Async' },
  { id: 'testing-resilience', label: 'Testing & Resilience' },
];

export const SpringBootAnnotationsView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SpringBootAnnotationCategory | 'all'>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SPRING_BOOT_ANNOTATIONS.filter((entry) => {
      if (categoryFilter !== 'all' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.categoryLabel.toLowerCase().includes(q) ||
        entry.packageHint.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.gotcha.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const handleCopy = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-500" />
              Spring Boot 4.2 Annotations &amp; Pitfalls Index ({SPRING_BOOT_ANNOTATIONS.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete Chapter 9 reference covering packages, idiomatic Java 25 usage, `@MockitoBean`, and `@Retryable` gotchas.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter @Transactional, @MockitoBean..."
              aria-label="Search Spring Boot annotations"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((entry) => (
          <article
            key={entry.name}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex flex-wrap items-center gap-1.5">
                <span>{entry.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {entry.packageHint}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white font-mono">
                {entry.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {entry.summary}
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Usage Example
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.name, entry.exampleCode)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
                  >
                    {copiedKey === entry.name ? (
                      <Check className="w-3 h-3 text-emerald-500" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === entry.name ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                  {entry.exampleCode}
                </pre>
              </div>

              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-900 dark:text-amber-100 leading-relaxed">
                  <span className="font-semibold">Gotcha: </span>
                  {entry.gotcha}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No Spring Boot annotations match your search.
        </div>
      )}
    </div>
  );
};
