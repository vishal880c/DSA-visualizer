import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type SnippetLanguage = 'java' | 'cpp' | 'python' | 'js';

export interface SavedCodeSnippet {
  id: string;
  language: SnippetLanguage;
  title: string;
  code: string;
  stdin: string;
  updatedAtMs: number;
}

const VALID_LANGUAGES = new Set<SnippetLanguage>(['java', 'cpp', 'python', 'js']);

function sanitizeId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || `snip_${Date.now().toString(36)}`;
}

function storageKey(uid?: string | null): string {
  return `dsa_saved_snippets_v1_${uid ? sanitizeId(uid, 128) : 'guest'}`;
}

export function loadLocalSnippets(uid?: string | null): SavedCodeSnippet[] {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedCodeSnippet =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          VALID_LANGUAGES.has(item.language) &&
          typeof item.title === 'string' &&
          typeof item.code === 'string',
      )
      .map((item) => ({
        id: sanitizeId(item.id, 64),
        language: item.language,
        title: item.title.trim().slice(0, 80),
        code: item.code.slice(0, 12000),
        stdin: typeof item.stdin === 'string' ? item.stdin.slice(0, 2000) : '',
        updatedAtMs: typeof item.updatedAtMs === 'number' ? item.updatedAtMs : Date.now(),
      }))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
      .slice(0, 60);
  } catch {
    return [];
  }
}

function saveLocalSnippets(uid: string | null | undefined, items: SavedCodeSnippet[]): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage errors
  }
}

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function loadSavedSnippets(user: User | null): Promise<SavedCodeSnippet[]> {
  const local = loadLocalSnippets(user?.uid);
  if (!user) return local;

  const uid = sanitizeId(user.uid, 128);
  const path = `users/${uid}/snippets`;
  let snap;
  try {
    const q = query(
      collection(db, 'users', uid, 'snippets'),
      where('ownerId', '==', uid),
      limit(60),
    );
    snap = await getDocs(q);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }

  const remote: SavedCodeSnippet[] = snap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      const lang = String(data.language ?? 'java') as SnippetLanguage;
      return {
        id: sanitizeId(String(data.snippetId ?? d.id), 64),
        language: VALID_LANGUAGES.has(lang) ? lang : 'java',
        title: String(data.title ?? 'Untitled').trim().slice(0, 80) || 'Untitled',
        code: String(data.code ?? '').slice(0, 12000),
        stdin: typeof data.stdin === 'string' ? data.stdin.slice(0, 2000) : '',
        updatedAtMs: toMillis(data.updatedAt),
      };
    })
    .filter((s) => s.code.length > 0)
    .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
    .slice(0, 60);

  saveLocalSnippets(uid, remote);
  return remote;
}

export async function saveCodeSnippet(
  user: User | null,
  input: {
    snippetId?: string;
    language: SnippetLanguage;
    title: string;
    code: string;
    stdin: string;
  },
): Promise<SavedCodeSnippet> {
  const safeTitle = input.title.trim().slice(0, 80);
  if (!safeTitle) {
    throw new Error('Please enter a program name before saving.');
  }
  const safeCode = input.code.slice(0, 12000);
  if (!safeCode.trim()) {
    throw new Error('Write some code in the editor before saving.');
  }
  const safeStdin = input.stdin.slice(0, 2000);
  const safeLang: SnippetLanguage = VALID_LANGUAGES.has(input.language) ? input.language : 'java';

  const snippetId = input.snippetId
    ? sanitizeId(input.snippetId, 64)
    : `snip_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const savedItem: SavedCodeSnippet = {
    id: snippetId,
    language: safeLang,
    title: safeTitle,
    code: safeCode,
    stdin: safeStdin,
    updatedAtMs: Date.now(),
  };

  if (user) {
    const uid = sanitizeId(user.uid, 128);
    const path = `users/${uid}/snippets/${snippetId}`;
    const ref = doc(db, 'users', uid, 'snippets', snippetId);

    let exists = false;
    if (input.snippetId) {
      try {
        const snap = await getDoc(ref);
        exists = snap.exists();
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, path);
      }
    }

    if (exists) {
      try {
        await updateDoc(ref, {
          language: safeLang,
          title: safeTitle,
          code: safeCode,
          stdin: safeStdin,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      try {
        await setDoc(ref, {
          snippetId,
          ownerId: uid,
          language: safeLang,
          title: safeTitle,
          code: safeCode,
          stdin: safeStdin,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  }

  const currentLocal = loadLocalSnippets(user?.uid).filter((s) => s.id !== snippetId);
  saveLocalSnippets(user?.uid, [savedItem, ...currentLocal]);
  return savedItem;
}

export async function deleteCodeSnippet(user: User | null, snippetId: string): Promise<void> {
  const safeId = sanitizeId(snippetId, 64);
  if (user) {
    const uid = sanitizeId(user.uid, 128);
    const path = `users/${uid}/snippets/${safeId}`;
    const ref = doc(db, 'users', uid, 'snippets', safeId);
    try {
      await deleteDoc(ref);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
  const remaining = loadLocalSnippets(user?.uid).filter((s) => s.id !== safeId);
  saveLocalSnippets(user?.uid, remaining);
}
