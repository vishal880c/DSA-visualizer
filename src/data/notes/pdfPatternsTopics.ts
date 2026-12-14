import type { NoteTopic } from '../../types/notes';

export const PDF_PATTERNS_TOPICS: NoteTopic[] = [
  {
    id: 'sliding-window',
    order: 18,
    title: 'Sliding Window Technique',
    category: 'Core Techniques',
    subtopics: ['Fixed-Size Window', 'Variable-Size Window', 'Contiguous Subarrays', 'Substring & Anagram Frequency'],
    readingTimeMin: 8,
    visualizerLink: {
      moduleId: 'arrays',
      label: 'Visualize Array Indices in 3D',
    },
    diagram: {
      kind: 'sliding-window',
      caption: 'A Sliding Window maintains a contiguous range [left..right], reusing prior computation in O(1) per shift instead of recomputing from scratch in O(N²).',
    },
    definition:
      'The Sliding Window technique is used for efficiently processing contiguous subarrays or substrings of a given size or dynamically adjusting window bounds to solve array and string problems. Instead of restarting an inner loop at every index (O(N²)), you slide a window boundary forward—adding the incoming right element and removing the outgoing left element—reducing runtime from O(N²) to O(N).',
    whyUse: [
      'Cuts brute-force nested subarray/substring scans from O(N²) down to linear O(N) time.',
      'Solves fixed-size window aggregates (maximum sum of K consecutive elements, moving averages, fixed-length anagram matching).',
      'Handles dynamic variable-size bounds (longest subarray with sum <= S, longest substring with at most K distinct characters).',
      'Often pairs with a HashMap or fixed frequency array (`int[26]`) to validate window state in O(1).',
    ],
    stepByStep: [
      'Decide whether the problem calls for a Fixed-Size Window (exact length K) or Variable-Size Window (dynamic left & right pointers).',
      'For Fixed-Size: compute the initial window `[0..k-1]` first, then loop `right` from `k` to `n - 1`, adding `arr[right]` and subtracting `arr[right - k]`.',
      'For Variable-Size: start with `left = 0`, advance `right` one step per iteration to expand the window and include `arr[right]`.',
      'While the window violates the constraint (e.g., `sum > S` or `distinct > K`), shrink from the left (`sum -= arr[left]; left++`) until valid again.',
      'At every valid window step, update `best = Math.max(best, right - left + 1)` (or `min` for shortest-window problems).',
    ],
    types: [
      {
        name: 'Fixed-Size Sliding Window',
        description: 'Window width `k` stays constant throughout traversal (e.g., "Maximum sum of K consecutive elements" or "Find all anagrams of length K").',
      },
      {
        name: 'Variable-Size Sliding Window',
        description: 'Window expands at `right` and contracts from `left` dynamically based on conditions (e.g., "Longest subarray with sum <= S" or "Longest substring with at most K distinct characters").',
      },
    ],
    operations: [
      {
        name: 'Expand Window Right',
        syntax: 'sum += arr[right];',
        description: 'Include incoming element at right boundary.',
        complexity: 'O(1)',
      },
      {
        name: 'Shrink Window Left',
        syntax: 'sum -= arr[left++];',
        description: 'Evict outgoing element when window violates constraint or exceeds size K.',
        complexity: 'O(1)',
      },
      {
        name: 'Fixed-Window Slide',
        syntax: 'windowSum += arr[i] - arr[i - k];',
        description: 'Move fixed length-K frame one step right in one expression.',
        complexity: 'O(n) total',
      },
      {
        name: 'Variable-Window Two-Pointer Sweep',
        syntax: 'while (sum > s) sum -= arr[left++];',
        description: 'Each element enters at right once and exits at left at most once.',
        complexity: 'O(n) amortized',
      },
    ],
    patterns: [
      {
        name: 'Fixed-Size Window: Maximum Sum of K Elements',
        useCase: 'Compute first window `[0..k-1]`, then add `arr[i]` and subtract `arr[i - k]`.',
        explanation: 'Reuses the overlapping `k - 1` elements between adjacent windows instead of summing all `k` elements every iteration.',
        complexity: 'Time O(n) · Space O(1)',
        codeJava: `int maxSum(int[] arr, int k) {
    int n = arr.length, windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    int maxSum = windowSum;
    for (int i = k; i < n; i++) {
        windowSum += arr[i] - arr[i - k];
        maxSum = Math.max(maxSum, windowSum);
    }
    return maxSum;
}`,
        codePython: `def max_sum_k(arr: list[int], k: int) -> int:
    window_sum = sum(arr[:k])
    max_sum = window_sum
    for i in range(k, len(arr)):
        window_sum += arr[i] - arr[i - k]
        max_sum = max(max_sum, window_sum)
    return max_sum`,
      },
      {
        name: 'Variable-Size Window: Longest Subarray with Sum <= S',
        useCase: 'Find the maximum window length whose elements (non-negative) sum to at most S.',
        explanation: 'Grow `right` monotonically; whenever `sum > S`, shrink `left` until valid, then record `right - left + 1`.',
        complexity: 'Time O(n) · Space O(1)',
        codeJava: `int longestSubarray(int[] arr, int s) {
    int left = 0, sum = 0, maxLength = 0;
    for (int right = 0; right < arr.length; right++) {
        sum += arr[right];
        while (sum > s) {
            sum -= arr[left];
            left++;
        }
        maxLength = Math.max(maxLength, right - left + 1);
    }
    return maxLength;
}`,
        codePython: `def longest_subarray(arr: list[int], s: int) -> int:
    left = curr = best = 0
    for right, val in enumerate(arr):
        curr += val
        while curr > s:
            curr -= arr[left]
            left += 1
        best = max(best, right - left + 1)
    return best`,
      },
    ],
    realWorldExamples: [
      'Network TCP sliding window flow control tracking in-flight bytes.',
      'Real-time monitoring calculating moving average latency over the last 60 seconds.',
      'Rate limiters enforcing max N API requests per rolling time interval.',
    ],
    advantages: [
      'Amortizes every pointer advance to O(n) total operations even with an inner `while` loop.',
      'Uses O(1) extra memory for numeric aggregates or fixed alphabet frequency arrays.',
    ],
    disadvantages: [
      'Standard sum shrinking fails when arrays contain negative numbers (shrinking left might actually INCREASE sum; use Prefix Sum + HashMap or Monotonic Deque instead).',
      'Works strictly on contiguous subarrays/substrings, not arbitrary non-contiguous subsequences.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1) to O(k)',
      note: 'Each index is visited at most twice (once by right, once by left), guaranteeing O(2n) = O(n) time.',
    },
    javaCode: [
      'public class SlidingWindowDemo {',
      '    public static int maxSumFixed(int[] arr, int k) {',
      '        int windowSum = 0;',
      '        for (int i = 0; i < k; i++) windowSum += arr[i];',
      '        int maxSum = windowSum;',
      '        for (int i = k; i < arr.length; i++) {',
      '            windowSum += arr[i] - arr[i - k];',
      '            maxSum = Math.max(maxSum, windowSum);',
      '        }',
      '        return maxSum;',
      '    }',
      '    public static int longestAtMostSum(int[] arr, int s) {',
      '        int left = 0, sum = 0, best = 0;',
      '        for (int right = 0; right < arr.length; right++) {',
      '            sum += arr[right];',
      '            while (sum > s) sum -= arr[left++];',
      '            best = Math.max(best, right - left + 1);',
      '        }',
      '        return best;',
      '    }',
      '}',
    ],
    pythonCode: [
      'def max_sum_fixed(arr: list[int], k: int) -> int:',
      '    win = sum(arr[:k])',
      '    best = win',
      '    for i in range(k, len(arr)):',
      '        win += arr[i] - arr[i - k]',
      '        best = max(best, win)',
      '    return best',
      '',
      'def longest_at_most_sum(arr: list[int], s: int) -> int:',
      '    left = curr = best = 0',
      '    for right, val in enumerate(arr):',
      '        curr += val',
      '        while curr > s:',
      '            curr -= arr[left]',
      '            left += 1',
      '        best = max(best, right - left + 1)',
      '    return best',
    ],
    interviewQuestions: [
      {
        question: 'Why does a variable-size sliding window with an inner `while` loop still run in O(n) time instead of O(n²)?',
        keyInsight: 'Because `left` only moves forward and never resets to 0. Across the whole algorithm, `left` and `right` each increment at most `n` times total.',
      },
      {
        question: 'When does Sliding Window fail for subarray sum problems?',
        keyInsight: 'When the array contains negative numbers! Adding or removing elements no longer changes the sum monotonically, so Prefix Sum + HashMap must be used instead.',
      },
      {
        question: 'How do you track Fixed-Size String Anagram matches in O(n)?',
        keyInsight: 'Maintain an `int[26]` frequency difference counter: increment on entering `right`, decrement on exiting `right - k`, and check if all 26 counts are 0.',
      },
    ],
    importantPoints: [
      'Keywords in prompts: "contiguous subarray", "substring", "window of size k", "longest/shortest subarray satisfying condition".',
      'Compute window length as `right - left + 1`.',
      'For smallest valid subarray (`sum >= target`), record `Math.min` INSIDE the `while (sum >= target)` shrinking loop rather than outside.',
    ],
    practice: {
      mcqs: [
        {
          id: 'sw-mcq-1',
          question: 'What time complexity reduction does Sliding Window typically achieve over brute-force subarray enumeration?',
          options: ['O(n^2) to O(n)', 'O(n log n) to O(1)', 'O(2^n) to O(n^2)', 'O(n^3) to O(n log n)'],
          correctIndex: 0,
          explanation: 'Maintaining incremental window state replaces inner re-summation loops, turning O(n^2) into O(n).',
        },
        {
          id: 'sw-mcq-2',
          question: 'When sliding a fixed window of size k to index `i` (where `i >= k`), which expression updates `windowSum` cleanly?',
          options: [
            'windowSum += arr[i]',
            'windowSum += arr[i] - arr[i - k]',
            'windowSum += arr[i - k] - arr[i]',
            'windowSum = arr[i] + arr[k]',
          ],
          correctIndex: 1,
          explanation: 'Add the newly entered `arr[i]` and subtract the element `arr[i - k]` that just fell out of the left side.',
        },
        {
          id: 'sw-mcq-3',
          question: 'For which problem does the standard positive-shrink Sliding Window BREAK without modification?',
          options: [
            'Maximum sum subarray of size K',
            'Longest substring with at most 2 distinct chars',
            'Longest subarray with sum == K when numbers can be negative',
            'Minimum size subarray with positive integers and sum >= S',
          ],
          correctIndex: 2,
          explanation: 'Negative numbers violate monotonicity—shrinking from the left could increase sum instead of shrinking it.',
        },
        {
          id: 'sw-mcq-4',
          question: 'Given inclusive window bounds `left` and `right`, what is the current window length?',
          options: ['right - left', 'right - left + 1', 'right - left - 1', 'left + right'],
          correctIndex: 1,
          explanation: 'For `left = 2, right = 4`, elements 2, 3, 4 form 4 - 2 + 1 = 3 elements.',
        },
        {
          id: 'sw-mcq-5',
          question: 'How many total times can `left++` execute in a variable sliding window across an array of length n?',
          options: ['At most n times across all iterations combined', 'n times per outer iteration (n²)', 'log n times', 'k times'],
          correctIndex: 0,
          explanation: 'Since `left` starts at 0, only increments, and never passes `right`, it executes at most n times total.',
        },
      ],
      conceptual: [
        {
          id: 'sw-con-1',
          question: 'Contrast Fixed-Size vs Variable-Size Sliding Window templates.',
          answer: 'Fixed-size keeps `right - left + 1 == k` constant by advancing `left` alongside `right`. Variable-size expands `right` greedily and uses a `while` loop on `left` only when an invariant breaks (or stays satisfied).',
        },
        {
          id: 'sw-con-2',
          question: 'How do you convert a "Longest Substring with K Distinct Characters" problem into Sliding Window?',
          answer: 'Maintain a HashMap<Character, Integer> frequency table for `[left..right]`. Expand right and increment count; while `map.size() > k`, decrement `s[left]`, delete key if count reaches 0, and `left++`.',
        },
        {
          id: 'sw-con-3',
          question: 'Why does finding the SHORTEST valid subarray update `minLen` INSIDE the while loop, while LONGEST updates OUTSIDE?',
          answer: 'For longest, you shrink until valid first and then measure maximal size. For shortest (`sum >= S`), every step inside the while loop is still valid and tighter than before, so you capture `right - left + 1` before shrinking further.',
        },
      ],
      coding: [
        {
          id: 'sw-code-1',
          title: 'Minimum Size Subarray Sum >= Target',
          prompt: 'Given positive integers nums and target, return the minimal length of a contiguous subarray with sum >= target (or 0).',
          approach: 'Expand right; while `sum >= target`, update `best = min(best, right - left + 1)` and shrink left.',
          complexity: 'Time O(n), Space O(1)',
          solutionJava: 'int left = 0, sum = 0, best = Integer.MAX_VALUE;\nfor (int right = 0; right < nums.length; right++) {\n    sum += nums[right];\n    while (sum >= target) {\n        best = Math.min(best, right - left + 1);\n        sum -= nums[left++];\n    }\n}\nreturn best == Integer.MAX_VALUE ? 0 : best;',
          solutionPython: 'def min_subarray_len(target: int, nums: list[int]) -> int:\n    left = curr = 0\n    best = float("inf")\n    for right, x in enumerate(nums):\n        curr += x\n        while curr >= target:\n            best = min(best, right - left + 1)\n            curr -= nums[left]\n            left += 1\n    return 0 if best == float("inf") else int(best)',
        },
        {
          id: 'sw-code-2',
          title: 'Find All Anagrams in a String',
          prompt: 'Given strings s and p, return all start indices of p’s anagrams inside s.',
          approach: 'Maintain two `int[26]` count arrays (`need` for p and `win` for a fixed sliding window of length `p.length()`).',
          complexity: 'Time O(n), Space O(1)',
          solutionJava: 'List<Integer> res = new ArrayList<>();\nif (s.length() < p.length()) return res;\nint[] need = new int[26], win = new int[26];\nfor (int i = 0; i < p.length(); i++) { need[p.charAt(i) - \'a\']++; win[s.charAt(i) - \'a\']++; }\nif (Arrays.equals(need, win)) res.add(0);\nfor (int i = p.length(); i < s.length(); i++) {\n    win[s.charAt(i) - \'a\']++;\n    win[s.charAt(i - p.length()) - \'a\']--;\n    if (Arrays.equals(need, win)) res.add(i - p.length() + 1);\n}\nreturn res;',
          solutionPython: 'def find_anagrams(s: str, p: str) -> list[int]:\n    if len(s) < len(p): return []\n    need, win, res = [0] * 26, [0] * 26, []\n    for c in p: need[ord(c) - 97] += 1\n    for i, c in enumerate(s):\n        win[ord(c) - 97] += 1\n        if i >= len(p): win[ord(s[i - len(p)]) - 97] -= 1\n        if win == need: res.append(i - len(p) + 1)\n    return res',
        },
      ],
      revisionSummary: [
        'Sliding Window optimizes O(N²) contiguous subarray/substring loops down to O(N).',
        'Fixed-Size slides by adding `arr[i]` and removing `arr[i - k]`.',
        'Variable-Size expands `right` and shrinks `left` in a while loop until window validity holds.',
      ],
    },
  },

  {
    id: 'two-pointer',
    order: 19,
    title: 'Two Pointer Technique',
    category: 'Core Techniques',
    subtopics: ['Opposite Direction Pointers', 'Same Direction (Fast & Slow)', 'Sorted Two-Sum & Palindrome', 'In-Place Array Compaction'],
    readingTimeMin: 7,
    visualizerLink: {
      moduleId: 'arrays',
      label: 'Visualize Index Pointers in 3D',
    },
    diagram: {
      kind: 'two-pointer',
      caption: 'Two Pointers coordinate two array indices—either converging from both ends (Opposite) or chasing at different speeds (Fast & Slow) in O(n) time and O(1) space.',
    },
    definition:
      'The Two Pointer technique is an optimization strategy that coordinates two indices (`left`/`right` or `slow`/`fast`) across an array or string instead of nested loops. It routinely slashes O(N²) pair-search or in-place rearrangement algorithms to O(N) time and O(1) auxiliary space.',
    whyUse: [
      'Eliminates extra nested loops when finding sorted pair/triplet sums (Two Sum II, 3Sum).',
      'Compacts or deduplicates arrays strictly in-place using O(1) extra memory.',
      'Solves palindromes, container-with-most-water, trapping rain water, and sorted list merging cleanly.',
    ],
    stepByStep: [
      'Identify pointer movement pattern: Opposite Direction (`left = 0`, `right = n - 1`) vs Same Direction (`slow = 0`, `fast = 0` or `1`).',
      'For Opposite Direction on sorted data: compute current pair condition (`sum = arr[left] + arr[right]`); if too small move `left++`, if too large move `right--`.',
      'For Palindromes: compare `s.charAt(left)` vs `s.charAt(right)`; return false immediately on mismatch, else `left++`, `right--`.',
      'For Same Direction compaction (e.g. remove duplicates): keep `slow` marking the end of clean output; scan with `fast`, writing valid values to `arr[++slow]`.',
    ],
    types: [
      {
        name: 'Opposite Direction Pointers',
        description: 'Pointers start at `0` and `n - 1` and move inward (`left++`, `right--`). Ideal for sorted pair sums, reversals, and palindromes.',
      },
      {
        name: 'Same Direction Pointers (Slow & Fast)',
        description: 'Both pointers start near `0`; `fast` scouts ahead while `slow` tracks processed write boundary or cycle detection in linked lists.',
      },
    ],
    operations: [
      {
        name: 'Opposite Convergence',
        syntax: 'while (l < r) { ... l++; r--; }',
        description: 'Inspect boundary pair and eliminate one side per comparison.',
        complexity: 'O(n) time · O(1) space',
      },
      {
        name: 'Slow-Fast In-Place Write',
        syntax: 'if (arr[j] != arr[i]) arr[++i] = arr[j];',
        description: 'Keep unique prefix `[0..i]` while `j` scans remaining sorted values.',
        complexity: 'O(n) time · O(1) space',
      },
      {
        name: 'Merge Two Sorted Lists',
        syntax: 'while (p1 < m && p2 < n)',
        description: 'Advance whichever sorted pointer holds the smaller value.',
        complexity: 'O(m + n)',
      },
    ],
    patterns: [
      {
        name: 'Opposite Direction: Palindrome Check & Sorted Two-Sum',
        useCase: 'Verify palindrome or find sorted pair summing to target in O(1) extra space.',
        explanation: 'Sorted order guarantees `arr[left] + arr[right] < target` means `arr[left]` paired with anything smaller is also too small, so `left++` safely eliminates `left`.',
        complexity: 'Time O(n) · Space O(1)',
        codeJava: `boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (s.charAt(l) != s.charAt(r)) return false;
        l++;
        r--;
    }
    return true;
}`,
        codePython: `def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True`,
      },
      {
        name: 'Same Direction: Remove Duplicates from Sorted Array',
        useCase: 'Deduplicate a sorted array in-place and return the unique prefix length.',
        explanation: 'Pointer `i` marks the last unique element placed; `j` scans forward until `arr[j] != arr[i]`, advancing `i` and overwriting.',
        complexity: 'Time O(n) · Space O(1)',
        codeJava: `int removeDuplicates(int[] arr) {
    if (arr.length == 0) return 0;
    int i = 0;
    for (int j = 1; j < arr.length; j++) {
        if (arr[j] != arr[i]) {
            i++;
            arr[i] = arr[j];
        }
    }
    return i + 1;
}`,
        codePython: `def remove_duplicates(arr: list[int]) -> int:
    if not arr:
        return 0
    i = 0
    for j in range(1, len(arr)):
        if arr[j] != arr[i]:
            i += 1
            arr[i] = arr[j]
    return i + 1`,
      },
    ],
    realWorldExamples: [
      'External merge-sort phase combining sorted database runs on disk.',
      'Reversing UTF-16 char arrays or shuffling partitioned network buffers in-place.',
      'Finding matching bid/ask price pairs in sorted financial order books.',
    ],
    advantages: [
      'Achieves O(1) auxiliary space alongside linear O(n) execution.',
      'Eliminates HashMap overhead when inputs are already sorted.',
    ],
    disadvantages: [
      'Opposite-direction pair-sum requires sorting first (`O(n log n)`) if input arrives unsorted (breaking original indices unless paired).',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n) · O(n log n) if sort needed',
      space: 'O(1)',
      note: 'Two Pointers works best on sorted arrays, palindromes, linked list cycles, and in-place filtering.',
    },
    javaCode: [
      'public class TwoPointerDemo {',
      '    public static int[] twoSumSorted(int[] arr, int target) {',
      '        int left = 0, right = arr.length - 1;',
      '        while (left < right) {',
      '            int sum = arr[left] + arr[right];',
      '            if (sum == target) return new int[]{left, right};',
      '            else if (sum < target) left++;',
      '            else right--;',
      '        }',
      '        return new int[]{-1, -1};',
      '    }',
      '    public static int removeDuplicates(int[] arr) {',
      '        if (arr.length == 0) return 0;',
      '        int i = 0;',
      '        for (int j = 1; j < arr.length; j++) {',
      '            if (arr[j] != arr[i]) arr[++i] = arr[j];',
      '        }',
      '        return i + 1;',
      '    }',
      '}',
    ],
    pythonCode: [
      'def two_sum_sorted(arr: list[int], target: int) -> list[int]:',
      '    left, right = 0, len(arr) - 1',
      '    while left < right:',
      '        s = arr[left] + arr[right]',
      '        if s == target:',
      '            return [left, right]',
      '        if s < target:',
      '            left += 1',
      '        else:',
      '            right -= 1',
      '    return [-1, -1]',
      '',
      'def remove_duplicates(arr: list[int]) -> int:',
      '    if not arr:',
      '        return 0',
      '    i = 0',
      '    for j in range(1, len(arr)):',
      '        if arr[j] != arr[i]:',
      '            i += 1',
      '            arr[i] = arr[j]',
      '    return i + 1',
    ],
    interviewQuestions: [
      {
        question: 'When do you pick Two Pointers over a HashMap for Two Sum?',
        keyInsight: 'When the array is ALREADY sorted and O(1) space is required (HashMap costs O(n) space). If unsorted and original indices are needed, HashMap solves it in O(n) without sorting.',
      },
      {
        question: 'How does Two Pointers extend cleanly to 3Sum (`a + b + c == 0`)?',
        keyInsight: 'Sort the array in O(n log n), fix each unique `a = nums[i]`, and run opposite-direction Two Pointers on `[i+1..n-1]` for target `-a`, achieving O(n^2) total.',
      },
      {
        question: 'In Container With Most Water, why move the SHORTER wall inward instead of the taller wall?',
        keyInsight: 'Area is limited by `min(h[l], h[r]) * (r - l)`. Moving the taller wall shrinks width while area can never exceed `shorter * smallerWidth`; only moving the shorter wall can possibly find a taller limit.',
      },
    ],
    importantPoints: [
      'Use opposite pointers (`l`, `r`) for sorted pair sums, 3Sum, palindrome checks, and reversals.',
      'Use same-direction slow/fast pointers (`i`, `j`) for in-place deduplication, partitioning, and merging.',
      'Guard empty array inputs (`arr.length == 0`) before initializing `i = 0` or `right = arr.length - 1`.',
    ],
    practice: {
      mcqs: [
        {
          id: 'tp-mcq-1',
          question: 'What is the auxiliary space complexity of Opposite-Direction Two Pointers on a sorted array?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
          correctIndex: 0,
          explanation: 'Only two scalar index variables are stored.',
        },
        {
          id: 'tp-mcq-2',
          question: 'In sorted Two Sum (`arr[l] + arr[r]`), if the current sum is GREATER than target, which pointer should move?',
          options: ['left++', 'right--', 'Both inward', 'Reset left = 0'],
          correctIndex: 1,
          explanation: 'Because the array is sorted ascending, decrementing `right` reduces the sum.',
        },
        {
          id: 'tp-mcq-3',
          question: 'Which Two Pointer variant solves "Remove Duplicates from Sorted Array In-Place"?',
          options: [
            'Opposite direction converging',
            'Same direction slow (write) and fast (read) pointers',
            'Binary Search',
            'Recursion stack',
          ],
          correctIndex: 1,
          explanation: 'Slow pointer `i` holds the last accepted unique item while fast pointer `j` scans ahead.',
        },
        {
          id: 'tp-mcq-4',
          question: 'What prerequisite makes Opposite-Direction pair sum finding work in O(n)?',
          options: [
            'Array elements must be non-negative',
            'Array must be sorted',
            'Length must be even',
            'Values must be distinct',
          ],
          correctIndex: 1,
          explanation: 'Sorted order guarantees left++ increases sum and right-- decreases sum monotonically.',
        },
        {
          id: 'tp-mcq-5',
          question: 'In `isPalindrome(s)`, when can the loop return true early or stop?',
          options: [
            'As soon as `l >= r` with no character mismatches',
            'Only after `l == s.length()`',
            'After checking first and last characters only',
            'Only for even-length strings',
          ],
          correctIndex: 0,
          explanation: 'Once left meets or crosses right (`l >= r`), all symmetric character pairs matched.',
        },
      ],
      conceptual: [
        {
          id: 'tp-con-1',
          question: 'Why does `3Sum` avoid O(n^3) brute force by combining sorting with Two Pointers?',
          answer: 'After sorting in O(n log n), fixing one outer element reduces each inner search to an O(n) sorted Two-Sum pass, giving O(n^2) total and easy duplicate skipping.',
        },
        {
          id: 'tp-con-2',
          question: 'Explain why overwriting `arr[++i] = arr[j]` in sorted deduplication never corrupts unread values.',
          answer: 'Pointer `i` always trails `<= j` (`i <= j`), so writes only modify indices already inspected by the fast pointer `j`.',
        },
        {
          id: 'tp-con-3',
          question: 'How does Merging Two Sorted Arrays backwards from index `m + n - 1` prevent extra O(m) memory?',
          answer: 'By placing pointers at the tail ends of both sorted arrays and writing the LARGER element at the back of the buffer, untouched front slots are never overwritten.',
        },
      ],
      coding: [
        {
          id: 'tp-code-1',
          title: 'Squares of a Sorted Array',
          prompt: 'Given sorted array nums (with negatives), return an array of squares sorted ascending in O(n).',
          approach: 'Use `l = 0, r = n - 1`; fill output array from the BACK by comparing `abs(nums[l])` vs `abs(nums[r])`.',
          complexity: 'Time O(n), Space O(n) output',
          solutionJava: 'int n = nums.length, l = 0, r = n - 1;\nint[] res = new int[n];\nfor (int k = n - 1; k >= 0; k--) {\n    if (Math.abs(nums[l]) > Math.abs(nums[r])) { res[k] = nums[l] * nums[l]; l++; }\n    else { res[k] = nums[r] * nums[r]; r--; }\n}\nreturn res;',
          solutionPython: 'def sorted_squares(nums: list[int]) -> list[int]:\n    n = len(nums); l, r = 0, n - 1; res = [0] * n\n    for k in range(n - 1, -1, -1):\n        if abs(nums[l]) > abs(nums[r]): res[k] = nums[l] ** 2; l += 1\n        else: res[k] = nums[r] ** 2; r -= 1\n    return res',
        },
        {
          id: 'tp-code-2',
          title: 'Container With Most Water',
          prompt: 'Given bar heights[], pick two indices i < j maximizing `min(height[i], height[j]) * (j - i)`.',
          approach: 'Start l = 0, r = n - 1 and repeatedly advance whichever end is shorter.',
          complexity: 'Time O(n), Space O(1)',
          solutionJava: 'int l = 0, r = h.length - 1, best = 0;\nwhile (l < r) {\n    best = Math.max(best, Math.min(h[l], h[r]) * (r - l));\n    if (h[l] < h[r]) l++; else r--;\n}\nreturn best;',
          solutionPython: 'def max_area(h: list[int]) -> int:\n    l, r, best = 0, len(h) - 1, 0\n    while l < r:\n        best = max(best, min(h[l], h[r]) * (r - l))\n        if h[l] < h[r]: l += 1\n        else: r -= 1\n    return best',
        },
      ],
      revisionSummary: [
        'Two Pointers eliminates nested loops: O(n) time, O(1) space.',
        'Opposite ends (`l`, `r`) solve sorted sums, reversals, and palindromes.',
        'Same-direction (`i`, `j`) performs in-place deduplication, partitioning, and merging.',
      ],
    },
  },

  {
    id: 'trie',
    order: 20,
    title: 'Trie (Prefix Tree)',
    category: 'Hierarchical Structures',
    subtopics: ['Prefix Sharing', 'TrieNode[26]', 'Insert, Search & StartsWith', 'Deletion Cleanup'],
    readingTimeMin: 8,
    visualizerLink: {
      moduleId: 'trees',
      label: 'Visualize Tree Node Branching in 3D',
    },
    diagram: {
      kind: 'trie',
      caption: 'A Trie shares common string prefixes along root-to-node paths, marking complete words with `isEndOfWord = true`.',
    },
    definition:
      'A Trie (Prefix Tree) is an ordered N-ary tree data structure storing a dynamic set of strings where each node links represents a character. Unlike HashMaps that hash whole strings separately, a Trie shares identical prefixes along shared ancestor paths—allowing word insertion, exact search, and prefix matching (`startsWith`) in strictly O(m) time, where `m` is the string length.',
    whyUse: [
      'Prefix lookup (`startsWith("app")`) runs in O(m) regardless of how many million dictionary words are stored.',
      'Avoids hash collisions cleanly and supports lexicographical ordering + autocomplete suggestions naturally.',
      'Binary Tries (`children[2]`) also solve Maximum XOR Pair of two numbers in O(32 * n).',
    ],
    stepByStep: [
      'Start with an empty root `TrieNode` having `children = new TrieNode[26]` (or `Map<Character, TrieNode>`) and `isEndOfWord = false`.',
      'Insert(word): walk each char `c`; if `curr.children[c - \'a\']` is null create a new node, advance `curr`, then mark `curr.isEndOfWord = true` at the end.',
      'Search(word): walk each char `c`; if any child slot is null return `false`; at the end return `curr.isEndOfWord` (ensuring prefixes alone don’t falsely pass!).',
      'StartsWith(prefix): walk each char `c`; if any child slot is null return `false`; if the whole loop finishes return `true` immediately without requiring `isEndOfWord`.',
      'Delete(word): recurse down the path, clear `isEndOfWord = false` on the terminal node, and prune nodes on unwind only if they have no children and are not another word’s end.',
    ],
    types: [
      {
        name: 'Standard Array Trie (`children[26]`)',
        description: 'Fast O(1) child indexing for fixed lowercase English alphabets `[a-z]`.',
      },
      {
        name: 'HashMap / Unicode Trie',
        description: 'Stores `Map<Character, TrieNode>` at each node—saves memory on sparse trees and supports full ASCII/Unicode.',
      },
      {
        name: 'Compressed Trie (Radix Tree)',
        description: 'Merges single-child chains into multi-character edge labels for drastically smaller memory footprint (used in HTTP routers).',
      },
      {
        name: 'Bitwise Trie (0/1)',
        description: 'Stores 32-bit binary representations from MSB to LSB for fast Maximum XOR queries.',
      },
    ],
    operations: [
      {
        name: 'Insert Word',
        syntax: 'insert(root, word)',
        description: 'Create missing character nodes along path and mark end-of-word flag.',
        complexity: 'O(m)',
      },
      {
        name: 'Exact Word Search',
        syntax: 'search(root, word)',
        description: 'Follow characters and verify `curr.isEndOfWord == true`.',
        complexity: 'O(m)',
      },
      {
        name: 'Prefix Check',
        syntax: 'startsWith(root, prefix)',
        description: 'Follow prefix characters without requiring `isEndOfWord`.',
        complexity: 'O(m)',
      },
      {
        name: 'Delete Word',
        syntax: 'delete(root, word)',
        description: 'Unmark `isEndOfWord = false` and recursively clean empty leaf branches.',
        complexity: 'O(m)',
      },
    ],
    patterns: [
      {
        name: 'Insert, Search & StartsWith in Java',
        useCase: 'Core autocomplete dictionary operations independent of total stored words.',
        explanation: 'Every operation walks at most `m` steps (string length), costing O(1) per character hop.',
        complexity: 'Time O(m) · Space O(n * m) worst case',
        codeJava: `class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean isEndOfWord = false;
}
class Trie {
    private final TrieNode root = new TrieNode();
    public void insert(String word) {
        TrieNode curr = root;
        for (char ch : word.toCharArray()) {
            int idx = ch - 'a';
            if (curr.children[idx] == null) curr.children[idx] = new TrieNode();
            curr = curr.children[idx];
        }
        curr.isEndOfWord = true;
    }
    public boolean startsWith(String prefix) {
        TrieNode curr = root;
        for (char ch : prefix.toCharArray()) {
            curr = curr.children[ch - 'a'];
            if (curr == null) return false;
        }
        return true;
    }
}`,
        codePython: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()
    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True
    def starts_with(self, prefix: str) -> bool:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return True`,
      },
    ],
    realWorldExamples: [
      'Search bar autocomplete & mobile keyboard predictive typing.',
      'Spell-checker dictionaries and T9 / IP routing Longest Prefix Match.',
      'Web framework URL routers (Radix Trees in Go Gin, Express-style matchers).',
    ],
    advantages: [
      'O(m) prefix search independent of total dictionary size `N`.',
      'Zero hash collisions and naturally groups words sharing prefixes.',
    ],
    disadvantages: [
      'High memory consumption: an array `TrieNode[26]` per node yields O(N * m * 26) worst-case space when words share few prefixes.',
      'Lower cache locality due to pointer chasing per character.',
    ],
    complexity: {
      best: 'O(1) immediate mismatch',
      average: 'O(m) insert / search / prefix / delete',
      worst: 'O(m) time · O(N · m · alphabet) space',
      space: 'O(N · m) shared nodes',
      note: 'Here `m` is word or prefix length, `N` is number of stored words.',
    },
    javaCode: [
      'class TrieNode {',
      '    TrieNode[] children = new TrieNode[26];',
      '    boolean isEndOfWord = false;',
      '}',
      'public class Trie {',
      '    private final TrieNode root = new TrieNode();',
      '    public void insert(String word) {',
      '        TrieNode cur = root;',
      '        for (char c : word.toCharArray()) {',
      '            if (cur.children[c - \'a\'] == null) cur.children[c - \'a\'] = new TrieNode();',
      '            cur = cur.children[c - \'a\'];',
      '        }',
      '        cur.isEndOfWord = true;',
      '    }',
      '    public boolean search(String word) {',
      '        TrieNode cur = find(word);',
      '        return cur != null && cur.isEndOfWord;',
      '    }',
      '    public boolean startsWith(String prefix) {',
      '        return find(prefix) != null;',
      '    }',
      '    private TrieNode find(String s) {',
      '        TrieNode cur = root;',
      '        for (char c : s.toCharArray()) {',
      '            cur = cur.children[c - \'a\'];',
      '            if (cur == null) return null;',
      '        }',
      '        return cur;',
      '    }',
      '}',
    ],
    pythonCode: [
      'class TrieNode:',
      '    def __init__(self):',
      '        self.children: dict[str, TrieNode] = {}',
      '        self.is_end = False',
      '',
      'class Trie:',
      '    def __init__(self):',
      '        self.root = TrieNode()',
      '    def insert(self, word: str) -> None:',
      '        cur = self.root',
      '        for ch in word:',
      '            cur = cur.children.setdefault(ch, TrieNode())',
      '        cur.is_end = True',
      '    def search(self, word: str) -> bool:',
      '        cur = self._find(word)',
      '        return cur is not None and cur.is_end',
      '    def starts_with(self, prefix: str) -> bool:',
      '        return self._find(prefix) is not None',
      '    def _find(self, s: str) -> TrieNode | None:',
      '        cur = self.root',
      '        for ch in s:',
      '            if ch not in cur.children: return None',
      '            cur = cur.children[ch]',
      '        return cur',
    ],
    interviewQuestions: [
      {
        question: 'When should you pick a Trie over a HashSet for dictionary lookups?',
        keyInsight: 'HashSet cannot answer `startsWith(prefix)` or list all words matching a prefix without checking every entry or storing every prefix explicitly. A Trie handles prefix queries natively in O(m).',
      },
      {
        question: 'Why must Trie Delete NOT blindly delete nodes upward if another shorter word shares the prefix?',
        keyInsight: 'Suppose both `"car"` and `"cart"` exist. Deleting `"cart"` unmarks `t` and frees node `t`, but stops at `r` because `r.isEndOfWord == true` for `"car"`.',
      },
      {
        question: 'How does wildcard search (`"b.d"`) work inside a Trie?',
        keyInsight: 'Write a recursive DFS helper: for a normal letter follow the single matching child; on `\'.\'`, loop over all non-null children at that node.',
      },
    ],
    importantPoints: [
      '`root` itself represents the empty prefix `""` and starts with `isEndOfWord = false`.',
      '`search(w)` checks `node.isEndOfWord == true`; `startsWith(p)` only checks that the path exists.',
      'Worst-case space complexity for `n` words of length `m` is `O(n * m)` nodes (with 26 child pointers per node in lowercase tries).',
    ],
    practice: {
      mcqs: [
        {
          id: 'trie-mcq-1',
          question: 'What is the time complexity of `startsWith(prefix)` in a Trie for a prefix of length m?',
          options: ['O(1)', 'O(m)', 'O(log N)', 'O(N * m)'],
          correctIndex: 1,
          explanation: 'Traversal inspects strictly one node per character of the prefix, completely independent of total dictionary size N.',
        },
        {
          id: 'trie-mcq-2',
          question: 'Suppose `"apple"` is inserted into an empty Trie. What does `search("app")` return vs `startsWith("app")`?',
          options: [
            'Both return true',
            'search returns false; startsWith returns true',
            'search returns true; startsWith returns false',
            'Both return false',
          ],
          correctIndex: 1,
          explanation: 'Because `"app"` was never explicitly inserted, `isEndOfWord` at node `p` is false while the prefix path exists.',
        },
        {
          id: 'trie-mcq-3',
          question: 'What is the worst-case space complexity of a lowercase Trie storing N words of average length m?',
          options: ['O(N + m)', 'O(m)', 'O(N * m)', 'O(2^m)'],
          correctIndex: 2,
          explanation: 'When words share minimal prefixes, up to N * m nodes (each with 26 child pointers) are allocated.',
        },
        {
          id: 'trie-mcq-4',
          question: 'Why does deleting a word from a Trie require careful cleanup?',
          options: [
            'A node might be shared by prefixes of longer words or mark another shorter word’s end',
            'Tries are immutable',
            'Deleting triggers automatic sorting',
            'Deletes always rebuild the root',
          ],
          correctIndex: 0,
          explanation: 'You can only prune a node on unwind if it has zero children AND `isEndOfWord == false`.',
        },
        {
          id: 'trie-mcq-5',
          question: 'Which variant stores 0/1 bits at each level to maximize `a ^ b` queries?',
          options: ['AVL Trie', 'Bitwise Trie', 'Circular Trie', 'Suffix Array'],
          correctIndex: 1,
          explanation: 'A binary Bitwise Trie tries to pick the opposite bit branch at each depth from MSB to LSB.',
        },
      ],
      conceptual: [
        {
          id: 'trie-con-1',
          question: 'Why are characters stored on edges/child-array slots rather than inside `TrieNode` fields?',
          answer: 'The array index `ch - \'a\'` (or HashMap key) acts as both the edge character and lookup pointer in O(1), keeping nodes lightweight.',
        },
        {
          id: 'trie-con-2',
          question: 'How does Word Search II use a Trie to beat running DFS separately for every dictionary word on a board?',
          answer: 'Inserting all dictionary words into one Trie lets a single board DFS prune invalid paths immediately whenever the next board letter has no matching Trie child.',
        },
        {
          id: 'trie-con-3',
          question: 'Compare `TrieNode[26]` vs `HashMap<Character, TrieNode>` trade-offs.',
          answer: 'Array `[26]` has fastest O(1) lookup without boxing overhead but allocates 26 null pointers per node; HashMap saves memory on sparse deep tries and supports Unicode.',
        },
      ],
      coding: [
        {
          id: 'trie-code-1',
          title: 'Longest Common Prefix Using Trie',
          prompt: 'Find the longest common prefix shared among all words in an array using a Trie.',
          approach: 'Insert all words; walk down from root as long as the current node has exactly 1 non-null child and is not an end-of-word.',
          complexity: 'Time O(total characters), Space O(total characters)',
          solutionJava: 'TrieNode cur = root;\nStringBuilder sb = new StringBuilder();\nwhile (!cur.isEndOfWord) {\n    int nextIdx = -1, count = 0;\n    for (int i = 0; i < 26; i++) if (cur.children[i] != null) { count++; nextIdx = i; }\n    if (count != 1) break;\n    sb.append((char) (\'a\' + nextIdx));\n    cur = cur.children[nextIdx];\n}\nreturn sb.toString();',
          solutionPython: 'def longest_common_prefix(root) -> str:\n    cur, out = root, []\n    while not cur.is_end and len(cur.children) == 1:\n        ch, nxt = next(iter(cur.children.items()))\n        out.append(ch)\n        cur = nxt\n    return "".join(out)',
        },
        {
          id: 'trie-code-2',
          title: 'Design Add and Search Words (Wildcard `.`)',
          prompt: 'Support `addWord(word)` and `search(word)` where `.` matches any lowercase character.',
          approach: 'Recursive DFS: on literal character check single child; on `.` loop all 26 children.',
          complexity: 'Search best O(m), worst O(26^dots * m)',
          solutionJava: 'boolean dfs(String w, int i, TrieNode node) {\n    if (node == null) return false;\n    if (i == w.length()) return node.isEndOfWord;\n    char c = w.charAt(i);\n    if (c == \'.\') {\n        for (TrieNode ch : node.children) if (dfs(w, i + 1, ch)) return true;\n        return false;\n    }\n    return dfs(w, i + 1, node.children[c - \'a\']);\n}',
          solutionPython: 'def dfs(w: str, i: int, node) -> bool:\n    if i == len(w): return node.is_end\n    if w[i] == ".":\n        return any(dfs(w, i + 1, nxt) for nxt in node.children.values())\n    return w[i] in node.children and dfs(w, i + 1, node.children[w[i]])',
        },
      ],
      revisionSummary: [
        'Trie stores characters along prefix-sharing paths (`isEndOfWord` marks complete words).',
        'Insert, Search, StartsWith, Delete all run in O(m) where `m` is string length.',
        'Space complexity is O(n * m) worst case; `TrieNode[26]` gives O(1) lowercase branching.',
      ],
    },
  },

  {
    id: 'intervals',
    order: 21,
    title: 'Intervals',
    category: 'Core Techniques',
    subtopics: ['Closed / Open / Half-Open', 'Overlap Condition', 'Merge & Insert Intervals', 'Interval Intersection & Scheduling'],
    readingTimeMin: 7,
    visualizerLink: {
      moduleId: 'sorting',
      label: 'Visualize Interval Sorting in 3D',
    },
    diagram: {
      kind: 'intervals',
      caption: 'Sorting intervals by start time aligns overlapping ranges side-by-side (`a1 <= b2 && b1 <= a2`), enabling single-pass merging and intersection in O(n).',
    },
    definition:
      'An Interval represents a continuous numeric range—commonly modeled as an integer pair `[start, end]`. Interval algorithms solve scheduling conflicts, calendar merges, range intersections, and resource allocation by sorting endpoints first and sweeping linearly.',
    whyUse: [
      'Drives calendar event merging, meeting room allocation, CPU job scheduling, and timeline gap detection.',
      'Reduces pairwise O(n²) interval overlap checks into an O(n log n) sort + O(n) single pass.',
      'Relies on one clean geometric check: `[a1, a2]` and `[b1, b2]` overlap if and only if `a1 <= b2 && b1 <= a2`.',
    ],
    stepByStep: [
      'Clarify boundary semantics: Closed `[start, end]` includes both endpoints; Open `(start, end)` excludes both; Half-Open `[start, end)` includes `start` only.',
      'Sort intervals by `start` ascending (use `end` instead when maximizing non-overlapping greedy count!).',
      'Overlap Check: two closed intervals `[a1, a2]` and `[b1, b2]` overlap iff `a1 <= b2 && b1 <= a2`.',
      'Merge Intervals: push the first interval; for each subsequent interval `[s, e]`, if `s <= prev[1]` merge via `prev[1] = Math.max(prev[1], e)`, else add as a new disjoint interval.',
      'Interval Intersection: run two pointers `i` and `j` across two sorted lists; if `max(a1, b1) <= min(a2, b2)`, record `[max(a1, b1), min(a2, b2)]`, then advance whichever interval ends first.',
    ],
    types: [
      {
        name: 'Closed Interval [start, end]',
        description: 'Includes both endpoints; touching endpoints `[1, 4]` and `[4, 7]` count as overlapping (`4 <= 4`).',
      },
      {
        name: 'Open Interval (start, end)',
        description: 'Excludes both endpoints; overlap requires strict inequality `a1 < b2 && b1 < a2`.',
      },
      {
        name: 'Half-Open Interval [start, end)',
        description: 'Includes `start` and excludes `end`—standard for back-to-back calendar slots (`[9, 10)` and `[10, 11)` do NOT conflict).',
      },
    ],
    operations: [
      {
        name: 'Merge Intervals',
        syntax: 'mergeIntervals(intervals)',
        description: 'Sort by start time and merge consecutive overlapping spans.',
        complexity: 'O(n log n)',
      },
      {
        name: 'Insert Interval',
        syntax: 'insertInterval(intervals, newIv)',
        description: 'Add intervals completely before, merge overlapping block, then append remaining.',
        complexity: 'O(n) sorted · O(n log n) unsorted',
      },
      {
        name: 'Interval Intersection',
        syntax: 'intervalIntersection(list1, list2)',
        description: 'Two-pointer sweep collecting `[max(start), min(end)]` intersections.',
        complexity: 'O(n + m)',
      },
      {
        name: 'Overlap Check',
        syntax: 'a[0] <= b[1] && b[0] <= a[1]',
        description: 'Constant-time test whether two intervals intersect.',
        complexity: 'O(1) pair · O(n) sorted sweep',
      },
      {
        name: 'Interval Removal / Conflict Check',
        syntax: 'removeInterval(intervals, toRemove)',
        description: 'Scan disjoint/sorted spans to subtract or validate overlap.',
        complexity: 'O(n)',
      },
    ],
    patterns: [
      {
        name: 'Merge Overlapping Intervals',
        useCase: 'Compress all overlapping intervals into mutually disjoint ranges.',
        explanation: 'Once sorted by start, any interval that overlaps an earlier merged block MUST overlap the most recently added block `last`.',
        complexity: 'Time O(n log n) · Space O(n)',
        codeJava: `int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> res = new ArrayList<>();
    for (int[] iv : intervals) {
        if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) {
            res.add(iv);
        } else {
            res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
        }
    }
    return res.toArray(new int[0][]);
}`,
        codePython: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda iv: iv[0])
    res: list[list[int]] = []
    for s, e in intervals:
        if not res or res[-1][1] < s:
            res.append([s, e])
        else:
            res[-1][1] = max(res[-1][1], e)
    return res`,
      },
      {
        name: 'Two-Pointer Interval List Intersection',
        useCase: 'Find overlapping windows between two sorted lists of disjoint intervals (e.g., mutual calendar availability).',
        explanation: 'Intersection exists iff `lo <= hi` where `lo = max(A[i][0], B[j][0])` and `hi = min(A[i][1], B[j][1])`. Always advance the pointer whose interval finishes earlier.',
        complexity: 'Time O(n + m) · Space O(1) aux',
        codeJava: `int[][] intervalIntersection(int[][] a, int[][] b) {
    List<int[]> res = new ArrayList<>();
    int i = 0, j = 0;
    while (i < a.length && j < b.length) {
        int lo = Math.max(a[i][0], b[j][0]);
        int hi = Math.min(a[i][1], b[j][1]);
        if (lo <= hi) res.add(new int[]{lo, hi});
        if (a[i][1] < b[j][1]) i++;
        else j++;
    }
    return res.toArray(new int[0][]);
}`,
        codePython: `def interval_intersection(a: list[list[int]], b: list[list[int]]) -> list[list[int]]:
    res, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        lo = max(a[i][0], b[j][0])
        hi = min(a[i][1], b[j][1])
        if lo <= hi:
            res.append([lo, hi])
        if a[i][1] < b[j][1]: i += 1
        else: j += 1
    return res`,
      },
    ],
    realWorldExamples: [
      'Calendar apps (Google Calendar, Outlook) detecting double-booked meetings.',
      'Cloud GPU / VM reservation schedulers merging idle windows.',
      'Memory allocators coalescing adjacent free heap blocks and range-query engines.',
    ],
    advantages: [
      'Sorting once reduces complex range geometry to clean O(n) linear sweeps.',
      'Same core overlap logic generalizes to Sweep-Line (event `+1 / -1`) concurrency counters.',
    ],
    disadvantages: [
      'Sorting adds O(n log n) upfront unless input guarantees sorted order.',
      'Dynamic interval insertions/deletions at runtime need an Interval Tree or Balanced BST instead of static sorting.',
    ],
    complexity: {
      best: 'O(n) already sorted',
      average: 'O(n log n) sort + sweep',
      worst: 'O(n log n)',
      space: 'O(n) output / sorting',
      note: 'Use `Integer.compare(a[0], b[0])` in Java comparators rather than `a[0] - b[0]` to avoid integer overflow.',
    },
    javaCode: [
      'import java.util.*;',
      'public class IntervalsDemo {',
      '    public static boolean overlaps(int[] a, int[] b) {',
      '        return a[0] <= b[1] && b[0] <= a[1];',
      '    }',
      '    public static int[][] insertInterval(int[][] intervals, int[] newIv) {',
      '        List<int[]> res = new ArrayList<>();',
      '        int i = 0, n = intervals.length;',
      '        while (i < n && intervals[i][1] < newIv[0]) res.add(intervals[i++]);',
      '        while (i < n && intervals[i][0] <= newIv[1]) {',
      '            newIv[0] = Math.min(newIv[0], intervals[i][0]);',
      '            newIv[1] = Math.max(newIv[1], intervals[i][1]);',
      '            i++;',
      '        }',
      '        res.add(newIv);',
      '        while (i < n) res.add(intervals[i++]);',
      '        return res.toArray(new int[0][]);',
      '    }',
      '}',
    ],
    pythonCode: [
      'def overlaps(a: list[int], b: list[int]) -> bool:',
      '    return a[0] <= b[1] and b[0] <= a[1]',
      '',
      'def insert_interval(intervals: list[list[int]], new_iv: list[int]) -> list[list[int]]:',
      '    res: list[list[int]] = []',
      '    i, n = 0, len(intervals)',
      '    while i < n and intervals[i][1] < new_iv[0]:',
      '        res.append(intervals[i]); i += 1',
      '    while i < n and intervals[i][0] <= new_iv[1]:',
      '        new_iv[0] = min(new_iv[0], intervals[i][0])',
      '        new_iv[1] = max(new_iv[1], intervals[i][1])',
      '        i += 1',
      '    res.append(new_iv)',
      '    while i < n:',
      '        res.append(intervals[i]); i += 1',
      '    return res',
    ],
    interviewQuestions: [
      {
        question: 'When merging intervals you sort by START time, yet when finding max non-overlapping meetings you sort by END time—why?',
        keyInsight: 'Merging combines spans left-to-right so identical starts must stay grouped. Max non-overlapping count wants to free up the timeline as early as possible, making earliest END optimal.',
      },
      {
        question: 'How do you find the MINIMUM number of meeting rooms needed for overlapping intervals (Meeting Rooms II)?',
        keyInsight: 'Sort by start time and track active meeting end times in a Min-Heap (or use Sweep Line timestamps). Whenever `currStart >= minHeap.peek()`, reuse that room (`poll()`), then push `currEnd`.',
      },
      {
        question: 'How do you test overlap between two closed intervals `[a1, a2]` and `[b1, b2]` without branching on which starts first?',
        keyInsight: '`a1 <= b2 && b1 <= a2` handles every ordering cleanly in one boolean expression.',
      },
    ],
    importantPoints: [
      'Closed intervals overlap iff `a1 <= b2 && b1 <= a2`.',
      'Insert Interval takes O(n) on already-sorted disjoint intervals using 3 clean phases (before, overlap-merge, after).',
      'Use `Integer.compare` in Java comparators to prevent subtraction overflow on huge negative coordinates.',
    ],
    practice: {
      mcqs: [
        {
          id: 'iv-mcq-1',
          question: 'Which condition checks whether two closed intervals `[a1, a2]` and `[b1, b2]` overlap?',
          options: ['a1 < b1 && a2 < b2', 'a1 <= b2 && b1 <= a2', 'a2 <= b1', 'a1 == b1'],
          correctIndex: 1,
          explanation: 'Each interval must start at or before the other ends.',
        },
        {
          id: 'iv-mcq-2',
          question: 'What is the time complexity of Merge Intervals given an unsorted array of n intervals?',
          options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
          correctIndex: 1,
          explanation: 'Sorting takes O(n log n), followed by an O(n) linear merge pass.',
        },
        {
          id: 'iv-mcq-3',
          question: 'In Interval List Intersection, once `[lo, hi]` is processed for `A[i]` and `B[j]`, which pointer advances?',
          options: [
            'Always advance i',
            'Always advance both i and j',
            'Advance whichever interval has the SMALLER end time (`a[i][1] < b[j][1]`)',
            'Advance whichever interval has the LARGER start time',
          ],
          correctIndex: 2,
          explanation: 'The interval ending earlier cannot overlap any future interval in the other list.',
        },
        {
          id: 'iv-mcq-4',
          question: 'What is the time complexity of Inserting a new interval into a pre-sorted list of n non-overlapping intervals?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
          correctIndex: 2,
          explanation: 'Because the list is already sorted, a single 3-phase O(n) sweep builds the updated result.',
        },
        {
          id: 'iv-mcq-5',
          question: 'Which data structure pairs naturally with sorting by start time to count Minimum Meeting Rooms Required?',
          options: ['Stack', 'Min-Heap tracking end times', 'Union-Find', 'Trie'],
          correctIndex: 1,
          explanation: 'A Min-Heap always exposes the earliest ending active meeting in O(1) to check if a room frees up.',
        },
      ],
      conceptual: [
        {
          id: 'iv-con-1',
          question: 'Why does `Merge Intervals` only compare the new interval against the LAST merged interval instead of all earlier ones?',
          answer: 'Because inputs are sorted by start time, `iv[0] >= prev[0]` always holds. If `iv` misses `res.back()`, it cannot touch any earlier interval either since their ends are even smaller.',
        },
        {
          id: 'iv-con-2',
          question: 'Compare Closed `[a, b]` vs Half-Open `[a, b)` intervals for scheduling.',
          answer: 'In calendar scheduling `[9, 10)` and `[10, 11)`, meeting 1 ends at 10:00 and meeting 2 starts at 10:00 with zero overlap (`10 < 10` false). Half-open boundaries avoid spurious single-point conflicts.',
        },
        {
          id: 'iv-con-3',
          question: 'Explain the Sweep Line approach for intervals.',
          answer: 'Break every interval `[s, e]` into events `(s, +1)` and `(e, -1)`, sort events, and sweep a running counter to inspect peak active overlap.',
        },
      ],
      coding: [
        {
          id: 'iv-code-1',
          title: 'Meeting Rooms (Can Attend All Meetings?)',
          prompt: 'Given meeting intervals `[start, end]`, return true if a person can attend all without overlap.',
          approach: 'Sort by start time; check if any `intervals[i][0] < intervals[i - 1][1]`.',
          complexity: 'Time O(n log n), Space O(1)',
          solutionJava: 'Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));\nfor (int i = 1; i < iv.length; i++) if (iv[i][0] < iv[i - 1][1]) return false;\nreturn true;',
          solutionPython: 'def can_attend(iv: list[list[int]]) -> bool:\n    iv.sort()\n    return all(iv[i][0] >= iv[i - 1][1] for i in range(1, len(iv)))',
        },
        {
          id: 'iv-code-2',
          title: 'Non-Overlapping Intervals (Min Removals)',
          prompt: 'Find the minimum number of intervals to remove so the rest do not overlap.',
          approach: 'Sort by earliest END time; keep compatible intervals greedily and count skipped ones.',
          complexity: 'Time O(n log n), Space O(1)',
          solutionJava: 'Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));\nint remove = 0, lastEnd = Integer.MIN_VALUE;\nfor (int[] cur : iv) {\n    if (cur[0] >= lastEnd) lastEnd = cur[1];\n    else remove++;\n}\nreturn remove;',
          solutionPython: 'def erase_overlap(iv: list[list[int]]) -> int:\n    iv.sort(key=lambda x: x[1])\n    rem, end = 0, float("-inf")\n    for s, e in iv:\n        if s >= end: end = e\n        else: rem += 1\n    return rem',
        },
      ],
      revisionSummary: [
        'Intervals `[a1, a2]` and `[b1, b2]` overlap iff `a1 <= b2 && b1 <= a2`.',
        'Sort by start time for Merging (`O(n log n)`); sort by end time for Min Removals / Max Meetings.',
        'Insert Interval is O(n) in 3 clean phases; Intersection uses two pointers in O(n + m).',
      ],
    },
  },
];
