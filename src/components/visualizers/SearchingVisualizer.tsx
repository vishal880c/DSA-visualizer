import React, { useEffect, useState } from 'react';
import { Text } from '@react-three/drei';
import { Search as SearchIcon, ArrowUpDown, Shuffle } from 'lucide-react';
import {
  SEARCHING_CODE,
  SEARCHING_COMPLEXITY,
  generateSearchingSteps,
  makeSearchItems,
  type SearchAlgorithm,
} from '../../algorithms/searchingEngine';
import type { AlgorithmStep, AppSettings, LinearItem, SearchingState } from '../../types/dsa';
import {
  generateRandomIntArray,
  parseNumberArrayInput,
  parseSingleInteger,
} from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { DsaBlock3D, PointerMarker3D } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface SearchingVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  initialAlgorithm?: SearchAlgorithm;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const DEFAULT_SEARCH_ARRAY = [8, 15, 23, 34, 42, 56, 71, 88];

function isSortedAscending(nums: number[]): boolean {
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] < nums[i - 1]) return false;
  }
  return true;
}

export const SearchingVisualizer: React.FC<SearchingVisualizerProps> = ({
  isDark,
  settings,
  initialAlgorithm,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [algorithm, setAlgorithm] = useState<SearchAlgorithm>(initialAlgorithm ?? 'binary');
  const [arrayInput, setArrayInput] = useState(DEFAULT_SEARCH_ARRAY.join(', '));
  const [targetInput, setTargetInput] = useState('56');
  const [error, setError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<SearchingState>[]>(() =>
    generateSearchingSteps(makeSearchItems(DEFAULT_SEARCH_ARRAY), 56, initialAlgorithm ?? 'binary'),
  );

  useEffect(() => {
    if (initialAlgorithm && initialAlgorithm !== algorithm) {
      setAlgorithm(initialAlgorithm);
      const parsedArr = parseNumberArrayInput(arrayInput, { minLen: 1, maxLen: 10 });
      const parsedTarget = parseSingleInteger(targetInput);
      const baseVals = parsedArr.valid ? parsedArr.values : DEFAULT_SEARCH_ARRAY;
      const values =
        initialAlgorithm === 'binary' && !isSortedAscending(baseVals)
          ? [...baseVals].sort((a, b) => a - b)
          : baseVals;
      const target = parsedTarget.valid ? parsedTarget.value : values[0];
      const next = generateSearchingSteps(makeSearchItems(values), target, initialAlgorithm);
      setSteps(next);
      onStepsReady(next.length, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAlgorithm]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const label = algorithm === 'linear' ? 'Linear Search' : 'Binary Search';
    onInspectorUpdate({
      moduleName: 'Searching',
      operationName: label,
      code: SEARCHING_CODE[algorithm],
      complexity: SEARCHING_COMPLEXITY[algorithm],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      activeCodeLinePseudo: activeStep.codeLinePseudo,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `target=${displayState.target}, foundIndex=${displayState.foundIndex ?? 'pending'}, array=[${displayState.items.map((x) => x.value).join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, algorithm, currentStepIndex, displayState, onInspectorUpdate, onSeekStep, steps]);

  const handleRunSearch = (algoOverride?: SearchAlgorithm) => {
    const activeAlgo = algoOverride ?? algorithm;
    setError(null);
    const parsedArr = parseNumberArrayInput(arrayInput, { minLen: 1, maxLen: 10 });
    if (!parsedArr.valid) {
      setError(parsedArr.error ?? 'Invalid array input.');
      return;
    }
    const parsedTarget = parseSingleInteger(targetInput);
    if (!parsedTarget.valid) {
      setError(parsedTarget.error ?? 'Invalid target value.');
      return;
    }

    let values = parsedArr.values;
    if (activeAlgo === 'binary' && !isSortedAscending(values)) {
      values = [...values].sort((a, b) => a - b);
      setArrayInput(values.join(', '));
    }

    const items: LinearItem[] = makeSearchItems(values);
    const nextSteps = generateSearchingSteps(items, parsedTarget.value, activeAlgo);
    setAlgorithm(activeAlgo);
    setSteps(nextSteps);
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handleSortInput = () => {
    setError(null);
    const parsedArr = parseNumberArrayInput(arrayInput, { minLen: 1, maxLen: 10 });
    if (!parsedArr.valid) {
      setError(parsedArr.error ?? 'Invalid array input.');
      return;
    }
    const sorted = [...parsedArr.values].sort((a, b) => a - b);
    setArrayInput(sorted.join(', '));
  };

  const handleRandomize = () => {
    setError(null);
    const raw = generateRandomIntArray(8, 5, 95);
    const values = algorithm === 'binary' ? [...raw].sort((a, b) => a - b) : raw;
    const pickedTarget = values[Math.floor(Math.random() * values.length)];
    setArrayInput(values.join(', '));
    setTargetInput(String(pickedTarget));
    const nextSteps = generateSearchingSteps(makeSearchItems(values), pickedTarget, algorithm);
    setSteps(nextSteps);
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const items = displayState.items;
  const spacing = 1.5;
  const offset = ((items.length - 1) * spacing) / 2;

  const hasValidWindow =
    algorithm === 'binary' &&
    displayState.low !== null &&
    displayState.high !== null &&
    displayState.low >= 0 &&
    displayState.high < items.length &&
    displayState.low <= displayState.high;

  const winStartX = hasValidWindow ? (displayState.low as number) * spacing - offset : 0;
  const winEndX = hasValidWindow ? (displayState.high as number) * spacing - offset : 0;
  const winCenterX = (winStartX + winEndX) / 2;
  const winWidth = Math.max(1.3, winEndX - winStartX + 1.3);

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="max-w-full flex overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleRunSearch('linear')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                algorithm === 'linear'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Linear Search
            </button>
            <button
              type="button"
              onClick={() => handleRunSearch('binary')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                algorithm === 'binary'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Binary Search
            </button>
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>Target: {displayState.target}</span>
            <span> · </span>
            <span>Comparisons: {displayState.comparisons}</span>
            {displayState.foundIndex !== null && (
              <>
                <span> · </span>
                <span
                  className={
                    displayState.foundIndex >= 0
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : 'text-rose-500 dark:text-rose-400 font-semibold'
                  }
                >
                  {displayState.foundIndex >= 0
                    ? `Found @ [${displayState.foundIndex}]`
                    : 'Not Found (-1)'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:gap-2.5">
          <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px]">
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Array Values {algorithm === 'binary' ? '(auto-sorted for Binary Search)' : ''}
            </label>
            <input
              type="text"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="w-24 sm:w-28">
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Target
            </label>
            <input
              type="number"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="button"
            onClick={() => handleRunSearch()}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
          >
            <SearchIcon className="w-3.5 h-3.5" />
            Search
          </button>

          <button
            type="button"
            onClick={handleSortInput}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            Sort
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>
        </div>

        {error && <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 2.35, Math.max(9.5, items.length * 1.25)]}
          cameraTarget={[0, 0.1, 0]}
          gridY={-1.45}
          isEmpty={items.length === 0}
          emptyLabel="Provide an array to search."
        >
          {/* Active Search Window Partition Plate for Binary Search */}
          {hasValidWindow && (
            <group position={[winCenterX, -0.82, 0]}>
              <mesh receiveShadow>
                <boxGeometry args={[winWidth, 0.1, 1.55]} />
                <meshStandardMaterial
                  color={isDark ? '#0f172a' : '#dbeafe'}
                  emissive="#0284c7"
                  emissiveIntensity={0.38}
                  metalness={0.7}
                  roughness={0.32}
                />
              </mesh>
              <Text
                position={[0, -0.25, 0.85]}
                fontSize={0.2}
                color="#38bdf8"
                anchorX="center"
                anchorY="middle"
                fontWeight={700}
              >
                {`SEARCH WINDOW [${displayState.low}..${displayState.high}]`}
              </Text>
            </group>
          )}

          {items.map((item, idx) => (
            <DsaBlock3D
              key={item.id}
              value={item.value}
              indexLabel={`[${idx}]`}
              targetPosition={[idx * spacing - offset, 0, 0]}
              highlight={item.highlight}
              isDark={isDark}
              onClick={() => setTargetInput(String(item.value))}
            />
          ))}

          {algorithm === 'binary' &&
            displayState.low !== null &&
            displayState.low >= 0 &&
            displayState.low < items.length && (
              <PointerMarker3D
                label="LOW"
                targetPosition={[displayState.low * spacing - offset, 1.4, 0]}
                color="#38bdf8"
              />
            )}

          {displayState.mid !== null &&
            displayState.mid >= 0 &&
            displayState.mid < items.length && (
              <PointerMarker3D
                label={algorithm === 'binary' ? 'MID' : 'CURR'}
                targetPosition={[
                  displayState.mid * spacing - offset,
                  displayState.mid === displayState.low ? 2.2 : 1.4,
                  0,
                ]}
                color="#fbbf24"
              />
            )}

          {algorithm === 'binary' &&
            displayState.high !== null &&
            displayState.high >= 0 &&
            displayState.high < items.length && (
              <PointerMarker3D
                label="HIGH"
                targetPosition={[
                  displayState.high * spacing - offset,
                  displayState.high === displayState.low || displayState.high === displayState.mid
                    ? 2.85
                    : 1.4,
                  0,
                ]}
                color="#c084fc"
              />
            )}
        </SceneCanvas>
      </div>
    </div>
  );
};
