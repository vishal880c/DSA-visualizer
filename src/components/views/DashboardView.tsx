import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Boxes,
  Layers,
  ArrowRightLeft,
  GitCommitHorizontal,
  Network,
  BarChart3,
  Search,
  Play,
  Code2,
} from 'lucide-react';
import {
  ARRAY_CODE,
  ARRAY_COMPLEXITY,
  generateArrayInsertSteps,
  generateArraySearchSteps,
  makeArrayItems,
  type ArrayOperation,
} from '../../algorithms/arrayEngine';
import { MODULE_CARDS } from '../../data/catalog';
import type { AlgorithmStep, AppSettings, ArrayState, LearningStats, ModuleId } from '../../types/dsa';
import { ModuleCard } from '../dashboard/ModuleCard';
import { ComplexityMatrix } from '../dashboard/ComplexityMatrix';
import { SceneCanvas } from '../three/SceneCanvas';
import { DsaBlock3D, PointerMarker3D } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface DashboardViewProps {
  isDark: boolean;
  settings: AppSettings;
  onSelectModule: (id: ModuleId) => void;
  stats: LearningStats;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOpenMobileInspector: () => void;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  arrays: Boxes,
  stack: Layers,
  queue: ArrowRightLeft,
  'linked-list': GitCommitHorizontal,
  trees: Network,
  sorting: BarChart3,
  searching: Search,
};

const DEMO_VALUES = [14, 28, 9, 42, 17];

export const DashboardView: React.FC<DashboardViewProps> = ({
  isDark,
  settings,
  onSelectModule,
  stats,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOpenMobileInspector,
}) => {
  const [demoOp, setDemoOp] = useState<'insert' | 'search'>('insert');

  const steps: AlgorithmStep<ArrayState>[] = useMemo(() => {
    const base = makeArrayItems(DEMO_VALUES);
    return demoOp === 'insert'
      ? generateArrayInsertSteps(base, 2, 35)
      : generateArraySearchSteps(base, 42);
  }, [demoOp]);

  useEffect(() => {
    onStepsReady(steps.length, false);
  }, [steps.length, onStepsReady]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const opKey: ArrayOperation = demoOp;
    onInspectorUpdate({
      moduleName: 'Dashboard Preview · Array',
      operationName: demoOp === 'insert' ? 'Insert 35 at [2]' : 'Search for 42',
      code: ARRAY_CODE[opKey],
      complexity: ARRAY_COMPLEXITY[opKey],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `[${displayState.items.map((x) => x.value).join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, demoOp, displayState.items, onInspectorUpdate, onSeekStep, steps]);

  const items = displayState.items;
  const spacing = 1.5;
  const offset = ((items.length - 1) * spacing) / 2;

  return (
    <div className="h-full overflow-y-auto p-3.5 sm:p-5 lg:p-6 space-y-5 sm:space-y-6">
      {/* Hero Banner */}
      <section className="relative rounded-2xl border border-slate-200 dark:border-cyan-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 lg:p-7 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
              Interactive 3D Workspace · Java &amp; Python Step Sync · AI Tutor
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              Master Data Structures &amp; Algorithms in 3D Space
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Execute real algorithm steps on custom inputs, inspect pointers and swaps in interactive Three.js scenes, and trace synchronized Java and Python lines in real time.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectModule('arrays')}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_24px_rgba(6,182,212,0.28)] transition-colors whitespace-nowrap"
            >
              Open Full Array Lab
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('notes')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 transition-colors whitespace-nowrap"
            >
              Learning Notes
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('placement')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
            >
              Placement MCQs
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('problems')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap"
            >
              Problems (128)
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('java-course')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 transition-colors whitespace-nowrap"
            >
              Java Course (25)
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('python-course')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-teal-500/40 bg-teal-500/10 text-teal-700 dark:text-teal-300 hover:bg-teal-500/20 transition-colors whitespace-nowrap"
            >
              Python Course (30)
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('chatbot')}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
            >
              AI Chatbot
            </button>
            <button
              type="button"
              onClick={() => onSelectModule('sorting')}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              Explore Sorting
            </button>
          </div>
        </div>

        {/* 4-column metric strip */}
        <div className="relative mt-5 pt-5 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Interactive Modules</div>
            <div className="mt-1 text-base sm:text-xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
              7 Visualizers
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Code Synchronization</div>
            <div className="mt-1 text-base sm:text-xl font-display font-bold text-slate-900 dark:text-white">
              Java &amp; Python
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Operations Executed</div>
            <div className="mt-1 text-base sm:text-xl font-display font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
              {stats.operationsRun}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Modules Explored</div>
            <div className="mt-1 text-base sm:text-xl font-display font-bold tabular-nums text-purple-600 dark:text-purple-400">
              {stats.modulesExplored.length} / 7
            </div>
          </div>
        </div>
      </section>

      {/* Live Featured 3D Visualization Workspace (Synced with Right Code Panel & Bottom Controls) */}
      <section className="rounded-2xl border border-slate-200 dark:border-blue-500/25 bg-white/95 dark:bg-[#090f24]/90 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Live 3D Visualization Workspace
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Preview synchronized 3D animation, code lines, and playback controls right here—or launch any module below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDemoOp('insert')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  demoOp === 'insert'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Array Insert Demo
              </button>
              <button
                type="button"
                onClick={() => setDemoOp('search')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  demoOp === 'search'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Linear Search Demo
              </button>
            </div>

            <button
              type="button"
              onClick={() => onStepsReady(steps.length, true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run Preview
            </button>

            <button
              type="button"
              onClick={onOpenMobileInspector}
              className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-cyan-600 dark:text-cyan-300"
            >
              <Code2 className="w-3.5 h-3.5" />
              Code Panel
            </button>
          </div>
        </div>

        <div className="h-[260px] sm:h-[360px] w-full">
          <SceneCanvas
            isDark={isDark}
            showGrid={settings.showGrid}
            showReflections={settings.showReflections}
            cameraPosition={[0, 2.2, 9.2]}
            cameraTarget={[0, 0, 0]}
            gridY={-1.2}
          >
            {items.length > 0 && (
              <mesh position={[0, -0.78, 0]} receiveShadow>
                <boxGeometry args={[items.length * spacing + 0.6, 0.14, 1.55]} />
                <meshStandardMaterial
                  color={isDark ? '#0f172a' : '#cbd5e1'}
                  metalness={0.7}
                  roughness={0.35}
                />
              </mesh>
            )}

            {items.map((item, idx) => (
              <DsaBlock3D
                key={item.id}
                value={item.value}
                indexLabel={`[${idx}]`}
                targetPosition={[idx * spacing - offset, 0, 0]}
                highlight={item.highlight}
                isDark={isDark}
              />
            ))}

            {displayState.pointers.map((ptr) => {
              const x = ptr.index * spacing - offset;
              const colorHex =
                ptr.color === 'emerald'
                  ? '#34d399'
                  : ptr.color === 'amber'
                    ? '#fbbf24'
                    : ptr.color === 'rose'
                      ? '#fb7185'
                      : ptr.color === 'purple'
                        ? '#c084fc'
                        : '#22d3ee';
              return (
                <PointerMarker3D
                  key={`${ptr.label}-${ptr.index}`}
                  label={ptr.label}
                  targetPosition={[x, 1.38, 0]}
                  color={colorHex}
                />
              );
            })}
          </SceneCanvas>
        </div>
      </section>

      {/* Module Cards Grid */}
      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Visualizer Modules
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tap any module card to open its full 3D lab
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MODULE_CARDS.map((card, index) => (
            <ModuleCard
              key={card.id}
              card={card}
              icon={ICONS[card.id] ?? Boxes}
              explored={stats.modulesExplored.includes(card.id)}
              index={index}
              onSelect={() => onSelectModule(card.id)}
            />
          ))}
        </div>
      </section>

      <ComplexityMatrix />

      <footer className="pt-2 pb-4 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        made by <span className="text-cyan-600 dark:text-cyan-400">@vishal</span>😁
      </footer>
    </div>
  );
};
