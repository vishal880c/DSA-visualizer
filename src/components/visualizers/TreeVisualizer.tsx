import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import {
  TREE_COMPLEXITY,
  buildBinaryTreeLevelOrder,
  buildBstFromValues,
  generateTreeDeleteSteps,
  generateTreeInsertSteps,
  generateTreeSearchSteps,
  generateTreeTraversalSteps,
  getTreeCode,
  layoutTree,
  type TreeDataNode,
  type TreeMode,
  type TreeOperation,
} from '../../algorithms/treeEngine';
import type { AlgorithmStep, AppSettings, NodeHighlightState, TreeState, TreeVisualNode } from '../../types/dsa';
import { generateRandomIntArray, parseSingleInteger } from '../../utils/inputValidation';
import { SceneCanvas } from '../three/SceneCanvas';
import { PointerMarker3D, getHighlightTheme } from '../three/DsaBlock3D';
import type { InspectorPayload } from '../panels/RightInspector';

interface TreeVisualizerProps {
  isDark: boolean;
  settings: AppSettings;
  onInspectorUpdate: (payload: InspectorPayload) => void;
  onStepsReady: (total: number, autoPlay: boolean) => void;
  currentStepIndex: number;
  onSeekStep: (idx: number) => void;
  onOperationExecuted: () => void;
}

const DEFAULT_BST_VALUES = [50, 30, 70, 20, 40, 60, 80];

const _tFrom = new THREE.Vector3();
const _tTo = new THREE.Vector3();
const _tDir = new THREE.Vector3();
const _tNorm = new THREE.Vector3();
const _tMid = new THREE.Vector3();
const _tPulsePos = new THREE.Vector3();
const _tUp = new THREE.Vector3(0, 1, 0);
const _tQuat = new THREE.Quaternion();

function reconstructTreeFromState(state: TreeState): TreeDataNode | null {
  if (!state.rootId || state.nodes.length === 0) return null;
  const map = new Map<string, TreeDataNode>();
  for (const n of state.nodes) {
    map.set(n.id, { id: n.id, value: n.value, left: null, right: null });
  }
  for (const n of state.nodes) {
    const node = map.get(n.id)!;
    if (n.leftId) node.left = map.get(n.leftId) ?? null;
    if (n.rightId) node.right = map.get(n.rightId) ?? null;
  }
  return map.get(state.rootId) ?? null;
}

function TreeNode3D({
  node,
  isDark,
  onClick,
}: {
  node: TreeVisualNode;
  isDark: boolean;
  onClick: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const theme = getHighlightTheme(node.highlight as NodeHighlightState, isDark);
  const isHighlighted = node.highlight !== 'default' && node.highlight !== 'eliminated';

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, node.x, 10, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, node.y, 10, delta);
    const s = THREE.MathUtils.damp(g.scale.x, node.highlight === 'deleted' ? 0.88 : isHighlighted ? 1.12 : 1, 10, delta);
    g.scale.set(s, s, s);
  });

  return (
    <group
      ref={groupRef}
      position={[node.x, node.y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* 1. Outer metallic orbital collar */}
      <mesh>
        <torusGeometry args={[0.52, 0.055, 14, 32]} />
        <meshStandardMaterial
          color={theme.trim}
          emissive={theme.trim}
          emissiveIntensity={isHighlighted ? 0.9 : 0.3}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* 2. Primary node orb */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.45, 28, 28]} />
        <meshPhysicalMaterial
          color={theme.body}
          metalness={0.42}
          roughness={0.24}
          clearcoat={0.85}
          emissive={theme.emissive}
          emissiveIntensity={theme.emissiveIntensity}
        />
      </mesh>

      {/* 3. Front value badge disc */}
      <mesh position={[0, 0, 0.43]}>
        <circleGeometry args={[0.3, 24]} />
        <meshStandardMaterial color={isDark ? '#090f20' : '#1e293b'} roughness={0.6} />
      </mesh>

      <Text position={[0, 0, 0.46]} fontSize={0.28} color={theme.text} fontWeight={700}>
        {String(node.value)}
      </Text>
    </group>
  );
}

function TreeEdge3D({
  from,
  to,
  highlighted,
  isPulseActive,
  isDark,
}: {
  from: TreeVisualNode;
  to: TreeVisualNode;
  highlighted: boolean;
  isPulseActive: boolean;
  isDark: boolean;
}) {
  const shaftRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const currFrom = useRef(new THREE.Vector3(from.x, from.y, 0));
  const currTo = useRef(new THREE.Vector3(to.x, to.y, 0));

  useFrame((state, delta) => {
    _tFrom.set(from.x, from.y, 0);
    _tTo.set(to.x, to.y, 0);

    currFrom.current.x = THREE.MathUtils.damp(currFrom.current.x, _tFrom.x, 10, delta);
    currFrom.current.y = THREE.MathUtils.damp(currFrom.current.y, _tFrom.y, 10, delta);
    currTo.current.x = THREE.MathUtils.damp(currTo.current.x, _tTo.x, 10, delta);
    currTo.current.y = THREE.MathUtils.damp(currTo.current.y, _tTo.y, 10, delta);

    _tDir.subVectors(currTo.current, currFrom.current);
    const fullDist = Math.max(0.1, _tDir.length());
    _tNorm.copy(_tDir).divideScalar(fullDist);
    _tMid.addVectors(currFrom.current, currTo.current).multiplyScalar(0.5);
    _tQuat.setFromUnitVectors(_tUp, _tNorm);

    const visibleLength = Math.max(0.05, fullDist - 0.88);

    if (shaftRef.current) {
      shaftRef.current.position.copy(_tMid);
      shaftRef.current.quaternion.copy(_tQuat);
      shaftRef.current.scale.set(1, visibleLength, 1);
    }

    if (pulseRef.current) {
      pulseRef.current.visible = isPulseActive;
      if (isPulseActive) {
        const t = (state.clock.elapsedTime * 1.45) % 1;
        _tPulsePos.lerpVectors(currFrom.current, currTo.current, 0.18 + t * 0.64);
        pulseRef.current.position.copy(_tPulsePos);
      }
    }
  });

  return (
    <group>
      <mesh ref={shaftRef}>
        <cylinderGeometry args={[0.042, 0.042, 1, 10]} />
        <meshStandardMaterial
          color={highlighted ? '#22d3ee' : isDark ? '#334155' : '#94a3b8'}
          emissive={highlighted ? '#06b6d4' : '#000000'}
          emissiveIntensity={highlighted ? 0.72 : 0}
          metalness={0.65}
          roughness={0.32}
        />
      </mesh>
      <mesh ref={pulseRef} visible={false}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#22d3ee" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
  isDark,
  settings,
  onInspectorUpdate,
  onStepsReady,
  currentStepIndex,
  onSeekStep,
  onOperationExecuted,
}) => {
  const [mode, setMode] = useState<TreeMode>('bst');
  const [committedRoot, setCommittedRoot] = useState<TreeDataNode | null>(() =>
    buildBstFromValues(DEFAULT_BST_VALUES),
  );
  const [operation, setOperation] = useState<TreeOperation>('insert');
  const [valueInput, setValueInput] = useState('45');
  const [error, setError] = useState<string | null>(null);

  const [steps, setSteps] = useState<AlgorithmStep<TreeState>[]>(() => [
    {
      id: 0,
      description: 'Binary Search Tree ready',
      explanation: 'Insert, Search, Delete nodes or run Inorder, Preorder, and Postorder traversals.',
      codeLineJava: 1,
      codeLinePython: 1,
      state: layoutTree(buildBstFromValues(DEFAULT_BST_VALUES), {}, 'bst'),
    },
  ]);

  const activeStep = steps[Math.min(currentStepIndex, steps.length - 1)] ?? steps[0];
  const displayState = activeStep.state;

  useEffect(() => {
    const labels: Record<TreeOperation, string> = {
      insert: mode === 'bst' ? 'BST Insert' : 'Level-Order Insert',
      search: mode === 'bst' ? 'BST Search' : 'BFS Search',
      delete: mode === 'bst' ? 'BST Delete' : 'Binary Delete',
      inorder: 'Inorder Traversal',
      preorder: 'Preorder Traversal',
      postorder: 'Postorder Traversal',
    };
    onInspectorUpdate({
      moduleName: mode === 'bst' ? 'Binary Search Tree' : 'Binary Tree',
      operationName: labels[operation],
      code: getTreeCode(mode, operation),
      complexity: TREE_COMPLEXITY[operation],
      activeCodeLineJava: activeStep.codeLineJava,
      activeCodeLinePython: activeStep.codeLinePython,
      stepDescription: activeStep.description,
      stepExplanation: activeStep.explanation,
      dataStateSummary: `nodes=[${displayState.nodes.map((n) => n.value).join(', ')}]${
        displayState.traversalOrder.length > 0
          ? `, traversal=[${displayState.traversalOrder.join(', ')}]`
          : ''
      }`,
      steps: steps.map((s) => ({ id: s.id, description: s.description })),
      currentStepIndex,
      onSelectStep: onSeekStep,
    });
  }, [activeStep, currentStepIndex, displayState, mode, onInspectorUpdate, onSeekStep, operation, steps]);

  const runSteps = (nextSteps: AlgorithmStep<TreeState>[], op: TreeOperation, mutateTree: boolean) => {
    if (nextSteps.length === 0) return;
    setOperation(op);
    setSteps(nextSteps);
    if (mutateTree) {
      const finalState = nextSteps[nextSteps.length - 1].state;
      setCommittedRoot(reconstructTreeFromState(finalState));
    }
    onStepsReady(nextSteps.length, settings.autoPlayOnRun);
    onOperationExecuted();
  };

  const handleModeSwitch = (nextMode: TreeMode) => {
    setError(null);
    setMode(nextMode);
    const fresh =
      nextMode === 'bst'
        ? buildBstFromValues(DEFAULT_BST_VALUES)
        : buildBinaryTreeLevelOrder([10, 20, 30, 40, 50, 60, 70]);
    setCommittedRoot(fresh);
    setSteps([
      {
        id: 0,
        description: `Switched to ${nextMode === 'bst' ? 'Binary Search Tree' : 'Binary Tree'}`,
        explanation:
          nextMode === 'bst'
            ? 'BST enforces left < root < right ordering at every node.'
            : 'Binary Tree inserts nodes level-by-level from left to right via BFS.',
        codeLineJava: 1,
        codeLinePython: 1,
        state: layoutTree(fresh, {}, nextMode),
      },
    ]);
    onStepsReady(1, false);
  };

  const handleRunMutationOrSearch = (op: 'insert' | 'search' | 'delete') => {
    setError(null);
    if (op === 'insert' && displayState.nodes.length >= 15) {
      setError('Maximum 15 nodes supported in 3D view for clean layout.');
      return;
    }
    if ((op === 'search' || op === 'delete') && !committedRoot) {
      setError('Tree is empty. Insert nodes first.');
      return;
    }
    const parsed = parseSingleInteger(valueInput);
    if (!parsed.valid) return setError(parsed.error ?? 'Enter a valid integer.');

    if (op === 'insert') {
      runSteps(generateTreeInsertSteps(committedRoot, parsed.value, mode), 'insert', true);
    } else if (op === 'search') {
      runSteps(generateTreeSearchSteps(committedRoot, parsed.value, mode), 'search', false);
    } else {
      runSteps(generateTreeDeleteSteps(committedRoot, parsed.value, mode), 'delete', true);
    }
  };

  const handleTraversal = (order: 'inorder' | 'preorder' | 'postorder') => {
    setError(null);
    if (!committedRoot) {
      setError('Tree is empty. Insert nodes first.');
      return;
    }
    runSteps(generateTreeTraversalSteps(committedRoot, order, mode), order, false);
  };

  const handleRandomize = () => {
    setError(null);
    const uniqueVals = Array.from(new Set(generateRandomIntArray(7, 10, 95)));
    const fresh =
      mode === 'bst'
        ? buildBstFromValues(uniqueVals)
        : buildBinaryTreeLevelOrder(uniqueVals);
    setCommittedRoot(fresh);
    setSteps([
      {
        id: 0,
        description: `Generated random ${mode === 'bst' ? 'BST' : 'Binary Tree'}`,
        explanation: `Built tree with ${uniqueVals.length} nodes.`,
        codeLineJava: 1,
        codeLinePython: 1,
        state: layoutTree(fresh, {}, mode),
      },
    ]);
    onStepsReady(1, false);
  };

  const handleResetSample = () => {
    setError(null);
    const fresh =
      mode === 'bst'
        ? buildBstFromValues(DEFAULT_BST_VALUES)
        : buildBinaryTreeLevelOrder([10, 20, 30, 40, 50, 60, 70]);
    setCommittedRoot(fresh);
    setSteps([
      {
        id: 0,
        description: 'Sample tree restored',
        explanation: 'Ready for operations and traversals.',
        codeLineJava: 1,
        codeLinePython: 1,
        state: layoutTree(fresh, {}, mode),
      },
    ]);
    onStepsReady(1, false);
  };

  const handleClear = () => {
    setError(null);
    setCommittedRoot(null);
    setSteps([
      {
        id: 0,
        description: 'Tree cleared',
        explanation: 'Root is null. Insert a value to create the root node.',
        codeLineJava: 1,
        codeLinePython: 1,
        state: { nodes: [], rootId: null, traversalOrder: [], mode, activeEdgeToId: null },
      },
    ]);
    onStepsReady(1, false);
  };

  const nodeMap = useMemo(() => {
    const m = new Map<string, TreeVisualNode>();
    for (const n of displayState.nodes) m.set(n.id, n);
    return m;
  }, [displayState.nodes]);

  const rootNode = displayState.rootId ? nodeMap.get(displayState.rootId) : undefined;

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#090f22] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Tree Mode Segmented Switch */}
          <div className="max-w-full flex overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleModeSwitch('bst')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'bst'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Binary Search Tree
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('binary')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'binary'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Binary Tree
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Random
            </button>
            <button
              type="button"
              onClick={handleResetSample}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sample
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Operations + Traversals */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="w-full sm:w-auto flex flex-wrap items-center gap-1.5">
            <input
              type="number"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              aria-label="Tree node value"
              className="w-20 sm:w-24 px-2.5 sm:px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="button"
              onClick={() => handleRunMutationOrSearch('insert')}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
            >
              Insert
            </button>
            <button
              type="button"
              onClick={() => handleRunMutationOrSearch('search')}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => handleRunMutationOrSearch('delete')}
              className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors whitespace-nowrap"
            >
              Delete
            </button>
          </div>

          <div className="max-w-full flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5 whitespace-nowrap shrink-0">Traversals:</span>
            {(['inorder', 'preorder', 'postorder'] as const).map((ord) => (
              <button
                key={ord}
                type="button"
                onClick={() => handleTraversal(ord)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors whitespace-nowrap shrink-0 ${
                  operation === ord
                    ? 'border-purple-500/70 bg-purple-600/20 text-purple-600 dark:text-purple-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-purple-500/50'
                }`}
              >
                {ord}
              </button>
            ))}
          </div>
        </div>

        {displayState.traversalOrder.length > 0 && (
          <div className="text-xs font-mono tabular-nums text-cyan-600 dark:text-cyan-300">
            Traversal Output: [{displayState.traversalOrder.join(' → ')}]
          </div>
        )}
        {error && <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>}
      </div>

      <div className="flex-1 min-h-[300px] sm:min-h-[340px]">
        <SceneCanvas
          isDark={isDark}
          showGrid={settings.showGrid}
          showReflections={settings.showReflections}
          cameraPosition={[0, 0.5, 11.8]}
          cameraTarget={[0, 0, 0]}
          gridY={-3.4}
          isEmpty={displayState.nodes.length === 0}
          emptyLabel="Tree is empty. Insert a number to create the root node."
        >
          {/* Animated Edges */}
          {displayState.nodes.map((node) => {
            const left = node.leftId ? nodeMap.get(node.leftId) : undefined;
            const right = node.rightId ? nodeMap.get(node.rightId) : undefined;
            return (
              <React.Fragment key={`edges-${node.id}`}>
                {left && (
                  <TreeEdge3D
                    from={node}
                    to={left}
                    highlighted={node.highlight !== 'default' && left.highlight !== 'default'}
                    isPulseActive={displayState.activeEdgeToId === left.id}
                    isDark={isDark}
                  />
                )}
                {right && (
                  <TreeEdge3D
                    from={node}
                    to={right}
                    highlighted={node.highlight !== 'default' && right.highlight !== 'default'}
                    isPulseActive={displayState.activeEdgeToId === right.id}
                    isDark={isDark}
                  />
                )}
              </React.Fragment>
            );
          })}

          {/* Nodes */}
          {displayState.nodes.map((node) => (
            <TreeNode3D
              key={node.id}
              node={node}
              isDark={isDark}
              onClick={() => setValueInput(String(node.value))}
            />
          ))}

          {/* Root Pointer */}
          {rootNode && (
            <PointerMarker3D
              label="ROOT"
              targetPosition={[rootNode.x, rootNode.y + 1.05, 0]}
              color="#34d399"
            />
          )}
        </SceneCanvas>
      </div>
    </div>
  );
};
