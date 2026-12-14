import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  MessageSquareText,
  Search,
  Terminal,
} from 'lucide-react';
import {
  JS_CHAPTERS,
  JS_CHAPTER_MAP,
  JS_INTERVIEW_QA,
  JS_MCQS,
  JS_MCQS_BY_CHAPTER,
  JS_PRACTICE_BY_CHAPTER,
  JS_PRACTICE_PROBLEMS,
  JS_TRACKS,
  JS_TRACK_LABEL_MAP,
} from '../../data/javascript';
import type { JsChapterId, JsCourseProgress, JsTrackId } from '../../types/javascript';

interface JavaScriptDashboardViewProps {
  progress: JsCourseProgress;
  onOpenChapter: (id: JsChapterId) => void;
  onStartChapterMcq: (id: JsChapterId) => void;
  onStartChapterPractice: (id: JsChapterId) => void;
  onOpenSandbox: () => void;
  onOpenInterview: () => void;
}

export const JavaScriptDashboardView: React.FC<JavaScriptDashboardViewProps> = ({
  progress,
  onOpenChapter,
  onStartChapterMcq,
  onStartChapterPractice,
  onOpenSandbox,
  onOpenInterview,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'bookmarked' | JsTrackId>('all');

  const completedCount = progress.completedChapterIds.length;
  const totalChapters = JS_CHAPTERS.length;
  const pctDone = Math.round((completedCount / totalChapters) * 100);

  const mcqAccuracy =
    progress.quizTotalAnswered > 0
      ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
      : 0;

  const resumeChapterId: JsChapterId =
    progress.recentChapterIds[0] ??
    JS_CHAPTERS.find((c) => !progress.completedChapterIds.includes(c.id))?.id ??
    'js-ch01-variables-declarations';

  const resumeChapter = JS_CHAPTER_MAP[resumeChapterId] ?? JS_CHAPTERS[0];

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JS_CHAPTERS.filter((ch) => {
      if (trackFilter === 'bookmarked' && !progress.bookmarkedChapterIds.includes(ch.id)) {
        return false;
      }
      if (trackFilter !== 'all' && trackFilter !== 'bookmarked' && ch.track !== trackFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.overview.toLowerCase().includes(q) ||
        ch.subtopics.some((st) => st.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, trackFilter, progress.bookmarkedChapterIds]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* KPI Overview */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Curriculum Progress
          </div>
          <div className="mt-1 text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {completedCount} / {totalChapters}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-500 transition-all"
              style={{ width: `${pctDone}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Practice Drills Solved
          </div>
          <div className="mt-1 text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {progress.solvedPracticeIds.length} / {JS_PRACTICE_PROBLEMS.length}
          </div>
          <div className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
            PDF Zone + Ch 9–18 Mastery
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            MCQs Mastered
          </div>
          <div className="mt-1 text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
            {progress.mcqCompletedIds.length} / {JS_MCQS.length}
          </div>
          <div className="mt-1 text-[11px] text-cyan-600 dark:text-cyan-400 tabular-nums">
            Quiz accuracy: {mcqAccuracy}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-4">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Interactive Workspace
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline whitespace-nowrap"
            >
              <Terminal className="w-3.5 h-3.5" />
              JS Sandbox
            </button>
            <button
              type="button"
              onClick={onOpenInterview}
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              {JS_INTERVIEW_QA.length} Q&amp;As
            </button>
          </div>
        </div>
      </section>

      {/* Resume Card + Track Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-amber-500/30 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 tabular-nums">
              Continue Learning · Chapter {resumeChapter.order}
            </div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {resumeChapter.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {resumeChapter.overview}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChapter(resumeChapter.id)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 text-xs font-semibold whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Open Chapter {resumeChapter.order}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onStartChapterPractice(resumeChapter.id)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5 text-amber-500" />
              Chapter Drills
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Basic-to-Advanced Learning Tracks (5 Tracks · 18 Chapters)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {JS_TRACKS.map((tr) => {
              const chaptersInTrack = JS_CHAPTERS.filter((c) => c.track === tr.id);
              const doneInTrack = chaptersInTrack.filter((c) =>
                progress.completedChapterIds.includes(c.id),
              ).length;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTrackFilter(tr.id)}
                  className={`text-left rounded-lg border p-3 transition-colors ${
                    trackFilter === tr.id
                      ? 'border-amber-500/50 bg-amber-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <span className="truncate">{tr.label}</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                      {doneInTrack}/{chaptersInTrack.length}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {tr.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter & Chapters Grid */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => setTrackFilter('all')}
              className={`min-h-[40px] sm:min-h-0 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                trackFilter === 'all'
                  ? 'bg-amber-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              All 18 Chapters
            </button>
            <button
              type="button"
              onClick={() => setTrackFilter('bookmarked')}
              className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                trackFilter === 'bookmarked'
                  ? 'bg-purple-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Bookmark className="w-3 h-3" />
              Saved ({progress.bookmarkedChapterIds.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, method, API..."
              aria-label="Search JavaScript chapters"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-2 sm:py-1.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredChapters.map((ch) => {
            const isDone = progress.completedChapterIds.includes(ch.id);
            const isSaved = progress.bookmarkedChapterIds.includes(ch.id);
            const mcqCount = (JS_MCQS_BY_CHAPTER[ch.id] ?? []).length;
            const drillCount = (JS_PRACTICE_BY_CHAPTER[ch.id] ?? []).length;

            return (
              <article
                key={ch.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4 flex flex-col justify-between gap-3 hover:border-amber-500/40 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-amber-600 dark:text-amber-400 tabular-nums">
                    <span className="truncate">
                      Ch {ch.order} · {JS_TRACK_LABEL_MAP[ch.track]}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSaved && <Bookmark className="w-3.5 h-3.5 text-purple-500" />}
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </div>
                  </div>

                  <h4 className="text-sm font-display font-bold text-slate-900 dark:text-white leading-snug">
                    {ch.title}
                  </h4>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {ch.overview}
                  </p>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {ch.subtopics.slice(0, 3).join(' · ')}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChapter(ch.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    Read Notes
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums">
                    <button
                      type="button"
                      onClick={() => onStartChapterPractice(ch.id)}
                      className="text-slate-600 dark:text-slate-300 hover:text-amber-500 whitespace-nowrap"
                    >
                      {drillCount} Drills
                    </button>
                    <span className="text-slate-400">·</span>
                    <button
                      type="button"
                      onClick={() => onStartChapterMcq(ch.id)}
                      className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
                    >
                      <ClipboardCheck className="w-3 h-3" />
                      {mcqCount} Quiz
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
