import React from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  MessageSquareText,
  Play,
  Terminal,
} from 'lucide-react';
import {
  CPP_CHAPTERS,
  CPP_INTERVIEW_QA,
  CPP_MCQS,
  CPP_PRACTICE_PROBLEMS,
  CPP_TRACK_LABEL_MAP,
  CPP_TRACKS,
} from '../../data/cpp';
import type { CppChapterId, CppCourseProgress } from '../../types/cpp';

interface CppDashboardViewProps {
  progress: CppCourseProgress;
  onOpenChapter: (id: CppChapterId) => void;
  onStartChapterMcq: (id: CppChapterId) => void;
  onStartChapterPractice: (id: CppChapterId) => void;
  onOpenSandbox: () => void;
  onOpenInterview: () => void;
}

export const CppDashboardView: React.FC<CppDashboardViewProps> = ({
  progress,
  onOpenChapter,
  onStartChapterMcq,
  onStartChapterPractice,
  onOpenSandbox,
  onOpenInterview,
}) => {
  const completedCount = progress.completedChapterIds.length;
  const completionPct = Math.round((completedCount / CPP_CHAPTERS.length) * 100);
  const accuracy =
    progress.quizTotalAnswered > 0
      ? Math.round((progress.quizTotalCorrect / progress.quizTotalAnswered) * 100)
      : 0;

  const recentChapters = progress.recentChapterIds
    .map((id) => CPP_CHAPTERS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const nextUnread =
    CPP_CHAPTERS.find((c) => !progress.completedChapterIds.includes(c.id)) ?? CPP_CHAPTERS[0];

  return (
    <div className="space-y-6">
      {/* Summary & Action Anchor */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl min-w-0">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              C++17 Systems · Deep OOPs · STL &amp; Complete DSA
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white text-balance">
              Master Modern C++, Object-Oriented Design &amp; Data Structures
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              From compilation stages, pointers, RAII, vtables, and Diamond inheritance to Skip Lists,
              AVL rotations, B+ Trees, BFS/DFS graphs, 7 sorting algorithms, and 70 interview Q&amp;As.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 xl:shrink-0">
            <button
              type="button"
              onClick={() => onOpenChapter(nextUnread.id)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {completedCount > 0 ? `Continue Ch ${nextUnread.order}` : 'Start Chapter 1'}
            </button>
            <button
              type="button"
              onClick={onOpenSandbox}
              className="flex-1 sm:flex-none min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500/50 px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Terminal className="w-4 h-4 text-indigo-500" />
              C++17 Compiler
            </button>
            <button
              type="button"
              onClick={onOpenInterview}
              className="flex-1 sm:flex-none min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500/50 px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <MessageSquareText className="w-4 h-4 text-sky-500" />
              70 Interview Q&amp;As
            </button>
          </div>
        </div>

        {/* 4-column metric strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Chapters Completed</div>
            <div className="mt-1 text-lg sm:text-xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              {completedCount} / {CPP_CHAPTERS.length} · {completionPct}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">C++ Coding Drills</div>
            <div className="mt-1 text-lg sm:text-xl font-display font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              {progress.solvedPracticeIds.length} / {CPP_PRACTICE_PROBLEMS.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">MCQ Accuracy</div>
            <div className="mt-1 text-lg sm:text-xl font-display font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {progress.mcqCompletedIds.length} / {CPP_MCQS.length}
              {progress.quizTotalAnswered > 0 ? ` · ${accuracy}%` : ''}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Interview Bank</div>
            <div className="mt-1 text-lg sm:text-xl font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {CPP_INTERVIEW_QA.length} Q&amp;As Ready
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed Strip */}
      {recentChapters.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Recently Studied Chapters
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentChapters.slice(0, 3).map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onOpenChapter(ch.id)}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] hover:border-indigo-500/45 p-3.5 transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Ch {ch.order} · {CPP_TRACK_LABEL_MAP[ch.track]}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {ch.shortTitle}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 6 Progressive Curriculum Tracks */}
      <section className="space-y-5">
        {CPP_TRACKS.map((track) => {
          const chapters = CPP_CHAPTERS.filter((c) => c.track === track.id);
          const doneInTrack = chapters.filter((c) =>
            progress.completedChapterIds.includes(c.id),
          ).length;

          return (
            <div
              key={track.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className={`font-display text-base sm:text-lg font-bold ${track.accentText}`}>
                    {track.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {track.description}
                  </p>
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {doneInTrack} / {chapters.length} completed
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {chapters.map((ch) => {
                  const isDone = progress.completedChapterIds.includes(ch.id);
                  const isBookmarked = progress.bookmarkedChapterIds.includes(ch.id);
                  const chapterMcqs = CPP_MCQS.filter((m) => m.chapterId === ch.id);
                  const chapterPractices = CPP_PRACTICE_PROBLEMS.filter(
                    (p) => p.chapterId === ch.id,
                  );

                  return (
                    <div
                      key={ch.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/45 p-4 flex flex-col justify-between gap-3.5 hover:border-indigo-500/45 transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="tabular-nums font-medium">
                            Chapter {ch.order} · {ch.estimatedMinutes} min read
                          </span>
                          <span className="flex items-center gap-1.5">
                            {isBookmarked && (
                              <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            )}
                            {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                          </span>
                        </div>

                        <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {ch.shortTitle}
                        </h4>

                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {ch.definition}
                        </p>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {ch.subtopics.join(' · ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() => onOpenChapter(ch.id)}
                          className="flex-1 min-h-[40px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Cpu className="w-3.5 h-3.5" />
                          Read Notes
                        </button>
                        {chapterPractices.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onStartChapterPractice(ch.id)}
                            title="Practice C++ Code"
                            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 px-2.5 py-2 text-xs font-medium whitespace-nowrap"
                          >
                            <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                            Code
                          </button>
                        )}
                        {chapterMcqs.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onStartChapterMcq(ch.id)}
                            title="Chapter Quiz"
                            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50 px-2.5 py-2 text-xs font-medium whitespace-nowrap tabular-nums"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5 text-sky-500" />
                            {chapterMcqs.length} MCQ
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
