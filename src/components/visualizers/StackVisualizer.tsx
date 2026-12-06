import React, { useEffect, useState } from 'react';
import { AlertTriangle, Shuffle, Trash2 } from 'lucide-react';
import { Text } from '@react-three/drei';
import {
  STACK_BASE_Y,
  STACK_BLOCK_H,
  STACK_CAPACITY,
  STACK_CODE,
  STACK_COMPLEXITY,
  generateStackPeekSteps,
  generateStackPopSteps,
  generateStackPushSteps,
  getStackSlotY,
  makeStackItems,
  type StackOperation,
} from '../../algorithms/stackEngine';
import type { AlgorithmStep, AppSettings, LinearItem, StackState } from '../../types/dsa';
import { generateRandomIntArray, parseSingleInteger } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { DsaBlock3D, PointerMarker3D } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface StackVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const INITIAL_STACK = [18, 32, 47];

interface RenderedStackBlock {
  item: LinearItem;
  position: [number, number, number];
  indexLabel?: string;
}

function buildInitialStackStep(initialItems: LinearItem[]): AlgorithmStep<StackState> {
  return {
    id: 0,
    description: 'Stack ready (LIFO)',
    explanation: 'Push inserts at TOP, Pop removes from TOP, and Peek reads stack[TOP] in O(1).',
    codeLineJava: 1,
    codeLinePython: 1,
    state: {
      items: initialItems,
      topIndex: initialItems.length - 1,
      capacity: STACK_CAPACITY,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  };
}

export const StackVisualizer: React.FC<StackVisualizerProps> = ({
  isDark,
  settings,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [committedItems, setCommittedItems] = useState<LinearItem[]>(() =>
    makeStackItems(INITIAL_STACK),
  );
  const [operation, setOperation] = useState<StackOperation>('push');
  const [pushInput, setPushInput] = useState('64');
  const [inputError, setInputError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<StackState>[]>(() => [
    buildInitialStackStep(makeStackItems(INITIAL_STACK)),
  ]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const labels: Record<StackOperation, string> = {
      push: 'Push onto TOP',
      pop: 'Pop from TOP',
      peek: 'Peek TOP',
    };
    onInspectorUpdate({
      moduleName: 'Stack',
      operationName: labels[operation],
      code: STACK_CODE[operation],
      complexity: STACK_COMPLEXITY[operation],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `TOP=${displayState.topIndex}, size=${displayState.items.length}/${displayState.capacity}, status=${displayState.status}, items=[${displayState.items.map((x) => x.value).join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, displayState, onInspectorUpdate, onSeekStep, operation, steps]);

  const runSteps = (nextSteps: AlgorithmStep<StackState>[], op: StackOperation) => {
    if (nextSteps.length === 0) return;
    setOperation(op);
    setSteps(nextSteps);
    const finalItems = nextSteps[nextSteps.length - 1].state.items.map((x) => ({
      ...x,
      highlight: 'default' as const,
    }));
    setCommittedItems(finalItems);
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handlePush = () => {
    setInputError(null);
    const parsed = parseSingleInteger(pushInput);
    if (!parsed.valid) {
      setInputError(parsed.error ?? 'Enter a valid integer.');
      return;
    }
    const generated = generateStackPushSteps(committedItems, parsed.value, STACK_CAPACITY);
    runSteps(generated, 'push');
    if (committedItems.length < STACK_CAPACITY) {
      setPushInput(String(Math.floor(Math.random() * 85) + 10));
    }
  };

  const handlePop = () => {
    setInputError(null);
    runSteps(generateStackPopSteps(committedItems, STACK_CAPACITY), 'pop');
  };

  const handlePeek = () => {
    setInputError(null);
    runSteps(generateStackPeekSteps(committedItems, STACK_CAPACITY), 'peek');
  };

  const handleRandomize = () => {
    setInputError(null);
    const next = makeStackItems(generateRandomIntArray(4, 10, 95));
    setCommittedItems(next);
    setOperation('push');
    setSteps([buildInitialStackStep(next)]);
    onStepsReady(1, false);
  };

  const handleClear = () => {
    setInputError(null);
    setCommittedItems([]);
    setOperation('pop');
    setSteps([
      {
        id: 0,
        description: 'Stack cleared (TOP = -1)',
        explanation: 'All blocks removed. Push a value to stack, or click Pop/Peek to observe Stack Underflow.',
        codeLineJava: 1,
        codeLinePython: 1,
        state: {
          items: [],
          topIndex: -1,
          capacity: STACK_CAPACITY,
          peekedValue: null,
          status: 'normal',
          floatingBlock: null,
        },
      },
    ]);
    onStepsReady(1, false);
  };

  const items = displayState.items;
  const isAlert = displayState.status !== 'normal';
  const topRimY = getStackSlotY(STACK_CAPACITY - 1) + STACK_BLOCK_H * 0.65;

  // Merge seated stack items and staged/ejecting block in one mapped array so
  // React preserves key identity across steps and DsaBlock3D smoothly animates Y.
  const renderedBlocks: RenderedStackBlock[] = items.map((item, idx) => ({
    item,
    position: [0, getStackSlotY(idx), 0],
    indexLabel: `[${idx}]`,
  }));
  if (displayState.floatingBlock) {
    renderedBlocks.push({
      item: displayState.floatingBlock.item,
      position: displayState.floatingBlock.position,
      indexLabel: displayState.status === 'overflow' ? 'FULL' : 'TOP',
    });
  }

  const pointerY =
    displayState.topIndex >= 0
      ? getStackSlotY(displayState.topIndex)
      : STACK_BASE_Y - 0.45;
  const pointerColor =
    displayState.status === 'overflow' || displayState.status === 'underflow'
      ? '#fb7185'
      : '#22d3ee';

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
            <input
              type="number"
              value={pushInput}
              onChange={(e) => setPushInput(e.target.value)}
              aria-label="Value to push"
              className="w-20 sm:w-24 px-2.5 sm:px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={handlePush}
              className="flex-1 sm:flex-none px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
            >
              Push
            </button>
            <button
              type="button"
              onClick={handlePop}
              className="flex-1 sm:flex-none px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors whitespace-nowrap"
            >
              Pop
            </button>
            <button
              type="button"
              onClick={handlePeek}
              className="px-3 sm:px-4 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              Peek
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Random
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>

          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span>Size: {items.length}/{STACK_CAPACITY}</span>
            <span> · </span>
            <span className={isAlert ? 'text-rose-500 dark:text-rose-400 font-semibold' : 'text-cyan-600 dark:text-cyan-400'}>
              TOP: {displayState.topIndex}
            </span>
            {displayState.peekedValue !== null && (
              <>
                <span> · </span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  Value: {displayState.peekedValue}
                </span>
              </>
            )}
          </div>
        </div>

        {inputError && <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{inputError}</p>}

        {isAlert && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {displayState.status === 'overflow'
                ? `Stack Overflow detected: TOP (${displayState.topIndex}) reached capacity limit (${STACK_CAPACITY - 1}).`
                : 'Stack Underflow detected: TOP is -1 because the stack is empty.'}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 1.4, 11.4]}
          cameraTarget={[0, 0.75, 0]}
          gridY={STACK_BASE_Y - 0.56}
          isEmpty={renderedBlocks.length === 0 && displayState.status === 'normal'}
          emptyLabel="Stack is empty (TOP = -1). Push a number or click Pop/Peek to trace underflow."
        >
          {/* Stack Base Platform */}
          <mesh position={[0, STACK_BASE_Y - 0.45, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.18, 2.1]} />
            <meshStandardMaterial
              color={displayState.status === 'underflow' ? '#7f1d1d' : isDark ? '#0f172a' : '#94a3b8'}
              emissive={displayState.status === 'underflow' ? '#ef4444' : '#000000'}
              emissiveIntensity={displayState.status === 'underflow' ? 0.45 : 0}
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>

          {/* Left and Right Containment Guide Rails */}
          <mesh position={[-1.42, STACK_BASE_Y + 2.95, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 7.0, 12]} />
            <meshStandardMaterial color={isDark ? '#1e293b' : '#cbd5e1'} metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[1.42, STACK_BASE_Y + 2.95, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 7.0, 12]} />
            <meshStandardMaterial color={isDark ? '#1e293b' : '#cbd5e1'} metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Capacity Limit Gate Bar */}
          <mesh position={[0, topRimY, -0.68]}>
            <boxGeometry args={[2.95, 0.07, 0.12]} />
            <meshStandardMaterial
              color={displayState.status === 'overflow' ? '#fb7185' : isDark ? '#334155' : '#94a3b8'}
              emissive={displayState.status === 'overflow' ? '#ef4444' : '#0ea5e9'}
              emissiveIntensity={displayState.status === 'overflow' ? 0.95 : 0.2}
              metalness={0.7}
              roughness={0.25}
            />
          </mesh>
          <Text
            position={[-1.62, topRimY, 0.25]}
            fontSize={0.18}
            color={displayState.status === 'overflow' ? '#fb7185' : isDark ? '#64748b' : '#475569'}
            anchorX="right"
            anchorY="middle"
          >
            {`CAP ${STACK_CAPACITY}`}
          </Text>

          {/* Empty Slot Index Guides along Left Rail */}
          {Array.from({ length: STACK_CAPACITY }).map((_, idx) => {
            if (idx < items.length) return null;
            return (
              <group key={`slot-guide-${idx}`} position={[0, getStackSlotY(idx), 0]}>
                <mesh position={[0, 0, -0.58]}>
                  <boxGeometry args={[2.0, 0.03, 0.04]} />
                  <meshStandardMaterial color={isDark ? '#1e293b' : '#cbd5e1'} />
                </mesh>
                <Text
                  position={[-1.62, 0, 0.25]}
                  fontSize={0.19}
                  color={isDark ? '#475569' : '#94a3b8'}
                  anchorX="right"
                  anchorY="middle"
                >
                  {`[${idx}]`}
                </Text>
              </group>
            );
          })}

          {renderedBlocks.map((entry) => (
            <DsaBlock3D
              key={entry.item.id}
              value={entry.item.value}
              indexLabel={entry.indexLabel}
              indexLabelSide="left"
              targetPosition={entry.position}
              size={[2.1, STACK_BLOCK_H, 1.25]}
              highlight={entry.item.highlight}
              isDark={isDark}
              elevateOnHighlight={false}
            />
          ))}

          {/* Persistent TOP Pointer Marker (handles TOP >= 0 and TOP = -1) */}
          <PointerMarker3D
            label={`TOP (${displayState.topIndex})`}
            targetPosition={[1.68, pointerY, 0]}
            color={pointerColor}
            direction="left"
          />
        </SceneCanvas>
      </div>
    </div>
  );
};
