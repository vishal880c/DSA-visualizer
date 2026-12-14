import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  Menu,
  Play,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  JAVA_CHEAT_SHEET_CARDS,
  JAVA_INTERVIEW_CHAPTERS,
  JAVA_INTERVIEW_CHAPTER_MAP,
  JAVA_INTERVIEW_QUESTIONS,
  JAVA_INTERVIEW_QUESTIONS_BY_CHAPTER,
  JAVA_INTERVIEW_ROADMAP,
  JAVA_RAPID_FIRE_ITEMS,
  loadLocalJavaInterviewProgress,
  saveLocalJavaInterviewProgress,
} from '../../data/java/interview';
import type {
  JavaInterviewChapterId,
  JavaInterviewDifficulty,
  JavaInterviewProgress,
  JavaInterviewQuestion,
} from '../../types/javaInterview';

interface JavaInterviewViewProps {
  onLoadInPlayground: (title: string, code: string, expectedOutput?: string) => void;
  initialChapterId?: JavaInterviewChapterId;
}

type StudyMode = 'deep' | 'short-pass';
type TagFilter = 'all' | 'most-asked' | 'product' | 'saved' | 'unmastered';
type CheatCategory = 'all' | 'core' | 'collections' | 'memory-threads' | 'modern-spring' | 'last-minute';

function toRunnableJava(code: string, titleHint: string): string {
  const trimmed = code.trim();
  if (/\bclass\s+[A-Za-z_][A-Za-z0-9_]*/.test(trimmed)) {
    return trimmed;
  }
  const indented = trimmed
    .split('\n')
    .map((line) => `        ${line}`)
    .join('\n');
  return `import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.stream.*;\n\n// ${titleHint}\npublic class Main {\n    public static void main(String[] args) throws Exception {\n${indented}\n    }\n}`;
}

export const JavaInterviewView: React.FC<JavaInterviewViewProps> = ({
  onLoadInPlayground,
  initialChapterId,
}) => {
  const { user } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<JavaInterviewProgress>(() =>
    loadLocalJavaInterviewProgress(user?.uid),
  );
  const [selectedChapterId, setSelectedChapterId] = useState<JavaInterviewChapterId>(
    () => initialChapterId ?? progress.lastChapterId ?? 'ch01-fundamentals',
  );
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | JavaInterviewDifficulty>('All');
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [studyMode, setStudyMode] = useState<StudyMode>('deep');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Rapid Fire state
  const [rapidTopic, setRapidTopic] = useState<string>('all');
  const [rapidHideAnswers, setRapidHideAnswers] = useState(false);
  const [rapidRevealed, setRapidRevealed] = useState<Record<string, boolean>>({});

  // Cheat sheet state
  const [cheatCategory, setCheatCategory] = useState<CheatCategory>('all');

  useEffect(() => {
    setProgress(loadLocalJavaInterviewProgress(user?.uid));
  }, [user?.uid]);

  useEffect(() => {
    if (initialChapterId && initialChapterId in JAVA_INTERVIEW_CHAPTER_MAP) {
      setSelectedChapterId(initialChapterId);
    }
  }, [initialChapterId]);

  const updateProgress = (updater: (prev: JavaInterviewProgress) => JavaInterviewProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveLocalJavaInterviewProgress(next, user?.uid);
      return next;
    });
  };

  const handleSelectChapter = (id: JavaInterviewChapterId) => {
    setSelectedChapterId(id);
    setMobileDrawerOpen(false);
    updateProgress((prev) => ({ ...prev, lastChapterId: id }));
    const scroller = rootRef.current?.closest('.overflow-y-auto');
    if (scroller instanceof HTMLElement) {
      scroller.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleMastered = (id: string) => {
    updateProgress((prev) => {
      const exists = prev.masteredIds.includes(id);
      return {
        ...prev,
        masteredIds: exists
          ? prev.masteredIds.filter((x) => x !== id)
          : [...prev.masteredIds, id],
      };
    });
  };

  const toggleBookmarked = (id: string) => {
    updateProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((x) => x !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  };

  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const activeChapterIdx = useMemo(
    () => Math.max(0, JAVA_INTERVIEW_CHAPTERS.findIndex((c) => c.id === selectedChapterId)),
    [selectedChapterId],
  );
  const activeChapter = JAVA_INTERVIEW_CHAPTERS[activeChapterIdx] ?? JAVA_INTERVIEW_CHAPTERS[0];
  const prevChapter = activeChapterIdx > 0 ? JAVA_INTERVIEW_CHAPTERS[activeChapterIdx - 1] : null;
  const nextChapter =
    activeChapterIdx < JAVA_INTERVIEW_CHAPTERS.length - 1
      ? JAVA_INTERVIEW_CHAPTERS[activeChapterIdx + 1]
      : null;

  const trimmedSearch = search.trim().toLowerCase();
  const isGlobalSearchActive = trimmedSearch.length > 0;

  const filteredDeepQuestions = useMemo(() => {
    const source: JavaInterviewQuestion[] = isGlobalSearchActive
      ? JAVA_INTERVIEW_QUESTIONS
      : JAVA_INTERVIEW_QUESTIONS_BY_CHAPTER[activeChapter.id] ?? [];

    return source.filter((item) => {
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (tagFilter === 'most-asked' && !item.tags.some((t) => t.toUpperCase().includes('MOST'))) {
        return false;
      }
      if (tagFilter === 'product' && !item.tags.some((t) => t.toUpperCase().includes('PRODUCT'))) {
        return false;
      }
      if (tagFilter === 'saved' && !bookmarkedSet.has(item.id)) return false;
      if (tagFilter === 'unmastered' && masteredSet.has(item.id)) return false;

      if (!trimmedSearch) return true;
      return (
        `q${item.qNum}`.includes(trimmedSearch) ||
        item.question.toLowerCase().includes(trimmedSearch) ||
        item.shortAnswer.toLowerCase().includes(trimmedSearch) ||
        item.detailedExplanation.toLowerCase().includes(trimmedSearch) ||
        (item.codeSnippet?.toLowerCase().includes(trimmedSearch) ?? false) ||
        item.tags.some((t) => t.toLowerCase().includes(trimmedSearch))
      );
    });
  }, [
    activeChapter.id,
    bookmarkedSet,
    difficulty,
    isGlobalSearchActive,
    masteredSet,
    tagFilter,
    trimmedSearch,
  ]);

  const rapidTopics = useMemo(
    () => Array.from(new Set(JAVA_RAPID_FIRE_ITEMS.map((r) => r.topic))),
    [],
  );

  const filteredRapidFire = useMemo(() => {
    return JAVA_RAPID_FIRE_ITEMS.filter((item) => {
      if (!isGlobalSearchActive && rapidTopic !== 'all' && item.topic !== rapidTopic) return false;
      if (tagFilter === 'saved' && !bookmarkedSet.has(item.id)) return false;
      if (tagFilter === 'unmastered' && masteredSet.has(item.id)) return false;
      if (!trimmedSearch) return true;
      return (
        `q${item.qNum}`.includes(trimmedSearch) ||
        item.question.toLowerCase().includes(trimmedSearch) ||
        item.answer.toLowerCase().includes(trimmedSearch) ||
        item.topic.toLowerCase().includes(trimmedSearch)
      );
    });
  }, [bookmarkedSet, isGlobalSearchActive, masteredSet, rapidTopic, tagFilter, trimmedSearch]);

  const filteredCheatCards = useMemo(() => {
    return JAVA_CHEAT_SHEET_CARDS.filter((card) => {
      if (!isGlobalSearchActive && cheatCategory !== 'all' && card.category !== cheatCategory) {
        return false;
      }
      if (!trimmedSearch) return true;
      const inRows = card.rows?.some(
        ([k, v]) => k.toLowerCase().includes(trimmedSearch) || v.toLowerCase().includes(trimmedSearch),
      );
      const inBullets = card.bullets?.some((b) => b.toLowerCase().includes(trimmedSearch));
      return (
        card.title.toLowerCase().includes(trimmedSearch) ||
        Boolean(inRows) ||
        Boolean(inBullets) ||
        (card.codeBlock?.toLowerCase().includes(trimmedSearch) ?? false)
      );
    });
  }, [cheatCategory, isGlobalSearchActive, trimmedSearch]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalQuestionsCount = JAVA_INTERVIEW_QUESTIONS.length + JAVA_RAPID_FIRE_ITEMS.length;
  const totalMasteredCount = progress.masteredIds.length;

  const renderChapterNav = () => (
    <div className="space-y-1.5">
      {JAVA_INTERVIEW_CHAPTERS.map((ch) => {
        const active = !isGlobalSearchActive && ch.id === activeChapter.id;
        const chQs = JAVA_INTERVIEW_QUESTIONS_BY_CHAPTER[ch.id] ?? [];
        const masteredInCh =
          ch.kind === 'deep'
            ? chQs.filter((q) => masteredSet.has(q.id)).length
            : ch.kind === 'rapid-fire'
              ? JAVA_RAPID_FIRE_ITEMS.filter((r) => masteredSet.has(r.id)).length
              : 0;
        const totalInCh =
          ch.kind === 'deep'
            ? chQs.length
            : ch.kind === 'rapid-fire'
              ? JAVA_RAPID_FIRE_ITEMS.length
              : 0;

        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => handleSelectChapter(ch.id)}
            className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
              active
                ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-200 font-semibold'
                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <span className="truncate tabular-nums">
              {String(ch.order).padStart(2, '0')}. {ch.shortTitle}
            </span>
            <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {totalInCh > 0
                ? masteredInCh > 0
                  ? `${masteredInCh}/${totalInCh}`
                  : ch.questionRange
                : ch.questionRange}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderDeepQuestionCard = (entry: JavaInterviewQuestion) => {
    const chMeta = JAVA_INTERVIEW_CHAPTER_MAP[entry.chapterId];
    const isMastered = masteredSet.has(entry.id);
    const isBookmarked = bookmarkedSet.has(entry.id);
    const isShortPass = studyMode === 'short-pass';
    const isExpanded = isShortPass
      ? Boolean(expandedIds[entry.id])
      : expandedIds[entry.id] !== false;

    return (
      <article
        key={entry.id}
        className={`rounded-xl border bg-white/95 dark:bg-[#090f24]/90 overflow-hidden transition-colors ${
          isMastered
            ? 'border-emerald-500/35'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Question Header */}
        <div className="p-4 flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleExpand(entry.id)}
            className="flex-1 text-left space-y-1.5 min-w-0"
          >
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                Q{entry.qNum}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">
                Ch {chMeta.order}: {chMeta.shortTitle}
              </span>
              <span className="text-slate-400">·</span>
              <span
                className={`font-medium ${
                  entry.difficulty === 'Beginner'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : entry.difficulty === 'Intermediate'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-purple-600 dark:text-purple-400'
                }`}
              >
                {entry.difficulty}
              </span>
              {entry.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-700 dark:text-cyan-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
              {entry.question}
            </h3>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleBookmarked(entry.id)}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark for revision'}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isBookmarked
                  ? 'border-purple-500/45 bg-purple-500/15 text-purple-500'
                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-purple-400'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-3.5 h-3.5" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleMastered(entry.id)}
              title={isMastered ? 'Marked as mastered' : 'Mark as mastered'}
              aria-label={isMastered ? 'Unmark mastered' : 'Mark mastered'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isMastered
                  ? 'border-emerald-500/50 bg-emerald-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-emerald-400'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleExpand(entry.id)}
              aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-cyan-400"
            >
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Short Interview Answer (Always Visible) */}
        <div className="px-4 pb-3">
          <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 mb-0.5">
              Short Interview Answer (30-Second Spoken Version)
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              {entry.shortAnswer}
            </p>
          </div>
        </div>

        {/* Deep Explanation & Code (Expandable) */}
        {isExpanded && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
            {entry.detailedExplanation &&
              entry.detailedExplanation !== entry.shortAnswer && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Detailed Explanation
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                    {entry.detailedExplanation}
                  </p>
                </div>
              )}

            {entry.codeSnippet && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-slate-900/90 border-b border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                    Java Code Example
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(`code-${entry.id}`, entry.codeSnippet!)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white"
                    >
                      {copiedId === `code-${entry.id}` ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedId === `code-${entry.id}` ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onLoadInPlayground(
                          `Q${entry.qNum}: ${entry.question.slice(0, 42)}`,
                          entry.runnableCode ??
                            toRunnableJava(entry.codeSnippet!, `Q${entry.qNum}: ${entry.question}`),
                          entry.expectedOutput ?? '',
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-md bg-cyan-600 hover:bg-cyan-500 px-2 py-0.5 text-[11px] font-semibold text-white"
                    >
                      <Play className="w-3 h-3" />
                      Run in Playground
                    </button>
                  </div>
                </div>
                <pre className="p-3 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                  {entry.codeSnippet}
                </pre>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {entry.tip && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-100">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Interview Tip: </span>
                    {entry.tip}
                  </div>
                </div>
              )}

              {entry.commonMistake && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-100">
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Common Mistake: </span>
                    {entry.commonMistake}
                  </div>
                </div>
              )}
            </div>

            {entry.followUps && entry.followUps.length > 0 && (
              <div className="rounded-lg border border-purple-500/25 bg-purple-500/10 p-3 space-y-1.5">
                <div className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Likely Interviewer Follow-Ups
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-purple-900 dark:text-purple-100">
                  {entry.followUps.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <div ref={rootRef} className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Mobile Chapter Trigger */}
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 min-w-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            Ch {activeChapter.order}/{JAVA_INTERVIEW_CHAPTERS.length}: {activeChapter.shortTitle}
          </span>
        </button>
        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          {totalMasteredCount}/{totalQuestionsCount} mastered
        </span>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-cyan-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                20 Interview Chapters (314 Q&amp;As)
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close interview chapters"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3">{renderChapterNav()}</div>
          </aside>
        </div>
      )}

      {/* Left 20-Chapter Navigator (Desktop) */}
      <aside className="hidden xl:block xl:col-span-3">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3 space-y-3 max-h-[78vh] overflow-y-auto sticky top-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              20 Chapters · 314 Q&amp;As
            </span>
            <span className="text-[11px] font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
              {totalMasteredCount}/{totalQuestionsCount}
            </span>
          </div>
          {renderChapterNav()}
        </div>
      </aside>

      {/* Main Interview Pane */}
      <div className="xl:col-span-9 space-y-4 min-w-0">
        {/* Top Search, Filter & Study Mode Controls */}
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-cyan-600 dark:text-cyan-400 tabular-nums">
                {isGlobalSearchActive
                  ? `Global Search Across All 314 Questions & Cheat Sheet`
                  : `Chapter ${activeChapter.order} of 20 · ${activeChapter.questionRange} · ${activeChapter.levelLabel}`}
              </div>
              <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
                {isGlobalSearchActive
                  ? `Search Results for "${search.trim()}"`
                  : activeChapter.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isGlobalSearchActive
                  ? `${filteredDeepQuestions.length} deep Q&As · ${filteredRapidFire.length} rapid-fire · ${filteredCheatCards.length} cheat sheet cards matched`
                  : activeChapter.subtitle}
              </p>
            </div>

            {/* Study Mode Switch */}
            {(activeChapter.kind === 'deep' || isGlobalSearchActive) && (
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900 shrink-0">
                <button
                  type="button"
                  onClick={() => setStudyMode('deep')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    studyMode === 'deep'
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-cyan-400'
                  }`}
                >
                  Deep Study
                </button>
                <button
                  type="button"
                  onClick={() => setStudyMode('short-pass')}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    studyMode === 'short-pass'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-purple-400'
                  }`}
                >
                  Short Answer Pass
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all 314 questions, Q42, HashMap, volatile, code..."
                aria-label="Search Java interview questions"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-9 py-2 sm:py-1.5 min-h-[42px] sm:min-h-0 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                    difficulty === lvl
                      ? 'bg-purple-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                  }`}
                >
                  {lvl}
                </button>
              ))}

              <span className="text-slate-300 dark:text-slate-700 px-0.5">|</span>

              {(
                [
                  { id: 'all', label: 'All Tags' },
                  { id: 'most-asked', label: 'Most Asked' },
                  { id: 'product', label: 'Product Co.' },
                  { id: 'saved', label: `Saved (${progress.bookmarkedIds.length})` },
                  { id: 'unmastered', label: 'Unmastered' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTagFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                    tagFilter === f.id
                      ? 'bg-cyan-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Deep Chapters (1–18) OR Global Search Deep Results */}
        {(activeChapter.kind === 'deep' || isGlobalSearchActive) && (
          <div className="space-y-3">
            {filteredDeepQuestions.map((entry) => renderDeepQuestionCard(entry))}
            {!isGlobalSearchActive && filteredDeepQuestions.length === 0 && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No questions in {activeChapter.title} match the active difficulty or tag filter.
              </div>
            )}
          </div>
        )}

        {/* Chapter 19: Rapid Fire Round (Q245–Q314) */}
        {(activeChapter.kind === 'rapid-fire' ||
          (isGlobalSearchActive && filteredRapidFire.length > 0)) && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-white">
                <Zap className="w-4 h-4 text-amber-500" />
                Rapid Fire Round (Q245–Q314 · 70 One-Line Drills)
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
                {!isGlobalSearchActive && (
                  <select
                    value={rapidTopic}
                    onChange={(e) => setRapidTopic(e.target.value)}
                    aria-label="Filter Rapid Fire topic"
                    className="w-full sm:w-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 sm:py-1 min-h-[42px] sm:min-h-0 text-base sm:text-xs text-slate-700 dark:text-slate-200"
                  >
                    <option value="all">All Topics (70)</option>
                    {rapidTopics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setRapidHideAnswers((v) => !v);
                    setRapidRevealed({});
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 sm:py-1 min-h-[40px] sm:min-h-0 text-xs font-semibold border transition-colors ${
                    rapidHideAnswers
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {rapidHideAnswers ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Self-Test Active (Tap Card to Reveal)
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide Answers (Quiz Mode)
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredRapidFire.map((item) => {
                const isMastered = masteredSet.has(item.id);
                const isSaved = bookmarkedSet.has(item.id);
                const showAnswer = !rapidHideAnswers || Boolean(rapidRevealed[item.id]);

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 bg-white/95 dark:bg-[#090f24]/90 space-y-2 transition-colors ${
                      isMastered
                        ? 'border-emerald-500/40'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 tabular-nums">
                        Q{item.qNum} · {item.topic}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleBookmarked(item.id)}
                          aria-label="Bookmark rapid fire question"
                          className={`p-1 rounded-md border ${
                            isSaved
                              ? 'border-purple-500/40 bg-purple-500/15 text-purple-500'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-3 h-3" />
                          ) : (
                            <Bookmark className="w-3 h-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMastered(item.id)}
                          aria-label="Mark rapid fire mastered"
                          className={`p-1 rounded-md border ${
                            isMastered
                              ? 'border-emerald-500 bg-emerald-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {item.question}
                    </div>

                    {showAnswer ? (
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-2.5 py-2 leading-relaxed">
                        {item.answer}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setRapidRevealed((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-cyan-500 hover:text-cyan-400"
                      >
                        Reveal 20-second answer
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Chapter 20: Final Revision Cheat Sheet */}
        {(activeChapter.kind === 'cheat-sheet' ||
          (isGlobalSearchActive && filteredCheatCards.length > 0)) && (
          <div className="space-y-4">
            {!isGlobalSearchActive && (
              <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                  <Flame className="w-4 h-4 text-amber-500" />
                  Last-60-Minutes Revision Sheet ({JAVA_CHEAT_SHEET_CARDS.length} Cards)
                </div>

                <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All Cards' },
                      { id: 'core', label: 'Core & Exceptions' },
                      { id: 'collections', label: 'Collections & Big-O' },
                      { id: 'memory-threads', label: 'Memory & Threads' },
                      { id: 'modern-spring', label: 'Java 8–21 & Spring' },
                      { id: 'last-minute', label: 'Red Flags & Numbers' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCheatCategory(cat.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                        cheatCategory === cat.id
                          ? 'bg-cyan-600 text-white'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredCheatCards.map((card) => (
                <section
                  key={card.id}
                  className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 overflow-hidden"
                >
                  <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {card.title}
                    </h3>
                  </div>

                  <div className="p-3.5 space-y-2">
                    {card.rows && (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                        {card.rows.map(([k, v], i) => (
                          <div key={i} className="py-1.5 flex items-start justify-between gap-3">
                            <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-300 shrink-0">
                              {k}
                            </span>
                            <span className="text-slate-700 dark:text-slate-200 text-right leading-relaxed">
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {card.bullets && (
                      <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {card.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {card.codeBlock && (
                      <pre className="rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed">
                        {card.codeBlock}
                      </pre>
                    )}
                  </div>
                </section>
              ))}
            </div>

            {/* 4-Phase Study Roadmap */}
            {!isGlobalSearchActive && (
              <section className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 to-[#090f24] p-4 sm:p-5 text-white space-y-3">
                <div className="flex items-center gap-2 text-sm font-display font-bold">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  30-Day Java Interview Preparation Roadmap
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {JAVA_INTERVIEW_ROADMAP.map((step) => (
                    <div
                      key={step.phase}
                      className="rounded-lg border border-white/10 bg-white/5 p-3 space-y-1"
                    >
                      <div className="text-xs font-bold text-amber-400">{step.phase}</div>
                      <div className="text-xs font-semibold text-white">{step.focus}</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{step.action}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {isGlobalSearchActive &&
          filteredDeepQuestions.length === 0 &&
          filteredRapidFire.length === 0 &&
          filteredCheatCards.length === 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No questions, rapid-fire drills, or cheat sheet entries matched "{search.trim()}".
            </div>
          )}

        {/* Prev / Next Chapter Footer */}
        {!isGlobalSearchActive && (
          <div className="sm:sticky sm:bottom-3 z-20 rounded-xl border border-slate-200 dark:border-cyan-500/30 bg-white/95 dark:bg-[#090f24]/95 backdrop-blur-md shadow-lg p-2 sm:p-2.5 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && handleSelectChapter(prevChapter.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold min-w-0 transition-colors ${
                prevChapter
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {prevChapter
                  ? `Prev: ${String(prevChapter.order).padStart(2, '0')} ${prevChapter.shortTitle}`
                  : 'First Chapter'}
              </span>
            </button>

            <span className="hidden sm:inline-block text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
              Chapter {activeChapter.order} / {JAVA_INTERVIEW_CHAPTERS.length}
            </span>

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && handleSelectChapter(nextChapter.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold min-w-0 transition-colors ${
                nextChapter
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span className="truncate">
                {nextChapter
                  ? `Next: ${String(nextChapter.order).padStart(2, '0')} ${nextChapter.shortTitle}`
                  : 'All 20 Chapters Complete'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
