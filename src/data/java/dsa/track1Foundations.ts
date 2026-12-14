import type { JavaDsaChapter } from '../../../types/javaDsa';

export const JAVA_DSA_TRACK1_CHAPTERS: JavaDsaChapter[] = [
  {
    id: 'dsa-ch01-time-complexity',
    order: 1,
    track: 'foundations',
    title: 'Chapter 1: Time Complexity',
    shortTitle: 'Time Complexity',
    estimatedMinutes: 25,
    overview:
      'Analyze how algorithm operations scale with input size using Big-O, Big-Omega, Big-Theta, loop summations, recurrence trees, and all 25 classic time-complexity patterns.',
    subtopics: [
      'Growth Rate & Input Size (n, V, E)',
      'Big-O, Big-Omega & Big-Theta',
      'Best, Average & Worst Case',
      'Sequential, Nested & Dependent Loops',
      'Recurrence Relations & Recursion Trees',
      'All 25 Time-Complexity Patterns',
    ],
    sections: [
      {
        id: 'growth-and-notations',
        title: '1.1 Growth Rate & Asymptotic Notations',
        summary: 'Time complexity measures how work grows as n grows, not wall-clock seconds.',
        paragraphs: [
          'Time complexity answers: if input size n becomes very large, how fast does the number of operations grow? An O(n) algorithm at n = 1,000,000 takes ~10^6 operations, whereas an O(n^2) algorithm takes ~10^12 operations.',
          'Always track every independent input size cleanly: array length n, string length n, matrix rows × cols (n × m), or graph vertices V and edges E. Complexities can combine multiple inputs such as O(n + m), O(nm), or O(n log m).',
        ],
        table: {
          caption: 'Asymptotic Notations (Example: T(n) = 3n + 5)',
          headers: ['Notation', 'Name', 'Meaning', 'Memory Hook', 'Check on T(n) = 3n + 5'],
          rows: [
            ['O', 'Big-O', 'Asymptotic Upper Bound (grows at most as fast)', 'Ceiling', '3n + 5 <= 4n for n >= 5 -> O(n)'],
            ['Ω', 'Big-Omega', 'Asymptotic Lower Bound (grows at least as fast)', 'Floor', '3n + 5 >= 3n for all n >= 0 -> Ω(n)'],
            ['Θ', 'Big-Theta', 'Tight Sandwiched Bound (upper & lower match)', 'Tight Trap', '3n <= 3n + 5 <= 4n -> Θ(n)'],
          ],
        },
        callout: {
          label: 'Interview Rule',
          text: 'Big-O means upper bound—it does not literally mean "worst case." Still, unless asked otherwise, interviewers expect worst-case Big-O.',
        },
      },
      {
        id: 'cases-and-loops',
        title: '1.2 Best / Average / Worst Case & Loop Analysis Rules',
        summary: 'Drop constants and lower-order terms; add sequential work, multiply independent nested loops, and write summations for dependent loops.',
        paragraphs: [
          'In Linear Search over [10, 20, 30, 40, 50]: finding 10 is Best Case O(1); finding 50 is Worst Case O(n); inspecting roughly n/2 elements on average is O(n) after dropping constants.',
          'For mutually exclusive if/else branches, only one branch executes—take max(branch1, branch2) for worst case rather than adding them. Always include the cost of functions called inside a loop body (e.g., binarySearch inside an n-loop gives O(n log n)).',
        ],
        table: {
          caption: 'Growth Order & Key Summation Formulas',
          headers: ['Complexity / Formula', 'Name / Series', 'Key Intuition', 'Typical Example'],
          rows: [
            ['O(1) < O(log n) < O(√n) < O(n)', 'Sub-linear to Linear', 'Constants & log bases cancel out', 'Array index, binary search, prime check'],
            ['O(n log n) < O(n²) < O(n³) < O(2^n) < O(n!)', 'Super-linear to Factorial', 'Keep only the highest-order term', 'Merge sort, double loop, subsets, permutations'],
            ['1 + 2 + ... + n = n(n + 1) / 2', 'Natural Numbers Sum', 'Triangular dependent loop (j <= i)', 'O(n²)'],
            ['1² + 2² + ... + n² = O(n³)', 'Sum of Squares', 'Inner loop runs i² times', 'O(n³)'],
            ['n + n/2 + n/4 + ... < 2n', 'Geometric Series', 'Shrinking inner work halved each step', 'O(n) — NOT O(n log n)'],
            ['n(1 + 1/2 + 1/3 + ... + 1/n)', 'Harmonic Series', 'j += i inside i = 1..n', 'O(n log n)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Iterative Recognition Demo (Constant, Linear, Log, Sqrt, Harmonic)',
            code: `public class Main {
    public static void main(String[] args) {
        int n = 16;

        // O(1) Constant
        int[] arr = {4, 8, 15, 16, 23, 42};
        System.out.println("O(1) access: " + arr[3]);

        // O(log n) Multiplicative growth (base drops out)
        int logOps = 0;
        for (int i = 1; i <= n; i *= 2) logOps++;
        System.out.println("O(log n) steps for n=" + n + ": " + logOps);

        // O(sqrt(n)) Square-root loop
        int sqrtOps = 0;
        for (int i = 1; i * i <= n; i++) sqrtOps++;
        System.out.println("O(sqrt(n)) steps for n=" + n + ": " + sqrtOps);

        // O(n log n) Harmonic series (j += i)
        int harmOps = 0;
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= n; j += i) harmOps++;
        }
        System.out.println("O(n log n) harmonic ops for n=" + n + ": " + harmOps);
    }
}`,
            expectedOutput: `O(1) access: 16
O(log n) steps for n=16: 5
O(sqrt(n)) steps for n=16: 4
O(n log n) harmonic ops for n=16: 54`,
          },
        ],
      },
      {
        id: 'recurrences-and-trees',
        title: '1.3 Recurrence Relations, Recursion Trees & Quick Interview Map',
        summary: 'For recursion, count total work across ALL nodes/states in the recursion tree, not just maximum depth.',
        paragraphs: [
          'Two core methods solve recurrences: (1) Expansion / Substitution—repeatedly substitute T(n) until reaching the base case, and (2) Recursion Tree—sum work per level across all active branches.',
          'In Fibonacci recursion T(n) = T(n-1) + T(n-2) + O(1), tree depth is O(n), but exponential branching produces Θ(φ^n) calls where φ ≈ 1.618, written in interviews as O(2^n).',
        ],
        asciiDiagram: `Merge Sort Recursion Tree: T(n) = 2T(n/2) + O(n)
Level 0:              n                 -> work = n
                   /     \\
Level 1:         n/2     n/2            -> work = n/2 + n/2 = n
                /   \\   /   \\
Level 2:      n/4  n/4 n/4  n/4         -> work = 4 * (n/4) = n
...
Height = log2(n) levels   =>   Total = O(n) * O(log n) = O(n log n)`,
        table: {
          caption: 'Quick Interview Map — Fastest Recognition',
          headers: ['Code / Recurrence Pattern', 'Think Immediately', 'Time Complexity'],
          rows: [
            ['One direct operation / array index', 'Constant work', 'O(1)'],
            ['i++ or i += c until n', 'Linear scan', 'O(n)'],
            ['Two / Three independent nested n loops', 'n × n / n × n × n', 'O(n²) / O(n³)'],
            ['i *= 2 or i /= 2', 'Multiplicative / Repeated halving', 'O(log n)'],
            ['i * i <= n', 'Stop near √n', 'O(√n)'],
            ['Outer n, inner log n', 'Multiply', 'O(n log n)'],
            ['Two nested logarithmic loops', 'Multiply log × log', 'O(log² n)'],
            ['j <= i / j += i', 'Sum 1..n / Harmonic sum', 'O(n²) / O(n log n)'],
            ['n + n/2 + n/4 + ...', 'Geometric shrinking sum', 'O(n)'],
            ['T(n) = T(n-1) + 1 / T(n/2) + 1', 'Linear / Halving recursion', 'O(n) / O(log n)'],
            ['T(n) = 2T(n/2) + 1 / + n', 'Binary tree nodes / Merge Sort', 'O(n) / O(n log n)'],
            ['T(n) = T(n-1) + n', 'Unbalanced Quick Sort (1 + ... + n)', 'O(n²)'],
            ['Fibonacci / Subsets / Permutations', 'Exponential tree / 2^n / n! leaves', 'O(2^n) / O(2^n) / O(n!)'],
            ['Scan graph adjacency lists', 'Visit all vertices + edges', 'O(V + E)'],
          ],
        },
      },
      {
        id: 'twenty-five-patterns',
        title: '1.4 All 25 Time-Complexity Patterns Reference',
        summary: 'Apply summation, halving, harmonic, geometric, and recurrence rules across all 25 classic patterns.',
        paragraphs: [
          'Notice traps like Pattern 10 (shrinking inner loop halves each outer iteration -> O(n), not O(n log n)) and Pattern 17 (i += 2 * i starting at n/2 jumps past n after a single iteration -> O(1) outer loop).',
        ],
        table: {
          caption: '25 Classic Time-Complexity Patterns',
          headers: ['#', 'Code / Recurrence Shape', 'Derivation / Rule', 'Result'],
          rows: [
            ['1', 'for(i=1..n) work()', 'n × O(1)', 'O(n)'],
            ['2', 'for(i=1..n) for(j=1..n) work()', 'n × n independent loops', 'O(n²)'],
            ['3', 'Triple nested 1..n loops', 'n × n × n', 'O(n³)'],
            ['4', 'for(i=1; i<=n; i*=2)', '2^k > n => k ≈ log₂ n', 'O(log n)'],
            ['5', 'for(i=1..n) for(j=1..i)', '1 + 2 + ... + n = n(n+1)/2', 'O(n²)'],
            ['6', 'for(i=n; i>0; i/=2)', 'n / 2^k ≈ 1 => k ≈ log₂ n', 'O(log n)'],
            ['7', 'for(i=1; i<=n; i+=3)', 'n/3 iterations, drop constant', 'O(n)'],
            ['8', 'for(i=1..n; i*=2) for(j=n; j>0; j/=2)', 'log n × log n', 'O(log² n)'],
            ['9', 'for(i=1..n) for(j=n; j>0; j/=2)', 'Outer n × inner log n', 'O(n log n)'],
            ['10', 'for(i=n; i>0; i/=2) for(j=1..i)', 'n + n/2 + n/4 + ... < 2n', 'O(n)'],
            ['11', 'Outer i,j (1..n) + k (1..n) + while(x<k) x*=2', 'n² × Σ log k = n² × Θ(n log n)', 'O(n³ log n)'],
            ['12', 'sum=1; while(sum<=n){ i++; sum+=i; }', 'k(k+1)/2 ≈ n => k ≈ √(2n)', 'O(√n)'],
            ['13', 'for(i=1; i*i <= n; i++)', 'Stops at i² > n => √n steps', 'O(√n)'],
            ['14', 'for(i=1..n) for(j=1..i) for(k=1..11)', '11 × n(n+1)/2', 'O(n²)'],
            ['15', 'for(i=1..n) for(j=1..i²) for(k=1..n/2)', 'n × Σ i² = n × O(n³)', 'O(n⁴)'],
            ['16', 'i=n/2..n, j=1..n/2, k=1..n (k*=2)', '(n/2) × (n/2) × log n', 'O(n² log n)'],
            ['17', 'for(i=n/2; i<=n; i+=2*i) + O(n log n) body', 'n/2 + n = 3n/2 > n => outer runs once', 'O(n log n)'],
            ['18', 'while(n > 1) n /= 2', 'Halved until 1', 'O(log n)'],
            ['19', 'for(i=1..n) for(j=1; j<=n; j+=i)', 'n(1 + 1/2 + ... + 1/n)', 'O(n log n)'],
            ['20', 'fib(n) = fib(n-1) + fib(n-2)', 'Branching exponential tree Θ(φ^n)', 'O(2^n)'],
            ['21', 'Generate all permutations of n items', 'n × (n-1) × ... × 1 leaves', 'O(n!)'],
            ['22', 'sum(n) = n + sum(n-1)', 'T(n) = T(n-1) + O(1)', 'O(n)'],
            ['23', 'factorial(n) = n * factorial(n-1)', 'n -> n-1 -> ... -> 1 chain', 'O(n)'],
            ['24', 'Merge Sort: 2T(n/2) + O(n)', 'log n levels × n work/level', 'O(n log n)'],
            ['25', 'Quick Sort: partition + 2 halves', 'Balanced: O(n log n); Skewed pivot: O(n²)', 'O(n log n) / O(n²)'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Asymptotic notations: Big-O (<= ceiling), Big-Omega (>= floor), Big-Theta (tight bound).',
      'Always drop constants and lower terms; add sequential work, multiply independent loops, sum dependent loops.',
      'Geometric shrinking loops (n + n/2 + n/4 + ...) sum to O(n), while harmonic loops (n/1 + n/2 + ... + n/n) sum to O(n log n).',
      'For recursion, count total work across the entire recursion tree rather than longest path depth.',
    ],
  },
  {
    id: 'dsa-ch02-space-complexity',
    order: 2,
    track: 'foundations',
    title: 'Chapter 2: Space Complexity',
    shortTitle: 'Space Complexity',
    estimatedMinutes: 16,
    overview:
      'Measure Total Space vs Auxiliary Space using the Peak Live Memory rule across arrays, collections, nested loops, and active recursion call stacks.',
    subtopics: [
      'Total Space vs Auxiliary Space',
      'Fixed vs Variable Space',
      'Peak Live Memory Rule',
      'Arrays, Fixed Arrays (O(26)) & Range Arrays (O(k))',
      'Call Stack Depth & Active Frames',
      '19-Row Fast Space Recognition Table',
    ],
    sections: [
      {
        id: 'total-vs-auxiliary',
        title: '2.1 Total vs Auxiliary Space & Fixed vs Variable Memory',
        summary: 'Auxiliary space counts extra memory needed beyond the supplied input; Total space = Input + Auxiliary.',
        paragraphs: [
          'In interviews, "space complexity" almost always refers to auxiliary space (the temporary extra memory your algorithm allocates). Fixed space stays constant regardless of n (O(1)), while variable space scales with n, m, V, or E.',
          'Check every possible allocation: primitives, extra arrays, String/StringBuilder, List/ArrayList, HashSet, HashMap, Stack, Queue, constructed Trees/Graphs, recursion call stack frames, and stored outputs.',
        ],
        flow: {
          title: 'Total Space Breakdown',
          steps: ['Input Space (given parameters)', '+', 'Auxiliary Space (extra structures + stack frames)', '=', 'Total Space'],
          caption: 'Many loop iterations cost Time, not Space, if no new memory accumulates.',
        },
      },
      {
        id: 'peak-live-memory',
        title: '2.2 Most Important Rule — Peak Live Memory',
        summary: 'Space Complexity = Peak extra memory alive AT THE SAME TIME, never total cumulative allocations over loop time.',
        paragraphs: [
          'If a loop runs n times and each iteration creates int[] temp = new int[n] that goes out of scope immediately, previous arrays are not retained simultaneously. Peak live memory is O(n), NOT O(n²).',
          'Independent structures alive at the same time add together: a HashSet<Integer> of size n plus an ArrayList<Integer> of size n takes O(n) + O(n) = O(n), never O(n²). Nested loops without growing allocations still use only O(1) space.',
          'Distinguish fixed-size arrays like new int[26] -> O(1) from range-based frequency arrays like new int[maxValue + 1] -> O(k), because k and n can differ significantly.',
        ],
        codeSnippets: [
          {
            title: 'Peak Live Memory & Fixed vs Variable Space in Java',
            code: `import java.util.HashSet;

public class Main {
    public static void main(String[] args) {
        int n = 5;

        // 1) Reusing local variables across n iterations -> O(1) auxiliary space
        long sum = 0;
        for (int i = 1; i <= n; i++) sum += i;

        // 2) Peak live memory in a loop: only one temp[n] alive per iteration -> O(n), NOT O(n^2)
        for (int i = 0; i < n; i++) {
            int[] temp = new int[n];
            temp[i] = i * 2;
        }

        // 3) Fixed-size alphabet array -> O(26) = O(1)
        int[] freq = new int[26];
        freq['a' - 'a'] = 1;

        // 4) HashSet with d distinct elements -> O(d), worst case O(n)
        HashSet<Integer> seen = new HashSet<>();
        for (int i = 0; i < n; i++) seen.add(i);

        System.out.println("Sum: " + sum + ", Distinct: " + seen.size());
    }
}`,
            expectedOutput: `Sum: 15, Distinct: 5`,
          },
        ],
      },
      {
        id: 'recursion-stack-space',
        title: '2.3 Recursion Call Stack & Active Frames',
        summary: 'Recursive Space = Maximum Active Depth × Space Per Active Frame.',
        paragraphs: [
          'Each active call pushes a stack frame holding parameters, local variables, return address, and execution state. Once a call returns, its stack frame is freed.',
          'Consider naive Fibonacci: fib(n) -> fib(n-1) -> fib(n-2) -> ... -> fib(1). Although O(2^n) total calls happen over time, only one root-to-leaf path is active at once, so space is O(n) while time is O(2^n)!',
        ],
        asciiDiagram: `Fibonacci Space vs Time:
Time  = O(2^n)  (total branches created over full run)
Space = O(n)    (only the deepest active chain sits on the call stack at once)

Active Stack at deepest moment:
[ fib(n) -> fib(n-1) -> fib(n-2) -> ... -> fib(1) ]  (Depth n)`,
        callout: {
          label: '8-Step Space Checklist',
          text: '1) Ignore input if auxiliary is asked. 2) Fixed primitives = O(1). 3) List every array/list/set/map/stack/queue. 4) Take max size of each. 5) Check what is alive together (add, do not multiply). 6) Compute max recursion depth. 7) Multiply depth × per-frame extra space. 8) Keep the dominant term.',
        },
      },
      {
        id: 'fast-space-table',
        title: '2.4 Fast Space Recognition Table (19 Patterns)',
        summary: 'Instant lookup for arrays, collections, trees, graphs, recursion, and backtracking outputs.',
        paragraphs: [
          'When an algorithm generates and stores all combinatorial outputs (all 2^n subsets of average length n/2, or all n! permutations of length n), storing the output costs O(n · 2^n) or O(n · n!).',
        ],
        table: {
          caption: '19-Row Space Complexity Reference',
          headers: ['Pattern', 'Fast Calculation', 'Space'],
          rows: [
            ['Few primitive variables', 'Fixed count', 'O(1)'],
            ['Single loop only', 'Loop variable reused', 'O(1)'],
            ['Nested loops only', 'No growing storage', 'O(1)'],
            ['new int[n]', 'n cells', 'O(n)'],
            ['Two arrays of size n', 'n + n alive together', 'O(n)'],
            ['new int[n][m]', 'n × m cells', 'O(nm)'],
            ['new int[n][n]', 'n² cells', 'O(n²)'],
            ['new int[n][n][n]', 'n³ cells', 'O(n³)'],
            ['new int[26]', 'Fixed constant size', 'O(1)'],
            ['new int[maxVal + 1]', 'Range size k', 'O(k)'],
            ['HashSet with d values', 'd entries (d <= n)', 'O(d)'],
            ['HashMap with n entries', 'n key-value entries', 'O(n)'],
            ['Linear recursion', 'n active stack frames', 'O(n)'],
            ['Halving recursion (e.g., Binary Search)', 'log n active stack frames', 'O(log n)'],
            ['Tree DFS', 'Recursion stack of height h', 'O(h)'],
            ['Tree BFS', 'Queue holds max level width w', 'O(w)'],
            ['Graph DFS', 'visited[] + stack', 'O(V)'],
            ['Adjacency List / Adjacency Matrix', 'V + E / V × V', 'O(V + E) / O(V²)'],
            ['Store all subsets / Store all permutations', 'n × 2^n / n × n!', 'O(n·2^n) / O(n·n!)'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Space complexity = peak extra memory alive simultaneously, not cumulative allocations across loop iterations.',
      'Fixed-size structures like int[26] are O(1); range arrays int[k] are O(k); simultaneous structures add (O(n) + O(n) = O(n)).',
      'Nested loops only cost O(1) space unless they allocate growing structures inside.',
      'Recursive Space = Max Active Stack Depth × Space per frame (Fibonacci uses O(n) space despite O(2^n) time).',
    ],
  },
];
