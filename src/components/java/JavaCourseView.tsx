import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  ClipboardCheck,
  Code2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  Workflow,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { JAVA_MODULE_MAP } from '../../data/java/meta';
import { withTodayStudyLogged } from '../../data/java/mcqs/helpers';
import {
  JAVA_DSA_CHAPTER_MAP,
  loadLocalJavaDsaProgress,
  saveLocalJavaDsaProgress,
} from '../../data/java/dsa';
import { JAVA_INTERVIEW_CHAPTER_MAP } from '../../data/java/interview';
import { OOPS_STAGE_MAP } from '../../data/java/oopsInterview';
import type {
  JavaCourseProgress,
  JavaMcqQuestion,
  JavaModuleId,
} from '../../types/java';
import type { JavaDsaChapterId, JavaDsaProgress } from '../../types/javaDsa';
import type { JavaInterviewChapterId } from '../../types/javaInterview';
import type { OopsStageId } from '../../types/oopsInterview';
import { JavaDashboardOverview } from './JavaDashboardOverview';
import { JavaModuleReader } from './JavaModuleReader';
import { JavaDsaReader } from './JavaDsaReader';
import { JavaPlayground } from './JavaPlayground';
import { JavaMcqQuizView } from './JavaMcqQuizView';
import { JavaInterviewView } from './JavaInterviewView';
import { OopsInterviewView } from './OopsInterviewView';
import { JavaProjectsView } from './JavaProjectsView';

type JavaSubTab =
  | 'dashboard'
  | 'modules'
  | 'dsa-notes'
  | 'playground'
  | 'practice'
  | 'mcqs'
  | 'interview'
  | 'oops-interview'
  | 'projects';

interface JavaCourseViewProps {
  progress: JavaCourseProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<JavaCourseProgress>>;
  initialSubOp?: string;
}

const SUB_TABS: Array<{
  id: JavaSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Course Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: 'Notes & Curriculum (25)', icon: BookOpen },
  { id: 'dsa-notes', label: 'DSA in Java (23)', icon: Workflow },
  { id: 'playground', label: 'Java Playground', icon: Code2 },
  { id: 'practice', label: 'Coding Problems (150)', icon: ListChecks },
  { id: 'mcqs', label: 'MCQ Bank (375)', icon: ClipboardCheck },
  { id: 'interview', label: 'Interview Hub (314)', icon: MessageSquareText },
  { id: 'oops-interview', label: 'OOPs Interview (140)', icon: Boxes },
  { id: 'projects', label: 'Projects (7)', icon: FolderKanban },
];

export const JavaCourseView: React.FC<JavaCourseViewProps> = ({
  progress,
  onUpdateProgress,
  initialSubOp,
}) => {
  const { user } = useAuth();

  const validInitialDsaChapter =
    initialSubOp && initialSubOp in JAVA_DSA_CHAPTER_MAP
      ? (initialSubOp as JavaDsaChapterId)
      : null;
  const validInitialModule =
    initialSubOp && initialSubOp in JAVA_MODULE_MAP
      ? (initialSubOp as JavaModuleId)
      : null;
  const validInitialInterviewChapter =
    initialSubOp && initialSubOp in JAVA_INTERVIEW_CHAPTER_MAP
      ? (initialSubOp as JavaInterviewChapterId)
      : null;
  const validInitialOopsStage =
    initialSubOp && initialSubOp in OOPS_STAGE_MAP
      ? (initialSubOp as OopsStageId)
      : null;

  const [dsaProgress, setDsaProgress] = useState<JavaDsaProgress>(() =>
    loadLocalJavaDsaProgress(user?.uid),
  );

  const [activeTab, setActiveTab] = useState<JavaSubTab>(() => {
    if (validInitialOopsStage || initialSubOp === 'oops-interview') return 'oops-interview';
    if (validInitialInterviewChapter || initialSubOp === 'interview') return 'interview';
    if (validInitialDsaChapter || initialSubOp === 'dsa-notes') return 'dsa-notes';
    if (validInitialModule) return 'modules';
    return 'dashboard';
  });

  const [selectedModuleId, setSelectedModuleId] = useState<JavaModuleId>(
    validInitialModule ?? progress.recentModuleIds[0] ?? 'java-intro',
  );
  const [selectedDsaChapterId, setSelectedDsaChapterId] = useState<JavaDsaChapterId>(
    () =>
      validInitialDsaChapter ??
      dsaProgress.recentChapterIds[0] ??
      'dsa-ch01-time-complexity',
  );
  const [selectedInterviewChapterId, setSelectedInterviewChapterId] = useState<
    JavaInterviewChapterId | undefined
  >(() => validInitialInterviewChapter ?? undefined);
  const [selectedOopsStageId, setSelectedOopsStageId] = useState<OopsStageId | undefined>(
    () => validInitialOopsStage ?? undefined,
  );
  const [mcqModuleFilter, setMcqModuleFilter] = useState<JavaModuleId | 'all'>('all');
  const [playgroundPayload, setPlaygroundPayload] = useState<{
    title?: string;
    code?: string;
    expectedOutput?: string;
  }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDsaProgress(loadLocalJavaDsaProgress(user?.uid));
  }, [user?.uid]);

  useEffect(() => {
    if (!initialSubOp) return;
    if (initialSubOp in OOPS_STAGE_MAP) {
      setSelectedOopsStageId(initialSubOp as OopsStageId);
      setActiveTab('oops-interview');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp === 'oops-interview') {
      setActiveTab('oops-interview');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp in JAVA_INTERVIEW_CHAPTER_MAP) {
      setSelectedInterviewChapterId(initialSubOp as JavaInterviewChapterId);
      setActiveTab('interview');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp === 'interview') {
      setActiveTab('interview');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp in JAVA_DSA_CHAPTER_MAP) {
      setSelectedDsaChapterId(initialSubOp as JavaDsaChapterId);
      setActiveTab('dsa-notes');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp === 'dsa-notes') {
      setActiveTab('dsa-notes');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp in JAVA_MODULE_MAP) {
      setSelectedModuleId(initialSubOp as JavaModuleId);
      setActiveTab('modules');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSubOp]);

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

  const updateDsaProgress = (updater: (prev: JavaDsaProgress) => JavaDsaProgress) => {
    setDsaProgress((prev) => {
      const next = updater(prev);
      saveLocalJavaDsaProgress(next, user?.uid);
      return next;
    });
  };

  const selectDsaChapter = (chId: JavaDsaChapterId) => {
    setSelectedDsaChapterId(chId);
    setActiveTab('dsa-notes');
    scrollToTop();
    updateDsaProgress((prev) => ({
      ...prev,
      recentChapterIds: [chId, ...prev.recentChapterIds.filter((id) => id !== chId)].slice(0, 10),
    }));
    onUpdateProgress((prev) => withTodayStudyLogged(prev));
  };

  const toggleDsaChapterComplete = (chId: JavaDsaChapterId) => {
    updateDsaProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chId);
      return {
        ...prev,
        completedChapterIds: exists
          ? prev.completedChapterIds.filter((id) => id !== chId)
          : [...prev.completedChapterIds, chId],
      };
    });
    onUpdateProgress((prev) => withTodayStudyLogged(prev));
  };

  const toggleDsaChapterBookmark = (chId: JavaDsaChapterId) => {
    updateDsaProgress((prev) => {
      const exists = prev.bookmarkedChapterIds.includes(chId);
      return {
        ...prev,
        bookmarkedChapterIds: exists
          ? prev.bookmarkedChapterIds.filter((id) => id !== chId)
          : [...prev.bookmarkedChapterIds, chId],
      };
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
    handleSelectTab('playground');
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
    <div ref={scrollContainerRef} className="h-full overflow-y-auto p-3 sm:p-5 lg:p-6 pb-20 sm:pb-6 space-y-4 sm:space-y-5">
      {/* Header Banner */}
      <header className="rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/35 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Java Full Course — Beginner to Advanced
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                25 Structured Modules · 23-Chapter DSA Guide · Interactive Playground · 150 Coding Problems · 375 MCQs · 20-Chapter Interview Handbook (314 Q&amp;As) · 140 OOPs Interview Q&amp;As · 7 Projects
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
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold transition-colors whitespace-nowrap ${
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
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 min-h-[40px] sm:min-h-0 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
          onOpenInterview={(chapterId) => {
            if (chapterId) setSelectedInterviewChapterId(chapterId);
            handleSelectTab('interview');
          }}
          onOpenOopsInterview={(stageId) => {
            if (stageId) setSelectedOopsStageId(stageId);
            handleSelectTab('oops-interview');
          }}
          onOpenProjects={() => setActiveTab('projects')}
          onChangeDailyGoal={handleChangeDailyGoal}
          dsaChaptersDone={dsaProgress.completedChapterIds.length}
          onOpenDsaGuide={() => handleSelectTab('dsa-notes')}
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

      {activeTab === 'dsa-notes' && (
        <JavaDsaReader
          selectedChapterId={selectedDsaChapterId}
          progress={dsaProgress}
          onSelectChapter={selectDsaChapter}
          onToggleComplete={toggleDsaChapterComplete}
          onToggleBookmark={toggleDsaChapterBookmark}
          onLoadInPlayground={handleLoadInPlayground}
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
          initialChapterId={selectedInterviewChapterId}
          onLoadInPlayground={(title, code, expected) =>
            handleLoadInPlayground(title, code, expected ?? '')
          }
        />
      )}

      {activeTab === 'oops-interview' && (
        <OopsInterviewView
          initialStageId={selectedOopsStageId}
          onLoadInPlayground={(title, code, expected) =>
            handleLoadInPlayground(title, code, expected ?? '')
          }
        />
      )}

      {activeTab === 'projects' && (
        <JavaProjectsView
          onLoadInPlayground={(title, code, expected) =>
            handleLoadInPlayground(title, code, expected)
          }
        />
      )}

      {/* Bottom Course Section Previous / Next Footer (non-reader tabs) */}
      {activeTab !== 'modules' &&
        activeTab !== 'practice' &&
        activeTab !== 'dsa-notes' &&
        activeTab !== 'interview' &&
        activeTab !== 'oops-interview' && (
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
