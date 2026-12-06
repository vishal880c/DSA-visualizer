import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { Shuffle, Trash2 } from 'lucide-react';
import {
  LINKED_LIST_CODE,
  LINKED_LIST_COMPLEXITY,
  generateLinkedListDeleteSteps,
  generateLinkedListInsertHeadSteps,
  generateLinkedListInsertPosSteps,
  generateLinkedListInsertTailSteps,
  generateLinkedListSearchSteps,
  generateLinkedListTraverseSteps,
  makeLinkedListNodes,
  type LinkedListOperation,
} from '../../algorithms/linkedListEngine';
import type {
  AlgorithmStep,
  AppSettings,
  LinkedListNodeVisual,
  LinkedListState,
  NodeHighlightState,
} from '../../types/dsa';
import { generateRandomIntArray, parseSingleInteger } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { PointerMarker3D, getHighlightTheme } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface LinkedListVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vNorm = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vConePos = new THREE.Vector3();
const _vPulsePos = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _targetQuat = new THREE.Quaternion();

function LinkedNode3D({
  node,
  index,
  targetX,
  isDark,
  onClick,
}: {
  node: LinkedListNodeVisual;
  index: number;
  targetX: number;
  isDark: boolean;
  onClick: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const theme = getHighlightTheme(node.highlight as NodeHighlightState, isDark);
  const isHighlighted = node.highlight !== 'default' && node.highlight !== 'eliminated';
  const yLift = node.yOffset ?? (isHighlighted ? 0.22 : 0);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 10, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, yLift, 10, delta);
    const s = THREE.MathUtils.damp(g.scale.x, node.highlight === 'deleted' ? 0.88 : isHighlighted ? 1.06 : 1, 10, delta);
    g.scale.set(s, s, s);
  });

  return (
    <group
      ref={groupRef}
      position={[targetX, yLift, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Data Chamber */}
      <mesh position={[-0.22, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.92, 0.92]} />
        <meshPhysicalMaterial
          color={theme.body}
          metalness={0.45}
          roughness={0.25}
          clearcoat={0.75}
          emissive={theme.emissive}
          emissiveIntensity={theme.emissiveIntensity}
        />
      </mesh>
      {/* Next Pointer Chamber */}
      <mesh position={[0.42, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.36, 0.92, 0.92]} />
        <meshStandardMaterial
          color={isDark ? '#0f172a' : '#475569'}
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>
      {/* Top glowing collar */}
      <mesh position={[0.06, 0.49, 0]}>
        <boxGeometry args={[1.4, 0.05, 0.85]} />
        <meshStandardMaterial
          color={theme.trim}
          emissive={theme.trim}
          emissiveIntensity={isHighlighted ? 0.9 : 0.35}
        />
      </mesh>

      <Text position={[-0.22, 0, 0.48]} fontSize={0.36} color={theme.text} fontWeight={700}>
        {String(node.value)}
      </Text>
      <Text position={[0.42, 0, 0.48]} fontSize={0.18} color={node.nextId ? '#38bdf8' : '#94a3b8'}>
        {node.nextId ? '•' : '∅'}
      </Text>
      <Text position={[0.06, -0.78, 0.2]} fontSize={0.21} color={isDark ? '#94a3b8' : '#475569'}>
        {`node[${index}]`}
      </Text>
    </group>
  );
}

function LinkedEdge3D({
  fromPos,
  toPos,
  isActiveEdge,
  isBypass,
  isDark,
}: {
  fromPos: [number, number, number];
  toPos: [number, number, number];
  isActiveEdge: boolean;
  isBypass: boolean;
  isDark: boolean;
}) {
  const shaftRef = useRef<THREE.Mesh>(null);
  const coneRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const currStart = useRef(new THREE.Vector3(fromPos[0] + 0.6, fromPos[1], fromPos[2]));
  const currEnd = useRef(new THREE.Vector3(toPos[0] - 0.72, toPos[1], toPos[2]));

  useFrame((state, delta) => {
    _vStart.set(fromPos[0] + 0.6, fromPos[1], fromPos[2]);
    _vEnd.set(toPos[0] - 0.72, toPos[1], toPos[2]);

    currStart.current.x = THREE.MathUtils.damp(currStart.current.x, _vStart.x, 10, delta);
    currStart.current.y = THREE.MathUtils.damp(currStart.current.y, _vStart.y, 10, delta);
    currStart.current.z = THREE.MathUtils.damp(currStart.current.z, _vStart.z, 10, delta);

    currEnd.current.x = THREE.MathUtils.damp(currEnd.current.x, _vEnd.x, 10, delta);
    currEnd.current.y = THREE.MathUtils.damp(currEnd.current.y, _vEnd.y, 10, delta);
    currEnd.current.z = THREE.MathUtils.damp(currEnd.current.z, _vEnd.z, 10, delta);

    _vDir.subVectors(currEnd.current, currStart.current);
    const dist = Math.max(0.12, _vDir.length());
    _vNorm.copy(_vDir).divideScalar(dist);
    _targetQuat.setFromUnitVectors(_upVec, _vNorm);

    const coneLen = 0.24;
    const shaftLen = Math.max(0.05, dist - coneLen);

    if (shaftRef.current) {
      _vMid.copy(currStart.current).addScaledVector(_vNorm, shaftLen * 0.5);
      shaftRef.current.position.copy(_vMid);
      shaftRef.current.quaternion.copy(_targetQuat);
      shaftRef.current.scale.set(1, shaftLen, 1);
    }

    if (coneRef.current) {
      _vConePos.copy(currEnd.current).addScaledVector(_vNorm, -coneLen * 0.5);
      coneRef.current.position.copy(_vConePos);
      coneRef.current.quaternion.copy(_targetQuat);
    }

    if (pulseRef.current) {
      pulseRef.current.visible = isActiveEdge || isBypass;
      if (isActiveEdge || isBypass) {
        const t = (state.clock.elapsedTime * 1.65) % 1;
        _vPulsePos.lerpVectors(currStart.current, currEnd.current, t);
        pulseRef.current.position.copy(_vPulsePos);
      }
    }
  });

  const shaftColor = isBypass
    ? '#c084fc'
    : isActiveEdge
      ? '#22d3ee'
      : isDark
        ? '#38bdf8'
        : '#0284c7';

  return (
    <group>
      <mesh ref={shaftRef}>
        <cylinderGeometry args={[0.045, 0.045, 1, 12]} />
        <meshStandardMaterial
          color={shaftColor}
          emissive={shaftColor}
          emissiveIntensity={isActiveEdge || isBypass ? 0.95 : 0.4}
          metalness={0.6}
          roughness={0.28}
        />
      </mesh>
      <mesh ref={coneRef}>
        <coneGeometry args={[0.13, 0.24, 14]} />
        <meshStandardMaterial
          color={isBypass ? '#e879f9' : '#22d3ee'}
          emissive={isBypass ? '#c084fc' : '#06b6d4'}
          emissiveIntensity={isActiveEdge || isBypass ? 1 : 0.55}
        />
      </mesh>
      <mesh ref={pulseRef} visible={false}>
        <sphereGeometry args={[0.11, 14, 14]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={isBypass ? '#e879f9' : '#22d3ee'}
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

const INITIAL_LL = [10, 25, 40, 55];

function buildInitialLinkedStep(nodes: LinkedListNodeVisual[]): AlgorithmStep<LinkedListState> {
  return {
    id: 0,
    description: 'Singly Linked List ready',
    explanation:
      'Insert at Head/Tail/Position, Delete, Search, or Traverse while watching animated .next pointer connections.',
    codeLineJava: 1,
    codeLinePython: 1,
    state: {
      nodes,
      activePointerId: nodes[0]?.id ?? null,
      activePointerIndex: nodes.length > 0 ? 0 : null,
      pointerLabel: nodes.length > 0 ? 'HEAD' : null,
      activeEdgeFromId: null,
      traversalOrder: [],
    },
  };
}

export const LinkedListVisualizer: React.FC<LinkedListVisualizerProps> = ({
  isDark,
  settings,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [committedNodes, setCommittedNodes] = useState<LinkedListNodeVisual[]>(() =>
    makeLinkedListNodes(INITIAL_LL),
  );
  const [operation, setOperation] = useState<LinkedListOperation>('insertTail');
  const [valueInput, setValueInput] = useState('72');
  const [posInput, setPosInput] = useState('2');
  const [error, setError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<LinkedListState>[]>(() => [
    buildInitialLinkedStep(makeLinkedListNodes(INITIAL_LL)),
  ]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const labels: Record<LinkedListOperation, string> = {
      insertHead: 'Insert at Beginning',
      insertTail: 'Insert at End',
      insertPos: 'Insert at Position',
      deletePos: 'Delete Node',
      search: 'Search Node',
      traverse: 'Traverse List',
    };
    onInspectorUpdate({
      moduleName: 'Linked List',
      operationName: labels[operation],
      code: LINKED_LIST_CODE[operation],
      complexity: LINKED_LIST_COMPLEXITY[operation],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary:
        displayState.nodes.length > 0
          ? `${displayState.nodes.map((n) => n.value).join(' -> ')} -> null`
          : 'HEAD -> null',
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, displayState, onInspectorUpdate, onSeekStep, operation, steps]);

  const runSteps = (
    nextSteps: AlgorithmStep<LinkedListState>[],
    op: LinkedListOperation,
    mutateList: boolean,
  ) => {
    if (nextSteps.length === 0) return;
    setOperation(op);
    setSteps(nextSteps);
    if (mutateList) {
      setCommittedNodes(
        nextSteps[nextSteps.length - 1].state.nodes.map((n) => ({
          ...n,
          highlight: 'default',
          yOffset: 0,
        })),
      );
    }
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handleRun = () => {
    setError(null);
    if (
      (operation === 'insertHead' || operation === 'insertTail' || operation === 'insertPos') &&
      committedNodes.length >= 8
    ) {
      setError('Maximum 8 nodes supported for clear 3D pointer visualization.');
      return;
    }

    if (operation === 'insertHead' || operation === 'insertTail') {
      const val = parseSingleInteger(valueInput);
      if (!val.valid) return setError(val.error ?? 'Invalid value.');
      const next =
        operation === 'insertHead'
          ? generateLinkedListInsertHeadSteps(committedNodes, val.value)
          : generateLinkedListInsertTailSteps(committedNodes, val.value);
      runSteps(next, operation, true);
      setValueInput(String(Math.floor(Math.random() * 85) + 10));
      return;
    }

    if (operation === 'insertPos') {
      const val = parseSingleInteger(valueInput);
      const pos = parseSingleInteger(posInput, 0, committedNodes.length);
      if (!val.valid) return setError(val.error ?? 'Invalid value.');
      if (!pos.valid) return setError(`Position must be between 0 and ${committedNodes.length}.`);
      runSteps(
        generateLinkedListInsertPosSteps(committedNodes, pos.value, val.value),
        'insertPos',
        true,
      );
      return;
    }

    if (operation === 'deletePos') {
      if (committedNodes.length === 0) return setError('List is empty — nothing to delete.');
      const pos = parseSingleInteger(posInput, 0, committedNodes.length - 1);
      if (!pos.valid) return setError(`Position must be between 0 and ${committedNodes.length - 1}.`);
      runSteps(generateLinkedListDeleteSteps(committedNodes, pos.value), 'deletePos', true);
      return;
    }

    if (operation === 'search') {
      if (committedNodes.length === 0) return setError('List is empty — add nodes before searching.');
      const val = parseSingleInteger(valueInput);
      if (!val.valid) return setError(val.error ?? 'Invalid target value.');
      runSteps(generateLinkedListSearchSteps(committedNodes, val.value), 'search', false);
      return;
    }

    if (operation === 'traverse') {
      if (committedNodes.length === 0) return setError('List is empty — add nodes to traverse.');
      runSteps(generateLinkedListTraverseSteps(committedNodes), 'traverse', false);
    }
  };

  const handleRandomize = () => {
    setError(null);
    const next = makeLinkedListNodes(generateRandomIntArray(5, 10, 90));
    setCommittedNodes(next);
    setSteps([buildInitialLinkedStep(next)]);
    onStepsReady(1, false);
  };

  const handleClear = () => {
    setError(null);
    setCommittedNodes([]);
    setSteps([buildInitialLinkedStep([])]);
    onStepsReady(1, false);
  };

  const nodes = displayState.nodes;
  const spacing = 2.45;
  const offset = ((nodes.length - 1) * spacing) / 2;

  const nodeCoords = useMemo(() => {
    const map = new Map<string, { index: number; pos: [number, number, number] }>();
    nodes.forEach((n, idx) => {
      const y =
        n.yOffset !== undefined
          ? n.yOffset
          : n.highlight !== 'default' && n.highlight !== 'eliminated'
            ? 0.22
            : 0;
      map.set(n.id, { index: idx, pos: [idx * spacing - offset, y, 0] });
    });
    return map;
  }, [nodes, offset]);

  const headNode = nodes[0];
  const headInfo = headNode ? nodeCoords.get(headNode.id) : undefined;
  const activePtrInfo = displayState.activePointerId
    ? nodeCoords.get(displayState.activePointerId)
    : undefined;

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="max-w-full flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                ['insertHead', 'Insert Head'],
                ['insertTail', 'Insert Tail'],
                ['insertPos', 'Insert Pos'],
                ['deletePos', 'Delete'],
                ['search', 'Search'],
                ['traverse', 'Traverse'],
              ] as Array<[LinkedListOperation, string]>
            ).map(([op, label]) => (
              <button
                key={op}
                type="button"
                onClick={() => {
                  setOperation(op);
                  setError(null);
                }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  operation === op
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Length: {nodes.length}/8
          </span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2.5">
          <div className="w-full sm:w-auto flex flex-wrap items-end gap-2">
            {(operation === 'insertPos' || operation === 'deletePos') && (
              <div className="flex-1 min-w-[90px] sm:flex-none sm:w-28">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Position
                </label>
                <input
                  type="number"
                  value={posInput}
                  onChange={(e) => setPosInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            {operation !== 'deletePos' && operation !== 'traverse' && (
              <div className="flex-1 min-w-[100px] sm:flex-none sm:w-32">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {operation === 'search' ? 'Target Value' : 'Node Value'}
                </label>
                <input
                  type="number"
                  value={valueInput}
                  onChange={(e) => setValueInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleRun}
              className="flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
            >
              Run {operation === 'traverse' ? 'Traverse' : 'Step Trace'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Random
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {displayState.traversalOrder.length > 0 && (
          <div className="text-xs font-mono tabular-nums text-cyan-600 dark:text-cyan-300">
            Visited Order: [{displayState.traversalOrder.join(' → ')}]
          </div>
        )}
        {error && <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 2.35, Math.max(9.8, nodes.length * 2.05)]}
          cameraTarget={[0, 0.25, 0]}
          gridY={-1.2}
          isEmpty={nodes.length === 0}
          emptyLabel="HEAD = null. Insert a node at head or tail to create the chain."
        >
          {/* Dynamic Next-Pointer Edges */}
          {nodes.map((node, idx) => {
            if (!node.nextId) return null;
            const fromInfo = nodeCoords.get(node.id);
            const toInfo = nodeCoords.get(node.nextId);
            if (!fromInfo || !toInfo) return null;
            const isBypass = toInfo.index > idx + 1;
            const isActiveEdge = displayState.activeEdgeFromId === node.id;
            return (
              <LinkedEdge3D
                key={`edge-${node.id}-${node.nextId}`}
                fromPos={fromInfo.pos}
                toPos={toInfo.pos}
                isActiveEdge={isActiveEdge}
                isBypass={isBypass}
                isDark={isDark}
              />
            );
          })}

          {/* 3D Linked List Nodes */}
          {nodes.map((node, idx) => (
            <LinkedNode3D
              key={node.id}
              node={node}
              index={idx}
              targetX={idx * spacing - offset}
              isDark={isDark}
              onClick={() => {
                setPosInput(String(idx));
                setValueInput(String(node.value));
              }}
            />
          ))}

          {headInfo && (
            <PointerMarker3D
              label="HEAD"
              targetPosition={[headInfo.pos[0] - 0.12, headInfo.pos[1] + 1.38, 0]}
              color="#34d399"
            />
          )}

          {activePtrInfo &&
            displayState.pointerLabel &&
            displayState.pointerLabel !== 'HEAD' && (
              <PointerMarker3D
                label={displayState.pointerLabel}
                targetPosition={[
                  activePtrInfo.pos[0],
                  activePtrInfo.pos[1] + (activePtrInfo.index === 0 ? 2.22 : 1.38),
                  0,
                ]}
                color={displayState.pointerLabel === 'DELETE' ? '#fb7185' : '#22d3ee'}
              />
            )}
        </SceneCanvas>
      </div>
    </div>
  );
};
