import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import type {
  CompanyTag,
  McqDifficulty,
  McqTopicId,
  PlacementMcq,
  VisualizerRef,
} from '../../types/mcq';
import { COMPANY_FILTERS, MCQ_TOPICS } from '../../data/mcq/meta';
import { loadAllTopics, loadTopicQuestions } from '../../data/mcq/loader';
import { McqFormattedText } from './McqFormattedText';

interface McqQuestionExplorerProps {
  bookmarkedIds: string[];
  completedIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onOpenNote: (noteId: string) => void;
  onOpenVisualizer: (ref: VisualizerRef) => void;
  onExplainWithAi: (question: PlacementMcq) => void;
  onPracticeSimilar: (question: PlacementMcq) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const PAGE_SIZE = 15;

export const McqQuestionExplorer: React.FC<McqQuestionExplorerProps> = ({
  bookmarkedIds,
  completedIds,
  onToggleBookmark,
  onOpenNote,
  onOpenVisualizer,
  onExplainWithAi,
  onPracticeSimilar,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<'all' | McqTopicId>('dsa-fundamentals');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | McqDifficulty>('all');
  const [selectedCompany, setSelectedCompany] = useState<'all' | CompanyTag>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const [questionsPool, setQuestionsPool] = useState<PlacementMcq[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const bookmarkSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setLoadProgress(null);
      try {
        if (selectedTopic === 'all') {
          const all = await loadAllTopics((loaded, total) => {
            if (!cancelled) setLoadProgress({ loaded, total });
          });
          if (!cancelled) setQuestionsPool(all);
        } else {
          const topicQs = await loadTopicQuestions(selectedTopic);
          if (!cancelled) setQuestionsPool(topicQs);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadProgress(null);
        }
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [selectedTopic]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return questionsPool.filter((item) => {
      if (selectedDifficulty !== 'all' && item.difficulty !== selectedDifficulty) return false;
      if (selectedCompany !== 'all' && !item.companyTags.includes(selectedCompany)) return false;
      if (qLower) {
        const hay = `${item.id} ${item.subtopic} ${item.question} ${item.options.join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [questionsPool, selectedDifficulty, selectedCompany, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [selectedTopic, selectedDifficulty, selectedCompany, query]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Pattern Disclaimer */}
      <div className="p-3.5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-semibold text-cyan-700 dark:text-cyan-300">
          Placement Question Bank Note:{' '}
        </span>
        All 1,600 questions (100 per topic across 16 topics: 40 Easy, 35 Medium, 25 Hard) are
        original practice questions inspired by common placement and technical interview patterns —
        never official company or verified previous-year questions.
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white/85 dark:bg-[#0b1124]/85 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Topic
          </label>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value as 'all' | McqTopicId)}
            aria-label="Filter by topic"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="all">All 16 Topics (1,600 MCQs)</option>
            {MCQ_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.order}. {t.title} (100)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Difficulty
          </label>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value as 'all' | McqDifficulty)}
            aria-label="Filter by difficulty"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Company-Style Pattern
          </label>
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value as 'all' | CompanyTag)}
            aria-label="Filter by company pattern"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100"
          >
            <option value="all">All Company Patterns</option>
            {COMPANY_FILTERS.map((c) => (
              <option key={c.tag} value={c.tag}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Search Prompt / Subtopic
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Kadane, BST, recurrence..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        {loading ? (
          <span className="inline-flex items-center gap-2 text-cyan-600 dark:text-cyan-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            {loadProgress
              ? `Loading question modules (${loadProgress.loaded}/${loadProgress.total})...`
              : 'Loading topic questions...'}
          </span>
        ) : (
          <span className="tabular-nums">
            Showing {pageItems.length} of {filtered.length} matching questions
          </span>
        )}

        {totalPages > 1 && (
          <div className="flex items-center gap-2 tabular-nums">
            <span>
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Cards List */}
      {!loading && pageItems.length === 0 && (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-[#0b1124]/75 text-center text-xs text-slate-500 dark:text-slate-400">
          No questions matched your current filter combination.
        </div>
      )}

      <div className="space-y-3">
        {pageItems.map((q) => {
          const isRevealed = Boolean(revealedIds[q.id]);
          const isBookmarked = bookmarkSet.has(q.id);
          const isSolved = completedSet.has(q.id);

          return (
            <article
              key={q.id}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b1124]/85 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 font-semibold">
                    {q.id}
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {q.topicTitle} · {q.subtopic}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize ${
                      q.difficulty === 'easy'
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : q.difficulty === 'medium'
                          ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {q.difficulty}
                  </span>
                  {isSolved && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
                      <CheckCircle2 className="w-3 h-3" />
                      Practiced
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                      isBookmarked
                        ? 'border-purple-500/60 bg-purple-500/15 text-purple-700 dark:text-purple-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-500/40'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {isBookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>

              <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                <McqFormattedText text={q.question} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.correctIndex;
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-2 rounded-xl border flex items-start gap-2 ${
                        isRevealed && isCorrect
                          ? 'border-emerald-500/60 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-medium'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-semibold shrink-0">
                        {OPTION_LETTERS[idx]})
                      </span>
                      <McqFormattedText text={opt} />
                    </div>
                  );
                })}
              </div>

              {isRevealed && (
                <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/8 text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-1">
                  <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Answer: {OPTION_LETTERS[q.correctIndex]} — Explanation
                  </div>
                  <McqFormattedText text={q.explanation} />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {q.companyTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide Answer
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-500" />
                        Reveal Answer
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenNote(q.relatedNoteId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
                    Notes
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenVisualizer(q.relatedVisualizer)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20"
                  >
                    <Boxes className="w-3.5 h-3.5" />
                    Visualize
                  </button>

                  <button
                    type="button"
                    onClick={() => onExplainWithAi(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 text-xs font-medium text-purple-700 dark:text-purple-300 hover:bg-purple-500/20"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Explain
                  </button>

                  <button
                    type="button"
                    onClick={() => onPracticeSimilar(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Similar
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
