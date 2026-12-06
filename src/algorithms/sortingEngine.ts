import type {
  AlgorithmStep,
  CodeBlock,
  ComplexityInfo,
  LinearItem,
  PartitionMarker,
  SortingState,
} from '../types/dsa';

export type SortingAlgorithm = 'bubble' | 'selection' | 'insertion' | 'merge';

export const SORTING_COMPLEXITY: Record<SortingAlgorithm, ComplexityInfo> = {
  bubble: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    summary: 'Repeatedly swaps adjacent out-of-order pairs so the largest element bubbles to the end each pass.',
  },
  selection: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    summary: 'Selects the minimum element from the unsorted suffix and swaps it into position i.',
  },
  insertion: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    summary: 'Builds a sorted prefix one element at a time by shifting larger items rightward.',
  },
  merge: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    summary: 'Divide-and-conquer algorithm splitting into halves recursively and merging sorted runs.',
  },
};

export const SORTING_CODE: Record<SortingAlgorithm, CodeBlock> = {
  bubble: {
    java: [
      'void bubbleSort(int[] arr) {',
      '    int n = arr.length;',
      '    for (int i = 0; i < n - 1; i++) {',
      '        for (int j = 0; j < n - i - 1; j++) {',
      '            if (arr[j] > arr[j + 1]) {',
      '                swap(arr, j, j + 1);',
      '            }',
      '        }',
      '    }',
      '}',
    ],
    python: [
      'def bubble_sort(arr):',
      '    n = len(arr)',
      '    for i in range(n - 1):',
      '        for j in range(n - i - 1):',
      '            if arr[j] > arr[j + 1]:',
      '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
    ],
    pseudocode: [
      'FOR i ← 0 TO n - 2 DO',
      '  FOR j ← 0 TO n - i - 2 DO',
      '    IF A[j] > A[j + 1] THEN',
      '      SWAP A[j] AND A[j + 1]',
      '  MARK A[n - i - 1] AS SORTED',
      'END FOR',
    ],
  },
  selection: {
    java: [
      'void selectionSort(int[] arr) {',
      '    for (int i = 0; i < arr.length - 1; i++) {',
      '        int minIdx = i;',
      '        for (int j = i + 1; j < arr.length; j++) {',
      '            if (arr[j] < arr[minIdx]) minIdx = j;',
      '        }',
      '        swap(arr, i, minIdx);',
      '    }',
      '}',
    ],
    python: [
      'def selection_sort(arr):',
      '    for i in range(len(arr) - 1):',
      '        min_idx = i',
      '        for j in range(i + 1, len(arr)):',
      '            if arr[j] < arr[min_idx]:',
      '                min_idx = j',
      '        arr[i], arr[min_idx] = arr[min_idx], arr[i]',
    ],
    pseudocode: [
      'FOR i ← 0 TO n - 2 DO',
      '  minIdx ← i',
      '  FOR j ← i + 1 TO n - 1 DO',
      '    IF A[j] < A[minIdx] THEN minIdx ← j',
      '  SWAP A[i] AND A[minIdx]',
      'END FOR',
    ],
  },
  insertion: {
    java: [
      'void insertionSort(int[] arr) {',
      '    for (int i = 1; i < arr.length; i++) {',
      '        int key = arr[i], j = i - 1;',
      '        while (j >= 0 && arr[j] > key) {',
      '            arr[j + 1] = arr[j];',
      '            j--;',
      '        }',
      '        arr[j + 1] = key;',
      '    }',
      '}',
    ],
    python: [
      'def insertion_sort(arr):',
      '    for i in range(1, len(arr)):',
      '        key = arr[i]',
      '        j = i - 1',
      '        while j >= 0 and arr[j] > key:',
      '            arr[j + 1] = arr[j]',
      '            j -= 1',
      '        arr[j + 1] = key',
    ],
    pseudocode: [
      'FOR i ← 1 TO n - 1 DO',
      '  key ← A[i]; j ← i - 1',
      '  WHILE j ≥ 0 AND A[j] > key DO',
      '    A[j + 1] ← A[j]; j ← j - 1',
      '  A[j + 1] ← key',
      'END FOR',
    ],
  },
  merge: {
    java: [
      'void mergeSort(int[] arr, int l, int r) {',
      '    if (l >= r) return;',
      '    int mid = l + (r - l) / 2;',
      '    mergeSort(arr, l, mid);',
      '    mergeSort(arr, mid + 1, r);',
      '    // merge sorted halves [l..mid] & [mid+1..r]',
      '    while (i < left.len && j < right.len)',
      '        arr[k++] = (left[i] <= right[j]) ? left[i++] : right[j++];',
      '    copyRemaining(left, right, arr, k);',
      '}',
    ],
    python: [
      'def merge_sort(arr, l, r):',
      '    if l >= r: return',
      '    mid = (l + r) // 2',
      '    merge_sort(arr, l, mid)',
      '    merge_sort(arr, mid + 1, r)',
      '    # merge sorted halves [l..mid] & [mid+1..r]',
      '    while i < len(left) and j < len(right):',
      '        arr[k] = left[i] if left[i] <= right[j] else right[j]',
      '    copy_remaining(left, right, arr, k)',
    ],
    pseudocode: [
      'IF l ≥ r THEN RETURN',
      'mid ← ⌊(l + r) / 2⌋',
      'MERGE_SORT(A, l, mid) ; MERGE_SORT(A, mid + 1, r)',
      'WHILE L and R both have items DO',
      '  PICK smaller front element → A[k++]',
      'COPY any leftover items from L or R',
    ],
  },
};

let sortUid = 1;
export function makeSortItems(values: number[]): LinearItem[] {
  return values.map((v) => ({
    id: `srt-${sortUid++}`,
    value: v,
    highlight: 'default',
  }));
}

export function generateSortingSteps(
  initial: LinearItem[],
  algo: SortingAlgorithm,
): AlgorithmStep<SortingState>[] {
  if (initial.length === 0) return [];
  switch (algo) {
    case 'bubble':
      return generateBubbleSortSteps(initial);
    case 'selection':
      return generateSelectionSortSteps(initial);
    case 'insertion':
      return generateInsertionSortSteps(initial);
    case 'merge':
      return generateMergeSortSteps(initial);
  }
}

function snap(items: LinearItem[]): LinearItem[] {
  const seen = new Set<string>();
  return items.map((it) => {
    let id = it.id;
    if (seen.has(id)) {
      id = `srt-${sortUid++}`;
    }
    seen.add(id);
    return { ...it, id };
  });
}

function generateBubbleSortSteps(initial: LinearItem[]): AlgorithmStep<SortingState>[] {
  const steps: AlgorithmStep<SortingState>[] = [];
  const arr = initial.map((it) => ({ ...it, highlight: 'default' as const }));
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;
  const sortedSet = new Set<number>();

  const buildPartitions = (unsortedEnd: number): PartitionMarker[] => {
    const p: PartitionMarker[] = [{ start: 0, end: unsortedEnd, label: `UNSORTED [0..${unsortedEnd}]`, color: 'cyan' }];
    if (unsortedEnd < n - 1) {
      p.push({ start: unsortedEnd + 1, end: n - 1, label: `SORTED [${unsortedEnd + 1}..${n - 1}]`, color: 'emerald' });
    }
    return p;
  };

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const passEnd = n - i - 1;
    for (let j = 0; j < passEnd; j++) {
      comparisons++;
      const view = snap(arr).map((it, idx) => ({
        ...it,
        highlight:
          idx === j || idx === j + 1
            ? ('comparing' as const)
            : sortedSet.has(idx)
              ? ('sorted' as const)
              : ('default' as const),
      }));

      steps.push({
        id: steps.length,
        description: `Compare arr[${j}] (${arr[j].value}) and arr[${j + 1}] (${arr[j + 1].value})`,
        explanation: `Checking if ${arr[j].value} > ${arr[j + 1].value}.`,
        codeLineJava: 5,
        codeLinePython: 5,
        codeLinePseudo: 3,
        state: {
          items: view,
          comparisons,
          swaps,
          range: [0, passEnd],
          partitions: buildPartitions(passEnd),
        },
        metrics: { comparisons, swaps },
      });

      if (arr[j].value > arr[j + 1].value) {
        swaps++;
        swapped = true;
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;

        const swapView = snap(arr).map((it, idx) => ({
          ...it,
          highlight:
            idx === j || idx === j + 1
              ? ('swapping' as const)
              : sortedSet.has(idx)
                ? ('sorted' as const)
                : ('default' as const),
        }));

        steps.push({
          id: steps.length,
          description: `Swap ${arr[j + 1].value} and ${arr[j].value}`,
          explanation: `${arr[j + 1].value} > ${arr[j].value}, swapping adjacent elements.`,
          codeLineJava: 6,
          codeLinePython: 6,
          codeLinePseudo: 4,
          state: {
            items: swapView,
            comparisons,
            swaps,
            range: [0, passEnd],
            partitions: buildPartitions(passEnd),
          },
          metrics: { comparisons, swaps },
        });
      }
    }
    sortedSet.add(passEnd);
    steps.push({
      id: steps.length,
      description: `Pass ${i + 1} settled — arr[${passEnd}] (${arr[passEnd].value}) sorted`,
      explanation: `Largest element of pass ${i + 1} reached index ${passEnd}.`,
      codeLineJava: 8,
      codeLinePython: 4,
      codeLinePseudo: 5,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: sortedSet.has(idx) ? ('sorted' as const) : ('default' as const),
        })),
        comparisons,
        swaps,
        range: passEnd > 0 ? [0, passEnd - 1] : null,
        partitions: buildPartitions(Math.max(0, passEnd - 1)),
      },
      metrics: { comparisons, swaps },
    });
    if (!swapped) break;
  }

  steps.push({
    id: steps.length,
    description: `Bubble Sort complete (${comparisons} comparisons, ${swaps} swaps)`,
    explanation: `All ${n} elements are now sorted in ascending order.`,
    codeLineJava: 10,
    codeLinePython: 6,
    codeLinePseudo: 6,
    state: {
      items: snap(arr).map((it) => ({ ...it, highlight: 'sorted' })),
      comparisons,
      swaps,
      range: null,
      partitions: [{ start: 0, end: n - 1, label: `SORTED [0..${n - 1}]`, color: 'emerald' }],
    },
    metrics: { comparisons, swaps },
  });

  return steps;
}

function generateSelectionSortSteps(initial: LinearItem[]): AlgorithmStep<SortingState>[] {
  const steps: AlgorithmStep<SortingState>[] = [];
  const arr = initial.map((it) => ({ ...it, highlight: 'default' as const }));
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  const buildPartitions = (sortedEnd: number): PartitionMarker[] => {
    const p: PartitionMarker[] = [];
    if (sortedEnd >= 0) {
      p.push({ start: 0, end: sortedEnd, label: `SORTED [0..${sortedEnd}]`, color: 'emerald' });
    }
    if (sortedEnd + 1 <= n - 1) {
      p.push({ start: sortedEnd + 1, end: n - 1, label: `UNSORTED [${sortedEnd + 1}..${n - 1}]`, color: 'cyan' });
    }
    return p;
  };

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    steps.push({
      id: steps.length,
      description: `Start pass i=${i}: assume minIdx = ${i} (${arr[i].value})`,
      explanation: `Scanning [${i + 1}..${n - 1}] to find the smallest remaining element.`,
      codeLineJava: 3,
      codeLinePython: 3,
      codeLinePseudo: 2,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx < i ? 'sorted' : idx === minIdx ? 'active' : 'default',
        })),
        comparisons,
        swaps,
        range: [i, n - 1],
        partitions: buildPartitions(i - 1),
      },
    });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      const view = snap(arr).map((it, idx) => ({
        ...it,
        highlight:
          idx < i
            ? ('sorted' as const)
            : idx === minIdx
              ? ('active' as const)
              : idx === j
                ? ('comparing' as const)
                : ('default' as const),
      }));

      steps.push({
        id: steps.length,
        description: `Compare arr[${j}] (${arr[j].value}) < current min arr[${minIdx}] (${arr[minIdx].value})`,
        explanation: `Checking whether ${arr[j].value} is smaller than current minimum ${arr[minIdx].value}.`,
        codeLineJava: 5,
        codeLinePython: 5,
        codeLinePseudo: 4,
        state: {
          items: view,
          comparisons,
          swaps,
          range: [i, n - 1],
          partitions: buildPartitions(i - 1),
        },
        metrics: { comparisons, swaps },
      });

      if (arr[j].value < arr[minIdx].value) {
        minIdx = j;
        steps.push({
          id: steps.length,
          description: `Update minIdx → ${minIdx} (${arr[minIdx].value})`,
          explanation: `${arr[minIdx].value} is the new minimum in unsorted suffix [${i}..${n - 1}].`,
          codeLineJava: 5,
          codeLinePython: 6,
          codeLinePseudo: 4,
          state: {
            items: snap(arr).map((it, idx) => ({
              ...it,
              highlight: idx < i ? 'sorted' : idx === minIdx ? 'active' : 'default',
            })),
            comparisons,
            swaps,
            range: [i, n - 1],
            partitions: buildPartitions(i - 1),
          },
          metrics: { comparisons, swaps },
        });
      }
    }

    if (minIdx !== i) {
      swaps++;
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
      const swapView = snap(arr).map((it, idx) => ({
        ...it,
        highlight:
          idx < i
            ? ('sorted' as const)
            : idx === i || idx === minIdx
              ? ('swapping' as const)
              : ('default' as const),
      }));
      steps.push({
        id: steps.length,
        description: `Swap min ${arr[i].value} into position ${i}`,
        explanation: `Placing selected minimum ${arr[i].value} at sorted boundary index ${i}.`,
        codeLineJava: 7,
        codeLinePython: 7,
        codeLinePseudo: 5,
        state: {
          items: swapView,
          comparisons,
          swaps,
          range: [i, n - 1],
          partitions: buildPartitions(i),
        },
        metrics: { comparisons, swaps },
      });
    }
  }

  steps.push({
    id: steps.length,
    description: `Selection Sort complete (${comparisons} comparisons, ${swaps} swaps)`,
    explanation: `All ${n} elements are sorted.`,
    codeLineJava: 9,
    codeLinePython: 7,
    codeLinePseudo: 6,
    state: {
      items: snap(arr).map((it) => ({ ...it, highlight: 'sorted' })),
      comparisons,
      swaps,
      range: null,
      partitions: [{ start: 0, end: n - 1, label: `SORTED [0..${n - 1}]`, color: 'emerald' }],
    },
    metrics: { comparisons, swaps },
  });

  return steps;
}

function generateInsertionSortSteps(initial: LinearItem[]): AlgorithmStep<SortingState>[] {
  const steps: AlgorithmStep<SortingState>[] = [];
  const arr = initial.map((it) => ({ ...it, highlight: 'default' as const }));
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  const buildPartitions = (sortedEnd: number): PartitionMarker[] => {
    const p: PartitionMarker[] = [{ start: 0, end: sortedEnd, label: `SORTED PREFIX [0..${sortedEnd}]`, color: 'emerald' }];
    if (sortedEnd + 1 <= n - 1) {
      p.push({ start: sortedEnd + 1, end: n - 1, label: `UNSORTED [${sortedEnd + 1}..${n - 1}]`, color: 'cyan' });
    }
    return p;
  };

  for (let i = 1; i < n; i++) {
    const keyItem = arr[i];
    let j = i - 1;

    steps.push({
      id: steps.length,
      description: `Pick key = ${keyItem.value} at index ${i}`,
      explanation: `Inserting ${keyItem.value} into sorted prefix [0..${i - 1}].`,
      codeLineJava: 3,
      codeLinePython: 3,
      codeLinePseudo: 2,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx === i ? 'active' : idx < i ? 'sorted' : 'default',
        })),
        comparisons,
        swaps,
        range: [0, i],
        partitions: buildPartitions(i - 1),
      },
    });

    while (j >= 0) {
      comparisons++;
      steps.push({
        id: steps.length,
        description: `Compare arr[${j}] (${arr[j].value}) > key (${keyItem.value})`,
        explanation:
          arr[j].value > keyItem.value
            ? `${arr[j].value} > ${keyItem.value}: need to shift ${arr[j].value} rightward.`
            : `${arr[j].value} <= ${keyItem.value}: found insertion slot ${j + 1}.`,
        codeLineJava: 4,
        codeLinePython: 5,
        codeLinePseudo: 3,
        state: {
          items: snap(arr).map((it, idx) => ({
            ...it,
            highlight:
              idx === j
                ? 'comparing'
                : idx === j + 1
                  ? 'active'
                  : idx <= i
                    ? 'sorted'
                    : 'default',
          })),
          comparisons,
          swaps,
          range: [0, i],
          partitions: buildPartitions(i),
        },
        metrics: { comparisons, swaps },
      });

      if (arr[j].value > keyItem.value) {
        swaps++;
        arr[j + 1] = arr[j];
        arr[j] = keyItem;
        steps.push({
          id: steps.length,
          description: `Shift ${arr[j + 1].value} right → slot ${j + 1}`,
          explanation: `Moved ${arr[j + 1].value} right; key ${keyItem.value} advances left to index ${j}.`,
          codeLineJava: 5,
          codeLinePython: 6,
          codeLinePseudo: 4,
          state: {
            items: snap(arr).map((it, idx) => ({
              ...it,
              highlight:
                idx === j
                  ? 'active'
                  : idx === j + 1
                    ? 'swapping'
                    : idx <= i
                      ? 'sorted'
                      : 'default',
            })),
            comparisons,
            swaps,
            range: [0, i],
            partitions: buildPartitions(i),
          },
          metrics: { comparisons, swaps },
        });
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = keyItem;
    steps.push({
      id: steps.length,
      description: `Place key ${keyItem.value} at sorted slot ${j + 1}`,
      explanation: `Prefix [0..${i}] is now sorted.`,
      codeLineJava: 8,
      codeLinePython: 8,
      codeLinePseudo: 5,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx <= i ? 'sorted' : 'default',
        })),
        comparisons,
        swaps,
        range: [0, i],
        partitions: buildPartitions(i),
      },
      metrics: { comparisons, swaps },
    });
  }

  steps.push({
    id: steps.length,
    description: `Insertion Sort complete (${comparisons} comparisons, ${swaps} shifts)`,
    explanation: `All ${n} elements are sorted.`,
    codeLineJava: 10,
    codeLinePython: 8,
    codeLinePseudo: 6,
    state: {
      items: snap(arr).map((it) => ({ ...it, highlight: 'sorted' })),
      comparisons,
      swaps,
      range: null,
      partitions: [{ start: 0, end: n - 1, label: `SORTED [0..${n - 1}]`, color: 'emerald' }],
    },
    metrics: { comparisons, swaps },
  });

  return steps;
}

function generateMergeSortSteps(initial: LinearItem[]): AlgorithmStep<SortingState>[] {
  const steps: AlgorithmStep<SortingState>[] = [];
  const arr: LinearItem[] = initial.map((it) => ({ ...it, highlight: 'default' }));
  let comparisons = 0;
  let writes = 0;

  function merge(l: number, mid: number, r: number) {
    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;

    const splitPartitions: PartitionMarker[] = [
      { start: l, end: mid, label: `LEFT [${l}..${mid}]`, color: 'cyan' },
      { start: mid + 1, end: r, label: `RIGHT [${mid + 1}..${r}]`, color: 'purple' },
    ];

    steps.push({
      id: steps.length,
      description: `Merge sorted halves [${l}..${mid}] and [${mid + 1}..${r}]`,
      explanation: `Combining left (${left.map((x) => x.value).join(', ')}) and right (${right.map((x) => x.value).join(', ')}).`,
      codeLineJava: 6,
      codeLinePython: 6,
      codeLinePseudo: 4,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx >= l && idx <= r ? 'comparing' : 'default',
        })),
        comparisons,
        swaps: writes,
        range: [l, r],
        midIndex: mid,
        partitions: splitPartitions,
      },
    });

    while (i < left.length && j < right.length) {
      comparisons++;
      if (left[i].value <= right[j].value) {
        arr[k] = { ...left[i], highlight: 'inserted' };
        i++;
      } else {
        arr[k] = { ...right[j], highlight: 'inserted' };
        j++;
      }
      writes++;
      steps.push({
        id: steps.length,
        description: `Write smaller element ${arr[k].value} → index ${k}`,
        explanation: `Selected front element ${arr[k].value} into merged position ${k}.`,
        codeLineJava: 8,
        codeLinePython: 8,
        codeLinePseudo: 5,
        state: {
          items: snap(arr).map((it, idx) => ({
            ...it,
            highlight: idx === k ? 'swapping' : idx >= l && idx < k ? 'sorted' : 'default',
          })),
          comparisons,
          swaps: writes,
          range: [l, r],
          midIndex: mid,
          partitions: splitPartitions,
        },
        metrics: { comparisons, writes },
      });
      k++;
    }

    while (i < left.length) {
      arr[k] = { ...left[i], highlight: 'inserted' };
      writes++;
      steps.push({
        id: steps.length,
        description: `Copy leftover ${arr[k].value} from left → index ${k}`,
        explanation: `Right half exhausted; copying remaining left value ${arr[k].value}.`,
        codeLineJava: 9,
        codeLinePython: 9,
        codeLinePseudo: 6,
        state: {
          items: snap(arr).map((it, idx) => ({
            ...it,
            highlight: idx === k ? 'swapping' : idx >= l && idx < k ? 'sorted' : 'default',
          })),
          comparisons,
          swaps: writes,
          range: [l, r],
          midIndex: mid,
          partitions: splitPartitions,
        },
        metrics: { comparisons, writes },
      });
      i++;
      k++;
    }

    while (j < right.length) {
      arr[k] = { ...right[j], highlight: 'inserted' };
      writes++;
      steps.push({
        id: steps.length,
        description: `Copy leftover ${arr[k].value} from right → index ${k}`,
        explanation: `Left half exhausted; copying remaining right value ${arr[k].value}.`,
        codeLineJava: 9,
        codeLinePython: 9,
        codeLinePseudo: 6,
        state: {
          items: snap(arr).map((it, idx) => ({
            ...it,
            highlight: idx === k ? 'swapping' : idx >= l && idx < k ? 'sorted' : 'default',
          })),
          comparisons,
          swaps: writes,
          range: [l, r],
          midIndex: mid,
          partitions: splitPartitions,
        },
        metrics: { comparisons, writes },
      });
      j++;
      k++;
    }

    steps.push({
      id: steps.length,
      description: `Merged partition [${l}..${r}] sorted`,
      explanation: `Subarray [${l}..${r}] is now sorted.`,
      codeLineJava: 9,
      codeLinePython: 9,
      codeLinePseudo: 6,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx >= l && idx <= r ? 'sorted' : 'default',
        })),
        comparisons,
        swaps: writes,
        range: [l, r],
        midIndex: null,
        partitions: [{ start: l, end: r, label: `MERGED [${l}..${r}]`, color: 'emerald' }],
      },
    });
  }

  function sort(l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    steps.push({
      id: steps.length,
      description: `Split partition [${l}..${r}] at mid = ${mid}`,
      explanation: `Dividing [${l}..${r}] into Left [${l}..${mid}] and Right [${mid + 1}..${r}].`,
      codeLineJava: 3,
      codeLinePython: 3,
      codeLinePseudo: 2,
      state: {
        items: snap(arr).map((it, idx) => ({
          ...it,
          highlight: idx >= l && idx <= r ? 'active' : 'default',
        })),
        comparisons,
        swaps: writes,
        range: [l, r],
        midIndex: mid,
        partitions: [
          { start: l, end: mid, label: `LEFT [${l}..${mid}]`, color: 'cyan' },
          { start: mid + 1, end: r, label: `RIGHT [${mid + 1}..${r}]`, color: 'purple' },
        ],
      },
    });
    sort(l, mid);
    sort(mid + 1, r);
    merge(l, mid, r);
  }

  sort(0, arr.length - 1);

  steps.push({
    id: steps.length,
    description: `Merge Sort complete (${comparisons} comparisons, ${writes} writes)`,
    explanation: `All ${arr.length} elements are sorted in O(n log n) time.`,
    codeLineJava: 10,
    codeLinePython: 9,
    codeLinePseudo: 6,
    state: {
      items: snap(arr).map((it) => ({ ...it, highlight: 'sorted' })),
      comparisons,
      swaps: writes,
      range: null,
      midIndex: null,
      partitions: [{ start: 0, end: arr.length - 1, label: `SORTED [0..${arr.length - 1}]`, color: 'emerald' }],
    },
    metrics: { comparisons, writes },
  });

  return steps;
}
