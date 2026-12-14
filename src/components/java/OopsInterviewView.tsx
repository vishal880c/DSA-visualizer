import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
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
  Menu,
  Play,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  OOPS_QUESTIONS,
  OOPS_QUESTIONS_BY_STAGE,
  OOPS_STAGES,
  OOPS_STAGE_MAP,
  OOPS_SUMMARY_MATRICES,
  loadLocalOopsInterviewProgress,
  saveLocalOopsInterviewProgress,
} from '../../data/java/oopsInterview';
import type {
  OopsDifficulty,
  OopsInterviewProgress,
  OopsInterviewQuestion,
  OopsStageId,
} from '../../types/oopsInterview';

interface OopsInterviewViewProps {
  onLoadInPlayground: (title: string, code: string, expectedOutput?: string) => void;
  initialStageId?: OopsStageId;
}

type StudyMode = 'deep' | 'quick';
type StatusFilter = 'all' | 'saved' | 'unmastered';

function toRunnableJava(code: string, titleHint: string): string {
  const trimmed = code.trim();
  if (/\bpublic\s+class\s+[A-Za-z_][A-Za-z0-9_]*/.test(trimmed)) {
    return trimmed;
  }
  const hasTopLevelClass = /^\s*(?:abstract\s+|final\s+)?(?:class|interface|enum)\s+/m.test(
    trimmed,
  );
  if (hasTopLevelClass && /\bmain\s*\(/.test(trimmed)) {
    return trimmed;
  }
  if (hasTopLevelClass) {
    return `${trimmed}\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("${titleHint.replace(/"/g, '\\"')}");\n    }\n}`;
  }
  const indented = trimmed
    .split('\n')
    .map((line) => `        ${line}`)
    .join('\n');
  return `// ${titleHint}\npublic class Main {\n    public static void main(String[] args) {\n${indented}\n    }\n}`;
}

export const OopsInterviewView: React.FC<OopsInterviewViewProps> = ({
  onLoadInPlayground,
  initialStageId,
}) => {
  const { user } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState<OopsInterviewProgress>(() =>
    loadLocalOopsInterviewProgress(user?.uid),
  );
  const [selectedStageId, setSelectedStageId] = useState<OopsStageId>(
    () => initialStageId ?? progress.lastStageId ?? 'stage1-fundamentals',
  );
  const [selectedSubsection, setSelectedSubsection] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | OopsDifficulty>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [studyMode, setStudyMode] = useState<StudyMode>('deep');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    setProgress(loadLocalOopsInterviewProgress(user?.uid));
  }, [user?.uid]);

  useEffect(() => {
    if (initialStageId && initialStageId in OOPS_STAGE_MAP) {
      setSelectedStageId(initialStageId);
      setSelectedSubsection('all');
    }
  }, [initialStageId]);

  const updateProgress = (updater: (prev: OopsInterviewProgress) => OopsInterviewProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveLocalOopsInterviewProgress(next, user?.uid);
      return next;
    });
  };

  const handleSelectStage = (id: OopsStageId) => {
    setSelectedStageId(id);
    setSelectedSubsection('all');
    setMobileDrawerOpen(false);
    updateProgress((prev) => ({ ...prev, lastStageId: id }));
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
          ? prev.masteredIds.filter((item) => item !== id)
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
          ? prev.bookmarkedIds.filter((item) => item !== id)
          : [...prev.bookmarkedIds, id],
      };
    });
  };

  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const activeStageIdx = useMemo(
    () => Math.max(0, OOPS_STAGES.findIndex((s) => s.id === selectedStageId)),
    [selectedStageId],
  );
  const activeStage = OOPS_STAGES[activeStageIdx] ?? OOPS_STAGES[0];
  const prevStage = activeStageIdx > 0 ? OOPS_STAGES[activeStageIdx - 1] : null;
  const nextStage =
    activeStageIdx < OOPS_STAGES.length - 1 ? OOPS_STAGES[activeStageIdx + 1] : null;

  const trimmedSearch = search.trim().toLowerCase();
  const isGlobalSearchActive = trimmedSearch.length > 0;

  const filteredQuestions = useMemo(() => {
    const source = isGlobalSearchActive
      ? OOPS_QUESTIONS
      : OOPS_QUESTIONS_BY_STAGE[activeStage.id] ?? [];

    return source.filter((item) => {
      if (!isGlobalSearchActive && selectedSubsection !== 'all' && item.subsection !== selectedSubsection) {
        return false;
      }
      if (difficulty !== 'All' && item.difficulty !== difficulty) return false;
      if (statusFilter === 'saved' && !bookmarkedSet.has(item.id)) return false;
      if (statusFilter === 'unmastered' && masteredSet.has(item.id)) return false;

      if (!trimmedSearch) return true;
      const inPoints = item.keyPoints.some((pt) => pt.toLowerCase().includes(trimmedSearch));
      const inTable = item.comparisonTable?.rows.some((row) =>
        row.some((cell) => cell.toLowerCase().includes(trimmedSearch)),
      );
      return (
        `q${item.qNum}`.includes(trimmedSearch) ||
        `${item.qNum}`.includes(trimmedSearch) ||
        item.question.toLowerCase().includes(trimmedSearch) ||
        item.quickAnswer.toLowerCase().includes(trimmedSearch) ||
        item.detailedExplanation.toLowerCase().includes(trimmedSearch) ||
        item.subsection.toLowerCase().includes(trimmedSearch) ||
        (item.codeSnippet?.toLowerCase().includes(trimmedSearch) ?? false) ||
        (item.realWorldAnalogy?.toLowerCase().includes(trimmedSearch) ?? false) ||
        inPoints ||
        Boolean(inTable)
      );
    });
  }, [
    activeStage.id,
    bookmarkedSet,
    difficulty,
    isGlobalSearchActive,
    masteredSet,
    selectedSubsection,
    statusFilter,
    trimmedSearch,
  ]);

  const stageSummaryMatrices = useMemo(() => {
    if (isGlobalSearchActive) return [];
    return OOPS_SUMMARY_MATRICES.filter((m) => m.stageId === activeStage.id);
  }, [activeStage.id, isGlobalSearchActive]);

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

  const renderStageNav = () => (
    <div className="space-y-1.5">
      {OOPS_STAGES.map((stage) => {
        const active = !isGlobalSearchActive && stage.id === activeStage.id;
        const stageQs = OOPS_QUESTIONS_BY_STAGE[stage.id] ?? [];
        const masteredCount = stageQs.filter((q) => masteredSet.has(q.id)).length;

        return (
          <button
            key={stage.id}
            type="button"
            onClick={() => handleSelectStage(stage.id)}
            className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs transition-colors ${
              active
                ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-200 font-semibold'
                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <span className="truncate tabular-nums">
              {String(stage.order).padStart(2, '0')}. {stage.shortTitle}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {masteredCount > 0 ? `${masteredCount}/${stageQs.length}` : stage.questionRange}
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderQuestionCard = (entry: OopsInterviewQuestion) => {
    const stageMeta = OOPS_STAGE_MAP[entry.stageId];
    const isMastered = masteredSet.has(entry.id);
    const isBookmarked = bookmarkedSet.has(entry.id);
    const isQuickMode = studyMode === 'quick';
    const isExpanded = isQuickMode ? Boolean(expandedIds[entry.id]) : expandedIds[entry.id] !== false;

    return (
      <article
        key={entry.id}
        className={`rounded-xl border bg-white/95 dark:bg-[#090f24]/90 overflow-hidden transition-colors ${
          isMastered ? 'border-emerald-500/40' : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Question Header */}
        <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleExpand(entry.id)}
            className="flex-1 text-left space-y-1.5 min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                Q{entry.qNum}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Stage {stageMeta.order}: {stageMeta.shortTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span>{entry.subsection}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  entry.difficulty === 'Beginner'
                    ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                    : entry.difficulty === 'Intermediate'
                      ? 'text-amber-600 dark:text-amber-400 font-medium'
                      : 'text-purple-600 dark:text-purple-400 font-medium'
                }
              >
                {entry.difficulty}
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug text-balance">
              {entry.question}
            </h3>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleBookmarked(entry.id)}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
              className={`p-2 rounded-lg border transition-colors ${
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
              className={`p-2 rounded-lg border transition-colors ${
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
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-cyan-400"
            >
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Crisp Direct Interview Answer */}
        <div className="px-4 sm:px-5 pb-4">
          <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/8 px-3.5 py-3 space-y-1">
            <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
              Practical Interview Answer
            </div>
            <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
              {entry.quickAnswer}
            </p>
          </div>
        </div>

        {/* Expanded Detailed Explanation, Tables, Code, Analogies & Follow-ups */}
        {isExpanded && (
          <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            {/* Deep Explanation */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Detailed Explanation
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {entry.detailedExplanation}
              </p>
            </div>

            {/* Structured Key Points */}
            {entry.keyPoints.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Takeaways
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {entry.keyPoints.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Comparison Table (if any) */}
            {entry.comparisonTable && (
              <div className="space-y-1.5">
                {entry.comparisonTable.caption && (
                  <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {entry.comparisonTable.caption}
                  </h4>
                )}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                        {entry.comparisonTable.headers.map((h) => (
                          <th
                            key={h}
                            className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {entry.comparisonTable.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="bg-white dark:bg-[#090f24] hover:bg-slate-50 dark:hover:bg-slate-900/50"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3 py-2 leading-relaxed ${
                                cIdx === 0
                                  ? 'font-medium text-slate-900 dark:text-white'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Code Snippet + Playground Runner */}
            {entry.codeSnippet && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-900 border-b border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                    <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                    Java Code Example
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(`code-${entry.id}`, entry.codeSnippet!)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0"
                    >
                      {copiedId === `code-${entry.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === `code-${entry.id}` ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onLoadInPlayground(
                          `OOP Q${entry.qNum}: ${entry.question.slice(0, 42)}`,
                          entry.runnableCode ??
                            toRunnableJava(entry.codeSnippet!, `OOP Q${entry.qNum}`),
                          entry.expectedOutput ?? '',
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3 h-3" />
                      Run in Playground
                    </button>
                  </div>
                </div>
                <pre className="p-3.5 font-mono text-xs text-slate-100 overflow-x-auto leading-relaxed">
                  {entry.codeSnippet}
                </pre>
                {entry.expectedOutput && (
                  <div className="px-3.5 py-2 bg-slate-900/70 border-t border-slate-800 text-[11px] font-mono text-emerald-300 whitespace-pre-line">
                    Expected Output: {entry.expectedOutput}
                  </div>
                )}
              </div>
            )}

            {/* Real-World Analogy, Common Mistake & Interview Tip */}
            {(entry.realWorldAnalogy || entry.commonMistake || entry.interviewTip) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                {entry.realWorldAnalogy && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 text-slate-700 dark:text-slate-200">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Real-World Analogy:{' '}
                    </span>
                    {entry.realWorldAnalogy}
                  </div>
                )}

                {entry.interviewTip && (
                  <div className="rounded-lg border border-amber-500/25 bg-amber-500/8 p-3 text-amber-900 dark:text-amber-100">
                    <span className="font-semibold">Interview Tip: </span>
                    {entry.interviewTip}
                  </div>
                )}

                {entry.commonMistake && (
                  <div className="md:col-span-2 rounded-lg border border-rose-500/25 bg-rose-500/8 p-3 text-rose-900 dark:text-rose-100">
                    <span className="font-semibold">Common Mistake: </span>
                    {entry.commonMistake}
                  </div>
                )}
              </div>
            )}

            {/* Follow-up Questions */}
            {entry.followUps && entry.followUps.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-1">
                <div className="text-xs font-semibold text-purple-700 dark:text-purple-300">
                  Likely Interviewer Follow-Ups
                </div>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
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
      {/* Mobile Stage Drawer Trigger */}
      <div className="xl:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 min-w-0"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            Stage {activeStage.order}/{OOPS_STAGES.length}: {activeStage.shortTitle}
          </span>
        </button>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          {progress.masteredIds.length}/{OOPS_QUESTIONS.length} mastered
        </span>
      </div>

      {/* Mobile Stage Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[86vw] max-w-xs h-full bg-white dark:bg-[#090f24] border-r border-slate-200 dark:border-cyan-500/25 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                8 OOPs Interview Stages (140 Q&amp;As)
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close OOPs stages drawer"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-3">{renderStageNav()}</div>
          </aside>
        </div>
      )}

      {/* Left 8-Stage Sidebar (Desktop) */}
      <aside className="hidden xl:block xl:col-span-3">
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-3.5 space-y-3 max-h-[78vh] overflow-y-auto sticky top-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              OOPs Stages (140 Q&amp;As)
            </span>
            <span className="text-xs font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
              {progress.masteredIds.length}/{OOPS_QUESTIONS.length}
            </span>
          </div>
          {renderStageNav()}
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="xl:col-span-9 space-y-4 min-w-0">
        {/* Top Controls & Stage Banner */}
        <div className="rounded-xl border border-slate-200 dark:border-cyan-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-600 dark:text-cyan-400 font-medium tabular-nums">
                {isGlobalSearchActive ? (
                  <span>Global Search Across All 140 OOPs Questions</span>
                ) : (
                  <>
                    <span>Stage {activeStage.order} of 8</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeStage.questionRange}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeStage.focusLabel}</span>
                  </>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white text-balance">
                {isGlobalSearchActive
                  ? `Search Results for "${search.trim()}"`
                  : activeStage.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isGlobalSearchActive
                  ? `${filteredQuestions.length} matching OOPs interview questions across 8 stages`
                  : activeStage.summary}
              </p>
            </div>

            {/* Study Mode Segmented Switch */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={() => setStudyMode('deep')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  studyMode === 'deep'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-cyan-400'
                }`}
              >
                Detailed Explanation
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('quick')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  studyMode === 'quick'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-purple-400'
                }`}
              >
                Quick Revision
              </button>
            </div>
          </div>

          {/* Subsection Tabs when stage has multiple subsections */}
          {!isGlobalSearchActive && activeStage.subsections.length > 1 && (
            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedSubsection('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedSubsection === 'all'
                    ? 'bg-cyan-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                All Subsections ({(OOPS_QUESTIONS_BY_STAGE[activeStage.id] ?? []).length})
              </button>
              {activeStage.subsections.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubsection(sub)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedSubsection === sub
                      ? 'bg-cyan-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          {/* Search & Difficulty / Saved Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all 140 OOPs questions, super, covariant, composition, Q64..."
                aria-label="Search OOPs interview questions"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-9 py-2 min-h-[42px] sm:min-h-0 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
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
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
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
                  { id: 'all', label: 'All' },
                  { id: 'saved', label: `Saved (${progress.bookmarkedIds.length})` },
                  { id: 'unmastered', label: 'Unmastered' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 tabular-nums ${
                    statusFilter === f.id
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

        {/* Question Cards */}
        <div className="space-y-3.5">
          {filteredQuestions.map((entry) => renderQuestionCard(entry))}

          {filteredQuestions.length === 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/90 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No OOPs questions matched your current search or filter criteria.
            </div>
          )}
        </div>

        {/* Stage Quick-Recall Summary Matrices (Stages 6 & 7) */}
        {stageSummaryMatrices.map((matrix) => (
          <section
            key={matrix.id}
            className="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3"
          >
            <div>
              <h3 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white">
                {matrix.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {matrix.subtitle}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    {matrix.headers.map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {matrix.rows.map((row, idx) => (
                    <tr key={idx} className="bg-white dark:bg-[#090f24]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2 leading-relaxed ${
                            cIdx === 0
                              ? 'font-mono font-semibold text-cyan-700 dark:text-cyan-300 whitespace-nowrap'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {/* Prev / Next Stage Footer (sticky on sm+, static on phones to clear floating chat) */}
        {!isGlobalSearchActive && (
          <div className="sm:sticky sm:bottom-3 z-20 rounded-xl border border-slate-200 dark:border-cyan-500/30 bg-white/95 dark:bg-[#090f24]/95 backdrop-blur-md shadow-lg p-2 sm:p-2.5 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
            <button
              type="button"
              disabled={!prevStage}
              onClick={() => prevStage && handleSelectStage(prevStage.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold min-w-0 transition-colors ${
                prevStage
                  ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-cyan-500/50'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {prevStage
                  ? `Prev: ${String(prevStage.order).padStart(2, '0')} ${prevStage.shortTitle}`
                  : 'First Stage'}
              </span>
            </button>

            <span className="hidden sm:inline-block text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 px-2 whitespace-nowrap">
              Stage {activeStage.order} / {OOPS_STAGES.length}
            </span>

            <button
              type="button"
              disabled={!nextStage}
              onClick={() => nextStage && handleSelectStage(nextStage.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2.5 sm:py-2 min-h-[44px] sm:min-h-0 text-xs font-semibold min-w-0 transition-colors ${
                nextStage
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span className="truncate">
                {nextStage
                  ? `Next: ${String(nextStage.order).padStart(2, '0')} ${nextStage.shortTitle}`
                  : 'All 8 Stages Complete'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
