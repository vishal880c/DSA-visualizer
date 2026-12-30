import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  ClipboardCheck,
  GraduationCap,
  Loader2,
  Lock,
  Moon,
  Palette,
  Sun,
  TerminalSquare,
  X,
} from 'lucide-react';
import loginLatticeImg from '../../assets/images/login_glass_lattice_1798634864444.jpg';
import type { AppTheme } from '../../types/dsa';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import { getThemeOption } from '../../lib/theme';
import { ThemeBackdrop } from '../layout/ThemeBackdrop';
import { NOTE_TOPICS } from '../../data/notes';

interface LoginGateProps {
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleTheme: () => void;
}

const LEARNING_TRACKS = [
  {
    title: 'DSA Notes & Logic Bank',
    detail: `${NOTE_TOPICS.length} structured guides, Big-O tables & 280 phased logic questions.`,
    icon: BookOpen,
  },
  {
    title: 'Java, C++, Python & JS Courses',
    detail: 'Beginner-to-advanced chapters, OOPs deep dives, live sandboxes & MCQs.',
    icon: GraduationCap,
  },
  {
    title: '5,000 DSA Question Bank',
    detail: 'Easy to Advanced problems with multi-language answers & discussions.',
    icon: TerminalSquare,
  },
  {
    title: 'Placement Prep & Coding Bank',
    detail: '1,600 topic-wise MCQs, 128 interview problems & multi-language compiler.',
    icon: ClipboardCheck,
  },
  {
    title: 'AI Study Assistant',
    detail: 'Code explanations, debugging support & interview preparation help.',
    icon: Bot,
  },
];

export const LoginGate: React.FC<LoginGateProps> = ({
  theme,
  onSelectTheme: _onSelectTheme,
  onToggleTheme,
}) => {
  const { authReady, authLoading, authError, signInWithGoogle, clearAuthError } = useAuth();

  if (!authReady) {
    return (
      <div className="min-h-dvh w-full flex flex-col items-center justify-center p-6 bg-[#F7F8FA] dark:bg-[#050816] text-[#090909] dark:text-slate-100">
        <div className="flex flex-col items-center gap-4 text-center max-w-xs">
          <div className="w-12 h-12 rounded-2xl border border-[#E5E7EB] dark:border-cyan-500/30 bg-white dark:bg-cyan-500/10 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-[#2563EB] dark:text-cyan-400" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-semibold text-[#090909] dark:text-white">
              DSA Learning Hub
            </h1>
            <p className="text-xs text-[#71717A] dark:text-slate-400">
              Checking your sign-in session...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const themeMeta = getThemeOption(theme);
  const themeLabel = themeMeta.label;

  return (
    <div className="relative min-h-dvh w-full flex flex-col bg-[#F7F8FA] dark:bg-[#050816] text-[#090909] dark:text-slate-100 overflow-x-hidden">
      <ThemeBackdrop theme={theme} />
      {/* Minimal Header */}
      <header className="relative z-10 w-full border-b border-[#E5E7EB] dark:border-slate-800/80 bg-white dark:bg-[#070b1a]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="2"
                y="2"
                width="24"
                height="24"
                rx="7"
                className="fill-[#090909] dark:fill-cyan-500/15 dark:stroke-cyan-400"
                strokeWidth="1.5"
              />
              <path
                d="M14 7.5L19.5 10.75V17.25L14 20.5L8.5 17.25V10.75L14 7.5Z"
                className="stroke-white dark:stroke-blue-400"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M14 14L19.5 10.75M14 14V20.5M14 14L8.5 10.75"
                className="stroke-[#60A5FA] dark:stroke-cyan-300"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display font-semibold text-base tracking-[-0.02em] text-[#090909] dark:text-white">
              DSA Learning Hub
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Current theme: ${themeLabel}. Click to switch theme`}
            title="Switch color theme"
            className="interactive-press inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900/80 text-xs font-medium text-[#18181B] dark:text-slate-300 hover:border-[#090909]/40 dark:hover:border-cyan-500/50 transition-colors"
          >
            {themeMeta.mode === 'light' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Palette className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{themeLabel}</span>
          </button>
        </div>
      </header>

      {/* Main Studio Auth Gate */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="w-full max-w-6xl rounded-3xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#090f24] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Primary Sign-In */}
          <section className="anim-fade-up lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] dark:text-cyan-400">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Sign in · Cloud Sync</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.04em] text-[#090909] dark:text-white leading-[1.06] text-balance">
                Turn practice into interview mastery.
              </h1>

              <p className="text-sm sm:text-[15px] text-[#52525B] dark:text-slate-300 leading-relaxed max-w-md">
                Access structured DSA notes, 5 full programming courses, 5,000 practice questions,
                placement MCQs, and your multi-language compiler in one calm workspace.
              </p>
            </div>

            <div className="space-y-4">
              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-rose-500/35 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300 flex items-start justify-between gap-2.5"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    aria-label="Dismiss sign-in error"
                    className="p-0.5 shrink-0 hover:opacity-75"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <GoogleSignInButton
                onClick={() => void signInWithGoogle()}
                loading={authLoading}
                size="md"
                label="Sign in with Google"
                className="w-full"
              />

              <p className="text-xs text-[#71717A] dark:text-slate-400 leading-relaxed">
                Your progress, quiz scores, bookmarks, and study streaks sync automatically across
                devices.
              </p>
            </div>
          </section>

          {/* Right Column: Minimalist Glass Binary Tree + Track List */}
          <section
            style={{ animationDelay: '70ms' }}
            className="anim-fade-up lg:col-span-6 border-t lg:border-t-0 lg:border-l border-[#E5E7EB] dark:border-slate-800/90 bg-[#FAFAFC] dark:bg-[#070d1f]/90 p-6 sm:p-10 flex flex-col justify-between gap-6"
          >
            <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 aspect-[16/10] studio-hero-image-frame">
              <img
                src={loginLatticeImg}
                alt="Frosted glass binary tree lattice representing data structures and algorithms"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <ul className="divide-y divide-[#E5E7EB] dark:divide-slate-800/80">
              {LEARNING_TRACKS.map((track, idx) => {
                const Icon = track.icon;
                return (
                  <li
                    key={track.title}
                    style={{ '--stagger': idx + 2 } as React.CSSProperties}
                    className="anim-stagger py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-cyan-500/10 border border-[#E5E7EB] dark:border-cyan-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-[#2563EB] dark:text-cyan-400" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[#090909] dark:text-slate-100 leading-snug">
                        {track.title}
                      </h2>
                      <p className="text-xs text-[#52525B] dark:text-slate-400 leading-relaxed">
                        {track.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="py-4 px-4 text-center text-xs font-medium text-[#71717A] dark:text-slate-400 border-t border-[#E5E7EB] dark:border-slate-800/60">
        made by <span className="text-[#090909] dark:text-cyan-400 font-semibold">@vishal</span>
      </footer>
    </div>
  );
};
