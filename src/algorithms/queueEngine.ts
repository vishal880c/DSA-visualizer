import type { AlgorithmStep, CodeBlock, ComplexityInfo, LinearItem, QueueState } from '../types/dsa';

export type QueueOperation = 'enqueue' | 'dequeue' | 'peek';

export const QUEUE_CAPACITY = 8;
export const QUEUE_SLOT_SPACING = 1.55;

export function getQueueSlotX(index: number, capacity = QUEUE_CAPACITY): number {
  const offset = ((capacity - 1) * QUEUE_SLOT_SPACING) / 2;
  return index * QUEUE_SLOT_SPACING - offset;
}

export class BoundedCircularQueue<T> {
  private readonly buffer: Array<T | null>;
  private _front = -1;
  private _rear = -1;
  private _size = 0;
  readonly capacity: number;

  constructor(
    capacity = QUEUE_CAPACITY,
    initial?: {
      slots?: Array<T | null>;
      frontIndex?: number;
      rearIndex?: number;
      size?: number;
    },
  ) {
    if (capacity < 1) {
      throw new Error('Queue capacity must be at least 1.');
    }
    this.capacity = capacity;
    this.buffer = new Array<T | null>(capacity).fill(null);

    if (initial?.slots) {
      for (let i = 0; i < Math.min(capacity, initial.slots.length); i += 1) {
        this.buffer[i] = initial.slots[i] ?? null;
      }
      this._front = initial.frontIndex ?? -1;
      this._rear = initial.rearIndex ?? -1;
      this._size = initial.size ?? this.buffer.filter((s) => s !== null).length;
      if (this._size === 0) {
        this._front = -1;
        this._rear = -1;
      }
    }
  }

  get frontIndex(): number {
    return this._front;
  }

  get rearIndex(): number {
    return this._rear;
  }

  get size(): number {
    return this._size;
  }

  isEmpty(): boolean {
    return this._size === 0;
  }

  isFull(): boolean {
    return this._size === this.capacity;
  }

  enqueue(item: T): { rearIndex: number; frontIndex: number } {
    if (this.isFull()) {
      throw new Error('Queue Overflow');
    }
    if (this._size === 0) {
      this._front = 0;
      this._rear = 0;
    } else {
      this._rear = (this._rear + 1) % this.capacity;
    }
    this.buffer[this._rear] = item;
    this._size += 1;
    return { rearIndex: this._rear, frontIndex: this._front };
  }

  dequeue(): T {
    if (this.isEmpty()) {
      throw new Error('Queue Underflow');
    }
    const removed = this.buffer[this._front] as T;
    this.buffer[this._front] = null;
    this._size -= 1;
    if (this._size === 0) {
      this._front = -1;
      this._rear = -1;
    } else {
      this._front = (this._front + 1) % this.capacity;
    }
    return removed;
  }

  peek(): T {
    if (this.isEmpty()) {
      throw new Error('Queue Underflow');
    }
    return this.buffer[this._front] as T;
  }

  snapshotSlots(): Array<T | null> {
    return [...this.buffer];
  }

  toFifoArray(): T[] {
    const out: T[] = [];
    for (let i = 0; i < this._size; i += 1) {
      const idx = (this._front + i) % this.capacity;
      const val = this.buffer[idx];
      if (val !== null) out.push(val);
    }
    return out;
  }
}

export const QUEUE_COMPLEXITY: Record<QueueOperation, ComplexityInfo> = {
  enqueue: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Advances REAR modulo capacity and writes directly to queue[REAR] in constant time.',
  },
  dequeue: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Reads queue[FRONT] and advances FRONT modulo capacity in O(1) without shifting remaining items.',
  },
  peek: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Inspects queue[FRONT] directly without altering FRONT, REAR, or queue size.',
  },
};

export const QUEUE_CODE: Record<QueueOperation, CodeBlock> = {
  enqueue: {
    java: [
      'void enqueue(int value) {',
      '    if (size == capacity) {',
      '        throw new IllegalStateException("Queue Overflow");',
      '    }',
      '    rear = (size == 0) ? 0 : (rear + 1) % capacity;',
      '    if (size == 0) front = 0;',
      '    queue[rear] = value;',
      '    size++;',
      '}',
    ],
    python: [
      'def enqueue(state, value):',
      '    if state.size == state.capacity:',
      '        raise OverflowError("Queue Overflow")',
      '    state.rear = 0 if state.size == 0 else (state.rear + 1) % state.capacity',
      '    if state.size == 0: state.front = 0',
      '    state.queue[state.rear] = value',
      '    state.size += 1',
    ],
  },
  dequeue: {
    java: [
      'int dequeue() {',
      '    if (size == 0) {',
      '        throw new IllegalStateException("Queue Underflow");',
      '    }',
      '    int removed = queue[front];',
      '    queue[front] = null;',
      '    size--;',
      '    front = (size == 0) ? -1 : (front + 1) % capacity;',
      '    if (size == 0) rear = -1;',
      '    return removed;',
      '}',
    ],
    python: [
      'def dequeue(state):',
      '    if state.size == 0:',
      '        raise IndexError("Queue Underflow")',
      '    removed = state.queue[state.front]',
      '    state.queue[state.front] = None',
      '    state.size -= 1',
      '    state.front = -1 if state.size == 0 else (state.front + 1) % state.capacity',
      '    if state.size == 0: state.rear = -1',
      '    return removed',
    ],
  },
  peek: {
    java: [
      'int peekFront() {',
      '    if (size == 0) {',
      '        throw new IllegalStateException("Queue Underflow");',
      '    }',
      '    return queue[front];',
      '}',
    ],
    python: [
      'def peek_front(state):',
      '    if state.size == 0:',
      '        raise IndexError("Queue Underflow")',
      '    return state.queue[state.front]',
    ],
  },
};

let queueUid = 1;
export function makeQueueSlots(values: number[], capacity = QUEUE_CAPACITY): {
  slots: Array<LinearItem | null>;
  frontIndex: number;
  rearIndex: number;
  size: number;
} {
  const q = new BoundedCircularQueue<LinearItem>(capacity);
  for (const v of values.slice(0, capacity)) {
    q.enqueue({
      id: `que-${queueUid++}`,
      value: v,
      highlight: 'default',
    });
  }
  return {
    slots: q.snapshotSlots(),
    frontIndex: q.frontIndex,
    rearIndex: q.rearIndex,
    size: q.size,
  };
}

function cleanSlots(slots: Array<LinearItem | null>): Array<LinearItem | null> {
  return slots.map((it) => (it ? { ...it, highlight: 'default' as const } : null));
}

export function generateQueueEnqueueSteps(
  currentState: Pick<QueueState, 'slots' | 'frontIndex' | 'rearIndex' | 'size' | 'capacity'>,
  value: number,
): AlgorithmStep<QueueState>[] {
  const q = new BoundedCircularQueue<LinearItem>(currentState.capacity, {
    slots: cleanSlots(currentState.slots),
    frontIndex: currentState.frontIndex,
    rearIndex: currentState.rearIndex,
    size: currentState.size,
  });

  const steps: AlgorithmStep<QueueState>[] = [];

  if (q.isFull()) {
    const snap = q.snapshotSlots();
    steps.push({
      id: 0,
      description: `Check capacity: size (${q.size}) == capacity (${q.capacity})`,
      explanation: `Circular buffer has all ${q.capacity} slots full (REAR = [${q.rearIndex}], FRONT = [${q.frontIndex}]).`,
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        slots: snap.map((it, idx) =>
          it ? { ...it, highlight: idx === q.rearIndex ? ('comparing' as const) : ('default' as const) } : null,
        ),
        frontIndex: q.frontIndex,
        rearIndex: q.rearIndex,
        size: q.size,
        capacity: q.capacity,
        peekedValue: null,
        status: 'overflow',
        floatingBlock: null,
      },
    });
    steps.push({
      id: 1,
      description: `Queue Overflow — enqueue(${value}) rejected`,
      explanation: `Overflow guard triggered because no empty slot remains. Dequeue an element from FRONT first.`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        slots: snap.map((it, idx) =>
          it ? { ...it, highlight: idx === q.rearIndex ? ('deleted' as const) : ('default' as const) } : null,
        ),
        frontIndex: q.frontIndex,
        rearIndex: q.rearIndex,
        size: q.size,
        capacity: q.capacity,
        peekedValue: null,
        status: 'overflow',
        floatingBlock: {
          item: { id: `que-ovf-${queueUid++}`, value, highlight: 'deleted' },
          position: [getQueueSlotX(q.rearIndex, q.capacity), 1.65, 0],
        },
      },
      metrics: { overflow: 1, size: q.size, rearIndex: q.rearIndex },
    });
    return steps;
  }

  const prevRear = q.rearIndex;
  const wasEmpty = q.isEmpty();
  const beforeSlots = q.snapshotSlots();

  steps.push({
    id: 0,
    description: `Check capacity (${q.size}/${q.capacity})`,
    explanation: `Queue has ${q.capacity - q.size} free slot${q.capacity - q.size === 1 ? '' : 's'}. Ready to enqueue ${value}.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      slots: beforeSlots,
      frontIndex: q.frontIndex,
      rearIndex: q.rearIndex,
      size: q.size,
      capacity: q.capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const newItem: LinearItem = {
    id: `que-${queueUid++}`,
    value,
    highlight: 'inserted',
  };
  const { rearIndex: nextRear, frontIndex: nextFront } = q.enqueue(newItem);
  const wrapped = !wasEmpty && nextRear < prevRear;

  steps.push({
    id: 1,
    description: wrapped
      ? `Wrap REAR (${prevRear} + 1) % ${q.capacity} → [${nextRear}]`
      : wasEmpty
        ? `Initialize FRONT → [0], REAR → [0]`
        : `Advance REAR (${prevRear} + 1) % ${q.capacity} → [${nextRear}]`,
    explanation: wrapped
      ? `REAR wrapped circularly back to freed slot [${nextRear}]. Staging ${value} above bay [${nextRear}].`
      : `REAR now targets bay [${nextRear}]. Staging ${value} for insertion.`,
    codeLineJava: wasEmpty ? 6 : 5,
    codeLinePython: wasEmpty ? 5 : 4,
    state: {
      slots: beforeSlots,
      frontIndex: nextFront,
      rearIndex: nextRear,
      size: q.size - 1,
      capacity: q.capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: {
        item: newItem,
        position: [getQueueSlotX(nextRear, q.capacity), 1.7, 0],
      },
    },
  });

  const afterSlots = q.snapshotSlots();
  steps.push({
    id: 2,
    description: `Insert queue[${nextRear}] = ${value} (size: ${q.size})`,
    explanation: `${value} drops into slot [${nextRear}]. FRONT remains at [${q.frontIndex}].`,
    codeLineJava: 7,
    codeLinePython: 6,
    state: {
      slots: afterSlots,
      frontIndex: q.frontIndex,
      rearIndex: q.rearIndex,
      size: q.size,
      capacity: q.capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
    metrics: { rearIndex: q.rearIndex, size: q.size },
  });

  steps.push({
    id: 3,
    description: `Enqueue complete — REAR at [${q.rearIndex}]`,
    explanation: `Queue holds ${q.size} item${q.size === 1 ? '' : 's'} spanning FRONT [${q.frontIndex}] → REAR [${q.rearIndex}].`,
    codeLineJava: 8,
    codeLinePython: 7,
    state: {
      slots: cleanSlots(afterSlots),
      frontIndex: q.frontIndex,
      rearIndex: q.rearIndex,
      size: q.size,
      capacity: q.capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  return steps;
}

export function generateQueueDequeueSteps(
  currentState: Pick<QueueState, 'slots' | 'frontIndex' | 'rearIndex' | 'size' | 'capacity'>,
): AlgorithmStep<QueueState>[] {
  const q = new BoundedCircularQueue<LinearItem>(currentState.capacity, {
    slots: cleanSlots(currentState.slots),
    frontIndex: currentState.frontIndex,
    rearIndex: currentState.rearIndex,
    size: currentState.size,
  });

  const steps: AlgorithmStep<QueueState>[] = [];

  if (q.isEmpty()) {
    steps.push({
      id: 0,
      description: 'Check emptiness: size == 0',
      explanation: 'Queue size is 0 (FRONT = -1, REAR = -1).',
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        slots: q.snapshotSlots(),
        frontIndex: -1,
        rearIndex: -1,
        size: 0,
        capacity: q.capacity,
        peekedValue: null,
        status: 'underflow',
        floatingBlock: null,
      },
    });
    steps.push({
      id: 1,
      description: 'Queue Underflow — cannot dequeue empty queue',
      explanation: 'Underflow guard triggered because no waiting element exists at FRONT.',
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        slots: q.snapshotSlots(),
        frontIndex: -1,
        rearIndex: -1,
        size: 0,
        capacity: q.capacity,
        peekedValue: null,
        status: 'underflow',
        floatingBlock: null,
      },
      metrics: { underflow: 1, size: 0 },
    });
    return steps;
  }

  const prevFront = q.frontIndex;
  const prevRear = q.rearIndex;
  const beforeSlots = q.snapshotSlots();

  steps.push({
    id: 0,
    description: `Check queue non-empty (FRONT = [${prevFront}])`,
    explanation: `Queue contains ${q.size} element${q.size === 1 ? '' : 's'}. Oldest item waits at FRONT [${prevFront}].`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      slots: beforeSlots.map((it, idx) =>
        it ? { ...it, highlight: idx === prevFront ? ('active' as const) : ('default' as const) } : null,
      ),
      frontIndex: prevFront,
      rearIndex: prevRear,
      size: q.size,
      capacity: q.capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const removedItem = q.dequeue();

  steps.push({
    id: 1,
    description: `Target FRONT queue[${prevFront}] = ${removedItem.value}`,
    explanation: `FIFO removal always extracts the element at FRONT [${prevFront}].`,
    codeLineJava: 5,
    codeLinePython: 4,
    state: {
      slots: beforeSlots.map((it, idx) =>
        it ? { ...it, highlight: idx === prevFront ? ('deleted' as const) : ('default' as const) } : null,
      ),
      frontIndex: prevFront,
      rearIndex: prevRear,
      size: q.size + 1,
      capacity: q.capacity,
      peekedValue: removedItem.value,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const afterSlots = q.snapshotSlots();
  const wrappedFront = q.size > 0 && q.frontIndex < prevFront;

  steps.push({
    id: 2,
    description:
      q.size === 0
        ? `Remove ${removedItem.value} — reset FRONT = -1, REAR = -1`
        : wrappedFront
          ? `Eject ${removedItem.value} & wrap FRONT → [${q.frontIndex}]`
          : `Eject ${removedItem.value} & advance FRONT → [${q.frontIndex}]`,
    explanation:
      q.size === 0
        ? `${removedItem.value} exits slot [${prevFront}]. Queue is now empty.`
        : `Block ${removedItem.value} lifts out of slot [${prevFront}] while FRONT moves to [${q.frontIndex}]. Slot [${prevFront}] is free for wrap-around.`,
    codeLineJava: q.size === 0 ? 9 : 8,
    codeLinePython: q.size === 0 ? 8 : 7,
    state: {
      slots: afterSlots.map((it, idx) =>
        it ? { ...it, highlight: idx === q.frontIndex ? ('active' as const) : ('default' as const) } : null,
      ),
      frontIndex: q.frontIndex,
      rearIndex: q.rearIndex,
      size: q.size,
      capacity: q.capacity,
      peekedValue: removedItem.value,
      status: 'normal',
      floatingBlock: {
        item: { ...removedItem, highlight: 'deleted' },
        position: [getQueueSlotX(prevFront, q.capacity), 1.7, 0],
      },
    },
  });

  steps.push({
    id: 3,
    description: `Dequeue complete — returned ${removedItem.value} (size: ${q.size})`,
    explanation:
      q.size > 0
        ? `Returned ${removedItem.value}. New FRONT is [${q.frontIndex}]; REAR stays at [${q.rearIndex}].`
        : `Returned ${removedItem.value}. Queue is now empty (FRONT = -1, REAR = -1).`,
    codeLineJava: 10,
    codeLinePython: 9,
    state: {
      slots: cleanSlots(afterSlots),
      frontIndex: q.frontIndex,
      rearIndex: q.rearIndex,
      size: q.size,
      capacity: q.capacity,
      peekedValue: removedItem.value,
      status: 'normal',
      floatingBlock: null,
    },
    metrics: { dequeued: removedItem.value, frontIndex: q.frontIndex, size: q.size },
  });

  return steps;
}

export function generateQueuePeekSteps(
  currentState: Pick<QueueState, 'slots' | 'frontIndex' | 'rearIndex' | 'size' | 'capacity'>,
): AlgorithmStep<QueueState>[] {
  const q = new BoundedCircularQueue<LinearItem>(currentState.capacity, {
    slots: cleanSlots(currentState.slots),
    frontIndex: currentState.frontIndex,
    rearIndex: currentState.rearIndex,
    size: currentState.size,
  });

  if (q.isEmpty()) {
    return [
      {
        id: 0,
        description: 'Check emptiness: size == 0',
        explanation: 'Queue size is 0 (FRONT = -1, REAR = -1).',
        codeLineJava: 2,
        codeLinePython: 2,
        state: {
          slots: q.snapshotSlots(),
          frontIndex: -1,
          rearIndex: -1,
          size: 0,
          capacity: q.capacity,
          peekedValue: null,
          status: 'underflow',
          floatingBlock: null,
        },
      },
      {
        id: 1,
        description: 'Queue Underflow — cannot peek empty queue',
        explanation: 'Underflow exception raised because queue has no FRONT element.',
        codeLineJava: 3,
        codeLinePython: 3,
        state: {
          slots: q.snapshotSlots(),
          frontIndex: -1,
          rearIndex: -1,
          size: 0,
          capacity: q.capacity,
          peekedValue: null,
          status: 'underflow',
          floatingBlock: null,
        },
        metrics: { underflow: 1, size: 0 },
      },
    ];
  }

  const frontIdx = q.frontIndex;
  const frontVal = q.peek().value;
  const snap = q.snapshotSlots();

  return [
    {
      id: 0,
      description: `Check FRONT pointer (slot [${frontIdx}])`,
      explanation: `Queue is non-empty (${q.size} items). FRONT points to slot [${frontIdx}].`,
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        slots: snap.map((it, idx) =>
          it ? { ...it, highlight: idx === frontIdx ? ('active' as const) : ('default' as const) } : null,
        ),
        frontIndex: frontIdx,
        rearIndex: q.rearIndex,
        size: q.size,
        capacity: q.capacity,
        peekedValue: null,
        status: 'normal',
        floatingBlock: null,
      },
    },
    {
      id: 1,
      description: `Peek returns queue[${frontIdx}] = ${frontVal}`,
      explanation: `Read ${frontVal} directly from FRONT in O(1) without dequeuing or modifying FRONT/REAR.`,
      codeLineJava: 5,
      codeLinePython: 4,
      state: {
        slots: snap.map((it, idx) =>
          it ? { ...it, highlight: idx === frontIdx ? ('found' as const) : ('default' as const) } : null,
        ),
        frontIndex: frontIdx,
        rearIndex: q.rearIndex,
        size: q.size,
        capacity: q.capacity,
        peekedValue: frontVal,
        status: 'normal',
        floatingBlock: null,
      },
      metrics: { frontValue: frontVal, frontIndex: frontIdx },
    },
  ];
}
