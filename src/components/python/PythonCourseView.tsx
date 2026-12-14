import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  ClipboardCheck,
  Code2,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  MessageSquareText,
  TerminalSquare,
  Workflow,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { PYTHON_MODULE_MAP } from '../../data/python/meta';
import { withTodayPythonStudyLogged } from '../../data/python/mcqs/helpers';
import {
  PYTHON_GUIDE_CHAPTER_MAP,
  loadLocalPythonGuideProgress,
  saveLocalPythonGuideProgress,
} from '../../data/python/guide';
import { ALL_PYTHON_PROBLEMS } from '../../data/python/practiceIndex';
import { ALL_PYTHON_MCQS } from '../../data/python/mcqs';
import type {
  PythonCourseProgress,
  PythonMcqQuestion,
  PythonModuleId,
} from '../../types/python';
import type { PythonGuideChapterId, PythonGuideProgress } from '../../types/pythonGuide';
import { PythonDashboardOverview } from './PythonDashboardOverview';
import { PythonModuleReader } from './PythonModuleReader';
import { PythonGuideReader } from './PythonGuideReader';
import { PythonPlayground } from './PythonPlayground';
import { PythonMcqQuizView } from './PythonMcqQuizView';
import { PythonDsaView } from './PythonDsaView';
import { PythonInterviewView } from './PythonInterviewView';
import { PythonProjectsView } from './PythonProjectsView';
import { PythonAiTutorView } from './PythonAiTutorView';

type PythonSubTab =
  | 'dashboard'
  | 'modules'
  | 'python-guide'
  | 'playground'
  | 'practice'
  | 'mcqs'
  | 'dsa'
  | 'interview'
  | 'projects'
  | 'ai-tutor';

interface PythonCourseViewProps {
  progress: PythonCourseProgress;
  onUpdateProgress: React.Dispatch<React.SetStateAction<PythonCourseProgress>>;
  initialSubOp?: string;
}

const SUB_TABS: Array<{
  id: PythonSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Course Dashboard', icon: LayoutDashboard },
  { id: 'modules', label: 'Notes & Curriculum (30)', icon: BookOpen },
  { id: 'python-guide', label: 'Complete Guide (18)', icon: Workflow },
  { id: 'playground', label: 'Python Playground', icon: Code2 },
  { id: 'practice', label: `Practice (${ALL_PYTHON_PROBLEMS.length})`, icon: ListChecks },
  { id: 'mcqs', label: `MCQ Bank (${ALL_PYTHON_MCQS.length})`, icon: ClipboardCheck },
  { id: 'dsa', label: 'Python DSA (7)', icon: Box },
  { id: 'interview', label: 'Interview Hub (13)', icon: MessageSquareText },
  { id: 'projects', label: 'Projects (15)', icon: FolderKanban },
  { id: 'ai-tutor', label: 'AI Python Tutor', icon: Bot },
];

export const PythonCourseView: React.FC<PythonCourseViewProps> = ({
  progress,
  onUpdateProgress,
  initialSubOp,
}) => {
  const { user } = useAuth();

  const validInitialGuideChapter =
    initialSubOp && initialSubOp in PYTHON_GUIDE_CHAPTER_MAP
      ? (initialSubOp as PythonGuideChapterId)
      : null;
  const validInitialModule =
    initialSubOp && initialSubOp in PYTHON_MODULE_MAP
      ? (initialSubOp as PythonModuleId)
      : null;

  const [guideProgress, setGuideProgress] = useState<PythonGuideProgress>(() =>
    loadLocalPythonGuideProgress(user?.uid),
  );

  const [activeTab, setActiveTab] = useState<PythonSubTab>(() => {
    if (validInitialGuideChapter || initialSubOp === 'python-guide') return 'python-guide';
    if (validInitialModule) return 'modules';
    return 'dashboard';
  });
  const [selectedModuleId, setSelectedModuleId] = useState<PythonModuleId>(
    validInitialModule ?? progress.recentModuleIds[0] ?? 'py-intro',
  );
  const [selectedGuideChapterId, setSelectedGuideChapterId] = useState<PythonGuideChapterId>(
    () => validInitialGuideChapter ?? guideProgress.recentChapterIds[0] ?? 'pyg-ch01-intro',
  );
  const [mcqModuleFilter, setMcqModuleFilter] = useState<PythonModuleId | 'all'>('all');
  const [playgroundPayload, setPlaygroundPayload] = useState<{
    title?: string;
    code?: string;
    expectedOutput?: string;
  }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGuideProgress(loadLocalPythonGuideProgress(user?.uid));
  }, [user?.uid]);

  useEffect(() => {
    if (!initialSubOp) return;
    if (initialSubOp in PYTHON_GUIDE_CHAPTER_MAP) {
      setSelectedGuideChapterId(initialSubOp as PythonGuideChapterId);
      setActiveTab('python-guide');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp === 'python-guide') {
      setActiveTab('python-guide');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (initialSubOp in PYTHON_MODULE_MAP) {
      setSelectedModuleId(initialSubOp as PythonModuleId);
      setActiveTab('modules');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [initialSubOp]);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: PythonSubTab) => {
    setActiveTab(tab);
    scrollToTop();
  };

  const activeTabIdx = SUB_TABS.findIndex((t) => t.id === activeTab);
  const prevTab = activeTabIdx > 0 ? SUB_TABS[activeTabIdx - 1] : null;
  const nextTab =
    activeTabIdx >= 0 && activeTabIdx < SUB_TABS.length - 1 ? SUB_TABS[activeTabIdx + 1] : null;

  const openModule = (modId: PythonModuleId, tab: 'modules' | 'practice' = 'modules') => {
    setSelectedModuleId(modId);
    setActiveTab(tab);
    scrollToTop();
    onUpdateProgress((prev) => {
      const nextRecent = [modId, ...prev.recentModuleIds.filter((id) => id !== modId)].slice(
        0,
        10,
      );
      return withTodayPythonStudyLogged({ ...prev, recentModuleIds: nextRecent });
    });
  };

  const updateGuideProgress = (updater: (prev: PythonGuideProgress) => PythonGuideProgress) => {
    setGuideProgress((prev) => {
      const next = updater(prev);
      saveLocalPythonGuideProgress(next, user?.uid);
      return next;
    });
  };

  const handleSelectGuideChapter = (chId: PythonGuideChapterId) => {
    setSelectedGuideChapterId(chId);
    scrollToTop();
    updateGuideProgress((prev) => ({
      ...prev,
      recentChapterIds: [chId, ...prev.recentChapterIds.filter((id) => id !== chId)].slice(0, 10),
    }));
    onUpdateProgress((prev) => withTodayPythonStudyLogged(prev));
  };

  const handleToggleGuideComplete = (chId: PythonGuideChapterId) => {
    updateGuideProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chId);
      return {
        ...prev,
        completedChapterIds: exists
          ? prev.completedChapterIds.filter((id) => id !== chId)
          : [...prev.completedChapterIds, chId],
      };
    });
    onUpdateProgress((prev) => withTodayPythonStudyLogged(prev));
  };

  const handleToggleGuideBookmark = (chId: PythonGuideChapterId) => {
    updateGuideProgress((prev) => {
      const exists = prev.bookmarkedChapterIds.includes(chId);
      return {
        ...prev,
        bookmarkedChapterIds: exists
          ? prev.bookmarkedChapterIds.filter((id) => id !== chId)
          : [...prev.bookmarkedChapterIds, chId],
      };
    });
  };

  const toggleModuleCompleted = (modId: PythonModuleId) => {
    onUpdateProgress((prev) => {
      const exists = prev.completedModuleIds.includes(modId);
      return withTodayPythonStudyLogged({
        ...prev,
        completedModuleIds: exists
          ? prev.completedModuleIds.filter((id) => id !== modId)
          : [...prev.completedModuleIds, modId],
      });
    });
  };

  const toggleModuleBookmark = (modId: PythonModuleId) => {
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
      return withTodayPythonStudyLogged({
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

  const handleStartModuleMcq = (modId: PythonModuleId) => {
    setMcqModuleFilter(modId);
    handleSelectTab('mcqs');
  };

  const handleSubmitQuizAttempt = (
    results: Array<{ question: PythonMcqQuestion; selectedIndex: number }>,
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

      return withTodayPythonStudyLogged({
        ...prev,
        mcqCompletedIds: Array.from(completedSet).slice(-3200),
        mcqWrongIds: Array.from(wrongSet).slice(-3200),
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
    <div
      ref={scrollContainerRef}
      className="h-full overflow-y-auto p-3 sm:p-5 lg:p-6 pb-20 sm:pb-6 space-y-4 sm:space-y-5"
    >
      {/* Header Banner */}
      <header className="rounded-2xl border border-slate-200 dark:border-emerald-500/25 bg-white/95 dark:bg-[#090f24]/90 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/35 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <TerminalSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Python Full Course — Beginner to Advanced
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                30 Modules · 18-Chapter Complete Python Guide · Live Python 3 Sandbox · {ALL_PYTHON_PROBLEMS.length} Problems · {ALL_PYTHON_MCQS.length} MCQs · 15 Projects · AI Tutor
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
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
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
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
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
          aria-label="Python Course Sections"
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
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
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
        <PythonDashboardOverview
          progress={progress}
          onOpenModule={(id) => openModule(id, 'modules')}
          onOpenPlayground={() => handleSelectTab('playground')}
          onStartModuleMcq={handleStartModuleMcq}
          onOpenDsa={() => handleSelectTab('dsa')}
          onOpenInterview={() => handleSelectTab('interview')}
          onOpenProjects={() => handleSelectTab('projects')}
          onChangeDailyGoal={handleChangeDailyGoal}
          guideChaptersDone={guideProgress.completedChapterIds.length}
          onOpenPythonGuide={() => handleSelectTab('python-guide')}
        />
      )}

      {activeTab === 'modules' && (
        <PythonModuleReader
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

      {activeTab === 'python-guide' && (
        <PythonGuideReader
          selectedChapterId={selectedGuideChapterId}
          progress={guideProgress}
          onSelectChapter={handleSelectGuideChapter}
          onToggleComplete={handleToggleGuideComplete}
          onToggleBookmark={handleToggleGuideBookmark}
          onLoadInPlayground={handleLoadInPlayground}
        />
      )}

      {activeTab === 'practice' && (
        <PythonModuleReader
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
        <PythonPlayground
          initialTitle={playgroundPayload.title}
          initialCode={playgroundPayload.code}
          initialExpectedOutput={playgroundPayload.expectedOutput}
        />
      )}

      {activeTab === 'mcqs' && (
        <PythonMcqQuizView
          progress={progress}
          initialModuleFilter={mcqModuleFilter}
          onSubmitQuizAttempt={handleSubmitQuizAttempt}
          onOpenModuleNote={(modId) => openModule(modId, 'modules')}
        />
      )}

      {activeTab === 'dsa' && (
        <PythonDsaView
          onLoadInPlayground={handleLoadInPlayground}
        />
      )}

      {activeTab === 'interview' && (
        <PythonInterviewView
          onLoadInPlayground={(title, code) => handleLoadInPlayground(title, code, '')}
        />
      )}

      {activeTab === 'projects' && (
        <PythonProjectsView
          onLoadInPlayground={handleLoadInPlayground}
        />
      )}

      {activeTab === 'ai-tutor' && (
        <PythonAiTutorView
          onLoadInPlayground={handleLoadInPlayground}
        />
      )}

      {/* Bottom Prev / Next Section Footer (for non-reader tabs) */}
      {activeTab !== 'modules' && activeTab !== 'practice' && activeTab !== 'python-guide' && (
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 pt-2">
          <button
            type="button"
            disabled={!prevTab}
            onClick={() => prevTab && handleSelectTab(prevTab.id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 sm:px-4 py-2.5 text-xs font-semibold min-w-0 ${
              prevTab
                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500/50'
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
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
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
