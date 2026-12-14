import type { JavaDsaChapter } from '../../../types/javaDsa';

export const JAVA_DSA_TRACK4_CHAPTERS: JavaDsaChapter[] = [
  {
    id: 'dsa-ch13-recursion',
    order: 13,
    track: 'recursion-graph',
    title: 'Chapter 13: Recursion',
    shortTitle: 'Recursion',
    estimatedMinutes: 20,
    overview:
      'Master base & recursive cases, LIFO call stack unwinding, pre-call vs post-call work, recursion types (direct/indirect/tail/tree), and recursion vs iteration tradeoffs.',
    subtopics: [
      'Base Case, Recursive Case & Call Stack Unwinding',
      'Work Before vs After the Recursive Call',
      'Direct, Indirect, Head, Tail & Tree Recursion',
      'Recursion on Arrays, Strings & Binary Search',
      'Time vs Active Call Stack Space & Iteration Comparison',
    ],
    sections: [
      {
        id: 'call-stack-and-order',
        title: '13.1 Call Stack Unwinding & Before/After Execution Order',
        summary: 'Code BEFORE the recursive call executes while descending; code AFTER executes while unwinding upward.',
        paragraphs: [
          'Every recursive function requires (1) a Base Case that stops recursion to avoid StackOverflowError, and (2) a Recursive Case that shrinks the problem toward the base case.',
          'Head Recursion puts the recursive call first (work executes on return); Tail Recursion puts the recursive call last. Note: the JVM does NOT guarantee Tail Call Optimization (TCO), so deep tail recursion in Java still uses O(n) stack frames—convert critical deep chains to loops.',
        ],
        asciiDiagram: `fun(3):  print("Enter 3") -> fun(2) -> print("Enter 2") -> fun(1) -> Base ->
         unwind: print("Exit 2") -> print("Exit 3")

Before Call = Top-Down (Descending: n, n-1, ..., 1)
After Call  = Bottom-Up (Ascending: 1, ..., n-1, n)`,
        codeSnippets: [
          {
            title: 'Ascending/Descending Print, Palindrome Check & Recursive Binary Search',
            code: `public class Main {
    static void printDescending(int n) {
        if (n == 0) return;
        System.out.print(n + " "); // BEFORE call
        printDescending(n - 1);
    }

    static void printAscending(int n) {
        if (n == 0) return;
        printAscending(n - 1);
        System.out.print(n + " "); // AFTER call (unwinding)
    }

    static boolean isPalindrome(String s, int l, int r) {
        if (l >= r) return true;
        if (s.charAt(l) != s.charAt(r)) return false;
        return isPalindrome(s, l + 1, r - 1);
    }

    static int binarySearch(int[] arr, int l, int r, int target) {
        if (l > r) return -1;
        int mid = l + (r - l) / 2;
        if (arr[mid] == target) return mid;
        return arr[mid] < target
            ? binarySearch(arr, mid + 1, r, target)
            : binarySearch(arr, l, mid - 1, target);
    }

    public static void main(String[] args) {
        printDescending(5); System.out.println();
        printAscending(5); System.out.println();
        System.out.println("racecar palindrome: " + isPalindrome("racecar", 0, 6));
        System.out.println("BS index of 14: " + binarySearch(new int[]{2, 5, 9, 14, 21}, 0, 4, 14));
    }
}`,
            expectedOutput: `5 4 3 2 1 
1 2 3 4 5 
racecar palindrome: true
BS index of 14: 3`,
          },
        ],
      },
      {
        id: 'recursion-vs-iteration',
        title: '13.2 Recursion Complexity & Recursion vs Iteration',
        summary: 'Recursion adds O(depth) stack overhead; convert to iteration when O(1) auxiliary space is critical.',
        paragraphs: [
          'Three steps to write any recursion cleanly: (1) Assume the smaller call works by induction, (2) Write what the current call adds, (3) Define the base case.',
        ],
        table: {
          caption: 'Recursion vs Iteration Comparison',
          headers: ['Factor', 'Recursion', 'Iteration (Loops)'],
          rows: [
            ['State storage', 'JVM Call Stack frames (O(depth) space)', 'Explicit loop variables (O(1) space)'],
            ['Strength', 'Trees, Backtracking, Divide & Conquer', 'Sequential array scans, DP tables, tight loops'],
            ['Risk', 'StackOverflowError on very large depth', 'Infinite loop if condition never terminates'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Missing or unreachable base case causes infinite recursion and StackOverflowError.',
      'Java does not guarantee Tail Call Optimization; stack space remains O(max active depth).',
      'Time counts total calls across the tree; Space counts only the longest single active call path.',
    ],
  },
  {
    id: 'dsa-ch14-backtracking',
    order: 14,
    track: 'recursion-graph',
    title: 'Chapter 14: Backtracking',
    shortTitle: 'Backtracking',
    estimatedMinutes: 26,
    overview:
      'Build search trees using Choose -> Explore -> Undo with pruning across Subsets, Permutations, Combinations, Combination Sum, Duplicates, Word Search, and N-Queens.',
    subtopics: [
      'Choose -> Explore -> Undo & Preventing State Leakage',
      'Pruning Invalid Branches Early',
      'Subsets, Permutations (used[] & In-Place Swap), Combinations & Combination Sum',
      'Handling Duplicates (Sort + Skip Same Level)',
      'Grid Backtracking, Word Search & N-Queens (O(1) diag arrays)',
    ],
    sections: [
      {
        id: 'choose-explore-undo',
        title: '14.1 Choose -> Explore -> Undo & Subsets / Permutations / Combinations',
        summary: 'Always copy current list with new ArrayList<>(current) at leaves, and undo choices right after returning.',
        paragraphs: [
          'Because recursive calls share the same mutable current list or visited[] array, failing to undo (remove last element / reset used[i] = false) leaks state across sibling branches.',
          'Duplicate-handling rule: first Arrays.sort(nums). Then inside the for-loop over i from start, skip duplicates at the SAME recursion depth via: if (i > start && nums[i] == nums[i - 1]) continue;.',
        ],
        table: {
          caption: 'Subset vs Combination vs Permutation vs Combination Sum',
          headers: ['Pattern', 'Loop Start Index', 'Reuse Allowed?', 'Time Complexity'],
          rows: [
            ['Subsets', 'start -> i + 1', 'No (take or skip)', 'O(n · 2^n)'],
            ['Combinations (size k)', 'start -> i + 1', 'No', 'O(k · C(n, k))'],
            ['Combination Sum (reuse)', 'start -> i', 'Yes (same i)', 'Exponential bounded by target/min'],
            ['Permutations', '0..n-1 with used[] or swap', 'No (order matters)', 'O(n · n!)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Subsets (w/ Duplicates), Permutations & Combination Sum',
            code: `import java.util.*;

public class Main {
    static void subsetsUnique(int[] nums, int start, List<Integer> cur, List<List<Integer>> ans) {
        ans.add(new ArrayList<>(cur));
        for (int i = start; i < nums.length; i++) {
            if (i > start && nums[i] == nums[i - 1]) continue; // skip duplicate at same level
            cur.add(nums[i]);                                   // Choose
            subsetsUnique(nums, i + 1, cur, ans);               // Explore
            cur.remove(cur.size() - 1);                         // Undo
        }
    }

    static void combSum(int[] cand, int remain, int start, List<Integer> cur, List<List<Integer>> ans) {
        if (remain == 0) { ans.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < cand.length; i++) {
            if (cand[i] > remain) break; // Pruning! (requires sorted cand)
            cur.add(cand[i]);
            combSum(cand, remain - cand[i], i, cur, ans); // i (not i+1) allows reuse
            cur.remove(cur.size() - 1);
        }
    }

    static void permuteSwap(int[] arr, int idx, List<List<Integer>> ans) {
        if (idx == arr.length) {
            List<Integer> copy = new ArrayList<>();
            for (int x : arr) copy.add(x);
            ans.add(copy);
            return;
        }
        for (int i = idx; i < arr.length; i++) {
            int t = arr[idx]; arr[idx] = arr[i]; arr[i] = t;
            permuteSwap(arr, idx + 1, ans);
            t = arr[idx]; arr[idx] = arr[i]; arr[i] = t; // Undo swap
        }
    }

    public static void main(String[] args) {
        int[] s = {1, 2, 2};
        Arrays.sort(s);
        List<List<Integer>> sub = new ArrayList<>();
        subsetsUnique(s, 0, new ArrayList<>(), sub);
        System.out.println("Subsets [1,2,2]: " + sub);

        List<List<Integer>> cs = new ArrayList<>();
        combSum(new int[]{2, 3, 6, 7}, 7, 0, new ArrayList<>(), cs);
        System.out.println("CombSum target=7: " + cs);

        List<List<Integer>> perms = new ArrayList<>();
        permuteSwap(new int[]{1, 2, 3}, 0, perms);
        System.out.println("Permutations count: " + perms.size());
    }
}`,
            expectedOutput: `Subsets [1,2,2]: [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
CombSum target=7: [[2, 2, 3], [7]]
Permutations count: 6`,
          },
        ],
      },
      {
        id: 'n-queens-and-grid',
        title: '14.2 Grid Backtracking (Word Search) & N-Queens O(1) Conflict Check',
        summary: 'Use boolean[] columns, diag1[row - col + n - 1], and diag2[row + col] to test N-Queens safety in O(1).',
        paragraphs: [
          'In N-Queens, all cells along a main diagonal share the same (row - col), shifted by +(n - 1) to stay non-negative in [0 .. 2n-2]. All cells on an anti-diagonal share the same (row + col).',
          'In Grid Word Search, temporarily mark board[r][c] = "#" (or visited[r][c] = true) before exploring 4 neighbors, then restore board[r][c] upon backtracking.',
        ],
        codeSnippets: [
          {
            title: 'N-Queens Solver Using O(1) Column & Diagonal Arrays',
            code: `import java.util.*;

public class Main {
    static void solve(int row, int n, char[][] board,
                      boolean[] cols, boolean[] diag1, boolean[] diag2,
                      List<List<String>> solutions) {
        if (row == n) {
            List<String> snapshot = new ArrayList<>();
            for (char[] r : board) snapshot.add(new String(r));
            solutions.add(snapshot);
            return;
        }
        for (int col = 0; col < n; col++) {
            int d1 = row - col + n - 1;
            int d2 = row + col;
            if (cols[col] || diag1[d1] || diag2[d2]) continue; // Prune conflict in O(1)

            board[row][col] = 'Q';
            cols[col] = diag1[d1] = diag2[d2] = true;
            solve(row + 1, n, board, cols, diag1, diag2, solutions);
            board[row][col] = '.';
            cols[col] = diag1[d1] = diag2[d2] = false; // Undo
        }
    }

    public static void main(String[] args) {
        int n = 4;
        char[][] board = new char[n][n];
        for (char[] r : board) Arrays.fill(r, '.');
        List<List<String>> sols = new ArrayList<>();
        solve(0, n, board, new boolean[n], new boolean[2 * n - 1], new boolean[2 * n - 1], sols);
        System.out.println("4-Queens solutions: " + sols.size());
        sols.get(0).forEach(System.out::println);
    }
}`,
            expectedOutput: `4-Queens solutions: 2
.Q..
...Q
Q...
..Q.`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Backtracking = Choose -> Explore -> Undo, plus Pruning to cut invalid subtrees early.',
      'Sort first and skip if (i > start && nums[i] == nums[i - 1]) to eliminate duplicate subsets/combinations.',
      'Copy current state using new ArrayList<>(current) before adding to the final results list.',
      'N-Queens tracks columns[col], diag1[row - col + n - 1], and diag2[row + col] in O(1).',
    ],
  },
  {
    id: 'dsa-ch15-divide-and-conquer',
    order: 15,
    track: 'recursion-graph',
    title: 'Chapter 15: Divide and Conquer',
    shortTitle: 'Divide & Conquer',
    estimatedMinutes: 20,
    overview:
      'Break problems into independent subproblems, solve recursively, and combine results—covering Binary Search, Merge Sort, Quick Sort (Lomuto), and Recursion Tree bounds.',
    subtopics: [
      'Divide -> Conquer -> Combine 3 Phases',
      'Merge Sort (Stable O(n log n))',
      'Quick Sort & Lomuto Partition (O(n log n) avg / O(n²) worst)',
      'Divide & Conquer Max / Binary Search',
      'D&C vs Dynamic Programming vs Backtracking',
    ],
    sections: [
      {
        id: 'dc-phases-and-sorts',
        title: '15.1 Divide-Conquer-Combine, Merge Sort & Quick Sort',
        summary: 'Divide & Conquer splits into non-overlapping subproblems; DP reuses overlapping subproblems.',
        paragraphs: [
          'Every Divide and Conquer solution follows: Base Case (trivial size) -> Divide (split indices via mid or pivot) -> Conquer (recurse independently) -> Combine (merge arrays, max/min, or nothing for Quick Sort).',
          'Merge Sort divides first and does O(n) work during Combine (guaranteed O(n log n) time, O(n) temp space, stable). Quick Sort does O(n) work during Partition before recursing (in-place O(log n) avg stack, O(n log n) avg time, O(n²) worst case on skewed pivots).',
        ],
        table: {
          caption: 'Divide & Conquer vs Dynamic Programming vs Backtracking',
          headers: ['Paradigm', 'Subproblem Overlap', 'Subproblem Goal', 'Examples'],
          rows: [
            ['Divide & Conquer', 'Independent (no overlap)', 'Solve all parts & combine', 'Merge Sort, Quick Sort, Binary Search'],
            ['Dynamic Programming', 'Overlapping subproblems cached', 'Find optimal min/max/count once', 'Knapsack, LCS, Coin Change'],
            ['Backtracking', 'Explores constrained decision paths', 'Find valid/all solutions & undo', 'N-Queens, Sudoku, Subsets'],
          ],
        },
        codeSnippets: [
          {
            title: 'Merge Sort & Quick Sort (Lomuto Partition)',
            code: `import java.util.Arrays;

public class Main {
    static void mergeSort(int[] arr, int l, int r) {
        if (l >= r) return;
        int mid = l + (r - l) / 2;
        mergeSort(arr, l, mid);
        mergeSort(arr, mid + 1, r);
        merge(arr, l, mid, r);
    }

    static void merge(int[] arr, int l, int mid, int r) {
        int[] temp = new int[r - l + 1];
        int i = l, j = mid + 1, k = 0;
        while (i <= mid && j <= r) {
            temp[k++] = (arr[i] <= arr[j]) ? arr[i++] : arr[j++]; // <= keeps Merge Sort stable!
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= r) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, l, temp.length);
    }

    static void quickSort(int[] arr, int low, int high) {
        if (low < high) {
            int pi = partition(arr, low, high);
            quickSort(arr, low, pi - 1);
            quickSort(arr, pi + 1, high);
        }
    }

    static int partition(int[] arr, int low, int high) {
        int pivot = arr[high], i = low - 1;
        for (int j = low; j < high; j++) {
            if (arr[j] <= pivot) {
                i++;
                int t = arr[i]; arr[i] = arr[j]; arr[j] = t;
            }
        }
        int t = arr[i + 1]; arr[i + 1] = arr[high]; arr[high] = t;
        return i + 1;
    }

    public static void main(String[] args) {
        int[] a = {38, 27, 43, 3, 9, 82, 10};
        mergeSort(a, 0, a.length - 1);
        System.out.println("MergeSort: " + Arrays.toString(a));

        int[] b = {10, 7, 8, 9, 1, 5};
        quickSort(b, 0, b.length - 1);
        System.out.println("QuickSort: " + Arrays.toString(b));
    }
}`,
            expectedOutput: `MergeSort: [3, 9, 10, 27, 38, 43, 82]
QuickSort: [1, 5, 7, 8, 9, 10]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Divide & Conquer works on independent subproblems via T(n) = aT(n/b) + f(n).',
      'Merge Sort is guaranteed O(n log n) and stable, requiring O(n) temporary space.',
      'Quick Sort runs in-place O(n log n) on average, degrading to O(n²) only on unbalanced pivots.',
    ],
  },
  {
    id: 'dsa-ch16-heap',
    order: 16,
    track: 'recursion-graph',
    title: 'Chapter 16: Heap',
    shortTitle: 'Heap / PriorityQueue',
    estimatedMinutes: 26,
    overview:
      'Master Complete Binary Tree heap arrays, Heapify Up/Down, O(n) build heap, Java PriorityQueue, Top-K patterns, Greedy + Heap (Task Scheduler, Meeting Rooms), and K-Way Merge.',
    subtopics: [
      'Complete Binary Tree & Array Index Formulas (2i+1, 2i+2, (i-1)/2)',
      'Manual MinHeap Class (Heapify Up & Down)',
      'Java PriorityQueue (Min Heap & Max Heap Comparators)',
      'Top-K Pattern (K Largest -> MinHeap of size K)',
      'Greedy + Heap (Task Scheduler, Meeting Rooms) & K-Way Merge',
    ],
    sections: [
      {
        id: 'heap-basics-and-priority-queue',
        title: '16.1 Complete Binary Tree Formulas, Manual MinHeap & PriorityQueue',
        summary: 'Root peek is O(1); insert/remove are O(log n); bottom-up buildHeap from an existing array is O(n).',
        paragraphs: [
          'A Binary Heap is a Complete Binary Tree stored compactly in an array: for node i, left child = 2i + 1, right child = 2i + 2, and parent = (i - 1) / 2.',
          'In Java, PriorityQueue<Integer> is a Min Heap by default (smallest item at peek()). Use new PriorityQueue<>(Comparator.reverseOrder()) or (a, b) -> b - a (prefer Integer.compare(b, a) to avoid overflow!) for a Max Heap.',
        ],
        table: {
          caption: 'Top-K Heap Selection Guide & Complexities',
          headers: ['Goal', 'Heap Type', 'Max Heap Size Kept', 'Time / Space'],
          rows: [
            ['K Largest / Kth Largest', 'Min Heap', 'K (poll smallest when size > K)', 'O(n log K) / O(K)'],
            ['K Smallest / Kth Smallest', 'Max Heap', 'K (poll largest when size > K)', 'O(n log K) / O(K)'],
            ['K Closest Points', 'Max Heap on distance²', 'K', 'O(n log K) / O(K)'],
            ['Merge K Sorted Arrays / Lists', 'Min Heap of (val, arrIdx, elemIdx)', 'K', 'O(N log K) / O(K)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Manual MinHeap, Kth Largest & Merge K Sorted Arrays',
            code: `import java.util.*;

public class Main {
    static class MinHeap {
        List<Integer> h = new ArrayList<>();
        void add(int val) {
            h.add(val);
            int i = h.size() - 1;
            while (i > 0) {
                int p = (i - 1) / 2;
                if (h.get(p) <= h.get(i)) break;
                Collections.swap(h, p, i);
                i = p;
            }
        }
        int poll() {
            int root = h.get(0);
            int last = h.remove(h.size() - 1);
            if (!h.isEmpty()) {
                h.set(0, last);
                int i = 0, n = h.size();
                while (true) {
                    int l = 2 * i + 1, r = 2 * i + 2, sm = i;
                    if (l < n && h.get(l) < h.get(sm)) sm = l;
                    if (r < n && h.get(r) < h.get(sm)) sm = r;
                    if (sm == i) break;
                    Collections.swap(h, i, sm);
                    i = sm;
                }
            }
            return root;
        }
    }

    static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int x : nums) {
            minHeap.offer(x);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.peek();
    }

    static List<Integer> mergeKSorted(int[][] arrays) {
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
        for (int r = 0; r < arrays.length; r++) {
            if (arrays[r].length > 0) pq.offer(new int[]{arrays[r][0], r, 0});
        }
        List<Integer> res = new ArrayList<>();
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            res.add(cur[0]);
            int r = cur[1], c = cur[2] + 1;
            if (c < arrays[r].length) pq.offer(new int[]{arrays[r][c], r, c});
        }
        return res;
    }

    public static void main(String[] args) {
        MinHeap mh = new MinHeap();
        for (int v : new int[]{9, 4, 7, 1, 5}) mh.add(v);
        System.out.println("Manual MinHeap poll: " + mh.poll() + ", " + mh.poll());
        System.out.println("2nd Largest: " + findKthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2));
        System.out.println("Merged K arrays: " + mergeKSorted(new int[][]{{1, 4, 7}, {2, 5, 8}, {3, 6}}));
    }
}`,
            expectedOutput: `Manual MinHeap poll: 1, 4
2nd Largest: 5
Merged K arrays: [1, 2, 3, 4, 5, 6, 7, 8]`,
          },
        ],
      },
      {
        id: 'greedy-plus-heap',
        title: '16.2 Greedy + Heap: Meeting Rooms & Task Scheduler',
        summary: 'Combine sorting + PriorityQueue when greedy selection needs the earliest-finishing resource or highest-frequency task.',
        paragraphs: [
          'Minimum Meeting Rooms: Sort meetings by start time; store active meeting end times in a Min Heap. If minHeap.peek() <= currentStart, reuse that room (poll) before pushing currentEnd. Heap size at the end equals minimum rooms required.',
          'Task Scheduler / Reorganize String: Push task counts into a Max Heap so the most frequent task runs first while a cooldown queue re-releases paused counts after n idle ticks.',
        ],
      },
    ],
    revisionBullets: [
      'Complete Binary Tree array mapping: left = 2i + 1, right = 2i + 2, parent = (i - 1) / 2.',
      'Bottom-up heapify from (n/2 - 1) down to 0 builds a heap in O(n) time.',
      'Top-K Largest keeps a Min Heap of size K (O(n log K)); Top-K Smallest keeps a Max Heap of size K.',
      'K-Way Merge tracks (value, listIdx, elemIdx) in a Min Heap of size K for O(N log K).',
    ],
  },
  {
    id: 'dsa-ch17-graphs',
    order: 17,
    track: 'recursion-graph',
    title: 'Chapter 17: Graphs',
    shortTitle: 'Graphs',
    estimatedMinutes: 35,
    overview:
      'Complete Graph playbook: BFS/DFS, Undirected & Directed cycle checks, Kahn’s & DFS Topological Sort, Dijkstra, Bellman-Ford, Floyd-Warshall, Kruskal & Prim MST, DSU, Bipartite, 0-1 BFS & Multi-Source BFS.',
    subtopics: [
      'Adjacency List vs Matrix, BFS & DFS (Disconnected Components)',
      'Cycle Detection (Undirected Parent vs Directed PathVisited)',
      "Topological Sort (Kahn's BFS & DFS) for DAGs",
      'Shortest Paths: Unweighted BFS, Dijkstra, Bellman-Ford & Floyd-Warshall',
      'Minimum Spanning Tree: Kruskal + Disjoint Set Union (DSU) & Prim',
      'Bipartite 2-Coloring, Multi-Source BFS, 0-1 BFS, DAG SP, SCC & Bridges',
    ],
    sections: [
      {
        id: 'graph-traversal-and-cycles',
        title: '17.1 Graph Representation, BFS/DFS & Cycle Detection',
        summary: 'Use Adjacency Lists (O(V + E)) for sparse graphs; always loop over 0..V-1 to handle disconnected components.',
        paragraphs: [
          'BFS marks nodes visited UPON ENQUEUE (never wait until poll, or duplicates flood the queue). DFS explores recursively and checks cycles differently by graph type:',
          'Undirected Cycle Detection: an already-visited neighbor is a cycle ONLY IF neighbor != parent. Directed Cycle Detection requires TWO arrays (or 3 states 0/1/2): visited[] (seen anywhere) AND pathVisited[] (currently active on the recursion stack).',
        ],
        table: {
          caption: 'Graph Algorithm Selection & Complexity Cheat Sheet',
          headers: ['Goal / Graph Type', 'Algorithm', 'Time Complexity'],
          rows: [
            ['Traverse / Components / Unweighted SP', 'BFS or DFS (BFS for shortest path)', 'O(V + E)'],
            ['Task ordering / DAG cycle check', "Kahn's BFS (indegree) or DFS Postorder", 'O(V + E)'],
            ['Weighted SP (weights >= 0)', 'Dijkstra (PriorityQueue)', 'O((V + E) log V)'],
            ['Weighted SP (negative weights / neg cycle)', 'Bellman-Ford (V - 1 relaxations)', 'O(V · E)'],
            ['All-Pairs Shortest Path', 'Floyd-Warshall (3 nested k-i-j loops)', 'O(V³)'],
            ['0-1 Edge Weights Shortest Path', '0-1 BFS (Deque: 0->front, 1->back)', 'O(V + E)'],
            ['Minimum Spanning Tree', "Kruskal (Sort + DSU) / Prim (MinHeap)", 'O(E log E) / O(E log V)'],
            ['Dynamic Connectivity / Cycle in Undirected', 'DSU (Path Compression + Union by Size)', 'O(α(V)) amortized'],
          ],
        },
      },
      {
        id: 'topo-dijkstra-dsu',
        title: '17.2 Topological Sort (Kahn), Dijkstra Shortest Path & Union-Find (DSU)',
        summary: 'Dijkstra skips stale heap entries (dist > dist[u]); Kruskal pairs sorted edges with Path-Compressed DSU.',
        paragraphs: [
          'Dijkstra’s Algorithm greedily pops the unfinalized node with smallest distance from a Min Heap. Never use Dijkstra when edges are negative because finalized nodes might still find a shorter negative path later—use Bellman-Ford instead.',
          'Disjoint Set Union (DSU) optimizes find(x) with Path Compression (parent[x] = find(parent[x])) and union(a, b) with Union by Size/Rank for nearly O(1) inverse-Ackermann operations.',
        ],
        codeSnippets: [
          {
            title: "Kahn's Topological Sort, Dijkstra & DSU (Kruskal MST Ready)",
            code: `import java.util.*;

public class Main {
    // 1) Kahn's BFS Topological Sort (also detects cycle if result.size() < n)
    static List<Integer> topoSortKahn(int n, List<List<Integer>> adj) {
        int[] indeg = new int[n];
        for (int u = 0; u < n; u++) for (int v : adj.get(u)) indeg[v]++;
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return order;
    }

    // 2) Dijkstra Shortest Path (non-negative weights)
    static int[] dijkstra(int n, List<List<int[]>> adj, int src) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[1]));
        pq.offer(new int[]{src, 0});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int u = cur[0], d = cur[1];
            if (d > dist[u]) continue; // Skip stale PQ entry!
            for (int[] e : adj.get(u)) {
                int v = e[0], w = e[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new int[]{v, dist[v]});
                }
            }
        }
        return dist;
    }

    // 3) Disjoint Set Union (Path Compression + Union by Size)
    static class DSU {
        int[] parent, size;
        DSU(int n) {
            parent = new int[n]; size = new int[n];
            for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        }
        int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }
        boolean union(int a, int b) {
            int ra = find(a), rb = find(b);
            if (ra == rb) return false;
            if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
            parent[rb] = ra;
            size[ra] += size[rb];
            return true;
        }
    }

    public static void main(String[] args) {
        List<List<Integer>> dag = new ArrayList<>();
        for (int i = 0; i < 4; i++) dag.add(new ArrayList<>());
        dag.get(0).add(1); dag.get(0).add(2); dag.get(1).add(3); dag.get(2).add(3);
        System.out.println("Kahn Topo: " + topoSortKahn(4, dag));

        List<List<int[]>> wg = new ArrayList<>();
        for (int i = 0; i < 4; i++) wg.add(new ArrayList<>());
        wg.get(0).add(new int[]{1, 4}); wg.get(0).add(new int[]{2, 1});
        wg.get(2).add(new int[]{1, 2}); wg.get(1).add(new int[]{3, 1});
        System.out.println("Dijkstra from 0: " + Arrays.toString(dijkstra(4, wg, 0)));

        DSU dsu = new DSU(4);
        System.out.println("Union(0,1)=" + dsu.union(0, 1) + ", Union(1,2)=" + dsu.union(1, 2) + ", Union(0,2)=" + dsu.union(0, 2));
    }
}`,
            expectedOutput: `Kahn Topo: [0, 1, 2, 3]
Dijkstra from 0: [0, 3, 1, 4]
Union(0,1)=true, Union(1,2)=true, Union(0,2)=false`,
          },
        ],
        callout: {
          label: 'Bipartite, Multi-Source BFS, 0-1 BFS & Advanced Connectivity',
          text: 'Bipartite check colors neighbors alternately (0/1) with BFS—an odd cycle breaks bipartiteness. Multi-Source BFS enqueues ALL starting sources at distance 0 simultaneously. 0-1 BFS uses a Deque pushing 0-weight edges to offerFirst() and 1-weight edges to offerLast(). Kosaraju/Tarjan find Strongly Connected Components (SCC) in directed graphs, and Tarjan low-link arrays detect Bridges & Articulation Points in O(V + E).',
        },
      },
    ],
    revisionBullets: [
      'Always mark nodes visited upon BFS enqueue, and skip stale PriorityQueue entries (if d > dist[u]) in Dijkstra.',
      'Kahn’s Topological Sort detects directed cycles whenever processedNodes < V.',
      'Dijkstra requires non-negative edges; Bellman-Ford handles negative edges (and detects negative cycles on the V-th pass).',
      'Kruskal MST sorts edges + uses DSU; Prim MST grows from one node with a Min Heap.',
    ],
  },
];
