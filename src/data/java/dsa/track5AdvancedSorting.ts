import type { JavaDsaChapter } from '../../../types/javaDsa';

export const JAVA_DSA_TRACK5_CHAPTERS: JavaDsaChapter[] = [
  {
    id: 'dsa-ch18-trie',
    order: 18,
    track: 'advanced-sorting',
    title: 'Chapter 18: Trie',
    shortTitle: 'Trie (Prefix Tree)',
    estimatedMinutes: 20,
    overview:
      'Build character & bitwise Tries in O(L) time per operation for prefix search, prefix counting, safe recursive deletion, autocomplete, wildcard matching, and max XOR.',
    subtopics: [
      'TrieNode Structure (Array[26] vs HashMap)',
      'Insert, Search vs StartsWith & isEndOfWord Flag',
      'Safe Recursive Deletion & Prefix Counting',
      'Autocomplete, Wildcard Dictionary (.) & Binary/Bitwise Trie',
      'Trie vs HashSet vs BST',
    ],
    sections: [
      {
        id: 'trie-core-and-delete',
        title: '18.1 TrieNode Architecture, Insert, Search, Prefix Count & Deletion',
        summary: 'Search and insert depend ONLY on word length L (O(L)), independent of total dictionary size.',
        paragraphs: [
          'A Trie shares common character prefixes across paths from the root. The isEndOfWord boolean distinguishes complete words (e.g., "car") from prefixes of longer words ("care").',
          'Deleting a word must NEVER blindly cut nodes that still have other children or end markers; recursively prune nodes bottom-up only if !node.isEndOfWord && hasNoChildren(node).',
          'Storing prefixCount inside each TrieNode answers countWordsStartingWith(prefix) in O(L) time. Storing children in TrieNode[26] gives fast O(1) array indexing for lowercase letters, whereas HashMap<Character, TrieNode> supports arbitrary Unicode/punctuation with less wasted empty slots.',
        ],
        table: {
          caption: 'Trie vs HashSet vs Balanced BST',
          headers: ['Aspect', 'Trie', 'HashSet', 'Balanced BST (TreeSet)'],
          rows: [
            ['Exact Word Lookup', 'O(L)', 'O(L) avg hash', 'O(L log N)'],
            ['Prefix Search / Autocomplete', 'O(L) — native strength', 'Not supported natively', 'Possible via ceiling/range O(L log N)'],
            ['Sorted Traversal', 'O(T) lexicographical DFS', 'Unordered', 'O(N) Inorder'],
            ['Memory Footprint', 'Higher (node pointers per character)', 'Compact string objects', 'Moderate'],
          ],
        },
        codeSnippets: [
          {
            title: 'Complete Trie With Insert, Search, Prefix Count & Safe Delete',
            code: `public class Main {
    static class TrieNode {
        TrieNode[] children = new TrieNode[26];
        boolean isEndOfWord;
        int prefixCount;
    }

    static class Trie {
        TrieNode root = new TrieNode();

        void insert(String word) {
            TrieNode cur = root;
            for (char ch : word.toCharArray()) {
                int idx = ch - 'a';
                if (cur.children[idx] == null) cur.children[idx] = new TrieNode();
                cur = cur.children[idx];
                cur.prefixCount++;
            }
            cur.isEndOfWord = true;
        }

        boolean search(String word) {
            TrieNode node = walk(word);
            return node != null && node.isEndOfWord;
        }

        int countPrefix(String prefix) {
            TrieNode node = walk(prefix);
            return node == null ? 0 : node.prefixCount;
        }

        private TrieNode walk(String s) {
            TrieNode cur = root;
            for (char ch : s.toCharArray()) {
                int idx = ch - 'a';
                if (cur.children[idx] == null) return null;
                cur = cur.children[idx];
            }
            return cur;
        }

        void delete(String word) {
            if (search(word)) deleteHelper(root, word, 0);
        }

        private boolean deleteHelper(TrieNode node, String word, int depth) {
            if (depth == word.length()) {
                node.isEndOfWord = false;
                return isEmpty(node);
            }
            int idx = word.charAt(depth) - 'a';
            TrieNode child = node.children[idx];
            if (child == null) return false;
            child.prefixCount--;
            if (deleteHelper(child, word, depth + 1)) {
                node.children[idx] = null;
            }
            return node != root && !node.isEndOfWord && isEmpty(node);
        }

        private boolean isEmpty(TrieNode node) {
            for (TrieNode c : node.children) if (c != null) return false;
            return true;
        }
    }

    public static void main(String[] args) {
        Trie trie = new Trie();
        trie.insert("car");
        trie.insert("care");
        trie.insert("cat");
        System.out.println("Prefix 'ca': " + trie.countPrefix("ca"));
        System.out.println("Search 'car': " + trie.search("car"));
        trie.delete("car");
        System.out.println("After delete 'car': car=" + trie.search("car") + ", care=" + trie.search("care"));
    }
}`,
            expectedOutput: `Prefix 'ca': 3
Search 'car': true
After delete 'car': car=false, care=true`,
          },
        ],
        callout: {
          label: 'Wildcard Search & Bitwise Trie',
          text: "For '.' wildcards in Word Dictionary, branch across all non-null children when encountering '.'. For Maximum XOR of Two Numbers, insert 31 down to 0 bits into a 2-child Binary Trie and greedily pick the opposite bit (1 - bit) at each depth in O(32) = O(1) per number.",
        },
      },
    ],
    revisionBullets: [
      'Trie operations scale as O(L) where L is word length, independent of total stored words.',
      'isEndOfWord distinguishes full words from shared prefixes.',
      'Delete unmarks isEndOfWord and only nulls out child pointers if the node has no remaining children or word ends.',
      'Bitwise Tries store 32 bits (MSB to LSB) to maximize XOR greedily in O(32) per query.',
    ],
  },
  {
    id: 'dsa-ch19-dynamic-programming',
    order: 19,
    track: 'advanced-sorting',
    title: 'Chapter 19: Dynamic Programming',
    shortTitle: 'Dynamic Programming',
    estimatedMinutes: 35,
    overview:
      'Master DP State design, Memoization vs Tabulation vs Space Optimization, 1D/Grid DP, 0/1 & Unbounded Knapsack, Coin Change, LCS/LIS/Edit Distance, Partition/Interval, Bitmask TSP, Digit & Tree DP.',
    subtopics: [
      'Overlapping Subproblems + Optimal Substructure + State Design',
      'Memoization (Top-Down) vs Tabulation (Bottom-Up) vs O(1) Space Opt',
      '1D & Grid DP (Climbing Stairs, House Robber, Unique Paths, Min Path Sum)',
      '0/1 Knapsack, Subset Sum & Unbounded Knapsack (Coin Change Min & Ways)',
      'Sequence DP (LCS, LIS, Edit Distance, LPS) & Partition / MCM',
      'Stock State Machine, DAG DP, Bitmask TSP, Digit DP & Tree DP',
    ],
    sections: [
      {
        id: 'dp-foundations-and-1d',
        title: '19.1 DP Foundations: State, Transition, Memoization vs Tabulation',
        summary: 'Dynamic Programming caches answers to overlapping subproblems so each state is computed once.',
        paragraphs: [
          'Five Core Questions before coding DP: (1) What does dp[...] represent? (2) What dimensions identify a state uniquely? (3) What choices transition from smaller states? (4) What are the base cases? (5) What final state holds the answer?',
          'Memoization adds a cache to recursion (computes only reachable states); Tabulation fills an array iteratively in dependency order (no recursion stack risk and easy rolling-row/variable space optimization).',
        ],
        table: {
          caption: 'Core DP Pattern Classification & Complexity Map',
          headers: ['DP Pattern', 'Typical State Definition', 'Time / Space'],
          rows: [
            ['1D Linear / Decision (Fibonacci, House Robber)', 'dp[i] = best answer using prefix 0..i', 'O(n) / O(1) space-opt'],
            ['2D Grid DP (Unique Paths, Min Path Sum)', 'dp[r][c] = paths/min cost reaching (r, c)', 'O(R·C) / O(C)'],
            ['0/1 Knapsack / Subset Sum', 'dp[i][w] = best using items 0..i-1 within capacity w', 'O(n·W) / O(W)'],
            ['Unbounded Coin Change (Min Coins vs Ways)', 'Ways: outer coins, inner amount; Min: either order', 'O(n·amount) / O(amount)'],
            ['Sequence DP (LCS, Edit Distance, LPS)', 'dp[i][j] = answer for prefixes a[0..i-1], b[0..j-1]', 'O(nm) / O(min(n,m))'],
            ['LIS (Longest Increasing Subsequence)', 'dp[i] = LIS ending at index i', 'O(n²) DP (O(n log n) patience)'],
            ['Interval / Partition DP (MCM, Burst Balloons)', 'dp[i][j] = min cost on subarray [i..j] by length len', 'O(n³) / O(n²)'],
            ['Bitmask DP (TSP) / Tree DP', 'dp[mask][last] / dp[node][take/skip]', 'O(2^n · n²) / O(N)'],
          ],
        },
        callout: {
          label: 'Coin Change Loop-Order Trap (Combinations vs Permutations)',
          text: 'To count unordered COMBINATIONS (Coin Change 2: 1+2 equals 2+1), put coins in the OUTER loop and amount in the INNER loop. Putting amount outer counts ordered permutations!',
        },
      },
      {
        id: 'dp-classic-code',
        title: '19.2 Key DP Templates in Java (House Robber, Knapsack, Coin Change, LCS, Edit Distance)',
        summary: 'Practice the most-asked interview DP recurrences side by side.',
        paragraphs: [
          'Rolling 1D optimization turns 2D tables like 0/1 Knapsack from O(n·W) space into O(W) space by iterating capacity backward (w = cap down to wt[i]) so items are not reused in the same row—whereas Unbounded Knapsack iterates forward!',
        ],
        codeSnippets: [
          {
            title: 'House Robber, 0/1 Knapsack (1D Space-Opt), Coin Change & LCS / Edit Distance',
            code: `import java.util.Arrays;

public class Main {
    static int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int money : nums) {
            int cur = Math.max(prev1, prev2 + money);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    static int knapsack01(int[] wt, int[] val, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < wt.length; i++) {
            for (int w = cap; w >= wt[i]; w--) { // reverse prevents reusing item i!
                dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
            }
        }
        return dp[cap];
    }

    static int coinChangeMin(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int coin : coins) {
            for (int a = coin; a <= amount; a++) {
                dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    static int lcs(String a, String b) {
        int n = a.length(), m = b.length();
        int[][] dp = new int[n + 1][m + 1];
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= m; j++) {
                dp[i][j] = (a.charAt(i - 1) == b.charAt(j - 1))
                    ? 1 + dp[i - 1][j - 1]
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        return dp[n][m];
    }

    public static void main(String[] args) {
        System.out.println("House Robber: " + rob(new int[]{2, 7, 9, 3, 1}));
        System.out.println("0/1 Knapsack cap=5: " + knapsack01(new int[]{1, 2, 3}, new int[]{6, 10, 12}, 5));
        System.out.println("Min coins for 11: " + coinChangeMin(new int[]{1, 2, 5}, 11));
        System.out.println("LCS('abcde','ace'): " + lcs("abcde", "ace"));
    }
}`,
            expectedOutput: `House Robber: 12
0/1 Knapsack cap=5: 22
Min coins for 11: 3
LCS('abcde','ace'): 3`,
          },
        ],
      },
      {
        id: 'advanced-dp-notes',
        title: '19.3 Partition/MCM, Stock State Machine, Bitmask, Digit & Tree DP',
        summary: 'Specialized state designs handle intervals [i..j], subsets up to n<=20, digit bounds [L..R], and tree subtrees.',
        paragraphs: [
          'Interval / Partition DP (e.g., Matrix Chain Multiplication) iterates interval length len = 2..n so shorter sub-intervals dp[i][k] and dp[k+1][j] are solved before dp[i][j].',
          'Stock State Machine DP models holding vs not-holding shares (and cooldown / transaction count k) cleanly at each day i.',
          'Bitmask DP represents visited subsets up to n <= 20 using integer masks (Travelling Salesman dp[mask][last] in O(2^n · n²)). Digit DP solves range [L..R] via count(R) - count(L - 1) tracking (pos, state, tight, started). Tree DP combines child results in postorder DFS (plus Rerooting DP for all-roots answers in O(N)).',
        ],
      },
    ],
    revisionBullets: [
      'Always define the exact meaning of dp[state] BEFORE writing transitions.',
      '0/1 Knapsack space optimization iterates capacity backward; Unbounded Knapsack iterates forward.',
      'Coin Change Ways puts coins outer, amount inner; Interval DP fills by increasing segment length.',
      'Total DP Time ≈ Number of States × Transition Work per State.',
    ],
  },
  {
    id: 'dsa-ch20-greedy',
    order: 20,
    track: 'advanced-sorting',
    title: 'Chapter 20: Greedy Algorithms',
    shortTitle: 'Greedy',
    estimatedMinutes: 25,
    overview:
      'Make locally optimal, irreversible choices when Greedy Choice Property holds—mastering Activity Selection, Non-Overlapping Intervals, Job Sequencing, Meeting Rooms, Platforms, Jump Game I/II, Huffman Merge, Fractional Knapsack & Gas Station.',
    subtopics: [
      'Greedy Choice Property & Exchange Argument Intuition',
      'Interval Greedy (Sort by Earliest End vs Start Time)',
      'Scheduling & Resource Allocation (Job Sequencing, Meeting Rooms, Platforms)',
      'Jump Game I & II, Gas Station & Huffman / Min Merge Cost',
      'Fractional Knapsack vs 0/1 Knapsack (When Greedy Fails)',
    ],
    sections: [
      {
        id: 'greedy-vs-dp-and-intervals',
        title: '20.1 When Greedy Works & Interval Scheduling',
        summary: 'Sorting exposes greedy order; sorting by EARLIEST END time maximizes remaining room for later intervals.',
        paragraphs: [
          'Greedy works when a problem exhibits both Optimal Substructure and the Greedy Choice Property (proved via Exchange Argument or Staying Ahead: picking the locally best candidate never blocks an optimal global solution).',
          'Classic trap: 0/1 Knapsack FAILS under greedy value/weight ratio because items cannot be split (use DP!). Fractional Knapsack SUCCEEDS with value/weight ratio because remaining capacity can take a fraction.',
        ],
        table: {
          caption: 'Greedy Pattern & Sorting Key Selection Guide',
          headers: ['Problem', 'Sort Key / Data Structure', 'Time Complexity'],
          rows: [
            ['Activity Selection / Max Non-Overlapping / Erase Overlaps', 'Sort by ending time ascending (Integer.compare!)', 'O(n log n)'],
            ['Job Sequencing With Deadlines', 'Sort by profit descending + assign latest free slot', 'O(n log n + n·D)'],
            ['Meeting Rooms II (Min Rooms)', 'Sort by start time + Min Heap of end times', 'O(n log n)'],
            ['Minimum Train Platforms', 'Sort arrival[] & departure[] independently + Two Pointers', 'O(n log n)'],
            ['Huffman Encoding / Minimum Merge Cost', 'Min Heap combining two smallest frequencies', 'O(n log n)'],
            ['Jump Game I & II / Gas Station', 'Single linear greedy scan (farthest / fuel reset)', 'O(n) / O(1) space'],
          ],
        },
      },
      {
        id: 'greedy-implementations',
        title: '20.2 Classic Greedy Algorithms in Java',
        summary: 'Remember Integer.compare(a[1], b[1]) instead of a[1] - b[1] to avoid overflow on extreme values.',
        paragraphs: [
          'In Gas Station (canCompleteCircuit), if totalGas >= totalCost a unique valid start is guaranteed; whenever running currentFuel drops below 0 between start and i, no station in [start..i] can start, so jump start = i + 1 and reset currentFuel = 0.',
          'In Jump Game II, treat [0..currentEnd] like a BFS level: expand farthest continuously, and only increment jumps++ when i reaches currentEnd.',
        ],
        codeSnippets: [
          {
            title: 'Erase Overlapping Intervals, Jump Game II, Min Merge Cost & Gas Station',
            code: `import java.util.*;

public class Main {
    static int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, Comparator.comparingInt(a -> a[1])); // sort by earliest end!
        int kept = 1, lastEnd = intervals[0][1];
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] >= lastEnd) {
                kept++;
                lastEnd = intervals[i][1];
            }
        }
        return intervals.length - kept;
    }

    static int minJumps(int[] nums) {
        int jumps = 0, currentEnd = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == currentEnd) {
                jumps++;
                currentEnd = farthest;
            }
        }
        return jumps;
    }

    static int minMergeCost(int[] ropes) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : ropes) pq.offer(x);
        int totalCost = 0;
        while (pq.size() > 1) {
            int merged = pq.poll() + pq.poll();
            totalCost += merged;
            pq.offer(merged);
        }
        return totalCost;
    }

    static int canCompleteCircuit(int[] gas, int[] cost) {
        int totalGas = 0, totalCost = 0, fuel = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            totalGas += gas[i]; totalCost += cost[i];
            fuel += gas[i] - cost[i];
            if (fuel < 0) { start = i + 1; fuel = 0; }
        }
        return totalGas >= totalCost ? start : -1;
    }

    public static void main(String[] args) {
        System.out.println("Erase overlaps: " + eraseOverlapIntervals(new int[][]{{1,2},{2,3},{3,4},{1,3}}));
        System.out.println("Min jumps: " + minJumps(new int[]{2, 3, 1, 1, 4}));
        System.out.println("Min merge cost: " + minMergeCost(new int[]{4, 3, 2, 6}));
        System.out.println("Gas start: " + canCompleteCircuit(new int[]{1,2,3,4,5}, new int[]{3,4,5,1,2}));
    }
}`,
            expectedOutput: `Erase overlaps: 1
Min jumps: 2
Min merge cost: 29
Gas start: 3`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Interval maximization sorts by END time (earliest finish), whereas Meeting Rooms II sorts by START time + Min Heap.',
      'Greedy works on Fractional Knapsack (value/weight) but FAILS on 0/1 Knapsack or arbitrary Coin Change.',
      'Use Integer.compare(a, b) in custom sorting lambdas to prevent integer subtraction overflow.',
    ],
  },
  {
    id: 'dsa-ch21-bit-manipulation',
    order: 21,
    track: 'advanced-sorting',
    title: 'Chapter 21: Bit Manipulations',
    shortTitle: 'Bit Manipulation',
    estimatedMinutes: 24,
    overview:
      'Manipulate 32-bit ints & bitmasks directly with Java bitwise operators (&, |, ^, ~, <<, >>, >>>), Brian Kernighan, XOR uniqueness puzzles, submask enumeration, and Range AND.',
    subtopics: [
      'Bitwise Operators & Java Shift Modulo-32 Behavior',
      'Bit Masks: Check, Set, Clear, Toggle & Update Bit',
      'Brian Kernighan O(k) Set Bits, Power of Two & n & -n',
      'XOR Patterns: Single Number, Missing Number, Two Unique Numbers & 3x Single',
      'Set Operations, Submask Enumeration (O(3^n)), Count Bits 0..n & Range AND',
    ],
    sections: [
      {
        id: 'bit-operators-and-masks',
        title: '21.1 Bitwise Operators, Masks & Core Formulas',
        summary: 'Parenthesize bit expressions carefully—in Java, == binds tighter than &, |, and ^!',
        paragraphs: [
          'Always wrap bitwise checks in parentheses: (n & 1) == 0, NOT n & 1 == 0 (which fails to compile in Java!). In Java, int shifts wrap shift count modulo 32 (so 1 << 32 == 1), whereas 1L << i uses 64-bit long masks safely.',
          'n & (n - 1) strips the rightmost set bit (used both to test positive powers of 2 via n > 0 && (n & (n - 1)) == 0 and in Brian Kernighan’s O(setBits) counter). n & -n isolates the rightmost set bit.',
          'Use >>> (unsigned zero-fill right shift) when shifting bit patterns right on negative 32-bit numbers; >> is arithmetic signed shift preserving the sign bit.',
        ],
        table: {
          caption: 'Core Bit Manipulation Formulas',
          headers: ['Goal', 'Exact Formula'],
          rows: [
            ['Check / Set / Clear / Toggle ith bit', '(n & (1 << i)) != 0 / n | (1 << i) / n & ~(1 << i) / n ^ (1 << i)'],
            ['Odd check / Power of 2', '(n & 1) != 0 / n > 0 && (n & (n - 1)) == 0'],
            ['Clear rightmost set bit / Isolate rightmost set bit', 'n & (n - 1) / n & -n'],
            ['Set Union / Intersection / Difference / Symmetric Diff', 'A | B  /  A & B  /  A & ~B  /  A ^ B'],
            ['Check if sub is subset of mask / Enumerate submasks', '(sub & mask) == sub  /  for(int s=mask; s>0; s=(s-1)&mask)'],
            ['Built-in Java helpers', 'Integer.bitCount(x), highestOneBit(x), lowestOneBit(x), numberOfTrailingZeros(x)'],
          ],
        },
      },
      {
        id: 'xor-and-subset-tricks',
        title: '21.2 XOR Uniqueness Puzzles, Subsets & Range Bitwise AND',
        summary: 'x ^ x = 0 and x ^ 0 = x cancel paired elements in O(n) time and O(1) space.',
        paragraphs: [
          'Two Unique Numbers: XOR all elements to obtain xor = a ^ b. Pick any differing bit using diffBit = xor & -xor, then partition all elements into two XOR buckets based on (num & diffBit) == 0 vs != 0 to recover a and b cleanly.',
          'XOR 1..n repeats cleanly modulo 4: (n%4==0 -> n, 1 -> 1, 2 -> n+1, 3 -> 0). Range Bitwise AND [left..right] shifts both right until left == right (finding their common binary prefix), then shifts left back.',
        ],
        codeSnippets: [
          {
            title: 'Brian Kernighan, Two Unique Numbers, Count Bits 0..n & Range AND',
            code: `import java.util.Arrays;

public class Main {
    static int countSetBits(int n) {
        int count = 0;
        while (n != 0) { n &= (n - 1); count++; }
        return count;
    }

    static int[] twoSingleNumbers(int[] nums) {
        int xor = 0;
        for (int x : nums) xor ^= x;
        int diffBit = xor & -xor; // rightmost differing bit
        int a = 0, b = 0;
        for (int x : nums) {
            if ((x & diffBit) != 0) a ^= x;
            else b ^= x;
        }
        return new int[]{a, b};
    }

    static int[] countBitsUpTo(int n) {
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++) dp[i] = dp[i >> 1] + (i & 1);
        return dp;
    }

    static int rangeBitwiseAnd(int left, int right) {
        int shifts = 0;
        while (left < right) {
            left >>= 1; right >>= 1; shifts++;
        }
        return left << shifts;
    }

    public static void main(String[] args) {
        System.out.println("Set bits of 29: " + countSetBits(29));
        System.out.println("Two uniques: " + Arrays.toString(twoSingleNumbers(new int[]{1, 2, 1, 3, 2, 5})));
        System.out.println("Bits 0..5: " + Arrays.toString(countBitsUpTo(5)));
        System.out.println("Range AND [5..7]: " + rangeBitwiseAnd(5, 7));
    }
}`,
            expectedOutput: `Set bits of 29: 4
Two uniques: [3, 5]
Bits 0..5: [0, 1, 1, 2, 1, 2]
Range AND [5..7]: 4`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Always parenthesize bitwise operations: (n & 1) == 0 (never n & 1 == 0).',
      'n & (n - 1) removes the rightmost set bit; n & -n isolates it.',
      'Enumerating all submasks across all masks 0..2^n-1 visits 3^n total states, not 4^n.',
      'Java shift amounts wrap mod 32 for int (mod 64 for long); use 1L << i when bit i >= 31.',
    ],
  },
  {
    id: 'dsa-ch22-range-structures',
    order: 22,
    track: 'advanced-sorting',
    title: 'Chapter 22: Range Structures',
    shortTitle: 'Segment & Fenwick',
    estimatedMinutes: 28,
    overview:
      'Support dynamic point/range updates AND range queries in O(log n) using Segment Trees (4n heap array, Lazy Propagation) and Fenwick Trees (Binary Indexed Tree via lowbit i & -i).',
    subtopics: [
      'Why Prefix Sum Fails on Dynamic Updates',
      'Segment Tree (4n Array, Build, Query 3 Overlap Cases, Point Update)',
      'Lazy Propagation (push, Range Add & Range Sum)',
      'Fenwick Tree / BIT (1-Based Indexing & i & -i Lowbit)',
      'Segment Tree vs Fenwick Tree Comparison',
    ],
    sections: [
      {
        id: 'segment-tree-and-lazy',
        title: '22.1 Segment Tree & Lazy Propagation (O(log n) Range Updates)',
        summary: 'Allocate tree = new int[4 * n] for safe binary tree indexing; Lazy Propagation defers subtree updates until needed.',
        paragraphs: [
          'Prefix sums answer range queries in O(1) ONLY on static arrays; a single update forces O(n) rebuild. Segment Trees and Fenwick Trees perform BOTH updates and queries in O(log n).',
          'In Segment Tree range queries [qL..qR] at node representing [start..end]: (1) No Overlap -> return identity (0 for sum, +INF for min), (2) Complete Overlap -> return tree[node] immediately, (3) Partial Overlap -> query left + right halves.',
          'When performing range updates (e.g., add +val to all elements in [qL..qR]), mark node.lazy[node] and postpone updating children until push() propagates lazy down before descending.',
        ],
        table: {
          caption: 'Prefix Sum vs Fenwick Tree vs Segment Tree',
          headers: ['Structure', 'Build', 'Query [L..R]', 'Point Update', 'Range Update', 'Best Use Case'],
          rows: [
            ['Prefix Sum', 'O(n)', 'O(1)', 'O(n)', 'O(n) / diff array', 'Static arrays (no mixed updates)'],
            ['Fenwick Tree (BIT)', 'O(n)', 'O(log n)', 'O(log n)', 'Advanced (2 BITs)', 'Fastest, smallest memory for Prefix/Range Sum'],
            ['Segment Tree', 'O(n)', 'O(log n)', 'O(log n)', 'O(log n) w/ Lazy', 'General associative ops (Min/Max/GCD/Sum + Lazy)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Lazy Segment Tree (Range Add + Range Sum) & Fenwick Tree (BIT)',
            code: `public class Main {
    static class LazySegmentTree {
        int n;
        int[] tree, lazy;

        LazySegmentTree(int[] arr) {
            n = arr.length;
            tree = new int[4 * n];
            lazy = new int[4 * n];
            build(arr, 0, 0, n - 1);
        }

        void build(int[] arr, int node, int l, int r) {
            if (l == r) { tree[node] = arr[l]; return; }
            int mid = l + (r - l) / 2;
            build(arr, 2 * node + 1, l, mid);
            build(arr, 2 * node + 2, mid + 1, r);
            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];
        }

        void push(int node, int l, int r) {
            if (lazy[node] != 0) {
                tree[node] += (r - l + 1) * lazy[node];
                if (l != r) {
                    lazy[2 * node + 1] += lazy[node];
                    lazy[2 * node + 2] += lazy[node];
                }
                lazy[node] = 0;
            }
        }

        void rangeAdd(int node, int l, int r, int ql, int qr, int val) {
            push(node, l, r);
            if (r < ql || l > qr) return;
            if (ql <= l && r <= qr) {
                lazy[node] += val;
                push(node, l, r);
                return;
            }
            int mid = l + (r - l) / 2;
            rangeAdd(2 * node + 1, l, mid, ql, qr, val);
            rangeAdd(2 * node + 2, mid + 1, r, ql, qr, val);
            tree[node] = tree[2 * node + 1] + tree[2 * node + 2];
        }

        int query(int node, int l, int r, int ql, int qr) {
            push(node, l, r);
            if (r < ql || l > qr) return 0;
            if (ql <= l && r <= qr) return tree[node];
            int mid = l + (r - l) / 2;
            return query(2 * node + 1, l, mid, ql, qr) + query(2 * node + 2, mid + 1, r, ql, qr);
        }
    }

    static class FenwickTree {
        int[] bit;
        FenwickTree(int[] arr) {
            bit = new int[arr.length + 1]; // 1-based!
            for (int i = 0; i < arr.length; i++) add(i, arr[i]);
        }
        void add(int idx0, int delta) {
            for (int i = idx0 + 1; i < bit.length; i += i & -i) bit[i] += delta;
        }
        int prefixSum(int idx0) {
            int sum = 0;
            for (int i = idx0 + 1; i > 0; i -= i & -i) sum += bit[i];
            return sum;
        }
        int rangeSum(int l, int r) { return prefixSum(r) - (l == 0 ? 0 : prefixSum(l - 1)); }
    }

    public static void main(String[] args) {
        int[] arr = {1, 3, 5, 7, 9, 11};
        LazySegmentTree st = new LazySegmentTree(arr);
        st.rangeAdd(0, 0, arr.length - 1, 1, 3, 10); // add +10 to [1..3]
        System.out.println("LazySeg sum [1..3]: " + st.query(0, 0, arr.length - 1, 1, 3));

        FenwickTree ft = new FenwickTree(arr);
        ft.add(2, 5); // arr[2] += 5
        System.out.println("Fenwick sum [1..3]: " + ft.rangeSum(1, 3));
    }
}`,
            expectedOutput: `LazySeg sum [1..3]: 45
Fenwick sum [1..3]: 20`,
          },
        ],
      },
      {
        id: 'fenwick-insights',
        title: '22.2 Why Fenwick Uses 1-Based Indexing & Lowbit (i & -i)',
        summary: 'Zero has lowbit 0 (infinite loop!), so Fenwick Tree always maps 0-based index idx to 1-based i = idx + 1.',
        paragraphs: [
          'Index i in a Fenwick Tree stores the sum of a block of length lowbit(i) = i & -i ending at i. Queries climb DOWN toward 0 by subtracting i -= i & -i; point updates climb UP toward n by adding i += i & -i.',
          'To perform a point assignment arr[idx] = newVal in Fenwick Tree, compute delta = newVal - oldVal and call add(idx, delta), since Fenwick updates add deltas.',
        ],
      },
    ],
    revisionBullets: [
      'Allocate 4 * n space for Segment Trees to safely accommodate non-power-of-two array sizes.',
      'Always call push(node, l, r) before inspecting or splitting a Lazy Segment Tree node.',
      'Fenwick Tree requires 1-based internal indexing so lowbit(i) = i & -i never loops infinitely at 0.',
      'Prefer Fenwick for lightweight sum/XOR point updates; prefer Segment Tree for Min/Max/GCD or Lazy ranges.',
    ],
  },
  {
    id: 'dsa-ch23-sorting',
    order: 23,
    track: 'advanced-sorting',
    title: 'Chapter 23: Sorting Algorithms',
    shortTitle: 'Sorting Algorithms',
    estimatedMinutes: 30,
    overview:
      'Master all 9 essential sorting algorithms—Bubble, Selection, Insertion, Merge, Quick, Heap, Counting (including negative & stable versions), Radix, and Bucket Sort—plus stability, adaptivity, and complexity matrices.',
    subtopics: [
      'Comparison Lower Bound (Ω(n log n)) vs Non-Comparison O(n)',
      'Stability, In-Place & Adaptive Properties',
      'Bubble (Optimized), Selection & Insertion Sort',
      'Merge Sort, Quick Sort (Lomuto) & Heap Sort',
      'Counting Sort (Negative Shift + Stable Prefix Sum), Radix & Bucket Sort',
    ],
    sections: [
      {
        id: 'sorting-overview-matrix',
        title: '23.1 Complete Comparison of All 9 Sorting Algorithms',
        summary: 'Comparison sorts cannot beat Ω(n log n) worst-case; Counting/Radix/Bucket achieve linear time using key structure.',
        paragraphs: [
          'Three key sorting properties: (1) Stable—equal keys preserve their original relative order (crucial when multi-key sorting, e.g., Radix Sort’s inner digit pass MUST be stable); (2) In-Place—uses O(1) or O(log n) auxiliary memory; (3) Adaptive—runs faster (O(n)) when input is already nearly sorted (Optimized Bubble Sort, Insertion Sort).',
        ],
        table: {
          caption: 'All 9 Sorting Algorithms Complexity & Properties Summary',
          headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Space', 'Stable / In-Place'],
          rows: [
            ['Bubble Sort (optimized)', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Stable · In-Place · Adaptive'],
            ['Selection Sort', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'Unstable · In-Place · Not Adaptive'],
            ['Insertion Sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Stable · In-Place · Adaptive'],
            ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Stable · Not In-Place'],
            ['Quick Sort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'Unstable · In-Place (avg stack)'],
            ['Heap Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'Unstable · In-Place'],
            ['Counting Sort', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'Stable (w/ prefix sum & right-to-left)'],
            ['Radix Sort (LSD)', 'O(d(n + b))', 'O(d(n + b))', 'O(d(n + b))', 'O(n + b)', 'Stable · Non-Comparison'],
            ['Bucket Sort', 'O(n + k)', 'O(n + k)', 'O(n²)', 'O(n + k)', 'Stable (if bucket sort is stable)'],
          ],
        },
      },
      {
        id: 'comparison-and-linear-sorts',
        title: '23.2 Implementations: Insertion, Heap, Stable Counting, Radix & Bucket Sort',
        summary: 'Insertion Sort shines on tiny or nearly sorted arrays; Radix Sort relies on Stable Counting Sort right-to-left.',
        paragraphs: [
          'Insertion Sort shifts larger sorted elements right (instead of repeated 3-step swaps), reaching O(n) on nearly sorted inputs—which is why Java’s Arrays.sort() / TimSort delegates small subarrays to Insertion Sort.',
          'Stable Counting Sort supports negative offsets via value - min, computes prefix sums over counts, and walks the original array RIGHT-TO-LEFT placing each element at --count[idx] so equal keys preserve relative order for Radix Sort.',
        ],
        codeSnippets: [
          {
            title: 'Insertion Sort, Heap Sort, Stable Counting Sort, Radix & Bucket Sort',
            code: `import java.util.*;

public class Main {
    static void insertionSort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int key = arr[i], j = i - 1;
            while (j >= 0 && arr[j] > key) { arr[j + 1] = arr[j]; j--; }
            arr[j + 1] = key;
        }
    }

    static void heapSort(int[] arr) {
        int n = arr.length;
        for (int i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i);
        for (int end = n - 1; end > 0; end--) {
            int t = arr[0]; arr[0] = arr[end]; arr[end] = t;
            heapify(arr, end, 0);
        }
    }

    static void heapify(int[] arr, int size, int i) {
        int largest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < size && arr[l] > arr[largest]) largest = l;
        if (r < size && arr[r] > arr[largest]) largest = r;
        if (largest != i) {
            int t = arr[i]; arr[i] = arr[largest]; arr[largest] = t;
            heapify(arr, size, largest);
        }
    }

    static void radixSort(int[] arr) {
        if (arr.length == 0) return;
        int max = arr[0];
        for (int x : arr) max = Math.max(max, x);
        for (int exp = 1; max / exp > 0; exp *= 10) countingByDigit(arr, exp);
    }

    static void countingByDigit(int[] arr, int exp) {
        int n = arr.length;
        int[] out = new int[n], count = new int[10];
        for (int x : arr) count[(x / exp) % 10]++;
        for (int i = 1; i < 10; i++) count[i] += count[i - 1];
        for (int i = n - 1; i >= 0; i--) { // right-to-left keeps digit sort STABLE!
            int d = (arr[i] / exp) % 10;
            out[--count[d]] = arr[i];
        }
        System.arraycopy(out, 0, arr, 0, n);
    }

    static void bucketSort(double[] arr) {
        int n = arr.length;
        List<List<Double>> buckets = new ArrayList<>();
        for (int i = 0; i < n; i++) buckets.add(new ArrayList<>());
        for (double v : arr) buckets.get(Math.min(n - 1, (int) (v * n))).add(v);
        int idx = 0;
        for (List<Double> b : buckets) {
            Collections.sort(b);
            for (double v : b) arr[idx++] = v;
        }
    }

    public static void main(String[] args) {
        int[] a = {12, 11, 13, 5, 6};
        insertionSort(a);
        System.out.println("Insertion: " + Arrays.toString(a));

        int[] b = {4, 10, 3, 5, 1};
        heapSort(b);
        System.out.println("HeapSort:  " + Arrays.toString(b));

        int[] c = {170, 45, 75, 90, 802, 24, 2, 66};
        radixSort(c);
        System.out.println("RadixSort: " + Arrays.toString(c));

        double[] d = {0.78, 0.17, 0.39, 0.26, 0.72, 0.94};
        bucketSort(d);
        System.out.println("BucketSort:" + Arrays.toString(d));
    }
}`,
            expectedOutput: `Insertion: [5, 6, 11, 12, 13]
HeapSort:  [1, 3, 4, 5, 10]
RadixSort: [2, 24, 45, 66, 75, 90, 170, 802]
BucketSort:[0.17, 0.26, 0.39, 0.72, 0.78, 0.94]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Insertion Sort & Optimized Bubble Sort run in O(n) on already-sorted arrays; Selection Sort always runs in O(n²).',
      'Merge Sort guarantees O(n log n) & stability (O(n) space); Heap Sort guarantees O(n log n) & O(1) space (unstable).',
      'Stable Counting Sort offsets negatives with (val - min) and scans right-to-left using prefix sums.',
      'Radix Sort runs LSD passes using a stable digit sort in O(d(n + b)).',
    ],
  },
];
