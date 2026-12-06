import type {
  AlgorithmStep,
  CodeBlock,
  ComplexityInfo,
  NodeHighlightState,
  TreeState,
  TreeVisualNode,
} from '../types/dsa';

export type TreeMode = 'bst' | 'binary';
export type TreeOperation = 'insert' | 'search' | 'delete' | 'inorder' | 'preorder' | 'postorder';

export interface TreeDataNode {
  id: string;
  value: number;
  left: TreeDataNode | null;
  right: TreeDataNode | null;
}

export const TREE_COMPLEXITY: Record<TreeOperation, ComplexityInfo> = {
  insert: {
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'BST compares down height h in O(h); general Binary Tree fills level-by-level via BFS in O(n).',
  },
  search: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'BST prunes half the subtree per step; general Binary Tree checks nodes via BFS in O(n).',
  },
  delete: {
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'BST promotes inorder successor for 2-child nodes; Binary Tree replaces with deepest node.',
  },
  inorder: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'Visits Left → Node → Right; yields ascending sorted order on a valid BST.',
  },
  preorder: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'Visits Node → Left → Right; ideal for cloning or serializing a tree.',
  },
  postorder: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(h)',
    summary: 'Visits Left → Right → Node; processes children before parent for bottom-up cleanup.',
  },
};

export const TREE_CODE: Record<TreeOperation, CodeBlock> = {
  insert: {
    java: [
      'TreeNode insertBST(TreeNode root, int val) {',
      '    if (root == null) return new TreeNode(val);',
      '    if (val < root.val)',
      '        root.left = insertBST(root.left, val);',
      '    else if (val > root.val)',
      '        root.right = insertBST(root.right, val);',
      '    return root;',
      '}',
    ],
    python: [
      'def insert_bst(root, val):',
      '    if root is None:',
      '        return TreeNode(val)',
      '    if val < root.val:',
      '        root.left = insert_bst(root.left, val)',
      '    elif val > root.val:',
      '        root.right = insert_bst(root.right, val)',
      '    return root',
    ],
  },
  search: {
    java: [
      'TreeNode searchBST(TreeNode root, int target) {',
      '    if (root == null || root.val == target) return root;',
      '    if (target < root.val)',
      '        return searchBST(root.left, target);',
      '    return searchBST(root.right, target);',
      '}',
    ],
    python: [
      'def search_bst(root, target):',
      '    if root is None or root.val == target:',
      '        return root',
      '    if target < root.val:',
      '        return search_bst(root.left, target)',
      '    return search_bst(root.right, target)',
    ],
  },
  delete: {
    java: [
      'TreeNode deleteBST(TreeNode root, int key) {',
      '    if (root == null) return null;',
      '    if (key < root.val) root.left = deleteBST(root.left, key);',
      '    else if (key > root.val) root.right = deleteBST(root.right, key);',
      '    else {',
      '        if (root.left == null) return root.right;',
      '        if (root.right == null) return root.left;',
      '        TreeNode succ = minNode(root.right);',
      '        root.val = succ.val;',
      '        root.right = deleteBST(root.right, succ.val);',
      '    }',
      '    return root;',
      '}',
    ],
    python: [
      'def delete_bst(root, key):',
      '    if not root: return None',
      '    if key < root.val: root.left = delete_bst(root.left, key)',
      '    elif key > root.val: root.right = delete_bst(root.right, key)',
      '    else:',
      '        if not root.left: return root.right',
      '        if not root.right: return root.left',
      '        succ = min_node(root.right)',
      '        root.val = succ.val',
      '        root.right = delete_bst(root.right, succ.val)',
      '    return root',
    ],
  },
  inorder: {
    java: [
      'void inorder(TreeNode node) {',
      '    if (node == null) return;',
      '    inorder(node.left);',
      '    visit(node.val);',
      '    inorder(node.right);',
      '}',
    ],
    python: [
      'def inorder(node):',
      '    if node is None: return',
      '    inorder(node.left)',
      '    visit(node.val)',
      '    inorder(node.right)',
    ],
  },
  preorder: {
    java: [
      'void preorder(TreeNode node) {',
      '    if (node == null) return;',
      '    visit(node.val);',
      '    preorder(node.left);',
      '    preorder(node.right);',
      '}',
    ],
    python: [
      'def preorder(node):',
      '    if node is None: return',
      '    visit(node.val)',
      '    preorder(node.left)',
      '    preorder(node.right)',
    ],
  },
  postorder: {
    java: [
      'void postorder(TreeNode node) {',
      '    if (node == null) return;',
      '    postorder(node.left);',
      '    postorder(node.right);',
      '    visit(node.val);',
      '}',
    ],
    python: [
      'def postorder(node):',
      '    if node is None: return',
      '    postorder(node.left)',
      '    postorder(node.right)',
      '    visit(node.val)',
    ],
  },
};

export const BINARY_TREE_CODE: Partial<Record<TreeOperation, CodeBlock>> = {
  insert: {
    java: [
      'TreeNode insertLevelOrder(TreeNode root, int val) {',
      '    if (root == null) return new TreeNode(val);',
      '    Queue<TreeNode> q = new LinkedList<>(List.of(root));',
      '    while (!q.isEmpty()) {',
      '        TreeNode curr = q.poll();',
      '        if (curr.left == null) { curr.left = new TreeNode(val); break; }',
      '        if (curr.right == null) { curr.right = new TreeNode(val); break; }',
      '        q.add(curr.left); q.add(curr.right);',
      '    }',
      '    return root;',
      '}',
    ],
    python: [
      'def insert_level_order(root, val):',
      '    if not root: return TreeNode(val)',
      '    q = deque([root])',
      '    while q:',
      '        curr = q.popleft()',
      '        if not curr.left: curr.left = TreeNode(val); break',
      '        if not curr.right: curr.right = TreeNode(val); break',
      '        q.extend([curr.left, curr.right])',
      '    return root',
    ],
  },
  search: {
    java: [
      'TreeNode searchBFS(TreeNode root, int target) {',
      '    Queue<TreeNode> q = new LinkedList<>(List.of(root));',
      '    while (!q.isEmpty()) {',
      '        TreeNode curr = q.poll();',
      '        if (curr.val == target) return curr;',
      '        if (curr.left != null) q.add(curr.left);',
      '        if (curr.right != null) q.add(curr.right);',
      '    }',
      '    return null;',
      '}',
    ],
    python: [
      'def search_bfs(root, target):',
      '    q = deque([root])',
      '    while q:',
      '        curr = q.popleft()',
      '        if curr.val == target: return curr',
      '        if curr.left: q.append(curr.left)',
      '        if curr.right: q.append(curr.right)',
      '    return None',
    ],
  },
  delete: {
    java: [
      'TreeNode deleteBinary(TreeNode root, int key) {',
      '    if (root == null) return null;',
      '    TreeNode target = findBFS(root, key);',
      '    TreeNode deepest = findDeepestRightmost(root);',
      '    if (target != null) {',
      '        target.val = deepest.val;',
      '        removeDeepest(root, deepest);',
      '    }',
      '    return root;',
      '}',
    ],
    python: [
      'def delete_binary(root, key):',
      '    if not root: return None',
      '    target = find_bfs(root, key)',
      '    deepest = find_deepest_rightmost(root)',
      '    if target:',
      '        target.val = deepest.val',
      '        remove_deepest(root, deepest)',
      '    return root',
    ],
  },
};

export function getTreeCode(mode: TreeMode, operation: TreeOperation): CodeBlock {
  if (mode === 'binary' && BINARY_TREE_CODE[operation]) {
    return BINARY_TREE_CODE[operation] as CodeBlock;
  }
  return TREE_CODE[operation];
}

let treeUid = 1;
export function createTreeNode(value: number): TreeDataNode {
  return { id: `tn-${treeUid++}`, value, left: null, right: null };
}

export function cloneTree(node: TreeDataNode | null): TreeDataNode | null {
  if (!node) return null;
  return {
    id: node.id,
    value: node.value,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  };
}

export function buildBstFromValues(values: number[]): TreeDataNode | null {
  let root: TreeDataNode | null = null;
  const insertImmediate = (node: TreeDataNode | null, val: number): TreeDataNode => {
    if (!node) return createTreeNode(val);
    if (val < node.value) node.left = insertImmediate(node.left, val);
    else if (val > node.value) node.right = insertImmediate(node.right, val);
    return node;
  };
  for (const v of values) {
    root = insertImmediate(root, v);
  }
  return root;
}

export function buildBinaryTreeLevelOrder(values: number[]): TreeDataNode | null {
  if (values.length === 0) return null;
  const root = createTreeNode(values[0]);
  const queue: TreeDataNode[] = [root];
  let i = 1;
  while (queue.length > 0 && i < values.length) {
    const curr = queue.shift()!;
    if (i < values.length) {
      curr.left = createTreeNode(values[i++]);
      queue.push(curr.left);
    }
    if (i < values.length) {
      curr.right = createTreeNode(values[i++]);
      queue.push(curr.right);
    }
  }
  return root;
}

export function layoutTree(
  root: TreeDataNode | null,
  highlights: Record<string, NodeHighlightState> = {},
  mode: TreeMode = 'bst',
  traversalOrder: number[] = [],
  activeEdgeToId: string | null = null,
): TreeState {
  if (!root) {
    return { nodes: [], rootId: null, traversalOrder, mode, activeEdgeToId: null };
  }

  let slot = 0;
  const xSlotMap = new Map<string, number>();
  const depthMap = new Map<string, number>();

  function assign(node: TreeDataNode | null, depth: number) {
    if (!node) return;
    assign(node.left, depth + 1);
    xSlotMap.set(node.id, slot++);
    depthMap.set(node.id, depth);
    assign(node.right, depth + 1);
  }
  assign(root, 0);

  const totalNodes = Math.max(1, slot);
  const xSpacing = totalNodes > 9 ? 1.55 : 1.95;
  const ySpacing = 1.85;
  const xCenterOffset = ((totalNodes - 1) * xSpacing) / 2;

  let maxDepth = 0;
  depthMap.forEach((d) => {
    if (d > maxDepth) maxDepth = d;
  });
  const topY = (maxDepth * ySpacing) / 2 + 0.45;

  const nodes: TreeVisualNode[] = [];
  function collect(node: TreeDataNode | null) {
    if (!node) return;
    const xIdx = xSlotMap.get(node.id) ?? 0;
    const d = depthMap.get(node.id) ?? 0;
    nodes.push({
      id: node.id,
      value: node.value,
      x: xIdx * xSpacing - xCenterOffset,
      y: topY - d * ySpacing,
      leftId: node.left?.id ?? null,
      rightId: node.right?.id ?? null,
      highlight: highlights[node.id] ?? 'default',
    });
    collect(node.left);
    collect(node.right);
  }
  collect(root);

  return {
    nodes,
    rootId: root.id,
    traversalOrder,
    mode,
    activeEdgeToId,
  };
}

export function generateTreeInsertSteps(
  root: TreeDataNode | null,
  value: number,
  mode: TreeMode,
): AlgorithmStep<TreeState>[] {
  const steps: AlgorithmStep<TreeState>[] = [];
  const working = cloneTree(root);

  if (!working) {
    const newRoot = createTreeNode(value);
    steps.push({
      id: 0,
      description: `Tree is empty — insert ${value} as root`,
      explanation: `Created root node with value ${value}.`,
      codeLineJava: 2,
      codeLinePython: mode === 'bst' ? 3 : 2,
      state: layoutTree(newRoot, { [newRoot.id]: 'inserted' }, mode),
    });
    steps.push({
      id: 1,
      description: `Insert complete`,
      explanation: `Root node ${value} is ready.`,
      codeLineJava: mode === 'bst' ? 7 : 10,
      codeLinePython: mode === 'bst' ? 8 : 9,
      state: layoutTree(newRoot, {}, mode),
    });
    return steps;
  }

  if (mode === 'bst') {
    const highlights: Record<string, NodeHighlightState> = {};
    let curr: TreeDataNode | null = working;
    let parent: TreeDataNode | null = null;
    let goLeft = false;

    while (curr) {
      highlights[curr.id] = 'comparing';
      if (value === curr.value) {
        steps.push({
          id: steps.length,
          description: `Value ${value} already exists in BST`,
          explanation: `BST skips duplicate value ${value} at current node.`,
          codeLineJava: 7,
          codeLinePython: 8,
          state: layoutTree(working, { ...highlights, [curr.id]: 'found' }, mode, [], curr.id),
        });
        return steps;
      }

      const dir = value < curr.value ? 'left' : 'right';
      steps.push({
        id: steps.length,
        description: `Compare ${value} with ${curr.value} → go ${dir}`,
        explanation:
          value < curr.value
            ? `${value} < ${curr.value}, descending into left subtree.`
            : `${value} > ${curr.value}, descending into right subtree.`,
        codeLineJava: value < curr.value ? 4 : 6,
        codeLinePython: value < curr.value ? 5 : 7,
        state: layoutTree(working, { ...highlights }, mode, [], curr.id),
      });

      highlights[curr.id] = 'visited';
      parent = curr;
      if (value < curr.value) {
        goLeft = true;
        curr = curr.left;
      } else {
        goLeft = false;
        curr = curr.right;
      }
    }

    const newNode = createTreeNode(value);
    if (parent) {
      if (goLeft) parent.left = newNode;
      else parent.right = newNode;
    }

    steps.push({
      id: steps.length,
      description: `Attach ${value} as ${goLeft ? 'left' : 'right'} child of ${parent?.value}`,
      explanation: `Reached null pointer. Linked new node ${value}.`,
      codeLineJava: 2,
      codeLinePython: 3,
      state: layoutTree(working, { ...highlights, [newNode.id]: 'inserted' }, mode, [], newNode.id),
    });

    steps.push({
      id: steps.length,
      description: `BST insertion complete`,
      explanation: `BST ordering property preserved across every subtree.`,
      codeLineJava: 7,
      codeLinePython: 8,
      state: layoutTree(working, {}, mode),
    });
    return steps;
  }

  // Binary Tree level-order insertion
  const queue: TreeDataNode[] = [working];
  const highlights: Record<string, NodeHighlightState> = {};

  while (queue.length > 0) {
    const curr = queue.shift()!;
    highlights[curr.id] = 'comparing';
    steps.push({
      id: steps.length,
      description: `BFS poll node ${curr.value}`,
      explanation: `Checking left/right child slots of ${curr.value}.`,
      codeLineJava: 5,
      codeLinePython: 5,
      state: layoutTree(working, { ...highlights }, mode, [], curr.id),
    });

    if (!curr.left) {
      const newNode = createTreeNode(value);
      curr.left = newNode;
      steps.push({
        id: steps.length,
        description: `Attach ${value} as left child of ${curr.value}`,
        explanation: `Found first open left slot under ${curr.value}.`,
        codeLineJava: 6,
        codeLinePython: 6,
        state: layoutTree(working, { ...highlights, [newNode.id]: 'inserted' }, mode, [], newNode.id),
      });
      break;
    } else if (!curr.right) {
      const newNode = createTreeNode(value);
      curr.right = newNode;
      steps.push({
        id: steps.length,
        description: `Attach ${value} as right child of ${curr.value}`,
        explanation: `Found first open right slot under ${curr.value}.`,
        codeLineJava: 7,
        codeLinePython: 7,
        state: layoutTree(working, { ...highlights, [newNode.id]: 'inserted' }, mode, [], newNode.id),
      });
      break;
    } else {
      highlights[curr.id] = 'visited';
      queue.push(curr.left, curr.right);
    }
  }

  steps.push({
    id: steps.length,
    description: `Binary Tree insertion complete`,
    explanation: `Level-order structure remains compact after inserting ${value}.`,
    codeLineJava: 10,
    codeLinePython: 9,
    state: layoutTree(working, {}, mode),
  });

  return steps;
}

export function generateTreeSearchSteps(
  root: TreeDataNode | null,
  target: number,
  mode: TreeMode,
): AlgorithmStep<TreeState>[] {
  const steps: AlgorithmStep<TreeState>[] = [];
  if (!root) return [];
  const highlights: Record<string, NodeHighlightState> = {};

  if (mode === 'bst') {
    let curr: TreeDataNode | null = root;
    while (curr) {
      highlights[curr.id] = 'comparing';
      steps.push({
        id: steps.length,
        description: `Compare target ${target} with ${curr.value}`,
        explanation:
          curr.value === target
            ? `Node value matches ${target}!`
            : target < curr.value
              ? `${target} < ${curr.value} — will search left child.`
              : `${target} > ${curr.value} — will search right child.`,
        codeLineJava: curr.value === target ? 2 : target < curr.value ? 3 : 5,
        codeLinePython: curr.value === target ? 2 : target < curr.value ? 4 : 6,
        state: layoutTree(root, { ...highlights }, mode, [], curr.id),
      });

      if (curr.value === target) {
        steps.push({
          id: steps.length,
          description: `Found ${target}!`,
          explanation: `Target ${target} located in Binary Search Tree.`,
          codeLineJava: 2,
          codeLinePython: 3,
          state: layoutTree(root, { ...highlights, [curr.id]: 'found' }, mode, [], curr.id),
        });
        return steps;
      }

      highlights[curr.id] = 'visited';
      curr = target < curr.value ? curr.left : curr.right;
    }

    steps.push({
      id: steps.length,
      description: `Reached null — ${target} not found`,
      explanation: `No matching node exists along the BST search path.`,
      codeLineJava: 2,
      codeLinePython: 3,
      state: layoutTree(root, highlights, mode),
    });
    return steps;
  }

  // BFS search in general Binary Tree
  const queue: TreeDataNode[] = [root];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    highlights[curr.id] = 'comparing';
    steps.push({
      id: steps.length,
      description: `BFS inspect node ${curr.value}`,
      explanation: `Comparing ${curr.value} with target ${target}.`,
      codeLineJava: 5,
      codeLinePython: 5,
      state: layoutTree(root, { ...highlights }, mode, [], curr.id),
    });

    if (curr.value === target) {
      steps.push({
        id: steps.length,
        description: `Found ${target}!`,
        explanation: `Target ${target} located in Binary Tree.`,
        codeLineJava: 5,
        codeLinePython: 5,
        state: layoutTree(root, { ...highlights, [curr.id]: 'found' }, mode, [], curr.id),
      });
      return steps;
    }

    highlights[curr.id] = 'visited';
    if (curr.left) queue.push(curr.left);
    if (curr.right) queue.push(curr.right);
  }

  steps.push({
    id: steps.length,
    description: `Target ${target} not found in Binary Tree`,
    explanation: `Checked all reachable nodes without finding ${target}.`,
    codeLineJava: 9,
    codeLinePython: 8,
    state: layoutTree(root, highlights, mode),
  });

  return steps;
}

export function generateTreeDeleteSteps(
  root: TreeDataNode | null,
  key: number,
  mode: TreeMode,
): AlgorithmStep<TreeState>[] {
  if (!root) return [];
  const steps: AlgorithmStep<TreeState>[] = [];
  let working = cloneTree(root);
  if (!working) return [];

  const highlights: Record<string, NodeHighlightState> = {};

  if (mode === 'bst') {
    let foundKey = false;

    function deleteBst(node: TreeDataNode | null): TreeDataNode | null {
      if (!node) return null;
      highlights[node.id] = 'comparing';
      steps.push({
        id: steps.length,
        description: `Visit node ${node.value} searching for ${key}`,
        explanation:
          key < node.value
            ? `${key} < ${node.value}: searching left subtree.`
            : key > node.value
              ? `${key} > ${node.value}: searching right subtree.`
              : `Located target node ${key}! Checking child count.`,
        codeLineJava: key < node.value ? 3 : key > node.value ? 4 : 5,
        codeLinePython: key < node.value ? 3 : key > node.value ? 4 : 5,
        state: layoutTree(working, { ...highlights }, mode, [], node.id),
      });

      if (key < node.value) {
        highlights[node.id] = 'visited';
        node.left = deleteBst(node.left);
        return node;
      }
      if (key > node.value) {
        highlights[node.id] = 'visited';
        node.right = deleteBst(node.right);
        return node;
      }

      foundKey = true;
      highlights[node.id] = 'deleted';
      if (!node.left) {
        steps.push({
          id: steps.length,
          description: `Node ${key} has ≤1 child (no left) — promote right child`,
          explanation: `Bypassing ${key} by linking parent directly to its right child.`,
          codeLineJava: 6,
          codeLinePython: 6,
          state: layoutTree(working, { ...highlights }, mode, [], node.id),
        });
        return node.right;
      }
      if (!node.right) {
        steps.push({
          id: steps.length,
          description: `Node ${key} has 1 child (left only) — promote left child`,
          explanation: `Bypassing ${key} by linking parent directly to its left child.`,
          codeLineJava: 7,
          codeLinePython: 7,
          state: layoutTree(working, { ...highlights }, mode, [], node.id),
        });
        return node.left;
      }

      // Two children: find inorder successor (min in right subtree)
      let succ = node.right;
      while (succ.left) {
        highlights[succ.id] = 'visited';
        succ = succ.left;
      }
      highlights[succ.id] = 'found';
      steps.push({
        id: steps.length,
        description: `Found inorder successor ${succ.value} for ${key}`,
        explanation: `Node ${key} has 2 children. Copying smallest value in right subtree (${succ.value}) to node ${key}.`,
        codeLineJava: 8,
        codeLinePython: 8,
        state: layoutTree(working, { ...highlights }, mode, [], succ.id),
      });

      node.value = succ.value;
      const removeMin = (sub: TreeDataNode | null): TreeDataNode | null => {
        if (!sub) return null;
        if (!sub.left) return sub.right;
        sub.left = removeMin(sub.left);
        return sub;
      };
      node.right = removeMin(node.right);
      steps.push({
        id: steps.length,
        description: `Replaced value with ${succ.value} & deleted duplicate leaf`,
        explanation: `Promoted ${succ.value} and pruned the successor node from the right subtree.`,
        codeLineJava: 10,
        codeLinePython: 10,
        state: layoutTree(working, { [node.id]: 'inserted' }, mode, [], node.id),
      });
      return node;
    }

    working = deleteBst(working);
    steps.push({
      id: steps.length,
      description: foundKey
        ? `BST deletion complete (removed ${key})`
        : `Key ${key} not found in BST — tree unchanged`,
      explanation: foundKey
        ? `Updated BST structure preserves left < node < right.`
        : `Reached null branch without finding ${key}.`,
      codeLineJava: foundKey ? 12 : 2,
      codeLinePython: foundKey ? 11 : 2,
      state: layoutTree(working, {}, mode),
    });
    return steps;
  }

  // Binary Tree delete: replace target with deepest rightmost node
  const queue: TreeDataNode[] = [working];
  let targetNode: TreeDataNode | null = null;
  let lastNode: TreeDataNode | null = null;
  let parentOfLast: TreeDataNode | null = null;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    lastNode = curr;
    if (!targetNode && curr.value === key) {
      targetNode = curr;
      highlights[curr.id] = 'deleted';
    }
    if (curr.left) {
      parentOfLast = curr;
      queue.push(curr.left);
    }
    if (curr.right) {
      parentOfLast = curr;
      queue.push(curr.right);
    }
  }

  if (!targetNode || !lastNode) {
    steps.push({
      id: 0,
      description: `Node ${key} not found in Binary Tree`,
      explanation: `BFS checked all nodes and could not locate ${key}.`,
      codeLineJava: 3,
      codeLinePython: 3,
      state: layoutTree(working, {}, mode),
    });
    return steps;
  }

  steps.push({
    id: 0,
    description: `Locate target ${key} and deepest node ${lastNode.value}`,
    explanation: `In a Binary Tree, replacing ${key} with deepest rightmost node ${lastNode.value} keeps the tree compact.`,
    codeLineJava: 6,
    codeLinePython: 6,
    state: layoutTree(
      working,
      { [targetNode.id]: 'deleted', [lastNode.id]: 'found' },
      mode,
      [],
      lastNode.id,
    ),
  });

  if (working.id === lastNode.id && targetNode.id === working.id) {
    working = null;
  } else {
    targetNode.value = lastNode.value;
    if (parentOfLast) {
      if (parentOfLast.right?.id === lastNode.id) parentOfLast.right = null;
      else if (parentOfLast.left?.id === lastNode.id) parentOfLast.left = null;
    }
  }

  steps.push({
    id: 1,
    description: `Binary Tree deletion complete (removed ${key})`,
    explanation: `Promoted deepest node value and removed deepest leaf.`,
    codeLineJava: 9,
    codeLinePython: 8,
    state: layoutTree(working, {}, mode),
  });

  return steps;
}

export function generateTreeTraversalSteps(
  root: TreeDataNode | null,
  orderType: 'inorder' | 'preorder' | 'postorder',
  mode: TreeMode,
): AlgorithmStep<TreeState>[] {
  if (!root) return [];
  const steps: AlgorithmStep<TreeState>[] = [];
  const highlights: Record<string, NodeHighlightState> = {};
  const visitedValues: number[] = [];

  function walk(node: TreeDataNode | null) {
    if (!node) return;

    if (orderType === 'preorder') {
      visitedValues.push(node.value);
      highlights[node.id] = 'active';
      steps.push({
        id: steps.length,
        description: `Visit ${node.value} (Preorder)`,
        explanation: `Preorder visits Node (${node.value}) before Left and Right subtrees. Order: [${visitedValues.join(', ')}]`,
        codeLineJava: 3,
        codeLinePython: 3,
        state: layoutTree(root, { ...highlights }, mode, [...visitedValues], node.id),
      });
      highlights[node.id] = 'visited';
    }

    if (node.left) {
      walk(node.left);
    }

    if (orderType === 'inorder') {
      visitedValues.push(node.value);
      highlights[node.id] = 'active';
      steps.push({
        id: steps.length,
        description: `Visit ${node.value} (Inorder)`,
        explanation: `Inorder visits Left subtree, then Node (${node.value}), then Right. Order: [${visitedValues.join(', ')}]`,
        codeLineJava: 4,
        codeLinePython: 4,
        state: layoutTree(root, { ...highlights }, mode, [...visitedValues], node.id),
      });
      highlights[node.id] = 'visited';
    }

    if (node.right) {
      walk(node.right);
    }

    if (orderType === 'postorder') {
      visitedValues.push(node.value);
      highlights[node.id] = 'active';
      steps.push({
        id: steps.length,
        description: `Visit ${node.value} (Postorder)`,
        explanation: `Postorder finishes Left and Right subtrees before visiting Node (${node.value}). Order: [${visitedValues.join(', ')}]`,
        codeLineJava: 5,
        codeLinePython: 5,
        state: layoutTree(root, { ...highlights }, mode, [...visitedValues], node.id),
      });
      highlights[node.id] = 'visited';
    }
  }

  walk(root);

  steps.push({
    id: steps.length,
    description: `${orderType.charAt(0).toUpperCase() + orderType.slice(1)} complete: [${visitedValues.join(', ')}]`,
    explanation: `Visited all ${visitedValues.length} nodes in ${orderType} sequence.`,
    codeLineJava: 6,
    codeLinePython: 5,
    state: layoutTree(
      root,
      Object.fromEntries(Object.keys(highlights).map((k) => [k, 'sorted' as const])),
      mode,
      [...visitedValues],
      null,
    ),
  });

  return steps;
}
