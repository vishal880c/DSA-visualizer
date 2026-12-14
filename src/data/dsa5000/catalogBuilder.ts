import type { Dsa5000Detail, Dsa5000Summary, Dsa5000Tier } from '../../types/dsa5000';
import { DSA_ARCHETYPES } from './archetypes';
import { SIGNATURE_MAP, signatureToSummary } from './signatureProblems';

export const DSA5000_COMPANIES = [
  'Accenture',
  'Adobe',
  'Airbnb',
  'Amazon',
  'Apple',
  'AtCoder',
  'Baidu',
  'Bloomberg',
  'ByteDance',
  'Capgemini',
  'Cisco',
  'Citadel',
  'Cognizant',
  'Flipkart',
  'Goldman Sachs',
  'Google',
  'Infosys',
  'Meta',
  'Microsoft',
  'Morgan Stanley',
  'Netflix',
  'Oracle',
  'TCS',
  'Uber',
  'Wipro',
] as const;

interface TrackBlueprint {
  category: string;
  archetypeId: string;
  pattern: string;
  timeComplexity: string;
  spaceComplexity: string;
  verbs: string[];
  nouns: string[];
  qualifiers: string[];
  variantNotes: string[];
}

const EASY_TRACKS: TrackBlueprint[] = [
  {
    category: 'Arrays',
    archetypeId: 'array-linear',
    pattern: 'Linear Scan / Traversal',
    timeComplexity: 'O(N) — Single pass through N elements',
    spaceComplexity: 'O(1) — Constant auxiliary memory',
    verbs: ['Find', 'Count', 'Locate', 'Verify', 'Compute', 'Compute Prefix', 'Detect', 'Identify'],
    nouns: ['Peak Element', 'Majority Candidate', 'Missing Integer', 'Duplicate Entry', 'Pivot Index', 'Equilibrium Point', 'Odd Occurrence', 'Even Subarray Count', 'Leader Elements', 'Adjacent Inversion', 'Running Average', 'Frequency Balance'],
    qualifiers: ['in Array', 'in Unsorted List', 'Without Extra Space', 'in Single Pass', 'With Boundary Check', 'in Cyclic Sequence', 'Over Fixed Stride', 'With Modulo Guard'],
    variantNotes: ['Use O(1) running trackers instead of extra helper arrays.', 'Watch negative inputs and single-element boundary cases.'],
  },
  {
    category: 'Strings',
    archetypeId: 'two-pointers',
    pattern: 'Character Frequency & Two Pointers',
    timeComplexity: 'O(N) — Linear character traversal',
    spaceComplexity: 'O(1) — Fixed 26/128 frequency bucket',
    verbs: ['Check', 'Reverse', 'Normalize', 'Compress', 'Count', 'Extract', 'Remove', 'Validate'],
    nouns: ['Palindrome String', 'Anagram Pair', 'First Unique Character', 'Vowel Substring', 'Run-Length Tokens', 'Word Order', 'Isomorphic Mapping', 'Prefix Match', 'Bracket Balance', 'Subsequence Match'],
    qualifiers: ['Ignoring Punctuation', 'Using Fixed Charset', 'in O(1) Extra Space', 'Case Insensitively', 'Across Word Boundaries', 'With Alphanumeric Filter', 'in Linear Time'],
    variantNotes: ['Fixed 26-slot frequency arrays keep auxiliary space O(1).', 'Normalize case cleanly before pointer comparison.'],
  },
  {
    category: 'Two Pointers',
    archetypeId: 'two-pointers',
    pattern: 'Converging / Partition Two Pointers',
    timeComplexity: 'O(N) — Monotonic left/right scan',
    spaceComplexity: 'O(1) — In-place swaps',
    verbs: ['Partition', 'Merge', 'Deduplicate', 'Pair', 'Rotate', 'Filter', 'Segregate', 'Align'],
    nouns: ['Sorted Array', 'Parity Elements', 'Negative Numbers', 'Squares of Sorted List', 'Target Sum Pair', 'Zero Entries', 'Duplicate Keys', 'Three-Way Flags'],
    qualifiers: ['In-Place', 'Preserving Relative Order', 'in Two Passes Max', 'With Constant Memory', 'From Both Ends', 'Using Write Cursor', 'With Early Exit'],
    variantNotes: ['Slow write cursor maintains relative ordering without extra allocation.', 'Guarantee loop termination on equal elements.'],
  },
  {
    category: 'Hashing & Prefix Sums',
    archetypeId: 'prefix-hashing',
    pattern: 'Prefix Sum + Hash Lookup',
    timeComplexity: 'O(N) — O(1) amortized dictionary probes',
    spaceComplexity: 'O(N) — Hash table state',
    verbs: ['Check', 'Count', 'Find', 'Compute', 'Group', 'Detect', 'Track', 'Resolve'],
    nouns: ['Zero-Sum Subarray', 'Distinct Values', 'Target Complement', 'Intersection Set', 'Cumulative Total', 'Happy Number Cycle', 'Word Pattern Bijection', 'Frequency Histogram'],
    qualifiers: ['Using Prefix Map', 'in Single Sweep', 'With O(1) Query', 'Across Two Arrays', 'Handling Negative Sums', 'Modulo M', 'With Collision Safety'],
    variantNotes: ['Seed prefix map with {0: -1} or {0: 1} before index 0.', 'Pre-allocate expected capacity when input N is known.'],
  },
  {
    category: 'Binary Search',
    archetypeId: 'binary-search',
    pattern: 'Classic Closed-Interval Binary Search',
    timeComplexity: 'O(log N) — Halving interval per probe',
    spaceComplexity: 'O(1) — Iterative bounds',
    verbs: ['Search', 'Locate', 'Compute', 'Find', 'Estimate', 'Identify', 'Verify', 'Bound'],
    nouns: ['Lower Bound', 'Upper Bound', 'Insertion Position', 'Integer Square Root', 'First Bad Version', 'Floor Value', 'Ceiling Element', 'Smallest Missing Letter'],
    qualifiers: ['in Sorted Array', 'With Overflow-Safe Mid', 'Handling Duplicates', 'in Logarithmic Time', 'Across Monotonic Range', 'Iterative Only'],
    variantNotes: ['Use lo + ((hi - lo) >> 1) to avoid signed 32-bit overflow.', 'Separate left-bias vs right-bias tie breaking carefully.'],
  },
  {
    category: 'Stacks & Monotonic Stack',
    archetypeId: 'monotonic-stack',
    pattern: 'LIFO Stack Simulation',
    timeComplexity: 'O(N) — Single stack pass',
    spaceComplexity: 'O(N) — Auxiliary stack depth',
    verbs: ['Evaluate', 'Validate', 'Simulate', 'Simplify', 'Clear', 'Decode', 'Track', 'Reduce'],
    nouns: ['Postfix Expression', 'Adjacent Duplicates', 'Min Stack Query', 'Backspace Strings', 'Canonical Path', 'Nesting Depth', 'Browser History', 'Undo Buffer'],
    qualifiers: ['Using Single Stack', 'in Linear Pass', 'With O(1) Min Read', 'Handling Empty Stack', 'Over Token Stream', 'Iteratively'],
    variantNotes: ['Store running pair or min-delta stack to guarantee O(1) getMin().', 'Always verify non-empty stack prior to pop/peek.'],
  },
  {
    category: 'Linked Lists',
    archetypeId: 'linked-list',
    pattern: 'Dummy Head & Fast-Slow Pointers',
    timeComplexity: 'O(N) — Sequential pointer traversal',
    spaceComplexity: 'O(1) — Pointer relinking',
    verbs: ['Reverse', 'Detect', 'Find', 'Remove', 'Merge', 'Split', 'Verify', 'Delete'],
    nouns: ['Middle Node', 'Cycle Presence', 'Sorted Lists', 'Duplicate Nodes', 'K-th Node from Tail', 'Palindrome List', 'Intersection Node', 'Target Key Nodes'],
    qualifiers: ['in O(1) Extra Space', 'Using Dummy Sentinel', 'Iteratively', 'With Fast/Slow Cursors', 'Single Pass Only', 'Preserving Node Links'],
    variantNotes: ['Dummy sentinel eliminates special cases when head changes.', 'Advance fast pointer safely checking fast && fast.next.'],
  },
  {
    category: 'Bit Manipulation',
    archetypeId: 'bit-math',
    pattern: 'XOR Cancellation & Bitmasks',
    timeComplexity: 'O(N) or O(log V) — Constant bit ops',
    spaceComplexity: 'O(1) — Register arithmetic',
    verbs: ['Count', 'Toggle', 'Detect', 'Compute', 'Extract', 'Check', 'Flip', 'Find'],
    nouns: ['Set Bits', 'Single Non-Duplicate', 'Power of Two', 'Hamming Distance', 'Lowest Set Bit', 'Missing Number', 'Binary Parity', 'Bitwise Complement'],
    qualifiers: ['Using Brian Kernighan Trick', 'Without Loops on 32-bit', 'Via XOR Identity', 'in Constant Space', 'Using Bit Shifts Only'],
    variantNotes: ['x & (x - 1) clears lowest set bit in O(popcount) steps.', 'XOR is commutative and associative: x ^ x == 0.'],
  },
  {
    category: 'Recursion & Math',
    archetypeId: 'bit-math',
    pattern: 'Euclidean GCD & Fast Exponentiation',
    timeComplexity: 'O(log N) — Logarithmic numeric reduction',
    spaceComplexity: 'O(1) — Iterative math reduction',
    verbs: ['Compute', 'Find', 'Calculate', 'Count', 'Reduce', 'Generate', 'Determine', 'Evaluate'],
    nouns: ['Greatest Common Divisor', 'Modular Power', 'Trailing Factorial Zeros', 'Prime Sieve Count', 'Digit Root Sum', 'Armstrong Predicate', 'Fibonacci Term', 'Perfect Square Check'],
    qualifiers: ['With 64-bit Arithmetic', 'Modulo 10^9 + 7', 'Using Binary Splitting', 'Without Floating Point', 'Iteratively'],
    variantNotes: ['Use 64-bit intermediate products prior to taking modulo.', 'Avoid floating-point sqrt inaccuracies on 10^12 inputs.'],
  },
];

const MEDIUM_TRACKS: TrackBlueprint[] = [
  {
    category: 'Sliding Window',
    archetypeId: 'sliding-window',
    pattern: 'Variable Sliding Window + Frequency Counter',
    timeComplexity: 'O(N) — Amortized 2N pointer steps',
    spaceComplexity: 'O(K) — Distinct elements in window',
    verbs: ['Find Longest', 'Count', 'Minimize', 'Maximize', 'Compute', 'Track', 'Verify'],
    nouns: ['Subarray With At Most K Distinct', 'Substring Without Repeats', 'Window After K Flips', 'Contiguous Target Sum Segment', 'Permutation Inclusion Window', 'Character Replacement Span', 'Balanced Frequency Window', 'Fruit Basket Segment', 'Bounded Sum Range'],
    qualifiers: ['in Single Sweep', 'With Shrinking Left Pointer', 'Over Streaming Tokens', 'Handling Negatives via Deque', 'With Distinct Counter', 'Modulo K'],
    variantNotes: ['Shrink left only until invariant recovers; avoid resetting right.', 'Convert "exactly K" queries into atMost(K) - atMost(K - 1).'],
  },
  {
    category: 'Hashing & Prefix Sums',
    archetypeId: 'prefix-hashing',
    pattern: 'Prefix Sum + Remainder / Difference Hash',
    timeComplexity: 'O(N) — Single linear pass',
    spaceComplexity: 'O(N) — Prefix occurrence index',
    verbs: ['Count', 'Find Longest', 'Check', 'Detect', 'Group', 'Maximize', 'Minimize'],
    nouns: ['Subarrays Divisible by K', 'Equal Zeros and Ones Span', 'Consecutive Integer Sequence', 'Anagrams Grouping', 'Subarray Sum Equals K', 'Continuous Range Multiple', 'Symmetric Pair Matches', 'Top K Frequent Elements'],
    qualifiers: ['Handling Negative Remainders', 'Using Bucket Sort', 'With O(1) Lookup', 'Across 2D Grid Rows', 'With Longest Index Seed'],
    variantNotes: ['Normalize negative modulo via ((rem % k) + k) % k.', 'Store earliest seen prefix index when maximizing subarray length.'],
  },
  {
    category: 'Binary Search',
    archetypeId: 'binary-search',
    pattern: 'Binary Search on Answer / Rotated Pivot',
    timeComplexity: 'O(N log V) — Monotonic feasibility check',
    spaceComplexity: 'O(1) — Constant search state',
    verbs: ['Minimize', 'Maximize', 'Find', 'Search', 'Allocate', 'Optimize', 'Schedule'],
    nouns: ['Rotated Sorted Array Target', 'Minimum Eating Speed', 'Ship Capacity Threshold', 'Split Array Largest Sum', 'Peak Element in Grid', 'Aggressive Cows Distance', 'Bouquet Bloom Day', 'Magnetic Ball Spacing'],
    qualifiers: ['Using Feasibility Predicate', 'With Duplicate Rotation', 'Over Parametric Range', 'Without Sorting Input', 'in O(N log M)'],
    variantNotes: ['Always verify monotonicity of isFeasible(mid) before searching.', 'Tighten hi = mid when feasible and answer moves leftward.'],
  },
  {
    category: 'Stacks & Monotonic Stack',
    archetypeId: 'monotonic-stack',
    pattern: 'Monotonic Increasing / Decreasing Stack',
    timeComplexity: 'O(N) — Each index pushed/popped once',
    spaceComplexity: 'O(N) — Index monotonic stack',
    verbs: ['Compute', 'Find', 'Decode', 'Evaluate', 'Resolve', 'Minimize', 'Remove'],
    nouns: ['Daily Temperature Wait', 'Next Greater Circular Element', 'Stock Span Streak', 'Asteroid Collision State', 'K Digits Lexicographic Removal', 'Subarray Minimum Sum', '132 Pattern Triplet', 'Nested String Multiplier'],
    qualifiers: ['Over Circular Double Pass', 'Handling Duplicate Contribution', 'With Left & Right Bounds', 'in Single Pass'],
    variantNotes: ['Use strict vs non-strict pop inequality carefully to prevent double counting duplicates.', 'Double loop i % n simulates circular next greater arrays cleanly.'],
  },
  {
    category: 'Linked Lists',
    archetypeId: 'linked-list',
    pattern: 'Sublist Reversal & Two-Pointer Split',
    timeComplexity: 'O(N) — Single/two pointer pass',
    spaceComplexity: 'O(1) or O(N) — Pointer rewiring',
    verbs: ['Reverse', 'Reorder', 'Clone', 'Rotate', 'Sort', 'Partition', 'Add'],
    nouns: ['Sublist [left, right]', 'Alternating Fold List', 'Random Pointer List', 'Two Numbers Reverse Order', 'Odd-Even Linked Nodes', 'Cycle Entry Node', 'LRU Cache Nodes', 'Bottom-Up Merge Sort'],
    qualifiers: ['in O(1) Auxiliary Memory', 'With Random Interleaving', 'Using Fast-Slow Split', 'Across K Rotations'],
    variantNotes: ['Always save nextPtr = curr.next before rewiring curr.next.', 'Cycle entry equals distance from head and Floyd meeting point.'],
  },
  {
    category: 'Binary Trees',
    archetypeId: 'trees-bst',
    pattern: 'DFS Postorder Subtree Aggregation & BFS',
    timeComplexity: 'O(N) — Visit each node once',
    spaceComplexity: 'O(H) — Recursion or queue height',
    verbs: ['Find', 'Construct', 'Compute', 'Validate', 'Serialize', 'Check', 'Flatten'],
    nouns: ['Lowest Common Ancestor', 'Level Order Zigzag', 'Binary Tree Right View', 'Tree Diameter Length', 'Path Sum Root-to-Target', 'Tree From Preorder & Inorder', 'Vertical Order Columns', 'Balanced Height Subtrees'],
    qualifiers: ['Iteratively With Stack', 'Using Top-Down Bounds', 'With Level Width Snapshots', 'In-Place Morris Order'],
    variantNotes: ['Separate height return value from global diameter state update.', 'Pass explicit (min, max) bounds when validating BST invariants.'],
  },
  {
    category: 'Heaps & Priority Queues',
    archetypeId: 'heaps-greedy',
    pattern: 'Top-K Min/Max Heap & K-Way Merge',
    timeComplexity: 'O(N log K) — Bounded heap height',
    spaceComplexity: 'O(K) — Active heap frontier',
    verbs: ['Merge', 'Schedule', 'Find', 'Track', 'Minimize', 'Compute', 'Reorganize'],
    nouns: ['K Sorted Lists', 'K Closest Points', 'Task Cooldown Order', 'Meeting Rooms Needed', 'K-th Largest Stream', 'Connect Ropes Minimum Cost', 'Non-Adjacent Reorganized String', 'Smallest Matrix Element'],
    qualifiers: ['Using Min-Heap of Size K', 'With Custom Tuple Tie-Break', 'Lazy Deletion Support', 'Online Streaming Input'],
    variantNotes: ['Maintain size-K min-heap for K-th largest to reduce memory to O(K).', 'Sort intervals by start time before popping earliest end times.'],
  },
  {
    category: 'Greedy Algorithms',
    archetypeId: 'heaps-greedy',
    pattern: 'Interval Exchange & Greedy Reach',
    timeComplexity: 'O(N log N) — Dominated by sorting',
    spaceComplexity: 'O(1) or O(N) — Greedy state',
    verbs: ['Merge', 'Select', 'Schedule', 'Jump', 'Partition', 'Balance', 'Minimize'],
    nouns: ['Overlapping Intervals', 'Minimum Jumps Reach', 'Gas Station Circuit', 'Activity Selection Count', 'Non-Overlapping Erasures', 'Candy Neighbor Distribution', 'Minimum Arrow Shots'],
    qualifiers: ['Sorted by End Time', 'Using Farthest Reach Envelope', 'Two-Pass Left-Right Check', 'With Interval Coalescing'],
    variantNotes: ['Sorting intervals by end time maximizes remaining timeline capacity.', 'Track current window end separately from farthest reachable index for Jump Game II.'],
  },
  {
    category: 'Graphs (BFS & DFS)',
    archetypeId: 'graphs-shortest',
    pattern: 'Multi-Source BFS & Cycle Detection',
    timeComplexity: 'O(V + E) — Adjacency traversal',
    spaceComplexity: 'O(V + E) — Visited state + queue',
    verbs: ['Count', 'Detect', 'Find', 'Propagate', 'Color', 'Check', 'Traverse'],
    nouns: ['Island Clusters', 'Rotting Oranges Time', 'Course Schedule Cycle', 'Bipartite Graph Check', 'Clone Directed Graph', 'Pacific Atlantic Flow', 'Surrounded Regions Capture', 'Connected Network Count'],
    qualifiers: ['Using 3-Color DFS', 'With Multi-Source Queue', 'Via Grid Boundary Flood', 'Directed vs Undirected'],
    variantNotes: ['Mark grid cells visited WHEN enqueuing, not when popping, to avoid duplicate queue entries.', 'Directed cycle detection needs 3 states: unvisited, visiting, visited.'],
  },
  {
    category: 'Dynamic Programming 1D',
    archetypeId: 'dp-classic',
    pattern: '1D Rolling State Recurrence',
    timeComplexity: 'O(N) or O(N * K) — Subproblem DAG',
    spaceComplexity: 'O(1) or O(N) — Rolling scalar variables',
    verbs: ['Maximize', 'Minimize', 'Count', 'Partition', 'Decode', 'Reach', 'Compute'],
    nouns: ['House Robber Circular Loot', 'Minimum Coin Change', 'Longest Increasing Subsequence', 'Word Break Segmentation', 'Decode Digit Ways', 'Perfect Squares Sum', 'Partition Equal Subset', 'Jump Reachability'],
    qualifiers: ['With Rolling Variables', 'Using Patience Binary Search', '0/1 Reverse Weight Loop', 'Unbounded Forward Loop'],
    variantNotes: ['Iterate 0/1 knapsack weight backward (W down to w), unbounded forward (w up to W).', 'Combine circular House Robber into max(rob(0..n-2), rob(1..n-1)).'],
  },
  {
    category: 'Backtracking',
    archetypeId: 'backtracking-trie',
    pattern: 'Choose-Explore-Unchoose Recursion Tree',
    timeComplexity: 'O(2^N) or O(N!) — Pruned search tree',
    spaceComplexity: 'O(N) — Active path stack',
    verbs: ['Generate', 'Enumerate', 'Partition', 'Search', 'Combine', 'Restore', 'Solve'],
    nouns: ['Unique Subsets', 'Unique Permutations', 'Combination Sum', 'Palindrome Partitions', 'Valid Brackets Pairs', 'Letter Phone Digits', 'Grid Word Search', 'IP Address Splits'],
    qualifiers: ['Sorting to Skip Duplicates', 'With Used Bitmask', 'Pruning Excess Remainder', 'Avoiding Repeated Branches'],
    variantNotes: ['Sort array first and skip nums[i] == nums[i - 1] at the same depth.', 'Undo in-place grid marks on return cleanly.'],
  },
  {
    category: 'Union Find (DSU)',
    archetypeId: 'segment-bit-dsu',
    pattern: 'Disjoint Set with Path Compression + Rank',
    timeComplexity: 'O(alpha(N)) — Nearly O(1) per union/find',
    spaceComplexity: 'O(N) — Parent & size/rank arrays',
    verbs: ['Connect', 'Count', 'Detect', 'Merge', 'Evaluate', 'Group', 'Remove'],
    nouns: ['Connected Components', 'Redundant Graph Edge', 'Merged User Accounts', 'Satisfiability Equations', 'Network Operations Needed', 'Stones Removal Max'],
    qualifiers: ['With Path Compression', 'Union by Component Size', 'Tracking Equality Constraints', 'Dynamic Online Edges'],
    variantNotes: ['Process == constraints before checking != contradictions.', 'Decrement global component count strictly when root(u) != root(v).'],
  },
];

const HARD_TRACKS: TrackBlueprint[] = [
  {
    category: 'Sliding Window',
    archetypeId: 'sliding-window',
    pattern: 'Exact Frequency Window / Monotonic Deque',
    timeComplexity: 'O(N) — Bounded amortized window',
    spaceComplexity: 'O(K) — Monotonic deque or char map',
    verbs: ['Find Minimum', 'Compute', 'Count', 'Maximize', 'Track'],
    nouns: ['Minimum Window Substring', 'Sliding Window Maximum', 'Subarrays With K Different Integers', 'Shortest Subarray Sum >= K', 'Substring Concatenation Indices', 'Constrained Subsequence Sum'],
    qualifiers: ['Using Monotonic Deque', 'With Prefix Sum & Monoqueue', 'Exact Formed Count Check', 'Handling Negative Entries'],
    variantNotes: ['Pop deque indices falling outside [i - k + 1, i] from front and smaller tails from back.', 'Prefix deque resolves shortest subarray >= K even with negative values.'],
  },
  {
    category: 'Stacks & Monotonic Stack',
    archetypeId: 'monotonic-stack',
    pattern: 'Histogram Bounds & Sentinel Monotonic Stack',
    timeComplexity: 'O(N) — Linear single-pass boundaries',
    spaceComplexity: 'O(N) — Index stack',
    verbs: ['Compute', 'Maximize', 'Count', 'Evaluate', 'Parse'],
    nouns: ['Largest Histogram Rectangle', 'Maximal Binary Matrix Rectangle', 'Basic Calculator Expression', 'Sum of Subarray Ranges', 'Visible Persons in Queue', 'Trapped Skyline Volume'],
    qualifiers: ['Using Sentinel Height 0', 'Row-Wise Histogram Sweep', 'Nested Sign Stack', 'Counting Strictly Greater'],
    variantNotes: ['Appending 0 height flushes all remaining bars cleanly without extra cleanup loop.', 'Maximal Rectangle reduces 2D matrix into N 1D histogram queries.'],
  },
  {
    category: 'Binary Search',
    archetypeId: 'binary-search',
    pattern: 'Partition Cut & K-th Order Binary Search',
    timeComplexity: 'O(log(min(M, N))) — Dual array partition',
    spaceComplexity: 'O(1) — Constant pointers',
    verbs: ['Find', 'Minimize', 'Compute', 'Search', 'Split'],
    nouns: ['Median of Two Sorted Arrays', 'K-th Smallest Pair Distance', 'Minimize Max Gas Distance', 'Preimage Size of Factorial Zeros', 'Mountain Array Target', 'N-th Magical Number'],
    qualifiers: ['Balancing Left Half Size', 'Count Pairs Under Mid', 'Over Continuous Decimal Tolerance', 'Ensuring Valid Split Sentinels'],
    variantNotes: ['Always binary search on the shorter array to keep partition bounds safe.', 'Use -Infinity / +Infinity when cut falls at 0 or length.'],
  },
  {
    category: 'Heaps & Priority Queues',
    archetypeId: 'heaps-greedy',
    pattern: 'Dual Heap Median & Greedy Priority Schedule',
    timeComplexity: 'O(N log N) — Balanced heap maintenance',
    spaceComplexity: 'O(N) — Dual heap storage',
    verbs: ['Track', 'Maximize', 'Schedule', 'Merge', 'Optimize'],
    nouns: ['Median From Data Stream', 'IPO Maximum Capital', 'Course Schedule Deadline Count', 'Minimum Cost to Hire K Workers', 'Smallest Covering Range K Lists', 'Skyline Contour Keypoints'],
    qualifiers: ['Maintaining MaxHeap/MinHeap Balance', 'With Lazy Deletion Counter', 'Sorting Ratios + Min Heap', 'Sweep-Line Active Heights'],
    variantNotes: ['Rebalance low (max-heap) and high (min-heap) after every insertion so size diff <= 1.', 'For IPO, sort projects by capital, unlock affordable ones into profit max-heap.'],
  },
  {
    category: 'Binary Trees',
    archetypeId: 'trees-bst',
    pattern: 'Global Path DP & Tree Serialization',
    timeComplexity: 'O(N) — Single tree traversal',
    spaceComplexity: 'O(H) — Recursion stack',
    verbs: ['Compute', 'Serialize', 'Recover', 'Place', 'Calculate'],
    nouns: ['Binary Tree Maximum Path Sum', 'Codec String Roundtrip', 'Recovered Swapped BST', 'Minimum Tree Cameras', 'Morris Postorder Sequence', 'Sum of Distances in Tree'],
    qualifiers: ['Clamping Negative Child Gains', 'With Three-State Greedy Nodes', 'In O(1) Morris Space', 'Re-Rooting Subtree DP'],
    variantNotes: ['Return single downward arm (node + max(left, right)) while updating global V-path.', 'Camera DP uses 3 states: unmonitored, monitored, has-camera.'],
  },
  {
    category: 'Shortest Paths',
    archetypeId: 'graphs-shortest',
    pattern: 'Dijkstra / 0-1 BFS / Bellman-Ford',
    timeComplexity: 'O((V + E) log V) — Min-heap relaxation',
    spaceComplexity: 'O(V + E) — Distance state + PQ',
    verbs: ['Find', 'Compute', 'Navigate', 'Transform', 'Connect'],
    nouns: ['Word Ladder Transformation', 'Shortest Path Visiting All Nodes', 'Minimum Obstacle Removal Grid', 'Swim in Rising Water Time', 'Cheapest K-Stop Flight', 'Alien Dictionary Topo Order'],
    qualifiers: ['Using 0-1 Deque BFS', 'With Visited Bitmask State', 'Priority Queue Min-Max Cost', 'Bounded K-Round Relaxation'],
    variantNotes: ['Copy previous distance vector in Bellman-Ford when limiting exact stop count K.', 'Grid 0/1 obstacle costs run faster in O(MN) using Deque instead of log-heap.'],
  },
  {
    category: 'Dynamic Programming 2D',
    archetypeId: 'dp-classic',
    pattern: '2D Grid, Edit Distance & Interval DP',
    timeComplexity: 'O(N * M) or O(N^3) — Tabulated states',
    spaceComplexity: 'O(M) or O(N^2) — Compressed row',
    verbs: ['Compute', 'Count', 'Maximize', 'Match', 'Partition'],
    nouns: ['Levenshtein Edit Distance', 'Regular Expression Matching', 'Wildcard Pattern Matching', 'Burst Balloons Interval', 'Distinct Subsequences Count', 'K-Transaction Stock Profit', 'Dungeon Minimum Health'],
    qualifiers: ['Reverse Bottom-Up Health Floor', 'With Rolling 1D Row', 'Last-Popped Interval Split', 'Wildcard Star Closure'],
    variantNotes: ['Burst Balloons treats k as the LAST balloon popped in (l, r) so subproblems decouple.', 'Dungeon Game requires reverse DP from bottom-right clamping min HP >= 1.'],
  },
  {
    category: 'Backtracking',
    archetypeId: 'backtracking-trie',
    pattern: 'Constraint Propagation & Trie Pruning',
    timeComplexity: 'Exponential worst case, O(1) bit-checks',
    spaceComplexity: 'O(N^2) — Board + bitmask constraints',
    verbs: ['Solve', 'Count', 'Generate', 'Search', 'Partition'],
    nouns: ['N-Queens Placements', 'Sudoku 9x9 Grid', 'Word Search II Trie', 'Expression Add Operators', 'Remove Invalid Brackets', 'Sticker Word Spelling'],
    qualifiers: ['Using Bitmask Row/Diag Trackers', 'Pruned Trie Branches', 'Tracking Previous Multiplication Term', 'Minimum Edits BFS'],
    variantNotes: ['Store prevTerm in Add Operators to undo + and apply * precedence cleanly.', 'Remove matched leaf words from Trie dynamically during Word Search II.'],
  },
  {
    category: 'Tries & String Matching',
    archetypeId: 'backtracking-trie',
    pattern: 'Prefix Trie, KMP Prefix Function & Rolling Hash',
    timeComplexity: 'O(N + M) — Linear pattern scan',
    spaceComplexity: 'O(N + Sigma) — Automaton / Trie',
    verbs: ['Build', 'Match', 'Find', 'Detect', 'Compress'],
    nouns: ['Shortest Palindrome Prefix', 'Longest Happy Prefix', 'Maximum XOR Array Pair', 'Search Autocomplete Trie', 'Palindrome Pairs Trie', 'Minimum Window Subsequence'],
    qualifiers: ['Using KMP LPS Array', 'Bitwise MSB-First Trie', 'Double Polynomial Rolling Hash', 'With Reverse Word Lookup'],
    variantNotes: ['Reverse suffix mismatch trick reduces Shortest Palindrome to KMP on s + "#" + rev(s).', 'Insert 31-bit MSB first into binary Trie and greedily toggle opposite bit for Max XOR.'],
  },
];

const ADVANCED_TRACKS: TrackBlueprint[] = [
  {
    category: 'Segment Trees & Fenwick',
    archetypeId: 'segment-bit-dsu',
    pattern: 'Lazy Segment Tree, Merge-Sort Tree & BIT',
    timeComplexity: 'O(log N) per query/update',
    spaceComplexity: 'O(4 * N) — Tree structure',
    verbs: ['Query', 'Maintain', 'Count', 'Resolve', 'Support'],
    nouns: ['Count Smaller After Self', 'Reverse Pairs Fenwick', 'Range Maximum Subarray Sum', 'Coordinate-Compressed Inversion Count', 'Falling Squares Height Envelope', 'Dynamic K-th Order Statistic'],
    qualifiers: ['With Coordinate Compression', 'Using 4-Tuple Node Merge', 'Offline Sweep Query Sort', 'Sparse Coordinate Map'],
    variantNotes: ['Compress values to 1..U before indexing Fenwick tree to keep space O(N).', 'Node tuple (total, pref, suff, best) turns maximum subarray into a monoid.'],
  },
  {
    category: 'DP on Trees & Bitmask',
    archetypeId: 'dp-classic',
    pattern: 'Bitmask SOS DP, Digit DP & Re-Rooting',
    timeComplexity: 'O(N * 2^N) or O(D * mask)',
    spaceComplexity: 'O(2^N) — Subset bitmask table',
    verbs: ['Optimize', 'Count', 'Compute', 'Partition', 'Assign'],
    nouns: ['Traveling Salesman Cycle', 'Numbers <= N With Repeated Digits', 'Minimum Stickers Mask Cover', 'Optimal Job Assignment Pairs', 'Tree Independent Set Coloring', 'Maximum Compatibility Score'],
    qualifiers: ['Via Subset Mask DP', 'With Tight Bound Flag', 'Euler Tour Flatten', 'Submask Enumeration (s - 1) & m'],
    variantNotes: ['Iterate all submasks s of mask m via `for (int s = m; s > 0; s = (s - 1) & m)` in O(3^N) total.', 'Digit DP caches only (pos, mask, tight, started) when tight == false.'],
  },
  {
    category: 'Graphs (BFS & DFS)',
    archetypeId: 'graphs-shortest',
    pattern: 'Tarjan Bridges, Articulation & SCC',
    timeComplexity: 'O(V + E) — Single DFS discovery/low-link',
    spaceComplexity: 'O(V + E) — Low-link stack',
    verbs: ['Identify', 'Find', 'Decompose', 'Compute', 'Verify'],
    nouns: ['Critical Bridges in Network', 'Articulation Vertices', 'Strongly Connected Components', '2-SAT Boolean Assignment', 'Eulerian Directed Circuit', 'Minimum Edge Reversals Root'],
    qualifiers: ['Using Tarjan Low-Link', 'With Kosaraju Double DFS', 'Hierholzer Postorder Path', 'Tree Binary Lifting LCA'],
    variantNotes: ['Bridge condition: low[v] > disc[u]; articulation point: low[v] >= disc[u] (root needs >= 2 children).', '2-SAT implication graph has solution iff no variable x and !x lie in the same SCC.'],
  },
  {
    category: 'Network Flow & Bipartite',
    archetypeId: 'graphs-shortest',
    pattern: 'Dinic Max-Flow & Hungarian Matching',
    timeComplexity: 'O(E * sqrt(V)) bipartite / O(V^2 E) Dinic',
    spaceComplexity: 'O(V + E) — Residual graph',
    verbs: ['Maximize', 'Minimize', 'Compute', 'Route', 'Match'],
    nouns: ['Maximum Bipartite Matching', 'Minimum Vertex Cover Konig', 'Minimum Cut Capacity', 'Disjoint Edge Paths', 'Bounded Flow Demand Routing', 'Min-Cost Max-Flow Assignment'],
    qualifiers: ['Using Dinic Level Graph', 'With Reverse Residual Edges', 'SPFA Augmenting Cost', 'Source-Sink Capacity Split'],
    variantNotes: ['Every directed capacity edge u -> v adds a 0-capacity backward edge v -> u in residual graph.', 'Advance current-arc pointer ptr[u] in Dinic DFS to guarantee O(V E) blocking flow.'],
  },
  {
    category: 'Geometry & Game Theory',
    archetypeId: 'bit-math',
    pattern: 'Convex Hull, Sweep Line & Sprague-Grundy',
    timeComplexity: 'O(N log N) — Angular sort / sweep',
    spaceComplexity: 'O(N) — Hull stack / Grundy cache',
    verbs: ['Construct', 'Detect', 'Evaluate', 'Compute', 'Determine'],
    nouns: ['Andrew Monotone Convex Hull', 'Rectangle Union Area Sweep', 'Line Segment Intersections', 'Nim Grundy Winning State', 'Closest Euclidean Pair', 'Max Points Collinear Slope'],
    qualifiers: ['Using 64-bit Cross Product', 'With Reduced GCD Slope Key', 'Event Sweep Segment Tree', 'Grundy Mex Calculation'],
    variantNotes: ['Use 64-bit cross product `(b.x - a.x)*(c.y - a.y) - (b.y - a.y)*(c.x - a.x)` instead of floating-point angles.', 'Composite game Sprague-Grundy state equals XOR of individual nimbers.'],
  },
];

const TOTAL_COUNT = 5000;
const EASY_END = 1300;
const MEDIUM_END = 3000;
const HARD_END = 4200;

function pickCompanies(seed: number, count: number): string[] {
  const picked: string[] = [];
  const total = DSA5000_COMPANIES.length;
  for (let i = 0; i < count; i++) {
    const idx = (seed * 7 + i * 5 + (seed % 11)) % total;
    const name = DSA5000_COMPANIES[idx];
    if (!picked.includes(name)) picked.push(name);
    else {
      const nextName = DSA5000_COMPANIES[(idx + 1) % total];
      if (!picked.includes(nextName)) picked.push(nextName);
    }
  }
  return picked;
}

function getTierForNumber(num: number): Dsa5000Tier {
  if (num <= EASY_END) return 'Easy';
  if (num <= MEDIUM_END) return 'Medium';
  if (num <= HARD_END) return 'Hard';
  return 'Advanced';
}

function buildUniqueCatalog(): Dsa5000Summary[] {
  const result: Dsa5000Summary[] = [];
  const usedTitles = new Set<string>();

  for (const sig of SIGNATURE_MAP.values()) {
    usedTitles.add(sig.title.toLowerCase());
  }

  const tierCounters: Record<Dsa5000Tier, number> = {
    Easy: 0,
    Medium: 0,
    Hard: 0,
    Advanced: 0,
  };

  for (let num = 1; num <= TOTAL_COUNT; num++) {
    const sig = SIGNATURE_MAP.get(num);
    if (sig) {
      result.push(signatureToSummary(sig));
      continue;
    }

    const tier = getTierForNumber(num);
    const tracks =
      tier === 'Easy'
        ? EASY_TRACKS
        : tier === 'Medium'
          ? MEDIUM_TRACKS
          : tier === 'Hard'
            ? HARD_TRACKS
            : ADVANCED_TRACKS;

    const k = tierCounters[tier]++;
    const track = tracks[k % tracks.length];
    const localIdx = Math.floor(k / tracks.length);

    let title = '';
    const vLen = track.verbs.length;
    const nLen = track.nouns.length;
    const qLen = track.qualifiers.length;

    for (let attempt = 0; attempt < 12; attempt++) {
      const idx = localIdx + attempt * 17;
      const verb = track.verbs[idx % vLen];
      const noun = track.nouns[Math.floor(idx / vLen) % nLen];
      const qual = track.qualifiers[Math.floor(idx / (vLen * nLen)) % qLen];
      const candidate =
        attempt === 0
          ? `${verb} ${noun} ${qual}`
          : `${verb} ${noun} ${qual} (${track.pattern.split('/')[0].trim()} #${(localIdx % 99) + 1 + attempt})`;
      if (!usedTitles.has(candidate.toLowerCase())) {
        title = candidate;
        break;
      }
    }

    if (!title) {
      title = `${track.verbs[0]} ${track.nouns[k % nLen]} — Case ${num}`;
    }
    usedTitles.add(title.toLowerCase());

    const companyCount = tier === 'Easy' ? 4 : tier === 'Medium' ? 5 : 6;
    result.push({
      id: `dsa5k-${num}`,
      number: num,
      title,
      tier,
      category: track.category,
      pattern: track.pattern,
      companies: pickCompanies(num, companyCount),
      archetypeId: track.archetypeId,
      variantNote: track.variantNotes[num % track.variantNotes.length],
      timeComplexity: track.timeComplexity,
      spaceComplexity: track.spaceComplexity,
    });
  }

  return result;
}

export const ALL_DSA5000_SUMMARIES: Dsa5000Summary[] = buildUniqueCatalog();

export function hydrateDsa5000Detail(summary: Dsa5000Summary): Dsa5000Detail {
  const sig = SIGNATURE_MAP.get(summary.number);
  const archetype = DSA_ARCHETYPES[summary.archetypeId] ?? DSA_ARCHETYPES['array-linear'];

  if (sig) {
    return {
      summary,
      description: sig.description,
      requirements: [
        `Must satisfy asymptotic complexity bounds (${sig.timeComplexity}, ${sig.spaceComplexity}).`,
        'Handle empty/minimal boundary inputs, negative values, and duplicate corner cases cleanly.',
      ],
      sampleCases: sig.sampleCases,
      constraints: sig.constraints,
      intuition: sig.intuition,
      formulaInvariant: sig.formulaInvariant,
      hints: sig.hints,
      answerSummary: sig.answerSummary,
      code: sig.code,
      starterCode: sig.starterCode ?? archetype.starterCode,
      fivePointAnalysis: archetype.fivePointAnalysis,
      dryRunTrace: sig.dryRunTrace ?? archetype.dryRunTrace,
      approachesComparison: archetype.approachesComparison,
      interviewerFollowUps: sig.interviewerFollowUps ?? archetype.interviewerFollowUps,
      starterDiscussions: archetype.starterDiscussions,
    };
  }

  return {
    summary,
    description: `Given input parameters according to problem specifications for "${summary.title}" (${summary.category} · ${summary.tier} Tier).\n\n${archetype.descriptionLead} Focus note: ${summary.variantNote}`,
    requirements: [
      `Must satisfy asymptotic constraints (${summary.timeComplexity}, ${summary.spaceComplexity}).`,
      ...archetype.requirements,
    ],
    sampleCases: archetype.sampleCases,
    constraints: [
      ...archetype.constraints,
      `Target Time: ${summary.timeComplexity}`,
      `Target Space: ${summary.spaceComplexity}`,
    ],
    intuition: `${archetype.intuition} (${summary.variantNote})`,
    formulaInvariant: archetype.formulaInvariant,
    hints: archetype.hints,
    answerSummary: `${archetype.answerSummary} Key takeaway: ${summary.variantNote}`,
    code: archetype.code,
    starterCode: archetype.starterCode,
    fivePointAnalysis: archetype.fivePointAnalysis,
    dryRunTrace: archetype.dryRunTrace,
    approachesComparison: archetype.approachesComparison,
    interviewerFollowUps: archetype.interviewerFollowUps,
    starterDiscussions: archetype.starterDiscussions,
  };
}
