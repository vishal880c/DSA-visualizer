import type { PythonDsaTopic } from '../../types/python';

export const PYTHON_DSA_TOPICS: PythonDsaTopic[] = [
  {
    id: 'py-dsa-arrays',
    title: 'Dynamic Arrays & Python `list`',
    visualizerModuleId: 'arrays',
    visualizerSubOp: 'insert',
    tagline: 'Contiguous pointer arrays, O(1) indexing, amortized O(1) append & slicing',
    howPythonImplementsIt:
      'Python `list` is a dynamically resized C array of PyObject* pointers (over-allocating ~12.5% capacity on growth so `.append()` stays amortized O(1)), whereas `array.array` packs homogeneous C primitives tightly.',
    stepByStepExplanation: [
      'Indexing `arr[i]` computes `base_ptr + i * sizeof(PyObject*)` in O(1).',
      '`arr.append(x)` writes into pre-allocated spare capacity; when full, reallocates and copies.',
      '`arr.insert(i, x)` or `arr.pop(0)` shifts trailing pointers, taking O(n).',
      'Slices `arr[l:r]` allocate a new shallow list copying `r - l` references.',
    ],
    pythonCode: `arr = [10, 20, 30, 40]
arr.append(50)        # Amortized O(1)
arr.insert(2, 25)     # Shifts right -> O(n)
arr.pop(1)            # Removes index 1 -> O(n)
print("Array:", arr)
print("Slice [1:4]:", arr[1:4])`,
    javaComparisonCode: `ArrayList<Integer> arr = new ArrayList<>(List.of(10, 20, 30, 40));
arr.add(50);          // Amortized O(1)
arr.add(2, 25);       // Shifts right -> O(n)
arr.remove(1);        // Removes index 1 -> O(n)
System.out.println("Array: " + arr);
System.out.println("Slice [1:4): " + arr.subList(1, 4));`,
    expectedOutput: `Array: [10, 25, 30, 40, 50]
Slice [1:4]: [25, 30, 40]`,
    timeComplexity: 'Access O(1) | Append O(1)* | Insert/Delete O(n)',
    spaceComplexity: 'O(n)',
    challenge: {
      title: 'Two-Pointer Reverse In-Place',
      prompt: 'Reverse a Python list in-place using left and right pointers without `.reverse()` or slicing.',
      starterCode: `def reverse_in_place(nums):
    # Write two-pointer swap logic here
    pass

data = [1, 2, 3, 4, 5]
reverse_in_place(data)
print(data)`,
      solutionCode: `def reverse_in_place(nums):
    left, right = 0, len(nums) - 1
    while left < right:
        nums[left], nums[right] = nums[right], nums[left]
        left += 1
        right -= 1

data = [1, 2, 3, 4, 5]
reverse_in_place(data)
print(data)`,
    },
  },
  {
    id: 'py-dsa-stack',
    title: 'Stack (LIFO) with `list` / `deque`',
    visualizerModuleId: 'stack',
    visualizerSubOp: 'push',
    tagline: 'Last-In First-Out using `.append()` and `.pop()` at the top',
    howPythonImplementsIt:
      'Both Python `list` (`.append()` / `.pop()`) and `collections.deque` (`.append()` / `.pop()`) execute LIFO stack operations in O(1) time without needing a legacy `Stack` class.',
    stepByStepExplanation: [
      'Push inserts onto the right end via `stack.append(val)` in O(1).',
      'Peek inspects `stack[-1]` safely after checking `if stack:`.',
      'Pop removes and returns the top item via `stack.pop()` in O(1).',
      'Used in recursion call frames, undo buffers, bracket matching, and monotonic stacks.',
    ],
    pythonCode: `from collections import deque

stack = deque()
for item in ["Home", "Notes", "Python"]:
    stack.append(item)

print("Top:", stack[-1])
print("Popped:", stack.pop())
print("Remaining:", list(stack))`,
    javaComparisonCode: `Deque<String> stack = new ArrayDeque<>();
stack.push("Home");
stack.push("Notes");
stack.push("Python");
System.out.println("Top: " + stack.peek());
System.out.println("Popped: " + stack.pop());`,
    expectedOutput: `Top: Python
Popped: Python
Remaining: ['Home', 'Notes']`,
    timeComplexity: 'Push O(1) | Pop O(1) | Peek O(1)',
    spaceComplexity: 'O(n)',
    challenge: {
      title: 'Balanced Brackets Validator',
      prompt: 'Return True if `()[]{}` brackets in a string close in proper LIFO order.',
      starterCode: `def is_balanced(expr: str) -> bool:
    pass

print(is_balanced("{[()]}"))
print(is_balanced("([)]"))`,
      solutionCode: `def is_balanced(expr: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in expr:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0

print(is_balanced("{[()]}"))
print(is_balanced("([)]"))`,
    },
  },
  {
    id: 'py-dsa-queue',
    title: 'Queue (FIFO) via `collections.deque`',
    visualizerModuleId: 'queue',
    visualizerSubOp: 'enqueue',
    tagline: 'O(1) double-ended FIFO queues avoiding O(n) list.pop(0)',
    howPythonImplementsIt:
      'Calling `list.pop(0)` shifts every remaining element left in O(n). Python provides `collections.deque` implemented as a doubly-linked list of fixed memory blocks so `append()` and `popleft()` are both strictly O(1).',
    stepByStepExplanation: [
      'Initialize an empty queue with `q = deque()`.',
      'Enqueue at the back with `q.append(val)` in O(1).',
      'Dequeue from the front with `q.popleft()` in O(1).',
      'Used in BFS traversal, task scheduling, and rate-limiting sliding windows.',
    ],
    pythonCode: `from collections import deque

q = deque(["req-1", "req-2"])
q.append("req-3")
print("Served:", q.popleft())
print("Front now:", q[0])
print("Queue:", list(q))`,
    javaComparisonCode: `Queue<String> q = new ArrayDeque<>();
q.offer("req-1");
q.offer("req-2");
q.offer("req-3");
System.out.println("Served: " + q.poll());
System.out.println("Front now: " + q.peek());`,
    expectedOutput: `Served: req-1
Front now: req-2
Queue: ['req-2', 'req-3']`,
    timeComplexity: 'Enqueue O(1) | Dequeue O(1) | Peek O(1)',
    spaceComplexity: 'O(n)',
    challenge: {
      title: 'Generate Binary Numbers 1..N',
      prompt: 'Use a `deque` FIFO queue to print binary strings from `"1"` up to `"N"`.',
      starterCode: `from collections import deque

def binary_upto(n: int):
    pass

print(binary_upto(5))`,
      solutionCode: `from collections import deque

def binary_upto(n: int):
    q = deque(["1"])
    out = []
    for _ in range(n):
        cur = q.popleft()
        out.append(cur)
        q.append(cur + "0")
        q.append(cur + "1")
    return out

print(binary_upto(5))`,
    },
  },
  {
    id: 'py-dsa-linked-list',
    title: 'Singly Linked List Nodes in Python',
    visualizerModuleId: 'linked-list',
    visualizerSubOp: 'insert-head',
    tagline: 'Reference-linked Node objects, O(1) pointer rewiring & slow/fast traversal',
    howPythonImplementsIt:
      'Every Python variable is already an object reference, so a `Node` class storing `val` and `next` models a singly linked list cleanly without explicit C pointer syntax.',
    stepByStepExplanation: [
      'Define `class Node` with `__slots__ = ("val", "next")` for compact memory.',
      'Prepend at head in O(1) by pointing `new_node.next = head` and returning `new_node`.',
      'Traverse sequentially from `head` until `curr is None`.',
      'Reversing in-place only rewires three local references (`prev`, `curr`, `nxt`).',
    ],
    pythonCode: `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

head = Node(10, Node(20, Node(30)))
vals = []
curr = head
while curr:
    vals.append(curr.val)
    curr = curr.next
print(" -> ".join(map(str, vals)))`,
    javaComparisonCode: `class Node {
    int val;
    Node next;
    Node(int val, Node next) { this.val = val; this.next = next; }
}
Node head = new Node(10, new Node(20, new Node(30, null)));
for (Node cur = head; cur != null; cur = cur.next) {
    System.out.print(cur.val + (cur.next != null ? " -> " : ""));
}`,
    expectedOutput: `10 -> 20 -> 30`,
    timeComplexity: 'Prepend O(1) | Search O(n) | Reverse O(n)',
    spaceComplexity: 'O(1) extra space for iterative reversal',
    challenge: {
      title: 'Reverse Singly Linked List',
      prompt: 'Iteratively reverse a linked list and return the new head.',
      starterCode: `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head):
    pass

h = reverse_list(Node(1, Node(2, Node(3))))
print(h.val, h.next.val, h.next.next.val)`,
      solutionCode: `class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

h = reverse_list(Node(1, Node(2, Node(3))))
print(h.val, h.next.val, h.next.next.val)`,
    },
  },
  {
    id: 'py-dsa-trees',
    title: 'Binary Search Tree & Traversals',
    visualizerModuleId: 'trees',
    visualizerSubOp: 'insert',
    tagline: 'Hierarchical left < root < right ordering and Inorder/BFS walks',
    howPythonImplementsIt:
      'BST nodes hold `val`, `left`, and `right` references. Recursive traversals and `collections.deque`-based level-order BFS map directly to tree algorithms with minimal boilerplate.',
    stepByStepExplanation: [
      'Insertion compares `val < node.val` (go left) vs `val > node.val` (go right).',
      'Inorder traversal (`left -> node -> right`) outputs BST keys in sorted ascending order.',
      'Level-order BFS uses a `deque` to process nodes depth by depth.',
      'Note Python does not include a built-in self-balancing TreeMap in stdlib; use `bisect` or `heapq` when priority order suffices.',
    ],
    pythonCode: `class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def inorder(root, out):
    if root:
        inorder(root.left, out)
        out.append(root.val)
        inorder(root.right, out)

root = None
for v in [50, 30, 70, 20, 40]:
    root = insert(root, v)
res = []
inorder(root, res)
print("Sorted inorder:", res)`,
    javaComparisonCode: `TreeNode insert(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insert(root.left, val);
    else root.right = insert(root.right, val);
    return root;
}`,
    expectedOutput: `Sorted inorder: [20, 30, 40, 50, 70]`,
    timeComplexity: 'Average Search/Insert O(log n) | Worst Skewed O(n)',
    spaceComplexity: 'O(h) call stack',
    challenge: {
      title: 'Maximum Depth of Binary Tree',
      prompt: 'Compute the height (number of nodes along longest root-to-leaf path) recursively.',
      starterCode: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def max_depth(root) -> int:
    pass

t = TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))
print(max_depth(t))`,
      solutionCode: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def max_depth(root) -> int:
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))

t = TreeNode(1, TreeNode(2, TreeNode(4)), TreeNode(3))
print(max_depth(t))`,
    },
  },
  {
    id: 'py-dsa-sorting',
    title: 'Sorting Algorithms & Timsort',
    visualizerModuleId: 'sorting',
    visualizerSubOp: 'merge',
    tagline: 'Merge Sort divide-and-conquer vs Python built-in adaptive Timsort',
    howPythonImplementsIt:
      'Python `list.sort()` (in-place) and `sorted()` (returns new list) run **Timsort**—a hybrid Merge + Insertion Sort designed by Tim Peters that guarantees O(n log n) worst-case while running in O(n) on already-ordered runs.',
    stepByStepExplanation: [
      'Implement classic Merge Sort when asked for stable guaranteed O(n log n) mechanics.',
      'In production Python, prefer `sorted(items, key=...)` backed by C-level Timsort.',
      'Use `key=lambda x: ...` instead of old custom comparators so keys are evaluated once per item.',
      'Both Timsort and Merge Sort are stable (equal keys keep original relative order).',
    ],
    pythonCode: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
    return merged + left[i:] + right[j:]

print("MergeSort:", merge_sort([38, 27, 43, 3, 9, 82, 10]))
print("Built-in key sort:", sorted([("Bob", 82), ("Asha", 95)], key=lambda x: -x[1]))`,
    javaComparisonCode: `int[] nums = {38, 27, 43, 3, 9, 82, 10};
Arrays.sort(nums); // Dual-Pivot Quicksort for primitives; Timsort for Objects
System.out.println(Arrays.toString(nums));`,
    expectedOutput: `MergeSort: [3, 9, 10, 27, 38, 43, 82]
Built-in key sort: [('Asha', 95), ('Bob', 82)]`,
    timeComplexity: 'MergeSort / Timsort Worst O(n log n) | Best O(n)',
    spaceComplexity: 'O(n)',
    challenge: {
      title: 'Quick Partition (Lomuto)',
      prompt: 'Partition a list around its last element pivot so smaller values move left.',
      starterCode: `def partition(arr, low, high):
    pass

data = [10, 80, 30, 90, 40, 50, 70]
idx = partition(data, 0, len(data) - 1)
print("Pivot index:", idx, "Array:", data)`,
      solutionCode: `def partition(arr, low, high):
    pivot = arr[high]
    i = low
    for j in range(low, high):
        if arr[j] <= pivot:
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
    arr[i], arr[high] = arr[high], arr[i]
    return i

data = [10, 80, 30, 90, 40, 50, 70]
idx = partition(data, 0, len(data) - 1)
print("Pivot index:", idx, "Array:", data)`,
    },
  },
  {
    id: 'py-dsa-searching',
    title: 'Binary Search & `bisect` Module',
    visualizerModuleId: 'searching',
    visualizerSubOp: 'binary',
    tagline: 'Logarithmic divide-and-search without integer overflow',
    howPythonImplementsIt:
      'Python integers have arbitrary precision, so `(low + high) // 2` never overflows 32-bit bounds. For production lower/upper-bound queries, the built-in `bisect.bisect_left` and `bisect_right` run in compiled C.',
    stepByStepExplanation: [
      'Ensure the array is sorted beforehand.',
      'Maintain inclusive boundaries `low = 0, high = len(arr) - 1`.',
      'Check `mid = (low + high) // 2`; narrow half the search space each iteration.',
      'Return `-1` if `low > high` without finding the target.',
    ],
    pythonCode: `import bisect

def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

arr = [5, 12, 18, 24, 39, 51]
print("Found 24 at:", binary_search(arr, 24))
print("bisect_left 20:", bisect.bisect_left(arr, 20))`,
    javaComparisonCode: `int[] arr = {5, 12, 18, 24, 39, 51};
System.out.println("Found 24 at: " + Arrays.binarySearch(arr, 24));`,
    expectedOutput: `Found 24 at: 3
bisect_left 20: 3`,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    challenge: {
      title: 'First & Last Position in Sorted Array',
      prompt: 'Find starting index of `target` even when duplicates exist using lower-bound binary search.',
      starterCode: `def first_occurrence(nums, target):
    pass

print(first_occurrence([2, 4, 4, 4, 9], 4))`,
      solutionCode: `def first_occurrence(nums, target):
    low, high, ans = 0, len(nums) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            ans = mid
            high = mid - 1
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return ans

print(first_occurrence([2, 4, 4, 4, 9], 4))`,
    },
  },
];
