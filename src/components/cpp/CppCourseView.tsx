import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Code2,
  Cpu,
  LayoutDashboard,
  MessageSquareText,
  Terminal,
} from 'lucide-react';
import {
  CPP_CHAPTER_MAP,
  CPP_CHAPTERS,
  CPP_INTERVIEW_QA,
  CPP_MCQS,
  CPP_PRACTICE_PROBLEMS,
} from '../../data/cpp';
import type { CppChapterId, CppCourseProgress, CppMcq } from '../../types/cpp';
import { CppDashboardView } from './CppDashboardView';
import { CppChapterReader } from './CppChapterReader';
import { CppSandboxView } from './CppSandboxView';
import { CppPracticeView } from './CppPracticeView';
import { CppMcqView } from './CppMcqView';
import { CppInterviewView } from './CppInterviewView';

type CppSubTab =
  | 'dashboard'
  | 'chapters'
  | 'sandbox'
  | 'practice'
  | 'mcqs'
  | 'interview';

interface CppCourseViewProps {
  progress: CppCourseProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<CppCourseProgress>>;
  initialChapterId?: string;
}

const SUB_TABS: Array<{
  id: CppSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Course Dashboard', icon: LayoutDashboard },
  { id: 'chapters', label: `Curriculum (${CPP_CHAPTERS.length} Chapters)`, icon: BookOpen },
  { id: 'sandbox', label: 'C++17 Sandbox', icon: Terminal },
  { id: 'practice', label: `Practice Zone (${CPP_PRACTICE_PROBLEMS.length})`, icon: Code2 },
  { id: 'mcqs', label: `MCQs (${CPP_MCQS.length})`, icon: ClipboardCheck },
  { id: 'interview', label: `Interview Bank (${CPP_INTERVIEW_QA.length})`, icon: MessageSquareText },
];

export const CppCourseView: React.FC<CppCourseViewProps> = ({
  progress,
  onUpdateProgress,
  initialChapterId,
}) => {
  const validInitialChapter =
    initialChapterId && initialChapterId in CPP_CHAPTER_MAP
      ? (initialChapterId as CppChapterId)
      : null;

  const [activeTab, setActiveTab] = useState<CppSubTab>(
    validInitialChapter ? 'chapters' : 'dashboard',
  );
  const [selectedChapterId, setSelectedChapterId] = useState<CppChapterId>(
    validInitialChapter ?? progress.recentChapterIds[0] ?? 'cpp-ch01-intro-pipeline',
  );
  const [mcqChapterFilter, setMcqChapterFilter] = useState<CppChapterId | 'all'>('all');
  const [practiceChapterFilter, setPracticeChapterFilter] = useState<CppChapterId | 'all'>('all');
  const [sandboxPayload, setSandboxPayload] = useState<{
    code: string;
    title: string;
    stdin?: string;
  } | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialChapterId && initialChapterId in CPP_CHAPTER_MAP) {
      const chId = initialChapterId as CppChapterId;
      setSelectedChapterId(chId);
      setActiveTab('chapters');
    } else if (initialChapterId === 'cpp-interview') {
      setActiveTab('interview');
    } else if (initialChapterId === 'cpp-sandbox') {
      setActiveTab('sandbox');
    }
  }, [initialChapterId]);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: CppSubTab) => {
    setActiveTab(tab);
    scrollToTop();
  };

  const openChapter = (chId: CppChapterId) => {
    setSelectedChapterId(chId);
    setActiveTab('chapters');
    scrollToTop();
    onUpdateProgress((prev) => ({
      ...prev,
      recentChapterIds: [chId, ...prev.recentChapterIds.filter((id) => id !== chId)].slice(0, 10),
    }));
  };

  const toggleChapterCompleted = (chId: CppChapterId) => {
    onUpdateProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chId);
      return {
        ...prev,
        completedChapterIds: exists
          ? prev.completedChapterIds.filter((id) => id !== chId)
          : [...prev.completedChapterIds, chId],
      };
    });
  };

  const toggleChapterBookmark = (chId: CppChapterId) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedChapterIds.includes(chId);
      return {
        ...prev,
        bookmarkedChapterIds: exists
          ? prev.bookmarkedChapterIds.filter((id) => id !== chId)
          : [...prev.bookmarkedChapterIds, chId],
      };
    });
  };

  const togglePracticeSolved = (practiceId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.solvedPracticeIds.includes(practiceId);
      return {
        ...prev,
        solvedPracticeIds: exists
          ? prev.solvedPracticeIds.filter((id) => id !== practiceId)
          : [...prev.solvedPracticeIds, practiceId],
      };
    });
  };

  const handleStartChapterMcq = (chId: CppChapterId) => {
    setMcqChapterFilter(chId);
    setActiveTab('mcqs');
    scrollToTop();
  };

  const handleStartChapterPractice = (chId: CppChapterId) => {
    setPracticeChapterFilter(chId);
    setActiveTab('practice');
    scrollToTop();
  };

  const handleRunInSandbox = (code: string, title: string, stdin?: string) => {
    setSandboxPayload({ code, title, stdin });
    setActiveTab('sandbox');
    scrollToTop();
  };

  const handleSubmitQuizAttempt = (
    results: Array<{ question: CppMcq; selectedIndex: number }>,
  ) => {
    onUpdateProgress((prev) => {
      const completedSet = new Set(prev.mcqCompletedIds);
      const wrongSet = new Set(prev.mcqWrongIds);
      const statsCopy: Record<string, { attempted: number; correct: number }> = {
        ...prev.mcqChapterStats,
      };

      let batchCorrect = 0;
      for (const { question, selectedIndex } of results) {
        const isCorrect = selectedIndex === question.correctIndex;
        if (isCorrect) {
          batchCorrect += 1;
          completedSet.add(question.id);
          wrongSet.delete(question.id);
        } else {
          wrongSet.add(question.id);
        }

        const existing = statsCopy[question.chapterId] ?? { attempted: 0, correct: 0 };
        statsCopy[question.chapterId] = {
          attempted: existing.attempted + 1,
          correct: existing.correct + (isCorrect ? 1 : 0),
        };
      }

      return {
        ...prev,
        mcqCompletedIds: Array.from(completedSet).slice(-500),
        mcqWrongIds: Array.from(wrongSet).slice(-500),
        mcqChapterStats: statsCopy,
        quizTotalAnswered: prev.quizTotalAnswered + results.length,
        quizTotalCorrect: prev.quizTotalCorrect + batchCorrect,
      };
    });
  };

  const activeTabIdx = SUB_TABS.findIndex((t) => t.id === activeTab);
  const prevTab = activeTabIdx > 0 ? SUB_TABS[activeTabIdx - 1] : null;
  const nextTab =
    activeTabIdx >= 0 && activeTabIdx < SUB_TABS.length - 1 ? SUB_TABS[activeTabIdx + 1] : null;

  return (
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto p-3 sm:p-5 lg:p-6 pb-20 sm:pb-6 space-y-4 sm:space-y-5"
    >
      {/* Course Banner */}
      <header className="rounded-2xl border border-slate-200 dark:border-indigo-500/25 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/15 border border-indigo-500/35 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                C++ Full Course — Basic to Advanced, Deep OOPs &amp; Complete DSA
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {CPP_CHAPTERS.length} Chapters · C++17 Compiler Sandbox · {CPP_PRACTICE_PROBLEMS.length} Practice Drills · {CPP_MCQS.length} MCQs · {CPP_INTERVIEW_QA.length} Interview Q&amp;As
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
            <button
              type="button"
              disabled={!prevTab}
              onClick={() => prevTab && handleSelectTab(prevTab.id)}
              title={prevTab ? `Previous: ${prevTab.label}` : 'First section'}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium transition-colors whitespace-nowrap ${
                prevTab
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500/50'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={!nextTab}
              onClick={() => nextTab && handleSelectTab(nextTab.id)}
              title={nextTab ? `Next: ${nextTab.label}` : 'Last section'}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold transition-colors whitespace-nowrap ${
                nextTab
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <nav
          className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0"
          aria-label="C++ Course Sections"
        >
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 min-h-[40px] sm:min-h-0 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-500/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active Tab Content */}
      {activeTab === 'dashboard' && (
        <CppDashboardView
          progress={progress}
          onOpenChapter={openChapter}
          onStartChapterMcq={handleStartChapterMcq}
          onStartChapterPractice={handleStartChapterPractice}
          onOpenSandbox={() => handleSelectTab('sandbox')}
          onOpenInterview={() => handleSelectTab('interview')}
        />
      )}

      {activeTab === 'chapters' && (
        <CppChapterReader
          selectedChapterId={selectedChapterId}
          progress={progress}
          onSelectChapter={openChapter}
          onToggleComplete={toggleChapterCompleted}
          onToggleBookmark={toggleChapterBookmark}
          onStartChapterMcq={handleStartChapterMcq}
          onStartChapterPractice={handleStartChapterPractice}
          onRunInSandbox={handleRunInSandbox}
        />
      )}

      {activeTab === 'sandbox' && (
        <CppSandboxView
          externalCode={sandboxPayload?.code ?? null}
          externalTitle={sandboxPayload?.title ?? null}
          externalStdin={sandboxPayload?.stdin ?? null}
          onConsumeExternalCode={() => setSandboxPayload(null)}
        />
      )}

      {activeTab === 'practice' && (
        <CppPracticeView
          key={practiceChapterFilter}
          progress={progress}
          initialChapterFilter={practiceChapterFilter}
          onToggleSolved={togglePracticeSolved}
          onOpenChapter={openChapter}
          onRunInSandbox={handleRunInSandbox}
        />
      )}

      {activeTab === 'mcqs' && (
        <CppMcqView
          key={mcqChapterFilter}
          progress={progress}
          initialChapterFilter={mcqChapterFilter}
          onSubmitQuizAttempt={handleSubmitQuizAttempt}
          onOpenChapter={openChapter}
        />
      )}

      {activeTab === 'interview' && <CppInterviewView onRunInSandbox={handleRunInSandbox} />}

      {/* Bottom Prev / Next Footer for non-chapter tabs */}
      {activeTab !== 'chapters' && (
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 pt-2">
          <button
            type="button"
            disabled={!prevTab}
            onClick={() => prevTab && handleSelectTab(prevTab.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-4 py-2.5 text-xs font-semibold min-w-0 ${
              prevTab
                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500/50'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {prevTab ? `Prev: ${prevTab.label}` : 'First Section'}
            </span>
          </button>

          <button
            type="button"
            disabled={!nextTab}
            onClick={() => nextTab && handleSelectTab(nextTab.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2.5 text-xs font-semibold min-w-0 ${
              nextTab
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span className="truncate">
              {nextTab ? `Next: ${nextTab.label}` : 'Course Complete'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}
    </div>
  );
};
