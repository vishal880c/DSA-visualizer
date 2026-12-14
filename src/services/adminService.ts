import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { McqMockResult } from '../types/mcq';

export const PRIMARY_ADMIN_EMAIL = 'sah474142@gmail.com';

export type ActivityEventType =
  | 'login'
  | 'logout'
  | 'module_visit'
  | 'visualizer_op'
  | 'note_completed'
  | 'dsa_mcq_mock'
  | 'problem_solved'
  | 'java_module_completed'
  | 'java_problem_solved'
  | 'java_mcq_quiz'
  | 'python_module_completed'
  | 'python_problem_solved'
  | 'python_mcq_quiz'
  | 'settings_updated';

export interface ActivityLogRecord {
  id: string;
  ownerId: string;
  userEmail: string;
  userName: string;
  eventType: ActivityEventType;
  module: string;
  summary: string;
  metadata: string;
  createdAtMs: number;
}

export interface AdminGrantRecord {
  uid: string;
  email: string;
  displayName: string;
  grantedBy: string;
  grantedAtMs: number;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  defaultLanguage: 'java' | 'python';
  loginCount: number;
  lastActiveModule: string;
  lastLoginAtMs: number | null;
  createdAtMs: number | null;
  updatedAtMs: number | null;
}

export interface AdminUserMainProgressSummary {
  operationsRun: number;
  modulesExplored: string[];
  quizzesAnswered: number;
  quizzesCorrect: number;
  completedNoteIds: string[];
  bookmarkedNoteIds: string[];
  mcqCompletedCount: number;
  mcqWrongCount: number;
  currentStreak: number;
  longestStreak: number;
  solvedProblemIds: string[];
}

export interface AdminUserJavaProgressSummary {
  completedModuleIds: string[];
  bookmarkedModuleIds: string[];
  solvedProblemIds: string[];
  mcqCompletedCount: number;
  quizTotalAnswered: number;
  quizTotalCorrect: number;
  dailyGoalMinutes: number;
  currentStreak: number;
  longestStreak: number;
}

export interface AdminUserDetail {
  mainProgress: AdminUserMainProgressSummary | null;
  javaProgress: AdminUserJavaProgressSummary | null;
  pythonProgress: AdminUserJavaProgressSummary | null;
  mockResults: McqMockResult[];
  recentActivity: ActivityLogRecord[];
}

function toMillis(value: unknown): number | null {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (
    value &&
    typeof value === 'object' &&
    'seconds' in value &&
    typeof (value as { seconds: unknown }).seconds === 'number'
  ) {
    return (value as { seconds: number }).seconds * 1000;
  }
  return null;
}

function sanitizeId(raw: string, maxLen = 128): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || 'unknown';
}

export async function checkUserAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL) return true;

  const uid = sanitizeId(user.uid, 128);
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (err) {
    console.warn(`Admin status check warning for ${path}:`, err);
    return false;
  }
}

export async function logUserActivity(
  user: User,
  input: {
    eventType: ActivityEventType;
    module: string;
    summary: string;
    metadata?: string;
  },
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeId(user.uid, 128);
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  const path = `activityLogs/${logId}`;

  const safeEmail = (user.email ?? 'learner@example.com').trim().slice(0, 254);
  const safeName =
    (user.displayName ?? user.email?.split('@')[0] ?? 'DSA Learner').trim().slice(0, 100) ||
    'DSA Learner';
  const safeModule = input.module.trim().slice(0, 64) || 'dashboard';
  const safeSummary = input.summary.trim().slice(0, 240) || 'Platform interaction';
  const safeMeta = (input.metadata ?? '').trim().slice(0, 240);

  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      ownerId: uid,
      userEmail: safeEmail,
      userName: safeName,
      eventType: input.eventType,
      module: safeModule,
      summary: safeSummary,
      metadata: safeMeta,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchAdminDashboardData(): Promise<{
  users: AdminUserRecord[];
  activityLogs: ActivityLogRecord[];
  adminGrants: AdminGrantRecord[];
}> {
  let users: AdminUserRecord[] = [];
  let activityLogs: ActivityLogRecord[] = [];
  let adminGrants: AdminGrantRecord[] = [];

  try {
    const usersQ = query(collection(db, 'users'), orderBy('updatedAt', 'desc'), limit(100));
    const usersSnap = await getDocs(usersQ);
    users = usersSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        uid: String(raw.uid ?? d.id),
        email: String(raw.email ?? ''),
        displayName: String(raw.displayName ?? 'DSA Learner'),
        photoURL: String(raw.photoURL ?? ''),
        defaultLanguage: raw.defaultLanguage === 'python' ? 'python' : 'java',
        loginCount: typeof raw.loginCount === 'number' ? raw.loginCount : 1,
        lastActiveModule: String(raw.lastActiveModule ?? 'dashboard'),
        lastLoginAtMs: toMillis(raw.lastLoginAt) ?? toMillis(raw.updatedAt),
        createdAtMs: toMillis(raw.createdAt),
        updatedAtMs: toMillis(raw.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }

  try {
    const logsQ = query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(120));
    const logsSnap = await getDocs(logsQ);
    activityLogs = logsSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        ownerId: String(raw.ownerId ?? ''),
        userEmail: String(raw.userEmail ?? ''),
        userName: String(raw.userName ?? 'DSA Learner'),
        eventType: (raw.eventType as ActivityEventType) ?? 'module_visit',
        module: String(raw.module ?? 'dashboard'),
        summary: String(raw.summary ?? ''),
        metadata: String(raw.metadata ?? ''),
        createdAtMs: toMillis(raw.createdAt) ?? Date.now(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activityLogs');
  }

  try {
    const adminsQ = query(collection(db, 'admins'), limit(50));
    const adminsSnap = await getDocs(adminsQ);
    adminGrants = adminsSnap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        uid: String(raw.uid ?? d.id),
        email: String(raw.email ?? ''),
        displayName: String(raw.displayName ?? 'Admin'),
        grantedBy: String(raw.grantedBy ?? ''),
        grantedAtMs: toMillis(raw.grantedAt) ?? Date.now(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admins');
  }

  return { users, activityLogs, adminGrants };
}

export async function fetchUserDetailForAdmin(rawUid: string): Promise<AdminUserDetail> {
  const uid = sanitizeId(rawUid, 128);

  let mainProgress: AdminUserMainProgressSummary | null = null;
  try {
    const mainSnap = await getDoc(doc(db, 'users', uid, 'progress', 'main'));
    if (mainSnap.exists()) {
      const raw = mainSnap.data() as Record<string, unknown>;
      mainProgress = {
        operationsRun: typeof raw.operationsRun === 'number' ? raw.operationsRun : 0,
        modulesExplored: Array.isArray(raw.modulesExplored) ? raw.modulesExplored.map(String) : [],
        quizzesAnswered: typeof raw.quizzesAnswered === 'number' ? raw.quizzesAnswered : 0,
        quizzesCorrect: typeof raw.quizzesCorrect === 'number' ? raw.quizzesCorrect : 0,
        completedNoteIds: Array.isArray(raw.completedNoteIds) ? raw.completedNoteIds.map(String) : [],
        bookmarkedNoteIds: Array.isArray(raw.bookmarkedNoteIds) ? raw.bookmarkedNoteIds.map(String) : [],
        mcqCompletedCount: Array.isArray(raw.mcqCompletedIds) ? raw.mcqCompletedIds.length : 0,
        mcqWrongCount: Array.isArray(raw.mcqWrongIds) ? raw.mcqWrongIds.length : 0,
        currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
        longestStreak: typeof raw.longestStreak === 'number' ? raw.longestStreak : 0,
        solvedProblemIds: Array.isArray(raw.solvedProblemIds) ? raw.solvedProblemIds.map(String) : [],
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/progress/main`);
  }

  let javaProgress: AdminUserJavaProgressSummary | null = null;
  try {
    const javaSnap = await getDoc(doc(db, 'users', uid, 'progress', 'java'));
    if (javaSnap.exists()) {
      const raw = javaSnap.data() as Record<string, unknown>;
      javaProgress = {
        completedModuleIds: Array.isArray(raw.completedModuleIds)
          ? raw.completedModuleIds.map(String)
          : [],
        bookmarkedModuleIds: Array.isArray(raw.bookmarkedModuleIds)
          ? raw.bookmarkedModuleIds.map(String)
          : [],
        solvedProblemIds: Array.isArray(raw.solvedProblemIds) ? raw.solvedProblemIds.map(String) : [],
        mcqCompletedCount: Array.isArray(raw.mcqCompletedIds) ? raw.mcqCompletedIds.length : 0,
        quizTotalAnswered: typeof raw.quizTotalAnswered === 'number' ? raw.quizTotalAnswered : 0,
        quizTotalCorrect: typeof raw.quizTotalCorrect === 'number' ? raw.quizTotalCorrect : 0,
        dailyGoalMinutes: typeof raw.dailyGoalMinutes === 'number' ? raw.dailyGoalMinutes : 30,
        currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
        longestStreak: typeof raw.longestStreak === 'number' ? raw.longestStreak : 0,
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/progress/java`);
  }

  let pythonProgress: AdminUserJavaProgressSummary | null = null;
  try {
    const pySnap = await getDoc(doc(db, 'users', uid, 'progress', 'python'));
    if (pySnap.exists()) {
      const raw = pySnap.data() as Record<string, unknown>;
      pythonProgress = {
        completedModuleIds: Array.isArray(raw.completedModuleIds)
          ? raw.completedModuleIds.map(String)
          : [],
        bookmarkedModuleIds: Array.isArray(raw.bookmarkedModuleIds)
          ? raw.bookmarkedModuleIds.map(String)
          : [],
        solvedProblemIds: Array.isArray(raw.solvedProblemIds) ? raw.solvedProblemIds.map(String) : [],
        mcqCompletedCount: Array.isArray(raw.mcqCompletedIds) ? raw.mcqCompletedIds.length : 0,
        quizTotalAnswered: typeof raw.quizTotalAnswered === 'number' ? raw.quizTotalAnswered : 0,
        quizTotalCorrect: typeof raw.quizTotalCorrect === 'number' ? raw.quizTotalCorrect : 0,
        dailyGoalMinutes: typeof raw.dailyGoalMinutes === 'number' ? raw.dailyGoalMinutes : 30,
        currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
        longestStreak: typeof raw.longestStreak === 'number' ? raw.longestStreak : 0,
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/progress/python`);
  }

  let mockResults: McqMockResult[] = [];
  try {
    const mocksQ = query(
      collection(db, 'users', uid, 'mockResults'),
      orderBy('timestamp', 'desc'),
      limit(20),
    );
    const mocksSnap = await getDocs(mocksQ);
    mockResults = mocksSnap.docs.map((d) => {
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
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/mockResults`);
  }

  let recentActivity: ActivityLogRecord[] = [];
  try {
    // Filter strictly by ownerId without needing composite index; sort in memory cleanly
    const userLogsQ = query(
      collection(db, 'activityLogs'),
      where('ownerId', '==', uid),
      limit(60),
    );
    const logsSnap = await getDocs(userLogsQ);
    recentActivity = logsSnap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          ownerId: String(raw.ownerId ?? uid),
          userEmail: String(raw.userEmail ?? ''),
          userName: String(raw.userName ?? 'DSA Learner'),
          eventType: (raw.eventType as ActivityEventType) ?? 'module_visit',
          module: String(raw.module ?? 'dashboard'),
          summary: String(raw.summary ?? ''),
          metadata: String(raw.metadata ?? ''),
          createdAtMs: toMillis(raw.createdAt) ?? Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activityLogs');
  }

  return {
    mainProgress,
    javaProgress,
    pythonProgress,
    mockResults,
    recentActivity,
  };
}

export async function grantAdminAccess(
  actor: User,
  target: { uid: string; email: string; displayName: string },
): Promise<void> {
  const actorUid = sanitizeId(actor.uid, 128);
  const targetUid = sanitizeId(target.uid, 128);
  const path = `admins/${targetUid}`;
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      uid: targetUid,
      email: target.email.trim().slice(0, 254),
      displayName: target.displayName.trim().slice(0, 100) || 'Admin',
      grantedBy: actorUid,
      grantedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function revokeAdminAccess(rawTargetUid: string): Promise<void> {
  const targetUid = sanitizeId(rawTargetUid, 128);
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteActivityLogEntry(rawLogId: string): Promise<void> {
  const logId = sanitizeId(rawLogId, 128);
  const path = `activityLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'activityLogs', logId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteUserByAdmin(actor: User, rawTargetUid: string): Promise<void> {
  const actorUid = sanitizeId(actor.uid, 128);
  const targetUid = sanitizeId(rawTargetUid, 128);
  if (actorUid === targetUid) {
    throw new Error('You cannot remove your own active administrator account.');
  }

  for (const progressId of ['main', 'java', 'python'] as const) {
    const progressPath = `users/${targetUid}/progress/${progressId}`;
    try {
      await deleteDoc(doc(db, 'users', targetUid, 'progress', progressId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, progressPath);
    }
  }

  const mocksCollectionPath = `users/${targetUid}/mockResults`;
  try {
    const mocksSnap = await getDocs(query(collection(db, 'users', targetUid, 'mockResults'), limit(200)));
    for (const mockDoc of mocksSnap.docs) {
      try {
        await deleteDoc(mockDoc.ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `${mocksCollectionPath}/${mockDoc.id}`);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, mocksCollectionPath);
  }

  const adminGrantPath = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, adminGrantPath);
  }

  const userPath = `users/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'users', targetUid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, userPath);
  }
}
