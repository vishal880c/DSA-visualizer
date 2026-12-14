import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  MessageSquareText,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  SPRING_BOOT_INTERVIEW_QA,
  SPRING_BOOT_TRACKS,
  TRACK_LABEL_MAP,
} from '../../data/springBoot';
import type { SpringBootTrackId } from '../../types/springBoot';

const BOOT_4_CHECKLIST = [
  {
    id: 'chk-1',
    area: 'Baseline Stack',
    detail: 'Target Spring Boot 4.2.0, Spring Framework 7, Jackson 3 (tools.jackson.*), and Java 25.',
  },
  {
    id: 'chk-2',
    area: 'JPA & Boundaries',
    detail: 'Set spring.jpa.open-in-view=false, map immutable record DTOs inside @Transactional services, and never leak @Entity objects over HTTP.',
  },
  {
    id: 'chk-3',
    area: 'Schema & Migrations',
    detail: 'Use Flyway/Liquibase immutable versioned migrations (V1, V2...) in production with spring.jpa.hibernate.ddl-auto=validate.',
  },
  {
    id: 'chk-4',
    area: 'HTTP Clients & Tests',
    detail: 'Replace RestTemplate with RestClient (connect & read timeouts); replace @MockBean with @MockitoBean and modular test starters.',
  },
  {
    id: 'chk-5',
    area: 'Probes & Shutdown',
    detail: 'Keep /livez independent of DB outages, put DB/cache checks in /readyz, and enable server.shutdown=graceful with SIGTERM handling.',
  },
  {
    id: 'chk-6',
    area: 'Resilience & Virtual Threads',
    detail: 'Configure @EnableResilientMethods/@Retryable outside DB transactions, use Outbox+Inbox for messaging, and keep HikariCP pools bounded even with spring.threads.virtual.enabled=true.',
  },
];

export const SpringBootInterviewView: React.FC = () => {
  const [trackFilter, setTrackFilter] = useState<SpringBootTrackId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({ 'sb-iq-01': true });
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const filteredQa = useMemo(() => {
    return SPRING_BOOT_INTERVIEW_QA.filter((item) => {
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      if (difficultyFilter !== 'all' && item.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [difficultyFilter, trackFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = BOOT_4_CHECKLIST.filter((c) => checkedItems[c.id]).length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Interview Header & Filters */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-indigo-500" />
              Spring Boot Interview &amp; Production Hub ({SPRING_BOOT_INTERVIEW_QA.length} Q&amp;As)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Deep-dive architecture questions with code proofs, verification tips, and a Boot 4.2 / Java 25 production readiness checklist.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                trackFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              All Tracks
            </button>
            {SPRING_BOOT_TRACKS.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => setTrackFilter(tr.id)}
                className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                  trackFilter === tr.id
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tr.label}
              </button>
            ))}
          </div>

          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 w-full sm:w-auto pb-0.5 sm:pb-0">
            {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 sm:py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  difficultyFilter === diff
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {diff === 'all' ? 'All Levels' : diff}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Expandable Q&A List */}
      <div className="space-y-3">
        {filteredQa.map((qa) => {
          const open = Boolean(expandedIds[qa.id]);
          return (
            <article
              key={qa.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleExpand(qa.id)}
                className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {TRACK_LABEL_MAP[qa.track]} · {qa.difficulty}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    {qa.question}
                  </h3>
                </div>
                <span className="mt-1 text-slate-400 shrink-0">
                  {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {open && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-200/80 dark:border-slate-800/80 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-2">
                    {qa.answer}
                  </p>
                  {qa.codeSnippet && (
                    <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                      {qa.codeSnippet}
                    </pre>
                  )}
                  <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-2.5 flex items-start gap-2 text-xs text-cyan-900 dark:text-cyan-100">
                    <Compass className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">How to Verify: </span>
                      {qa.verifyHint}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Boot 4.2 & Java 25 Production Checklist */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Spring Boot 4.2 &amp; Java 25 Production Readiness Checklist
          </h3>
          <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {checkedCount} / {BOOT_4_CHECKLIST.length} verified
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {BOOT_4_CHECKLIST.map((item) => {
            const done = Boolean(checkedItems[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`text-left rounded-xl border p-3 flex items-start gap-2.5 transition-colors ${
                  done
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-emerald-500/35'
                }`}
              >
                {done ? (
                  <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {item.area}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
