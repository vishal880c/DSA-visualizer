import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Copy,
  Lightbulb,
  ListChecks,
  Menu,
  Play,
  Search,
  X,
} from 'lucide-react';
import {
  CPP_CHAPTER_MAP,
  CPP_CHAPTERS,
  CPP_MCQS,
  CPP_PRACTICE_PROBLEMS,
  CPP_TRACK_LABEL_MAP,
} from '../../data/cpp';
import type { CppChapterId, CppCourseProgress } from '../../types/cpp';

interface CppChapterReaderProps {
  selectedChapterId: CppChapterId;
  progress: CppCourseProgress;
  onSelectChapter: (id: CppChapterId) => void;
  onToggleComplete: (id: CppChapterId) => void;
  onToggleBookmark: (id: CppChapterId) => void;
  onStartChapterMcq: (id: CppChapterId) => void;
  onStartChapterPractice: (id: CppChapterId) => void;
  onRunInSandbox: (code: string, title: string, stdin?: string) => void;
}

export const CppChapterReader: React.FC<CppChapterReaderProps> = ({
  selectedChapterId,
  progress,
  onSelectChapter,
  onToggleComplete,
  onToggleBookmark,
  onStartChapterMcq,
  onStartChapterPractice,
  onRunInSandbox,
}) => {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);

  const chapter = CPP_CHAPTER_MAP[selectedChapterId] ?? CPP_CHAPTERS[0];
  const chapterIndex = CPP_CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prevChapter = chapterIndex > 0 ? CPP_CHAPTERS[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < CPP_CHAPTERS.length - 1
      ? CPP_CHAPTERS[chapterIndex + 1]
      : null;

  const isCompleted = progress.completedChapterIds.includes(chapter.id);
  const isBookmarked = progress.bookmarkedChapterIds.includes(chapter.id);
  const chapterMcqs = CPP_MCQS.filter((m) => m.chapterId === chapter.id);
  const chapterPractices = CPP_PRACTICE_PROBLEMS.filter((p) => p.chapterId === chapter.id);

  const filteredChapters = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return CPP_CHAPTERS;
    return CPP_CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.shortTitle.toLowerCase().includes(q) ||
        CPP_TRACK_LABEL_MAP[c.track].toLowerCase().includes(q) ||
        c.subtopics.some((s) => s.toLowerCase().includes(q)),
    );
  }, [sidebarSearch]);

  const handleCopyCode = async (key: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(key);
      setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const renderChapterNav = (onAfterSelect?: () => void) => (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={sidebarSearch}
          onChange={(e) => setSidebarSearch(e.target.value)}
          placeholder="Filter chapters & topics..."
          aria-label="Filter C++ chapters"
          className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 min-h-[42px] sm:min-h-0 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="space-y-1 pr-1 xl:max-h-[68vh] xl:overflow-y-auto">
        {filteredChapters.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            No matching chapters found.
          </p>
        ) : (
          filteredChapters.map((c) => {
            const active = c.id === chapter.id;
            const done = progress.completedChapterIds.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectChapter(c.id);
                  onAfterSelect?.();
                }}
                className={`w-full text-left rounded-lg px-2.5 py-2 min-h-[42px] sm:min-h-0 transition-colors flex items-start justify-between gap-2 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    Ch {c.order} · {CPP_TRACK_LABEL_MAP[c.track]}
                  </div>
                  <div className="text-xs font-semibold truncate">{c.shortTitle}</div>
                </div>
                {done && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                      active ? 'text-white' : 'text-emerald-500'
                    }`}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-start">
      {/* Mobile Chapter Trigger (< xl) */}
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-indigo-500/25 bg-white dark:bg-[#090f24] px-3.5 py-2">
        <button
          type="button"
          onClick={() => setMobileChaptersOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 min-w-0 min-h-[40px]"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            All {CPP_CHAPTERS.length} C++ Chapters (Ch {chapter.order}/{CPP_CHAPTERS.length})
          </span>
        </button>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate shrink-0">
          {CPP_TRACK_LABEL_MAP[chapter.track]}
        </span>
      </div>

      {/* Mobile Slide-Over Curriculum Drawer */}
      {mobileChaptersOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileChaptersOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-indigo-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                C++ Curriculum ({CPP_CHAPTERS.length})
              </span>
              <button
                type="button"
                onClick={() => setMobileChaptersOpen(false)}
                aria-label="Close C++ chapters menu"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-indigo-500 min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3">
              {renderChapterNav(() => setMobileChaptersOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Left Chapter Index Rail (Desktop) */}
      <aside className="hidden xl:block xl:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-3.5 sticky top-4">
        {renderChapterNav()}
      </aside>

      {/* Main Chapter Reading Pane */}
      <article className="xl:col-span-9 space-y-4 sm:space-y-5 min-w-0">
        {/* Chapter Title Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>Chapter {chapter.order} of {CPP_CHAPTERS.length}</span>
              <span aria-hidden="true"> · </span>
              <span>{CPP_TRACK_LABEL_MAP[chapter.track]}</span>
              <span aria-hidden="true"> · </span>
              <span>{chapter.estimatedMinutes} min read</span>
              {chapter.sourceNote && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-indigo-600 dark:text-indigo-400">{chapter.sourceNote}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(chapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium transition-colors whitespace-nowrap ${
                  isBookmarked
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-500/40'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500' : ''}`} />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button
                type="button"
                onClick={() => onToggleComplete(chapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
            {chapter.title}
          </h2>

          {/* Formal Definition Box (Clean all-around hairline, NO border-l-4) */}
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-950/30 p-3.5 space-y-1">
            <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Core Definition
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {chapter.definition}
            </p>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {chapter.overview}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            {chapterPractices.length > 0 && (
              <button
                type="button"
                onClick={() => onStartChapterPractice(chapter.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                Solve Chapter Coding Drill ({chapterPractices.length})
              </button>
            )}
            {chapterMcqs.length > 0 && (
              <button
                type="button"
                onClick={() => onStartChapterMcq(chapter.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500/50 whitespace-nowrap"
              >
                <ClipboardCheck className="w-3.5 h-3.5 text-sky-500" />
                Take Chapter Quiz ({chapterMcqs.length} MCQs)
              </button>
            )}
          </div>
        </section>

        {/* Detailed Concept Sections */}
        {chapter.sections.map((sec, idx) => (
          <section
            key={sec.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
                Section {idx + 1}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {sec.title}
              </h3>
            </div>

            {sec.definition && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">Definition: </span>
                {sec.definition}
              </div>
            )}

            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {sec.summary}
            </p>

            <div className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>{p}</p>
              ))}
            </div>

            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}

            {/* Flow Diagram */}
            {sec.flow && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {sec.flow.title}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {sec.flow.steps.map((step, sIdx) => (
                    <React.Fragment key={sIdx}>
                      <div className="rounded-lg border border-indigo-500/30 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-mono text-slate-800 dark:text-slate-200">
                        {step}
                      </div>
                      {sIdx < sec.flow!.steps.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
                {sec.flow.caption && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{sec.flow.caption}</p>
                )}
              </div>
            )}

            {/* Primary Data Table */}
            {sec.table && (
              <div className="space-y-2">
                {sec.table.caption && (
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {sec.table.caption}
                  </div>
                )}
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead className="bg-slate-100 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200">
                      <tr>
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950/40">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-300 ${
                                cIdx === 0 ? 'font-medium text-slate-900 dark:text-white' : ''
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* C++ Code Examples */}
            {sec.codeSnippets &&
              sec.codeSnippets.map((snip, sIdx) => {
                const copyKey = `${sec.id}-snip-${sIdx}`;
                return (
                  <div
                    key={copyKey}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950 text-slate-100"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-900 border-b border-slate-800">
                      <span className="text-xs font-semibold text-slate-200">{snip.title}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(copyKey, snip.code)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap"
                        >
                          {copiedId === copyKey ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRunInSandbox(snip.code, snip.title, snip.stdin)}
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[11px] font-semibold text-white whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          Run in C++17 Sandbox
                        </button>
                      </div>
                    </div>
                    <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-100">
                      <code>{snip.code}</code>
                    </pre>
                    {snip.output && (
                      <div className="px-4 py-2.5 bg-slate-900/80 border-t border-slate-800 space-y-1">
                        <div className="text-[11px] font-semibold text-emerald-400">
                          Expected Output
                        </div>
                        <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap">
                          {snip.output}
                        </pre>
                      </div>
                    )}
                    {snip.notes && (
                      <div className="px-4 py-2 bg-slate-900/50 border-t border-slate-800 text-[11px] text-slate-400">
                        {snip.notes}
                      </div>
                    )}
                  </div>
                );
              })}

            {sec.callout && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <span className="font-semibold">{sec.callout.label}: </span>
                {sec.callout.text}
              </div>
            )}
          </section>
        ))}

        {/* Mindset Rule, Pitfalls & Rapid Revision */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-6 space-y-5">
          <div className="rounded-xl border border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/25 p-4 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                Mental Model Rule
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 mt-0.5">
                {chapter.mindsetRule}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-rose-500/25 bg-rose-50/60 dark:bg-rose-950/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4" />
                Common Pitfalls to Avoid
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {chapter.commonConfusions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-500/25 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ListChecks className="w-4 h-4" />
                Rapid Revision Sheet
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
                {chapter.revisionBullets.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Chapter Nav */}
          <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 min-w-0 text-xs font-semibold ${
                prevChapter
                  ? 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-500/50'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {prevChapter ? `Prev: Ch ${prevChapter.order} ${prevChapter.shortTitle}` : 'First Chapter'}
              </span>
            </button>

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 min-w-0 text-xs font-semibold ${
                nextChapter
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0 hidden sm:inline" />
              <span className="truncate">
                {nextChapter ? `Next: Ch ${nextChapter.order} ${nextChapter.shortTitle}` : 'All Chapters Done'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>
      </article>
    </div>
  );
};
