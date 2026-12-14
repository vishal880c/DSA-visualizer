import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Info,
  ListChecks,
  Menu,
  Play,
  Search,
  Workflow,
  X,
} from 'lucide-react';
import {
  PYTHON_GUIDE_CHAPTERS,
  PYTHON_GUIDE_TRACKS,
  PYTHON_GUIDE_TRACK_LABEL_MAP,
} from '../../data/python/guide';
import type {
  PythonGuideChapterId,
  PythonGuideFlowDiagram,
  PythonGuideProgress,
  PythonGuideTable,
} from '../../types/pythonGuide';

interface PythonGuideReaderProps {
  selectedChapterId: PythonGuideChapterId;
  progress: PythonGuideProgress;
  onSelectChapter: (id: PythonGuideChapterId) => void;
  onToggleComplete: (id: PythonGuideChapterId) => void;
  onToggleBookmark: (id: PythonGuideChapterId) => void;
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
}

const FlowDiagramBlock: React.FC<{ flow: PythonGuideFlowDiagram }> = ({ flow }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2.5">
    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
      <Workflow className="w-3.5 h-3.5 shrink-0" />
      {flow.title}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {flow.steps.map((step, i) => (
        <React.Fragment key={i}>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090f24] px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100">
            <span className="text-emerald-600 dark:text-emerald-400 font-mono mr-1.5 tabular-nums">
              {i + 1}.
            </span>
            {step}
          </div>
          {i < flow.steps.length - 1 && (
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          )}
        </React.Fragment>
      ))}
    </div>
    {flow.caption && (
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        {flow.caption}
      </p>
    )}
  </div>
);

const DataTableBlock: React.FC<{ table: PythonGuideTable }> = ({ table }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
    {table.caption && (
      <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200">
        {table.caption}
      </div>
    )}
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
            {table.headers.map((h, i) => (
              <th
                key={i}
                className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="bg-white dark:bg-[#090f24]/60 hover:bg-slate-50 dark:hover:bg-slate-900/40"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-300 align-top leading-relaxed tabular-nums ${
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
);

export const PythonGuideReader: React.FC<PythonGuideReaderProps> = ({
  selectedChapterId,
  progress,
  onSelectChapter,
  onToggleComplete,
  onToggleBookmark,
  onLoadInPlayground,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);

  const chapterIdx = useMemo(
    () => Math.max(0, PYTHON_GUIDE_CHAPTERS.findIndex((c) => c.id === selectedChapterId)),
    [selectedChapterId],
  );
  const chapter = PYTHON_GUIDE_CHAPTERS[chapterIdx] ?? PYTHON_GUIDE_CHAPTERS[0];
  const isCompleted = progress.completedChapterIds.includes(chapter.id);
  const isBookmarked = progress.bookmarkedChapterIds.includes(chapter.id);

  const prevChapter = chapterIdx > 0 ? PYTHON_GUIDE_CHAPTERS[chapterIdx - 1] : null;
  const nextChapter =
    chapterIdx < PYTHON_GUIDE_CHAPTERS.length - 1 ? PYTHON_GUIDE_CHAPTERS[chapterIdx + 1] : null;

  const groupedByTrack = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PYTHON_GUIDE_TRACKS.map((tr) => ({
      track: tr,
      chapters: PYTHON_GUIDE_CHAPTERS.filter((ch) => {
        if (ch.track !== tr.id) return false;
        if (!q) return true;
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.shortTitle.toLowerCase().includes(q) ||
          ch.subtopics.some((s) => s.toLowerCase().includes(q))
        );
      }),
    })).filter((g) => g.chapters.length > 0);
  }, [searchQuery]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`py-guide-sec-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderTrackNav = (onAfterSelect?: () => void) => (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter 18 Python chapters..."
          aria-label="Filter Python Guide chapters"
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-2.5 py-2 sm:py-1.5 min-h-[42px] sm:min-h-0 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {groupedByTrack.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
          No chapters match your search.
        </p>
      ) : (
        groupedByTrack.map((group) => (
          <div key={group.track.id} className="space-y-1">
            <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 px-1 pt-1">
              {group.track.order}. {group.track.label}
            </div>
            {group.chapters.map((ch) => {
              const active = ch.id === chapter.id;
              const done = progress.completedChapterIds.includes(ch.id);
              const saved = progress.bookmarkedChapterIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onSelectChapter(ch.id);
                    onAfterSelect?.();
                  }}
                  className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-200 font-semibold'
                      : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="truncate tabular-nums">
                    {ch.order}. {ch.shortTitle}
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {saved && <BookmarkCheck className="w-3 h-3 text-purple-500" />}
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  </span>
                </button>
              );
            })}
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Mobile Chapter Trigger (< xl) */}
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setMobileChaptersOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 min-w-0 min-h-[40px]"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            All 18 Guide Chapters (Ch {chapter.order}/{PYTHON_GUIDE_CHAPTERS.length})
          </span>
        </button>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
          {PYTHON_GUIDE_TRACK_LABEL_MAP[chapter.track]}
        </span>
      </div>

      {/* Mobile Slide-Over Curriculum Drawer */}
      {mobileChaptersOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileChaptersOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-emerald-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Complete Guide ({PYTHON_GUIDE_CHAPTERS.length} Chapters)
              </span>
              <button
                type="button"
                onClick={() => setMobileChaptersOpen(false)}
                aria-label="Close Python Guide chapters menu"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3">
              {renderTrackNav(() => setMobileChaptersOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Left Chapter Navigator (Desktop) */}
      <aside className="hidden xl:block xl:col-span-3">
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3 space-y-3 max-h-[78vh] overflow-y-auto sticky top-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Python Guide ({PYTHON_GUIDE_CHAPTERS.length})
            </span>
            <span className="text-[11px] font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {progress.completedChapterIds.length}/{PYTHON_GUIDE_CHAPTERS.length}
            </span>
          </div>
          {renderTrackNav()}
        </div>
      </aside>

      {/* Main Chapter Reading Pane */}
      <div className="xl:col-span-9 space-y-4 sm:space-y-5 min-w-0">
        {/* Top Chapter Header */}
        <header className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                Chapter {chapter.order} of {PYTHON_GUIDE_CHAPTERS.length} ·{' '}
                {PYTHON_GUIDE_TRACK_LABEL_MAP[chapter.track]} · {chapter.estimatedMinutes} min read
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white mt-1 text-balance">
                {chapter.title}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {chapter.overview}
              </p>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Topics: {chapter.subtopics.join(' · ')}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!prevChapter}
                onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium border whitespace-nowrap ${
                  prevChapter
                    ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
                    : 'border-slate-200 dark:border-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>

              <button
                type="button"
                disabled={!nextChapter}
                onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  nextChapter
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                }`}
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(chapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border whitespace-nowrap ${
                  isBookmarked
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                {isBookmarked ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={() => onToggleComplete(chapter.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Completed'}
              </button>
            </div>
          </div>

          {/* Section Jump Links */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0">
            {chapter.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-emerald-500/50 hover:text-emerald-500 whitespace-nowrap shrink-0"
              >
                {sec.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToSection('revision')}
              className="rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:border-emerald-500/50 hover:text-emerald-500 whitespace-nowrap shrink-0"
            >
              Revision Takeaways
            </button>
          </div>
        </header>

        {/* Chapter Sections */}
        {chapter.sections.map((sec) => (
          <section
            key={sec.id}
            id={`py-guide-sec-${sec.id}`}
            className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4"
          >
            <div>
              <h2 className="text-base sm:text-lg font-display font-bold text-slate-900 dark:text-white">
                {sec.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {sec.summary}
              </p>
            </div>

            <div className="space-y-2.5">
              {sec.paragraphs.map((para, pIdx) => (
                <p
                  key={pIdx}
                  className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {para}
                </p>
              ))}
            </div>

            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            )}

            {sec.asciiDiagram && (
              <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-emerald-300 p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
                {sec.asciiDiagram}
              </pre>
            )}

            {sec.flow && <FlowDiagramBlock flow={sec.flow} />}
            {sec.table && <DataTableBlock table={sec.table} />}
            {sec.secondaryTable && <DataTableBlock table={sec.secondaryTable} />}

            {sec.codeSnippets && sec.codeSnippets.length > 0 && (
              <div className="space-y-3">
                {sec.codeSnippets.map((snip, sIdx) => {
                  const copyKey = `${chapter.id}-${sec.id}-${sIdx}`;
                  const runnable = snip.runnableCode ?? snip.code;
                  return (
                    <div
                      key={copyKey}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-2 min-w-0">
                          <Code2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="text-xs font-semibold text-slate-800 dark:text-white truncate">
                            {snip.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(copyKey, snip.code)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
                          >
                            {copiedId === copyKey ? (
                              <Check className="w-3 h-3 text-emerald-500" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            {copiedId === copyKey ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onLoadInPlayground(
                                `Ch ${chapter.order}: ${snip.title}`,
                                runnable,
                                snip.expectedOutput ?? '',
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap"
                          >
                            <Play className="w-3 h-3" />
                            Run in Playground
                          </button>
                        </div>
                      </div>
                      <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                        {snip.code}
                      </pre>
                      {(snip.notes || snip.expectedOutput) && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 space-y-2">
                          {snip.notes && (
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {snip.notes}
                            </p>
                          )}
                          {snip.expectedOutput && (
                            <div className="rounded-lg bg-slate-900 text-emerald-300 p-2.5 font-mono text-xs whitespace-pre-wrap">
                              Expected Output:{'\n'}
                              {snip.expectedOutput}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {sec.callout && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-100 leading-relaxed">
                  <span className="font-semibold">{sec.callout.label}: </span>
                  {sec.callout.text}
                </div>
              </div>
            )}
          </section>
        ))}

        {/* Rapid Revision Takeaways */}
        <section
          id="py-guide-sec-revision"
          className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-emerald-500" />
            Chapter {chapter.order} Rapid Revision Sheet
          </h2>
          <ul className="space-y-2 list-disc pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {chapter.revisionBullets.map((b, i) => (
              <li key={i} className="leading-relaxed">
                {b}
              </li>
            ))}
          </ul>
        </section>

        {/* Sticky Bottom Prev / Next Chapter Footer */}
        <div className="sticky bottom-2 sm:bottom-3 z-20 rounded-xl border border-slate-200 dark:border-emerald-500/30 bg-white/95 dark:bg-[#090f24]/95 backdrop-blur-md shadow-lg p-2 sm:p-2.5 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            disabled={!prevChapter}
            onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              prevChapter
                ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {prevChapter ? `Prev: Ch ${prevChapter.order} ${prevChapter.shortTitle}` : 'First Chapter'}
            </span>
          </button>

          <span className="hidden sm:inline-block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
            Chapter {chapter.order} / {PYTHON_GUIDE_CHAPTERS.length}
          </span>

          <button
            type="button"
            disabled={!nextChapter}
            onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2 text-xs font-semibold min-w-0 transition-colors ${
              nextChapter
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span className="truncate">
              {nextChapter ? `Next: Ch ${nextChapter.order} ${nextChapter.shortTitle}` : 'Guide Complete'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
