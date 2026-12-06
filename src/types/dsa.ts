export type ModuleId =
  | 'dashboard'
  | 'notes'
  | 'placement'
  | 'problems'
  | 'java-course'
  | 'python-course'
  | 'chatbot'
  | 'arrays'
  | 'stack'
  | 'queue'
  | 'linked-list'
  | 'trees'
  | 'sorting'
  | 'searching'
  | 'admin'
  | 'settings';

export type CodeLanguage = 'java' | 'python';

export type NodeHighlightState =
  | 'default'
  | 'active'
  | 'comparing'
  | 'swapping'
  | 'found'
  | 'inserted'
  | 'deleted'
  | 'sorted'
  | 'eliminated'
  | 'visited';

export interface ComplexityInfo {
  best: string;
  average: string;
  worst: string;
  space: string;
  summary: string;
}

export interface CodeBlock {
  java: string[];
  python: string[];
  pseudocode?: string[];
}

export interface AlgorithmStep<TState> {
  id: number;
  description: string;
  explanation: string;
  codeLineJava: number; // 1-indexed line number
  codeLinePython: number; // 1-indexed line number
  codeLinePseudo?: number; // 1-indexed line number
  state: TState;
  metrics?: Record<string, string | number>;
}

export interface LinearItem {
  id: string;
  value: number;
  highlight: NodeHighlightState;
}

export interface PointerMarker {
  index: number;
  label: string;
  color: 'cyan' | 'purple' | 'blue' | 'amber' | 'emerald' | 'rose';
}

export interface ArrayState {
  items: LinearItem[];
  activeIndex: number | null;
  pointers: PointerMarker[];
}

export type StructureAlertStatus = 'normal' | 'overflow' | 'underflow';

export interface FloatingBlockState {
  item: LinearItem;
  position: [number, number, number];
}

export interface StackState {
  items: LinearItem[];
  topIndex: number;
  capacity: number;
  peekedValue: number | null;
  status: StructureAlertStatus;
  floatingBlock: FloatingBlockState | null;
}

export interface QueueState {
  slots: Array<LinearItem | null>;
  frontIndex: number;
  rearIndex: number;
  size: number;
  capacity: number;
  peekedValue: number | null;
  status: StructureAlertStatus;
  floatingBlock: FloatingBlockState | null;
}

export interface LinkedListNodeVisual {
  id: string;
  value: number;
  highlight: NodeHighlightState;
  nextId: string | null;
  yOffset?: number;
}

export interface LinkedListState {
  nodes: LinkedListNodeVisual[];
  activePointerId: string | null;
  activePointerIndex: number | null;
  pointerLabel: string | null;
  activeEdgeFromId: string | null;
  traversalOrder: number[];
}

export interface TreeVisualNode {
  id: string;
  value: number;
  x: number;
  y: number;
  leftId: string | null;
  rightId: string | null;
  highlight: NodeHighlightState;
}

export interface TreeState {
  nodes: TreeVisualNode[];
  rootId: string | null;
  traversalOrder: number[];
  mode: 'bst' | 'binary';
  activeEdgeToId?: string | null;
}

export interface PartitionMarker {
  start: number;
  end: number;
  label: string;
  color: 'cyan' | 'purple' | 'emerald' | 'amber';
}

export interface SortingState {
  items: LinearItem[];
  comparisons: number;
  swaps: number;
  range: [number, number] | null;
  midIndex?: number | null;
  partitions?: PartitionMarker[];
}

export interface SearchingState {
  items: LinearItem[];
  low: number | null;
  mid: number | null;
  high: number | null;
  target: number;
  foundIndex: number | null;
  comparisons: number;
}

export interface SearchableEntry {
  id: string;
  moduleId: ModuleId;
  title: string;
  subtitle: string;
  operation?: string;
  keywords: string[];
}

export interface LearningStats {
  operationsRun: number;
  modulesExplored: ModuleId[];
  quizzesAnswered: number;
  quizzesCorrect: number;
}

export interface AppSettings {
  defaultLanguage: CodeLanguage;
  defaultSpeed: number;
  showGrid: boolean;
  showReflections: boolean;
  autoPlayOnRun: boolean;
}
