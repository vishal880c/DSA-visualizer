import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Layers,
  MessageSquareText,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react';
import {
  SPRING_BOOT_ANNOTATIONS,
  SPRING_BOOT_CHAPTERS,
  SPRING_BOOT_CHAPTER_MAP,
  SPRING_BOOT_INTERVIEW_QA,
  SPRING_BOOT_MCQS,
  SPRING_BOOT_MCQS_BY_CHAPTER,
  SPRING_BOOT_TRACKS,
  TRACK_LABEL_MAP,
} from '../../data/springBoot';
import type {
  SpringBootChapterId,
  SpringBootCourseProgress,
  SpringBootTrackId,
} from '../../types/springBoot';

interface SpringBootDashboardViewProps {
  progress: SpringBootCourseProgress;
  onOpenChapter: (chapterId: SpringBootChapterId) => void;
  onStartChapterMcq: (chapterId: SpringBootChapterId) => void;
  onOpenBlueprint: () => void;
  onOpenAnnotations: () => void;
  onOpenInterview: () => void;
}

export const SpringBootDashboardView: React.FC<SpringBootDashboardViewProps> = ({
  progress,
  onOpenChapter,
  onStartChapterMcq,
  onOpenBlueprint,
  onOpenAnnotations,
  onOpenInterview,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<SpringBootTrackId | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const completedSet = useMemo(
    () => new Set(progress.completedChapterIds),
    [progress.completedChapterIds],
  );
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedChapterIds),
    [progress.bookmarkedChapterIds],
  );

  const completionPct = Math.round(
    (progress.completedChapterIds.length / SPRING_BOOT_CHAPTERS.length) * 100,
  );
  const quizAccuracyPct =
    progress.quizTotalAnswered > 0
      ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
      : 0;

  const trackBreakdown = useMemo(() => {
    return SPRING_BOOT_TRACKS.map((tr) => {
      const chapters = SPRING_BOOT_CHAPTERS.filter((ch) => ch.track === tr.id);
      const done = chapters.filter((ch) => completedSet.has(ch.id)).length;
      return {
        ...tr,
        total: chapters.length,
        done,
        pct: chapters.length > 0 ? Math.round((done / chapters.length) * 100) : 0,
      };
    });
  }, [completedSet]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SPRING_BOOT_CHAPTERS.filter((ch) => {
      if (trackFilter !== 'all' && ch.track !== trackFilter) return false;
      if (onlyBookmarked && !bookmarkedSet.has(ch.id)) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.shortTitle.toLowerCase().includes(q) ||
        ch.overview.toLowerCase().includes(q) ||
        ch.subtopics.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [bookmarkedSet, onlyBookmarked, searchQuery, trackFilter]);

  const resumeChapterId =
    progress.recentChapterIds[0] ?? 'sb-ch01-first-boot-app';
  const resumeChapter =
    SPRING_BOOT_CHAPTER_MAP[resumeChapterId] ?? SPRING_BOOT_CHAPTERS[0];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Course Completion</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {completionPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.completedChapterIds.length} / {SPRING_BOOT_CHAPTERS.length} chapters
            </span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>MCQ Accuracy</span>
            <ClipboardCheck className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {quizAccuracyPct}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {progress.quizTotalCorrect} / {progress.quizTotalAnswered} answered
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.mcqCompletedIds.length} / {SPRING_BOOT_MCQS.length} unique MCQs mastered
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Reference Assets</span>
            <Code2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {SPRING_BOOT_ANNOTATIONS.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              annotations indexed
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            11-file Product CRUD API · {SPRING_BOOT_INTERVIEW_QA.length} Q&amp;As
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Continue Reading</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-1.5 min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              Ch {resumeChapter.order}: {resumeChapter.shortTitle}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {progress.bookmarkedChapterIds.length} chapters bookmarked
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenChapter(resumeChapter.id)}
            className="mt-2.5 w-full min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Resume Chapter
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 5-Track Progress + Quick Study Tools */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              Course Tracks (5 Tracks · 20 Chapters)
            </h2>
            {trackFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Show all tracks
              </button>
            )}
          </div>

          <div className="space-y-3">
            {trackBreakdown.map((tr) => (
              <div key={tr.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setTrackFilter(tr.id)}
                    className="font-medium text-slate-800 dark:text-slate-100 hover:text-emerald-500 text-left truncate"
                  >
                    {tr.order}. {tr.label}{' '}
                    <span className="text-slate-400 font-normal">({tr.chapterRange})</span>
                  </button>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {tr.done}/{tr.total} ({tr.pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
                    style={{ width: `${tr.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Course Labs &amp; Reference Hubs
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onOpenBlueprint}
              className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 hover:border-emerald-500/45 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  Product CRUD API Blueprint (11 Files)
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Browse pom.xml, records, JPA entity, ProblemDetail errors, and test 6 HTTP request demos
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenAnnotations}
              className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 hover:border-cyan-500/45 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-cyan-500 shrink-0" />
                  Annotations &amp; Boot 4 Guide ({SPRING_BOOT_ANNOTATIONS.length} Entries)
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Stereotypes, Bean Validation, JPA/Transactions, @MockitoBean, and @Retryable gotchas
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenInterview}
              className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-3 hover:border-indigo-500/45 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <MessageSquareText className="w-4 h-4 text-indigo-500 shrink-0" />
                  Interview Q&amp;A &amp; Boot 4.2 Production Checklist
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  14 deep backend questions plus Java 25, Virtual Threads, Probes, and Jackson 3 upgrade checklist
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Catalog + Filter */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              All 20 Spring Boot Chapters (Boot 4.2 · Java 25)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete chapter lessons with architectural flows, configuration tables, runnable code patterns, and revision sheets.
            </p>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters, annotations, SQL..."
                aria-label="Search Spring Boot chapters"
                className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  trackFilter === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                }`}
              >
                All Tracks
              </button>
              {SPRING_BOOT_TRACKS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTrackFilter(tr.id)}
                  className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    trackFilter === tr.id
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                  }`}
                >
                  {tr.chapterRange}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  onlyBookmarked
                    ? 'bg-purple-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                Saved ({progress.bookmarkedChapterIds.length})
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredChapters.map((ch) => {
            const isDone = completedSet.has(ch.id);
            const isSaved = bookmarkedSet.has(ch.id);
            const mcqs = SPRING_BOOT_MCQS_BY_CHAPTER[ch.id] ?? [];
            const stat = progress.mcqChapterStats[ch.id];

            return (
              <article
                key={ch.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 flex flex-col justify-between gap-3 hover:border-emerald-500/45 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                      Ch {ch.order} · {TRACK_LABEL_MAP[ch.track]} · {ch.estimatedMinutes} min
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSaved && <BookmarkCheck className="w-3.5 h-3.5 text-purple-500" />}
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {ch.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {ch.overview}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {ch.subtopics.slice(0, 3).join(' · ')}
                    {ch.subtopics.length > 3 ? ` · +${ch.subtopics.length - 3} more` : ''}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums flex items-center justify-between gap-2">
                    <span>{ch.sections.length} sections · Revision sheet</span>
                    <span>
                      {mcqs.length} MCQs
                      {stat ? ` (${stat.correct}/${stat.attempted})` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChapter(ch.id)}
                      className="flex-1 min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isDone ? 'Review Chapter' : 'Read Chapter'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartChapterMcq(ch.id)}
                      className="min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/40 whitespace-nowrap"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5 text-cyan-500" />
                      Quiz
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filteredChapters.length === 0 && (
          <p className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
            No Spring Boot chapters match the active search or track filter.
          </p>
        )}
      </section>
    </div>
  );
};
