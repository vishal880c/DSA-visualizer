import type {
  AlgorithmStep,
  CodeBlock,
  ComplexityInfo,
  LinearItem,
  SearchingState,
} from '../types/dsa';

export type SearchAlgorithm = 'linear' | 'binary';

export const SEARCHING_COMPLEXITY: Record<SearchAlgorithm, ComplexityInfo> = {
  linear: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Inspects elements sequentially from index 0; works on unsorted or sorted arrays.',
  },
  binary: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
    summary: 'Requires a sorted array; halves the active search interval on each comparison.',
  },
};

export const SEARCHING_CODE: Record<SearchAlgorithm, CodeBlock> = {
  linear: {
    java: [
      'int linearSearch(int[] arr, int target) {',
      '    for (int i = 0; i < arr.length; i++) {',
      '        if (arr[i] == target) {',
      '            return i;',
      '        }',
      '    }',
      '    return -1;',
      '}',
    ],
    python: [
      'def linear_search(arr, target):',
      '    for i in range(len(arr)):',
      '        if arr[i] == target:',
      '            return i',
      '    return -1',
    ],
    pseudocode: [
      'FOR i ← 0 TO n - 1 DO',
      '  IF A[i] == target THEN',
      '    RETURN i',
      '  END IF',
      'RETURN -1',
    ],
  },
  binary: {
    java: [
      'int binarySearch(int[] arr, int target) {',
      '    int low = 0, high = arr.length - 1;',
      '    while (low <= high) {',
      '        int mid = low + (high - low) / 2;',
      '        if (arr[mid] == target) return mid;',
      '        if (arr[mid] < target) low = mid + 1;',
      '        else high = mid - 1;',
      '    }',
      '    return -1;',
      '}',
    ],
    python: [
      'def binary_search(arr, target):',
      '    low, high = 0, len(arr) - 1',
      '    while low <= high:',
      '        mid = (low + high) // 2',
      '        if arr[mid] == target: return mid',
      '        if arr[mid] < target: low = mid + 1',
      '        else: high = mid - 1',
      '    return -1',
    ],
    pseudocode: [
      'low ← 0 ; high ← n - 1',
      'WHILE low ≤ high DO',
      '  mid ← ⌊(low + high) / 2⌋',
      '  IF A[mid] == target THEN RETURN mid',
      '  IF A[mid] < target THEN low ← mid + 1',
      '  ELSE high ← mid - 1',
      'RETURN -1',
    ],
  },
};

let srchUid = 1;
export function makeSearchItems(values: number[]): LinearItem[] {
  return values.map((v) => ({
    id: `src-${srchUid++}`,
    value: v,
    highlight: 'default',
  }));
}

export function generateSearchingSteps(
  items: LinearItem[],
  target: number,
  algo: SearchAlgorithm,
): AlgorithmStep<SearchingState>[] {
  if (items.length === 0) return [];
  if (algo === 'linear') {
    return generateLinearSteps(items, target);
  }
  return generateBinarySteps(items, target);
}

function generateLinearSteps(
  items: LinearItem[],
  target: number,
): AlgorithmStep<SearchingState>[] {
  const steps: AlgorithmStep<SearchingState>[] = [];
  for (let i = 0; i < items.length; i++) {
    steps.push({
      id: steps.length,
      description: `Compare arr[${i}] (${items[i].value}) with ${target}`,
      explanation: `Scanning index ${i}: ${items[i].value} ${items[i].value === target ? '==' : '!='} ${target}.`,
      codeLineJava: 3,
      codeLinePython: 3,
      codeLinePseudo: 2,
      state: {
        items: items.map((it, idx) => ({
          ...it,
          highlight: idx < i ? 'visited' : idx === i ? 'comparing' : 'default',
        })),
        low: 0,
        mid: i,
        high: items.length - 1,
        target,
        foundIndex: null,
        comparisons: i + 1,
      },
      metrics: { comparisons: i + 1 },
    });

    if (items[i].value === target) {
      steps.push({
        id: steps.length,
        description: `Found ${target} at index ${i}!`,
        explanation: `Linear search matched ${target} after ${i + 1} comparison${i === 0 ? '' : 's'}.`,
        codeLineJava: 4,
        codeLinePython: 4,
        codeLinePseudo: 3,
        state: {
          items: items.map((it, idx) => ({
            ...it,
            highlight: idx === i ? 'found' : idx < i ? 'visited' : 'default',
          })),
          low: null,
          mid: i,
          high: null,
          target,
          foundIndex: i,
          comparisons: i + 1,
        },
        metrics: { comparisons: i + 1, foundIndex: i },
      });
      return steps;
    }
  }

  steps.push({
    id: steps.length,
    description: `Target ${target} not found (return -1)`,
    explanation: `Checked all ${items.length} elements without finding ${target}.`,
    codeLineJava: 7,
    codeLinePython: 5,
    codeLinePseudo: 5,
    state: {
      items: items.map((it) => ({ ...it, highlight: 'eliminated' })),
      low: null,
      mid: null,
      high: null,
      target,
      foundIndex: -1,
      comparisons: items.length,
    },
    metrics: { comparisons: items.length, foundIndex: -1 },
  });

  return steps;
}

function generateBinarySteps(
  items: LinearItem[],
  target: number,
): AlgorithmStep<SearchingState>[] {
  const steps: AlgorithmStep<SearchingState>[] = [];
  let low = 0;
  let high = items.length - 1;
  let comparisons = 0;

  steps.push({
    id: 0,
    description: `Initialize search window [low=0, high=${high}]`,
    explanation: `Binary Search starts across the full sorted array of ${items.length} elements.`,
    codeLineJava: 2,
    codeLinePython: 2,
    codeLinePseudo: 1,
    state: {
      items: items.map((it) => ({ ...it, highlight: 'default' })),
      low,
      mid: null,
      high,
      target,
      foundIndex: null,
      comparisons: 0,
    },
  });

  while (low <= high) {
    const mid = Math.floor(low + (high - low) / 2);
    comparisons++;
    const midVal = items[mid].value;

    steps.push({
      id: steps.length,
      description: `Check mid = ${mid} (value: ${midVal}) in [${low}..${high}]`,
      explanation: `Evaluating middle element arr[${mid}] = ${midVal} against target ${target}.`,
      codeLineJava: 5,
      codeLinePython: 5,
      codeLinePseudo: 3,
      state: {
        items: items.map((it, idx) => ({
          ...it,
          highlight:
            idx < low || idx > high
              ? 'eliminated'
              : idx === mid
                ? 'comparing'
                : 'active',
        })),
        low,
        mid,
        high,
        target,
        foundIndex: null,
        comparisons,
      },
      metrics: { comparisons, low, mid, high },
    });

    if (midVal === target) {
      steps.push({
        id: steps.length,
        description: `Found ${target} at mid = ${mid}!`,
        explanation: `arr[${mid}] == ${target}. Returned index ${mid} in ${comparisons} comparison${comparisons === 1 ? '' : 's'}.`,
        codeLineJava: 5,
        codeLinePython: 5,
        codeLinePseudo: 4,
        state: {
          items: items.map((it, idx) => ({
            ...it,
            highlight: idx === mid ? 'found' : idx < low || idx > high ? 'eliminated' : 'default',
          })),
          low,
          mid,
          high,
          target,
          foundIndex: mid,
          comparisons,
        },
        metrics: { comparisons, foundIndex: mid },
      });
      return steps;
    }

    if (midVal < target) {
      low = mid + 1;
      steps.push({
        id: steps.length,
        description: `${midVal} < ${target} → discard left half, set low = ${low}`,
        explanation: `Target must lie strictly right of mid. Narrowing window to [${low}..${high}].`,
        codeLineJava: 6,
        codeLinePython: 6,
        codeLinePseudo: 5,
        state: {
          items: items.map((it, idx) => ({
            ...it,
            highlight: idx < low || idx > high ? 'eliminated' : 'default',
          })),
          low,
          mid: null,
          high,
          target,
          foundIndex: null,
          comparisons,
        },
      });
    } else {
      high = mid - 1;
      steps.push({
        id: steps.length,
        description: `${midVal} > ${target} → discard right half, set high = ${high}`,
        explanation: `Target must lie strictly left of mid. Narrowing window to [${low}..${high}].`,
        codeLineJava: 7,
        codeLinePython: 7,
        codeLinePseudo: 6,
        state: {
          items: items.map((it, idx) => ({
            ...it,
            highlight: idx < low || idx > high ? 'eliminated' : 'default',
          })),
          low,
          mid: null,
          high,
          target,
          foundIndex: null,
          comparisons,
        },
      });
    }
  }

  steps.push({
    id: steps.length,
    description: `Window collapsed (low > high) — ${target} not found`,
    explanation: `Target ${target} does not exist in the array.`,
    codeLineJava: 9,
    codeLinePython: 8,
    codeLinePseudo: 7,
    state: {
      items: items.map((it) => ({ ...it, highlight: 'eliminated' })),
      low,
      mid: null,
      high,
      target,
      foundIndex: -1,
      comparisons,
    },
    metrics: { comparisons, foundIndex: -1 },
  });

  return steps;
}
