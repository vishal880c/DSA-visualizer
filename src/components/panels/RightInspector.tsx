import React, { useEffect, useState } from 'react';
import { Code2, Activity, Sparkles, X } from 'lucide-react';
import type { CodeBlock, CodeLanguage, ComplexityInfo } from '../../types/dsa';
import { AiTutorPanel } from './AiTutorPanel';

export type InspectorTab = 'code' | 'complexity' | 'ai';

export interface InspectorPayload {
  moduleName: string;
  operationName: string;
  code: CodeBlock;
  complexity: ComplexityInfo;
  activeCodeLineJava: number;
  activeCodeLinePython: number;
  activeCodeLinePseudo?: number;
  stepDescription: string;
  stepExplanation: string;
  dataStateSummary: string;
  steps: Array<{ id: number; description: string }>;
  currentStepIndex: number;
  onSelectStep: (idx: number) => void;
}

interface RightInspectorProps {
  payload: InspectorPayload;
  language: CodeLanguage;
  onLanguageChange: (lang: CodeLanguage) => void;
  onQuizAnswered: (isCorrect: boolean) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  requestedTab?: InspectorTab;
  requestedTabSeq?: number;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  payload,
  language,
  onLanguageChange,
  onQuizAnswered,
  mobileOpen,
  onCloseMobile,
  requestedTab,
  requestedTabSeq,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('code');

  useEffect(() => {
    if (requestedTab && requestedTabSeq) {
      setActiveTab(requestedTab);
    }
  }, [requestedTab, requestedTabSeq]);

  const lines = language === 'java' ? payload.code.java : payload.code.python;
  const activeLine = language === 'java' ? payload.activeCodeLineJava : payload.activeCodeLinePython;

  const content = (
    <div className="flex flex-col h-full bg-white dark:bg-[#070b1a]">
      {/* Tab bar */}
      <div className="px-3 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex-1">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'code'
                ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Code
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('complexity')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'complexity'
                ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Steps
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ai')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'ai'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Tutor
          </button>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close inspector panel"
          className="xl:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Live Step Summary */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-medium text-cyan-600 dark:text-cyan-400">
            {payload.moduleName} · {payload.operationName}
          </span>
          <span className="font-mono tabular-nums">
            Time {payload.complexity.average} · Space {payload.complexity.space}
          </span>
        </div>
        <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-white">
          {payload.stepDescription}
        </p>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {payload.stepExplanation}
        </p>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'code' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Synchronized Implementation
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700/80 p-0.5 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => onLanguageChange('java')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    language === 'java'
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Java
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('python')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    language === 'python'
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Python
                </button>
              </div>
            </div>

            <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-3 overflow-x-auto text-xs font-mono leading-relaxed">
              {lines.map((line, idx) => {
                const lineNum = idx + 1;
                const isActive = lineNum === activeLine;
                return (
                  <div
                    key={lineNum}
                    className={`flex items-start gap-3 px-2 py-0.5 rounded transition-colors ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                        : 'text-slate-300'
                    }`}
                  >
                    <span className="w-4 shrink-0 select-none text-right text-slate-500 tabular-nums">
                      {lineNum}
                    </span>
                    <code className="whitespace-pre">{line}</code>
                  </div>
                );
              })}
            </pre>

            {payload.code.pseudocode && payload.code.pseudocode.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Synchronized Pseudocode
                </div>
                <pre className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950/90 text-slate-300 p-2.5 overflow-x-auto text-[11px] font-mono leading-relaxed">
                  {payload.code.pseudocode.map((line, idx) => {
                    const lineNum = idx + 1;
                    const isActive = lineNum === payload.activeCodeLinePseudo;
                    return (
                      <div
                        key={lineNum}
                        className={`flex items-start gap-2.5 px-2 py-0.5 rounded transition-colors ${
                          isActive
                            ? 'bg-purple-500/20 text-purple-200 ring-1 ring-purple-500/40'
                            : 'text-slate-400'
                        }`}
                      >
                        <span className="w-3.5 shrink-0 select-none text-right text-slate-500 tabular-nums">
                          {lineNum}
                        </span>
                        <code className="whitespace-pre">{line}</code>
                      </div>
                    );
                  })}
                </pre>
              </div>
            )}

            {/* Complexity Matrix */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Complexity Profile
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Best</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {payload.complexity.best}
                  </span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Average</span>
                  <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                    {payload.complexity.average}
                  </span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Worst</span>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                    {payload.complexity.worst}
                  </span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Space</span>
                  <span className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                    {payload.complexity.space}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {payload.complexity.summary}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'complexity' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">
                Execution Trace
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {payload.steps.length} step{payload.steps.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="space-y-1.5">
              {payload.steps.map((s, idx) => {
                const isCurr = idx === payload.currentStepIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => payload.onSelectStep(idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-start gap-2.5 ${
                      isCurr
                        ? 'border-cyan-500/60 bg-cyan-500/12 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="font-mono tabular-nums text-[11px] text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-snug">{s.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <AiTutorPanel
            moduleName={payload.moduleName}
            operationName={payload.operationName}
            stepDescription={payload.stepDescription}
            stepExplanation={payload.stepExplanation}
            dataStateSummary={payload.dataStateSummary}
            code={payload.code}
            language={language}
            activeCodeLineJava={payload.activeCodeLineJava}
            activeCodeLinePython={payload.activeCodeLinePython}
            complexity={payload.complexity}
            steps={payload.steps}
            currentStepIndex={payload.currentStepIndex}
            onSelectStep={payload.onSelectStep}
            onQuizAnswered={onQuizAnswered}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden xl:flex xl:flex-col shrink-0 border-l border-slate-200 dark:border-slate-800/90 overflow-hidden transition-[width] duration-200 ${
          activeTab === 'ai' ? 'xl:w-[430px]' : 'xl:w-[390px]'
        }`}
      >
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex justify-end">
          <div className="fixed inset-0 bg-black/60" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative z-10 w-full max-w-[94vw] sm:max-w-[440px] h-full border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
