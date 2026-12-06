import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AppSettings, LearningStats } from '../types/dsa';
import type { NotesProgress } from '../types/notes';
import type { McqMockResult, McqUserProgress } from '../types/mcq';
import type { CodingProblemsProgress } from '../types/problems';
import type { JavaCourseProgress, JavaModuleId } from '../types/java';
import type { PythonCourseProgress, PythonModuleId } from '../types/python';

function sanitizeId(raw: string, maxLen = 128): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || 'unknown';
}

function sanitizeStringList(list: readonly string[], maxItems: number, maxItemLen = 64): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxItemLen);
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

function clampSpeed(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.min(3, Math.max(0.25, Math.round(val * 4) / 4));
}

function clampInt(val: number, min = 0, max = 1000000): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.floor(val)));
}

function sanitizeNoteMcqScores(
  scores: Record<string, { answered: number; correct: number }>,
): Record<string, { answered: number; correct: number }> {
  const out: Record<string, { answered: number; correct: number }> = {};
  let count = 0;
  for (const [k, v] of Object.entries(scores)) {
    if (count >= 32) break;
    const key = k.trim().slice(0, 64);
    if (!key || !v || typeof v !== 'object') continue;
    const answered = clampInt(v.answered, 0, 1000);
    const correct = clampInt(v.correct, 0, answered);
    out[key] = { answered, correct };
    count += 1;
  }
  return out;
}

function sanitizeMcqTopicStats(
  topicStats: Record<string, { attempted: number; correct: number }>,
): Record<string, { attempted: number; correct: number }> {
  const out: Record<string, { attempted: number; correct: number }> = {};
  let count = 0;
  for (const [k, v] of Object.entries(topicStats)) {
    if (count >= 20) break;
    const key = k.trim().slice(0, 64);
    if (!key || !v || typeof v !== 'object') continue;
    const attempted = clampInt(v.attempted, 0, 100000);
    const correct = clampInt(v.correct, 0, attempted);
    out[key] = { attempted, correct };
    count += 1;
  }
  return out;
}

export async function ensureAndSyncUserProfile(
  user: User,
  localSettings: AppSettings,
): Promise<AppSettings> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const safeEmail = (user.email ?? 'learner@example.com').trim().slice(0, 254);
  const safeName = (user.displayName ?? user.email?.split('@')[0] ?? 'DSA Learner')
    .trim()
    .slice(0, 100) || 'DSA Learner';
  const safePhoto = (user.photoURL ?? '').trim().slice(0, 500);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    const payload = {
      uid,
      email: safeEmail,
      displayName: safeName,
      photoURL: safePhoto,
      defaultLanguage: localSettings.defaultLanguage === 'python' ? 'python' : 'java',
      defaultSpeed: clampSpeed(localSettings.defaultSpeed),
      showGrid: Boolean(localSettings.showGrid),
      showReflections: Boolean(localSettings.showReflections),
      autoPlayOnRun: Boolean(localSettings.autoPlayOnRun),
      loginCount: 1,
      lastActiveModule: 'dashboard',
      lastLoginAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(ref, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
    return localSettings;
  }

  const data = snap.data() as Record<string, unknown>;
  const prevLogins =
    typeof data.loginCount === 'number' && Number.isFinite(data.loginCount)
      ? Math.max(0, Math.floor(data.loginCount))
      : 0;
  const mergedSettings: AppSettings = {
    defaultLanguage: data.defaultLanguage === 'python' ? 'python' : 'java',
    defaultSpeed: clampSpeed(
      typeof data.defaultSpeed === 'number' ? data.defaultSpeed : localSettings.defaultSpeed,
    ),
    showGrid: typeof data.showGrid === 'boolean' ? data.showGrid : localSettings.showGrid,
    showReflections:
      typeof data.showReflections === 'boolean'
        ? data.showReflections
        : localSettings.showReflections,
    autoPlayOnRun:
      typeof data.autoPlayOnRun === 'boolean' ? data.autoPlayOnRun : localSettings.autoPlayOnRun,
  };

  try {
    await updateDoc(ref, {
      email: safeEmail,
      displayName: safeName,
      photoURL: safePhoto,
      defaultLanguage: mergedSettings.defaultLanguage,
      defaultSpeed: mergedSettings.defaultSpeed,
      showGrid: mergedSettings.showGrid,
      showReflections: mergedSettings.showReflections,
      autoPlayOnRun: mergedSettings.autoPlayOnRun,
      loginCount: Math.min(1000000, prevLogins + 1),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }

  return mergedSettings;
}

export async function updateUserActiveModule(user: User, moduleId: string): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const safeModule = moduleId.trim().slice(0, 64) || 'dashboard';
  try {
    await updateDoc(ref, {
      lastActiveModule: safeModule,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveUserSettingsToCloud(user: User, settings: AppSettings): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    await updateDoc(ref, {
      email: (user.email ?? 'learner@example.com').trim().slice(0, 254),
      displayName:
        (user.displayName ?? user.email?.split('@')[0] ?? 'DSA Learner').trim().slice(0, 100) ||
        'DSA Learner',
      photoURL: (user.photoURL ?? '').trim().slice(0, 500),
      defaultLanguage: settings.defaultLanguage === 'python' ? 'python' : 'java',
      defaultSpeed: clampSpeed(settings.defaultSpeed),
      showGrid: Boolean(settings.showGrid),
      showReflections: Boolean(settings.showReflections),
      autoPlayOnRun: Boolean(settings.autoPlayOnRun),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export interface MergedCloudState {
  stats: LearningStats;
  notesProgress: NotesProgress;
  mcqProgress: McqUserProgress;
  problemsProgress: CodingProblemsProgress;
}

export async function loadAndMergeCloudProgress(
  user: User,
  localState: MergedCloudState,
): Promise<MergedCloudState> {
  const uid = sanitizeId(user.uid, 128);
  const progressPath = `users/${uid}/progress/main`;
  const progressRef = doc(db, 'users', uid, 'progress', 'main');

  let progressSnap;
  try {
    progressSnap = await getDoc(progressRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, progressPath);
  }

  // Load recent mock history records (bounded query)
  const mocksPath = `users/${uid}/mockResults`;
  let cloudMocks: McqMockResult[] = [];
  try {
    const mocksQ = query(
      collection(db, 'users', uid, 'mockResults'),
      orderBy('timestamp', 'desc'),
      limit(25),
    );
    const mocksSnap = await getDocs(mocksQ);
    cloudMocks = mocksSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: String(raw.mockId ?? d.id),
        timestamp: typeof raw.timestamp === 'number' ? raw.timestamp : Date.now(),
        mode: (raw.mode as McqMockResult['mode']) ?? 'topic',
        title: String(raw.title ?? 'Placement Mock'),
        totalQuestions: Number(raw.totalQuestions ?? 0),
        attempted: Number(raw.attempted ?? 0),
        correct: Number(raw.correct ?? 0),
        incorrect: Number(raw.incorrect ?? 0),
        unattempted: Number(raw.unattempted ?? 0),
        score: Number(raw.score ?? 0),
        accuracyPct: Number(raw.accuracyPct ?? 0),
        timeTakenSec: Number(raw.timeTakenSec ?? 0),
        topicBreakdown: Array.isArray(raw.topicBreakdown) ? raw.topicBreakdown : [],
        difficultyBreakdown: Array.isArray(raw.difficultyBreakdown) ? raw.difficultyBreakdown : [],
        questionIds: Array.isArray(raw.questionIds) ? raw.questionIds.map(String) : [],
        selectedAnswers:
          raw.selectedAnswers && typeof raw.selectedAnswers === 'object'
            ? (raw.selectedAnswers as Record<string, number>)
            : {},
        markedForReviewIds: Array.isArray(raw.markedForReviewIds)
          ? raw.markedForReviewIds.map(String)
          : [],
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, mocksPath);
  }

  // Merge mock history by ID, keeping most recent 50
  const mockById = new Map<string, McqMockResult>();
  for (const m of cloudMocks) mockById.set(m.id, m);
  for (const m of localState.mcqProgress.mockHistory) {
    if (!mockById.has(m.id)) mockById.set(m.id, m);
  }
  const mergedMocks = Array.from(mockById.values())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 50);

  if (!progressSnap.exists()) {
    const initialState: MergedCloudState = {
      stats: localState.stats,
      notesProgress: localState.notesProgress,
      mcqProgress: {
        ...localState.mcqProgress,
        mockHistory: mergedMocks,
      },
      problemsProgress: localState.problemsProgress,
    };
    await writeLearningProgressToCloud(user, initialState, false);
    return initialState;
  }

  const remote = progressSnap.data() as Record<string, unknown>;

  const remoteModules = Array.isArray(remote.modulesExplored)
    ? remote.modulesExplored.map(String)
    : [];
  const mergedModules = sanitizeStringList(
    [...localState.stats.modulesExplored, ...remoteModules],
    12,
  ) as LearningStats['modulesExplored'];

  const remoteOps = typeof remote.operationsRun === 'number' ? remote.operationsRun : 0;
  const remoteQuizAns = typeof remote.quizzesAnswered === 'number' ? remote.quizzesAnswered : 0;
  const remoteQuizCor = typeof remote.quizzesCorrect === 'number' ? remote.quizzesCorrect : 0;

  const mergedStats: LearningStats = {
    operationsRun: Math.max(localState.stats.operationsRun, remoteOps),
    modulesExplored: mergedModules,
    quizzesAnswered: Math.max(localState.stats.quizzesAnswered, remoteQuizAns),
    quizzesCorrect: Math.max(localState.stats.quizzesCorrect, remoteQuizCor),
  };

  const remoteNotesDone = Array.isArray(remote.completedNoteIds)
    ? remote.completedNoteIds.map(String)
    : [];
  const remoteNotesSaved = Array.isArray(remote.bookmarkedNoteIds)
    ? remote.bookmarkedNoteIds.map(String)
    : [];
  const remoteNoteScores =
    remote.noteMcqScores && typeof remote.noteMcqScores === 'object'
      ? (remote.noteMcqScores as Record<string, { answered: number; correct: number }>)
      : {};

  const mergedNotesScores: Record<string, { answered: number; correct: number }> = {
    ...remoteNoteScores,
    ...localState.notesProgress.mcqScores,
  };
  for (const [k, rv] of Object.entries(remoteNoteScores)) {
    const lv = localState.notesProgress.mcqScores[k];
    if (lv && rv.correct > lv.correct) {
      mergedNotesScores[k] = rv;
    }
  }

  const mergedNotes: NotesProgress = {
    completedIds: sanitizeStringList(
      [...localState.notesProgress.completedIds, ...remoteNotesDone],
      32,
    ),
    bookmarkedIds: sanitizeStringList(
      [...localState.notesProgress.bookmarkedIds, ...remoteNotesSaved],
      32,
    ),
    mcqScores: sanitizeNoteMcqScores(mergedNotesScores),
    lastTopicId: localState.notesProgress.lastTopicId,
  };

  const remoteMcqDone = Array.isArray(remote.mcqCompletedIds)
    ? remote.mcqCompletedIds.map(String)
    : [];
  const remoteMcqWrong = Array.isArray(remote.mcqWrongIds) ? remote.mcqWrongIds.map(String) : [];
  const remoteMcqSaved = Array.isArray(remote.mcqBookmarkedIds)
    ? remote.mcqBookmarkedIds.map(String)
    : [];
  const remoteDates = Array.isArray(remote.dailyCompletedDates)
    ? remote.dailyCompletedDates.map(String)
    : [];
  const remoteTopicStats =
    remote.mcqTopicStats && typeof remote.mcqTopicStats === 'object'
      ? (remote.mcqTopicStats as Record<string, { attempted: number; correct: number }>)
      : {};

  const mergedTopicStats: Record<string, { attempted: number; correct: number }> = {
    ...remoteTopicStats,
  };
  for (const [topicId, lv] of Object.entries(localState.mcqProgress.topicStats)) {
    const rv = mergedTopicStats[topicId];
    if (!rv || lv.attempted >= rv.attempted) {
      mergedTopicStats[topicId] = lv;
    }
  }

  const mergedMcq: McqUserProgress = {
    completedQuestionIds: sanitizeStringList(
      [...localState.mcqProgress.completedQuestionIds, ...remoteMcqDone],
      1600,
    ),
    wrongQuestionIds: sanitizeStringList(
      [...localState.mcqProgress.wrongQuestionIds, ...remoteMcqWrong],
      1600,
    ),
    bookmarkedQuestionIds: sanitizeStringList(
      [...localState.mcqProgress.bookmarkedQuestionIds, ...remoteMcqSaved],
      1600,
    ),
    lastSelectedByQuestion: localState.mcqProgress.lastSelectedByQuestion,
    topicStats: sanitizeMcqTopicStats(mergedTopicStats),
    mockHistory: mergedMocks,
    dailyCompletedDates: sanitizeStringList(
      [...localState.mcqProgress.dailyCompletedDates, ...remoteDates],
      730,
    ).sort(),
    currentStreak: Math.max(
      localState.mcqProgress.currentStreak,
      typeof remote.currentStreak === 'number' ? remote.currentStreak : 0,
    ),
    longestStreak: Math.max(
      localState.mcqProgress.longestStreak,
      typeof remote.longestStreak === 'number' ? remote.longestStreak : 0,
    ),
  };

  const remoteSolvedProblems = Array.isArray(remote.solvedProblemIds)
    ? remote.solvedProblemIds.map(String)
    : [];
  const remoteBookmarkedProblems = Array.isArray(remote.bookmarkedProblemIds)
    ? remote.bookmarkedProblemIds.map(String)
    : [];

  const mergedProblems: CodingProblemsProgress = {
    solvedProblemIds: sanitizeStringList(
      [...localState.problemsProgress.solvedProblemIds, ...remoteSolvedProblems],
      250,
    ),
    bookmarkedProblemIds: sanitizeStringList(
      [...localState.problemsProgress.bookmarkedProblemIds, ...remoteBookmarkedProblems],
      250,
    ),
  };

  const merged: MergedCloudState = {
    stats: mergedStats,
    notesProgress: mergedNotes,
    mcqProgress: mergedMcq,
    problemsProgress: mergedProblems,
  };

  await writeLearningProgressToCloud(user, merged, true);
  return merged;
}

export async function writeLearningProgressToCloud(
  user: User,
  state: MergedCloudState,
  existsKnown?: boolean,
): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/progress/main`;
  const ref = doc(db, 'users', uid, 'progress', 'main');

  const quizzesAnswered = clampInt(state.stats.quizzesAnswered, 0, 1000000);
  const quizzesCorrect = clampInt(state.stats.quizzesCorrect, 0, quizzesAnswered);

  const payload = {
    ownerId: uid,
    operationsRun: clampInt(state.stats.operationsRun, 0, 1000000),
    modulesExplored: sanitizeStringList(state.stats.modulesExplored, 12),
    quizzesAnswered,
    quizzesCorrect,
    completedNoteIds: sanitizeStringList(state.notesProgress.completedIds, 32),
    bookmarkedNoteIds: sanitizeStringList(state.notesProgress.bookmarkedIds, 32),
    noteMcqScores: sanitizeNoteMcqScores(state.notesProgress.mcqScores),
    mcqCompletedIds: sanitizeStringList(state.mcqProgress.completedQuestionIds, 1600),
    mcqWrongIds: sanitizeStringList(state.mcqProgress.wrongQuestionIds, 1600),
    mcqBookmarkedIds: sanitizeStringList(state.mcqProgress.bookmarkedQuestionIds, 1600),
    mcqTopicStats: sanitizeMcqTopicStats(state.mcqProgress.topicStats),
    dailyCompletedDates: sanitizeStringList(state.mcqProgress.dailyCompletedDates, 730),
    currentStreak: clampInt(state.mcqProgress.currentStreak, 0, 10000),
    longestStreak: clampInt(state.mcqProgress.longestStreak, 0, 10000),
    solvedProblemIds: sanitizeStringList(state.problemsProgress.solvedProblemIds, 250),
    bookmarkedProblemIds: sanitizeStringList(state.problemsProgress.bookmarkedProblemIds, 250),
    updatedAt: serverTimestamp(),
  };

  if (existsKnown === true) {
    try {
      await updateDoc(ref, payload);
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveMockResultToCloud(user: User, result: McqMockResult): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const mockId = sanitizeId(result.id, 64);
  const path = `users/${uid}/mockResults/${mockId}`;
  const ref = doc(db, 'users', uid, 'mockResults', mockId);

  const totalQuestions = clampInt(result.totalQuestions, 1, 200);
  const attempted = clampInt(result.attempted, 0, totalQuestions);
  const correct = clampInt(result.correct, 0, attempted);
  const incorrect = clampInt(result.incorrect, 0, attempted);
  const unattempted = clampInt(totalQuestions - attempted, 0, totalQuestions);

  const cleanSelected: Record<string, number> = {};
  let selCount = 0;
  for (const [qId, choice] of Object.entries(result.selectedAnswers)) {
    if (selCount >= 200) break;
    const key = qId.trim().slice(0, 64);
    if (key && typeof choice === 'number' && Number.isFinite(choice)) {
      cleanSelected[key] = clampInt(choice, 0, 3);
      selCount += 1;
    }
  }

  const payload = {
    ownerId: uid,
    mockId,
    timestamp: clampInt(result.timestamp, 1, Number.MAX_SAFE_INTEGER),
    mode: result.mode,
    title: (result.title || 'Placement Quiz').trim().slice(0, 160) || 'Placement Quiz',
    totalQuestions,
    attempted,
    correct,
    incorrect,
    unattempted,
    score: clampInt(result.score, 0, totalQuestions),
    accuracyPct: clampInt(result.accuracyPct, 0, 100),
    timeTakenSec: clampInt(result.timeTakenSec, 0, 86400),
    topicBreakdown: result.topicBreakdown.slice(0, 16),
    difficultyBreakdown: result.difficultyBreakdown.slice(0, 3),
    questionIds: sanitizeStringList(result.questionIds, 200),
    selectedAnswers: cleanSelected,
    markedForReviewIds: sanitizeStringList(result.markedForReviewIds, 200),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

function sanitizeJavaModuleStats(
  stats: Record<string, { attempted: number; correct: number }>,
): Record<string, { attempted: number; correct: number }> {
  const out: Record<string, { attempted: number; correct: number }> = {};
  let count = 0;
  for (const [k, v] of Object.entries(stats)) {
    if (count >= 30) break;
    const key = k.trim().slice(0, 64);
    if (!key || !v || typeof v !== 'object') continue;
    const attempted = clampInt(v.attempted, 0, 100000);
    const correct = clampInt(v.correct, 0, attempted);
    out[key] = { attempted, correct };
    count += 1;
  }
  return out;
}

export async function loadAndMergeJavaCloudProgress(
  user: User,
  localJava: JavaCourseProgress,
): Promise<JavaCourseProgress> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/progress/java`;
  const ref = doc(db, 'users', uid, 'progress', 'java');

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    await writeJavaProgressToCloud(user, localJava, false);
    return localJava;
  }

  const remote = snap.data() as Record<string, unknown>;
  const remoteStats =
    remote.mcqModuleStats && typeof remote.mcqModuleStats === 'object'
      ? (remote.mcqModuleStats as Record<string, { attempted: number; correct: number }>)
      : {};

  const mergedStats: Record<string, { attempted: number; correct: number }> = { ...remoteStats };
  for (const [modId, lv] of Object.entries(localJava.mcqModuleStats)) {
    const rv = mergedStats[modId];
    if (!rv || lv.attempted >= rv.attempted) {
      mergedStats[modId] = lv;
    }
  }

  const totalAnswered = Math.max(
    localJava.quizTotalAnswered,
    typeof remote.quizTotalAnswered === 'number' ? remote.quizTotalAnswered : 0,
  );
  const totalCorrect = Math.min(
    totalAnswered,
    Math.max(
      localJava.quizTotalCorrect,
      typeof remote.quizTotalCorrect === 'number' ? remote.quizTotalCorrect : 0,
    ),
  );

  const merged: JavaCourseProgress = {
    completedModuleIds: sanitizeStringList(
      [
        ...localJava.completedModuleIds,
        ...(Array.isArray(remote.completedModuleIds) ? remote.completedModuleIds.map(String) : []),
      ],
      25,
    ) as JavaModuleId[],
    bookmarkedModuleIds: sanitizeStringList(
      [
        ...localJava.bookmarkedModuleIds,
        ...(Array.isArray(remote.bookmarkedModuleIds) ? remote.bookmarkedModuleIds.map(String) : []),
      ],
      25,
    ) as JavaModuleId[],
    recentModuleIds: sanitizeStringList(
      [
        ...localJava.recentModuleIds,
        ...(Array.isArray(remote.recentModuleIds) ? remote.recentModuleIds.map(String) : []),
      ],
      25,
    ) as JavaModuleId[],
    solvedProblemIds: sanitizeStringList(
      [
        ...localJava.solvedProblemIds,
        ...(Array.isArray(remote.solvedProblemIds) ? remote.solvedProblemIds.map(String) : []),
      ],
      1200,
    ),
    mcqCompletedIds: sanitizeStringList(
      [
        ...localJava.mcqCompletedIds,
        ...(Array.isArray(remote.mcqCompletedIds) ? remote.mcqCompletedIds.map(String) : []),
      ],
      2500,
    ),
    mcqWrongIds: sanitizeStringList(
      [
        ...localJava.mcqWrongIds,
        ...(Array.isArray(remote.mcqWrongIds) ? remote.mcqWrongIds.map(String) : []),
      ],
      2500,
    ),
    mcqModuleStats: sanitizeJavaModuleStats(mergedStats),
    quizTotalAnswered: totalAnswered,
    quizTotalCorrect: totalCorrect,
    dailyGoalMinutes: clampInt(
      typeof remote.dailyGoalMinutes === 'number'
        ? remote.dailyGoalMinutes
        : localJava.dailyGoalMinutes,
      5,
      600,
    ),
    dailyStudyDates: sanitizeStringList(
      [
        ...localJava.dailyStudyDates,
        ...(Array.isArray(remote.dailyStudyDates) ? remote.dailyStudyDates.map(String) : []),
      ],
      730,
    ).sort(),
    currentStreak: Math.max(
      localJava.currentStreak,
      typeof remote.currentStreak === 'number' ? remote.currentStreak : 0,
    ),
    longestStreak: Math.max(
      localJava.longestStreak,
      typeof remote.longestStreak === 'number' ? remote.longestStreak : 0,
    ),
  };

  await writeJavaProgressToCloud(user, merged, true);
  return merged;
}

export async function writeJavaProgressToCloud(
  user: User,
  javaProgress: JavaCourseProgress,
  existsKnown?: boolean,
): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/progress/java`;
  const ref = doc(db, 'users', uid, 'progress', 'java');

  const quizTotalAnswered = clampInt(javaProgress.quizTotalAnswered, 0, 1000000);
  const quizTotalCorrect = clampInt(javaProgress.quizTotalCorrect, 0, quizTotalAnswered);

  const payload = {
    ownerId: uid,
    completedModuleIds: sanitizeStringList(javaProgress.completedModuleIds, 25),
    bookmarkedModuleIds: sanitizeStringList(javaProgress.bookmarkedModuleIds, 25),
    recentModuleIds: sanitizeStringList(javaProgress.recentModuleIds, 25),
    solvedProblemIds: sanitizeStringList(javaProgress.solvedProblemIds, 1200),
    mcqCompletedIds: sanitizeStringList(javaProgress.mcqCompletedIds, 2500),
    mcqWrongIds: sanitizeStringList(javaProgress.mcqWrongIds, 2500),
    mcqModuleStats: sanitizeJavaModuleStats(javaProgress.mcqModuleStats),
    quizTotalAnswered,
    quizTotalCorrect,
    dailyGoalMinutes: clampInt(javaProgress.dailyGoalMinutes, 5, 600),
    dailyStudyDates: sanitizeStringList(javaProgress.dailyStudyDates, 730),
    currentStreak: clampInt(javaProgress.currentStreak, 0, 10000),
    longestStreak: clampInt(javaProgress.longestStreak, 0, 10000),
    updatedAt: serverTimestamp(),
  };

  if (existsKnown === true) {
    try {
      await updateDoc(ref, payload);
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

function sanitizePythonModuleStats(
  stats: Record<string, { attempted: number; correct: number }>,
): Record<string, { attempted: number; correct: number }> {
  const out: Record<string, { attempted: number; correct: number }> = {};
  let count = 0;
  for (const [k, v] of Object.entries(stats)) {
    if (count >= 32) break;
    const key = k.trim().slice(0, 64);
    if (!key || !v || typeof v !== 'object') continue;
    const attempted = clampInt(v.attempted, 0, 100000);
    const correct = clampInt(v.correct, 0, attempted);
    out[key] = { attempted, correct };
    count += 1;
  }
  return out;
}

export async function loadAndMergePythonCloudProgress(
  user: User,
  localPython: PythonCourseProgress,
): Promise<PythonCourseProgress> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/progress/python`;
  const ref = doc(db, 'users', uid, 'progress', 'python');

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (!snap.exists()) {
    await writePythonProgressToCloud(user, localPython, false);
    return localPython;
  }

  const remote = snap.data() as Record<string, unknown>;
  const remoteStats =
    remote.mcqModuleStats && typeof remote.mcqModuleStats === 'object'
      ? (remote.mcqModuleStats as Record<string, { attempted: number; correct: number }>)
      : {};

  const mergedStats: Record<string, { attempted: number; correct: number }> = { ...remoteStats };
  for (const [modId, lv] of Object.entries(localPython.mcqModuleStats)) {
    const rv = mergedStats[modId];
    if (!rv || lv.attempted >= rv.attempted) {
      mergedStats[modId] = lv;
    }
  }

  const totalAnswered = Math.max(
    localPython.quizTotalAnswered,
    typeof remote.quizTotalAnswered === 'number' ? remote.quizTotalAnswered : 0,
  );
  const totalCorrect = Math.min(
    totalAnswered,
    Math.max(
      localPython.quizTotalCorrect,
      typeof remote.quizTotalCorrect === 'number' ? remote.quizTotalCorrect : 0,
    ),
  );

  const merged: PythonCourseProgress = {
    completedModuleIds: sanitizeStringList(
      [
        ...localPython.completedModuleIds,
        ...(Array.isArray(remote.completedModuleIds) ? remote.completedModuleIds.map(String) : []),
      ],
      30,
    ) as PythonModuleId[],
    bookmarkedModuleIds: sanitizeStringList(
      [
        ...localPython.bookmarkedModuleIds,
        ...(Array.isArray(remote.bookmarkedModuleIds) ? remote.bookmarkedModuleIds.map(String) : []),
      ],
      30,
    ) as PythonModuleId[],
    recentModuleIds: sanitizeStringList(
      [
        ...localPython.recentModuleIds,
        ...(Array.isArray(remote.recentModuleIds) ? remote.recentModuleIds.map(String) : []),
      ],
      30,
    ) as PythonModuleId[],
    solvedProblemIds: sanitizeStringList(
      [
        ...localPython.solvedProblemIds,
        ...(Array.isArray(remote.solvedProblemIds) ? remote.solvedProblemIds.map(String) : []),
      ],
      1500,
    ),
    mcqCompletedIds: sanitizeStringList(
      [
        ...localPython.mcqCompletedIds,
        ...(Array.isArray(remote.mcqCompletedIds) ? remote.mcqCompletedIds.map(String) : []),
      ],
      3200,
    ),
    mcqWrongIds: sanitizeStringList(
      [
        ...localPython.mcqWrongIds,
        ...(Array.isArray(remote.mcqWrongIds) ? remote.mcqWrongIds.map(String) : []),
      ],
      3200,
    ),
    mcqModuleStats: sanitizePythonModuleStats(mergedStats),
    quizTotalAnswered: totalAnswered,
    quizTotalCorrect: totalCorrect,
    dailyGoalMinutes: clampInt(
      typeof remote.dailyGoalMinutes === 'number'
        ? remote.dailyGoalMinutes
        : localPython.dailyGoalMinutes,
      5,
      600,
    ),
    dailyStudyDates: sanitizeStringList(
      [
        ...localPython.dailyStudyDates,
        ...(Array.isArray(remote.dailyStudyDates) ? remote.dailyStudyDates.map(String) : []),
      ],
      730,
    ).sort(),
    currentStreak: Math.max(
      localPython.currentStreak,
      typeof remote.currentStreak === 'number' ? remote.currentStreak : 0,
    ),
    longestStreak: Math.max(
      localPython.longestStreak,
      typeof remote.longestStreak === 'number' ? remote.longestStreak : 0,
    ),
  };

  await writePythonProgressToCloud(user, merged, true);
  return merged;
}

export async function writePythonProgressToCloud(
  user: User,
  pythonProgress: PythonCourseProgress,
  existsKnown?: boolean,
): Promise<void> {
  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/progress/python`;
  const ref = doc(db, 'users', uid, 'progress', 'python');

  const quizTotalAnswered = clampInt(pythonProgress.quizTotalAnswered, 0, 1000000);
  const quizTotalCorrect = clampInt(pythonProgress.quizTotalCorrect, 0, quizTotalAnswered);

  const payload = {
    ownerId: uid,
    completedModuleIds: sanitizeStringList(pythonProgress.completedModuleIds, 30),
    bookmarkedModuleIds: sanitizeStringList(pythonProgress.bookmarkedModuleIds, 30),
    recentModuleIds: sanitizeStringList(pythonProgress.recentModuleIds, 30),
    solvedProblemIds: sanitizeStringList(pythonProgress.solvedProblemIds, 1500),
    mcqCompletedIds: sanitizeStringList(pythonProgress.mcqCompletedIds, 3200),
    mcqWrongIds: sanitizeStringList(pythonProgress.mcqWrongIds, 3200),
    mcqModuleStats: sanitizePythonModuleStats(pythonProgress.mcqModuleStats),
    quizTotalAnswered,
    quizTotalCorrect,
    dailyGoalMinutes: clampInt(pythonProgress.dailyGoalMinutes, 5, 600),
    dailyStudyDates: sanitizeStringList(pythonProgress.dailyStudyDates, 730),
    currentStreak: clampInt(pythonProgress.currentStreak, 0, 10000),
    longestStreak: clampInt(pythonProgress.longestStreak, 0, 10000),
    updatedAt: serverTimestamp(),
  };

  if (existsKnown === true) {
    try {
      await updateDoc(ref, payload);
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
