import type { AlgorithmStep, CodeBlock, ComplexityInfo, LinearItem, StackState } from '../types/dsa';

export type StackOperation = 'push' | 'pop' | 'peek';

export const STACK_CAPACITY = 8;
export const STACK_BASE_Y = -2.35;
export const STACK_BLOCK_H = 0.68;
export const STACK_GAP = 0.14;

export function getStackSlotY(index: number): number {
  return STACK_BASE_Y + index * (STACK_BLOCK_H + STACK_GAP);
}

export const STACK_STAGING_Y = getStackSlotY(STACK_CAPACITY) + 0.65;

export class BoundedStack<T> {
  private readonly buffer: Array<T | undefined>;
  private _top = -1;
  readonly capacity: number;

  constructor(capacity = STACK_CAPACITY, initialItems: T[] = []) {
    if (capacity < 1) {
      throw new Error('Stack capacity must be at least 1.');
    }
    this.capacity = capacity;
    this.buffer = new Array<T | undefined>(capacity);
    for (const item of initialItems.slice(0, capacity)) {
      this.push(item);
    }
  }

  get top(): number {
    return this._top;
  }

  get size(): number {
    return this._top + 1;
  }

  isEmpty(): boolean {
    return this._top === -1;
  }

  isFull(): boolean {
    return this._top === this.capacity - 1;
  }

  push(item: T): number {
    if (this.isFull()) {
      throw new Error('Stack Overflow');
    }
    this._top += 1;
    this.buffer[this._top] = item;
    return this._top;
  }

  pop(): T {
    if (this.isEmpty()) {
      throw new Error('Stack Underflow');
    }
    const removed = this.buffer[this._top] as T;
    this.buffer[this._top] = undefined;
    this._top -= 1;
    return removed;
  }

  peek(): T {
    if (this.isEmpty()) {
      throw new Error('Stack Underflow');
    }
    return this.buffer[this._top] as T;
  }

  toArray(): T[] {
    const out: T[] = [];
    for (let i = 0; i <= this._top; i += 1) {
      const val = this.buffer[i];
      if (val !== undefined) out.push(val);
    }
    return out;
  }
}

export const STACK_COMPLEXITY: Record<StackOperation, ComplexityInfo> = {
  push: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Checks for overflow, increments TOP, and writes directly to stack[TOP] in constant time.',
  },
  pop: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Checks for underflow, reads stack[TOP], and decrements TOP without shifting elements.',
  },
  peek: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Checks for underflow and inspects stack[TOP] directly without modifying TOP.',
  },
};

export const STACK_CODE: Record<StackOperation, CodeBlock> = {
  push: {
    java: [
      'void push(int value) {',
      '    if (top == capacity - 1) {',
      '        throw new IllegalStateException("Stack Overflow");',
      '    }',
      '    top++;',
      '    stack[top] = value;',
      '}',
    ],
    python: [
      'def push(stack, value, capacity):',
      '    if len(stack) >= capacity:',
      '        raise OverflowError("Stack Overflow")',
      '    stack.append(value)',
      '    return len(stack) - 1  # TOP',
    ],
  },
  pop: {
    java: [
      'int pop() {',
      '    if (top == -1) {',
      '        throw new IllegalStateException("Stack Underflow");',
      '    }',
      '    int removed = stack[top];',
      '    top--;',
      '    return removed;',
      '}',
    ],
    python: [
      'def pop(stack):',
      '    if not stack:',
      '        raise IndexError("Stack Underflow")',
      '    removed = stack.pop()',
      '    return removed',
    ],
  },
  peek: {
    java: [
      'int peek() {',
      '    if (top == -1) {',
      '        throw new IllegalStateException("Stack Underflow");',
      '    }',
      '    return stack[top];',
      '}',
    ],
    python: [
      'def peek(stack):',
      '    if not stack:',
      '        raise IndexError("Stack Underflow")',
      '    return stack[-1]',
    ],
  },
};

let stackUid = 1;
export function makeStackItems(values: number[]): LinearItem[] {
  return values.slice(0, STACK_CAPACITY).map((v) => ({
    id: `stk-${stackUid++}`,
    value: v,
    highlight: 'default',
  }));
}

export function generateStackPushSteps(
  current: LinearItem[],
  value: number,
  capacity = STACK_CAPACITY,
): AlgorithmStep<StackState>[] {
  const stack = new BoundedStack<LinearItem>(
    capacity,
    current.map((it) => ({ ...it, highlight: 'default' as const })),
  );
  const steps: AlgorithmStep<StackState>[] = [];

  if (stack.isFull()) {
    const base = stack.toArray();
    steps.push({
      id: 0,
      description: `Check capacity: TOP (${stack.top}) == capacity - 1 (${capacity - 1})`,
      explanation: `Every slot from [0] to [${capacity - 1}] is occupied. Cannot allocate space for ${value}.`,
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        items: base.map((it, idx) => ({
          ...it,
          highlight: idx === stack.top ? ('comparing' as const) : ('default' as const),
        })),
        topIndex: stack.top,
        capacity,
        peekedValue: null,
        status: 'overflow',
        floatingBlock: null,
      },
    });

    steps.push({
      id: 1,
      description: `Stack Overflow — push(${value}) rejected`,
      explanation: `Overflow guard triggered because TOP reached maximum index ${capacity - 1}. Pop an element before pushing.`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        items: base.map((it, idx) => ({
          ...it,
          highlight: idx === stack.top ? ('deleted' as const) : ('default' as const),
        })),
        topIndex: stack.top,
        capacity,
        peekedValue: null,
        status: 'overflow',
        floatingBlock: {
          item: { id: `stk-ovf-${stackUid++}`, value, highlight: 'deleted' },
          position: [0, STACK_STAGING_Y, 0],
        },
      },
      metrics: { overflow: 1, topIndex: stack.top, size: stack.size },
    });

    return steps;
  }

  const beforeItems = stack.toArray();
  steps.push({
    id: 0,
    description: `Check capacity (${stack.size}/${capacity})`,
    explanation: `TOP is ${stack.top} (< ${capacity - 1}). Stack has space to push ${value}.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      items: beforeItems,
      topIndex: stack.top,
      capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const newItem: LinearItem = {
    id: `stk-${stackUid++}`,
    value,
    highlight: 'inserted',
  };
  const newTop = stack.push(newItem);

  // Stage incoming block above stack rim while incrementing TOP
  steps.push({
    id: 1,
    description: `Increment TOP → ${newTop} and stage ${value}`,
    explanation: `TOP advances from ${newTop - 1} to ${newTop}; block ${value} enters at the top chute.`,
    codeLineJava: 5,
    codeLinePython: 4,
    state: {
      items: beforeItems,
      topIndex: newTop,
      capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: {
        item: newItem,
        position: [0, STACK_STAGING_Y, 0],
      },
    },
  });

  const pushedItems = stack.toArray();
  // Seat block directly into stack[newTop] keeping the same id for smooth drop animation
  steps.push({
    id: 2,
    description: `Write stack[${newTop}] = ${value}`,
    explanation: `Block ${value} lowers into slot [${newTop}], becoming the active TOP element.`,
    codeLineJava: 6,
    codeLinePython: 4,
    state: {
      items: pushedItems,
      topIndex: stack.top,
      capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
    metrics: { topIndex: stack.top, size: stack.size },
  });

  steps.push({
    id: 3,
    description: `Push complete — TOP points to [${stack.top}] (${value})`,
    explanation: `Stack now holds ${stack.size} item${stack.size === 1 ? '' : 's'}. Next Pop or Peek will access ${value}.`,
    codeLineJava: 7,
    codeLinePython: 5,
    state: {
      items: pushedItems.map((it) => ({ ...it, highlight: 'default' })),
      topIndex: stack.top,
      capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  return steps;
}

export function generateStackPopSteps(
  current: LinearItem[],
  capacity = STACK_CAPACITY,
): AlgorithmStep<StackState>[] {
  const stack = new BoundedStack<LinearItem>(
    capacity,
    current.map((it) => ({ ...it, highlight: 'default' as const })),
  );
  const steps: AlgorithmStep<StackState>[] = [];

  if (stack.isEmpty()) {
    steps.push({
      id: 0,
      description: 'Check emptiness: TOP == -1',
      explanation: 'TOP pointer is -1, indicating zero elements currently in the stack.',
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        items: [],
        topIndex: -1,
        capacity,
        peekedValue: null,
        status: 'underflow',
        floatingBlock: null,
      },
    });
    steps.push({
      id: 1,
      description: 'Stack Underflow — cannot pop empty stack',
      explanation: 'Underflow guard throws an error because there is no element at stack[TOP].',
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        items: [],
        topIndex: -1,
        capacity,
        peekedValue: null,
        status: 'underflow',
        floatingBlock: null,
      },
      metrics: { underflow: 1, topIndex: -1, size: 0 },
    });
    return steps;
  }

  const prevTop = stack.top;
  const beforeItems = stack.toArray();
  steps.push({
    id: 0,
    description: `Check stack non-empty (TOP = ${prevTop})`,
    explanation: `TOP is ${prevTop} (≠ -1). Ready to remove the top block.`,
    codeLineJava: 2,
    codeLinePython: 2,
    state: {
      items: beforeItems.map((it, idx) => ({
        ...it,
        highlight: idx === prevTop ? ('active' as const) : ('default' as const),
      })),
      topIndex: prevTop,
      capacity,
      peekedValue: null,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const marked = beforeItems.map((it, idx) => ({
    ...it,
    highlight: idx === prevTop ? ('deleted' as const) : ('default' as const),
  }));
  const poppedItem = stack.pop();

  steps.push({
    id: 1,
    description: `Read removed = stack[${prevTop}] (${poppedItem.value})`,
    explanation: `LIFO removal targets only the topmost element at index ${prevTop}.`,
    codeLineJava: 5,
    codeLinePython: 4,
    state: {
      items: marked,
      topIndex: prevTop,
      capacity,
      peekedValue: poppedItem.value,
      status: 'normal',
      floatingBlock: null,
    },
  });

  const remaining = stack.toArray();
  steps.push({
    id: 2,
    description: `Eject ${poppedItem.value} and decrement TOP → ${stack.top}`,
    explanation: `Block ${poppedItem.value} lifts out while TOP shifts down to ${stack.top}.`,
    codeLineJava: 6,
    codeLinePython: 4,
    state: {
      items: remaining.map((it, idx) => ({
        ...it,
        highlight: idx === stack.top ? ('active' as const) : ('default' as const),
      })),
      topIndex: stack.top,
      capacity,
      peekedValue: poppedItem.value,
      status: 'normal',
      floatingBlock: {
        item: { ...poppedItem, highlight: 'deleted' },
        position: [0, STACK_STAGING_Y, 0],
      },
    },
  });

  steps.push({
    id: 3,
    description:
      stack.top >= 0
        ? `Pop complete — returned ${poppedItem.value}, TOP = ${stack.top}`
        : `Pop complete — returned ${poppedItem.value}, stack is empty`,
    explanation: `Removed ${poppedItem.value}. Remaining stack size is ${stack.size}.`,
    codeLineJava: 7,
    codeLinePython: 5,
    state: {
      items: remaining,
      topIndex: stack.top,
      capacity,
      peekedValue: poppedItem.value,
      status: 'normal',
      floatingBlock: null,
    },
    metrics: { popped: poppedItem.value, newTop: stack.top, size: stack.size },
  });

  return steps;
}

export function generateStackPeekSteps(
  current: LinearItem[],
  capacity = STACK_CAPACITY,
): AlgorithmStep<StackState>[] {
  const stack = new BoundedStack<LinearItem>(
    capacity,
    current.map((it) => ({ ...it, highlight: 'default' as const })),
  );

  if (stack.isEmpty()) {
    return [
      {
        id: 0,
        description: 'Check emptiness: TOP == -1',
        explanation: 'TOP is -1, so no block exists to inspect.',
        codeLineJava: 2,
        codeLinePython: 2,
        state: {
          items: [],
          topIndex: -1,
          capacity,
          peekedValue: null,
          status: 'underflow',
          floatingBlock: null,
        },
      },
      {
        id: 1,
        description: 'Stack Underflow — cannot peek empty stack',
        explanation: 'Underflow exception raised because stack is empty.',
        codeLineJava: 3,
        codeLinePython: 3,
        state: {
          items: [],
          topIndex: -1,
          capacity,
          peekedValue: null,
          status: 'underflow',
          floatingBlock: null,
        },
        metrics: { underflow: 1, topIndex: -1 },
      },
    ];
  }

  const topIdx = stack.top;
  const topVal = stack.peek().value;
  const items = stack.toArray();

  return [
    {
      id: 0,
      description: `Check TOP pointer (index ${topIdx})`,
      explanation: `Stack is non-empty (${stack.size} items). TOP points to slot [${topIdx}].`,
      codeLineJava: 2,
      codeLinePython: 2,
      state: {
        items: items.map((it, idx) => ({
          ...it,
          highlight: idx === topIdx ? ('active' as const) : ('default' as const),
        })),
        topIndex: topIdx,
        capacity,
        peekedValue: null,
        status: 'normal',
        floatingBlock: null,
      },
    },
    {
      id: 1,
      description: `Peek returns stack[${topIdx}] = ${topVal}`,
      explanation: `Read ${topVal} directly from TOP in O(1) without removing or shifting any element.`,
      codeLineJava: 5,
      codeLinePython: 4,
      state: {
        items: items.map((it, idx) => ({
          ...it,
          highlight: idx === topIdx ? ('found' as const) : ('default' as const),
        })),
        topIndex: topIdx,
        capacity,
        peekedValue: topVal,
        status: 'normal',
        floatingBlock: null,
      },
      metrics: { peeked: topVal, topIndex: topIdx },
    },
  ];
}
