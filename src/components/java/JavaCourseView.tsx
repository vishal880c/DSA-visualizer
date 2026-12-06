import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Code2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
} from 'lucide-react';
import { withTodayStudyLogged } from '../../data/java/mcqs/helpers';
import type {
  JavaCourseProgress,
  JavaMcqQuestion,
  JavaModuleId,
} from '../../types/java';
import { JavaDashboardOverview } from './JavaDashboardOverview';
import { JavaModuleReader } from './JavaModuleReader';
import { JavaPlayground } from './JavaPlayground';
import { JavaMcqQuizView } from './JavaMcqQuizView';
import { JavaInterviewView } from './JavaInterviewView';
import { JavaProjectsView } from './JavaProjectsView';

type JavaSubTab =
  | 'dashboard'
  | 'modules'
  | 'playground'
  | 'practice'
  | 'mcqs'
  | 'interview'
  | 'projects';

interface JavaCourseViewProps {
  progress: JavaCourseProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<JavaCourseProgress>>;
}

const SUB_TABS: Array<{
  id: JavaSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Course Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: 'Notes & Curriculum (25)', icon: BookOpen },
  { id: 'playground', label: 'Java Playground', icon: Code2 },
  { id: 'practice', label: 'Coding Problems (150)', icon: ListChecks },
  { id: 'mcqs', label: 'MCQ Bank (375)', icon: ClipboardCheck },
  { id: 'interview', label: 'Interview Hub', icon: MessageSquareText },
  { id: 'projects', label: 'Projects (7)', icon: FolderKanban },
];

export const JavaCourseView: React.FC<JavaCourseViewProps> = ({
  progress,
  onUpdateProgress,
}) => {
  const [activeTab, setActiveTab] = useState<JavaSubTab>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<JavaModuleId>(
    progress.recentModuleIds[0] ?? 'java-intro',
  );
  const [mcqModuleFilter, setMcqModuleFilter] = useState<JavaModuleId | 'all'>('all');
  const [playgroundPayload, setPlaygroundPayload] = useState<{
    title?: string;
    code?: string;
    expectedOutput?: string;
  }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: JavaSubTab) => {
    setActiveTab(tab);
    scrollToTop();
  };

  const activeTabIdx = SUB_TABS.findIndex((t) => t.id === activeTab);
  const prevTab = activeTabIdx > 0 ? SUB_TABS[activeTabIdx - 1] : null;
  const nextTab = activeTabIdx >= 0 && activeTabIdx < SUB_TABS.length - 1 ? SUB_TABS[activeTabIdx + 1] : null;

  const openModule = (modId: JavaModuleId, tab: 'modules' | 'practice' = 'modules') => {
    setSelectedModuleId(modId);
    setActiveTab(tab);
    scrollToTop();
    onUpdateProgress((prev) => {
      const nextRecent = [modId, ...prev.recentModuleIds.filter((id) => id !== modId)].slice(
        0,
        10,
      );
      return withTodayStudyLogged({ ...prev, recentModuleIds: nextRecent });
    });
  };

  const toggleModuleCompleted = (modId: JavaModuleId) => {
    onUpdateProgress((prev) => {
      const exists = prev.completedModuleIds.includes(modId);
      return withTodayStudyLogged({
        ...prev,
        completedModuleIds: exists
          ? prev.completedModuleIds.filter((id) => id !== modId)
          : [...prev.completedModuleIds, modId],
      });
    });
  };

  const toggleModuleBookmark = (modId: JavaModuleId) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedModuleIds.includes(modId);
      return {
        ...prev,
        bookmarkedModuleIds: exists
          ? prev.bookmarkedModuleIds.filter((id) => id !== modId)
          : [...prev.bookmarkedModuleIds, modId],
      };
    });
  };

  const toggleProblemSolved = (problemId: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.solvedProblemIds.includes(problemId);
      return withTodayStudyLogged({
        ...prev,
        solvedProblemIds: exists
          ? prev.solvedProblemIds.filter((id) => id !== problemId)
          : [...prev.solvedProblemIds, problemId],
      });
    });
  };

  const handleLoadInPlayground = (title: string, code: string, expectedOutput = '') => {
    setPlaygroundPayload({ title, code, expectedOutput });
    setActiveTab('playground');
  };

  const handleStartModuleMcq = (modId: JavaModuleId) => {
    setMcqModuleFilter(modId);
    setActiveTab('mcqs');
  };

  const handleSubmitQuizAttempt = (
    results: Array<{ question: JavaMcqQuestion; selectedIndex: number }>,
  ) => {
    onUpdateProgress((prev) => {
      const completedSet = new Set(prev.mcqCompletedIds);
      const wrongSet = new Set(prev.mcqWrongIds);
      const statsCopy: Record<string, { attempted: number; correct: number }> = {
        ...prev.mcqModuleStats,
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

        const existing = statsCopy[question.moduleId] ?? { attempted: 0, correct: 0 };
        statsCopy[question.moduleId] = {
          attempted: existing.attempted + 1,
          correct: existing.correct + (isCorrect ? 1 : 0),
        };
      }

      return withTodayStudyLogged({
        ...prev,
        mcqCompletedIds: Array.from(completedSet).slice(-2500),
        mcqWrongIds: Array.from(wrongSet).slice(-2500),
        mcqModuleStats: statsCopy,
        quizTotalAnswered: prev.quizTotalAnswered + results.length,
        quizTotalCorrect: prev.quizTotalCorrect + batchCorrect,
      });
    });
  };

  const handleChangeDailyGoal = (minutes: number) => {
    onUpdateProgress((prev) => ({ ...prev, dailyGoalMinutes: minutes }));
  };

  return (
    <div ref={scrollContainerRef} className="h-full overflow-y-auto p-3.5 sm:p-5 lg:p-6 space-y-4 sm:space-y-5">
      {/* Header Banner */}
      <header className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Java Full Course — Beginner to Advanced
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                25 Structured Modules · Interactive Java Playground · 150 Coding Problems · 375 MCQs · Interview Prep · 7 Projects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!prevTab}
              onClick={() => prevTab && handleSelectTab(prevTab.id)}
              title={prevTab ? `Previous: ${prevTab.label}` : 'First section'}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                prevTab
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50'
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
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                nextTab
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
              }`}
            >
              Next
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <nav className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0" aria-label="Java Course Sections">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Active Workspace Tab */}
      {activeTab === 'dashboard' && (
        <JavaDashboardOverview
          progress={progress}
          onOpenModule={(id) => openModule(id, 'modules')}
          onOpenPlayground={() => setActiveTab('playground')}
          onStartModuleMcq={handleStartModuleMcq}
          onOpenInterview={() => setActiveTab('interview')}
          onOpenProjects={() => setActiveTab('projects')}
          onChangeDailyGoal={handleChangeDailyGoal}
        />
      )}

      {activeTab === 'modules' && (
        <JavaModuleReader
          selectedModuleId={selectedModuleId}
          progress={progress}
          onSelectModule={(id) => openModule(id, 'modules')}
          onToggleComplete={toggleModuleCompleted}
          onToggleBookmark={toggleModuleBookmark}
          onToggleProblemSolved={toggleProblemSolved}
          onLoadInPlayground={handleLoadInPlayground}
          onStartModuleMcq={handleStartModuleMcq}
        />
      )}

      {activeTab === 'practice' && (
        <JavaModuleReader
          selectedModuleId={selectedModuleId}
          progress={progress}
          onSelectModule={(id) => openModule(id, 'practice')}
          onToggleComplete={toggleModuleCompleted}
          onToggleBookmark={toggleModuleBookmark}
          onToggleProblemSolved={toggleProblemSolved}
          onLoadInPlayground={handleLoadInPlayground}
          onStartModuleMcq={handleStartModuleMcq}
          focusPracticeSection
        />
      )}

      {activeTab === 'playground' && (
        <JavaPlayground
          initialTitle={playgroundPayload.title}
          initialCode={playgroundPayload.code}
          initialExpectedOutput={playgroundPayload.expectedOutput}
        />
      )}

      {activeTab === 'mcqs' && (
        <JavaMcqQuizView
          progress={progress}
          initialModuleFilter={mcqModuleFilter}
          onSubmitQuizAttempt={handleSubmitQuizAttempt}
          onOpenModuleNote={(modId) => openModule(modId, 'modules')}
        />
      )}

      {activeTab === 'interview' && (
        <JavaInterviewView
          onLoadInPlayground={(title, code) => handleLoadInPlayground(title, code, '')}
        />
      )}

      {activeTab === 'projects' && (
        <JavaProjectsView
          onLoadInPlayground={(title, code, expected) =>
            handleLoadInPlayground(title, code, expected)
          }
        />
      )}

      {/* Bottom Course Section Previous / Next Footer (non-module tabs) */}
      {activeTab !== 'modules' && activeTab !== 'practice' && (
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 pt-2">
          <button
            type="button"
            disabled={!prevTab}
            onClick={() => prevTab && handleSelectTab(prevTab.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-4 py-2.5 text-xs font-semibold min-w-0 ${
              prevTab
                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50'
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
                ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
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
