import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { Shuffle, Play } from 'lucide-react';
import {
  SORTING_CODE,
  SORTING_COMPLEXITY,
  generateSortingSteps,
  makeSortItems,
  type SortingAlgorithm,
} from '../../algorithms/sortingEngine';
import type {
  AlgorithmStep,
  AppSettings,
  LinearItem,
  NodeHighlightState,
  PartitionMarker,
  SortingState,
} from '../../types/dsa';
import { generateRandomIntArray, parseNumberArrayInput } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { getHighlightTheme } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface SortingVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  initialAlgorithm?: SortingAlgorithm;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

function SortBar3D({
  value,
  index,
  height,
  targetX,
  highlight,
  isDark,
}: {
  value: number;
  index: number;
  height: number;
  targetX: number;
  highlight: NodeHighlightState;
  isDark: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const theme = getHighlightTheme(highlight, isDark);
  const isHighlighted = highlight !== 'default' && highlight !== 'sorted';
  const baseFloorY = -1.6;

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 12, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, isHighlighted ? 0.35 : 0, 12, delta);
  });

  return (
    <group ref={groupRef} position={[targetX, baseFloorY, 0]}>
      {/* Base plinth */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[0.92, 0.1, 0.92]} />
        <meshStandardMaterial color={isDark ? '#0f172a' : '#94a3b8'} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Main pillar */}
      <mesh position={[0, 0.1 + height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, height, 0.78]} />
        <meshPhysicalMaterial
          color={theme.body}
          metalness={0.45}
          roughness={0.25}
          clearcoat={0.75}
          emissive={theme.emissive}
          emissiveIntensity={theme.emissiveIntensity}
        />
      </mesh>

      {/* Top glowing cap */}
      <mesh position={[0, 0.1 + height + 0.03, 0]}>
        <boxGeometry args={[0.82, 0.06, 0.82]} />
        <meshStandardMaterial
          color={theme.trim}
          emissive={theme.trim}
          emissiveIntensity={isHighlighted ? 0.95 : 0.4}
        />
      </mesh>

      {/* Value label floating on top */}
      <Text
        position={[0, 0.1 + height + 0.34, 0]}
        fontSize={0.28}
        color={theme.text === '#ffffff' ? (isDark ? '#f8fafc' : '#0f172a') : theme.text}
        fontWeight={700}
      >
        {String(value)}
      </Text>

      {/* Index label */}
      <Text position={[0, -0.22, 0.48]} fontSize={0.2} color={isDark ? '#94a3b8' : '#475569'}>
        {`[${index}]`}
      </Text>
    </group>
  );
}

function PartitionRail3D({
  partition,
  spacing,
  offset,
  isDark,
}: {
  partition: PartitionMarker;
  spacing: number;
  offset: number;
  isDark: boolean;
}) {
  const startX = partition.start * spacing - offset;
  const endX = partition.end * spacing - offset;
  const centerX = (startX + endX) / 2;
  const width = Math.max(1.02, endX - startX + 0.98);
  const colorHex =
    partition.color === 'emerald'
      ? '#10b981'
      : partition.color === 'purple'
        ? '#a855f7'
        : partition.color === 'amber'
          ? '#f59e0b'
          : '#06b6d4';

  return (
    <group position={[centerX, -1.96, 0.08]}>
      <mesh receiveShadow>
        <boxGeometry args={[width, 0.08, 1.15]} />
        <meshStandardMaterial
          color={isDark ? '#0f172a' : '#e2e8f0'}
          emissive={colorHex}
          emissiveIntensity={0.42}
          metalness={0.7}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.045, 0.54]}>
        <boxGeometry args={[width, 0.04, 0.06]} />
        <meshStandardMaterial color={colorHex} emissive={colorHex} emissiveIntensity={0.95} />
      </mesh>
      <Text
        position={[0, -0.18, 0.58]}
        fontSize={0.18}
        color={colorHex}
        anchorX="center"
        anchorY="middle"
        fontWeight={700}
      >
        {partition.label}
      </Text>
    </group>
  );
}

const DEFAULT_SORT_ARRAY = [52, 18, 84, 31, 67, 12, 45, 73];

export const SortingVisualizer: React.FC<SortingVisualizerProps> = ({
  isDark,
  settings,
  initialAlgorithm,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [algorithm, setAlgorithm] = useState<SortingAlgorithm>(initialAlgorithm ?? 'bubble');
  const [arrayInput, setArrayInput] = useState(DEFAULT_SORT_ARRAY.join(', '));
  const [baseItems, setBaseItems] = useState<LinearItem[]>(() => makeSortItems(DEFAULT_SORT_ARRAY));
  const [error, setError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<SortingState>[]>(() =>
    generateSortingSteps(makeSortItems(DEFAULT_SORT_ARRAY), initialAlgorithm ?? 'bubble'),
  );

  useEffect(() => {
    if (initialAlgorithm && initialAlgorithm !== algorithm) {
      setAlgorithm(initialAlgorithm);
      const next = generateSortingSteps(baseItems, initialAlgorithm);
      setSteps(next);
      onStepsReady(next.length, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAlgorithm]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const labels: Record<SortingAlgorithm, string> = {
      bubble: 'Bubble Sort',
      selection: 'Selection Sort',
      insertion: 'Insertion Sort',
      merge: 'Merge Sort',
    };
    onInspectorUpdate({
      moduleName: 'Sorting',
      operationName: labels[algorithm],
      code: SORTING_CODE[algorithm],
      complexity: SORTING_COMPLEXITY[algorithm],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      activeCodeLinePseudo: activeStep.codeLinePseudo,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `[${displayState.items.map((x) => x.value).join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, algorithm, currentStepIndex, displayState.items, onInspectorUpdate, onSeekStep, steps]);

  const runSortWith = (items: LinearItem[], algo: SortingAlgorithm, autoPlay: boolean) => {
    const generated = generateSortingSteps(items, algo);
    setAlgorithm(algo);
    setBaseItems(items);
    setSteps(generated);
    onStepsReady(generated.length, autoPlay);
    onOperationExecuted();
  };

  const handleApplyAndRun = () => {
    setError(null);
    const parsed = parseNumberArrayInput(arrayInput, { minLen: 2, maxLen: 12, minVal: 1, maxVal: 999 });
    if (!parsed.valid) {
      setError(parsed.error ?? 'Enter 2 to 12 positive integers.');
      return;
    }
    const fresh = makeSortItems(parsed.values);
    runSortWith(fresh, algorithm, true);
  };

  const handleRandomize = () => {
    setError(null);
    const arr = generateRandomIntArray(8, 10, 95);
    setArrayInput(arr.join(', '));
    const fresh = makeSortItems(arr);
    runSortWith(fresh, algorithm, settings.autoPlayOnRun);
  };

  const handleSelectAlgorithm = (algo: SortingAlgorithm) => {
    setError(null);
    runSortWith(baseItems, algo, false);
  };

  const items = displayState.items;
  const maxVal = useMemo(() => Math.max(1, ...items.map((i) => i.value)), [items]);
  const minVal = useMemo(() => Math.min(0, ...items.map((i) => i.value)), [items]);
  const spacing = 1.15;
  const offset = ((items.length - 1) * spacing) / 2;

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="max-w-full flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['bubble', 'selection', 'insertion', 'merge'] as SortingAlgorithm[]).map((algo) => (
              <button
                key={algo}
                type="button"
                onClick={() => handleSelectAlgorithm(algo)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  algorithm === algo
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {algo} Sort
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>Comparisons: {displayState.comparisons}</span>
            <span>·</span>
            <span>{algorithm === 'merge' ? 'Writes' : 'Swaps'}: {displayState.swaps}</span>
            {displayState.range && (
              <>
                <span>·</span>
                <span className="text-cyan-600 dark:text-cyan-400">
                  Range [{displayState.range[0]}..{displayState.range[1]}]
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:gap-2.5">
          <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px]">
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Input Array (2–12 positive integers)
            </label>
            <input
              type="text"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="button"
            onClick={handleApplyAndRun}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Sort Array
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Randomize
          </button>
        </div>

        {/* Clean visual key */}
        <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="text-amber-500 font-medium">Amber: Comparing</span>
          <span aria-hidden="true">·</span>
          <span className="text-purple-400 font-medium">Purple: Swapping / Write</span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-400 font-medium">Cyan: Active / Partition</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-400 font-medium">Emerald: Sorted</span>
        </div>

        {error && <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 2.35, Math.max(9.8, items.length * 1.15)]}
          cameraTarget={[0, 0.25, 0]}
          gridY={-2.25}
          isEmpty={items.length === 0}
          emptyLabel="Enter numbers above to visualize sorting."
        >
          {/* 3D Partition Rails */}
          {displayState.partitions?.map((p) => (
            <PartitionRail3D
              key={`${p.label}-${p.start}-${p.end}`}
              partition={p}
              spacing={spacing}
              offset={offset}
              isDark={isDark}
            />
          ))}

          {/* Merge Sort Midpoint Divider Plane */}
          {displayState.midIndex !== undefined &&
            displayState.midIndex !== null &&
            displayState.midIndex >= 0 &&
            displayState.midIndex < items.length - 1 && (
              <mesh
                position={[
                  (displayState.midIndex + 0.5) * spacing - offset,
                  0.15,
                  0,
                ]}
              >
                <boxGeometry args={[0.045, 3.6, 1.35]} />
                <meshStandardMaterial
                  color="#f472b6"
                  emissive="#ec4899"
                  emissiveIntensity={0.85}
                  transparent
                  opacity={0.75}
                />
              </mesh>
            )}

          {items.map((item, idx) => {
            const norm = (item.value - minVal) / Math.max(1, maxVal - minVal);
            const h = 0.65 + norm * 3.1;
            return (
              <SortBar3D
                key={item.id}
                value={item.value}
                index={idx}
                height={h}
                targetX={idx * spacing - offset}
                highlight={item.highlight}
                isDark={isDark}
              />
            );
          })}
        </SceneCanvas>
      </div>
    </div>
  );
};
