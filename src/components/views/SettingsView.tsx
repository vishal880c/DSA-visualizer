import React from 'react';
import { AlertTriangle, Cloud, LogOut, RotateCcw, User } from 'lucide-react';
import type { AppSettings, CodeLanguage, LearningStats } from '../../types/dsa';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleSignInButton } from '../auth/GoogleSignInButton';

interface SettingsViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  stats: LearningStats;
  onResetStats: () => void;
  cloudSyncing?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  isDark,
  onToggleTheme,
  settings,
  onUpdateSettings,
  stats,
  onResetStats,
  cloudSyncing = false,
}) => {
  const { user, authReady, authLoading, authError, signInWithGoogle, signOutUser } = useAuth();

  return (
    <div className="h-full overflow-y-auto p-3.5 sm:p-5 lg:p-7">
      <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Workspace Settings
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Manage your Google account sync, 3D rendering preferences, playback speed, and code language.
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
                    <Cloud className="w-3.5 h-3.5" />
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
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 transition-colors"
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
                className="px-4 py-2.5"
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
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Color Theme
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between futuristic dark navy and crisp light workspace
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="self-start sm:self-auto px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              {isDark ? 'Dark Mode Active' : 'Light Mode Active'}
            </button>
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Default Code Language
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Synchronized line-by-line code highlight language
              </p>
            </div>
            <div className="self-start sm:self-auto inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
              {(['java', 'python'] as CodeLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultLanguage: lang })}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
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

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Default Playback Speed
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Animation step pacing multiplier ({settings.defaultSpeed}x)
              </p>
            </div>
            <input
              type="range"
              min={0.25}
              max={3}
              step={0.25}
              value={settings.defaultSpeed}
              onChange={(e) => onUpdateSettings({ defaultSpeed: Number(e.target.value) })}
              aria-label="Default playback speed"
              className="w-full sm:w-36 accent-cyan-500 cursor-pointer"
            />
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Auto-Play on Operation Run
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatically begin stepping through animation when executing an operation
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ autoPlayOnRun: !settings.autoPlayOnRun })}
              className={`self-start sm:self-auto px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                settings.autoPlayOnRun
                  ? 'bg-cyan-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.autoPlayOnRun ? 'Enabled' : 'Manual Step'}
            </button>
          </div>
        </div>

        {/* 3D Engine Settings */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] divide-y divide-slate-200 dark:divide-slate-800/80">
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                3D Spatial Reference Grid
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Display coordinate floor grid beneath 3D structures
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ showGrid: !settings.showGrid })}
              className={`self-start sm:self-auto px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                settings.showGrid
                  ? 'bg-cyan-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.showGrid ? 'Visible' : 'Hidden'}
            </button>
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Studio PBR Reflections
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Procedural RoomEnvironment reflections on metallic &amp; clearcoat surfaces
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ showReflections: !settings.showReflections })}
              className={`self-start sm:self-auto px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                settings.showReflections
                  ? 'bg-cyan-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.showReflections ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        {/* Session Stats */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Learning Session Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {stats.operationsRun} operations run · {stats.modulesExplored.length}/7 modules explored ·{' '}
              {stats.quizzesCorrect}/{stats.quizzesAnswered} quiz answers correct
            </p>
          </div>

          <button
            type="button"
            onClick={onResetStats}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        </div>
      </div>
    </div>
  );
};
