import type {
  AlgorithmStep,
  CodeBlock,
  ComplexityInfo,
  LinearItem,
  LinkedListNodeVisual,
  LinkedListState,
  NodeHighlightState,
} from '../types/dsa';

export type LinkedListOperation =
  | 'insertHead'
  | 'insertTail'
  | 'insertPos'
  | 'deletePos'
  | 'search'
  | 'traverse';

export class ListNode<T> {
  id: string;
  value: T;
  next: ListNode<T> | null = null;

  constructor(id: string, value: T, next: ListNode<T> | null = null) {
    this.id = id;
    this.value = value;
    this.next = next;
  }
}

export class SinglyLinkedList {
  head: ListNode<number> | null = null;
  private uidCounter = 1;

  constructor(initial: Array<{ id?: string; value: number }> = []) {
    let tail: ListNode<number> | null = null;
    for (const item of initial) {
      const node = new ListNode(item.id ?? `ll-${this.uidCounter++}`, item.value);
      if (!this.head) {
        this.head = node;
        tail = node;
      } else if (tail) {
        tail.next = node;
        tail = node;
      }
    }
  }

  get length(): number {
    let count = 0;
    let curr = this.head;
    while (curr) {
      count += 1;
      curr = curr.next;
    }
    return count;
  }

  insertAtHead(value: number, id?: string): ListNode<number> {
    const node = new ListNode(id ?? `ll-${this.uidCounter++}`, value, this.head);
    this.head = node;
    return node;
  }

  insertAtTail(value: number, id?: string): ListNode<number> {
    const node = new ListNode(id ?? `ll-${this.uidCounter++}`, value, null);
    if (!this.head) {
      this.head = node;
      return node;
    }
    let curr = this.head;
    while (curr.next) {
      curr = curr.next;
    }
    curr.next = node;
    return node;
  }

  insertAt(pos: number, value: number, id?: string): ListNode<number> {
    if (pos <= 0 || !this.head) {
      return this.insertAtHead(value, id);
    }
    let curr: ListNode<number> = this.head;
    let idx = 0;
    while (idx < pos - 1 && curr.next) {
      curr = curr.next;
      idx += 1;
    }
    const node = new ListNode(id ?? `ll-${this.uidCounter++}`, value, curr.next);
    curr.next = node;
    return node;
  }

  deleteAt(pos: number): ListNode<number> | null {
    if (!this.head || pos < 0) return null;
    if (pos === 0) {
      const removed = this.head;
      this.head = this.head.next;
      removed.next = null;
      return removed;
    }
    let curr: ListNode<number> | null = this.head;
    for (let i = 0; i < pos - 1 && curr; i += 1) {
      curr = curr.next;
    }
    if (!curr || !curr.next) return null;
    const removed = curr.next;
    curr.next = removed.next;
    removed.next = null;
    return removed;
  }

  search(target: number): number {
    let curr = this.head;
    let idx = 0;
    while (curr) {
      if (curr.value === target) return idx;
      curr = curr.next;
      idx += 1;
    }
    return -1;
  }

  traverse(): number[] {
    const out: number[] = [];
    let curr = this.head;
    while (curr) {
      out.push(curr.value);
      curr = curr.next;
    }
    return out;
  }

  snapshotVisuals(
    highlights: Record<string, NodeHighlightState> = {},
    yOffsets: Record<string, number> = {},
    nextOverrides: Record<string, string | null> = {},
  ): LinkedListNodeVisual[] {
    const res: LinkedListNodeVisual[] = [];
    let curr = this.head;
    while (curr) {
      const nextId =
        curr.id in nextOverrides ? nextOverrides[curr.id] : curr.next ? curr.next.id : null;
      res.push({
        id: curr.id,
        value: curr.value,
        highlight: highlights[curr.id] ?? 'default',
        nextId,
        yOffset: yOffsets[curr.id] ?? 0,
      });
      curr = curr.next;
    }
    return res;
  }
}

export const LINKED_LIST_COMPLEXITY: Record<LinkedListOperation, ComplexityInfo> = {
  insertHead: {
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(1)',
    space: 'O(1)',
    summary: 'Points newNode.next to head and updates head in constant time.',
  },
  insertTail: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Without a tail pointer, traverses all n nodes to link the final node.',
  },
  insertPos: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Traverses to position - 1 and rewires two next pointers without shifting memory.',
  },
  deletePos: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Walks to predecessor node and bypasses the deleted node via curr.next = curr.next.next.',
  },
  search: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Follows next pointers sequentially starting at HEAD until target or null.',
  },
  traverse: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    summary: 'Visits every reachable node from HEAD through .next pointers until null.',
  },
};

export const LINKED_LIST_CODE: Record<LinkedListOperation, CodeBlock> = {
  insertHead: {
    java: [
      'void insertAtHead(int value) {',
      '    Node node = new Node(value);',
      '    node.next = head;',
      '    head = node;',
      '}',
    ],
    python: [
      'def insert_at_head(head, value):',
      '    node = Node(value)',
      '    node.next = head',
      '    return node  # new head',
    ],
  },
  insertTail: {
    java: [
      'void insertAtTail(int value) {',
      '    Node node = new Node(value);',
      '    if (head == null) { head = node; return; }',
      '    Node curr = head;',
      '    while (curr.next != null) curr = curr.next;',
      '    curr.next = node;',
      '}',
    ],
    python: [
      'def insert_at_tail(head, value):',
      '    node = Node(value)',
      '    if not head: return node',
      '    curr = head',
      '    while curr.next:',
      '        curr = curr.next',
      '    curr.next = node',
      '    return head',
    ],
  },
  insertPos: {
    java: [
      'void insertAt(int pos, int value) {',
      '    if (pos == 0) { insertAtHead(value); return; }',
      '    Node curr = head;',
      '    for (int i = 0; i < pos - 1 && curr != null; i++) {',
      '        curr = curr.next;',
      '    }',
      '    Node node = new Node(value);',
      '    node.next = curr.next;',
      '    curr.next = node;',
      '}',
    ],
    python: [
      'def insert_at(head, pos, value):',
      '    if pos == 0: return insert_at_head(head, value)',
      '    curr = head',
      '    for _ in range(pos - 1):',
      '        curr = curr.next',
      '    node = Node(value, curr.next)',
      '    curr.next = node',
      '    return head',
    ],
  },
  deletePos: {
    java: [
      'void deleteAt(int pos) {',
      '    if (head == null) return;',
      '    if (pos == 0) { head = head.next; return; }',
      '    Node curr = head;',
      '    for (int i = 0; i < pos - 1; i++) curr = curr.next;',
      '    curr.next = curr.next.next;',
      '}',
    ],
    python: [
      'def delete_at(head, pos):',
      '    if not head: return None',
      '    if pos == 0: return head.next',
      '    curr = head',
      '    for _ in range(pos - 1):',
      '        curr = curr.next',
      '    curr.next = curr.next.next',
      '    return head',
    ],
  },
  search: {
    java: [
      'int search(int target) {',
      '    Node curr = head;',
      '    int idx = 0;',
      '    while (curr != null) {',
      '        if (curr.val == target) return idx;',
      '        curr = curr.next; idx++;',
      '    }',
      '    return -1;',
      '}',
    ],
    python: [
      'def search(head, target):',
      '    curr, idx = head, 0',
      '    while curr:',
      '        if curr.val == target: return idx',
      '        curr = curr.next',
      '        idx += 1',
      '    return -1',
    ],
  },
  traverse: {
    java: [
      'List<Integer> traverse(Node head) {',
      '    List<Integer> order = new ArrayList<>();',
      '    Node curr = head;',
      '    while (curr != null) {',
      '        order.add(curr.val);',
      '        curr = curr.next;',
      '    }',
      '    return order;',
      '}',
    ],
    python: [
      'def traverse(head):',
      '    order = []',
      '    curr = head',
      '    while curr:',
      '        order.append(curr.val)',
      '        curr = curr.next',
      '    return order',
    ],
  },
};

let llUid = 1;
export function nextLlId(): string {
  return `ll-${llUid++}`;
}

export function makeLinkedListNodes(values: number[]): LinkedListNodeVisual[] {
  const list = new SinglyLinkedList(values.map((v) => ({ id: nextLlId(), value: v })));
  return list.snapshotVisuals();
}

export function toLinearItems(nodes: Array<Pick<LinearItem, 'id' | 'value'>>): LinearItem[] {
  return nodes.map((n) => ({ id: n.id, value: n.value, highlight: 'default' }));
}

export function generateLinkedListInsertHeadSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
  value: number,
): AlgorithmStep<LinkedListState>[] {
  const list = new SinglyLinkedList(current);
  const newId = nextLlId();
  const newNode = list.insertAtHead(value, newId);

  return [
    {
      id: 0,
      description: `Allocate node (${value}) & set node.next → old HEAD`,
      explanation: `Created new node ${value} above the chain and linked its next pointer to ${
        newNode.next ? newNode.next.value : 'null'
      }.`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        nodes: list.snapshotVisuals({ [newId]: 'inserted' }, { [newId]: 1.45 }),
        activePointerId: newId,
        activePointerIndex: 0,
        pointerLabel: 'NEW NODE',
        activeEdgeFromId: newNode.next ? newId : null,
        traversalOrder: [],
      },
    },
    {
      id: 1,
      description: `Seat ${value} and update HEAD pointer`,
      explanation: `HEAD now points to ${value} in O(1) time; all existing connections remain intact.`,
      codeLineJava: 4,
      codeLinePython: 4,
      state: {
        nodes: list.snapshotVisuals({ [newId]: 'inserted' }),
        activePointerId: newId,
        activePointerIndex: 0,
        pointerLabel: 'HEAD',
        activeEdgeFromId: null,
        traversalOrder: [],
      },
    },
    {
      id: 2,
      description: `Insert Head complete (length: ${list.length})`,
      explanation: `Node ${value} is now HEAD.`,
      codeLineJava: 5,
      codeLinePython: 4,
      state: {
        nodes: list.snapshotVisuals(),
        activePointerId: newId,
        activePointerIndex: 0,
        pointerLabel: 'HEAD',
        activeEdgeFromId: null,
        traversalOrder: [],
      },
    },
  ];
}

export function generateLinkedListInsertTailSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
  value: number,
): AlgorithmStep<LinkedListState>[] {
  const list = new SinglyLinkedList(current);
  const steps: AlgorithmStep<LinkedListState>[] = [];
  const newId = nextLlId();

  if (!list.head) {
    list.insertAtTail(value, newId);
    return [
      {
        id: 0,
        description: `List is empty — set HEAD = new node (${value})`,
        explanation: `Inserted ${value} as HEAD because head was null.`,
        codeLineJava: 3,
        codeLinePython: 3,
        state: {
          nodes: list.snapshotVisuals({ [newId]: 'inserted' }),
          activePointerId: newId,
          activePointerIndex: 0,
          pointerLabel: 'HEAD',
          activeEdgeFromId: null,
          traversalOrder: [],
        },
      },
    ];
  }

  let curr: ListNode<number> | null = list.head;
  let idx = 0;
  const visited: Record<string, NodeHighlightState> = {};

  while (curr) {
    const highlights: Record<string, NodeHighlightState> = { ...visited, [curr.id]: 'active' };
    steps.push({
      id: steps.length,
      description: `Traverse node[${idx}] (${curr.value})`,
      explanation: curr.next
        ? `curr.next is not null; follow link to ${curr.next.value}.`
        : `Reached tail node (${curr.value}) where curr.next == null.`,
      codeLineJava: 5,
      codeLinePython: 5,
      state: {
        nodes: list.snapshotVisuals(highlights),
        activePointerId: curr.id,
        activePointerIndex: idx,
        pointerLabel: 'curr',
        activeEdgeFromId: curr.next ? curr.id : null,
        traversalOrder: [],
      },
    });
    visited[curr.id] = 'visited';
    curr = curr.next;
    idx += 1;
  }

  list.insertAtTail(value, newId);
  const tailIdx = list.length - 1;

  steps.push({
    id: steps.length,
    description: `Stage new node (${value}) & set tail.next → newNode`,
    explanation: `Previous tail now links to new node ${value}.`,
    codeLineJava: 6,
    codeLinePython: 7,
    state: {
      nodes: list.snapshotVisuals({ [newId]: 'inserted' }, { [newId]: 1.45 }),
      activePointerId: newId,
      activePointerIndex: tailIdx,
      pointerLabel: 'NEW TAIL',
      activeEdgeFromId: current[current.length - 1]?.id ?? null,
      traversalOrder: [],
    },
  });

  steps.push({
    id: steps.length,
    description: `Tail insertion complete (length: ${list.length})`,
    explanation: `Node ${value} seated at the tail; its next pointer is null.`,
    codeLineJava: 7,
    codeLinePython: 8,
    state: {
      nodes: list.snapshotVisuals(),
      activePointerId: list.head.id,
      activePointerIndex: 0,
      pointerLabel: 'HEAD',
      activeEdgeFromId: null,
      traversalOrder: [],
    },
  });

  return steps;
}

export function generateLinkedListInsertPosSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
  pos: number,
  value: number,
): AlgorithmStep<LinkedListState>[] {
  const clamped = Math.max(0, Math.min(pos, current.length));
  if (clamped === 0) return generateLinkedListInsertHeadSteps(current, value);

  const list = new SinglyLinkedList(current);
  const steps: AlgorithmStep<LinkedListState>[] = [];
  const visited: Record<string, NodeHighlightState> = {};

  let curr = list.head;
  let pred: ListNode<number> | null = null;
  for (let i = 0; i < clamped && curr; i += 1) {
    steps.push({
      id: steps.length,
      description: `Traverse to predecessor (index ${i})`,
      explanation:
        i === clamped - 1
          ? `Stopped at predecessor node (${curr.value}) right before index ${clamped}.`
          : `Following curr.next toward position ${clamped - 1}.`,
      codeLineJava: 5,
      codeLinePython: 5,
      state: {
        nodes: list.snapshotVisuals({ ...visited, [curr.id]: 'active' }),
        activePointerId: curr.id,
        activePointerIndex: i,
        pointerLabel: 'curr',
        activeEdgeFromId: i < clamped - 1 ? curr.id : null,
        traversalOrder: [],
      },
    });
    visited[curr.id] = 'visited';
    pred = curr;
    curr = curr.next;
  }

  const newId = nextLlId();
  list.insertAt(clamped, value, newId);

  // Step: New node floats above gap, newNode.next points down to old successor; curr.next rewires to newNode
  steps.push({
    id: steps.length,
    description: `Rewire pointers: node.next → ${curr ? curr.value : 'null'}, curr.next → ${value}`,
    explanation: `Set newNode.next to predecessor's next, then point ${pred?.value}.next to ${value}.`,
    codeLineJava: 9,
    codeLinePython: 7,
    state: {
      nodes: list.snapshotVisuals({ [newId]: 'inserted' }, { [newId]: 1.45 }),
      activePointerId: newId,
      activePointerIndex: clamped,
      pointerLabel: 'INSERTED',
      activeEdgeFromId: pred?.id ?? null,
      traversalOrder: [],
    },
  });

  steps.push({
    id: steps.length,
    description: `Inserted ${value} at position ${clamped}`,
    explanation: `Node ${value} seated cleanly into chain.`,
    codeLineJava: 10,
    codeLinePython: 8,
    state: {
      nodes: list.snapshotVisuals(),
      activePointerId: list.head?.id ?? null,
      activePointerIndex: list.head ? 0 : null,
      pointerLabel: list.head ? 'HEAD' : null,
      activeEdgeFromId: null,
      traversalOrder: [],
    },
  });

  return steps;
}

export function generateLinkedListDeleteSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
  pos: number,
): AlgorithmStep<LinkedListState>[] {
  if (current.length === 0 || pos < 0 || pos >= current.length) return [];
  const list = new SinglyLinkedList(current);
  const steps: AlgorithmStep<LinkedListState>[] = [];

  if (pos === 0 && list.head) {
    const targetNode = list.head;
    steps.push({
      id: 0,
      description: `Mark HEAD (${targetNode.value}) for deletion & advance HEAD`,
      explanation: `Updating HEAD = head.next bypasses node ${targetNode.value}.`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        nodes: list.snapshotVisuals({ [targetNode.id]: 'deleted' }, { [targetNode.id]: 1.4 }),
        activePointerId: targetNode.id,
        activePointerIndex: 0,
        pointerLabel: 'DELETE',
        activeEdgeFromId: targetNode.next ? targetNode.id : null,
        traversalOrder: [],
      },
    });
    list.deleteAt(0);
    steps.push({
      id: 1,
      description: `Deleted HEAD (${targetNode.value})`,
      explanation: list.head ? `New HEAD is ${list.head.value}.` : `List is now empty (HEAD = null).`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: {
        nodes: list.snapshotVisuals(),
        activePointerId: list.head?.id ?? null,
        activePointerIndex: list.head ? 0 : null,
        pointerLabel: list.head ? 'HEAD' : null,
        activeEdgeFromId: null,
        traversalOrder: [],
      },
    });
    return steps;
  }

  let curr = list.head;
  let pred: ListNode<number> | null = null;
  let targetNode: ListNode<number> | null = null;
  const visited: Record<string, NodeHighlightState> = {};

  for (let i = 0; i <= pos && curr; i += 1) {
    if (i < pos) {
      steps.push({
        id: steps.length,
        description: `Traverse to predecessor (index ${i})`,
        explanation:
          i === pos - 1
            ? `Stopped at predecessor (${curr.value}) directly before target node.`
            : `Stepping curr → ${curr.next?.value}.`,
        codeLineJava: 5,
        codeLinePython: 6,
        state: {
          nodes: list.snapshotVisuals({
            ...visited,
            [curr.id]: 'active',
            ...(current[pos] ? { [current[pos].id]: 'deleted' as const } : {}),
          }),
          activePointerId: curr.id,
          activePointerIndex: i,
          pointerLabel: 'curr',
          activeEdgeFromId: i < pos - 1 ? curr.id : null,
          traversalOrder: [],
        },
      });
      visited[curr.id] = 'visited';
      pred = curr;
    } else {
      targetNode = curr;
    }
    curr = curr.next;
  }

  if (pred && targetNode) {
    const bypassTargetId = targetNode.next ? targetNode.next.id : null;
    // Animate pointer bypass! pred.next jumps across to targetNode.next while targetNode lifts
    steps.push({
      id: steps.length,
      description: `Bypass ${targetNode.value}: curr.next = curr.next.next`,
      explanation: `Redirecting ${pred.value}.next directly to ${
        targetNode.next ? targetNode.next.value : 'null'
      }, isolating ${targetNode.value}.`,
      codeLineJava: 6,
      codeLinePython: 7,
      state: {
        nodes: list.snapshotVisuals(
          { [pred.id]: 'active', [targetNode.id]: 'deleted' },
          { [targetNode.id]: 1.45 },
          { [pred.id]: bypassTargetId, [targetNode.id]: null },
        ),
        activePointerId: pred.id,
        activePointerIndex: pos - 1,
        pointerLabel: 'curr',
        activeEdgeFromId: bypassTargetId ? pred.id : null,
        traversalOrder: [],
      },
    });
  }

  list.deleteAt(pos);
  steps.push({
    id: steps.length,
    description: `Delete complete (length: ${list.length})`,
    explanation: `Node ${targetNode?.value} removed from memory chain.`,
    codeLineJava: 7,
    codeLinePython: 8,
    state: {
      nodes: list.snapshotVisuals(),
      activePointerId: list.head?.id ?? null,
      activePointerIndex: list.head ? 0 : null,
      pointerLabel: list.head ? 'HEAD' : null,
      activeEdgeFromId: null,
      traversalOrder: [],
    },
  });

  return steps;
}

export function generateLinkedListSearchSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
  target: number,
): AlgorithmStep<LinkedListState>[] {
  const list = new SinglyLinkedList(current);
  const steps: AlgorithmStep<LinkedListState>[] = [];
  const visited: Record<string, NodeHighlightState> = {};

  let curr = list.head;
  let idx = 0;

  while (curr) {
    steps.push({
      id: steps.length,
      description: `Inspect node[${idx}] = ${curr.value}`,
      explanation: `Checking whether curr.val (${curr.value}) == ${target}.`,
      codeLineJava: 5,
      codeLinePython: 4,
      state: {
        nodes: list.snapshotVisuals({ ...visited, [curr.id]: 'comparing' }),
        activePointerId: curr.id,
        activePointerIndex: idx,
        pointerLabel: 'curr',
        activeEdgeFromId: curr.value !== target && curr.next ? curr.id : null,
        traversalOrder: [],
      },
      metrics: { visitedNodes: idx + 1 },
    });

    if (curr.value === target) {
      steps.push({
        id: steps.length,
        description: `Found ${target} at node index ${idx}!`,
        explanation: `Matched target ${target} after traversing ${idx + 1} node${idx === 0 ? '' : 's'}.`,
        codeLineJava: 5,
        codeLinePython: 4,
        state: {
          nodes: list.snapshotVisuals({ ...visited, [curr.id]: 'found' }),
          activePointerId: curr.id,
          activePointerIndex: idx,
          pointerLabel: 'FOUND',
          activeEdgeFromId: null,
          traversalOrder: [],
        },
        metrics: { foundAt: idx, visitedNodes: idx + 1 },
      });
      return steps;
    }

    visited[curr.id] = 'visited';
    curr = curr.next;
    idx += 1;
  }

  steps.push({
    id: steps.length,
    description: `Reached null — ${target} not found (return -1)`,
    explanation: `Traversed the entire list without finding ${target}.`,
    codeLineJava: 8,
    codeLinePython: 7,
    state: {
      nodes: list.snapshotVisuals(
        Object.fromEntries(list.snapshotVisuals().map((n) => [n.id, 'eliminated' as const])),
      ),
      activePointerId: null,
      activePointerIndex: null,
      pointerLabel: null,
      activeEdgeFromId: null,
      traversalOrder: [],
    },
  });

  return steps;
}

export function generateLinkedListTraverseSteps(
  current: Array<Pick<LinearItem, 'id' | 'value'>>,
): AlgorithmStep<LinkedListState>[] {
  const list = new SinglyLinkedList(current);
  if (!list.head) return [];

  const steps: AlgorithmStep<LinkedListState>[] = [];
  const visited: Record<string, NodeHighlightState> = {};
  const order: number[] = [];

  let curr: ListNode<number> | null = list.head;
  let idx = 0;

  while (curr) {
    order.push(curr.value);
    steps.push({
      id: steps.length,
      description: `Visit node[${idx}] = ${curr.value}`,
      explanation: curr.next
        ? `Added ${curr.value} to traversal order; advancing curr → ${curr.next.value}.`
        : `Visited tail node ${curr.value}; next pointer is null.`,
      codeLineJava: 5,
      codeLinePython: 5,
      state: {
        nodes: list.snapshotVisuals({ ...visited, [curr.id]: 'active' }),
        activePointerId: curr.id,
        activePointerIndex: idx,
        pointerLabel: 'curr',
        activeEdgeFromId: curr.next ? curr.id : null,
        traversalOrder: [...order],
      },
    });
    visited[curr.id] = 'visited';
    curr = curr.next;
    idx += 1;
  }

  steps.push({
    id: steps.length,
    description: `Traversal complete: [${order.join(' → ')}]`,
    explanation: `Reached null after visiting all ${order.length} nodes.`,
    codeLineJava: 8,
    codeLinePython: 7,
    state: {
      nodes: list.snapshotVisuals(
        Object.fromEntries(list.snapshotVisuals().map((n) => [n.id, 'sorted' as const])),
      ),
      activePointerId: list.head.id,
      activePointerIndex: 0,
      pointerLabel: 'HEAD',
      activeEdgeFromId: null,
      traversalOrder: [...order],
    },
  });

  return steps;
}
