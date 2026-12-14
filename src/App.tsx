import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  LearningStats,
  ModuleId,
  SearchableEntry,
} from './types/dsa';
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
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('dsa_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const { user, authReady } = useAuth();

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('dsa_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const handleToggleTheme = useCallback(() => {
    setIsDark((d) => !d);
  }, []);

  if (!authReady || !user) {
    return <LoginGate isDark={isDark} onToggleTheme={handleToggleTheme} />;
  }

  return (
    <AuthenticatedWorkspace
      key={user.uid}
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
    />
  );
}

interface AuthenticatedWorkspaceProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

function AuthenticatedWorkspace({ isDark, onToggleTheme }: AuthenticatedWorkspaceProps) {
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

  return (
    <div className="h-dvh w-full max-w-[100vw] flex flex-col overflow-hidden bg-slate-50 dark:bg-[#050816] text-slate-900 dark:text-slate-100">
      <AuthSuccessToast notice={loginNotice} onDismiss={dismissLoginNotice} />

      <TopNav
        isDark={isDark}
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

      <div className="flex-1 min-h-0 flex overflow-hidden">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={(id) => handleSelectModule(id)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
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
              isDark={isDark}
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
        </main>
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
                            : 'DSA Learning Hub'
          }
        />
      )}
    </div>
  );
}
