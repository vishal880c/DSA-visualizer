import React, { useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  ARRAY_CODE,
  ARRAY_COMPLEXITY,
  generateArrayCreateSteps,
  generateArrayDeleteSteps,
  generateArrayInsertSteps,
  generateArraySearchSteps,
  generateArrayUpdateSteps,
  makeArrayItems,
  type ArrayOperation,
} from '../../algorithms/arrayEngine';
import type { AlgorithmStep, AppSettings, ArrayState, LinearItem } from '../../types/dsa';
import { generateRandomIntArray, parseNumberArrayInput, parseSingleInteger } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { DsaBlock3D, PointerMarker3D } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface ArrayVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  initialOperation?: ArrayOperation;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const DEFAULT_ARRAY = [14, 28, 9, 42, 17, 35];

export const ArrayVisualizer: React.FC<ArrayVisualizerProps> = ({
  isDark,
  settings,
  initialOperation,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [committedItems, setCommittedItems] = useState<LinearItem[]>(() =>
    makeArrayItems(DEFAULT_ARRAY),
  );
  const [operation, setOperation] = useState<ArrayOperation>(initialOperation ?? 'insert');
  const [customArrayInput, setCustomArrayInput] = useState(DEFAULT_ARRAY.join(', '));
  const [valueInput, setValueInput] = useState('55');
  const [indexInput, setIndexInput] = useState('2');
  const [validationError, setValidationError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<ArrayState>[]>(() => [
    {
      id: 0,
      description: 'Array ready for 3D inspection',
      explanation: 'Choose Create, Insert, Delete, Update, or Search above to trace array behavior step by step.',
      codeLineJava: 1,
      codeLinePython: 1,
      state: {
        items: makeArrayItems(DEFAULT_ARRAY),
        activeIndex: null,
        pointers: [],
      },
    },
  ]);

  useEffect(() => {
    if (initialOperation) {
      setOperation(initialOperation);
    }
  }, [initialOperation]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const opLabels: Record<ArrayOperation, string> = {
      create: 'Create Array',
      insert: 'Insert at Index',
      delete: 'Delete at Index',
      update: 'Update Index',
      search: 'Linear Search',
    };
    onInspectorUpdate({
      moduleName: 'Array',
      operationName: opLabels[operation],
      code: ARRAY_CODE[operation],
      complexity: ARRAY_COMPLEXITY[operation],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `[${displayState.items.map((x) => x.value).join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, displayState.items, onInspectorUpdate, onSeekStep, operation, steps]);

  const commitSteps = (nextSteps: AlgorithmStep<ArrayState>[], op: ArrayOperation) => {
    if (nextSteps.length === 0) return;
    const finalItems = nextSteps[nextSteps.length - 1].state.items.map((x) => ({
      ...x,
      highlight: 'default' as const,
    }));
    setOperation(op);
    setSteps(nextSteps);
    setCommittedItems(finalItems);
    setCustomArrayInput(finalItems.map((x) => x.value).join(', '));
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handleCreateCustom = () => {
    setValidationError(null);
    const parsed = parseNumberArrayInput(customArrayInput, { minLen: 1, maxLen: 10 });
    if (!parsed.valid) {
      setValidationError(parsed.error ?? 'Invalid array input.');
      return;
    }
    const generated = generateArrayCreateSteps(parsed.values);
    commitSteps(generated, 'create');
  };

  const handleRandomize = () => {
    setValidationError(null);
    const arr = generateRandomIntArray(6, 5, 90);
    setCustomArrayInput(arr.join(', '));
    const generated = generateArrayCreateSteps(arr);
    commitSteps(generated, 'create');
  };

  const handleExecuteOperation = () => {
    setValidationError(null);
    if (operation === 'create') {
      handleCreateCustom();
      return;
    }

    if (operation === 'insert') {
      if (committedItems.length >= 10) {
        setValidationError('Maximum 10 array elements supported in 3D view.');
        return;
      }
      const valParsed = parseSingleInteger(valueInput);
      const idxParsed = parseSingleInteger(indexInput, 0, committedItems.length);
      if (!valParsed.valid) return setValidationError(valParsed.error ?? 'Invalid value.');
      if (!idxParsed.valid) {
        return setValidationError(`Insert index must be between 0 and ${committedItems.length}.`);
      }
      commitSteps(generateArrayInsertSteps(committedItems, idxParsed.value, valParsed.value), 'insert');
      return;
    }

    if (operation === 'delete') {
      if (committedItems.length === 0) {
        return setValidationError('Array is empty — nothing to delete.');
      }
      const idxParsed = parseSingleInteger(indexInput, 0, committedItems.length - 1);
      if (!idxParsed.valid) {
        return setValidationError(`Delete index must be between 0 and ${committedItems.length - 1}.`);
      }
      commitSteps(generateArrayDeleteSteps(committedItems, idxParsed.value), 'delete');
      return;
    }

    if (operation === 'update') {
      if (committedItems.length === 0) {
        return setValidationError('Array is empty — create or insert elements first.');
      }
      const idxParsed = parseSingleInteger(indexInput, 0, committedItems.length - 1);
      const valParsed = parseSingleInteger(valueInput);
      if (!idxParsed.valid) {
        return setValidationError(`Update index must be between 0 and ${committedItems.length - 1}.`);
      }
      if (!valParsed.valid) return setValidationError(valParsed.error ?? 'Invalid new value.');
      commitSteps(generateArrayUpdateSteps(committedItems, idxParsed.value, valParsed.value), 'update');
      return;
    }

    if (operation === 'search') {
      if (committedItems.length === 0) {
        return setValidationError('Array is empty — add values before searching.');
      }
      const valParsed = parseSingleInteger(valueInput);
      if (!valParsed.valid) return setValidationError(valParsed.error ?? 'Invalid search target.');
      commitSteps(generateArraySearchSteps(committedItems, valParsed.value), 'search');
    }
  };

  const items = displayState.items;
  const spacing = 1.55;
  const offset = ((items.length - 1) * spacing) / 2;

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Control Toolbar */}
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5 sm:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="max-w-full flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(['create', 'insert', 'delete', 'update', 'search'] as ArrayOperation[]).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => {
                  setOperation(op);
                  setValidationError(null);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                  operation === op
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>Length: {items.length}</span>
            {displayState.activeIndex !== null && (
              <>
                <span>·</span>
                <span className="text-cyan-600 dark:text-cyan-400">
                  Active Index: {displayState.activeIndex}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:gap-2.5">
          {operation === 'create' ? (
            <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px]">
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Custom Array Values (comma-separated, max 10)
              </label>
              <input
                type="text"
                value={customArrayInput}
                onChange={(e) => setCustomArrayInput(e.target.value)}
                placeholder="e.g. 14, 28, 9, 42, 17"
                className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          ) : (
            <>
              {(operation === 'insert' || operation === 'delete' || operation === 'update') && (
                <div className="flex-1 min-w-[90px] sm:flex-none sm:w-28">
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Index
                  </label>
                  <input
                    type="number"
                    value={indexInput}
                    onChange={(e) => setIndexInput(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}
              {(operation === 'insert' || operation === 'update' || operation === 'search') && (
                <div className="flex-1 min-w-[100px] sm:flex-none sm:w-32">
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {operation === 'search' ? 'Target Value' : 'Value'}
                  </label>
                  <input
                    type="number"
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}
            </>
          )}

          <button
            type="button"
            onClick={handleExecuteOperation}
            className="flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
          >
            Run {operation.charAt(0).toUpperCase() + operation.slice(1)}
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Random
          </button>
        </div>

        {validationError && (
          <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{validationError}</p>
        )}
      </div>

      {/* 3D Viewport */}
      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 2.3, Math.max(8.5, items.length * 1.25)]}
          cameraTarget={[0, 0, 0]}
          gridY={-1.2}
          isEmpty={items.length === 0}
          emptyLabel="Array is currently empty. Use Create or Insert to add elements."
        >
          {/* Contiguous Memory Track Rail */}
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

          {items.map((item, idx) => {
            const x = idx * spacing - offset;
            return (
              <DsaBlock3D
                key={item.id}
                value={item.value}
                indexLabel={`[${idx}]`}
                targetPosition={[x, 0, 0]}
                highlight={item.highlight}
                isDark={isDark}
                onClick={() => setIndexInput(String(idx))}
              />
            );
          })}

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
    </div>
  );
};
