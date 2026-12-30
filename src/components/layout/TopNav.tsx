import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Palette,
  Check,
  User,
  Award,
  RotateCcw,
  Sparkles,
  LogOut,
  Cloud,
  AlertTriangle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SEARCHABLE_CATALOG } from '../../data/catalog';
import type { AppTheme, LearningStats, ModuleId, SearchableEntry } from '../../types/dsa';
import { THEME_OPTIONS } from '../../lib/theme';
import { useAuth } from '../../contexts/AuthContext';
import { GoogleSignInButton } from '../auth/GoogleSignInButton';
import { NOTE_TOPICS } from '../../data/notes';

interface TopNavProps {
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onSelectSearchResult: (entry: SearchableEntry) => void;
  onNavigateModule: (id: ModuleId) => void;
  onOpenAiTutor: () => void;
  stats: LearningStats;
  notesCompleted?: number;
  problemsSolved?: number;
  onResetStats: () => void;
  cloudSyncing?: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  theme,
  onSelectTheme,
  onToggleTheme: _onToggleTheme,
  onOpenMobileMenu,
  onSelectSearchResult,
  onNavigateModule,
  onOpenAiTutor,
  stats,
  notesCompleted = 0,
  problemsSolved = 0,
  onResetStats,
  cloudSyncing = false,
}) => {
  const {
    user,
    authReady,
    authLoading,
    authError,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const mobileSearchBoxRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCHABLE_CATALOG.slice(0, 6);
    return SEARCHABLE_CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q)),
    ).slice(0, 7);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktopSearch = searchBoxRef.current?.contains(target);
      const inMobileSearch = mobileSearchBoxRef.current?.contains(target);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(target)) {
        setThemeOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setThemeOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const quizAccuracy =
    stats.quizzesAnswered > 0
      ? Math.round((stats.quizzesCorrect / stats.quizzesAnswered) * 100)
      : 0;

  const firstName = user?.displayName?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'Learner';

  return (
    <header className="shrink-0 border-b border-[#E5E7EB] dark:border-slate-800/90 bg-white dark:bg-[#070b1a]/95 z-30">
      <div className="h-14 px-2.5 sm:px-4 lg:px-5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Logo */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg text-[#18181B] dark:text-slate-300 hover:bg-[#F2F4F7] dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateModule('dashboard')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group interactive-press"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0 sm:w-7 sm:h-7 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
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
            <span className="font-display font-semibold text-sm sm:text-base tracking-[-0.025em] text-[#090909] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-cyan-300 transition-colors">
              DSA Learning Hub
            </span>
          </button>
        </div>

        {/* Zone 2: Live Topic & Course Search (Desktop/Tablet) */}
        <div ref={searchBoxRef} className="hidden sm:block relative flex-1 max-w-md mx-auto">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search notes, C++, Java, Python, JS... (Ctrl+K)"
              aria-label="Search notes, courses, and coding problems"
              className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-full border border-[#E5E7EB] dark:border-slate-700/80 bg-[#F7F8FA] dark:bg-slate-900/80 text-[#090909] dark:text-slate-100 placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 dark:focus:border-cyan-500 dark:focus:ring-cyan-500/30 transition-colors"
            />
          </div>

          {searchFocused && (
            <div className="anim-scale-in absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0b1124] shadow-2xl overflow-hidden z-50">
              {results.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  No matching topics or modules found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800/70 max-h-72 overflow-y-auto">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSearchResult(entry);
                          setSearchFocused(false);
                          setQuery('');
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3"
                      >
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {entry.title}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                          {entry.subtitle}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Zone 3: Search toggle (mobile), AI Tutor, Theme, Google Sign-In & Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => {
                const next = !v;
                if (next) {
                  window.setTimeout(() => {
                    mobileInputRef.current?.focus();
                    setSearchFocused(true);
                  }, 40);
                } else {
                  setSearchFocused(false);
                }
                return next;
              });
            }}
            aria-label={mobileSearchOpen ? 'Close search bar' : 'Search modules'}
            className={`sm:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg border transition-colors ${
              mobileSearchOpen
                ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300'
            }`}
          >
            {mobileSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenAiTutor}
            aria-label="Open Gemini AI Tutor"
            className="interactive-press group inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 p-2 sm:px-3.5 sm:py-1.5 rounded-full border border-[#E5E7EB] bg-[#090909] text-white hover:bg-[#18181B] dark:border-purple-500/40 dark:bg-purple-500/10 dark:text-purple-300 dark:hover:bg-purple-500/20 text-xs font-medium whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110" />
            <span className="hidden sm:inline">AI Tutor</span>
          </button>

          <div ref={themeRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setThemeOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label="Choose color theme"
              aria-expanded={themeOpen}
              aria-haspopup="menu"
              title={`Theme: ${theme === 'aurora' ? 'Soft Aurora' : theme === 'dark' ? 'Pure Black' : 'Pure Studio'}`}
              className={`interactive-press group min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full border transition-colors ${
                themeOpen
                  ? 'border-[#2563EB]/50 bg-[#2563EB]/8 text-[#2563EB] dark:border-cyan-500/60 dark:bg-cyan-500/15 dark:text-cyan-200'
                  : 'border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900/80 text-[#18181B] dark:text-slate-300 hover:border-[#090909]/35 hover:text-[#090909] dark:hover:border-cyan-500/50 dark:hover:text-cyan-300'
              }`}
            >
              {theme === 'aurora' ? (
                <Palette className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />
              ) : theme === 'dark' ? (
                <Moon className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-12" />
              ) : (
                <Sun className="w-4 h-4 transition-transform duration-300 group-hover:rotate-45" />
              )}
              <span className="hidden xl:inline text-xs font-medium whitespace-nowrap">
                {theme === 'aurora' ? 'Aurora' : theme === 'dark' ? 'Black' : 'Studio'}
              </span>
            </button>

            {themeOpen && (
              <div
                role="menu"
                aria-label="Color theme options"
                className="anim-scale-in absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0b1124] shadow-2xl p-2 z-50 space-y-1"
              >
                <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                  Color Theme
                </div>
                {THEME_OPTIONS.map((option) => {
                  const active = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectTheme(option.id);
                        setThemeOpen(false);
                      }}
                      className={`w-full rounded-lg p-2.5 text-left transition-colors border ${
                        active
                          ? 'border-cyan-500/50 bg-cyan-500/10'
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {option.label}
                        </span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-300 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        {option.description}
                      </p>
                      <div className="mt-2 grid grid-cols-6 gap-1" aria-hidden="true">
                        {option.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 rounded-[4px] border border-black/10 dark:border-white/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {authReady && !user && (
            <GoogleSignInButton
              onClick={() => void signInWithGoogle()}
              loading={authLoading}
              label="Sign in"
              className="hidden sm:inline-flex px-2.5 py-1.5"
            />
          )}

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-label="Open learning profile"
              className="inline-flex items-center gap-2 p-2 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-purple-500/50 transition-colors"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? 'User avatar'}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-md object-cover shrink-0"
                />
              ) : (
                <User className="w-4 h-4 text-purple-500 dark:text-purple-400" />
              )}
              <span className="hidden md:inline text-xs font-medium whitespace-nowrap max-w-[110px] truncate">
                {firstName}
              </span>
            </button>

            {profileOpen && (
              <div className="anim-scale-in absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-xs sm:w-80 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0b1124] shadow-2xl p-4 z-50 space-y-3">
              {user ? (
                <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName ?? 'User avatar'}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover border border-cyan-500/30 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-cyan-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {user.displayName ?? 'DSA Learner'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-cyan-600 dark:text-cyan-400">
                      <Cloud className="w-3 h-3" />
                      {cloudSyncing ? 'Syncing with cloud...' : 'Synced to Google account'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pb-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Guest Learner
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Sign in to sync progress across devices
                      </p>
                    </div>
                  </div>
                  <GoogleSignInButton
                    onClick={() => void signInWithGoogle()}
                    loading={authLoading}
                    disabled={!authReady}
                    label="Login with Google"
                    className="w-full py-2"
                  />
                </div>
              )}

              {authError && (
                <div className="p-2.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-[11px] text-rose-700 dark:text-rose-300 flex items-start justify-between gap-2">
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    aria-label="Dismiss auth error"
                    className="shrink-0 hover:opacity-75"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">Notes Completed</div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {notesCompleted} / {NOTE_TOPICS.length}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">Problems Solved</div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {problemsSolved} / 128
                  </div>
                </div>
                <div className="col-span-2 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Quiz Accuracy</span>
                  <span className="font-mono font-semibold tabular-nums text-cyan-600 dark:text-cyan-400">
                    {stats.quizzesAnswered > 0
                      ? `${stats.quizzesCorrect}/${stats.quizzesAnswered} (${quizAccuracy}%)`
                      : 'No attempts yet'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {user && isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateModule('admin');
                      setProfileOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Open Admin Monitor
                  </button>
                )}

                {user && (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      void signOutUser();
                      setProfileOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onResetStats();
                    setProfileOpen(false);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Session Progress
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Collapsible Mobile Search Drawer */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchBoxRef}
          className="anim-fade-up sm:hidden px-3 pb-2.5 pt-0.5 border-t border-slate-200/80 dark:border-slate-800/80 relative"
        >
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              ref={mobileInputRef}
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search notes, C++, Java, JS..."
              aria-label="Search modules on phone"
              className="w-full min-h-[44px] pl-9 pr-10 py-2 text-base sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {searchFocused && (
            <div className="absolute left-3 right-3 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-[#0b1124] shadow-2xl overflow-hidden z-50">
              {results.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  No matching topics or modules found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800/70 max-h-64 overflow-y-auto">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSearchResult(entry);
                          setSearchFocused(false);
                          setMobileSearchOpen(false);
                          setQuery('');
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {entry.title}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                          {entry.subtitle}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
