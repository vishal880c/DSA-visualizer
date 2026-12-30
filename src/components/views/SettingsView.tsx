import React from 'react';
import { AlertTriangle, Check, Cloud, LogOut, RotateCcw, User } from 'lucide-react';
import type { AppSettings, AppTheme, CodeLanguage, LearningStats } from '../../types/dsa';
import { THEME_OPTIONS } from '../../lib/theme';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleSignInButton } from '../auth/GoogleSignInButton';
import { NOTE_TOPICS } from '../../data/notes';

interface SettingsViewProps {
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleTheme: () => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  stats: LearningStats;
  notesCompleted?: number;
  problemsSolved?: number;
  onResetStats: () => void;
  cloudSyncing?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onSelectTheme,
  onToggleTheme: _onToggleTheme,
  settings,
  onUpdateSettings,
  stats,
  notesCompleted = 0,
  problemsSolved = 0,
  onResetStats,
  cloudSyncing = false,
}) => {
  const { user, authReady, authLoading, authError, signInWithGoogle, signOutUser } = useAuth();

  return (
    <div className="h-full overflow-y-auto p-3.5 sm:p-5 lg:p-7 pb-20 sm:pb-7">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Workspace Settings
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Manage your Google account sync, color theme, and preferred code language.
          </p>
        </div>

        {/* Google Account & Cloud Sync */}
        <div className="rounded-xl border border-cyan-500/25 bg-white dark:bg-[#090f22] p-4 sm:p-5 space-y-4">
          {user ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'User avatar'}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover border border-cyan-500/35 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-cyan-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {user.displayName ?? 'Google Learner'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-cyan-600 dark:text-cyan-400">
                    <Cloud className="w-3.5 h-3.5 shrink-0" />
                    {cloudSyncing
                      ? 'Syncing progress & preferences to cloud...'
                      : 'Cloud sync active for Notes, Placement MCQs & Settings'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={authLoading}
                onClick={() => void signOutUser()}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-md">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Google Account Sign-In
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Currently saving progress in browser storage. Sign in with Google to back up and
                  sync your Notes, Placement MCQs, streaks, and workspace settings.
                </p>
              </div>
              <GoogleSignInButton
                onClick={() => void signInWithGoogle()}
                loading={authLoading}
                disabled={!authReady}
                label="Continue with Google"
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5"
              />
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-lg border border-rose-500/35 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}
        </div>

        {/* Appearance & Code */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] divide-y divide-slate-200 dark:divide-slate-800/80">
          <div className="p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Color Theme
              </h2>
              <p className="text-xs text-[#71717A] dark:text-slate-400">
                Choose between Pure Studio, Soft Aurora, and Pure Black workspace palettes
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_OPTIONS.map((option) => {
                const active = theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectTheme(option.id)}
                    className={`interactive-press rounded-xl p-3.5 text-left border transition-colors ${
                      active
                        ? 'border-[#090909] bg-[#F7F8FA] ring-1 ring-[#090909]/10 dark:border-cyan-500/70 dark:bg-cyan-500/10 dark:ring-cyan-500/30'
                        : 'border-[#E5E7EB] dark:border-slate-700/80 bg-white dark:bg-slate-900/70 hover:border-[#090909]/35 dark:hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#090909] dark:text-white">
                        {option.label}
                      </span>
                      {active ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] dark:text-cyan-300">
                          <Check className="w-3.5 h-3.5" />
                          Active
                        </span>
                      ) : null}
                    </div>
                    {option.id === 'aurora' ? (
                      <div className="mt-2.5 aurora-swatch-strip" aria-hidden="true">
                        {option.swatches.map((hex) => (
                          <span key={hex} style={{ backgroundColor: hex }} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2.5 grid grid-cols-6 gap-1" aria-hidden="true">
                        {option.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-7 rounded-[6px] border border-black/10 dark:border-white/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-[11px] text-[#71717A] dark:text-slate-400 leading-snug">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Default Code Language
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Preferred reference language across notes and examples
              </p>
            </div>
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
              {(['java', 'python'] as CodeLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultLanguage: lang })}
                  className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                    settings.defaultLanguage === lang
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Session Stats */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Learning Session Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {notesCompleted}/{NOTE_TOPICS.length} notes completed · {problemsSolved}/128 coding problems solved ·{' '}
              {stats.quizzesCorrect}/{stats.quizzesAnswered} quiz answers correct
            </p>
          </div>

          <button
            type="button"
            onClick={onResetStats}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        </div>
      </div>
    </div>
  );
};
