import React, { useState } from 'react';
import {
  Box,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  GitCompare,
  Play,
} from 'lucide-react';
import { PYTHON_DSA_TOPICS } from '../../data/python/dsaIntegration';
import type { ModuleId } from '../../types/dsa';

interface PythonDsaViewProps {
  onOpenVisualizer: (moduleId: ModuleId, subOp?: string) => void;
  onLoadInPlayground: (title: string, code: string, expectedOutput: string) => void;
}

export const PythonDsaView: React.FC<PythonDsaViewProps> = ({
  onOpenVisualizer,
  onLoadInPlayground,
}) => {
  const [selectedId, setSelectedId] = useState<string>(PYTHON_DSA_TOPICS[0].id);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const active =
    PYTHON_DSA_TOPICS.find((item) => item.id === selectedId) ?? PYTHON_DSA_TOPICS[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Structure Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Box className="w-4.5 h-4.5 text-cyan-500" />
              Python DSA Integration — Connected to All 7 Interactive 3D Visualizers
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect how Python implements core data structures, compare side-by-side with Java, run code in the Python Playground, or launch the 3D scene directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenVisualizer(active.visualizerModuleId, active.visualizerSubOp)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white px-3.5 py-2 text-xs font-semibold shadow-sm whitespace-nowrap"
          >
            <Box className="w-4 h-4" />
            Launch 3D Visualizer
          </button>
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 pb-0.5 sm:pb-0">
          {PYTHON_DSA_TOPICS.map((topic) => {
            const isSelected = topic.id === active.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedId(topic.id);
                  setShowSolution(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500/40'
                }`}
              >
                {topic.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main DSA Explanation & Side-by-Side Python vs Java */}
      <div className="rounded-xl border border-slate-200 dark:border-emerald-500/20 bg-white/95 dark:bg-[#090f24]/90 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              {active.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {active.tagline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums">
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2.5 py-1">
              {active.timeComplexity}
            </span>
            <span className="rounded-md border border-purple-500/30 bg-purple-500/10 text-purple-700 dark:text-purple-300 px-2.5 py-1">
              Space {active.spaceComplexity}
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {active.howPythonImplementsIt}
        </p>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
            Step-by-Step Mechanics
          </h4>
          <ol className="space-y-1.5 list-decimal pl-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {active.stepByStepExplanation.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
        </div>

        {/* Python vs Java Side-by-Side Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                Python Implementation
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('dsa-py', active.pythonCode)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-200"
                >
                  {copiedKey === 'dsa-py' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === 'dsa-py' ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onLoadInPlayground(active.title, active.pythonCode, active.expectedOutput)
                  }
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 text-[11px] font-semibold"
                >
                  <Play className="w-3 h-3" />
                  Run Python
                </button>
              </div>
            </div>
            <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto">
              {active.pythonCode}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
                <GitCompare className="w-3.5 h-3.5" />
                Java Comparison Equivalent
              </span>
              <button
                type="button"
                onClick={() => handleCopy('dsa-java', active.javaComparisonCode)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-200"
              >
                {copiedKey === 'dsa-java' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {copiedKey === 'dsa-java' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-3.5 bg-slate-950 font-mono text-xs text-slate-100 overflow-x-auto">
              {active.javaComparisonCode}
            </pre>
          </div>
        </div>

        <div className="rounded-lg bg-slate-900 text-emerald-300 p-3 font-mono text-xs whitespace-pre-wrap">
          Expected Python Output:{'\n'}
          {active.expectedOutput}
        </div>

        {/* Coding Challenge */}
        <div className="rounded-xl border border-purple-500/25 bg-purple-500/5 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Hands-On Python DSA Challenge
              </div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {active.challenge.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {active.challenge.prompt}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onLoadInPlayground(
                    `Challenge: ${active.challenge.title}`,
                    active.challenge.starterCode,
                    '',
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                Try Starter in Playground
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {showSolution ? 'Hide Solution' : 'Reveal Solution'}
                {showSolution ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <pre className="rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-slate-100 overflow-x-auto">
            {showSolution ? active.challenge.solutionCode : active.challenge.starterCode}
          </pre>
        </div>
      </div>
    </div>
  );
};
