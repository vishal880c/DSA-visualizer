import type { JavaDsaChapter } from '../../../types/javaDsa';

export const JAVA_DSA_TRACK3_CHAPTERS: JavaDsaChapter[] = [
  {
    id: 'dsa-ch09-stack',
    order: 9,
    track: 'linear-tree',
    title: 'Chapter 9: Stack',
    shortTitle: 'Stack',
    estimatedMinutes: 22,
    overview:
      'Master LIFO stacks via array/linked implementations, ArrayDeque vs legacy Stack, expression evaluation, Balanced Parentheses, Next Greater Element, and Stock Span.',
    subtopics: [
      'LIFO, Top Pointer, Underflow & Overflow',
      'ArrayStack vs Linked-List Stack vs ArrayDeque',
      'Balanced Parentheses & Expressions (Infix/Prefix/Postfix)',
      'Monotonic Stack Pattern (Increasing & Decreasing)',
      'Next Greater / Next Smaller / Previous Greater / Stock Span',
    ],
    sections: [
      {
        id: 'stack-basics-and-deque',
        title: '9.1 Stack Basics & Why ArrayDeque Replaces Stack<T>',
        summary: 'All core stack ops (push, pop, peek, isEmpty) run in O(1); always prefer Deque<Integer> stack = new ArrayDeque<>().',
        paragraphs: [
          'A Stack follows Last-In, First-Out (LIFO): insertions and removals happen only at top. Popping or peeking an empty stack causes Underflow; pushing onto a full fixed array causes Overflow.',
          'Legacy java.util.Stack extends Vector, inheriting synchronized locks on every method call and awkward index insertion breaks. Deque<Integer> stack = new ArrayDeque<>() is faster, unsynchronized, non-Vector-backed, and the modern standard in Java.',
        ],
        table: {
          caption: 'ArrayDeque vs Legacy Stack & Monotonic Stack Reference',
          headers: ['Problem / Goal', 'Stack Order (Bottom -> Top)', 'Scan Direction', 'Pop Condition'],
          rows: [
            ['Next Greater Element', 'Decreasing', 'Right to Left', 'pop while top <= current'],
            ['Next Smaller Element', 'Increasing', 'Right to Left', 'pop while top >= current'],
            ['Previous Greater Element', 'Decreasing', 'Left to Right', 'pop while top <= current'],
            ['Previous Smaller Element', 'Increasing', 'Left to Right', 'pop while top >= current'],
            ['Stock Span', 'Decreasing (stores indexes)', 'Left to Right', 'pop while price[top] <= price[i]'],
          ],
        },
        callout: {
          label: 'Why Monotonic Stack Is O(n)',
          text: 'Even though a while-loop sits inside the for-loop, every element is pushed onto the stack at most once and popped at most once -> total stack operations <= 2n -> O(n) amortized time!',
        },
        codeSnippets: [
          {
            title: 'ArrayStack, Balanced Parentheses, Next Greater & Stock Span',
            code: `import java.util.*;

public class Main {
    static boolean isValidParentheses(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') st.push(c);
            else {
                if (st.isEmpty()) return false;
                char open = st.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                    return false;
                }
            }
        }
        return st.isEmpty();
    }

    static int[] nextGreaterRight(int[] arr) {
        int n = arr.length;
        int[] ans = new int[n];
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.isEmpty() && st.peek() <= arr[i]) st.pop();
            ans[i] = st.isEmpty() ? -1 : st.peek();
            st.push(arr[i]);
        }
        return ans;
    }

    static int[] stockSpan(int[] prices) {
        int[] span = new int[prices.length];
        Deque<Integer> st = new ArrayDeque<>(); // indexes of decreasing prices
        for (int i = 0; i < prices.length; i++) {
            while (!st.isEmpty() && prices[st.peek()] <= prices[i]) st.pop();
            span[i] = st.isEmpty() ? (i + 1) : (i - st.peek());
            st.push(i);
        }
        return span;
    }

    public static void main(String[] args) {
        System.out.println("Valid ({[]}): " + isValidParentheses("({[]})"));
        System.out.println("NGE: " + Arrays.toString(nextGreaterRight(new int[]{4, 5, 2, 10, 8})));
        System.out.println("Stock Span: " + Arrays.toString(stockSpan(new int[]{100, 80, 60, 70, 60, 75, 85})));
    }
}`,
            expectedOutput: `Valid ({[]}): true
NGE: [5, 10, 10, -1, -1]
Stock Span: [1, 1, 1, 2, 1, 4, 6]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Use Deque<Integer> stack = new ArrayDeque<>() instead of legacy synchronized Stack.',
      'Monotonic Stack solves Next/Previous Greater/Smaller and Stock Span in O(n) total time.',
      'Each index enters and leaves a monotonic stack at most once.',
    ],
  },
  {
    id: 'dsa-ch10-queue',
    order: 10,
    track: 'linear-tree',
    title: 'Chapter 10: Queue',
    shortTitle: 'Queue',
    estimatedMinutes: 20,
    overview:
      'Learn FIFO queues, linear array limitations, Circular Queue modulo wraparound, Java Queue & Deque methods, and Monotonic Deque for Window Max/Min.',
    subtopics: [
      'FIFO & Linear Array Queue Wasted Slots',
      'Circular Queue ((index + 1) % capacity)',
      'Java Queue<T> (offer/poll/peek vs add/remove/element)',
      'Deque as Both Queue & Stack',
      'Monotonic Deque (Decreasing Max / Increasing Min)',
    ],
    sections: [
      {
        id: 'queue-and-circular',
        title: '10.1 FIFO Queue, Circular Wraparound & Java Deque Methods',
        summary: 'Use (index + 1) % capacity in a Circular Queue to reuse freed front slots in O(1).',
        paragraphs: [
          'In a non-circular linear array queue, repeated dequeues advance front forward, leaving unused slots at the start that can never be reused. A Circular Queue solves this cleanly using modulo arithmetic: next = (index + 1) % capacity.',
          'In Java, Queue<Integer> q = new ArrayDeque<>(); (or LinkedList). Prefer offer()/poll()/peek() which return false/null on boundary conditions rather than add()/remove()/element() which throw exceptions.',
        ],
        table: {
          caption: 'Queue vs Deque vs Stack & Exception vs Safe Methods',
          headers: ['Structure / Op', 'Throws Exception', 'Returns null / false', 'Complexity'],
          rows: [
            ['Insert (Queue tail)', 'add(e)', 'offer(e)', 'O(1)'],
            ['Remove (Queue head)', 'remove()', 'poll()', 'O(1)'],
            ['Inspect (Queue head)', 'element()', 'peek()', 'O(1)'],
            ['Deque Front / Back', 'addFirst / addLast / removeFirst / removeLast', 'offerFirst / offerLast / pollFirst / pollLast', 'O(1)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Circular Queue Implementation & Monotonic Deque Window Min',
            code: `import java.util.*;

public class Main {
    static class CircularQueue {
        int[] data;
        int front = 0, rear = -1, size = 0;

        CircularQueue(int cap) { data = new int[cap]; }

        boolean enqueue(int val) {
            if (size == data.length) return false;
            rear = (rear + 1) % data.length;
            data[rear] = val;
            size++;
            return true;
        }

        Integer dequeue() {
            if (size == 0) return null;
            int val = data[front];
            front = (front + 1) % data.length;
            size--;
            return val;
        }
    }

    static int[] minSlidingWindow(int[] arr, int k) {
        int[] ans = new int[arr.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>(); // stores indexes in increasing value order
        int idx = 0;
        for (int r = 0; r < arr.length; r++) {
            while (!dq.isEmpty() && dq.peekFirst() <= r - k) dq.pollFirst();
            while (!dq.isEmpty() && arr[dq.peekLast()] >= arr[r]) dq.pollLast();
            dq.offerLast(r);
            if (r >= k - 1) ans[idx++] = arr[dq.peekFirst()];
        }
        return ans;
    }

    public static void main(String[] args) {
        CircularQueue cq = new CircularQueue(3);
        cq.enqueue(10); cq.enqueue(20); cq.enqueue(30);
        System.out.println("Dequeue: " + cq.dequeue());
        cq.enqueue(40); // reuses wrapped slot 0
        System.out.println("Next two: " + cq.dequeue() + ", " + cq.dequeue());
        System.out.println("Window Min k=3: " + Arrays.toString(minSlidingWindow(new int[]{4, 2, 12, 3, 1, 5}, 3)));
    }
}`,
            expectedOutput: `Dequeue: 10
Next two: 20, 30
Window Min k=3: [2, 2, 1, 1]`,
          },
        ],
        callout: {
          label: 'Why Store Indexes in a Monotonic Deque?',
          text: 'Storing indexes lets us simultaneously read values via arr[idx] AND evict expired elements from the front whenever idx <= right - k.',
        },
      },
    ],
    revisionBullets: [
      'Circular Queue eliminates wasted slots using (index + 1) % capacity.',
      'Queue uses offer/poll/peek in O(1); ArrayDeque outperforms LinkedList for queue/stack workloads.',
      'Monotonic Decreasing Deque tracks Window Max; Monotonic Increasing Deque tracks Window Min.',
    ],
  },
  {
    id: 'dsa-ch11-linked-list',
    order: 11,
    track: 'linear-tree',
    title: 'Chapter 11: Linked List',
    shortTitle: 'Linked List',
    estimatedMinutes: 25,
    overview:
      'Build Singly, Doubly, Circular Singly, and Circular Doubly Linked Lists with O(1) head ops, 3-pointer reversal, Slow/Fast Middle, and Floyd’s Cycle Detection.',
    subtopics: [
      'Node Structure & Array vs Linked List',
      'Singly Linked List (Insert, Delete, Search, Get/Set)',
      'Reverse SLL, Middle Node & Floyd Cycle Detection',
      'Doubly Linked List (O(1) Known-Node Delete & Reverse)',
      'Circular Singly & Circular Doubly Linked Lists',
    ],
    sections: [
      {
        id: 'sll-and-algorithms',
        title: '11.1 Singly Linked List, Reversal, Middle & Floyd Cycle Detection',
        summary: 'No contiguous memory: O(1) insert/delete at head (or tail with tail ref), O(n) index lookup.',
        paragraphs: [
          'A Singly Linked List links Node objects via next references. Unlike arrays, it grows dynamically and inserts/deletes at known positions without shifting, at the cost of extra pointer memory and losing O(1) random access.',
          'Core interviews rely on three pointer patterns: (1) Iterative Reverse using prev/curr/next, (2) Middle Node using slow (1 step) & fast (2 steps), and (3) Floyd’s Cycle Detection—if fast meets slow inside the list, a loop exists in O(n) time and O(1) space.',
        ],
        table: {
          caption: 'Linked List Variants Complexity Summary',
          headers: ['Operation', 'Singly (head only)', 'Doubly (head/tail)', 'Circular (with tail)'],
          rows: [
            ['Insert at beginning', 'O(1)', 'O(1)', 'O(1)'],
            ['Insert at end', 'O(n) (O(1) with tail)', 'O(1) with tail', 'O(1) via tail.next'],
            ['Delete first', 'O(1)', 'O(1)', 'O(1)'],
            ['Delete known node reference', 'O(n) unless copied trick', 'O(1) using prev & next', 'O(n) singly / O(1) doubly'],
            ['Access by index / Search', 'O(n)', 'O(n)', 'O(n)'],
            ['Reverse', 'O(n) time, O(1) space', 'Swap prev/next O(n)', 'O(n)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Singly Linked List: Insert, Reverse, Middle & Cycle Check',
            code: `public class Main {
    static class Node {
        int data;
        Node next;
        Node(int d) { data = d; }
    }

    static Node insertLast(Node head, int val) {
        Node n = new Node(val);
        if (head == null) return n;
        Node cur = head;
        while (cur.next != null) cur = cur.next;
        cur.next = n;
        return head;
    }

    static Node reverse(Node head) {
        Node prev = null, cur = head;
        while (cur != null) {
            Node next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        return prev;
    }

    static Node middle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }

    static boolean hasCycle(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }

    static void printList(Node head) {
        StringBuilder sb = new StringBuilder();
        for (Node c = head; c != null; c = c.next) sb.append(c.data).append(" -> ");
        System.out.println(sb.append("null"));
    }

    public static void main(String[] args) {
        Node head = null;
        for (int v : new int[]{10, 20, 30, 40, 50}) head = insertLast(head, v);
        printList(head);
        System.out.println("Middle: " + middle(head).data + ", Cycle: " + hasCycle(head));
        head = reverse(head);
        System.out.print("Reversed: ");
        printList(head);
    }
}`,
            expectedOutput: `10 -> 20 -> 30 -> 40 -> 50 -> null
Middle: 30, Cycle: false
Reversed: 50 -> 40 -> 30 -> 20 -> 10 -> null`,
          },
        ],
      },
      {
        id: 'dll-and-circular',
        title: '11.2 Doubly & Circular Linked Lists',
        summary: 'Doubly nodes hold prev + next enabling bidirectional traversal and O(1) deletion; Circular traversal uses do-while.',
        paragraphs: [
          'Doubly Linked List nodes (DNode) store data, prev, and next. Deleting a known interior node updates node.prev.next = node.next and node.next.prev = node.prev in O(1) without needing a trailing pointer.',
          'Circular Singly Linked Lists point the tail node back to head instead of null, so traversal stops when current == head (using a do-while loop). Keeping a tail pointer makes both insertFirst and insertLast O(1).',
        ],
      },
    ],
    revisionBullets: [
      'Always handle head == null and single-node edge cases first when inserting or deleting.',
      'Reversing SLL saves next = cur.next before flipping cur.next = prev.',
      'Slow (1x) and Fast (2x) pointers solve Middle Node and Floyd Cycle Detection in O(1) space.',
      'Circular list traversal uses a do-while loop stopping when current == head.',
    ],
  },
  {
    id: 'dsa-ch12-tree',
    order: 12,
    track: 'linear-tree',
    title: 'Chapter 12: Tree',
    shortTitle: 'Tree & BST',
    estimatedMinutes: 28,
    overview:
      'Master Binary Trees, 7 tree types, DFS (Pre/In/Post + iterative), BFS (Level Order, Zigzag, Right View), Top-Down vs Bottom-Up recursion, and full BST CRUD + Deletion.',
    subtopics: [
      'Terminology, n - 1 Edges & 7 Tree Types',
      'DFS: Preorder, Inorder, Postorder & Iterative Stack',
      'BFS: Level Order, Zigzag & Right Side View',
      'Top-Down vs Bottom-Up Tree Recursion',
      'Binary Search Tree: Search, Insert, Min/Max & 3-Case Deletion',
    ],
    sections: [
      {
        id: 'tree-types-and-traversals',
        title: '12.1 Tree Types, DFS & BFS Traversals (Zigzag & Right View)',
        summary: 'A tree with n nodes always has n - 1 edges; DFS explores O(h) depth via stack, BFS explores O(w) width via Queue.',
        paragraphs: [
          'Key Tree Types: Binary (<=2 children), Full (0 or 2 children per node), Complete (all levels full except possibly last, filled left-to-right), Perfect (all leaves at same depth -> 2^(h+1)-1 nodes), Balanced (|leftH - rightH| <= 1, height O(log n)), and Skewed (chain of height O(n)).',
          'DFS orders: Preorder (Root-Left-Right, used for copying/serialization), Inorder (Left-Root-Right, produces sorted output on BST), Postorder (Left-Right-Root, bottom-up height/deletion).',
          'BFS uses a Queue: capture int levelSize = queue.size() before processing a level to build Level-by-Level lists, Zigzag order (addFirst/addLast on LinkedList), or Right Side View (record the last node of each level).',
        ],
        table: {
          caption: 'Top-Down vs Bottom-Up Recursion & Binary Tree vs BST',
          headers: ['Concept / Pattern', 'Direction / Rule', 'Example Use'],
          rows: [
            ['Top-Down DFS', 'Pass accumulated state from parent -> child', 'Path Sum, Depth tracking, Root-to-leaf paths'],
            ['Bottom-Up DFS', 'Combine left & right child return values -> parent', 'Height, Count Nodes, Diameter, Balanced Check'],
            ['Binary Search Tree (BST)', 'Left subtree < Node < Right subtree', 'O(log n) search/insert/delete when balanced (O(n) if skewed)'],
            ['BST Inorder Traversal', 'Left -> Root -> Right', 'Visits all BST keys in sorted ascending order'],
          ],
        },
        codeSnippets: [
          {
            title: 'Binary Tree DFS, Level Order, Zigzag & Right Side View',
            code: `import java.util.*;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static void inorder(TreeNode root, List<Integer> out) {
        if (root == null) return;
        inorder(root.left, out);
        out.add(root.val);
        inorder(root.right, out);
    }

    static List<List<Integer>> zigzag(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        boolean leftToRight = true;
        while (!q.isEmpty()) {
            int sz = q.size();
            LinkedList<Integer> level = new LinkedList<>();
            for (int i = 0; i < sz; i++) {
                TreeNode node = q.poll();
                if (leftToRight) level.addLast(node.val);
                else level.addFirst(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            res.add(level);
            leftToRight = !leftToRight;
        }
        return res;
    }

    static int height(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(height(root.left), height(root.right));
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(1);
        root.left = new TreeNode(2); root.right = new TreeNode(3);
        root.left.left = new TreeNode(4); root.left.right = new TreeNode(5);
        root.right.right = new TreeNode(6);

        List<Integer> in = new ArrayList<>();
        inorder(root, in);
        System.out.println("Inorder: " + in);
        System.out.println("Zigzag BFS: " + zigzag(root));
        System.out.println("Height (nodes): " + height(root));
    }
}`,
            expectedOutput: `Inorder: [4, 2, 5, 1, 3, 6]
Zigzag BFS: [[1], [3, 2], [4, 5, 6]]
Height (nodes): 3`,
          },
        ],
      },
      {
        id: 'bst-operations',
        title: '12.2 Binary Search Tree: Search, Insert & 3-Case Deletion',
        summary: 'BST Deletion handles 3 cases cleanly: leaf, 1 child, or 2 children (replace with inorder successor from right subtree).',
        paragraphs: [
          'Searching and inserting compare target against root.val to discard half the tree in O(h) steps (O(log n) balanced, O(n) worst case if skewed).',
          'Deleting a node with TWO children preserves BST ordering by finding the smallest node in root.right (inorder successor), copying its value into root, and deleting that successor node recursively.',
        ],
        codeSnippets: [
          {
            title: 'Complete BST Insert, Search & 3-Case Deletion',
            code: `import java.util.*;

public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int v) { val = v; }
    }

    static TreeNode insertBST(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = insertBST(root.left, val);
        else if (val > root.val) root.right = insertBST(root.right, val);
        return root;
    }

    static TreeNode findMin(TreeNode node) {
        while (node.left != null) node = node.left;
        return node;
    }

    static TreeNode deleteBST(TreeNode root, int key) {
        if (root == null) return null;
        if (key < root.val) root.left = deleteBST(root.left, key);
        else if (key > root.val) root.right = deleteBST(root.right, key);
        else {
            if (root.left == null) return root.right;   // Case 1 & 2: 0 or 1 child
            if (root.right == null) return root.left;
            TreeNode succ = findMin(root.right);        // Case 3: 2 children
            root.val = succ.val;
            root.right = deleteBST(root.right, succ.val);
        }
        return root;
    }

    static void inorder(TreeNode root, List<Integer> out) {
        if (root == null) return;
        inorder(root.left, out); out.add(root.val); inorder(root.right, out);
    }

    public static void main(String[] args) {
        TreeNode root = null;
        for (int v : new int[]{50, 30, 70, 20, 40, 60, 80}) root = insertBST(root, v);
        root = deleteBST(root, 50); // deletes root with 2 children -> replaced by 60
        List<Integer> sorted = new ArrayList<>();
        inorder(root, sorted);
        System.out.println("BST Inorder after deleting 50: " + sorted);
    }
}`,
            expectedOutput: `BST Inorder after deleting 50: [20, 30, 40, 60, 70, 80]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'DFS uses O(h) recursion stack space; BFS uses O(w) queue space (up to n/2 leaves).',
      'BST Inorder traversal always yields values in sorted ascending order.',
      'Deleting a 2-child BST node replaces its key with findMin(root.right) and deletes the successor.',
      'Balanced BST height is O(log n), whereas skewed insertion degrades operations to O(n).',
    ],
  },
];
