import type { AlgorithmStep, ArrayState, CodeBlock, ComplexityInfo, LinearItem } from '../types/dsa';

export type ArrayOperation = 'create' | 'insert' | 'delete' | 'update' | 'search';

export const ARRAY_COMPLEXITY: Record<ArrayOperation, ComplexityInfo> = {
  create: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    summary: 'Allocates contiguous memory for n elements and initializes each slot.',
  },
  insert: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    summary: 'Inserting at the end is O(1); inserting at index i shifts n - i elements right.',
  },
  delete: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    summary: 'Deleting from the end is O(1); deleting at index i shifts subsequent elements left.',
  },
  update: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Direct index addressing computes base + i * size in constant time.',
  },
  search: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Scans indices 0 through n - 1 sequentially until target is matched.',
  },
};

export const ARRAY_CODE: Record<ArrayOperation, CodeBlock> = {
  create: {
    java: [
      'int[] createArray(int[] values) {',
      '    int[] arr = new int[values.length];',
      '    for (int i = 0; i < values.length; i++) {',
      '        arr[i] = values[i];',
      '    }',
      '    return arr;',
      '}',
    ],
    python: [
      'def create_array(values):',
      '    arr = [0] * len(values)',
      '    for i in range(len(values)):',
      '        arr[i] = values[i]',
      '    return arr',
    ],
  },
  insert: {
    java: [
      'int[] insertAt(int[] arr, int index, int value) {',
      '    int[] next = new int[arr.length + 1];',
      '    for (int i = 0; i < index; i++) next[i] = arr[i];',
      '    for (int i = arr.length; i > index; i--) {',
      '        next[i] = arr[i - 1];',
      '    }',
      '    next[index] = value;',
      '    return next;',
      '}',
    ],
    python: [
      'def insert_at(arr, index, value):',
      '    arr.append(0)',
      '    for i in range(len(arr) - 1, index, -1):',
      '        arr[i] = arr[i - 1]',
      '    arr[index] = value',
      '    return arr',
    ],
  },
  delete: {
    java: [
      'int[] deleteAt(int[] arr, int index) {',
      '    int[] next = new int[arr.length - 1];',
      '    for (int i = 0; i < index; i++) next[i] = arr[i];',
      '    for (int i = index; i < arr.length - 1; i++) {',
      '        next[i] = arr[i + 1];',
      '    }',
      '    return next;',
      '}',
    ],
    python: [
      'def delete_at(arr, index):',
      '    for i in range(index, len(arr) - 1):',
      '        arr[i] = arr[i + 1]',
      '    arr.pop()',
      '    return arr',
    ],
  },
  update: {
    java: [
      'void updateAt(int[] arr, int index, int newValue) {',
      '    if (index < 0 || index >= arr.length) return;',
      '    arr[index] = newValue;',
      '}',
    ],
    python: [
      'def update_at(arr, index, new_value):',
      '    if index < 0 or index >= len(arr):',
      '        return',
      '    arr[index] = new_value',
    ],
  },
  search: {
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
  },
};

function cloneItems(items: LinearItem[], resetHighlight = true): LinearItem[] {
  return items.map((item) => ({
    ...item,
    highlight: resetHighlight ? 'default' : item.highlight,
  }));
}

let uidCounter = 1;
export function makeArrayItems(values: number[]): LinearItem[] {
  return values.map((v) => ({
    id: `arr-${uidCounter++}`,
    value: v,
    highlight: 'default',
  }));
}

export function generateArrayCreateSteps(values: number[]): AlgorithmStep<ArrayState>[] {
  const steps: AlgorithmStep<ArrayState>[] = [];
  const items: LinearItem[] = [];

  steps.push({
    id: 0,
    description: `Allocate contiguous array of length ${values.length}`,
    explanation: `Reserving ${values.length} sequential memory slots in the 3D workspace.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: { items: [], activeIndex: null, pointers: [] },
    metrics: { length: values.length },
  });

  values.forEach((val, idx) => {
    items.push({ id: `arr-${uidCounter++}`, value: val, highlight: 'inserted' });
    const snapshot = items.map((it, i) => ({
      ...it,
      highlight: i === idx ? ('inserted' as const) : ('default' as const),
    }));
    steps.push({
      id: steps.length,
      description: `Assign arr[${idx}] = ${val}`,
      explanation: `Writing value ${val} into index ${idx}. Contiguous indexing lets us locate any element in O(1).`,
      codeLineJava: 4,
      codeLinePython: 4,
      state: {
        items: snapshot,
        activeIndex: idx,
        pointers: [{ index: idx, label: 'i', color: 'cyan' }],
      },
      metrics: { index: idx, value: val },
    });
  });

  steps.push({
    id: steps.length,
    description: `Array initialized with ${values.length} elements`,
    explanation: 'All elements are now stored in contiguous memory slots ready for O(1) random access.',
    codeLineJava: 6,
    codeLinePython: 5,
    state: {
      items: cloneItems(items),
      activeIndex: null,
      pointers: [],
    },
  });

  return steps;
}

export function generateArrayInsertSteps(
  current: LinearItem[],
  index: number,
  value: number,
): AlgorithmStep<ArrayState>[] {
  const steps: AlgorithmStep<ArrayState>[] = [];
  const clampedIdx = Math.max(0, Math.min(index, current.length));
  const working = cloneItems(current);

  steps.push({
    id: 0,
    description: `Prepare to insert ${value} at index ${clampedIdx}`,
    explanation: `To keep elements contiguous, elements from index ${clampedIdx} onward must shift one slot to the right.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      items: cloneItems(working),
      activeIndex: clampedIdx < working.length ? clampedIdx : null,
      pointers:
        clampedIdx < working.length
          ? [{ index: clampedIdx, label: 'TARGET', color: 'purple' }]
          : [],
    },
  });

  // Add placeholder slot at end
  working.push({ id: `arr-${uidCounter++}`, value: 0, highlight: 'default' });

  for (let i = working.length - 1; i > clampedIdx; i--) {
    const shiftedVal = working[i - 1].value;
    working[i] = { ...working[i - 1], highlight: 'swapping' };
    working[i - 1] = { id: `arr-${uidCounter++}`, value: shiftedVal, highlight: 'active' };
    steps.push({
      id: steps.length,
      description: `Shift arr[${i - 1}] (${shiftedVal}) → arr[${i}]`,
      explanation: `Moving element ${shiftedVal} from index ${i - 1} to ${i} to open space at index ${clampedIdx}.`,
      codeLineJava: 5,
      codeLinePython: 4,
      state: {
        items: cloneItems(working, false),
        activeIndex: i,
        pointers: [
          { index: i - 1, label: 'FROM', color: 'amber' },
          { index: i, label: 'TO', color: 'cyan' },
        ],
      },
      metrics: { shiftedFrom: i - 1, shiftedTo: i },
    });
    working[i].highlight = 'default';
    working[i - 1].highlight = 'default';
  }

  working[clampedIdx] = { id: `arr-${uidCounter++}`, value, highlight: 'inserted' };
  steps.push({
    id: steps.length,
    description: `Insert ${value} at arr[${clampedIdx}]`,
    explanation: `Slot ${clampedIdx} is now open. Placing ${value} into arr[${clampedIdx}].`,
    codeLineJava: 7,
    codeLinePython: 5,
    state: {
      items: cloneItems(working, false),
      activeIndex: clampedIdx,
      pointers: [{ index: clampedIdx, label: 'INSERTED', color: 'emerald' }],
    },
    metrics: { index: clampedIdx, value },
  });

  steps.push({
    id: steps.length,
    description: `Insertion complete (new length: ${working.length})`,
    explanation: `Array now holds ${working.length} elements.`,
    codeLineJava: 8,
    codeLinePython: 6,
    state: {
      items: cloneItems(working),
      activeIndex: clampedIdx,
      pointers: [],
    },
  });

  return steps;
}

export function generateArrayDeleteSteps(
  current: LinearItem[],
  index: number,
): AlgorithmStep<ArrayState>[] {
  if (current.length === 0 || index < 0 || index >= current.length) return [];
  const steps: AlgorithmStep<ArrayState>[] = [];
  const working = cloneItems(current);
  const removedVal = working[index].value;

  working[index].highlight = 'deleted';
  steps.push({
    id: 0,
    description: `Mark arr[${index}] (${removedVal}) for deletion`,
    explanation: `Removing index ${index}. Subsequent elements must shift left to fill the gap.`,
    codeLineJava: 1,
    codeLinePython: 1,
    state: {
      items: cloneItems(working, false),
      activeIndex: index,
      pointers: [{ index, label: 'DELETE', color: 'rose' }],
    },
  });

  for (let i = index; i < working.length - 1; i++) {
    const shiftedVal = working[i + 1].value;
    working[i] = { ...working[i + 1], highlight: 'swapping' };
    working[i + 1] = { id: `arr-${uidCounter++}`, value: shiftedVal, highlight: 'active' };
    steps.push({
      id: steps.length,
      description: `Shift arr[${i + 1}] (${shiftedVal}) → arr[${i}]`,
      explanation: `Copying value ${shiftedVal} leftward from index ${i + 1} to index ${i}.`,
      codeLineJava: 5,
      codeLinePython: 3,
      state: {
        items: cloneItems(working, false),
        activeIndex: i,
        pointers: [
          { index: i, label: 'TO', color: 'cyan' },
          { index: i + 1, label: 'FROM', color: 'amber' },
        ],
      },
    });
    working[i].highlight = 'default';
  }

  working.pop();
  steps.push({
    id: steps.length,
    description: `Pop trailing slot (removed ${removedVal})`,
    explanation: `All elements shifted left. Array length is now ${working.length}.`,
    codeLineJava: 7,
    codeLinePython: 4,
    state: {
      items: cloneItems(working),
      activeIndex: null,
      pointers: [],
    },
  });

  return steps;
}

export function generateArrayUpdateSteps(
  current: LinearItem[],
  index: number,
  newValue: number,
): AlgorithmStep<ArrayState>[] {
  if (index < 0 || index >= current.length) return [];
  const steps: AlgorithmStep<ArrayState>[] = [];
  const working = cloneItems(current);
  const oldValue = working[index].value;

  working[index].highlight = 'active';
  steps.push({
    id: 0,
    description: `Locate arr[${index}] (current value: ${oldValue})`,
    explanation: `Direct memory offset calculation reaches index ${index} in O(1) constant time.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      items: cloneItems(working, false),
      activeIndex: index,
      pointers: [{ index, label: 'INDEX', color: 'cyan' }],
    },
  });

  working[index] = { ...working[index], value: newValue, highlight: 'found' };
  steps.push({
    id: 1,
    description: `Update arr[${index}] = ${newValue}`,
    explanation: `Replaced ${oldValue} with ${newValue} in-place without shifting any other elements.`,
    codeLineJava: 3,
    codeLinePython: 4,
    state: {
      items: cloneItems(working, false),
      activeIndex: index,
      pointers: [{ index, label: 'UPDATED', color: 'emerald' }],
    },
  });

  steps.push({
    id: 2,
    description: `Update complete at index ${index}`,
    explanation: `arr[${index}] now holds ${newValue}.`,
    codeLineJava: 4,
    codeLinePython: 4,
    state: {
      items: cloneItems(working),
      activeIndex: index,
      pointers: [],
    },
  });

  return steps;
}

export function generateArraySearchSteps(
  current: LinearItem[],
  target: number,
): AlgorithmStep<ArrayState>[] {
  const steps: AlgorithmStep<ArrayState>[] = [];
  const working = cloneItems(current);

  for (let i = 0; i < working.length; i++) {
    const stepItems = cloneItems(working).map((it, idx) => ({
      ...it,
      highlight:
        idx < i ? ('visited' as const) : idx === i ? ('comparing' as const) : ('default' as const),
    }));

    steps.push({
      id: steps.length,
      description: `Compare arr[${i}] (${working[i].value}) with target ${target}`,
      explanation: `Checking index ${i}: is ${working[i].value} equal to ${target}?`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        items: stepItems,
        activeIndex: i,
        pointers: [{ index: i, label: 'i', color: 'cyan' }],
      },
      metrics: { comparisons: i + 1, activeIndex: i },
    });

    if (working[i].value === target) {
      const foundItems = stepItems.map((it, idx) => ({
        ...it,
        highlight: idx === i ? ('found' as const) : it.highlight,
      }));
      steps.push({
        id: steps.length,
        description: `Found ${target} at index ${i}!`,
        explanation: `Match confirmed at index ${i} after ${i + 1} comparison${i === 0 ? '' : 's'}. Returning ${i}.`,
        codeLineJava: 4,
        codeLinePython: 4,
        state: {
          items: foundItems,
          activeIndex: i,
          pointers: [{ index: i, label: 'FOUND', color: 'emerald' }],
        },
        metrics: { comparisons: i + 1, foundIndex: i },
      });
      return steps;
    }
  }

  steps.push({
    id: steps.length,
    description: `Target ${target} not found (return -1)`,
    explanation: `Scanned all ${working.length} elements without matching ${target}.`,
    codeLineJava: 7,
    codeLinePython: 5,
    state: {
      items: working.map((it) => ({ ...it, highlight: 'eliminated' })),
      activeIndex: null,
      pointers: [],
    },
    metrics: { comparisons: working.length, foundIndex: -1 },
  });

  return steps;
}
