import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  checkUserAdminAccess,
  logUserActivity,
  PRIMARY_ADMIN_EMAIL,
} from '../services/adminService';

export interface LoginSuccessNotice {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  at: number;
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  authError: string | null;
  loginNotice: LoginSuccessNotice | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
  dismissLoginNotice: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeId(raw: string, maxLen = 128): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || 'unknown';
}

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in popup was closed before completing login. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
    case 'auth/network-request-failed':
      return 'Network error during Google sign-in. Check your connection and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication settings.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in the Firebase project.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled in Firebase Authentication.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a moment and try again.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in with Google right now. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginNotice, setLoginNotice] = useState<LoginSuccessNotice | null>(null);

  const explicitSignInPendingRef = useRef(false);
  const lastExplicitSignInRef = useRef<{ uid: string; at: number } | null>(null);
  const profileSeenOnLoadRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        profileSeenOnLoadRef.current = null;
        if (active) {
          setUser(null);
          setIsAdmin(false);
          setAdminChecking(false);
          setAuthReady(true);
        }
        return;
      }

      const uid = sanitizeId(firebaseUser.uid, 128);
      const isPrimaryOwner = firebaseUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL;
      const lastExplicit = lastExplicitSignInRef.current;
      const isFreshExplicitSignIn =
        explicitSignInPendingRef.current ||
        (lastExplicit !== null &&
          lastExplicit.uid === firebaseUser.uid &&
          Date.now() - lastExplicit.at < 30000);

      const finalizeAuthorizedSession = (seenExistingDoc: boolean) => {
        if (!active) return;
        profileSeenOnLoadRef.current = seenExistingDoc ? uid : null;
        setUser(firebaseUser);
        setAuthReady(true);
        setAdminChecking(true);
        void checkUserAdminAccess(firebaseUser)
          .then((allowed) => {
            if (active) setIsAdmin(allowed);
          })
          .catch(() => {
            if (active) setIsAdmin(false);
          })
          .finally(() => {
            if (active) setAdminChecking(false);
          });
      };

      if (isFreshExplicitSignIn || isPrimaryOwner) {
        finalizeAuthorizedSession(false);
        return;
      }

      // Cached browser session on reload/reopen: verify the user wasn't removed from the directory
      void (async () => {
        try {
          const snap = await getDoc(doc(db, 'users', uid));
          if (!active) return;
          if (!snap.exists()) {
            profileSeenOnLoadRef.current = null;
            setAuthError(
              'Your account was removed from the directory by an administrator. Please sign in again.',
            );
            setUser(null);
            setIsAdmin(false);
            setAdminChecking(false);
            setAuthReady(true);
            await signOut(auth).catch(() => {});
            return;
          }
          finalizeAuthorizedSession(true);
        } catch {
          // If Firestore is temporarily unreachable on startup, allow session check to continue cleanly
          finalizeAuthorizedSession(false);
        }
      })();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Real-time session enforcement: if an admin removes this user while logged in, sign them out immediately
  useEffect(() => {
    if (!user) return;
    const isPrimaryOwner = user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL;
    if (isPrimaryOwner) return;

    const uid = sanitizeId(user.uid, 128);
    const path = `users/${uid}`;
    let active = true;
    let seenExistingDoc = profileSeenOnLoadRef.current === uid;

    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      (snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          seenExistingDoc = true;
          profileSeenOnLoadRef.current = uid;
          return;
        }
        if (seenExistingDoc && !snapshot.metadata.fromCache) {
          profileSeenOnLoadRef.current = null;
          setAuthError(
            'You were signed out because an administrator removed your account. Please sign in again.',
          );
          void signOut(auth).catch(() => {});
        }
      },
      (err) => {
        if (!active || !auth.currentUser) return;
        try {
          handleFirestoreError(err, OperationType.GET, path);
        } catch {
          // Error already logged with full Firestore context
        }
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    explicitSignInPendingRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      lastExplicitSignInRef.current = { uid: cred.user.uid, at: Date.now() };
      const displayName =
        cred.user.displayName?.trim() ||
        cred.user.email?.split('@')[0] ||
        'Developer';
      setLoginNotice({
        uid: cred.user.uid,
        displayName,
        email: cred.user.email || 'Google Account',
        photoURL: cred.user.photoURL || null,
        at: Date.now(),
      });
      return cred.user;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return null;
    } finally {
      explicitSignInPendingRef.current = false;
      setAuthLoading(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    setLoginNotice(null);
    profileSeenOnLoadRef.current = null;
    lastExplicitSignInRef.current = null;
    try {
      if (auth.currentUser) {
        try {
          await logUserActivity(auth.currentUser, {
            eventType: 'logout',
            module: 'auth',
            summary: 'Signed out of workspace session',
          });
        } catch {
          // Do not block sign-out if telemetry write fails
        }
      }
      await signOut(auth);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const dismissLoginNotice = useCallback(() => setLoginNotice(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authLoading,
        isAdmin,
        adminChecking,
        authError,
        loginNotice,
        signInWithGoogle,
        signOutUser,
        clearAuthError,
        dismissLoginNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
