import React from 'react';
import { AlertTriangle, Check, Cloud, LogOut, Moon, RotateCcw, Sun, User } from 'lucide-react';
import type { AppSettings, AppTheme, CodeLanguage, LearningStats } from '../../types/dsa';
import { getThemeOption, THEME_OPTIONS } from '../../lib/theme';
import { ThemePreviewIcon } from '../layout/ThemePreviewIcon';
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
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Choose Theme
                </h2>
                <p className="text-xs text-[#71717A] dark:text-slate-400">
                  {THEME_OPTIONS.length} curated light &amp; dark palettes
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 dark:bg-cyan-500/15 dark:text-cyan-300 border border-slate-200 dark:border-cyan-400/25 shrink-0">
                {getThemeOption(theme).mode}
              </span>
            </div>

            {(['light', 'dark'] as const).map((groupMode) => {
              const items = THEME_OPTIONS.filter((t) => t.mode === groupMode);
              return (
                <div key={groupMode} className="space-y-2.5">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A] dark:text-slate-400">
                    {groupMode === 'light' ? (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Moon className="w-3.5 h-3.5 text-indigo-400" />
                    )}
                    {groupMode === 'light' ? 'Light Themes' : 'Dark Themes'} ({items.length})
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {items.map((option) => {
                      const active = theme === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectTheme(option.id)}
                          className={`interactive-press rounded-xl p-2.5 text-left border transition-all flex items-center gap-3 ${
                            active
                              ? 'border-[#2563EB]/60 bg-blue-50/60 dark:border-cyan-500/65 dark:bg-cyan-500/12 text-[#090909] dark:text-white shadow-sm'
                              : 'border-[#E5E7EB] dark:border-slate-700/80 bg-white dark:bg-slate-900/60 hover:border-[#090909]/30 dark:hover:border-cyan-500/40 text-[#18181B] dark:text-slate-200'
                          }`}
                        >
                          <ThemePreviewIcon preview={option.preview} />
                          <span className="flex-1 min-w-0">
                            <span className="block text-[13px] font-semibold leading-tight truncate">
                              {option.label}
                            </span>
                            <span className="block mt-0.5 text-[11px] text-[#71717A] dark:text-slate-400 truncate">
                              {option.description}
                            </span>
                          </span>
                          {active && (
                            <span className="w-5 h-5 rounded-full bg-[#2563EB] dark:bg-cyan-500 text-white flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[2.8]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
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
