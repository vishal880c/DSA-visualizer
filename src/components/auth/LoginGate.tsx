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
  Sun,
  TerminalSquare,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleSignInButton } from './GoogleSignInButton';
import { NOTE_TOPICS } from '../../data/notes';

interface LoginGateProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const LEARNING_TRACKS = [
  {
    title: 'DSA Learning Notes & Logic Bank',
    detail: `${NOTE_TOPICS.length} comprehensive theory guides, Big-O tables & 280 phased logic-building questions.`,
    icon: BookOpen,
  },
  {
    title: 'Java, C++, Python & JS Full Courses',
    detail: 'Structured beginner-to-advanced chapters, deep OOPs, live compiler sandboxes & MCQs.',
    icon: GraduationCap,
  },
  {
    title: 'DSA, Systems & Backend Mastery',
    detail: '24 C++ OOPs/DSA chapters, Spring Boot 4.2 & 30 Python modules with real project workflows.',
    icon: TerminalSquare,
  },
  {
    title: 'Placement Prep & Coding Bank',
    detail: '1,600 topic-wise MCQs, 128 curated coding problems, multi-language terminal & streaks.',
    icon: ClipboardCheck,
  },
  {
    title: 'AI Chatbot & Study Assistant',
    detail: 'On-demand code explanations, debugging help & interview preparation.',
    icon: Bot,
  },
];

export const LoginGate: React.FC<LoginGateProps> = ({ isDark, onToggleTheme }) => {
  const { authReady, authLoading, authError, signInWithGoogle, clearAuthError } = useAuth();

  if (!authReady) {
    return (
      <div className="min-h-dvh w-full flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-[#050816] text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-4 text-center max-w-xs">
          <div className="w-12 h-12 rounded-xl border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-cyan-500" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              DSA Learning Hub
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Checking your sign-in session...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full flex flex-col bg-slate-50 dark:bg-[#050816] text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Minimal Header */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#070b1a]/90">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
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
                rx="6"
                className="fill-cyan-500/15 stroke-cyan-400"
                strokeWidth="1.5"
              />
              <path
                d="M14 7L20 10.5V17.5L14 21L8 17.5V10.5L14 7Z"
                className="stroke-blue-400"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M14 14L20 10.5M14 14V21M14 14L8 10.5"
                className="stroke-cyan-300"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display font-bold text-base tracking-tight text-slate-900 dark:text-white">
              DSA Learning Hub
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Auth Gate Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Primary Login Card */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white dark:bg-[#090f24] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Sign-in Required</span>
                <span aria-hidden="true">·</span>
                <span>Cloud Progress Sync</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                Sign in to access the Learning Hub
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Log in with your Google account to unlock DSA learning notes, Java, Python, Spring Boot &amp; JavaScript
                full courses, placement MCQ banks, coding practice, code terminal, and AI Chatbot.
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
                className="w-full shadow-sm"
              />

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Your course progress, quiz scores, bookmarks, and daily study streaks automatically
                sync to your account across devices.
              </p>
            </div>
          </section>

          {/* Right Column: What's Inside */}
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white/70 dark:bg-[#070d1f]/90 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Included in your workspace
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Everything unlocks immediately after Google sign-in
              </p>
            </div>

            <ul className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {LEARNING_TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <li key={track.title} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {track.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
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
      <footer className="py-4 px-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-slate-800/60">
        made by <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>😁
      </footer>
    </div>
  );
};
