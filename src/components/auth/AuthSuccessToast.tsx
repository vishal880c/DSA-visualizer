import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, User, X } from 'lucide-react';
import type { LoginSuccessNotice } from '../../contexts/AuthContext';

interface AuthSuccessToastProps {
  notice: LoginSuccessNotice | null;
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 8000;

export const AuthSuccessToast: React.FC<AuthSuccessToastProps> = ({ notice, onDismiss }) => {
  const [paused, setPaused] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [notice?.at, notice?.photoURL]);

  useEffect(() => {
    if (!notice || paused) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [notice, paused, onDismiss]);

  if (!notice) return null;

  const initial = notice.displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="fixed top-16 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-emerald-500/35 bg-white dark:bg-[#091226] shadow-2xl overflow-hidden"
    >
      <div className="p-4 space-y-3">
        {/* Top Row: Green Success Icon, Messages, Close Button */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
              You&apos;re successfully logged in!
            </p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 truncate">
              Welcome back, {notice.displayName}!
            </p>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close login notification"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Google Profile Details Card */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70">
          {notice.photoURL && !imgError ? (
            <img
              src={notice.photoURL}
              alt={notice.displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500/45 shrink-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center font-display font-bold text-sm text-emerald-700 dark:text-emerald-300 shrink-0"
            >
              {initial || <User className="w-5 h-5" />}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {notice.displayName}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 truncate">
              <Mail className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{notice.email}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Subtle emerald bottom accent strip */}
      <div className="h-1 w-full bg-emerald-500/80" />
    </div>
  );
};
