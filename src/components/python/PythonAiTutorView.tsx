import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import { PYTHON_MODULES } from '../../data/python/meta';
import type { PythonTutorMode, PythonTutorResponse } from '../../types/python';

interface PythonAiTutorViewProps {
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
}

const TUTOR_MODES: Array<{ id: PythonTutorMode; label: string; hint: string }> = [
  { id: 'explain_concept', label: 'Explain Concept', hint: 'Clear explanation + analogy + runnable example' },
  { id: 'explain_code', label: 'Explain My Code', hint: 'Paste Python code for a line-by-line walkthrough' },
  { id: 'debug_error', label: 'Debug Traceback', hint: 'Paste code and Python error for diagnosis & fix' },
  { id: 'generate_example', label: 'Generate Example', hint: 'Request a practical Python 3 script for this topic' },
  { id: 'coding_hint', label: 'Socratic Hint', hint: 'Get guided problem-solving hints without full spoilers' },
  { id: 'practice_question', label: 'Practice Challenge', hint: 'Generate a fresh coding problem + starter template' },
  { id: 'compare_java_python', label: 'Compare Java vs Python', hint: 'Side-by-side translation and idiom comparison' },
];

export const PythonAiTutorView: React.FC<PythonAiTutorViewProps> = ({
  onLoadInPlayground,
}) => {
  const [mode, setMode] = useState<PythonTutorMode>('explain_concept');
  const [topic, setTopic] = useState<string>(PYTHON_MODULES[0].title);
  const [difficulty, setDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [question, setQuestion] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [reply, setReply] = useState<PythonTutorResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch('/api/python/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          topic,
          difficulty,
          question,
          code,
          errorText,
        }),
        signal: controller.signal,
      });
      const raw = await res.text();
      let data: Partial<PythonTutorResponse> & { error?: string } = {};
      try {
        data = raw ? (JSON.parse(raw) as typeof data) : {};
      } catch {
        data = {};
      }
      if (controller.signal.aborted) return;

      if (!res.ok) {
        setApiError(data.error ?? `Failed to reach AI Python Tutor (HTTP ${res.status}).`);
      } else if (!data.title) {
        setApiError('Received an unexpected response from AI Python Tutor.');
      } else {
        setReply(data as PythonTutorResponse);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setApiError('Network error while contacting /api/python/tutor.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleCopySnippet = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const selectedModeMeta = TUTOR_MODES.find((m) => m.id === mode) ?? TUTOR_MODES[0];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Prompt Builder */}
      <form
        onSubmit={handleAskTutor}
        className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
              AI Python Tutor (Gemini Powered)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedModeMeta.hint}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tutor Mode
          </label>
          <div className="flex flex-wrap gap-1.5">
            {TUTOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`min-h-[40px] sm:min-h-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  mode === m.id
                    ? 'bg-purple-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-500/40'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Python Module Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Select Python topic for AI Tutor"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              {PYTHON_MODULES.map((m) => (
                <option key={m.id} value={m.title}>
                  M{m.order}: {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Depth Level
            </label>
            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'beginner' | 'intermediate' | 'advanced')
              }
              aria-label="Select depth level"
              className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-base sm:text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            Question / Prompt
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={3}
            placeholder="e.g., How does a closure capture variables across nested functions?"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-purple-500"
          />
        </div>

        {(mode === 'explain_code' || mode === 'debug_error' || mode === 'coding_hint' || mode === 'compare_java_python') && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Python Code (Optional / Required for Explain Code)
            </label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={5}
              spellCheck={false}
              placeholder="Paste your Python code here..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 px-3 py-2 font-mono text-base sm:text-xs text-slate-100 focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        {mode === 'debug_error' && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Error Message / Traceback
            </label>
            <textarea
              value={errorText}
              onChange={(e) => setErrorText(e.target.value)}
              rows={3}
              spellCheck={false}
              placeholder="e.g., TypeError: 'int' object is not subscriptable"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 px-3 py-2 font-mono text-base sm:text-xs text-rose-300 focus:outline-none focus:border-purple-500"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-60 text-white px-4 py-2.5 text-xs font-semibold"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'Thinking with Gemini...' : 'Ask AI Python Tutor'}
        </button>
      </form>

      {/* Response Panel */}
      <div className="xl:col-span-7 rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
        {apiError && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        {!reply && !apiError && (
          <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 space-y-2">
            <Bot className="w-10 h-10 text-purple-500/70" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
              Ready to Teach Python 1-on-1
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
              Choose a mode on the left — explain a tough topic, debug a traceback, get Socratic hints, or compare Python and Java equivalents, then run generated snippets directly in the live Playground.
            </p>
          </div>
        )}

        {reply && (
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {reply.mode.replace(/_/g, ' ')}
              </div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mt-0.5">
                {reply.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                {reply.explanation}
              </p>
            </div>

            {reply.stepByStepBreakdown.length > 0 && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
                <div className="text-xs font-semibold text-slate-800 dark:text-white mb-2">
                  Step-by-Step Breakdown
                </div>
                <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {reply.stepByStepBreakdown.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {reply.codeSnippet && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
                  <span>Python Code</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopySnippet(reply.codeSnippet)}
                      className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onLoadInPlayground(
                          reply.title,
                          reply.codeSnippet,
                          reply.expectedOutput,
                        )
                      }
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold"
                    >
                      <Play className="w-3 h-3" />
                      Run in Playground
                    </button>
                  </div>
                </div>
                <pre className="p-3.5 font-mono text-xs text-slate-100 overflow-x-auto">
                  {reply.codeSnippet}
                </pre>
              </div>
            )}

            {reply.javaComparison && (
              <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 text-[11px] font-semibold text-cyan-400">
                  Java Equivalent Comparison
                </div>
                <pre className="p-3.5 font-mono text-xs text-slate-100 overflow-x-auto">
                  {reply.javaComparison}
                </pre>
              </div>
            )}

            {reply.expectedOutput && (
              <div className="rounded-lg bg-slate-900 text-emerald-300 p-3 font-mono text-xs whitespace-pre-wrap">
                Expected Output:{'\n'}
                {reply.expectedOutput}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-800 dark:text-emerald-200">
                <span className="font-semibold">Best Practice Tip: </span>
                {reply.bestPracticeTip}
              </div>
              <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-3 text-purple-800 dark:text-purple-200">
                <span className="font-semibold">Try Next: </span>
                {reply.followUpQuestion}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
