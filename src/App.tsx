import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2, Sparkles } from 'lucide-react';
import type {
  AppSettings,
  CodeLanguage,
  LearningStats,
  ModuleId,
  SearchableEntry,
} from './types/dsa';
import type { NotesProgress } from './types/notes';
import type { McqUserProgress } from './types/mcq';
import type { CodingProblemsProgress } from './types/problems';
import type { JavaCourseProgress } from './types/java';
import type { PythonCourseProgress } from './types/python';
import { loadMcqProgress, saveMcqProgress } from './data/mcq/loader';
import { loadProblemsProgress, saveProblemsProgress } from './data/problems';
import { loadLocalJavaProgress, saveLocalJavaProgress } from './data/java/mcqs/helpers';
import { loadLocalPythonProgress, saveLocalPythonProgress } from './data/python/mcqs/helpers';
import { useAuth } from './contexts/AuthContext';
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
import type { ArrayOperation } from './algorithms/arrayEngine';
import type { SortingAlgorithm } from './algorithms/sortingEngine';
import type { SearchAlgorithm } from './algorithms/searchingEngine';
import { TopNav } from './components/layout/TopNav';
import { Sidebar } from './components/layout/Sidebar';
import { BottomControls } from './components/layout/BottomControls';
import {
  RightInspector,
  type InspectorPayload,
  type InspectorTab,
} from './components/panels/RightInspector';
import { DashboardView } from './components/views/DashboardView';
import { SettingsView } from './components/views/SettingsView';
import { NotesView } from './components/notes/NotesView';
import { PlacementPrepView } from './components/mcq/PlacementPrepView';
import { CodingProblemsView } from './components/problems/CodingProblemsView';
import { JavaCourseView } from './components/java/JavaCourseView';
import { PythonCourseView } from './components/python/PythonCourseView';
import { ChatbotView } from './components/chat/ChatbotView';
import { FloatingChatWidget } from './components/chat/FloatingChatWidget';
import { AdminView } from './components/admin/AdminView';
import type { ChatSession } from './types/chat';
import { loadChatSessions, saveChatSessions } from './services/chatService';
import { ArrayVisualizer } from './components/visualizers/ArrayVisualizer';
import { StackVisualizer } from './components/visualizers/StackVisualizer';
import { QueueVisualizer } from './components/visualizers/QueueVisualizer';
import { LinkedListVisualizer } from './components/visualizers/LinkedListVisualizer';
import { TreeVisualizer } from './components/visualizers/TreeVisualizer';
import { SortingVisualizer } from './components/visualizers/SortingVisualizer';
import { SearchingVisualizer } from './components/visualizers/SearchingVisualizer';

const VALID_MODULES: ModuleId[] = [
  'dashboard',
  'notes',
  'placement',
  'problems',
  'java-course',
  'python-course',
  'chatbot',
  'arrays',
  'stack',
  'queue',
  'linked-list',
  'trees',
  'sorting',
  'searching',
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

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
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
  const [javaProgress, setJavaProgress] = useState<JavaCourseProgress>(() =>
    loadLocalJavaProgress(),
  );
  const [pythonProgress, setPythonProgress] = useState<PythonCourseProgress>(() =>
    loadLocalPythonProgress(),
  );
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => loadChatSessions());
  const [activeChatSessionId, setActiveChatSessionId] = useState<string>(
    () => loadChatSessions()[0]?.id ?? '',
  );

  const [activeModule, setActiveModule] = useState<ModuleId>(() => getModuleFromHash());
  const [pendingSubOp, setPendingSubOp] = useState<string | undefined>(undefined);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [requestedTab, setRequestedTab] = useState<InspectorTab>('code');
  const [requestedTabSeq, setRequestedTabSeq] = useState(0);

  // Playback state shared across active visualizer & dashboard preview
  const [totalSteps, setTotalSteps] = useState(1);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(settings.defaultSpeed);
  const [language, setLanguage] = useState<CodeLanguage>(settings.defaultLanguage);

  const [inspectorPayload, setInspectorPayload] = useState<InspectorPayload | null>(null);

  const { user, authReady } = useAuth();
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const syncedUidRef = useRef<string | null>(null);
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
  const lastVizLogAtRef = useRef<number>(0);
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

  // Sync URL hash for browser Back/Forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const target = getModuleFromHash();
      setActiveModule(target);
      setIsPlaying(false);
      setCurrentStepIndex(0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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
    saveLocalJavaProgress(javaProgress);
  }, [javaProgress]);

  useEffect(() => {
    saveLocalPythonProgress(pythonProgress);
  }, [pythonProgress]);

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
        setLanguage(mergedSettings.defaultLanguage);
        setSpeed(mergedSettings.defaultSpeed);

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

  // Auto-advance playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.max(180, Math.round(920 / speed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        if (prev + 1 >= totalSteps - 1) {
          setIsPlaying(false);
        }
        return Math.min(prev + 1, totalSteps - 1);
      });
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, totalSteps, speed]);

  const handleSelectModule = useCallback(
    (id: ModuleId, subOp?: string) => {
      setActiveModule(id);
      setPendingSubOp(subOp);
      setIsPlaying(false);
      setCurrentStepIndex(0);
      setTotalSteps(1);
      if (typeof window !== 'undefined' && window.location.hash !== `#${id}`) {
        window.location.hash = `#${id}`;
      }
      if (
        id !== 'dashboard' &&
        id !== 'settings' &&
        id !== 'admin' &&
        id !== 'notes' &&
        id !== 'placement' &&
        id !== 'problems' &&
        id !== 'java-course' &&
        id !== 'python-course'
      ) {
        setStats((prev) =>
          prev.modulesExplored.includes(id)
            ? prev
            : { ...prev, modulesExplored: [...prev.modulesExplored, id] },
        );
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

  const handleStepsReady = useCallback((total: number, autoPlay: boolean) => {
    setTotalSteps(Math.max(1, total));
    setCurrentStepIndex(0);
    setIsPlaying(autoPlay && total > 1);
  }, []);

  const handleSeekStep = useCallback(
    (idx: number) => {
      setIsPlaying(false);
      setCurrentStepIndex(Math.max(0, Math.min(idx, Math.max(0, totalSteps - 1))));
    },
    [totalSteps],
  );

  const handleOperationExecuted = useCallback(() => {
    setStats((prev) => ({ ...prev, operationsRun: prev.operationsRun + 1 }));
    if (user && syncedUidRef.current === user.uid) {
      const now = Date.now();
      if (now - lastVizLogAtRef.current >= 15000) {
        lastVizLogAtRef.current = now;
        void logUserActivity(user, {
          eventType: 'visualizer_op',
          module: activeModuleRef.current,
          summary: `Executed step animation in ${activeModuleRef.current}`,
        }).catch(() => {});
      }
    }
  }, [user]);

  const handleQuizAnswered = useCallback((isCorrect: boolean) => {
    setStats((prev) => ({
      ...prev,
      quizzesAnswered: prev.quizzesAnswered + 1,
      quizzesCorrect: prev.quizzesCorrect + (isCorrect ? 1 : 0),
    }));
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
    if (partial.defaultLanguage) setLanguage(partial.defaultLanguage);
    if (partial.defaultSpeed !== undefined) setSpeed(partial.defaultSpeed);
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
    if (
      activeModule === 'settings' ||
      activeModule === 'admin' ||
      activeModule === 'notes' ||
      activeModule === 'placement' ||
      activeModule === 'problems' ||
      activeModule === 'java-course' ||
      activeModule === 'python-course' ||
      activeModule === 'chatbot'
    ) {
      handleSelectModule('dashboard');
    }
    setRequestedTab('ai');
    setRequestedTabSeq((s) => s + 1);
    setMobileInspectorOpen(true);
  }, [activeModule, handleSelectModule]);

  const isVisualizerModule =
    activeModule !== 'dashboard' &&
    activeModule !== 'settings' &&
    activeModule !== 'admin' &&
    activeModule !== 'notes' &&
    activeModule !== 'placement' &&
    activeModule !== 'problems' &&
    activeModule !== 'java-course' &&
    activeModule !== 'python-course' &&
    activeModule !== 'chatbot';
  const showWorkspacePanels =
    activeModule !== 'settings' &&
    activeModule !== 'admin' &&
    activeModule !== 'notes' &&
    activeModule !== 'placement' &&
    activeModule !== 'problems' &&
    activeModule !== 'java-course' &&
    activeModule !== 'python-course' &&
    activeModule !== 'chatbot';

  return (
    <div className="h-dvh w-full max-w-[100vw] flex flex-col overflow-hidden bg-slate-50 dark:bg-[#050816] text-slate-900 dark:text-slate-100">
      <TopNav
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onSelectSearchResult={handleSearchResult}
        onNavigateModule={(id) => handleSelectModule(id)}
        onOpenAiTutor={handleOpenAiTutor}
        stats={stats}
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
              isDark={isDark}
              settings={settings}
              onSelectModule={(id) => handleSelectModule(id)}
              stats={stats}
              onInspectorUpdate={setInspectorPayload}
              onStepsReady={handleStepsReady}
              currentStepIndex={currentStepIndex}
              onSeekStep={handleSeekStep}
              onOpenMobileInspector={() => setMobileInspectorOpen(true)}
            />
          )}

          {activeModule === 'settings' && (
            <SettingsView
              isDark={isDark}
              onToggleTheme={() => setIsDark((d) => !d)}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              stats={stats}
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
              onOpenVisualizer={(moduleId, subOp) => handleSelectModule(moduleId, subOp)}
            />
          )}

          {activeModule === 'placement' && (
            <PlacementPrepView
              progress={mcqProgress}
              onUpdateProgress={setMcqProgress}
              onOpenNote={(noteId) => handleSelectModule('notes', noteId)}
              onOpenVisualizer={(moduleId, subOp) => handleSelectModule(moduleId, subOp)}
              onRecordPracticeAnswers={handleRecordMcqPractice}
            />
          )}

          {activeModule === 'problems' && (
            <CodingProblemsView
              progress={problemsProgress}
              onUpdateProgress={setProblemsProgress}
              onOpenNote={(noteId) => handleSelectModule('notes', noteId)}
              onOpenVisualizer={(moduleId, subOp) => handleSelectModule(moduleId, subOp)}
            />
          )}

          {activeModule === 'java-course' && (
            <JavaCourseView
              progress={javaProgress}
              onUpdateProgress={setJavaProgress}
            />
          )}

          {activeModule === 'python-course' && (
            <PythonCourseView
              progress={pythonProgress}
              onUpdateProgress={setPythonProgress}
              onOpenVisualizer={(moduleId, subOp) => handleSelectModule(moduleId, subOp)}
            />
          )}

          {activeModule === 'chatbot' && (
            <ChatbotView
              sessions={chatSessions}
              activeSessionId={activeChatSessionId}
              onSelectSession={setActiveChatSessionId}
              onUpdateSessions={setChatSessions}
              activeContextLabel={inspectorPayload?.moduleName}
            />
          )}

          {activeModule === 'admin' && <AdminView />}

          {isVisualizerModule && (
            <div className="flex-1 min-h-0 flex flex-col p-2.5 sm:p-4 gap-2.5 sm:gap-3 overflow-y-auto xl:overflow-hidden">
              {/* Compact mobile/tablet inspector buttons */}
              <div className="flex items-center justify-between gap-2 xl:hidden shrink-0">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {inspectorPayload?.moduleName ?? 'Visualizer'} · {inspectorPayload?.operationName ?? ''}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setRequestedTab('code');
                      setRequestedTabSeq((s) => s + 1);
                      setMobileInspectorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-300"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Code
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAiTutor}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Tutor
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-[380px] xl:min-h-0 flex flex-col">
                {activeModule === 'arrays' && (
                  <ArrayVisualizer
                    isDark={isDark}
                    settings={settings}
                    initialOperation={pendingSubOp as ArrayOperation | undefined}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'stack' && (
                  <StackVisualizer
                    isDark={isDark}
                    settings={settings}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'queue' && (
                  <QueueVisualizer
                    isDark={isDark}
                    settings={settings}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'linked-list' && (
                  <LinkedListVisualizer
                    isDark={isDark}
                    settings={settings}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'trees' && (
                  <TreeVisualizer
                    isDark={isDark}
                    settings={settings}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'sorting' && (
                  <SortingVisualizer
                    isDark={isDark}
                    settings={settings}
                    initialAlgorithm={pendingSubOp as SortingAlgorithm | undefined}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
                {activeModule === 'searching' && (
                  <SearchingVisualizer
                    isDark={isDark}
                    settings={settings}
                    initialAlgorithm={pendingSubOp as SearchAlgorithm | undefined}
                    onInspectorUpdate={setInspectorPayload}
                    onStepsReady={handleStepsReady}
                    currentStepIndex={currentStepIndex}
                    onSeekStep={handleSeekStep}
                    onOperationExecuted={handleOperationExecuted}
                  />
                )}
              </div>
            </div>
          )}
        </main>

        {/* Right Code / Inspector Panel */}
        {showWorkspacePanels && inspectorPayload && (
          <RightInspector
            payload={inspectorPayload}
            language={language}
            onLanguageChange={setLanguage}
            onQuizAnswered={handleQuizAnswered}
            mobileOpen={mobileInspectorOpen}
            onCloseMobile={() => setMobileInspectorOpen(false)}
            requestedTab={requestedTab}
            requestedTabSeq={requestedTabSeq}
          />
        )}
      </div>

      {/* Bottom Control Panel */}
      {showWorkspacePanels && (
        <BottomControls
          isPlaying={isPlaying}
          canPlay={totalSteps > 1}
          currentStepIndex={currentStepIndex}
          totalSteps={totalSteps}
          speed={speed}
          onPlay={() => {
            if (currentStepIndex >= totalSteps - 1) {
              setCurrentStepIndex(0);
            }
            setIsPlaying(true);
          }}
          onPause={() => setIsPlaying(false)}
          onPrevStep={() => handleSeekStep(currentStepIndex - 1)}
          onNextStep={() => handleSeekStep(currentStepIndex + 1)}
          onReset={() => handleSeekStep(0)}
          onSeekStep={handleSeekStep}
          onSpeedChange={setSpeed}
        />
      )}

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
                : activeModule === 'notes'
                  ? 'DSA Learning Notes'
                  : activeModule === 'placement'
                    ? 'Placement MCQs'
                    : activeModule === 'problems'
                      ? 'Coding Problems'
                      : inspectorPayload?.moduleName ?? activeModule
          }
        />
      )}
    </div>
  );
}
