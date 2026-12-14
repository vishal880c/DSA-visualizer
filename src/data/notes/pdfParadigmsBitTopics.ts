import type { NoteTopic } from '../../types/notes';

export const PDF_PARADIGMS_BIT_TOPICS: NoteTopic[] = [
  {
    id: 'backtracking',
    order: 22,
    title: 'Backtracking',
    category: 'Optimization Paradigms',
    subtopics: ['Choice -> Constraint -> Undo', 'State-Space DFS', 'Subsets & Permutations', 'N-Queens & Sudoku'],
    readingTimeMin: 9,
    visualizerLink: {
      moduleId: 'trees',
      label: 'Visualize Decision Trees in 3D',
    },
    diagram: {
      kind: 'backtracking',
      caption: 'Backtracking incrementally builds candidate solutions via DFS, pruning invalid branches immediately and undoing ("backtracking") choices upon return.',
    },
    definition:
      'Backtracking is an algorithmic technique for solving combinatorial and constraint-satisfaction problems by building candidate solutions step by step and abandoning ("pruning") any partial solution the moment it violates problem constraints. Conceptually it performs Depth-First Search (DFS) over a decision tree, undoing each choice before trying sibling alternatives.',
    whyUse: [
      'Explores every valid permutation, combination, subset, or partition cleanly without writing variable-depth nested loops.',
      'Prunes doomed partial paths early (such as conflicting queens in N-Queens), vastly outperforming pure brute force.',
      'Solves constraint puzzles like Sudoku, crosswords, word search in 2D grids, and Hamiltonian paths.',
    ],
    stepByStep: [
      'Choice: Decide which candidate option to try at the current recursion step or index.',
      'Constraint Check: Skip candidates that already violate validity (e.g., column or diagonal threatened in N-Queens).',
      'Goal Check: If the current partial candidate forms a complete valid solution, copy and record it into `results`.',
      'Explore & Backtrack: Mutate state (`choose`), recurse deeper (`explore`), and cleanly undo the mutation (`unchoose`) before looping to the next candidate.',
      'Repeat until the entire valid decision space has been explored.',
    ],
    types: [
      {
        name: 'Combinatorial Enumeration (Subsets / Combinations)',
        description: 'At each element decide Include vs Exclude, exploring O(2^n) subset states.',
      },
      {
        name: 'Ordering Enumeration (Permutations)',
        description: 'Select each unused item for position `k` using a `used[]` boolean flag or swaps, yielding O(n!) orderings.',
      },
      {
        name: 'Constraint Satisfaction (N-Queens / Sudoku)',
        description: 'Prune branches immediately when row, column, box, or diagonal constraints fail.',
      },
      {
        name: 'Graph / Grid Path Search (Word Search / Hamiltonian Path)',
        description: 'Mark cells visited temporarily on the current path and restore them on backtrack so alternate paths can reuse them.',
      },
    ],
    operations: [
      {
        name: 'Subset Generation (Power Set)',
        syntax: 'subsets(nums)',
        description: 'Generate all 2^n subsets of an n-element set.',
        complexity: 'O(2^n) states · O(n · 2^n) copy',
      },
      {
        name: 'Permutations',
        syntax: 'permute(nums)',
        description: 'Generate all n! distinct orderings of an n-element set.',
        complexity: 'O(n!) states · O(n · n!)',
      },
      {
        name: 'N-Queens Problem',
        syntax: 'solveNQueens(n)',
        description: 'Place N queens on an N×N board with no row/column/diagonal attacks.',
        complexity: 'O(N!)',
      },
      {
        name: 'Sudoku Solver',
        syntax: 'solveSudoku(board)',
        description: 'Assign digits 1–9 per empty cell under row, col, and 3×3 constraints.',
        complexity: 'O(9^81) worst case (heavily pruned)',
      },
      {
        name: 'Hamiltonian Path',
        syntax: 'hamiltonianPath(graph)',
        description: 'Find a path visiting every graph vertex exactly once.',
        complexity: 'O(N!)',
      },
    ],
    patterns: [
      {
        name: '1. Subset Generation (Power Set)',
        useCase: 'Generate all 2^n subsets of a distinct integer array.',
        explanation: 'Push `new ArrayList<>(cur)` at every recursion entry, then loop `j = start..n-1`: choose `nums[j]`, recurse `j + 1`, and pop `cur`.',
        complexity: 'Time O(n * 2^n) · Space O(n) call stack',
        codeJava: `void backtrack(int start, int[] nums, List<Integer> cur, List<List<Integer>> res) {
    res.add(new ArrayList<>(cur));
    for (int i = start; i < nums.length; i++) {
        cur.add(nums[i]);                    // Choice
        backtrack(i + 1, nums, cur, res);    // Explore
        cur.remove(cur.size() - 1);          // Undo (Backtrack)
    }
}`,
        codePython: `def subsets(nums: list[int]) -> list[list[int]]:
    res, cur = [], []
    def backtrack(start: int):
        res.append(cur.copy())
        for i in range(start, len(nums)):
            cur.append(nums[i])
            backtrack(i + 1)
            cur.pop()
    backtrack(0)
    return res`,
      },
      {
        name: '2. N-Queens Constraint Pruning',
        useCase: 'Place N non-attacking queens row-by-row on an N×N chessboard.',
        explanation: 'Place one queen per row automatically eliminating row conflicts; maintain boolean arrays for columns, `row - col + n` diagonals, and `row + col` anti-diagonals for O(1) validity checks.',
        complexity: 'Time O(N!) · Space O(N)',
        codeJava: `void placeQueens(int row, int n, boolean[] cols, boolean[] d1, boolean[] d2) {
    if (row == n) { /* record valid board */ return; }
    for (int col = 0; col < n; col++) {
        int id1 = row - col + n, id2 = row + col;
        if (cols[col] || d1[id1] || d2[id2]) continue; // Prune
        cols[col] = d1[id1] = d2[id2] = true;          // Choose
        placeQueens(row + 1, n, cols, d1, d2);
        cols[col] = d1[id1] = d2[id2] = false;         // Backtrack
    }
}`,
        codePython: `def total_n_queens(n: int) -> int:
    cols, d1, d2 = set(), set(), set()
    def backtrack(row: int) -> int:
        if row == n: return 1
        cnt = 0
        for col in range(n):
            if col in cols or (row - col) in d1 or (row + col) in d2:
                continue
            cols.add(col); d1.add(row - col); d2.add(row + col)
            cnt += backtrack(row + 1)
            cols.remove(col); d1.remove(row - col); d2.remove(row + col)
        return cnt
    return backtrack(0)`,
      },
    ],
    realWorldExamples: [
      'Puzzle solvers: Sudoku, crosswords, N-Queens, and Knight’s Tour.',
      'Compiler regex matching and constraint-satisfaction schedulers.',
      'Generating all valid IP addresses, parentheses combinations, and routing paths.',
    ],
    advantages: [
      'Clean universal template (`choose -> recurse -> unchoose`) handles huge classes of combinatorial search.',
      'Constraint pruning cuts search space by orders of magnitude compared to blind generate-and-test.',
    ],
    disadvantages: [
      'Worst-case complexity remains exponential O(2^n) or factorial O(n!), practical only for small N (typically `N <= 20`).',
      'Forgetting to copy mutable lists (`new ArrayList<>(cur)`) overwrites saved solutions with empty lists!',
    ],
    complexity: {
      best: 'Pruned polynomial / fast hit',
      average: 'O(2^n) Subsets · O(N!) N-Queens',
      worst: 'O(n · n!) Permutations · O(9^81) Sudoku',
      space: 'O(N) recursion stack + path state',
      note: 'Always deep-copy `cur` (`new ArrayList<>(cur)` / `cur.copy()`) when adding to `res` because `cur` is mutated on backtrack.',
    },
    javaCode: [
      'import java.util.*;',
      'public class BacktrackingDemo {',
      '    public static List<List<Integer>> permute(int[] nums) {',
      '        List<List<Integer>> res = new ArrayList<>();',
      '        boolean[] used = new boolean[nums.length];',
      '        dfs(nums, used, new ArrayList<>(), res);',
      '        return res;',
      '    }',
      '    private static void dfs(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {',
      '        if (cur.size() == nums.length) {',
      '            res.add(new ArrayList<>(cur));',
      '            return;',
      '        }',
      '        for (int i = 0; i < nums.length; i++) {',
      '            if (used[i]) continue;',
      '            used[i] = true; cur.add(nums[i]);',
      '            dfs(nums, used, cur, res);',
      '            cur.remove(cur.size() - 1); used[i] = false;',
      '        }',
      '    }',
      '}',
    ],
    pythonCode: [
      'def permute(nums: list[int]) -> list[list[int]]:',
      '    res: list[list[int]] = []',
      '    used = [False] * len(nums)',
      '    cur: list[int] = []',
      '    def dfs():',
      '        if len(cur) == len(nums):',
      '            res.append(cur.copy())',
      '            return',
      '        for i, val in enumerate(nums):',
      '            if used[i]: continue',
      '            used[i] = True; cur.append(val)',
      '            dfs()',
      '            cur.pop(); used[i] = False',
      '    dfs()',
      '    return res',
    ],
    interviewQuestions: [
      {
        question: 'Why must you clone `cur` (`new ArrayList<>(cur)`) when reaching a base case in Backtracking?',
        keyInsight: 'All branches share and mutate the same `cur` object; pushing a bare reference means every entry in `res` ends up empty once backtracking unwinds.',
      },
      {
        question: 'How do you skip duplicates in Subsets II or Combination Sum II?',
        keyInsight: 'Sort the input array first, then inside the `for (int i = start; ...)` loop skip `if (i > start && nums[i] == nums[i - 1]) continue;`.',
      },
      {
        question: 'How does Backtracking differ from Dynamic Programming?',
        keyInsight: 'Backtracking enumerates ALL valid paths or configurations cleanly when `n` is small; DP optimizes counts/min/max values by caching overlapping subproblems.',
      },
    ],
    importantPoints: [
      'Remember the 3-line core loop: Choose -> Recurse -> Unchoose (Undo).',
      'Prune invalid choices BEFORE making the recursive call whenever possible.',
      'For N-Queens diagonals, cells sharing `row - col` lie on the same main diagonal and cells sharing `row + col` lie on the same anti-diagonal.',
    ],
    practice: {
      mcqs: [
        {
          id: 'bt-mcq-1',
          question: 'Which traversal strategy underpins Backtracking algorithms?',
          options: ['Breadth-First Search', 'Depth-First Search with constraint pruning', 'Binary Search', 'Topological Sort'],
          correctIndex: 1,
          explanation: 'Backtracking walks deep down candidate decision branches and rewinds on invalid constraints.',
        },
        {
          id: 'bt-mcq-2',
          question: 'What is the number of distinct subsets generated for an input array of size n?',
          options: ['n^2', 'n!', '2^n', 'log n'],
          correctIndex: 2,
          explanation: 'Each of the n elements has two binary choices (include or exclude), producing 2^n subsets.',
        },
        {
          id: 'bt-mcq-3',
          question: 'Why is `res.add(new ArrayList<>(cur))` mandatory instead of `res.add(cur)` in Java backtracking?',
          options: [
            'To improve runtime speed',
            'Because `cur` is mutated on backtrack, so without copying every saved list becomes empty',
            'Java forbids List<List<Integer>> references',
            'To sort the elements automatically',
          ],
          correctIndex: 1,
          explanation: 'Storing the live reference causes subsequent `cur.remove(...)` steps to wipe out previously recorded answers.',
        },
        {
          id: 'bt-mcq-4',
          question: 'What is the worst-case time complexity of generating all Permutations of length n?',
          options: ['O(2^n)', 'O(n * n!)', 'O(n^2)', 'O(n log n)'],
          correctIndex: 1,
          explanation: 'There are n! permutations and copying each takes O(n).',
        },
        {
          id: 'bt-mcq-5',
          question: 'Which expression uniquely identifies the anti-diagonal `/` of chessboard cell `(row, col)` in N-Queens?',
          options: ['row * col', 'row + col', 'row / (col + 1)', 'Math.max(row, col)'],
          correctIndex: 1,
          explanation: 'Every cell along an anti-diagonal shares the exact same constant `row + col`.',
        },
      ],
      conceptual: [
        {
          id: 'bt-con-1',
          question: 'Explain why Subsets uses a `start` index parameter while Permutations uses a `used[]` array.',
          answer: 'In Subsets order doesn’t matter, so picking index `i` restricts future picks to `>= i + 1` (avoiding `[1,2]` and `[2,1]` duplicates). In Permutations order matters, so any unused index across the entire array can come next.',
        },
        {
          id: 'bt-con-2',
          question: 'Why is Sudoku backtracking much faster in practice than the `9^81` theoretical upper bound?',
          answer: 'Each empty cell typically allows only 1–3 digits after checking row, col, and 3×3 constraints, pruning almost all invalid subtrees at shallow depth.',
        },
        {
          id: 'bt-con-3',
          question: 'How does grid Word Search mark visited cells without allocating an extra `boolean[][]` matrix?',
          answer: 'Temporarily overwrite `board[r][c] = "#"` before recursing in 4 directions, and restore the original character on backtrack.',
        },
      ],
      coding: [
        {
          id: 'bt-code-1',
          title: 'Generate Parentheses',
          prompt: 'Given `n` pairs of parentheses, generate all well-formed combinations.',
          approach: 'Track `open` and `close` counts; add `(` if `open < n`, add `)` if `close < open`.',
          complexity: 'Catalan C(n) ~ O(4^n / sqrt(n))',
          solutionJava: 'void dfs(int open, int close, int n, StringBuilder sb, List<String> res) {\n    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }\n    if (open < n) { sb.append(\'(\'); dfs(open + 1, close, n, sb, res); sb.deleteCharAt(sb.length() - 1); }\n    if (close < open) { sb.append(\')\'); dfs(open, close + 1, n, sb, res); sb.deleteCharAt(sb.length() - 1); }\n}',
          solutionPython: 'def generate_parenthesis(n: int) -> list[str]:\n    res = []\n    def dfs(open_c: int, close_c: int, cur: list[str]):\n        if len(cur) == 2 * n:\n            res.append("".join(cur)); return\n        if open_c < n: cur.append("("); dfs(open_c + 1, close_c, cur); cur.pop()\n        if close_c < open_c: cur.append(")"); dfs(open_c, close_c + 1, cur); cur.pop()\n    dfs(0, 0, [])\n    return res',
        },
        {
          id: 'bt-code-2',
          title: 'Combination Sum (Reuse Allowed)',
          prompt: 'Given distinct candidates and target, return all unique combinations summing to target (items reusable infinitely).',
          approach: 'Loop `i` from `start` to `candidates.length - 1`; pass `i` (not `i + 1`) so the same candidate can repeat.',
          complexity: 'Time O(N^(T/M))',
          solutionJava: 'void comb(int start, int rem, int[] c, List<Integer> cur, List<List<Integer>> res) {\n    if (rem == 0) { res.add(new ArrayList<>(cur)); return; }\n    for (int i = start; i < c.length; i++) {\n        if (c[i] > rem) continue;\n        cur.add(c[i]); comb(i, rem - c[i], c, cur, res); cur.remove(cur.size() - 1);\n    }\n}',
          solutionPython: 'def combination_sum(cands: list[int], target: int) -> list[list[int]]:\n    res, cur = [], []\n    def dfs(start: int, rem: int):\n        if rem == 0: res.append(cur.copy()); return\n        for i in range(start, len(cands)):\n            if cands[i] <= rem:\n                cur.append(cands[i]); dfs(i, rem - cands[i]); cur.pop()\n    dfs(0, target)\n    return res',
        },
      ],
      revisionSummary: [
        'Backtracking pattern: Choice -> Constraint Prune -> Goal Check -> Undo.',
        'Subsets/Power Set O(2^n); Permutations O(n!); N-Queens O(N!); Sudoku pruned DFS.',
        'Always copy mutable path buffers before saving results.',
      ],
    },
  },

  {
    id: 'two-d-dynamic-programming',
    order: 23,
    title: '2-D Dynamic Programming',
    category: 'Optimization Paradigms',
    subtopics: ['2D State Tables', 'LCS & Edit Distance', 'Grid Paths & Knapsack', 'Matrix Chain & Space Optimization'],
    readingTimeMin: 10,
    visualizerLink: {
      moduleId: 'arrays',
      label: 'Visualize 2D Grid Indexing in 3D',
    },
    diagram: {
      kind: 'dp-2d',
      caption: '2-D Dynamic Programming populates an R×C state grid where `dp[i][j]` combines already-solved smaller prefixes, coordinates, or capacities.',
    },
    definition:
      '2-D Dynamic Programming uses a two-dimensional table (`dp[i][j]`) to cache subproblems defined by TWO varying state dimensions—such as two string prefixes (`str1[0..i]`, `str2[0..j]`), grid coordinates `(row, col)`, items × capacity `(i, w)`, or interval sub-ranges `[i..j]`.',
    whyUse: [
      'Solves string comparison problems (Longest Common Subsequence, Edit Distance / Levenshtein) cleanly in O(m * n).',
      'Models 2D grid navigation (Unique Paths, Minimum Path Sum) and resource allocation (0/1 & Unbounded Knapsack).',
      'Handles interval DP problems like Matrix Chain Multiplication in O(n³).',
    ],
    stepByStep: [
      'Table Initialization: size `new int[m + 1][n + 1]` (1 extra sentinel row/col) so empty prefix base cases `dp[0][*]` and `dp[*][0]` work without out-of-bounds checks.',
      'Construct Recurrence Relation: express `dp[i][j]` strictly from previously computed neighbors (`dp[i-1][j]`, `dp[i][j-1]`, or `dp[i-1][j-1]`).',
      'Loop Order: fill row-by-row (or diagonal length-by-length for Matrix Chain Multiplication).',
      'Backtracking Solution Path: once `dp[m][n]` is complete, trace backwards through the grid to reconstruct the actual LCS string or chosen Knapsack items.',
      'Space Optimization: whenever row `i` depends only on row `i - 1`, collapse the 2D `O(m * n)` table into a single 1D `O(n)` row!',
    ],
    types: [
      {
        name: 'Two-Sequence DP (LCS / Edit Distance)',
        description: 'Dimensions `(i, j)` represent prefixes of length `i` in `str1` and length `j` in `str2`.',
      },
      {
        name: 'Grid / Matrix Path DP',
        description: 'Dimensions `(r, c)` accumulate path counts or costs moving right/down from `(0, 0)` to `(m-1, n-1)`.',
      },
      {
        name: 'Item × Capacity DP (2-D Knapsack)',
        description: 'Dimensions `(i, w)` track best value using first `i` items within weight limit `w`.',
      },
      {
        name: 'Interval DP (Matrix Chain Multiplication)',
        description: 'Dimensions `[i..j]` try every split point `k` between `i` and `j` to minimize multiplication cost.',
      },
    ],
    operations: [
      {
        name: 'Longest Common Subsequence (LCS)',
        syntax: 'dp[i][j] = 1 + dp[i-1][j-1] (match)',
        description: 'Longest shared subsequence between length-m and length-n strings.',
        complexity: 'O(m * n)',
      },
      {
        name: 'Edit Distance (Levenshtein)',
        syntax: '1 + min(ins, del, rep)',
        description: 'Min insert/delete/replace edits converting word1 to word2.',
        complexity: 'O(m * n)',
      },
      {
        name: 'Matrix Chain Multiplication',
        syntax: 'dp[i][k] + dp[k+1][j] + cost',
        description: 'Optimal parenthesization minimizing scalar multiplications.',
        complexity: 'O(n³)',
      },
      {
        name: '2-D Knapsack',
        syntax: 'max(dp[i-1][w], dp[i-1][w-wt]+val)',
        description: 'Max value achievable for N items and capacity W.',
        complexity: 'O(n * W)',
      },
      {
        name: 'Unique Paths in Grid',
        syntax: 'dp[i][j] = dp[i-1][j] + dp[i][j-1]',
        description: 'Count routes from top-left to bottom-right moving right/down.',
        complexity: 'O(m * n)',
      },
    ],
    patterns: [
      {
        name: '1. Longest Common Subsequence (LCS)',
        useCase: 'Compare two sequences in O(m * n) time.',
        explanation: 'If `str1[i-1] == str2[j-1]`, extend diagonal match `1 + dp[i-1][j-1]`; otherwise take `max(dp[i-1][j], dp[i][j-1])`.',
        complexity: 'Time O(m * n) · Space O(m * n) or O(min(m, n))',
        codeJava: `public int lcs(String str1, String str2) {
    int m = str1.length(), n = str2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (str1.charAt(i - 1) == str2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
        codePython: `def lcs(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if s1[i - 1] == s2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      },
      {
        name: '2. Unique Paths in a Grid & 1-D Space Optimization',
        useCase: 'Count distinct right/down grid routes from top-left to bottom-right.',
        explanation: 'First row & first column each have 1 unique path (`dp[i][j] = 1`). All interior cells equal `top + left`. With 1-D compression, `dp[j] += dp[j - 1]` shrinks memory from O(m * n) to O(n).',
        complexity: 'Time O(m * n) · Space O(m * n) → O(n)',
        codeJava: `public int uniquePaths(int m, int n) {
    int[][] dp = new int[m][n];
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (i == 0 || j == 0) dp[i][j] = 1;
            else dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
        }
    }
    return dp[m - 1][n - 1];
}`,
        codePython: `def unique_paths_opt(m: int, n: int) -> int:
    dp = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]
    return dp[-1]`,
      },
      {
        name: '3. Matrix Chain Multiplication Recurrence',
        useCase: 'Find minimum scalar multiplications to multiply a chain of matrices.',
        explanation: 'Split chain `[i..j]` at every midpoint `k` (`i <= k < j`) and minimize left cost + right cost + merge dimensions `dims[i-1] * dims[k] * dims[j]`.',
        complexity: 'Time O(n³) · Space O(n²)',
        codeJava: `// dp[i][j] = min over k in [i..j-1] of:
// dp[i][k] + dp[k + 1][j] + (dimensions[i - 1] * dimensions[k] * dimensions[j])`,
        codePython: `# dp[i][j] = min(dp[i][k] + dp[k + 1][j] + dims[i - 1] * dims[k] * dims[j] for k in range(i, j))`,
      },
    ],
    realWorldExamples: [
      'Git line-by-line file diffing & DNA sequence alignment (LCS / Edit Distance).',
      'Spell-check auto-correction suggestions via Levenshtein distance.',
      'Query optimizer join-order planning (Matrix Chain Multiplication analog).',
    ],
    advantages: [
      'Captures multi-parameter state dependencies cleanly in an easy-to-trace grid.',
      'Rolling 1D row optimization frequently preserves speed while slashing memory to O(n).',
    ],
    disadvantages: [
      'Allocating full 2D tables can hit memory limits for very large `m, n` (> 10,000) unless space-optimized.',
    ],
    complexity: {
      best: 'O(m · n)',
      average: 'O(m · n) · O(n³) Matrix Chain',
      worst: 'O(m · n) or O(n · W)',
      space: 'O(m · n) · O(n) 1-D optimized',
      note: 'Remember to save `dp[i - 1][j - 1]` in a temporary variable `prevDiag` before overwriting when space-optimizing LCS or Edit Distance to 1D.',
    },
    javaCode: [
      'public class TwoDimDpDemo {',
      '    public static int editDistance(String a, String b) {',
      '        int m = a.length(), n = b.length();',
      '        int[][] dp = new int[m + 1][n + 1];',
      '        for (int i = 0; i <= m; i++) dp[i][0] = i;',
      '        for (int j = 0; j <= n; j++) dp[0][j] = j;',
      '        for (int i = 1; i <= m; i++) {',
      '            for (int j = 1; j <= n; j++) {',
      '                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];',
      '                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));',
      '            }',
      '        }',
      '        return dp[m][n];',
      '    }',
      '}',
    ],
    pythonCode: [
      'def edit_distance(a: str, b: str) -> int:',
      '    m, n = len(a), len(b)',
      '    dp = [[0] * (n + 1) for _ in range(m + 1)]',
      '    for i in range(m + 1): dp[i][0] = i',
      '    for j in range(n + 1): dp[0][j] = j',
      '    for i in range(1, m + 1):',
      '        for j in range(1, n + 1):',
      '            if a[i - 1] == b[j - 1]:',
      '                dp[i][j] = dp[i - 1][j - 1]',
      '            else:',
      '                dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])',
      '    return dp[m][n]',
    ],
    interviewQuestions: [
      {
        question: 'In Edit Distance, what do `dp[i-1][j]`, `dp[i][j-1]`, and `dp[i-1][j-1]` physically represent?',
        keyInsight: 'Delete `a[i-1]` (`dp[i-1][j]`), Insert `b[j-1]` (`dp[i][j-1]`), or Replace `a[i-1]` with `b[j-1]` (`dp[i-1][j-1]`).',
      },
      {
        question: 'Why does Matrix Chain Multiplication iterate by increasing sub-chain LENGTH rather than standard `i, j` row-by-row order?',
        keyInsight: 'Because `dp[i][j]` reads `dp[i][k]` (same row left) and `dp[k+1][j]` (lower row below), solving shorter intervals before longer ones ensures both dependencies are ready.',
      },
      {
        question: 'How do you reconstruct the actual Longest Common Subsequence string after filling the DP table?',
        keyInsight: 'Backtrack from `(m, n)`: if `str1[i-1] == str2[j-1]`, prepend char and move diagonally `(i-1, j-1)`; otherwise step toward the larger of `dp[i-1][j]` or `dp[i][j-1]`.',
      },
    ],
    importantPoints: [
      'Add `+1` padding (`[m+1][n+1]`) in string and knapsack tables so index `0` cleanly represents empty prefix/zero items.',
      'Space optimize from O(m * n) to O(n) using a 1-D rolling array whenever only the current and previous rows are read.',
      'Matrix Chain Multiplication runs in O(n³) across O(n²) intervals with O(n) split points `k`.',
    ],
    practice: {
      mcqs: [
        {
          id: 'dp2d-mcq-1',
          question: 'When `str1[i-1] == str2[j-1]` in Longest Common Subsequence (LCS), what is `dp[i][j]`?',
          options: ['max(dp[i-1][j], dp[i][j-1])', '1 + dp[i-1][j-1]', 'dp[i-1][j] + dp[i][j-1]', '1'],
          correctIndex: 1,
          explanation: 'Matching characters extend the longest common subsequence of both shortened prefixes by 1.',
        },
        {
          id: 'dp2d-mcq-2',
          question: 'What is the time complexity of Matrix Chain Multiplication for n matrices?',
          options: ['O(n)', 'O(n^2)', 'O(n^3)', 'O(2^n)'],
          correctIndex: 2,
          explanation: 'There are O(n^2) sub-ranges `[i..j]`, each testing up to `n` split indices `k`.',
        },
        {
          id: 'dp2d-mcq-3',
          question: 'How much space is needed after optimizing a 2-D `m × n` DP table that only reads the previous row?',
          options: ['O(1)', 'O(n) or O(m) 1-D array', 'O(m * n * 2)', 'O(n^2)'],
          correctIndex: 1,
          explanation: 'You only maintain a single 1-D array representing the rolling row state.',
        },
        {
          id: 'dp2d-mcq-4',
          question: 'In Edit Distance base cases, what should `dp[i][0]` be initialized to?',
          options: ['0', '1', 'i (deleting i characters)', 'infinity'],
          correctIndex: 2,
          explanation: 'Converting a length-`i` prefix to an empty string requires `i` deletions.',
        },
        {
          id: 'dp2d-mcq-5',
          question: 'Which problems typically require 2-D DP instead of 1-D DP?',
          options: [
            'Fibonacci sequence',
            'Maximum element in an array',
            'LCS, Edit Distance, 0/1 Knapsack, and Matrix Chain Multiplication',
            'Array reversal',
          ],
          correctIndex: 2,
          explanation: 'Each depends on two varying parameters (two string indices, item + capacity, or `[i..j]` bounds).',
        },
      ],
      conceptual: [
        {
          id: 'dp2d-con-1',
          question: 'Why does Unique Paths initialize the entire row `0` and column `0` to `1`?',
          answer: 'When you can only move right or down, there is exactly one straight path to reach any cell along the top border or left border.',
        },
        {
          id: 'dp2d-con-2',
          question: 'What is the difference between Longest Common Subsequence (LCS) and Longest Common Substring?',
          answer: 'In Subsequence, mismatches keep the best prior result `max(dp[i-1][j], dp[i][j-1])`. In Substring (contiguous), mismatches immediately reset `dp[i][j] = 0`.',
        },
        {
          id: 'dp2d-con-3',
          question: 'How do you ensure `dp[i - 1][j - 1]` isn’t lost when compressing LCS/Edit Distance into a 1-D array?',
          answer: 'Save the old `dp[j]` value in `prevDiag` right before updating `dp[j]` so the next column `j + 1` still sees the true `(i-1, j)` diagonal value.',
        },
      ],
      coding: [
        {
          id: 'dp2d-code-1',
          title: 'Minimum Path Sum in Grid',
          prompt: 'Given an `m × n` grid of non-negative costs, find a path from `(0, 0)` to `(m-1, n-1)` minimizing sum (move right/down only).',
          approach: 'Update `dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])`.',
          complexity: 'Time O(m * n), Space O(n) rolling',
          solutionJava: 'int m = g.length, n = g[0].length;\nint[] dp = new int[n];\ndp[0] = g[0][0];\nfor (int c = 1; c < n; c++) dp[c] = dp[c - 1] + g[0][c];\nfor (int r = 1; r < m; r++) {\n    dp[0] += g[r][0];\n    for (int c = 1; c < n; c++) dp[c] = g[r][c] + Math.min(dp[c], dp[c - 1]);\n}\nreturn dp[n - 1];',
          solutionPython: 'def min_path_sum(g: list[list[int]]) -> int:\n    m, n = len(g), len(g[0])\n    dp = [g[0][0]] * n\n    for c in range(1, n): dp[c] = dp[c - 1] + g[0][c]\n    for r in range(1, m):\n        dp[0] += g[r][0]\n        for c in range(1, n): dp[c] = g[r][c] + min(dp[c], dp[c - 1])\n    return dp[-1]',
        },
        {
          id: 'dp2d-code-2',
          title: 'Longest Common Substring Length',
          prompt: 'Find the length of the longest contiguous substring common to strings a and b.',
          approach: 'If `a[i-1] == b[j-1]`, `dp[i][j] = 1 + dp[i-1][j-1]`, else `0`. Track global `best`.',
          complexity: 'Time O(m * n), Space O(m * n)',
          solutionJava: 'int m = a.length(), n = b.length(), best = 0;\nint[][] dp = new int[m + 1][n + 1];\nfor (int i = 1; i <= m; i++)\n    for (int j = 1; j <= n; j++)\n        if (a.charAt(i - 1) == b.charAt(j - 1)) {\n            dp[i][j] = 1 + dp[i - 1][j - 1];\n            best = Math.max(best, dp[i][j]);\n        }\nreturn best;',
          solutionPython: 'def longest_common_substring(a: str, b: str) -> int:\n    m, n, best = len(a), len(b), 0\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = 1 + dp[i - 1][j - 1]\n                best = max(best, dp[i][j])\n    return best',
        },
      ],
      revisionSummary: [
        '2-D DP models two state variables: two prefixes, grid `(r, c)`, item + weight, or interval `[i..j]`.',
        'LCS & Edit Distance run in O(m * n); Matrix Chain Multiplication runs in O(n³).',
        'Compress 2-D tables to 1-D O(n) arrays whenever transitions only reference the prior row.',
      ],
    },
  },

  {
    id: 'bit-manipulation',
    order: 24,
    title: 'Bit Manipulation',
    category: 'Core Techniques',
    subtopics: ['AND / OR / XOR / NOT', 'Left & Right Shifts', 'Odd/Even & Power of 2', 'Counting Set Bits'],
    readingTimeMin: 7,
    visualizerLink: {
      moduleId: 'arrays',
      label: 'Visualize Memory Registers in 3D',
    },
    diagram: {
      kind: 'bit-manipulation',
      caption: 'Bitwise operators manipulate individual 0/1 binary bits directly in single CPU clock cycles O(1).',
    },
    definition:
      'Bit Manipulation directly inspects and modifies individual binary digits (`0`s and `1`s) inside integers using hardware bitwise operators (`&`, `|`, `^`, `~`, `<<`, `>>`). Because CPUs execute bitwise logic directly at the register level, bit tricks replace division, modulo, subset bitmasks, and duplicate cancellation in O(1) time.',
    whyUse: [
      'Executes bit tests, parity checks (`n & 1`), power-of-two checks (`(n & (n - 1)) == 0`), and ×2/÷2 shifts in O(1).',
      'Encodes subsets compactly inside integer bitmasks (`1 << n` subsets with 0 heap allocations).',
      'Cancels paired duplicates instantly via XOR (`x ^ x == 0`, `x ^ 0 == x`).',
    ],
    stepByStep: [
      'Even / Odd Check: inspect the least significant bit with `(n & 1) == 0` (even) or `(n & 1) == 1` (odd).',
      'Read bit `k`: `(n >> k) & 1` shifts bit `k` to position 0 and masks it.',
      'Set bit `k`: `n | (1 << k)`; Clear bit `k`: `n & ~(1 << k)`; Toggle bit `k`: `n ^ (1 << k)`.',
      'Clear lowest set bit: `n & (n - 1)` strips the rightmost `1`—letting us check Power of Two (`n > 0 && (n & (n - 1)) == 0`) in O(1) and count set bits in O(set bits)!',
      'Multiply/Divide by 2^k: left shift `a << k` multiplies by 2^k; right shift `a >> k` divides by 2^k (for non-negative integers).',
    ],
    types: [
      { name: 'Bitwise AND (&)', description: 'Returns 1 ONLY if both aligned bits are 1 (`a & b`); used for masking & odd/even checks.' },
      { name: 'Bitwise OR (|)', description: 'Returns 1 if AT LEAST ONE aligned bit is 1 (`a | b`); used for setting flag bits.' },
      { name: 'Bitwise XOR (^)', description: 'Returns 1 if aligned bits DIFFER (`a ^ b`); self-inverse (`a ^ a == 0`).' },
      { name: 'Bitwise NOT (~) & Shifts (<<, >>)', description: '`~a` flips every bit; `a << n` shifts left (× 2^n); `a >> n` shifts right (÷ 2^n).' },
    ],
    operations: [
      {
        name: 'Bitwise AND',
        syntax: 'a & b',
        description: 'Returns 1 if both bits are 1.',
        complexity: 'O(1)',
      },
      {
        name: 'Bitwise OR',
        syntax: 'a | b',
        description: 'Returns 1 if at least one bit is 1.',
        complexity: 'O(1)',
      },
      {
        name: 'Bitwise XOR',
        syntax: 'a ^ b',
        description: 'Returns 1 if bits are different.',
        complexity: 'O(1)',
      },
      {
        name: 'Bitwise NOT',
        syntax: '~a',
        description: 'Inverts every bit (`0 <-> 1`).',
        complexity: 'O(1)',
      },
      {
        name: 'Left Shift / Right Shift',
        syntax: 'a << n  /  a >> n',
        description: 'Shifts bits left (multiplies by 2^n) or right (divides by 2^n).',
        complexity: 'O(1)',
      },
      {
        name: 'Count Set Bits / Power of Two',
        syntax: 'n & (n - 1)',
        description: 'Strips lowest set 1-bit; checks power of two when `n > 0 && (n & (n - 1)) == 0`.',
        complexity: 'O(1) Power of 2 · O(bits) Count',
      },
    ],
    patterns: [
      {
        name: '1. Odd/Even, Power of Two & Single Number (XOR)',
        useCase: 'Constant-time math, duplicate elimination, and low-level bit flag operations.',
        explanation: 'All standard bitwise checks execute directly on CPU registers without branching or allocations.',
        complexity: 'Time O(1) · Space O(1)',
        codeJava: `boolean isEven(int n) { return (n & 1) == 0; }
boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }
int countSetBits(int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1); // Brian Kernighan's trick clears lowest set bit
        count++;
    }
    return count;
}`,
        codePython: `def is_even(n: int) -> bool:
    return (n & 1) == 0

def is_power_of_two(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0

def count_set_bits(n: int) -> int:
    count = 0
    while n:
        n &= (n - 1)
        count += 1
    return count`,
      },
    ],
    realWorldExamples: [
      'Unix file permission masks (`CHMOD 0755`: read=4, write=2, exec=1 combined with `|`).',
      'Bloom filters, parity error-detection, graphics RGBA channel bit packing.',
      'Competitive programming DP bitmasks (`dp[mask]`) tracking visited subsets up to `N = 20`.',
    ],
    advantages: [
      'Fastest O(1) CPU instructions with minimal memory footprint (32 or 64 booleans inside one integer).',
      'XOR cancels paired items cleanly without HashSet memory.',
    ],
    disadvantages: [
      'Can hurt readability if bit tricks are unlabeled; watch Java signed `>>` vs unsigned `>>>` right shift and operator precedence (`&` binds looser than `==`!).',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(1) bitwise op · O(number of bits) set-bit count',
      worst: 'O(1) fixed-width int (32/64 bits)',
      space: 'O(1)',
      note: 'In Java/C++, ALWAYS wrap `(n & 1) == 0` in parentheses because `==` has higher operator precedence than `&`!',
    },
    javaCode: [
      'public class BitManipulationDemo {',
      '    public static boolean isOdd(int n) { return (n & 1) == 1; }',
      '    public static int singleNumber(int[] nums) {',
      '        int xor = 0;',
      '        for (int x : nums) xor ^= x;',
      '        return xor;',
      '    }',
      '    public static int missingNumber(int[] nums) {',
      '        int xor = nums.length;',
      '        for (int i = 0; i < nums.length; i++) xor ^= i ^ nums[i];',
      '        return xor;',
      '    }',
      '}',
    ],
    pythonCode: [
      'def is_odd(n: int) -> bool:',
      '    return (n & 1) == 1',
      '',
      'def single_number(nums: list[int]) -> int:',
      '    ans = 0',
      '    for x in nums:',
      '        ans ^= x',
      '    return ans',
      '',
      'def missing_number(nums: list[int]) -> int:',
      '    ans = len(nums)',
      '    for i, x in enumerate(nums):',
      '        ans ^= i ^ x',
      '    return ans',
    ],
    interviewQuestions: [
      {
        question: 'Why does `(n & (n - 1)) == 0` test whether a positive integer `n` is a Power of Two?',
        keyInsight: 'A power of two has exactly one `1` bit (`1000...0`). Subtracting `1` turns that bit to `0` and all lower bits to `1` (`0111...1`), so ANDing them leaves `0`. Remember to require `n > 0` first!',
      },
      {
        question: 'What is the difference between `>>` and `>>>` in Java?',
        keyInsight: '`>>` is Arithmetic Right Shift (fills leftmost bits with the sign bit, preserving negative values); `>>>` is Logical/Unsigned Right Shift (always fills leftmost bits with `0`).',
      },
      {
        question: 'How can you find the sole non-repeating number when every other number appears TWICE in O(1) space?',
        keyInsight: 'XOR all elements together. Because XOR is commutative/associative and `a ^ a == 0` while `a ^ 0 == a`, all duplicates cancel out leaving the unique element.',
      },
    ],
    importantPoints: [
      'Check Odd/Even in O(1): `(n & 1) == 0` (Even), `(n & 1) == 1` (Odd).',
      'Shift rules: `a << n` = `a * 2^n`, `a >> n` = `floor(a / 2^n)` for non-negative integers.',
      'Operator precedence trap: write `(n & 1) == 0`, NEVER `n & 1 == 0` in Java/C++.',
    ],
    practice: {
      mcqs: [
        {
          id: 'bit-mcq-1',
          question: 'Which expression checks whether integer `n` is ODD using bitwise operators?',
          options: ['(n | 1) == 0', '(n & 1) == 1', '(n ^ 1) == 0', '~n == 1'],
          correctIndex: 1,
          explanation: 'The least significant bit is 1 iff the integer is odd.',
        },
        {
          id: 'bit-mcq-2',
          question: 'What is the result of `5 << 2` in decimal?',
          options: ['10', '20', '1', '7'],
          correctIndex: 1,
          explanation: 'Left shifting by 2 multiplies by 2² = 4: 5 * 4 = 20.',
        },
        {
          id: 'bit-mcq-3',
          question: 'Which formula clears the rightmost set `1` bit of integer `n`?',
          options: ['n & 1', 'n ^ n', 'n & (n - 1)', 'n | (n + 1)'],
          correctIndex: 2,
          explanation: 'Brian Kernighan’s identity `n & (n - 1)` strips the lowest 1-bit cleanly.',
        },
        {
          id: 'bit-mcq-4',
          question: 'What does `x ^ x` always evaluate to?',
          options: ['x', '1', '0', '-1'],
          correctIndex: 2,
          explanation: 'Identical bits always produce 0 under XOR.',
        },
        {
          id: 'bit-mcq-5',
          question: 'Which condition accurately checks if `n` is a Power of Two?',
          options: [
            '(n & 1) == 0',
            'n > 0 && (n & (n - 1)) == 0',
            'n % 4 == 0',
            '(n | (n - 1)) == 0',
          ],
          correctIndex: 1,
          explanation: 'Positive powers of two contain a single `1` bit, so clearing it leaves 0 (and `n > 0` excludes `0` and negatives).',
        },
      ],
      conceptual: [
        {
          id: 'bit-con-1',
          question: 'How can you generate all `2^n` subsets of a small array iteratively using Bit Manipulation?',
          answer: 'Loop `mask` from `0` to `(1 << n) - 1`. Element `i` belongs in the subset iff `(mask & (1 << i)) != 0`.',
        },
        {
          id: 'bit-con-2',
          question: 'Why does `countSetBits` using `n &= (n - 1)` outperform looping all 32 bit shifts on sparse numbers?',
          answer: 'The while loop executes strictly once per `1` bit in `n`, so a 32-bit number with two set bits finishes in 2 iterations instead of 32.',
        },
        {
          id: 'bit-con-3',
          question: 'Explain why `~5` produces `-6` in 32-bit Two’s Complement arithmetic.',
          answer: 'In Two’s Complement representation, inverting all bits satisfies `~x == -(x + 1)`, so `~5 = -6`.',
        },
      ],
      coding: [
        {
          id: 'bit-code-1',
          title: 'Counting Bits (0 to n)',
          prompt: 'Return an array `ans` of length `n + 1` where `ans[i]` is the count of 1s in binary `i`.',
          approach: 'DP relation: `ans[i] = ans[i >> 1] + (i & 1)` runs in O(n) total!',
          complexity: 'Time O(n), Space O(n)',
          solutionJava: 'int[] ans = new int[n + 1];\nfor (int i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);\nreturn ans;',
          solutionPython: 'def count_bits(n: int) -> list[int]:\n    ans = [0] * (n + 1)\n    for i in range(1, n + 1):\n        ans[i] = ans[i >> 1] + (i & 1)\n    return ans',
        },
        {
          id: 'bit-code-2',
          title: 'Subsets via Bitmasking',
          prompt: 'Return all `2^n` subsets of distinct integers `nums` without recursion.',
          approach: 'Iterate `mask` from `0` to `(1 << n) - 1`; include `nums[i]` whenever bit `i` of `mask` is 1.',
          complexity: 'Time O(n * 2^n), Space O(1) aux',
          solutionJava: 'List<List<Integer>> res = new ArrayList<>();\nint n = nums.length;\nfor (int mask = 0; mask < (1 << n); mask++) {\n    List<Integer> sub = new ArrayList<>();\n    for (int i = 0; i < n; i++) if ((mask & (1 << i)) != 0) sub.add(nums[i]);\n    res.add(sub);\n}\nreturn res;',
          solutionPython: 'def subsets_bitmask(nums: list[int]) -> list[list[int]]:\n    n = len(nums)\n    return [[nums[i] for i in range(n) if mask & (1 << i)] for mask in range(1 << n)]',
        },
      ],
      revisionSummary: [
        'Operators: `&` (AND), `|` (OR), `^` (XOR), `~` (NOT), `<<` (×2^n), `>>` (÷2^n).',
        'Odd/Even: `(n & 1)`; Power of Two: `n > 0 && (n & (n - 1)) == 0`.',
        'XOR cancels paired duplicates cleanly (`a ^ a == 0`) in O(1) extra space.',
      ],
    },
  },
];
