import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import type { CodingPlatformName, CodingProblem } from '../../types/problems';

interface ProblemDetailModalProps {
  problem: CodingProblem | null;
  isSolved: boolean;
  isBookmarked: boolean;
  onClose: () => void;
  onToggleSolved: (problemId: string) => void;
  onToggleBookmark: (problemId: string) => void;
  onOpenNote: (noteId: string) => void;
}

const DIFF_CLASS: Record<CodingProblem['difficulty'], string> = {
  Easy: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30',
  Hard: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

const PLATFORM_STYLE: Record<CodingPlatformName, string> = {
  LeetCode: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20',
  GeeksforGeeks: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20',
  CodeChef: 'border-orange-500/35 bg-orange-500/10 text-orange-700 dark:text-orange-300 hover:bg-orange-500/20',
  HackerRank: 'border-green-500/35 bg-green-500/10 text-green-700 dark:text-green-300 hover:bg-green-500/20',
  Codeforces: 'border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20',
  InterviewBit: 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20',
};

export const ProblemDetailModal: React.FC<ProblemDetailModalProps> = ({
  problem,
  isSolved,
  isBookmarked,
  onClose,
  onToggleSolved,
  onToggleBookmark,
  onOpenNote,
}) => {
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [codeLang, setCodeLang] = useState<'java' | 'python'>('java');
  const [copied, setCopied] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiHint, setAiHint] = useState<{ hint: string; guidingQuestion: string } | null>(null);
  const activeProblemIdRef = useRef<string | null>(problem?.id ?? null);
  activeProblemIdRef.current = problem?.id ?? null;
  const hintAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    hintAbortRef.current?.abort();
    setAiLoading(false);
    setRevealedHints(0);
    setShowSolution(false);
    setCopied(false);
    setAiError(null);
    setAiHint(null);
    return () => {
      hintAbortRef.current?.abort();
    };
  }, [problem?.id]);

  useEffect(() => {
    if (!problem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [problem, onClose]);

  if (!problem) return null;

  const activeCode = codeLang === 'java' ? problem.javaCode : problem.pythonCode;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRequestAiHint = async () => {
    const reqProblemId = problem.id;
    hintAbortRef.current?.abort();
    const controller = new AbortController();
    hintAbortRef.current = controller;

    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module: problem.topicTitle,
          topic: `${problem.title} (${problem.pattern})`,
          problemText: problem.statement,
          previousHints: problem.hints.slice(0, revealedHints),
        }),
        signal: controller.signal,
      });
      const raw = await resp.text();
      let json: {
        hint?: string;
        guidingQuestion?: string;
        error?: string;
      } = {};
      try {
        json = raw ? (JSON.parse(raw) as typeof json) : {};
      } catch {
        json = {};
      }
      if (controller.signal.aborted || activeProblemIdRef.current !== reqProblemId) return;

      if (!resp.ok || !json.hint) {
        setAiError(json.error ?? `Could not fetch AI hint right now (HTTP ${resp.status}).`);
      } else {
        setAiHint({
          hint: json.hint,
          guidingQuestion: json.guidingQuestion ?? '',
        });
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      if (controller.signal.aborted || activeProblemIdRef.current !== reqProblemId) return;
      setAiError('Network error while requesting AI hint.');
    } finally {
      if (hintAbortRef.current === controller) {
        hintAbortRef.current = null;
        setAiLoading(false);
      }
    }
  };

  return (
    <div
      className="anim-page-enter fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="problem-modal-title"
    >
      <div
        className="anim-scale-in w-full max-w-4xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-[#090f24] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 shrink-0">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                {problem.topicTitle}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400">{problem.pattern}</span>
              <span className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${DIFF_CLASS[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
            </div>
            <h2
              id="problem-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              {problem.title}
            </h2>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSolved(problem.id)}
              className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isSolved
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500/50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isSolved ? 'Solved' : 'Mark Solved'}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(problem.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
              className={`min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 rounded-lg border transition-colors ${
                isBookmarked
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-amber-500'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close problem details"
              className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 sm:space-y-5">
          {/* Multi-Platform Practice Links */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Practice on Coding Platforms
            </div>
            <div className="flex flex-wrap gap-2">
              {problem.platforms.map((p) => (
                <a
                  key={`${problem.id}-${p.name}-${p.code}`}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${PLATFORM_STYLE[p.name]}`}
                >
                  <span>{p.name}</span>
                  <span className="opacity-75 font-mono text-[11px]">({p.code})</span>
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>
              ))}
            </div>
          </div>

          {/* Company Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
              Frequently Asked At:
            </span>
            {problem.companies.map((c) => (
              <span
                key={c}
                className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-[11px] font-medium text-slate-700 dark:text-slate-200"
              >
                {c}
              </span>
            ))}
          </div>

          {/* Problem Statement */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Problem Statement
            </h3>
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
              {problem.statement}
            </p>

            {/* Examples */}
            <div className="space-y-2 pt-1">
              {problem.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] p-3 font-mono text-xs space-y-1 overflow-x-auto"
                >
                  <div className="break-words">
                    <span className="text-cyan-600 dark:text-cyan-400 font-semibold">Input: </span>
                    <span className="text-slate-800 dark:text-slate-200">{ex.input}</span>
                  </div>
                  <div className="break-words">
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Output: </span>
                    <span className="text-slate-800 dark:text-slate-200">{ex.output}</span>
                  </div>
                  {ex.explanation && (
                    <div className="text-slate-500 dark:text-slate-400 font-sans pt-0.5 break-words">
                      {ex.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div className="pt-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Constraints
              </div>
              <ul className="flex flex-wrap gap-2">
                {problem.constraints.map((c, idx) => (
                  <li
                    key={idx}
                    className="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Progressive Hints & AI Tutor */}
          <section className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Lightbulb className="w-4 h-4" />
                Progressive Hints ({revealedHints} / {problem.hints.length})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {revealedHints < problem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((h) => Math.min(problem.hints.length, h + 1))}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200 hover:bg-amber-500/20"
                  >
                    Show Hint {revealedHints + 1}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRequestAiHint}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Ask AI Socratic Hint
                </button>
              </div>
            </div>

            {revealedHints > 0 && (
              <ul className="space-y-2">
                {problem.hints.slice(0, revealedHints).map((hint, idx) => (
                  <li
                    key={idx}
                    className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-slate-900/60 border border-amber-500/20 rounded-lg px-3 py-2"
                  >
                    <span className="font-semibold text-amber-600 dark:text-amber-400 mr-1.5">
                      Hint {idx + 1}:
                    </span>
                    {hint}
                  </li>
                ))}
              </ul>
            )}

            {aiError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{aiError}</p>
            )}

            {aiHint && (
              <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-3 space-y-1 text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                <div className="font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Tutor Guidance
                </div>
                <p>{aiHint.hint}</p>
                {aiHint.guidingQuestion && (
                  <p className="text-xs text-purple-700 dark:text-purple-300 italic">
                    Check yourself: {aiHint.guidingQuestion}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Optimal Solution & Complexity */}
          <section className="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-slate-50/70 dark:bg-slate-900/40 overflow-hidden">
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white">
                <Code2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                Optimal Approach &amp; Reference Code
              </div>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
              >
                {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showSolution ? 'Hide Solution' : 'Reveal Approach & Code'}
              </button>
            </div>

            {showSolution && (
              <div className="p-4 space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {problem.approach}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] px-3 py-2">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Time Complexity</div>
                      <div className="font-mono text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                        {problem.timeComplexity}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b1a] px-3 py-2">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Space Complexity</div>
                      <div className="font-mono text-sm font-semibold text-purple-600 dark:text-purple-400">
                        {problem.spaceComplexity}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-[#060a17]">
                  <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-800">
                      <button
                        type="button"
                        onClick={() => setCodeLang('java')}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                          codeLang === 'java'
                            ? 'bg-cyan-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Java
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeLang('python')}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                          codeLang === 'python'
                            ? 'bg-cyan-600 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Python
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : 'Copy Code'}
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
                    <code>{activeCode}</code>
                  </pre>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer Connections */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070b1a] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenNote(problem.relatedNoteId);
              }}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Read Concept Notes
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] sm:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
