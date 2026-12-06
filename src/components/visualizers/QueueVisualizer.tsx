import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Shuffle, Trash2 } from 'lucide-react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  QUEUE_CAPACITY,
  QUEUE_CODE,
  QUEUE_COMPLEXITY,
  QUEUE_SLOT_SPACING,
  generateQueueDequeueSteps,
  generateQueueEnqueueSteps,
  generateQueuePeekSteps,
  getQueueSlotX,
  makeQueueSlots,
  type QueueOperation,
} from '../../algorithms/queueEngine';
import type { AlgorithmStep, AppSettings, LinearItem, QueueState } from '../../types/dsa';
import { generateRandomIntArray, parseSingleInteger } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { DsaBlock3D, PointerMarker3D } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface QueueVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const INITIAL_QUEUE = [12, 24, 36, 48];

interface RenderedQueueBlock {
  item: LinearItem;
  position: [number, number, number];
  indexLabel: string;
}

function buildInitialQueueStep(values: number[]): AlgorithmStep<QueueState> {
  const init = makeQueueSlots(values, QUEUE_CAPACITY);
  return {
    id: 0,
    description: 'Circular Queue ready (FIFO)',
    explanation: 'Enqueue writes at REAR = (REAR + 1) % capacity; Dequeue reads from FRONT and advances FRONT circularly.',
    codeLineJava: 1,
    codeLinePython: 1,
    state: {
      slots: init.slots,
      frontIndex: init.frontIndex,
      rearIndex: init.rearIndex,
      size: init.size,
      capacity: QUEUE_CAPACITY,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  };
}

export const QueueVisualizer: React.FC<QueueVisualizerProps> = ({
  isDark,
  settings,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [committedState, setCommittedState] = useState<
    Pick<QueueState, 'slots' | 'frontIndex' | 'rearIndex' | 'size' | 'capacity'>
  >(() => {
    const init = makeQueueSlots(INITIAL_QUEUE, QUEUE_CAPACITY);
    return {
      slots: init.slots,
      frontIndex: init.frontIndex,
      rearIndex: init.rearIndex,
      size: init.size,
      capacity: QUEUE_CAPACITY,
    };
  });
  const [operation, setOperation] = useState<QueueOperation>('enqueue');
  const [enqueueInput, setEnqueueInput] = useState('60');
  const [inputError, setInputError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<QueueState>[]>(() => [
    buildInitialQueueStep(INITIAL_QUEUE),
  ]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  // Precomputed circular wrap-around conduit geometry between slot [7] and slot [0]
  const wrapArcGeometry = useMemo(() => {
    const leftX = getQueueSlotX(0, QUEUE_CAPACITY);
    const rightX = getQueueSlotX(QUEUE_CAPACITY - 1, QUEUE_CAPACITY);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rightX, -0.78, -0.4),
      new THREE.Vector3(rightX + 0.5, -0.78, -1.35),
      new THREE.Vector3(0, -0.78, -1.65),
      new THREE.Vector3(leftX - 0.5, -0.78, -1.35),
      new THREE.Vector3(leftX, -0.78, -0.4),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.045, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      wrapArcGeometry.dispose();
    };
  }, [wrapArcGeometry]);

  useEffect(() => {
    const labels: Record<QueueOperation, string> = {
      enqueue: 'Enqueue at REAR',
      dequeue: 'Dequeue from FRONT',
      peek: 'Peek FRONT',
    };
    const activeValues: number[] = [];
    for (let i = 0; i < displayState.size; i += 1) {
      const idx = (displayState.frontIndex + i) % displayState.capacity;
      const item = displayState.slots[idx];
      if (item) activeValues.push(item.value);
    }

    onInspectorUpdate({
      moduleName: 'Queue',
      operationName: labels[operation],
      code: QUEUE_CODE[operation],
      complexity: QUEUE_COMPLEXITY[operation],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `FRONT=${displayState.frontIndex}, REAR=${displayState.rearIndex}, size=${displayState.size}/${displayState.capacity}, status=${displayState.status}, fifo=[${activeValues.join(', ')}]`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, displayState, onInspectorUpdate, onSeekStep, operation, steps]);

  const runSteps = (nextSteps: AlgorithmStep<QueueState>[], op: QueueOperation) => {
    if (nextSteps.length === 0) return;
    setOperation(op);
    setSteps(nextSteps);
    const finalState = nextSteps[nextSteps.length - 1].state;
    setCommittedState({
      slots: finalState.slots.map((x) => (x ? { ...x, highlight: 'default' as const } : null)),
      frontIndex: finalState.frontIndex,
      rearIndex: finalState.rearIndex,
      size: finalState.size,
      capacity: finalState.capacity,
    });
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handleEnqueue = () => {
    setInputError(null);
    const parsed = parseSingleInteger(enqueueInput);
    if (!parsed.valid) {
      setInputError(parsed.error ?? 'Enter a valid integer.');
      return;
    }
    const generated = generateQueueEnqueueSteps(committedState, parsed.value);
    runSteps(generated, 'enqueue');
    if (committedState.size < QUEUE_CAPACITY) {
      setEnqueueInput(String(Math.floor(Math.random() * 85) + 10));
    }
  };

  const handleDequeue = () => {
    setInputError(null);
    runSteps(generateQueueDequeueSteps(committedState), 'dequeue');
  };

  const handlePeek = () => {
    setInputError(null);
    runSteps(generateQueuePeekSteps(committedState), 'peek');
  };

  const handleRandomize = () => {
    setInputError(null);
    const vals = generateRandomIntArray(4, 10, 95);
    const init = makeQueueSlots(vals, QUEUE_CAPACITY);
    setCommittedState({
      slots: init.slots,
      frontIndex: init.frontIndex,
      rearIndex: init.rearIndex,
      size: init.size,
      capacity: QUEUE_CAPACITY,
    });
    setOperation('enqueue');
    setSteps([buildInitialQueueStep(vals)]);
    onStepsReady(1, false);
  };

  const handleClear = () => {
    setInputError(null);
    const emptySlots = new Array<LinearItem | null>(QUEUE_CAPACITY).fill(null);
    setCommittedState({
      slots: emptySlots,
      frontIndex: -1,
      rearIndex: -1,
      size: 0,
      capacity: QUEUE_CAPACITY,
    });
    setOperation('dequeue');
    setSteps([
      {
        id: 0,
        description: 'Queue cleared (FRONT = -1, REAR = -1)',
        explanation: 'All items removed. Enqueue a value, or click Dequeue/Peek to observe Queue Underflow.',
        codeLineJava: 1,
        codeLinePython: 1,
        state: {
          slots: emptySlots,
          frontIndex: -1,
          rearIndex: -1,
          size: 0,
          capacity: QUEUE_CAPACITY,
          peekedValue: null,
          status: 'normal',
          floatingBlock: null,
        },
      },
    ]);
    onStepsReady(1, false);
  };

  // Merge occupied circular slots and any staged/ejecting block into one mapped array
  // so React preserves the component key during Enqueue/Dequeue vertical transitions.
  const renderedBlocks: RenderedQueueBlock[] = [];
  displayState.slots.forEach((item, idx) => {
    if (!item) return;
    renderedBlocks.push({
      item,
      position: [getQueueSlotX(idx, QUEUE_CAPACITY), 0, 0],
      indexLabel: `[${idx}]`,
    });
  });
  if (displayState.floatingBlock) {
    renderedBlocks.push({
      item: displayState.floatingBlock.item,
      position: displayState.floatingBlock.position,
      indexLabel: displayState.status === 'overflow' ? 'FULL' : 'MOVING',
    });
  }

  const isAlert = displayState.status !== 'normal';
  const sameSlot =
    displayState.frontIndex >= 0 && displayState.frontIndex === displayState.rearIndex;
  const wrappedLayout =
    displayState.frontIndex >= 0 &&
    displayState.rearIndex >= 0 &&
    displayState.rearIndex < displayState.frontIndex;

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="w-full sm:w-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
            <input
              type="number"
              value={enqueueInput}
              onChange={(e) => setEnqueueInput(e.target.value)}
              aria-label="Value to enqueue"
              className="w-20 sm:w-24 px-2.5 sm:px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={handleEnqueue}
              className="flex-1 sm:flex-none px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
            >
              Enqueue
            </button>
            <button
              type="button"
              onClick={handleDequeue}
              className="flex-1 sm:flex-none px-3.5 sm:px-4 py-1.5 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white transition-colors whitespace-nowrap"
            >
              Dequeue
            </button>
            <button
              type="button"
              onClick={handlePeek}
              className="px-3 sm:px-4 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              Peek Front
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
            <span>Size: {displayState.size}/{QUEUE_CAPACITY}</span>
            <span> · </span>
            <span className={isAlert ? 'text-rose-500 dark:text-rose-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400'}>
              FRONT: {displayState.frontIndex}
            </span>
            <span> · </span>
            <span className={isAlert ? 'text-rose-500 dark:text-rose-400 font-semibold' : 'text-purple-600 dark:text-purple-400'}>
              REAR: {displayState.rearIndex}
            </span>
            {displayState.peekedValue !== null && (
              <>
                <span> · </span>
                <span className="text-cyan-600 dark:text-cyan-400">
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
                ? `Queue Overflow detected: size (${displayState.size}) reached buffer capacity (${QUEUE_CAPACITY}).`
                : 'Queue Underflow detected: size is 0 (FRONT = -1, REAR = -1).'}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 2.7, 13.0]}
          cameraTarget={[0, 0.25, 0]}
          gridY={-1.22}
          isEmpty={renderedBlocks.length === 0 && displayState.status === 'normal'}
          emptyLabel="Queue is empty (FRONT = -1, REAR = -1). Enqueue a value or click Dequeue/Peek to trace underflow."
        >
          {/* Fixed Circular Buffer Chassis Track */}
          <mesh position={[0, -0.8, 0]} receiveShadow>
            <boxGeometry args={[QUEUE_CAPACITY * QUEUE_SLOT_SPACING + 0.9, 0.14, 1.85]} />
            <meshStandardMaterial
              color={displayState.status === 'underflow' ? '#7f1d1d' : isDark ? '#0f172a' : '#cbd5e1'}
              emissive={displayState.status === 'underflow' ? '#ef4444' : '#000000'}
              emissiveIntensity={displayState.status === 'underflow' ? 0.38 : 0}
              metalness={0.75}
              roughness={0.35}
            />
          </mesh>

          {/* Circular Wrap-Around Conduit connecting slot [7] back to [0] */}
          <mesh geometry={wrapArcGeometry}>
            <meshStandardMaterial
              color={wrappedLayout ? '#22d3ee' : isDark ? '#1e293b' : '#94a3b8'}
              emissive={wrappedLayout ? '#06b6d4' : '#000000'}
              emissiveIntensity={wrappedLayout ? 0.75 : 0}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Recessed Slot Bays [0..7] */}
          {Array.from({ length: QUEUE_CAPACITY }).map((_, idx) => {
            const x = getQueueSlotX(idx, QUEUE_CAPACITY);
            const isOccupied = displayState.slots[idx] !== null;
            return (
              <group key={`q-bay-${idx}`} position={[x, -0.71, 0]}>
                <mesh receiveShadow>
                  <boxGeometry args={[1.22, 0.05, 1.32]} />
                  <meshStandardMaterial
                    color={
                      displayState.status === 'overflow'
                        ? '#991b1b'
                        : isDark
                          ? '#172554'
                          : '#e2e8f0'
                    }
                    emissive={displayState.status === 'overflow' ? '#ef4444' : '#000000'}
                    emissiveIntensity={displayState.status === 'overflow' ? 0.4 : 0}
                    metalness={0.6}
                    roughness={0.35}
                  />
                </mesh>
                {!isOccupied && (
                  <Text
                    position={[0, -0.22, 0.85]}
                    fontSize={0.21}
                    color={isDark ? '#64748b' : '#475569'}
                    anchorX="center"
                    anchorY="middle"
                  >
                    {`[${idx}]`}
                  </Text>
                )}
              </group>
            );
          })}

          {renderedBlocks.map((entry) => (
            <DsaBlock3D
              key={entry.item.id}
              value={entry.item.value}
              indexLabel={entry.indexLabel}
              targetPosition={entry.position}
              highlight={entry.item.highlight}
              isDark={isDark}
            />
          ))}

          {displayState.frontIndex >= 0 && (
            <PointerMarker3D
              label={`FRONT (${displayState.frontIndex})`}
              targetPosition={[getQueueSlotX(displayState.frontIndex, QUEUE_CAPACITY), 1.42, 0]}
              color={displayState.status === 'underflow' ? '#fb7185' : '#34d399'}
            />
          )}

          {displayState.rearIndex >= 0 && (
            <PointerMarker3D
              label={`REAR (${displayState.rearIndex})`}
              targetPosition={[
                getQueueSlotX(displayState.rearIndex, QUEUE_CAPACITY),
                sameSlot ? 2.34 : 1.42,
                0,
              ]}
              color={displayState.status === 'overflow' ? '#fb7185' : '#c084fc'}
            />
          )}
        </SceneCanvas>
      </div>
    </div>
  );
};
