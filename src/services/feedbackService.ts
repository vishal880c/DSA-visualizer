import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type FeedbackCategory = 'feedback' | 'bug' | 'feature' | 'question';
export type FeedbackStatus = 'open' | 'reviewed' | 'resolved';

export const FEEDBACK_MAX_SUBJECT = 140;
export const FEEDBACK_MAX_MESSAGE = 2000;
export const FEEDBACK_MAX_REPLY = 1000;

export interface FeedbackRecord {
  feedbackId: string;
  ownerId: string;
  userName: string;
  userEmail: string;
  category: FeedbackCategory;
  rating: number;
  subject: string;
  message: string;
  status: FeedbackStatus;
  adminReply: string;
  createdAtMs: number;
  updatedAtMs: number;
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

function sanitizeId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || 'unknown';
}

function normalizeCategory(raw: unknown): FeedbackCategory {
  if (raw === 'bug' || raw === 'feature' || raw === 'question') return raw;
  return 'feedback';
}

function normalizeStatus(raw: unknown): FeedbackStatus {
  if (raw === 'reviewed' || raw === 'resolved') return raw;
  return 'open';
}

function mapDocToFeedback(id: string, raw: Record<string, unknown>): FeedbackRecord {
  const created = toMillis(raw.createdAt) ?? Date.now();
  const updated = toMillis(raw.updatedAt) ?? created;
  const ratingNum = typeof raw.rating === 'number' ? Math.round(raw.rating) : 5;
  return {
    feedbackId: String(raw.feedbackId ?? id),
    ownerId: String(raw.ownerId ?? ''),
    userName: String(raw.userName ?? 'Learner'),
    userEmail: String(raw.userEmail ?? ''),
    category: normalizeCategory(raw.category),
    rating: Math.max(1, Math.min(5, ratingNum)),
    subject: String(raw.subject ?? ''),
    message: String(raw.message ?? ''),
    status: normalizeStatus(raw.status),
    adminReply: String(raw.adminReply ?? ''),
    createdAtMs: created,
    updatedAtMs: updated,
  };
}

export async function submitFeedback(
  user: User,
  input: {
    category: FeedbackCategory;
    rating: number;
    subject: string;
    message: string;
  },
): Promise<FeedbackRecord> {
  if (!user.emailVerified) {
    throw new Error('Please verify your Google account email before submitting feedback.');
  }

  const uid = sanitizeId(user.uid, 128);
  const feedbackId = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`.slice(0, 64);
  const path = `feedback/${feedbackId}`;

  const safeEmail = (user.email ?? 'learner@example.com').trim().slice(0, 254);
  if (safeEmail.length < 3) {
    throw new Error('A valid account email is required to submit feedback.');
  }

  const safeName =
    (user.displayName ?? safeEmail.split('@')[0] ?? 'Learner').trim().slice(0, 100) || 'Learner';
  const safeSubject = input.subject.trim().slice(0, FEEDBACK_MAX_SUBJECT);
  const safeMessage = input.message.trim().slice(0, FEEDBACK_MAX_MESSAGE);
  const safeRating = Math.max(1, Math.min(5, Math.round(input.rating)));

  if (!safeSubject) {
    throw new Error('Please enter a subject.');
  }
  if (!safeMessage) {
    throw new Error('Please enter your feedback message.');
  }

  const payload = {
    feedbackId,
    ownerId: uid,
    userName: safeName,
    userEmail: safeEmail,
    category: normalizeCategory(input.category),
    rating: safeRating,
    subject: safeSubject,
    message: safeMessage,
    status: 'open' as const,
    adminReply: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'feedback', feedbackId), payload);
    const now = Date.now();
    return {
      feedbackId,
      ownerId: uid,
      userName: safeName,
      userEmail: safeEmail,
      category: payload.category,
      rating: safeRating,
      subject: safeSubject,
      message: safeMessage,
      status: 'open',
      adminReply: '',
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchAllFeedbackForAdmin(): Promise<FeedbackRecord[]> {
  try {
    const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapDocToFeedback(d.id, d.data() as Record<string, unknown>));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'feedback');
  }
}

export async function updateFeedbackAsAdmin(
  rawFeedbackId: string,
  input: {
    status: FeedbackStatus;
    adminReply: string;
  },
): Promise<void> {
  const feedbackId = sanitizeId(rawFeedbackId, 64);
  const path = `feedback/${feedbackId}`;
  const safeReply = input.adminReply.trim().slice(0, FEEDBACK_MAX_REPLY);
  const safeStatus = normalizeStatus(input.status);

  try {
    await updateDoc(doc(db, 'feedback', feedbackId), {
      status: safeStatus,
      adminReply: safeReply,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFeedbackEntry(rawFeedbackId: string): Promise<void> {
  const feedbackId = sanitizeId(rawFeedbackId, 64);
  const path = `feedback/${feedbackId}`;
  try {
    await deleteDoc(doc(db, 'feedback', feedbackId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
