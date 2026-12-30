import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  AppTheme,
  LearningStats,
  ModuleId,
  SearchableEntry,
} from './types/dsa';
import { applyThemeToDocument, DEFAULT_THEME, getNextTheme, isAppTheme, THEME_STORAGE_KEY } from './lib/theme';
import { ThemeBackdrop } from './components/layout/ThemeBackdrop';
import type { NotesProgress } from './types/notes';
import type { McqUserProgress } from './types/mcq';
import type { CodingProblemsProgress } from './types/problems';
import type { LogicQuestion, LogicQuestionsProgress } from './types/logicQuestions';
import type { JavaCourseProgress } from './types/java';
import type { PythonCourseProgress } from './types/python';
import type { SpringBootCourseProgress } from './types/springBoot';
import type { JsCourseProgress } from './types/javascript';
import type { CppCourseProgress } from './types/cpp';
import type { Dsa5000Progress } from './types/dsa5000';
import type { MockInterviewResult, StudyStreakState } from './types/studyTools';
import {
  appendActivityToState,
  loadMockHistory,
  loadStreakState,
  saveMockHistory,
  saveStreakState,
} from './lib/studyStorage';
import { loadMcqProgress, saveMcqProgress } from './data/mcq/loader';
import { loadProblemsProgress, saveProblemsProgress } from './data/problems';
import { loadLogicQuestionsProgress, saveLogicQuestionsProgress } from './data/logicQuestions';
import { loadDsa5000Progress, saveDsa5000Progress } from './data/dsa5000';
import { loadLocalJavaProgress, saveLocalJavaProgress } from './data/java/mcqs/helpers';
import { loadLocalPythonProgress, saveLocalPythonProgress } from './data/python/mcqs/helpers';
import { loadLocalSpringBootProgress, saveLocalSpringBootProgress } from './data/springBoot';
import { loadLocalJsCourseProgress, saveLocalJsCourseProgress } from './data/javascript';
import { loadLocalCppCourseProgress, saveLocalCppCourseProgress } from './data/cpp';
import { useAuth } from './contexts/AuthContext';
import { LoginGate } from './components/auth/LoginGate';
import { AuthSuccessToast } from './components/auth/AuthSuccessToast';
import {
  ensureAndSyncUserProfile,
  loadAndMergeCloudProgress,
  loadAndMergeJavaCloudProgress,
  loadAndMergePythonCloudProgress,
  saveMockResultToCloud,
  saveUserSettingsToCloud,
  updateUserActiveModule,
  writeJavaProgressToCloud,
  writeLearningProgressToCloud,
  writePythonProgressToCloud,
} from './services/userSync';
import { logUserActivity } from './services/adminService';
import { TopNav } from './components/layout/TopNav';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { SettingsView } from './components/views/SettingsView';
import { ContactView } from './components/views/ContactView';
import { NotesView } from './components/notes/NotesView';
import { PlacementPrepView } from './components/mcq/PlacementPrepView';
import { CodingProblemsView } from './components/problems/CodingProblemsView';
import { LogicQuestionsView } from './components/logicQuestions/LogicQuestionsView';
import { Dsa5000View } from './components/dsa5000/Dsa5000View';
import { StreakCalendarView } from './components/streak/StreakCalendarView';
import { MockInterviewView } from './components/mock/MockInterviewView';
import { SystemDesignView } from './components/systemDesign/SystemDesignView';
import { RevisionQueueView } from './components/revision/RevisionQueueView';
import {
  loadSystemDesignProgress,
  saveSystemDesignProgress,
  type SystemDesignProgress,
} from './data/systemDesign';
import { JavaCourseView } from './components/java/JavaCourseView';
import { PythonCourseView } from './components/python/PythonCourseView';
import { SpringBootCourseView } from './components/springBoot/SpringBootCourseView';
import { JavaScriptCourseView } from './components/javascript/JavaScriptCourseView';
import { CppCourseView } from './components/cpp/CppCourseView';
import { CodeTerminalView, type TerminalChallengePrompt } from './components/terminal/CodeTerminalView';
import { ChatbotView } from './components/chat/ChatbotView';
import { FloatingChatWidget } from './components/chat/FloatingChatWidget';
import { AdminView } from './components/admin/AdminView';
import type { ChatSession } from './types/chat';
import { loadChatSessions, saveChatSessions } from './services/chatService';

const VALID_MODULES: ModuleId[] = [
  'dashboard',
  'notes',
  'placement',
  'problems',
  'logic-questions',
  'dsa-5000',
  'streak',
  'mock-interview',
  'system-design',
  'revision-queue',
  'java-course',
  'python-course',
  'spring-boot-course',
  'javascript-course',
  'cpp-course',
  'terminal',
  'chatbot',
  'contact',
  'admin',
  'settings',
];

function getModuleFromHash(): ModuleId {
  if (typeof window === 'undefined') return 'dashboard';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as ModuleId;
  return VALID_MODULES.includes(raw) ? raw : 'dashboard';
}

const DEFAULT_SETTINGS: AppSettings = {
  defaultLanguage: 'java',
  defaultSpeed: 1,
  showGrid: true,
  showReflections: true,
  autoPlayOnRun: true,
};

const DEFAULT_STATS: LearningStats = {
  operationsRun: 0,
  modulesExplored: [],
  quizzesAnswered: 0,
  quizzesCorrect: 0,
};

const DEFAULT_NOTES_PROGRESS: NotesProgress = {
  completedIds: [],
  bookmarkedIds: [],
  mcqScores: {},
};

function loadStored<T extends object>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fallback;
    }
    const fallbackRecord = fallback as Record<string, unknown>;
    const merged: Record<string, unknown> = {
      ...fallbackRecord,
      ...(parsed as Record<string, unknown>),
    };
    for (const k of Object.keys(fallbackRecord)) {
      const defVal = fallbackRecord[k];
      const curVal = merged[k];
      if (Array.isArray(defVal) && !Array.isArray(curVal)) {
        merged[k] = defVal;
      } else if (
        defVal !== null &&
        typeof defVal === 'object' &&
        !Array.isArray(defVal) &&
        (!curVal || typeof curVal !== 'object' || Array.isArray(curVal))
      ) {
        merged[k] = defVal;
      }
    }
    return merged as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (isAppTheme(saved)) return saved;
      return DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });
  const { user, authReady } = useAuth();

  // Sync theme classes on <html>
  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleSelectTheme = useCallback((nextTheme: AppTheme) => {
    setTheme(nextTheme);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => getNextTheme(prev));
  }, []);

  if (!authReady || !user) {
    return (
      <LoginGate
        theme={theme}
        onSelectTheme={handleSelectTheme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <AuthenticatedWorkspace
      key={user.uid}
      theme={theme}
      onSelectTheme={handleSelectTheme}
      onToggleTheme={handleToggleTheme}
    />
  );
}

interface AuthenticatedWorkspaceProps {
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleTheme: () => void;
}

function AuthenticatedWorkspace({
  theme,
  onSelectTheme,
  onToggleTheme,
}: AuthenticatedWorkspaceProps) {
  const { user, authReady, loginNotice, dismissLoginNotice } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadStored('dsa_visualizer_settings', DEFAULT_SETTINGS),
  );
  const [stats, setStats] = useState<LearningStats>(() =>
    loadStored('dsa_visualizer_stats', DEFAULT_STATS),
  );
  const [notesProgress, setNotesProgress] = useState<NotesProgress>(() =>
    loadStored('dsa_notes_progress', DEFAULT_NOTES_PROGRESS),
  );
  const [mcqProgress, setMcqProgress] = useState<McqUserProgress>(() => loadMcqProgress());
  const [problemsProgress, setProblemsProgress] = useState<CodingProblemsProgress>(() =>
    loadProblemsProgress(),
  );
  const [logicProgress, setLogicProgress] = useState<LogicQuestionsProgress>(() =>
    loadLogicQuestionsProgress(user?.uid),
  );
  const [dsa5000Progress, setDsa5000Progress] = useState<Dsa5000Progress>(() =>
    loadDsa5000Progress(user?.uid),
  );
  const [streakState, setStreakState] = useState<StudyStreakState>(() =>
    loadStreakState(user?.uid),
  );
  const [mockHistory, setMockHistory] = useState<MockInterviewResult[]>(() =>
    loadMockHistory(user?.uid),
  );
  const [systemDesignProgress, setSystemDesignProgress] = useState<SystemDesignProgress>(() =>
    loadSystemDesignProgress(user?.uid),
  );
  const [javaProgress, setJavaProgress] = useState<JavaCourseProgress>(() =>
    loadLocalJavaProgress(),
  );
  const [pythonProgress, setPythonProgress] = useState<PythonCourseProgress>(() =>
    loadLocalPythonProgress(),
  );
  const [springBootProgress, setSpringBootProgress] = useState<SpringBootCourseProgress>(() =>
    loadLocalSpringBootProgress(user?.uid),
  );
  const [jsCourseProgress, setJsCourseProgress] = useState<JsCourseProgress>(() =>
    loadLocalJsCourseProgress(user?.uid),
  );
  const [cppCourseProgress, setCppCourseProgress] = useState<CppCourseProgress>(() =>
    loadLocalCppCourseProgress(user?.uid),
  );
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => loadChatSessions());
  const [activeChatSessionId, setActiveChatSessionId] = useState<string>(
    () => loadChatSessions()[0]?.id ?? '',
  );

  const [activeModule, setActiveModule] = useState<ModuleId>(() => getModuleFromHash());
  const [pendingSubOp, setPendingSubOp] = useState<string | undefined>(undefined);
  const [terminalChallenge, setTerminalChallenge] = useState<TerminalChallengePrompt | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dsa_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('dsa_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const [cloudSyncing, setCloudSyncing] = useState(false);
  const syncedUidRef = useRef<string | null>(null);
  const lastRedirectedLoginAtRef = useRef<number | null>(null);
  const lastUploadedMockIdRef = useRef<string | null>(mcqProgress.mockHistory[0]?.id ?? null);
  const skipSettingsSyncRef = useRef(false);
  const skipProgressSyncRef = useRef(false);
  const skipJavaSyncRef = useRef(false);
  const skipPythonSyncRef = useRef(false);

  const latestSettingsRef = useRef(settings);
  latestSettingsRef.current = settings;
  const latestProgressBundleRef = useRef({ stats, notesProgress, mcqProgress, problemsProgress });
  latestProgressBundleRef.current = { stats, notesProgress, mcqProgress, problemsProgress };
  const latestJavaProgressRef = useRef(javaProgress);
  latestJavaProgressRef.current = javaProgress;
  const latestPythonProgressRef = useRef(pythonProgress);
  latestPythonProgressRef.current = pythonProgress;

  const activeModuleRef = useRef(activeModule);
  activeModuleRef.current = activeModule;
  const lastLoggedModuleRef = useRef<ModuleId | null>(null);

  // Persist streak & mock interview history scoped per user
  useEffect(() => {
    saveStreakState(streakState, user?.uid);
  }, [streakState, user?.uid]);

  useEffect(() => {
    saveMockHistory(mockHistory, user?.uid);
  }, [mockHistory, user?.uid]);

  useEffect(() => {
    saveSystemDesignProgress(systemDesignProgress, user?.uid);
  }, [systemDesignProgress, user?.uid]);

  // Track newly solved counts to auto-log daily heatmap activity
  const prevCountsRef = useRef({
    notes: notesProgress.completedIds.length,
    problems: problemsProgress.solvedProblemIds.length,
    dsa5000: dsa5000Progress.solvedIds.length,
    logic: logicProgress.solvedIds.length,
    systemDesign: systemDesignProgress.completedIds.length,
  });

  useEffect(() => {
    const next = notesProgress.completedIds.length;
    const diff = next - prevCountsRef.current.notes;
    prevCountsRef.current.notes = next;
    if (diff > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'notes', diff));
    }
  }, [notesProgress.completedIds.length]);

  useEffect(() => {
    const next = problemsProgress.solvedProblemIds.length;
    const diff = next - prevCountsRef.current.problems;
    prevCountsRef.current.problems = next;
    if (diff > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'problems', diff));
    }
  }, [problemsProgress.solvedProblemIds.length]);

  useEffect(() => {
    const next = dsa5000Progress.solvedIds.length;
    const diff = next - prevCountsRef.current.dsa5000;
    prevCountsRef.current.dsa5000 = next;
    if (diff > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'dsa5000', diff));
    }
  }, [dsa5000Progress.solvedIds.length]);

  useEffect(() => {
    const next = logicProgress.solvedIds.length;
    const diff = next - prevCountsRef.current.logic;
    prevCountsRef.current.logic = next;
    if (diff > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'logic', diff));
    }
  }, [logicProgress.solvedIds.length]);

  useEffect(() => {
    const next = systemDesignProgress.completedIds.length;
    const diff = next - prevCountsRef.current.systemDesign;
    prevCountsRef.current.systemDesign = next;
    if (diff > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'notes', diff));
    }
  }, [systemDesignProgress.completedIds.length]);
  const prevSolvedProblemsRef = useRef<Set<string>>(new Set(problemsProgress.solvedProblemIds));
  const prevJavaSnapshotRef = useRef({
    completedModules: new Set(javaProgress.completedModuleIds),
    solvedProblems: new Set(javaProgress.solvedProblemIds),
    quizAnswered: javaProgress.quizTotalAnswered,
  });
  const prevPythonSnapshotRef = useRef({
    completedModules: new Set(pythonProgress.completedModuleIds),
    solvedProblems: new Set(pythonProgress.solvedProblemIds),
    quizAnswered: pythonProgress.quizTotalAnswered,
  });

  // Redirect user to the Dashboard upon explicit Google sign-in
  useEffect(() => {
    if (!loginNotice) return;
    if (lastRedirectedLoginAtRef.current === loginNotice.at) return;
    lastRedirectedLoginAtRef.current = loginNotice.at;
    setActiveModule('dashboard');
    setPendingSubOp(undefined);
    if (typeof window !== 'undefined' && window.location.hash !== '#dashboard') {
      window.location.hash = '#dashboard';
    }
  }, [loginNotice]);

  // Sync URL hash for browser Back/Forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const target = getModuleFromHash();
      setActiveModule(target);
      setPendingSubOp(undefined);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Persist settings & stats
  useEffect(() => {
    try {
      localStorage.setItem('dsa_visualizer_settings', JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('dsa_visualizer_stats', JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem('dsa_notes_progress', JSON.stringify(notesProgress));
    } catch {
      // ignore
    }
  }, [notesProgress]);

  useEffect(() => {
    saveMcqProgress(mcqProgress);
  }, [mcqProgress]);

  useEffect(() => {
    saveProblemsProgress(problemsProgress);
  }, [problemsProgress]);

  useEffect(() => {
    saveLogicQuestionsProgress(logicProgress, user?.uid);
  }, [logicProgress, user?.uid]);

  useEffect(() => {
    saveDsa5000Progress(dsa5000Progress, user?.uid);
  }, [dsa5000Progress, user?.uid]);

  useEffect(() => {
    saveLocalJavaProgress(javaProgress);
  }, [javaProgress]);

  useEffect(() => {
    saveLocalPythonProgress(pythonProgress);
  }, [pythonProgress]);

  useEffect(() => {
    saveLocalSpringBootProgress(springBootProgress, user?.uid);
  }, [springBootProgress, user?.uid]);

  useEffect(() => {
    saveLocalJsCourseProgress(jsCourseProgress, user?.uid);
  }, [jsCourseProgress, user?.uid]);

  useEffect(() => {
    saveLocalCppCourseProgress(cppCourseProgress, user?.uid);
  }, [cppCourseProgress, user?.uid]);

  useEffect(() => {
    saveChatSessions(chatSessions);
  }, [chatSessions]);

  // Hydrate & merge user profile + learning progress upon Google sign-in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;

    let cancelled = false;
    const syncOnSignIn = async () => {
      setCloudSyncing(true);
      try {
        const mergedSettings = await ensureAndSyncUserProfile(user, latestSettingsRef.current);
        if (cancelled) return;
        skipSettingsSyncRef.current = true;
        setSettings(mergedSettings);

        const merged = await loadAndMergeCloudProgress(user, latestProgressBundleRef.current);
        if (cancelled) return;
        skipProgressSyncRef.current = true;
        lastUploadedMockIdRef.current = merged.mcqProgress.mockHistory[0]?.id ?? null;
        setStats(merged.stats);
        setNotesProgress(merged.notesProgress);
        setMcqProgress(merged.mcqProgress);
        setProblemsProgress(merged.problemsProgress);

        const mergedJava = await loadAndMergeJavaCloudProgress(user, latestJavaProgressRef.current);
        if (cancelled) return;
        skipJavaSyncRef.current = true;
        setJavaProgress(mergedJava);

        const mergedPython = await loadAndMergePythonCloudProgress(
          user,
          latestPythonProgressRef.current,
        );
        if (cancelled) return;
        skipPythonSyncRef.current = true;
        setPythonProgress(mergedPython);

        prevSolvedProblemsRef.current = new Set(merged.problemsProgress.solvedProblemIds);
        prevJavaSnapshotRef.current = {
          completedModules: new Set(mergedJava.completedModuleIds),
          solvedProblems: new Set(mergedJava.solvedProblemIds),
          quizAnswered: mergedJava.quizTotalAnswered,
        };
        prevPythonSnapshotRef.current = {
          completedModules: new Set(mergedPython.completedModuleIds),
          solvedProblems: new Set(mergedPython.solvedProblemIds),
          quizAnswered: mergedPython.quizTotalAnswered,
        };
        lastLoggedModuleRef.current = activeModuleRef.current;
        syncedUidRef.current = user.uid;

        void logUserActivity(user, {
          eventType: 'login',
          module: 'auth',
          summary: 'Signed in with Google account',
          metadata: 'Cloud profile synced',
        }).catch(() => {});
      } catch (err) {
        console.error('Cloud sync failed:', err);
      } finally {
        if (!cancelled) setCloudSyncing(false);
      }
    };
    void syncOnSignIn();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Debounced cloud sync for workspace settings
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;
    if (skipSettingsSyncRef.current) {
      skipSettingsSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      setCloudSyncing(true);
      void saveUserSettingsToCloud(user, settings)
        .catch((err) => console.error('Settings cloud sync failed:', err))
        .finally(() => setCloudSyncing(false));
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [user, settings]);

  // Debounced cloud sync for stats, notes, placement MCQ, and coding problem progress
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;
    if (skipProgressSyncRef.current) {
      skipProgressSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      setCloudSyncing(true);
      void writeLearningProgressToCloud(
        user,
        { stats, notesProgress, mcqProgress, problemsProgress },
        true,
      )
        .catch((err) => console.error('Progress cloud sync failed:', err))
        .finally(() => setCloudSyncing(false));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [user, stats, notesProgress, mcqProgress, problemsProgress]);

  // Debounced cloud sync for Java Full Course progress
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;
    if (skipJavaSyncRef.current) {
      skipJavaSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      setCloudSyncing(true);
      void writeJavaProgressToCloud(user, javaProgress, true)
        .catch((err) => console.error('Java course cloud sync failed:', err))
        .finally(() => setCloudSyncing(false));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [user, javaProgress]);

  // Debounced cloud sync for Python Full Course progress
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;
    if (skipPythonSyncRef.current) {
      skipPythonSyncRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      setCloudSyncing(true);
      void writePythonProgressToCloud(user, pythonProgress, true)
        .catch((err) => console.error('Python course cloud sync failed:', err))
        .finally(() => setCloudSyncing(false));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [user, pythonProgress]);

  // Persist newly completed MCQ mock attempts to subcollection
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) return;
    const newest = mcqProgress.mockHistory[0];
    if (!newest || newest.id === lastUploadedMockIdRef.current) return;
    lastUploadedMockIdRef.current = newest.id;
    void saveMockResultToCloud(user, newest).catch((err) =>
      console.error('Mock result cloud save failed:', err),
    );
    void logUserActivity(user, {
      eventType: 'dsa_mcq_mock',
      module: 'placement',
      summary: `Submitted mock: ${newest.title}`,
      metadata: `${newest.score}/${newest.totalQuestions} (${newest.accuracyPct}%)`,
    }).catch(() => {});
  }, [user, mcqProgress.mockHistory]);

  // Log newly solved DSA coding problems
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) {
      prevSolvedProblemsRef.current = new Set(problemsProgress.solvedProblemIds);
      return;
    }
    const prev = prevSolvedProblemsRef.current;
    const newlySolved = problemsProgress.solvedProblemIds.filter((id) => !prev.has(id));
    prevSolvedProblemsRef.current = new Set(problemsProgress.solvedProblemIds);
    newlySolved.slice(0, 3).forEach((problemId) => {
      void logUserActivity(user, {
        eventType: 'problem_solved',
        module: 'problems',
        summary: 'Solved coding problem',
        metadata: problemId,
      }).catch(() => {});
    });
  }, [user, problemsProgress.solvedProblemIds]);

  // Log Java course milestones (module completions, problems solved, quiz attempts)
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) {
      prevJavaSnapshotRef.current = {
        completedModules: new Set(javaProgress.completedModuleIds),
        solvedProblems: new Set(javaProgress.solvedProblemIds),
        quizAnswered: javaProgress.quizTotalAnswered,
      };
      return;
    }
    const prev = prevJavaSnapshotRef.current;
    const newMods = javaProgress.completedModuleIds.filter((id) => !prev.completedModules.has(id));
    const newProbs = javaProgress.solvedProblemIds.filter((id) => !prev.solvedProblems.has(id));
    const answeredDelta = javaProgress.quizTotalAnswered - prev.quizAnswered;

    prevJavaSnapshotRef.current = {
      completedModules: new Set(javaProgress.completedModuleIds),
      solvedProblems: new Set(javaProgress.solvedProblemIds),
      quizAnswered: javaProgress.quizTotalAnswered,
    };

    newMods.slice(0, 3).forEach((modId) => {
      void logUserActivity(user, {
        eventType: 'java_module_completed',
        module: 'java-course',
        summary: 'Completed Java module',
        metadata: modId,
      }).catch(() => {});
    });
    newProbs.slice(0, 3).forEach((probId) => {
      void logUserActivity(user, {
        eventType: 'java_problem_solved',
        module: 'java-course',
        summary: 'Solved Java practice problem',
        metadata: probId,
      }).catch(() => {});
    });
    if (answeredDelta > 0) {
      void logUserActivity(user, {
        eventType: 'java_mcq_quiz',
        module: 'java-course',
        summary: 'Answered Java MCQ practice',
        metadata: `+${answeredDelta} questions`,
      }).catch(() => {});
    }
  }, [
    user,
    javaProgress.completedModuleIds,
    javaProgress.solvedProblemIds,
    javaProgress.quizTotalAnswered,
  ]);

  // Log Python course milestones
  useEffect(() => {
    if (!user || syncedUidRef.current !== user.uid) {
      prevPythonSnapshotRef.current = {
        completedModules: new Set(pythonProgress.completedModuleIds),
        solvedProblems: new Set(pythonProgress.solvedProblemIds),
        quizAnswered: pythonProgress.quizTotalAnswered,
      };
      return;
    }
    const prev = prevPythonSnapshotRef.current;
    const newMods = pythonProgress.completedModuleIds.filter((id) => !prev.completedModules.has(id));
    const newProbs = pythonProgress.solvedProblemIds.filter((id) => !prev.solvedProblems.has(id));
    const answeredDelta = pythonProgress.quizTotalAnswered - prev.quizAnswered;

    prevPythonSnapshotRef.current = {
      completedModules: new Set(pythonProgress.completedModuleIds),
      solvedProblems: new Set(pythonProgress.solvedProblemIds),
      quizAnswered: pythonProgress.quizTotalAnswered,
    };

    newMods.slice(0, 3).forEach((modId) => {
      void logUserActivity(user, {
        eventType: 'python_module_completed',
        module: 'python-course',
        summary: 'Completed Python module',
        metadata: modId,
      }).catch(() => {});
    });
    newProbs.slice(0, 3).forEach((probId) => {
      void logUserActivity(user, {
        eventType: 'python_problem_solved',
        module: 'python-course',
        summary: 'Solved Python practice problem',
        metadata: probId,
      }).catch(() => {});
    });
    if (answeredDelta > 0) {
      void logUserActivity(user, {
        eventType: 'python_mcq_quiz',
        module: 'python-course',
        summary: 'Answered Python MCQ practice',
        metadata: `+${answeredDelta} questions`,
      }).catch(() => {});
    }
  }, [
    user,
    pythonProgress.completedModuleIds,
    pythonProgress.solvedProblemIds,
    pythonProgress.quizTotalAnswered,
  ]);

  const handleSelectModule = useCallback(
    (id: ModuleId, subOp?: string) => {
      setActiveModule(id);
      setPendingSubOp(subOp);
      if (typeof window !== 'undefined' && window.location.hash !== `#${id}`) {
        window.location.hash = `#${id}`;
      }
      if (user && syncedUidRef.current === user.uid && id !== lastLoggedModuleRef.current) {
        lastLoggedModuleRef.current = id;
        void updateUserActiveModule(user, id).catch(() => {});
        void logUserActivity(user, {
          eventType: 'module_visit',
          module: id,
          summary: `Opened ${id} workspace`,
          metadata: subOp ? `Target: ${subOp}` : '',
        }).catch(() => {});
      }
    },
    [user],
  );

  const handleSearchResult = useCallback(
    (entry: SearchableEntry) => {
      handleSelectModule(entry.moduleId, entry.operation);
    },
    [handleSelectModule],
  );

  const handleUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleToggleNoteCompleted = useCallback(
    (topicId: string) => {
      setNotesProgress((prev) => {
        const exists = prev.completedIds.includes(topicId);
        if (!exists && user && syncedUidRef.current === user.uid) {
          void logUserActivity(user, {
            eventType: 'note_completed',
            module: 'notes',
            summary: 'Completed DSA note',
            metadata: topicId,
          }).catch(() => {});
        }
        return {
          ...prev,
          completedIds: exists
            ? prev.completedIds.filter((id) => id !== topicId)
            : [...prev.completedIds, topicId],
        };
      });
    },
    [user],
  );

  const handleToggleNoteBookmark = useCallback((topicId: string) => {
    setNotesProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(topicId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedIds, topicId],
      };
    });
  }, []);

  const handleSelectNoteTopic = useCallback((topicId: string) => {
    setNotesProgress((prev) => ({ ...prev, lastTopicId: topicId }));
  }, []);

  const handleSaveNoteMcqScore = useCallback((topicId: string, answered: number, correct: number) => {
    setNotesProgress((prev) => ({
      ...prev,
      mcqScores: { ...prev.mcqScores, [topicId]: { answered, correct } },
    }));
  }, []);

  const handleRecordMcqPractice = useCallback((totalAnswered: number, totalCorrect: number) => {
    setStats((prev) => ({
      ...prev,
      quizzesAnswered: prev.quizzesAnswered + totalAnswered,
      quizzesCorrect: prev.quizzesCorrect + totalCorrect,
    }));
    if (totalAnswered > 0) {
      setStreakState((prev) => appendActivityToState(prev, 'mcq', Math.min(totalAnswered, 5)));
    }
  }, []);

  const handleCompleteMockInterview = useCallback((result: MockInterviewResult) => {
    setMockHistory((prev) => [result, ...prev].slice(0, 30));
    setStreakState((prev) =>
      appendActivityToState(prev, 'mock', Math.max(1, result.totalSolved)),
    );
  }, []);

  const handleOpenAiTutor = useCallback(() => {
    handleSelectModule('chatbot');
  }, [handleSelectModule]);

  const handleSolveLogicQuestionInTerminal = useCallback(
    (question: LogicQuestion) => {
      setTerminalChallenge((prev) => ({
        id: question.id,
        title: question.prompt,
        subtitle: `Phase ${question.phaseNumber}: ${question.phaseTitle} · Level ${question.levelNumber}: ${question.levelTitle} (Q${question.questionNumber})`,
        seq: (prev?.seq ?? 0) + 1,
      }));
      handleSelectModule('terminal');
    },
    [handleSelectModule],
  );

  const handleOpenDsa5000InTerminal = useCallback(
    (payload: {
      id: string;
      title: string;
      subtitle: string;
      language: 'java' | 'cpp' | 'python' | 'js';
      code: string;
    }) => {
      setTerminalChallenge((prev) => ({
        id: payload.id,
        title: payload.title,
        subtitle: payload.subtitle,
        language: payload.language,
        code: payload.code,
        seq: (prev?.seq ?? 0) + 1,
      }));
      handleSelectModule('terminal');
    },
    [handleSelectModule],
  );

  const handleToggleDsa5000Solved = useCallback((id: string) => {
    setDsa5000Progress((prev) => {
      const exists = prev.solvedIds.includes(id);
      return {
        ...prev,
        solvedIds: exists
          ? prev.solvedIds.filter((item) => item !== id)
          : [...prev.solvedIds, id],
      };
    });
  }, []);

  const handleToggleDsa5000Bookmark = useCallback((id: string) => {
    setDsa5000Progress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((item) => item !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  }, []);

  const handleToggleProblemSolved = useCallback((id: string) => {
    setProblemsProgress((prev) => {
      const exists = prev.solvedProblemIds.includes(id);
      return {
        ...prev,
        solvedProblemIds: exists
          ? prev.solvedProblemIds.filter((item) => item !== id)
          : [...prev.solvedProblemIds, id],
      };
    });
  }, []);

  const handleToggleProblemBookmark = useCallback((id: string) => {
    setProblemsProgress((prev) => {
      const exists = prev.bookmarkedProblemIds.includes(id);
      return {
        ...prev,
        bookmarkedProblemIds: exists
          ? prev.bookmarkedProblemIds.filter((item) => item !== id)
          : [...prev.bookmarkedProblemIds, id],
      };
    });
  }, []);

  const handleToggleSystemDesignBookmark = useCallback((id: string) => {
    setSystemDesignProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((item) => item !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  }, []);

  return (
    <div className="relative h-dvh w-full max-w-[100vw] flex overflow-hidden bg-[#F7F8FA] dark:bg-[#050816] text-[#090909] dark:text-slate-100">
      <ThemeBackdrop theme={theme} />

      <AuthSuccessToast notice={loginNotice} onDismiss={dismissLoginNotice} />

      <div className="relative z-10 flex-1 min-w-0 min-h-0 flex overflow-hidden">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={(id) => handleSelectModule(id)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Right workspace column: contextual TopNav + Main viewport */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          <TopNav
            activeModule={activeModule}
            theme={theme}
            onSelectTheme={onSelectTheme}
            onToggleTheme={onToggleTheme}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSelectSearchResult={handleSearchResult}
            onNavigateModule={(id) => handleSelectModule(id)}
            onOpenAiTutor={handleOpenAiTutor}
            stats={stats}
            notesCompleted={notesProgress.completedIds.length}
            problemsSolved={problemsProgress.solvedProblemIds.length}
            onResetStats={() => setStats(DEFAULT_STATS)}
            cloudSyncing={cloudSyncing}
          />

          {/* Main Workspace */}
          <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          <div key={activeModule} className="h-full min-h-0 flex flex-col anim-page-enter">
            {activeModule === 'dashboard' && (
              <DashboardView
                onSelectModule={(id) => handleSelectModule(id)}
                stats={stats}
                notesCompleted={notesProgress.completedIds.length}
                problemsSolved={problemsProgress.solvedProblemIds.length}
                logicSolved={logicProgress.solvedIds.length}
                dsa5000Solved={dsa5000Progress.solvedIds.length}
                javaModulesDone={javaProgress.completedModuleIds.length}
                pythonModulesDone={pythonProgress.completedModuleIds.length}
                springBootChaptersDone={springBootProgress.completedChapterIds.length}
                jsChaptersDone={jsCourseProgress.completedChapterIds.length}
                cppChaptersDone={cppCourseProgress.completedChapterIds.length}
              />
            )}

            {activeModule === 'settings' && (
              <SettingsView
                theme={theme}
                onSelectTheme={onSelectTheme}
                onToggleTheme={onToggleTheme}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                stats={stats}
                notesCompleted={notesProgress.completedIds.length}
                problemsSolved={problemsProgress.solvedProblemIds.length}
                onResetStats={() => setStats(DEFAULT_STATS)}
                cloudSyncing={cloudSyncing}
              />
            )}

            {activeModule === 'notes' && (
              <NotesView
                initialTopicId={pendingSubOp}
                progress={notesProgress}
                onToggleCompleted={handleToggleNoteCompleted}
                onToggleBookmark={handleToggleNoteBookmark}
                onSelectTopic={handleSelectNoteTopic}
                onSaveMcqScore={handleSaveNoteMcqScore}
              />
            )}

            {activeModule === 'placement' && (
              <PlacementPrepView
                progress={mcqProgress}
                onUpdateProgress={setMcqProgress}
                onOpenNote={(noteId) => handleSelectModule('notes', noteId)}
                onRecordPracticeAnswers={handleRecordMcqPractice}
              />
            )}

            {activeModule === 'problems' && (
              <CodingProblemsView
                progress={problemsProgress}
                onUpdateProgress={setProblemsProgress}
                onOpenNote={(noteId) => handleSelectModule('notes', noteId)}
              />
            )}

            {activeModule === 'logic-questions' && (
              <LogicQuestionsView
                progress={logicProgress}
                onUpdateProgress={setLogicProgress}
                onSolveInTerminal={handleSolveLogicQuestionInTerminal}
              />
            )}

            {activeModule === 'dsa-5000' && (
              <Dsa5000View
                progress={dsa5000Progress}
                onUpdateProgress={setDsa5000Progress}
                onOpenInTerminal={handleOpenDsa5000InTerminal}
              />
            )}

            {activeModule === 'streak' && (
              <StreakCalendarView
                streakState={streakState}
                onUpdateStreakState={setStreakState}
                onNavigateModule={(id) => handleSelectModule(id)}
                totalNotesCompleted={notesProgress.completedIds.length}
                totalProblemsSolved={problemsProgress.solvedProblemIds.length}
                totalDsa5000Solved={dsa5000Progress.solvedIds.length}
                totalLogicSolved={logicProgress.solvedIds.length}
              />
            )}

            {activeModule === 'mock-interview' && (
              <MockInterviewView
                history={mockHistory}
                onCompleteMock={handleCompleteMockInterview}
                onOpenInTerminal={handleOpenDsa5000InTerminal}
                onNavigateModule={(id) => handleSelectModule(id)}
              />
            )}

            {activeModule === 'system-design' && (
              <SystemDesignView
                progress={systemDesignProgress}
                onUpdateProgress={setSystemDesignProgress}
                onNavigateModule={(id) => handleSelectModule(id)}
                initialChapterId={pendingSubOp}
              />
            )}

            {activeModule === 'revision-queue' && (
              <RevisionQueueView
                notesProgress={notesProgress}
                problemsProgress={problemsProgress}
                dsa5000Progress={dsa5000Progress}
                systemDesignProgress={systemDesignProgress}
                streakState={streakState}
                onUpdateStreakState={setStreakState}
                onOpenNote={(topicId) => handleSelectModule('notes', topicId)}
                onOpenSystemDesign={(chapterId) => handleSelectModule('system-design', chapterId)}
                onOpenInTerminal={handleOpenDsa5000InTerminal}
                onToggleDsa5000Solved={handleToggleDsa5000Solved}
                onToggleDsa5000Bookmark={handleToggleDsa5000Bookmark}
                onToggleProblemSolved={handleToggleProblemSolved}
                onToggleProblemBookmark={handleToggleProblemBookmark}
                onToggleNoteBookmark={handleToggleNoteBookmark}
                onToggleSystemDesignBookmark={handleToggleSystemDesignBookmark}
                onNavigateModule={(id) => handleSelectModule(id)}
              />
            )}

            {activeModule === 'java-course' && (
              <JavaCourseView
                progress={javaProgress}
                onUpdateProgress={setJavaProgress}
                initialSubOp={pendingSubOp}
              />
            )}

            {activeModule === 'python-course' && (
              <PythonCourseView
                progress={pythonProgress}
                onUpdateProgress={setPythonProgress}
                initialSubOp={pendingSubOp}
              />
            )}

            {activeModule === 'spring-boot-course' && (
              <SpringBootCourseView
                progress={springBootProgress}
                onUpdateProgress={setSpringBootProgress}
                initialChapterId={pendingSubOp}
              />
            )}

            {activeModule === 'javascript-course' && (
              <JavaScriptCourseView
                progress={jsCourseProgress}
                onUpdateProgress={setJsCourseProgress}
                initialChapterId={pendingSubOp}
              />
            )}

            {activeModule === 'cpp-course' && (
              <CppCourseView
                progress={cppCourseProgress}
                onUpdateProgress={setCppCourseProgress}
                initialChapterId={pendingSubOp}
              />
            )}

            {activeModule === 'terminal' && <CodeTerminalView initialChallenge={terminalChallenge} />}

            {activeModule === 'chatbot' && (
              <ChatbotView
                sessions={chatSessions}
                activeSessionId={activeChatSessionId}
                onSelectSession={setActiveChatSessionId}
                onUpdateSessions={setChatSessions}
                activeContextLabel="DSA Learning Hub"
              />
            )}

            {activeModule === 'contact' && <ContactView />}

            {activeModule === 'admin' && <AdminView />}
          </div>
          </main>
        </div>
      </div>

      {activeModule !== 'chatbot' && (
        <FloatingChatWidget
          sessions={chatSessions}
          activeSessionId={activeChatSessionId}
          onSelectSession={setActiveChatSessionId}
          onUpdateSessions={setChatSessions}
          onExpandFullView={() => handleSelectModule('chatbot')}
          activeContextLabel={
            activeModule === 'java-course'
              ? 'Java Full Course'
              : activeModule === 'python-course'
                ? 'Python Full Course'
                : activeModule === 'spring-boot-course'
                  ? 'Spring Boot Full Course'
                  : activeModule === 'javascript-course'
                    ? 'JavaScript Full Course'
                    : activeModule === 'cpp-course'
                      ? 'C++ Full Course'
                      : activeModule === 'terminal'
                  ? 'Multi-Language Code Terminal'
                  : activeModule === 'notes'
                    ? 'DSA Learning Notes'
                    : activeModule === 'placement'
                      ? 'Placement MCQs'
                      : activeModule === 'problems'
                        ? 'Coding Problems'
                        : activeModule === 'logic-questions'
                          ? 'Logic Building Questions'
                          : activeModule === 'dsa-5000'
                            ? '5,000 DSA Question Bank'
                            : activeModule === 'streak'
                              ? 'Daily Study Streak & Heatmap Calendar'
                              : activeModule === 'mock-interview'
                                ? 'Timed Mock Interview & Contest Mode'
                                : activeModule === 'system-design'
                                  ? 'System Design & CS Fundamentals Notes'
                                  : activeModule === 'revision-queue'
                                    ? 'Spaced-Repetition Revision Queue & Company Sheets'
                                    : 'DSA Learning Hub'
          }
        />
      )}
    </div>
  );
}
