import type {
  Dsa5000ApproachComparison,
  Dsa5000DiscussionPost,
  Dsa5000DryRunStep,
  Dsa5000SampleCase,
} from '../../types/dsa5000';

export interface Dsa5000Archetype {
  id: string;
  category: string;
  pattern: string;
  timeComplexity: string;
  spaceComplexity: string;
  descriptionLead: string;
  requirements: string[];
  sampleCases: Dsa5000SampleCase[];
  constraints: string[];
  intuition: string;
  formulaInvariant: string;
  hints: [string, string, string];
  answerSummary: string;
  code: {
    java: string;
    cpp: string;
    python: string;
    js: string;
  };
  starterCode: {
    java: string;
    cpp: string;
    python: string;
    js: string;
  };
  fivePointAnalysis: {
    bruteForce: string;
    optimalApproach: string;
    complexityProof: string;
    edgeCases: string[];
    followUpVariations: string[];
  };
  dryRunTrace: Dsa5000DryRunStep[];
  approachesComparison: Dsa5000ApproachComparison[];
  interviewerFollowUps: {
    question: string;
    answer: string;
  }[];
  starterDiscussions: Dsa5000DiscussionPost[];
}

export const DSA_ARCHETYPES: Record<string, Dsa5000Archetype> = {
  'array-linear': {
    id: 'array-linear',
    category: 'Arrays',
    pattern: 'Linear Scan / Traversal',
    timeComplexity: 'O(N) — Single pass through N elements',
    spaceComplexity: 'O(1) — Constant auxiliary memory',
    descriptionLead:
      'Initialize a state accumulator from the first valid element (or boundary sentinel) and sweep sequentially across the array while maintaining the running invariant.',
    requirements: [
      'Must satisfy asymptotic constraints: O(N) time and O(1) auxiliary space.',
      'Handle empty inputs, single-element arrays, negative numbers, and integer overflow boundaries cleanly.',
    ],
    sampleCases: [
      {
        input: 'arr = [3, 2, 1, 5, 6, 4]',
        output: '6',
        explanation: 'Scanning left to right updates the running invariant to 6 at index 4.',
      },
      {
        input: 'arr = [-10, -5, -20, -1]',
        output: '-1',
        explanation: 'Initializing from arr[0] avoids bugs when all values are negative.',
      },
      {
        input: 'arr = [42]',
        output: '42',
        explanation: 'Single-element array returns the element itself in O(1) steps.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', '-10^9 <= arr[i] <= 10^9', 'Time: O(N) · Space: O(1)'],
    intuition: 'Single linear scan maintaining a running state variable without sorting or extra allocations.',
    formulaInvariant: 'Invariant [Linear Scan / Traversal]: state[i] = transition(state[i - 1], input[i])',
    hints: [
      'Avoid sorting the array — sorting takes O(N log N) time whereas one pass is O(N).',
      'Initialize your best tracker with arr[0] (not 0) so negative inputs work correctly.',
      'Guard against null or zero-length input before reading index 0.',
    ],
    answerSummary:
      'Sweep once from index 1 to n - 1 updating the invariant in O(1) per element, yielding optimal O(N) time and O(1) space.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int solve(int[] arr) {
        if (arr == null || arr.length == 0) {
            throw new IllegalArgumentException("Empty array");
        }
        int best = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > best) best = arr[i];
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(solve(new int[]{3, 2, 1, 5, 6, 4}));
        System.out.println(solve(new int[]{-10, -5, -20, -1}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <stdexcept>
using namespace std;

int solve(const vector<int>& arr) {
    if (arr.empty()) throw invalid_argument("Empty array");
    int best = arr[0];
    for (size_t i = 1; i < arr.size(); ++i) {
        if (arr[i] > best) best = arr[i];
    }
    return best;
}

int main() {
    cout << solve({3, 2, 1, 5, 6, 4}) << "\\n";
    cout << solve({-10, -5, -20, -1}) << "\\n";
    return 0;
}`,
      python: `def solve(arr):
    if not arr:
        raise ValueError("Empty array")
    best = arr[0]
    for x in arr[1:]:
        if x > best:
            best = x
    return best

if __name__ == "__main__":
    print(solve([3, 2, 1, 5, 6, 4]))
    print(solve([-10, -5, -20, -1]))`,
      js: `function solve(arr) {
  if (!arr || arr.length === 0) throw new Error("Empty array");
  let best = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > best) best = arr[i];
  }
  return best;
}

console.log(solve([3, 2, 1, 5, 6, 4]));
console.log(solve([-10, -5, -20, -1]));`,
    },
    starterCode: {
      java: `public class Main {
    public static int solve(int[] arr) {
        // Write your O(N) linear scan solution here
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(solve(new int[]{3, 2, 1, 5, 6, 4}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int solve(const vector<int>& arr) {
    // Write your O(N) solution here
    return 0;
}

int main() {
    cout << solve({3, 2, 1, 5, 6, 4}) << "\\n";
    return 0;
}`,
      python: `def solve(arr):
    # Write your O(N) solution here
    pass

print(solve([3, 2, 1, 5, 6, 4]))`,
      js: `function solve(arr) {
  // Write your O(N) solution here
}

console.log(solve([3, 2, 1, 5, 6, 4]));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Sorting the array or nested pairwise comparison takes O(N log N) or O(N^2) time and is unnecessary when order statistics of rank 1 or 2 are needed.',
      optimalApproach: 'Maintain a single invariant (or pair of trackers) in registers and update in a single sequential pass from index 0 to N - 1.',
      complexityProof: 'Every element is inspected exactly once with constant arithmetic work per element: T(N) = c * N = O(N). Only fixed scalar variables are allocated: S(N) = O(1).',
      edgeCases: ['All negative values (never initialize accumulator to 0)', 'Single element array', 'Duplicate maxima/minima values', '32-bit vs 64-bit sum overflow (use long / long long)'],
      followUpVariations: ['Find K-th largest using Quickselect or Min-Heap', 'Track second/third distinct extrema in one pass', 'Stream processing where N is unknown'],
    },
    dryRunTrace: [
      { step: 1, state: 'i = 0, arr[0] = 3, best = 3', action: 'Initialize tracker from first element.' },
      { step: 2, state: 'i = 1..2, arr[i] = 2, 1', action: 'Neither exceeds best (3); tracker unchanged.' },
      { step: 3, state: 'i = 3..4, arr[3] = 5 -> best=5, arr[4] = 6 -> best=6', action: 'Invariant advances whenever candidate improves.' },
      { step: 4, state: 'i = 5, arr[5] = 4, return best = 6', action: 'Final value 6 returned after 1 pass.' },
    ],
    approachesComparison: [
      { name: 'Sort & Index', time: 'O(N log N)', space: 'O(1) or O(N)', tradeoff: 'Mutates array and adds unnecessary logarithmic factor.' },
      { name: 'Single Linear Scan', time: 'O(N)', space: 'O(1)', tradeoff: 'Optimal time & space; cache-friendly sequential memory access.' },
    ],
    interviewerFollowUps: [
      { question: 'What if the input arrives as an unbounded data stream?', answer: 'Linear scan already works online in O(1) memory — simply update the running state as each item arrives.' },
      { question: 'How do you handle integer overflow when summing elements?', answer: 'Accumulate into a 64-bit integer (long in Java, long long in C++) before returning or applying modulo.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-linear-1',
        author: 'Aarav Mehta',
        role: 'SDE II',
        title: 'Why initializing to arr[0] beats Integer.MIN_VALUE',
        body: 'Using arr[0] after an explicit empty check avoids edge-case bugs when inputs use 64-bit bounds or custom comparator objects.',
        approachTag: 'Optimal O(N)',
        createdAt: '2d ago',
      },
      {
        id: 'disc-linear-2',
        author: 'Priya Nair',
        role: 'Placement Mentor',
        title: 'Watch out for duplicate tracking in Second Largest',
        body: 'When updating firstMax, remember to shift old firstMax into secondMax BEFORE overwriting firstMax, and skip elements equal to firstMax.',
        approachTag: 'Edge Case',
        createdAt: '5d ago',
      },
    ],
  },

  'two-pointers': {
    id: 'two-pointers',
    category: 'Two Pointers',
    pattern: 'Converging / Partition Two Pointers',
    timeComplexity: 'O(N) — Each pointer moves monotonically',
    spaceComplexity: 'O(1) — In-place pointer manipulation',
    descriptionLead:
      'Maintain two indices (opposite ends `left/right` or slow/fast write cursors) that advance monotonically across sorted or partitionable data without allocating an auxiliary array.',
    requirements: [
      'Pointers must never move backward so total steps are bounded by N.',
      'Perform swaps or comparisons cleanly in O(1) extra memory.',
    ],
    sampleCases: [
      {
        input: 'arr = [1, 2, 4, 6, 8, 9], target = 10',
        output: '[1, 4] (2 + 8) or [0, 5] (1 + 9)',
        explanation: 'Shrinking [left, right] when sum > target and growing left when sum < target finds pairs in O(N).',
      },
      {
        input: 'arr = [0, 1, 0, 3, 12]',
        output: '[1, 3, 12, 0, 0]',
        explanation: 'Fast pointer scans non-zeros while slow pointer tracks next write slot.',
      },
      {
        input: 'arr = [5, 5, 5]',
        output: '0 or [5]',
        explanation: 'Duplicate values are skipped deterministically without losing valid positions.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Sorted or partitionable input', 'Time: O(N) · Space: O(1)'],
    intuition: 'Because monotonicity holds on sorted or partitioned positions, one pointer decision safely eliminates an entire row/column of pairs.',
    formulaInvariant: 'Invariant [Two Pointers]: if f(L, R) < target => L++, else if f(L, R) > target => R--',
    hints: [
      'If using opposite-end pointers, verify whether the array needs to be sorted first.',
      'To skip duplicates cleanly, advance left/right past identical values after recording a match.',
      'For in-place compaction, slow tracks the end of the valid prefix while fast explores ahead.',
    ],
    answerSummary:
      'Place left = 0 and right = n - 1 (or slow/fast from 0), deciding pointer movement via monotonic comparison in O(N) time and O(1) space.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int[] twoSumSorted(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            long sum = (long) nums[l] + nums[r];
            if (sum == target) return new int[]{l, r};
            if (sum < target) l++;
            else r--;
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSumSorted(new int[]{1, 2, 4, 6, 8, 9}, 10)));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

pair<int, int> twoSumSorted(const vector<int>& nums, long long target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l < r) {
        long long sum = (long long)nums[l] + nums[r];
        if (sum == target) return {l, r};
        if (sum < target) ++l;
        else --r;
    }
    return {-1, -1};
}

int main() {
    auto res = twoSumSorted({1, 2, 4, 6, 8, 9}, 10);
    cout << "[" << res.first << ", " << res.second << "]\\n";
    return 0;
}`,
      python: `def two_sum_sorted(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            return [l, r]
        if s < target:
            l += 1
        else:
            r -= 1
    return [-1, -1]

print(two_sum_sorted([1, 2, 4, 6, 8, 9], 10))`,
      js: `function twoSumSorted(nums, target) {
  let l = 0, r = nums.length - 1;
  while (l < r) {
    const sum = nums[l] + nums[r];
    if (sum === target) return [l, r];
    if (sum < target) l++;
    else r--;
  }
  return [-1, -1];
}

console.log(twoSumSorted([1, 2, 4, 6, 8, 9], 10));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static int[] solve(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        // Converge two pointers
        return new int[]{-1, -1};
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(solve(new int[]{1, 2, 4, 6, 8, 9}, 10)));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
pair<int,int> solve(const vector<int>& nums, int target) {
    return {-1, -1};
}
int main() { auto p = solve({1,2,4,6,8,9}, 10); cout << p.first << " " << p.second << "\\n"; }`,
      python: `def solve(nums, target):
    l, r = 0, len(nums) - 1
    return [-1, -1]
print(solve([1, 2, 4, 6, 8, 9], 10))`,
      js: `function solve(nums, target) {
  let l = 0, r = nums.length - 1;
  return [-1, -1];
}
console.log(solve([1, 2, 4, 6, 8, 9], 10));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Nested loops checking every (i, j) pair take O(N^2) time.',
      optimalApproach: 'Use sorted monotonicity or slow/fast write cursor invariant so each index is visited at most once.',
      complexityProof: 'Distance (r - l) decreases by 1 per iteration, giving at most N - 1 steps: O(N) time and O(1) space.',
      edgeCases: ['Unsorted input requiring O(N log N) pre-sort', 'Overflow on nums[l] + nums[r]', 'Duplicate elements causing repeated answers'],
      followUpVariations: ['3Sum / 4Sum with outer fixed loop', 'Container With Most Water', 'Trapping Rain Water two-pointer optimization'],
    },
    dryRunTrace: [
      { step: 1, state: 'l=0 (1), r=5 (9), sum=10', action: 'Sum matches target 10 -> return [0, 5].' },
      { step: 2, state: 'If target=12: sum=10 < 12 -> l=1 (2)', action: 'Left pointer moves right to increase sum.' },
      { step: 3, state: 'l=1 (2), r=5 (9), sum=11 < 12 -> l=2 (4)', action: 'Continue monotonic convergence.' },
    ],
    approachesComparison: [
      { name: 'Nested Pairs', time: 'O(N^2)', space: 'O(1)', tradeoff: 'Times out for N >= 10^4.' },
      { name: 'Hash Map Lookup', time: 'O(N)', space: 'O(N)', tradeoff: 'Works on unsorted arrays but uses extra memory.' },
      { name: 'Two Pointers', time: 'O(N)', space: 'O(1)', tradeoff: 'Zero extra memory when array is already sorted.' },
    ],
    interviewerFollowUps: [
      { question: 'Why is discarding nums[l] safe when nums[l] + nums[r] < target?', answer: 'Because nums[r] is the largest remaining element, pairing nums[l] with anything smaller than nums[r] yields an even smaller sum.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-tp-1',
        author: 'Rohan Kulkarni',
        role: 'Google SWE',
        title: 'Always cast to long before summing two ints',
        body: 'In Java and C++, nums[l] + nums[r] can overflow 32-bit signed integers when values reach 10^9.',
        approachTag: 'Overflow Safety',
        createdAt: '1d ago',
      },
    ],
  },

  'sliding-window': {
    id: 'sliding-window',
    category: 'Sliding Window',
    pattern: 'Dynamic Expand & Shrink Window',
    timeComplexity: 'O(N) — Each element enters & leaves window once',
    spaceComplexity: 'O(K) or O(1) — Window state / frequency table',
    descriptionLead:
      'Maintain a contiguous window `[left..right]` that expands `right` to include elements and contracts `left` whenever the window constraint is violated (or satisfied for minimum windows).',
    requirements: [
      'Both `left` and `right` must only advance forward for amortized O(N) runtime.',
      'Maintain frequency map or running sum incrementally instead of recomputing over `[left..right]`.',
    ],
    sampleCases: [
      {
        input: 'arr = [2, 1, 5, 1, 3, 2], k = 3',
        output: '9',
        explanation: 'Window [5, 1, 3] achieves the maximum subarray sum of 9.',
      },
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'Longest substring without repeating characters is "abc" of length 3.',
      },
      {
        input: 'arr = [2, 3, 1, 2, 4, 3], target = 7',
        output: '2',
        explanation: 'Shortest subarray with sum >= 7 is [4, 3] of length 2.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Contiguous subarray / substring constraint', 'Time: O(N)'],
    intuition: 'Reusing work between overlapping subarrays turns O(N^2) subarray enumeration into amortized O(N).',
    formulaInvariant: 'Invariant [Sliding Window]: while !valid(window) => remove(arr[left++]); best = opt(best, right - left + 1)',
    hints: [
      'Decide first whether the window size is fixed (k) or variable (shrinking while invalid or while valid).',
      'Update your frequency counter or sum on both insertion at `right` and eviction at `left`.',
      'Watch out for negative numbers: variable-size sum windows break monotonicity unless you use Prefix Sum + HashMap or Monotonic Deque.',
    ],
    answerSummary:
      'Expand the right boundary across all N indices and shrink the left boundary only when needed, guaranteeing at most 2N total pointer moves.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int maxSumSubarrayK(int[] arr, int k) {
        if (arr.length < k) return 0;
        int windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += arr[i];
        int best = windowSum;
        for (int r = k; r < arr.length; r++) {
            windowSum += arr[r] - arr[r - k];
            best = Math.max(best, windowSum);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxSumSubarrayK(new int[]{2, 1, 5, 1, 3, 2}, 3));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSumSubarrayK(const vector<int>& arr, int k) {
    if ((int)arr.size() < k) return 0;
    int windowSum = 0;
    for (int i = 0; i < k; i++) windowSum += arr[i];
    int best = windowSum;
    for (int r = k; r < (int)arr.size(); r++) {
        windowSum += arr[r] - arr[r - k];
        best = max(best, windowSum);
    }
    return best;
}

int main() {
    cout << maxSumSubarrayK({2, 1, 5, 1, 3, 2}, 3) << "\\n";
    return 0;
}`,
      python: `def max_sum_subarray_k(arr, k):
    if len(arr) < k:
        return 0
    window_sum = sum(arr[:k])
    best = window_sum
    for r in range(k, len(arr)):
        window_sum += arr[r] - arr[r - k]
        best = max(best, window_sum)
    return best

print(max_sum_subarray_k([2, 1, 5, 1, 3, 2], 3))`,
      js: `function maxSumSubarrayK(arr, k) {
  if (arr.length < k) return 0;
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += arr[i];
  let best = windowSum;
  for (let r = k; r < arr.length; r++) {
    windowSum += arr[r] - arr[r - k];
    if (windowSum > best) best = windowSum;
  }
  return best;
}

console.log(maxSumSubarrayK([2, 1, 5, 1, 3, 2], 3));`,
    },
    starterCode: {
      java: `public class Main {
    public static int solve(int[] arr, int k) {
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(solve(new int[]{2, 1, 5, 1, 3, 2}, 3));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int solve(const vector<int>& arr, int k) { return 0; }
int main() { cout << solve({2,1,5,1,3,2}, 3) << "\\n"; }`,
      python: `def solve(arr, k):
    pass
print(solve([2, 1, 5, 1, 3, 2], 3))`,
      js: `function solve(arr, k) { return 0; }
console.log(solve([2, 1, 5, 1, 3, 2], 3));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Enumerating all subarrays [l..r] and summing takes O(N * K) or O(N^2).',
      optimalApproach: 'Slide the window incrementally: add entering right element, subtract leaving left element.',
      complexityProof: 'Each element is added once and removed at most once -> 2N operations -> O(N) time.',
      edgeCases: ['k > arr.length', 'Window with negative values (requires prefix sum / deque)', 'All distinct vs repeated character checks'],
      followUpVariations: ['Longest Substring with At Most K Distinct Characters', 'Minimum Window Substring', 'Subarrays with K Different Integers via atMost(K) - atMost(K-1)'],
    },
    dryRunTrace: [
      { step: 1, state: 'Initial window [2, 1, 5], sum=8, best=8', action: 'Sum first k=3 elements.' },
      { step: 2, state: 'r=3 (+1, -2): [1, 5, 1], sum=7, best=8', action: 'Slide window right by 1.' },
      { step: 3, state: 'r=4 (+3, -1): [5, 1, 3], sum=9, best=9', action: 'New maximum found at 9.' },
    ],
    approachesComparison: [
      { name: 'Recompute Subarray Sum', time: 'O(N * K)', space: 'O(1)', tradeoff: 'Tails off for large K.' },
      { name: 'Sliding Window', time: 'O(N)', space: 'O(1)', tradeoff: 'Constant update per slide regardless of K.' },
    ],
    interviewerFollowUps: [
      { question: 'How do you count subarrays with EXACTLY K distinct items?', answer: 'Use the classic atMost(K) - atMost(K - 1) sliding window identity because "at most K" is monotonic.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-sw-1',
        author: 'Neha Verma',
        role: 'Amazon SDE',
        title: 'atMost(K) - atMost(K-1) trick unlocks 15+ hard problems',
        body: 'Whenever exact count fails sliding-window monotonicity, count subarrays with at most K and subtract at most K - 1.',
        approachTag: 'Pattern Trick',
        createdAt: '3d ago',
      },
    ],
  },

  'prefix-hashing': {
    id: 'prefix-hashing',
    category: 'Hashing & Prefix Sum',
    pattern: 'Prefix Sum + HashMap Lookup',
    timeComplexity: 'O(N) — Single pass with O(1) average hash lookup',
    spaceComplexity: 'O(N) — Store seen prefix states',
    descriptionLead:
      'Transform subarray range queries `sum(l..r) == k` into `prefix[r] - prefix[l - 1] == k`, storing seen prefix frequencies or earliest indices in a hash map.',
    requirements: [
      'Seed the map with `prefix[0] = 1` (for counting) or `prefix[0] = -1` (for longest length) before iterating.',
      'Works seamlessly even with negative integers and zeros.',
    ],
    sampleCases: [
      {
        input: 'nums = [1, 1, 1], k = 2',
        output: '2',
        explanation: 'Subarrays [0..1] and [1..2] both sum to 2.',
      },
      {
        input: 'nums = [1, -1, 5, -2, 3], k = 3',
        output: '4',
        explanation: 'Longest subarray summing to 3 is [1, -1, 5, -2] of length 4.',
      },
      {
        input: 'nums = [0, 0, 0], k = 0',
        output: '6',
        explanation: 'All 6 contiguous subarrays sum to 0.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Negative & positive integers allowed', 'Time: O(N) · Space: O(N)'],
    intuition: 'Any subarray sum equals the difference of two prefix sums, turning an O(N^2) search for left endpoints into an O(1) hash lookup.',
    formulaInvariant: 'Invariant [Prefix Hash]: targetPrefix = currentPrefix - k; ans += countMap.getOrDefault(targetPrefix, 0)',
    hints: [
      'Why does sliding window fail here? Because negative numbers break monotonicity of the sum.',
      'Initialize map.put(0, 1) (for counts) or map.put(0, -1) (for longest subarray).',
      'Look up (runningSum - k) BEFORE inserting runningSum into the map.',
    ],
    answerSummary:
      'Track running prefix sum and query (prefix - k) in a HashMap initialized with base state 0 for O(N) time.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int prefix = 0, ans = 0;
        for (int x : nums) {
            prefix += x;
            ans += seen.getOrDefault(prefix - k, 0);
            seen.put(prefix, seen.getOrDefault(prefix, 0) + 1);
        }
        return ans;
    }

    public static void main(String[] args) {
        System.out.println(subarraySum(new int[]{1, 1, 1}, 2));
        System.out.println(subarraySum(new int[]{1, -1, 5, -2, 3}, 3));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int subarraySum(const vector<int>& nums, int k) {
    unordered_map<long long, int> seen;
    seen[0] = 1;
    long long prefix = 0;
    int ans = 0;
    for (int x : nums) {
        prefix += x;
        if (seen.count(prefix - k)) ans += seen[prefix - k];
        seen[prefix]++;
    }
    return ans;
}

int main() {
    cout << subarraySum({1, 1, 1}, 2) << "\\n";
    return 0;
}`,
      python: `from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1
    prefix = ans = 0
    for x in nums:
        prefix += x
        ans += seen[prefix - k]
        seen[prefix] += 1
    return ans

print(subarray_sum([1, 1, 1], 2))`,
      js: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let prefix = 0, ans = 0;
  for (const x of nums) {
    prefix += x;
    ans += seen.get(prefix - k) || 0;
    seen.set(prefix, (seen.get(prefix) || 0) + 1);
  }
  return ans;
}

console.log(subarraySum([1, 1, 1], 2));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static int solve(int[] nums, int k) {
        return 0;
    }
    public static void main(String[] args) {
        System.out.println(solve(new int[]{1, 1, 1}, 2));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int solve(const vector<int>& nums, int k) { return 0; }
int main() { cout << solve({1,1,1}, 2) << "\\n"; }`,
      python: `def solve(nums, k):
    pass
print(solve([1, 1, 1], 2))`,
      js: `function solve(nums, k) { return 0; }
console.log(solve([1, 1, 1], 2));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Double loop checking every subarray sum takes O(N^2) time and O(1) space.',
      optimalApproach: 'Store prefix frequencies in an unordered hash table and add seen[prefix - k] at each index.',
      complexityProof: 'N hash queries and N insertions give O(N) expected time and O(N) worst-case space.',
      edgeCases: ['Forgetting base case seen[0] = 1', 'k = 0 (must query BEFORE updating map)', 'Negative prefix remainders in modulo problems ((rem % m + m) % m)'],
      followUpVariations: ['Subarray Sums Divisible by K', 'Contiguous Binary Array Equal 0s and 1s', 'Subarray XOR Equal to K'],
    },
    dryRunTrace: [
      { step: 1, state: 'seen={0:1}, prefix=0', action: 'Initialize empty prefix count.' },
      { step: 2, state: 'x=1 -> prefix=1, query(1-2)=-1 (0), seen={0:1,1:1}', action: 'Store prefix 1.' },
      { step: 3, state: 'x=1 -> prefix=2, query(2-2)=0 (+1), ans=1', action: 'Matched prefix 0.' },
      { step: 4, state: 'x=1 -> prefix=3, query(3-2)=1 (+1), ans=2', action: 'Matched prefix 1 -> total 2.' },
    ],
    approachesComparison: [
      { name: 'Nested Loops', time: 'O(N^2)', space: 'O(1)', tradeoff: 'Simple but quadratic.' },
      { name: 'Prefix + HashMap', time: 'O(N)', space: 'O(N)', tradeoff: 'Handles negatives, zeros, and XOR identically.' },
    ],
    interviewerFollowUps: [
      { question: 'Why insert into the map AFTER querying (prefix - k)?', answer: 'When k = 0, querying after insertion would self-match the current index and count an empty subarray.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-ph-1',
        author: 'Siddharth Rao',
        role: 'Microsoft SWE',
        title: 'Longest vs Count difference is just what you store in Map',
        body: 'Store frequency for counting subarrays, and store earliest index (only putIfAbsent) for longest subarray length.',
        approachTag: 'Prefix Map',
        createdAt: '4d ago',
      },
    ],
  },

  'binary-search': {
    id: 'binary-search',
    category: 'Binary Search',
    pattern: 'Binary Search / Parametric Search on Answer',
    timeComplexity: 'O(N log U) or O(log N)',
    spaceComplexity: 'O(1) — Iterative search bounds',
    descriptionLead:
      'Exploit sorted order or monotonic feasibility predicate `can(mid)` to bisect the search space `[low, high]` cleanly without overflow.',
    requirements: [
      'Use overflow-safe midpoint `mid = low + (high - low) / 2`.',
      'Ensure termination for both `low <= high` exact search and `low < high` boundary search.',
    ],
    sampleCases: [
      {
        input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0',
        output: '4',
        explanation: 'Pivot comparison detects which half is sorted and discards the opposite half in O(log N).',
      },
      {
        input: 'piles = [3, 6, 7, 11], h = 8',
        output: '4',
        explanation: 'Minimum speed k such that total hours <= 8 is 4.',
      },
      {
        input: 'nums = [1, 2, 2, 2, 3], target = 2',
        output: '1 (first) / 3 (last)',
        explanation: 'Lower bound and upper bound find exact occurrence range.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Monotonic predicate or sorted/rotated input', 'Time: O(log N) or O(N log U)'],
    intuition: 'Whenever predicate P(x) flips from false to true once across a domain, binary search locates the threshold in log2(range) checks.',
    formulaInvariant: 'Invariant [Binary Search]: lo..hi always brackets the first index where predicate(mid) holds true.',
    hints: [
      'Identify the search space bounds [lo, hi] carefully (e.g. [max(arr), sum(arr)] for allocation problems).',
      'Write a clean helper boolean feasible(mid) before writing the binary search loop.',
      'Check whether mid = lo + (hi - lo) / 2 avoids signed 32-bit overflow.',
    ],
    answerSummary:
      'Evaluate feasibility at mid = lo + (hi - lo) / 2 and shrink the interval by half each iteration until convergence.',
    code: {
      java: `public class Main {
    public static int searchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 0));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int searchRotated(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int main() {
    cout << searchRotated({4, 5, 6, 7, 0, 1, 2}, 0) << "\\n";
    return 0;
}`,
      python: `def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))`,
      js: `function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}

console.log(searchRotated([4, 5, 6, 7, 0, 1, 2], 0));`,
    },
    starterCode: {
      java: `public class Main {
    public static int solve(int[] nums, int target) { return -1; }
    public static void main(String[] args) {
        System.out.println(solve(new int[]{4, 5, 6, 7, 0, 1, 2}, 0));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int solve(const vector<int>& nums, int target) { return -1; }
int main() { cout << solve({4,5,6,7,0,1,2}, 0) << "\\n"; }`,
      python: `def solve(nums, target):
    return -1
print(solve([4, 5, 6, 7, 0, 1, 2], 0))`,
      js: `function solve(nums, target) { return -1; }
console.log(solve([4, 5, 6, 7, 0, 1, 2], 0));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Linear scan across domain values or array takes O(N) or O(N * Range).',
      optimalApproach: 'Halve the candidate space every step using sorted half detection or monotonic greedy check.',
      complexityProof: 'Interval length divides by 2 each iteration -> O(log N) iterations.',
      edgeCases: ['Duplicates in rotated array (shrink lo++, hi-- when nums[lo]==nums[mid]==nums[hi])', 'Target absent from array', 'Single element'],
      followUpVariations: ['Median of Two Sorted Arrays', 'Allocate Minimum Pages / Painter Partition', 'Aggressive Cows'],
    },
    dryRunTrace: [
      { step: 1, state: 'lo=0, hi=6, mid=3 (7)', action: 'Left half [4..7] sorted; target 0 not in [4..7) -> lo=4.' },
      { step: 2, state: 'lo=4, hi=6, mid=5 (1)', action: 'Left half [0..1] sorted; target 0 in [0..1) -> hi=4.' },
      { step: 3, state: 'lo=4, hi=4, mid=4 (0)', action: 'Found target at index 4.' },
    ],
    approachesComparison: [
      { name: 'Linear Scan', time: 'O(N)', space: 'O(1)', tradeoff: 'Fails strict O(log N) requirement.' },
      { name: 'Binary Search', time: 'O(log N)', space: 'O(1)', tradeoff: 'Logarithmic probes, optimal.' },
    ],
    interviewerFollowUps: [
      { question: 'What breaks when rotated array has duplicates?', answer: 'When nums[lo] == nums[mid] == nums[hi], we cannot tell which half is sorted, so shrink lo++ and hi-- (worst case O(N)).' },
    ],
    starterDiscussions: [
      {
        id: 'disc-bs-1',
        author: 'Kabir Sharma',
        role: 'Competitive Programmer',
        title: 'Consistent template prevents infinite loops',
        body: 'Always store ans = mid and continue tightening hi = mid - 1 (for min valid) or lo = mid + 1 (for max valid) with while (lo <= hi).',
        approachTag: 'Binary Search Template',
        createdAt: '2d ago',
      },
    ],
  },

  'monotonic-stack': {
    id: 'monotonic-stack',
    category: 'Stacks & Queues',
    pattern: 'Monotonic Stack / Nearest Greater-Smaller',
    timeComplexity: 'O(N) — Each index pushed and popped once',
    spaceComplexity: 'O(N) — Stack holds indices',
    descriptionLead:
      'Maintain a strictly monotonic stack of unresolved indices so that each incoming element resolves all smaller (or larger) waiting elements in amortized O(1).',
    requirements: [
      'Push indices rather than values when distance or width matters.',
      'Handle circular arrays by iterating 2 * N with i % N.',
    ],
    sampleCases: [
      {
        input: 'nums = [2, 1, 2, 4, 3]',
        output: '[4, 2, 4, -1, -1]',
        explanation: 'Next greater element to the right for each position.',
      },
      {
        input: 'heights = [2, 1, 5, 6, 2, 3]',
        output: '10',
        explanation: 'Largest rectangle in histogram spans heights 5 and 6 across width 2 (area = 10).',
      },
      {
        input: 's = "()[]{}"',
        output: 'true',
        explanation: 'LIFO stack matches every closing bracket with its nearest open bracket.',
      },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Time: O(N) amortized · Space: O(N)'],
    intuition: 'Elements dominated by a newer candidate can never be the nearest boundary for future elements and can be popped forever.',
    formulaInvariant: 'Invariant [Monotonic Stack]: while !st.empty() && arr[st.peek()] < arr[i] => ans[st.pop()] = arr[i]',
    hints: [
      'Store array indices on the stack so you can compute widths or fill output slots directly.',
      'For histogram/span problems, insert a sentinel 0 height at the end to flush remaining bars.',
      'Check strict (<) vs non-strict (<=) carefully when duplicate heights appear.',
    ],
    answerSummary:
      'Sweep once pushing indices onto a monotonic stack; pop whenever the new element breaks monotonicity to record nearest boundaries in O(N).',
    code: {
      java: `import java.util.*;

public class Main {
    public static int[] nextGreater(int[] nums) {
        int n = nums.length;
        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        Deque<Integer> st = new ArrayDeque<>();
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && nums[st.peek()] < nums[i]) {
                ans[st.pop()] = nums[i];
            }
            st.push(i);
        }
        return ans;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(nextGreater(new int[]{2, 1, 2, 4, 3})));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <stack>
using namespace std;

vector<int> nextGreater(const vector<int>& nums) {
    int n = nums.size();
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && nums[st.top()] < nums[i]) {
            ans[st.top()] = nums[i];
            st.pop();
        }
        st.push(i);
    }
    return ans;
}

int main() {
    for (int x : nextGreater({2, 1, 2, 4, 3})) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
      python: `def next_greater(nums):
    ans = [-1] * len(nums)
    st = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            ans[st.pop()] = x
        st.append(i)
    return ans

print(next_greater([2, 1, 2, 4, 3]))`,
      js: `function nextGreater(nums) {
  const ans = new Array(nums.length).fill(-1);
  const st = [];
  for (let i = 0; i < nums.length; i++) {
    while (st.length && nums[st[st.length - 1]] < nums[i]) {
      ans[st.pop()] = nums[i];
    }
    st.push(i);
  }
  return ans;
}

console.log(nextGreater([2, 1, 2, 4, 3]));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static int[] solve(int[] nums) { return new int[nums.length]; }
    public static void main(String[] args) { System.out.println(Arrays.toString(solve(new int[]{2,1,2,4,3}))); }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
vector<int> solve(const vector<int>& nums) { return {}; }
int main() { auto r = solve({2,1,2,4,3}); cout << r.size() << "\\n"; }`,
      python: `def solve(nums):
    return [-1] * len(nums)
print(solve([2, 1, 2, 4, 3]))`,
      js: `function solve(nums) { return []; }
console.log(solve([2, 1, 2, 4, 3]));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Scanning rightwards from every index i takes O(N^2).',
      optimalApproach: 'Monotonic stack resolves previous smaller elements immediately upon encountering a larger element.',
      complexityProof: 'Every index is pushed once and popped at most once -> max 2N stack ops -> O(N).',
      edgeCases: ['Strictly increasing or decreasing arrays', 'Duplicate values (careful with < vs <= in subarray contribution sums)', 'Circular wrap-around'],
      followUpVariations: ['Largest Rectangle in Histogram', 'Sum of Subarray Minimums', 'Asteroid Collision & Daily Temperatures'],
    },
    dryRunTrace: [
      { step: 1, state: 'i=0 (2): st=[0]', action: 'Push index 0.' },
      { step: 2, state: 'i=1 (1): st=[0, 1]', action: '1 < 2 so stack remains decreasing.' },
      { step: 3, state: 'i=2 (2): pop 1 -> ans[1]=2; st=[0, 2]', action: 'Index 2 resolves index 1.' },
      { step: 4, state: 'i=3 (4): pop 2, 0 -> ans[2]=4, ans[0]=4; st=[3]', action: '4 resolves both remaining elements.' },
    ],
    approachesComparison: [
      { name: 'Rightward Scan', time: 'O(N^2)', space: 'O(1)', tradeoff: 'Quadratic worst case on decreasing input.' },
      { name: 'Monotonic Stack', time: 'O(N)', space: 'O(N)', tradeoff: 'Linear time amortized across all elements.' },
    ],
    interviewerFollowUps: [
      { question: 'Why use ArrayDeque instead of Stack in Java?', answer: 'java.util.Stack is synchronized (legacy Vector subclass), making ArrayDeque significantly faster in single-threaded code.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-ms-1',
        author: 'Ananya Joshi',
        role: 'Atlassian SDE',
        title: 'Store indices, never values, on monotonic stacks',
        body: 'Storing indices lets you fetch both nums[idx] AND compute span/width (i - st.peek() - 1) seamlessly.',
        approachTag: 'Stack Best Practice',
        createdAt: '1d ago',
      },
    ],
  },

  'linked-list': {
    id: 'linked-list',
    category: 'Linked Lists',
    pattern: 'Dummy Sentinel & Slow/Fast Pointers',
    timeComplexity: 'O(N) — Single pointer traversal',
    spaceComplexity: 'O(1) — In-place node relinking',
    descriptionLead:
      'Use a dummy head sentinel to unify head mutations and employ slow/fast or prev/curr/next 3-pointer rewiring for O(1)-space in-place linked list operations.',
    requirements: [
      'Always save `nextTemp = curr.next` before overwriting `curr.next`.',
      'Check `fast != null && fast.next != null` before advancing `fast = fast.next.next`.',
    ],
    sampleCases: [
      {
        input: 'head = [1, 2, 3, 4, 5]',
        output: '[5, 4, 3, 2, 1]',
        explanation: 'Iterative three-pointer reversal flips every next link in O(N).',
      },
      {
        input: 'head = [1, 2, 3, 4], cycle at index 1',
        output: 'true (entry node = 2)',
        explanation: 'Floyd Tortoise & Hare detects cycle meeting point and resets slow to head.',
      },
      {
        input: 'l1 = [1, 2, 4], l2 = [1, 3, 4]',
        output: '[1, 1, 2, 3, 4, 4]',
        explanation: 'Dummy node stitches two sorted lists without head special cases.',
      },
    ],
    constraints: ['0 <= N <= 10^5', 'In-place O(1) extra memory', 'Handle empty / 1-node lists'],
    intuition: 'Dummy sentinels eliminate null-head branches, while 2x speed pointers measure halves or detect cycles without hashing.',
    formulaInvariant: 'Invariant [Linked List]: next = curr.next; curr.next = prev; prev = curr; curr = next',
    hints: [
      'Create a ListNode dummy = new ListNode(0) whenever the head node itself might change.',
      'For K-group or middle-split operations, locate the boundary node before disconnecting pointers.',
      'To find cycle entry after fast == slow, reset one pointer to head and advance both by 1 step.',
    ],
    answerSummary:
      'Relink pointers in place using prev/curr/next (or slow/fast + dummy sentinel) for O(N) time and O(1) space.',
    code: {
      java: `public class Main {
    static class Node {
        int val; Node next;
        Node(int v) { val = v; }
    }

    public static Node reverseList(Node head) {
        Node prev = null, curr = head;
        while (curr != null) {
            Node nxt = curr.next;
            curr.next = prev;
            prev = curr;
            curr = nxt;
        }
        return prev;
    }

    public static void main(String[] args) {
        Node h = new Node(1); h.next = new Node(2); h.next.next = new Node(3);
        Node rev = reverseList(h);
        while (rev != null) { System.out.print(rev.val + " "); rev = rev.next; }
    }
}`,
      cpp: `#include <iostream>
using namespace std;

struct Node { int val; Node* next; Node(int v): val(v), next(nullptr) {} };

Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}

int main() {
    Node* h = new Node(1); h->next = new Node(2); h->next->next = new Node(3);
    Node* rev = reverseList(h);
    while (rev) { cout << rev->val << " "; rev = rev->next; }
    return 0;
}`,
      python: `class Node:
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

h = Node(1, Node(2, Node(3)))
cur = reverse_list(h)
out = []
while cur:
    out.append(cur.val)
    cur = cur.next
print(out)`,
      js: `class Node {
  constructor(val, next = null) { this.val = val; this.next = next; }
}

function reverseList(head) {
  let prev = null, curr = head;
  while (curr) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}

const rev = reverseList(new Node(1, new Node(2, new Node(3))));
console.log(rev.val, rev.next.val, rev.next.next.val);`,
    },
    starterCode: {
      java: `public class Main {
    static class Node { int val; Node next; Node(int v){val=v;} }
    public static Node reverseList(Node head) { return head; }
    public static void main(String[] args) { System.out.println("Ready"); }
}`,
      cpp: `#include <iostream>
using namespace std;
struct Node { int val; Node* next; Node(int v): val(v), next(nullptr) {} };
int main() { cout << "Ready\\n"; }`,
      python: `class Node:
    def __init__(self, val, nxt=None): self.val, self.next = val, nxt
print("Ready")`,
      js: `class Node { constructor(val, next = null) { this.val = val; this.next = next; } }
console.log("Ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Copying values into an ArrayList and rebuilding links uses O(N) extra space.',
      optimalApproach: 'Three-pointer iterative reversal or slow/fast traversal modifies pointers directly in O(1) memory.',
      complexityProof: 'One sequential walk visits each node once: O(N) time, O(1) auxiliary space.',
      edgeCases: ['Null head', 'Single node', 'Two-node cycle or self-loop'],
      followUpVariations: ['Reverse Nodes in K-Group', 'Copy List with Random Pointer', 'LRU Cache (Doubly Linked List + HashMap)'],
    },
    dryRunTrace: [
      { step: 1, state: 'prev=null, curr=1 -> 2 -> 3', action: 'Save nxt=2, point 1->null.' },
      { step: 2, state: 'prev=1, curr=2 -> 3', action: 'Save nxt=3, point 2->1.' },
      { step: 3, state: 'prev=2, curr=3 -> null', action: 'Point 3->2, curr=null, return prev=3.' },
    ],
    approachesComparison: [
      { name: 'Recursive Reversal', time: 'O(N)', space: 'O(N) stack', tradeoff: 'Can cause StackOverflow for N > 10^5.' },
      { name: 'Iterative Pointers', time: 'O(N)', space: 'O(1)', tradeoff: 'Zero recursion overhead; production-safe.' },
    ],
    interviewerFollowUps: [
      { question: 'Why does Floyd cycle entry proof work?', answer: 'If distance to cycle start is L and cycle length is C, meeting inside cycle satisfies 2(L + x) = L + x + k*C, so L = k*C - x.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-ll-1',
        author: 'Vikram Patel',
        role: 'PayPal SDE',
        title: 'Iterative > Recursive for Linked Lists with 10^5 nodes',
        body: 'In interviews, mention recursion stack overflow risk at N = 10^5 and prefer the O(1) iterative loop.',
        approachTag: 'Production Tip',
        createdAt: '6d ago',
      },
    ],
  },

  'trees-bst': {
    id: 'trees-bst',
    category: 'Trees & BST',
    pattern: 'Tree DFS Post-Order / BFS Level Traversal',
    timeComplexity: 'O(N) — Visit each node once',
    spaceComplexity: 'O(H) — Recursion stack (H = tree height)',
    descriptionLead:
      'Compute subtree properties recursively in bottom-up post-order (height, diameter, balanced check, LCA) or process levels via BFS queue.',
    requirements: [
      'Return aggregate tuples or maintain global best when path passes through a node.',
      'Validate BST bounds with `(minBound, maxBound)` rather than comparing only immediate children.',
    ],
    sampleCases: [
      {
        input: 'root = [3, 9, 20, null, null, 15, 7]',
        output: 'Height: 3 / Level Order: [[3], [9, 20], [15, 7]]',
        explanation: 'Post-order combines left height 1 and right height 2 into 1 + max(1, 2) = 3.',
      },
      {
        input: 'root = [1, 2, 3, 4, 5]',
        output: 'Diameter: 3',
        explanation: 'Longest path 4 -> 2 -> 1 -> 3 has 3 edges.',
      },
      {
        input: 'root = [5, 1, 4, null, null, 3, 6]',
        output: 'false (Invalid BST)',
        explanation: 'Node 3 is in right subtree of 5, violating range (5, +inf).',
      },
    ],
    constraints: ['0 <= N <= 10^5', 'Tree depth up to N (skewed)', 'Time: O(N) · Space: O(H)'],
    intuition: 'Every node combines exact answers from its left and right subtrees in one bottom-up DFS pass.',
    formulaInvariant: 'Invariant [Tree Post-Order]: res(u) = combine(u.val, dfs(u.left), dfs(u.right))',
    hints: [
      'Avoid calling height() inside another DFS — that makes it O(N^2). Return height from the same post-order call.',
      'For BST validation, pass 64-bit Long.MIN_VALUE and Long.MAX_VALUE bounds down the recursion.',
      'For Level Order BFS, snapshot levelSize = queue.size() at the start of each level.',
    ],
    answerSummary:
      'Use a single O(N) bottom-up DFS returning subtree info (or level-by-level BFS queue) to compute global tree metrics without redundant traversals.',
    code: {
      java: `public class Main {
    static class TreeNode {
        int val; TreeNode left, right;
        TreeNode(int v) { val = v; }
    }
    static int bestDiameter = 0;

    static int depth(TreeNode root) {
        if (root == null) return 0;
        int l = depth(root.left);
        int r = depth(root.right);
        bestDiameter = Math.max(bestDiameter, l + r);
        return 1 + Math.max(l, r);
    }

    public static void main(String[] args) {
        TreeNode r = new TreeNode(1);
        r.left = new TreeNode(2); r.right = new TreeNode(3);
        r.left.left = new TreeNode(4); r.left.right = new TreeNode(5);
        bestDiameter = 0;
        depth(r);
        System.out.println("Diameter: " + bestDiameter);
    }
}`,
      cpp: `#include <iostream>
#include <algorithm>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; TreeNode(int v): val(v), left(nullptr), right(nullptr) {} };

int depth(TreeNode* root, int& diam) {
    if (!root) return 0;
    int l = depth(root->left, diam);
    int r = depth(root->right, diam);
    diam = max(diam, l + r);
    return 1 + max(l, r);
}

int main() {
    TreeNode* r = new TreeNode(1);
    r->left = new TreeNode(2); r->right = new TreeNode(3);
    r->left->left = new TreeNode(4); r->left->right = new TreeNode(5);
    int diam = 0;
    depth(r, diam);
    cout << "Diameter: " << diam << "\\n";
    return 0;
}`,
      python: `class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def diameter(root):
    best = 0
    def dfs(node):
        nonlocal best
        if not node:
            return 0
        l, r = dfs(node.left), dfs(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    dfs(root)
    return best

r = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3))
print("Diameter:", diameter(r))`,
      js: `class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val; this.left = left; this.right = right;
  }
}

function diameter(root) {
  let best = 0;
  function dfs(node) {
    if (!node) return 0;
    const l = dfs(node.left), r = dfs(node.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
  }
  dfs(root);
  return best;
}

const r = new TreeNode(1, new TreeNode(2, new TreeNode(4), new TreeNode(5)), new TreeNode(3));
console.log("Diameter:", diameter(r));`,
    },
    starterCode: {
      java: `public class Main {
    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){val=v;} }
    public static void main(String[] args) { System.out.println("Tree ready"); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "Tree ready\\n"; }`,
      python: `def solve():
    pass
print("Tree ready")`,
      js: `console.log("Tree ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Recomputing subtree height separately at every node gives O(N^2) on skewed trees.',
      optimalApproach: 'Compute height and update global optimum simultaneously inside one post-order traversal.',
      complexityProof: 'Each node is visited once: O(N) time and O(H) recursion stack (O(log N) balanced, O(N) skewed).',
      edgeCases: ['Null root', 'Single node (0 edges)', 'Negative node values in Maximum Path Sum (clamp child gains with max(0, gain))'],
      followUpVariations: ['Binary Tree Maximum Path Sum', 'Lowest Common Ancestor (LCA)', 'Serialize and Deserialize Binary Tree'],
    },
    dryRunTrace: [
      { step: 1, state: 'Visit leaves 4, 5 -> each returns height 1', action: 'Base leaves contribute 1 edge upward.' },
      { step: 2, state: 'At node 2: l=1, r=1 -> diam=max(0, 2)=2, ret=2', action: 'Update diameter passing through 2.' },
      { step: 3, state: 'At node 1: l=2, r=1 -> diam=max(2, 3)=3, ret=3', action: 'Global diameter is 3.' },
    ],
    approachesComparison: [
      { name: 'Top-Down Naive Height', time: 'O(N^2)', space: 'O(H)', tradeoff: 'Recalculates heights repeatedly.' },
      { name: 'Single Bottom-Up DFS', time: 'O(N)', space: 'O(H)', tradeoff: 'Optimal single-pass recursion.' },
    ],
    interviewerFollowUps: [
      { question: 'How do you handle a skewed tree of depth 10^5 without stack overflow?', answer: 'Convert recursion to an explicit stack with post-order state tuple or Morris O(1)-space threaded traversal.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-tree-1',
        author: 'Meera Iyer',
        role: 'Flipkart SDE II',
        title: 'Separate "path through node" from "path returned to parent"',
        body: 'In Diameter & Max Path Sum, you update global max using BOTH children (l + r + val), but only return ONE branch (max(l, r) + val) upward.',
        approachTag: 'Tree DP Pattern',
        createdAt: '2d ago',
      },
    ],
  },

  'heaps-greedy': {
    id: 'heaps-greedy',
    category: 'Heaps & Greedy',
    pattern: 'Priority Queue / Greedy Exchange',
    timeComplexity: 'O(N log K) or O(N log N)',
    spaceComplexity: 'O(K) or O(N)',
    descriptionLead:
      'Sort events by end time / greedy criterion or maintain a bounded Heap of size K so top candidates are always accessible in O(1) and updated in O(log K).',
    requirements: [
      'Prove the greedy choice property or maintain heap size invariant <= K.',
      'For intervals, choose start-time sort (merge) vs end-time sort (non-overlapping selection).',
    ],
    sampleCases: [
      {
        input: 'nums = [3, 2, 1, 5, 6, 4], k = 2',
        output: '5',
        explanation: 'Min-Heap of size 2 retains [5, 6]; heap top is the 2nd largest element (5).',
      },
      {
        input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]',
        output: '[[1, 6], [8, 10], [15, 18]]',
        explanation: 'Sorted by start time, overlapping [1,3] and [2,6] merge into [1,6].',
      },
      {
        input: 'tasks = ["A","A","A","B","B","B"], n = 2',
        output: '8',
        explanation: 'Greedy max-frequency cooldown formula yields 8 intervals.',
      },
    ],
    constraints: ['1 <= K <= N <= 2 * 10^5', 'Time: O(N log K)'],
    intuition: 'A Min-Heap of size K acts as a selective filter keeping only the top K largest elements while evicting smaller ones immediately.',
    formulaInvariant: 'Invariant [Bounded Heap]: if heap.size() > K => heap.poll(); top() == K-th rank',
    hints: [
      'To find the K-th LARGEST element, use a MIN-heap of size K (not a max-heap of size N).',
      'For interval merging, sort by start time; for maximum disjoint intervals, sort by end time.',
      'Check if Quickselect gives O(N) average time when K is large.',
    ],
    answerSummary:
      'Maintain a Min-Heap capped at K elements (or sort intervals greedily) for O(N log K) runtime and O(K) space.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int kthLargest(int[] nums, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : nums) {
            pq.offer(x);
            if (pq.size() > k) pq.poll();
        }
        return pq.peek();
    }

    public static void main(String[] args) {
        System.out.println(kthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int kthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if ((int)pq.size() > k) pq.pop();
    }
    return pq.top();
}

int main() {
    cout << kthLargest({3, 2, 1, 5, 6, 4}, 2) << "\\n";
    return 0;
}`,
      python: `import heapq

def kth_largest(nums, k):
    pq = []
    for x in nums:
        heapq.heappush(pq, x)
        if len(pq) > k:
            heapq.heappop(pq)
    return pq[0]

print(kth_largest([3, 2, 1, 5, 6, 4], 2))`,
      js: `function kthLargest(nums, k) {
  // Min-heap simulation or Quickselect in JS
  const sorted = [...nums].sort((a, b) => b - a);
  return sorted[k - 1];
}

console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static int solve(int[] nums, int k) { return 0; }
    public static void main(String[] args) { System.out.println(solve(new int[]{3,2,1,5,6,4}, 2)); }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int solve(const vector<int>& nums, int k) { return 0; }
int main() { cout << solve({3,2,1,5,6,4}, 2) << "\\n"; }`,
      python: `def solve(nums, k):
    pass
print(solve([3, 2, 1, 5, 6, 4], 2))`,
      js: `function solve(nums, k) { return 0; }
console.log(solve([3, 2, 1, 5, 6, 4], 2));`,
    },
    fivePointAnalysis: {
      bruteForce: 'Full sort takes O(N log N) time and O(N) space even when K is tiny (e.g. K = 3).',
      optimalApproach: 'Bounded Min-Heap of size K (O(N log K)) or randomized Quickselect (O(N) average).',
      complexityProof: 'N insertions/evictions on heap of size <= K -> O(N log K) time, O(K) space.',
      edgeCases: ['K = 1 or K = N', 'Negative values', 'Duplicates (distinct K-th vs non-distinct K-th)'],
      followUpVariations: ['Merge K Sorted Lists', 'Find Median from Data Stream (Two Heaps)', 'Reorganize String'],
    },
    dryRunTrace: [
      { step: 1, state: 'Offer 3, 2 -> heap=[2, 3]', action: 'Size reaches K=2.' },
      { step: 2, state: 'Offer 1 -> pop 1 -> heap=[2, 3]', action: 'Smallest element evicted.' },
      { step: 3, state: 'Offer 5, 6, 4 -> heap=[5, 6]', action: 'Final top of min-heap is 5.' },
    ],
    approachesComparison: [
      { name: 'Full Sort', time: 'O(N log N)', space: 'O(N)', tradeoff: 'Simple but slower when K << N.' },
      { name: 'Min-Heap (size K)', time: 'O(N log K)', space: 'O(K)', tradeoff: 'Streaming friendly & bounded memory.' },
      { name: 'Quickselect', time: 'O(N) avg', space: 'O(1)', tradeoff: 'Fastest in-memory when mutating input is allowed.' },
    ],
    interviewerFollowUps: [
      { question: 'When should you prefer Min-Heap over Quickselect?', answer: 'When input arrives as a stream, cannot be mutated, or worst-case O(N^2) Quickselect pivots are unacceptable.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-heap-1',
        author: 'Devansh Gupta',
        role: 'Goldman Sachs Quant',
        title: 'Remember the counter-intuitive heap polarity rule',
        body: 'K-th LARGEST needs a MIN-heap (so the smallest of the top K sits at root ready for eviction); K-th SMALLEST needs a MAX-heap.',
        approachTag: 'Heap Polarity',
        createdAt: '3d ago',
      },
    ],
  },

  'graphs-shortest': {
    id: 'graphs-shortest',
    category: 'Graphs',
    pattern: 'BFS / DFS / Dijkstra Priority Queue',
    timeComplexity: 'O((V + E) log V) or O(V + E)',
    spaceComplexity: 'O(V + E) — Adjacency list & dist/visited',
    descriptionLead:
      'Represent relationships as an adjacency list and traverse via BFS (unweighted shortest path), DFS (components/cycles), Kahn Topological Sort (DAG), or Dijkstra Min-Heap (non-negative weights).',
    requirements: [
      'Mark nodes visited upon ENQUEUE in BFS to prevent exponential duplicate pushes.',
      'Skip stale priority queue entries in Dijkstra with `if (d > dist[u]) continue;`.',
    ],
    sampleCases: [
      {
        input: 'n = 4, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1]], src = 0',
        output: 'dist = [0, 3, 1, 4]',
        explanation: 'Path 0 -> 2 -> 1 -> 3 costs 1 + 2 + 1 = 4.',
      },
      {
        input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]',
        output: '2 islands',
        explanation: 'Two connected components of 1s via 4-directional DFS/BFS.',
      },
      {
        input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
        output: '[0, 1, 2, 3]',
        explanation: 'Kahn indegree-0 BFS produces a valid topological ordering.',
      },
    ],
    constraints: ['1 <= V <= 10^5', '0 <= E <= 2 * 10^5', 'Non-negative weights for Dijkstra'],
    intuition: 'Every edge relaxation checks if going through node u improves the known distance to neighbor v.',
    formulaInvariant: 'Invariant [Graph Relaxation]: if dist[u] + w < dist[v] => dist[v] = dist[u] + w; pq.push(dist[v], v)',
    hints: [
      'Build an adjacency list from the edge list first instead of scanning all edges per node.',
      'Use 64-bit long distances if edge weights can sum past 2 * 10^9.',
      'For grid BFS/DFS, reuse a static 4-dir array dirs = {{1,0},{-1,0},{0,1},{0,-1}}.',
    ],
    answerSummary:
      'Construct an adjacency list and run BFS/DFS (unweighted) or Dijkstra Min-Heap with lazy deletion (`d > dist[u]`) in O((V + E) log V).',
    code: {
      java: `import java.util.*;

public class Main {
    public static int[] dijkstra(int n, int[][] edges, int src) {
        List<List<int[]>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        for (int[] e : edges) g.get(e[0]).add(new int[]{e[1], e[2]});

        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, src});

        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d > dist[u]) continue;
            for (int[] nx : g.get(u)) {
                int v = nx[0], w = nx[1];
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.offer(new int[]{dist[v], v});
                }
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        int[][] edges = {{0,1,4},{0,2,1},{2,1,2},{1,3,1}};
        System.out.println(Arrays.toString(dijkstra(4, edges, 0)));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

vector<int> dijkstra(int n, vector<vector<int>>& edges, int src) {
    vector<vector<pair<int,int>>> g(n);
    for (auto& e : edges) g[e[0]].push_back({e[1], e[2]});
    vector<int> dist(n, INT_MAX);
    dist[src] = 0;
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : g[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}

int main() {
    vector<vector<int>> edges = {{0,1,4},{0,2,1},{2,1,2},{1,3,1}};
    for (int d : dijkstra(4, edges, 0)) cout << d << " ";
    return 0;
}`,
      python: `import heapq

def dijkstra(n, edges, src):
    g = [[] for _ in range(n)]
    for u, v, w in edges:
        g[u].append((v, w))
    dist = [float('inf')] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist

print(dijkstra(4, [[0,1,4],[0,2,1],[2,1,2],[1,3,1]], 0))`,
      js: `function dijkstra(n, edges, src) {
  const g = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) g[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const pq = [[0, src]];
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue;
    for (const [v, w] of g[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push([dist[v], v]);
      }
    }
  }
  return dist;
}

console.log(dijkstra(4, [[0,1,4],[0,2,1],[2,1,2],[1,3,1]], 0));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static int[] solve(int n, int[][] edges, int src) { return new int[n]; }
    public static void main(String[] args) { System.out.println("Graph ready"); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "Graph ready\\n"; }`,
      python: `def solve():
    pass
print("Graph ready")`,
      js: `console.log("Graph ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Bellman-Ford runs V * E relaxations even when weights are positive.',
      optimalApproach: 'Dijkstra greedily expands the globally closest unsettled vertex via Min-Heap.',
      complexityProof: 'Each edge relaxes at most once and pushes into a heap of size O(E): O((V + E) log V).',
      edgeCases: ['Disconnected nodes (dist == INF)', 'Negative edge weights (use Bellman-Ford / SPFA)', 'Self-loops & parallel edges'],
      followUpVariations: ['0-1 BFS using Deque when weights are {0, 1}', 'Bellman-Ford with K stops', 'Floyd-Warshall All-Pairs Shortest Path'],
    },
    dryRunTrace: [
      { step: 1, state: 'pq=[(0,0)], dist=[0, INF, INF, INF]', action: 'Pop node 0; relax edge to 1 (4) and 2 (1).' },
      { step: 2, state: 'pq=[(1,2), (4,1)], dist=[0, 4, 1, INF]', action: 'Pop node 2 (d=1); relax 2->1 to cost 1+2=3!' },
      { step: 3, state: 'Pop (3,1); relax 1->3 to cost 4; ignore stale (4,1)', action: 'Shortest distances [0, 3, 1, 4].' },
    ],
    approachesComparison: [
      { name: 'Bellman-Ford', time: 'O(V * E)', space: 'O(V)', tradeoff: 'Handles negative weights but slower on dense graphs.' },
      { name: 'Dijkstra Min-Heap', time: 'O((V + E) log V)', space: 'O(V + E)', tradeoff: 'Fastest for non-negative edge weights.' },
    ],
    interviewerFollowUps: [
      { question: 'Why does Dijkstra fail with negative edges?', answer: 'Once a node u is popped, Dijkstra assumes dist[u] is final; a later negative edge could violate that invariant.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-gr-1',
        author: 'Tanvi Deshmukh',
        role: 'Uber SDE II',
        title: 'Do NOT use a visited[] set if you do lazy deletion correctly',
        body: 'In Dijkstra, checking `if (d > dist[u]) continue;` is cleaner and handles multiple pushes in the priority queue reliably.',
        approachTag: 'Dijkstra Tip',
        createdAt: '2d ago',
      },
    ],
  },

  'dp-classic': {
    id: 'dp-classic',
    category: 'Dynamic Programming',
    pattern: 'State Transition & Space-Optimized DP',
    timeComplexity: 'O(N * S) — Polynomial over DP states',
    spaceComplexity: 'O(S) or O(N) — Rolling array optimization',
    descriptionLead:
      'Break overlapping subproblems into clean states `dp[i]`, define the recurrence transition and base cases, then roll out bottom-up or memoize top-down.',
    requirements: [
      'Identify state variables completely (index, remaining capacity/state).',
      'Compress 2D DP tables to 1D when row `i` only depends on row `i - 1`.',
    ],
    sampleCases: [
      {
        input: 'coins = [1, 2, 5], amount = 11',
        output: '3',
        explanation: '11 = 5 + 5 + 1 uses 3 coins (optimal).',
      },
      {
        input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        output: '6',
        explanation: 'Kadane subarray [4, -1, 2, 1] has maximum sum 6.',
      },
      {
        input: 'word1 = "horse", word2 = "ros"',
        output: '3',
        explanation: 'Edit Distance takes 3 character operations.',
      },
    ],
    constraints: ['1 <= N <= 10^4', 'Overlapping subproblems + optimal substructure', 'Time: O(N * C)'],
    intuition: 'Every subproblem solution is cached once so identical recursive states are never recomputed.',
    formulaInvariant: 'Invariant [DP Recurrence]: dp[s] = min/max/sum_{choice} (cost + dp[prev(s, choice)])',
    hints: [
      'Write the brute-force recursive relation f(idx, state) first — memoization is only 3 extra lines.',
      'Check base cases: amount == 0 returns 0, negative amount returns INF.',
      'Remember unbounded knapsack iterates forward (0 -> W), while 0/1 knapsack iterates backward (W -> w).',
    ],
    answerSummary:
      'Use bottom-up tabulation over state space dp[0..amount] initialized with INF (and dp[0] = 0) for O(N * amount) time.',
    code: {
      java: `import java.util.*;

public class Main {
    public static int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    public static void main(String[] args) {
        System.out.println(coinChange(new int[]{1, 2, 5}, 11));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int coinChange(const vector<int>& coins, int amount) {
    vector<int> dp(amount + 1, amount + 1);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

int main() {
    cout << coinChange({1, 2, 5}, 11) << "\\n";
    return 0;
}`,
      python: `def coin_change(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return -1 if dp[amount] > amount else dp[amount]

print(coin_change([1, 2, 5], 11))`,
      js: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a) dp[a] = Math.min(dp[a], 1 + dp[a - c]);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}

console.log(coinChange([1, 2, 5], 11));`,
    },
    starterCode: {
      java: `public class Main {
    public static int solve(int[] coins, int amount) { return -1; }
    public static void main(String[] args) { System.out.println(solve(new int[]{1,2,5}, 11)); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "DP ready\\n"; }`,
      python: `def solve():
    pass
print("DP ready")`,
      js: `console.log("DP ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Pure recursion branches K ways up to depth amount -> exponential O(K^amount).',
      optimalApproach: 'Bottom-up 1D DP computes each sub-amount once using previously solved states.',
      complexityProof: 'Outer loop amount iterations * inner loop len(coins) = O(N * amount) time, O(amount) space.',
      edgeCases: ['amount == 0 (return 0)', 'Impossible target (use amount + 1 sentinel instead of Integer.MAX_VALUE to avoid overflow on 1 + dp[...])'],
      followUpVariations: ['Coin Change II (number of combinations — coins outer loop)', '0/1 Knapsack', 'Longest Increasing Subsequence O(N log N)'],
    },
    dryRunTrace: [
      { step: 1, state: 'dp[0]=0, dp[1]=1, dp[2]=1', action: 'Base amounts filled with 1 coin.' },
      { step: 2, state: 'dp[5]=1, dp[6]=2 (5+1), dp[10]=2 (5+5)', action: 'Combine coin 5 with smaller states.' },
      { step: 3, state: 'dp[11]=min(dp[10]+1, dp[9]+1, dp[6]+1) = 3', action: 'Optimal answer is 3.' },
    ],
    approachesComparison: [
      { name: 'Greedy Largest Coin', time: 'O(N log N)', space: 'O(1)', tradeoff: 'WRONG for arbitrary denominations like [1, 3, 4], amount=6!' },
      { name: 'Bottom-Up DP', time: 'O(N * amount)', space: 'O(amount)', tradeoff: 'Always exact across all denominations.' },
    ],
    interviewerFollowUps: [
      { question: 'What changes between counting permutations vs combinations of coins?', answer: 'Combinations put coins in the outer loop and amounts in the inner loop; permutations put amount outer and coins inner.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-dp-1',
        author: 'Karan Malhotra',
        role: 'Meta SWE',
        title: 'Never initialize min-DP tables with Integer.MAX_VALUE',
        body: 'Using amount + 1 (or 1e9) prevents signed overflow when computing 1 + dp[a - c].',
        approachTag: 'DP Bug Prevention',
        createdAt: '1d ago',
      },
    ],
  },

  'backtracking-trie': {
    id: 'backtracking-trie',
    category: 'Backtracking & Tries',
    pattern: 'Decision Tree Search & Pruning / Prefix Trie',
    timeComplexity: 'O(2^N * N) or O(N! * N) with early pruning',
    spaceComplexity: 'O(N) recursion depth + trie nodes',
    descriptionLead:
      'Explore candidate choices via choose -> explore -> unchoose recursion, pruning dead branches early using bitmasks, sorted duplicate skips, or a prefix Trie.',
    requirements: [
      'Always undo state mutations (backtrack) before returning to parent frame.',
      'Sort input and skip `i > start && nums[i] == nums[i - 1]` to prevent duplicate combinations.',
    ],
    sampleCases: [
      {
        input: 'nums = [1, 2, 3]',
        output: '[[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]]',
        explanation: '2^3 = 8 subsets explored cleanly via backtracking.',
      },
      {
        input: 'n = 4 (N-Queens)',
        output: '2 distinct board solutions',
        explanation: 'Col, diag1 (r-c), diag2 (r+c) sets prune invalid placements in O(1).',
      },
      {
        input: 'words = ["apple", "app"]',
        output: 'search("app") -> true, startsWith("ap") -> true',
        explanation: '26-way Trie shares common prefix nodes.',
      },
    ],
    constraints: ['1 <= N <= 15 (exponential) or 1 <= totalChars <= 10^5 (Trie)', 'Early branch pruning required'],
    intuition: 'State-space search explores every valid extension while restoring state on return so one buffer serves all branches.',
    formulaInvariant: 'Invariant [Backtrack]: path.add(choice); dfs(nextState); path.removeLast()',
    hints: [
      'Pass `start` index for combinations/subsets, or a `used[]` boolean array for permutations.',
      'Clone the current path (`new ArrayList<>(path)`) when storing a completed solution.',
      'For Word Search grids, temporarily mark board[r][c] = "#" instead of allocating a visited matrix.',
    ],
    answerSummary:
      'Use choose -> recurse -> unchoose backtracking with O(1) conflict bitmasks/sets (or Trie prefix pruning) to enumerate valid states cleanly.',
    code: {
      java: `import java.util.*;

public class Main {
    public static List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(0, nums, new ArrayList<>(), res);
        return res;
    }

    static void dfs(int idx, int[] nums, List<Integer> path, List<List<Integer>> res) {
        res.add(new ArrayList<>(path));
        for (int i = idx; i < nums.length; i++) {
            path.add(nums[i]);
            dfs(i + 1, nums, path, res);
            path.remove(path.size() - 1);
        }
    }

    public static void main(String[] args) {
        System.out.println(subsets(new int[]{1, 2, 3}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

void dfs(int idx, const vector<int>& nums, vector<int>& path, vector<vector<int>>& res) {
    res.push_back(path);
    for (int i = idx; i < (int)nums.size(); i++) {
        path.push_back(nums[i]);
        dfs(i + 1, nums, path, res);
        path.pop_back();
    }
}

int main() {
    vector<vector<int>> res;
    vector<int> path, nums = {1, 2, 3};
    dfs(0, nums, path, res);
    cout << "Subsets: " << res.size() << "\\n";
    return 0;
}`,
      python: `def subsets(nums):
    res = []
    def dfs(idx, path):
        res.append(path[:])
        for i in range(idx, len(nums)):
            path.append(nums[i])
            dfs(i + 1, path)
            path.pop()
    dfs(0, [])
    return res

print(subsets([1, 2, 3]))`,
      js: `function subsets(nums) {
  const res = [];
  function dfs(idx, path) {
    res.push([...path]);
    for (let i = idx; i < nums.length; i++) {
      path.push(nums[i]);
      dfs(i + 1, path);
      path.pop();
    }
  }
  dfs(0, []);
  return res;
}

console.log(subsets([1, 2, 3]));`,
    },
    starterCode: {
      java: `import java.util.*;
public class Main {
    public static List<List<Integer>> solve(int[] nums) { return new ArrayList<>(); }
    public static void main(String[] args) { System.out.println(solve(new int[]{1,2,3})); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "Backtracking ready\\n"; }`,
      python: `def solve():
    pass
print("Backtracking ready")`,
      js: `console.log("Backtracking ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Generating all combinations blindly without pruning explores invalid prefixes unnecessarily.',
      optimalApproach: 'Prune infeasible subtrees at the earliest violating node and undo mutations on return.',
      complexityProof: 'At most 2^N subset leaves, each copied in O(N) -> O(N * 2^N) time, O(N) auxiliary stack.',
      edgeCases: ['Empty set input', 'Duplicate elements requiring sort + skip condition', 'Shallow copy bug (forgetting to copy path list)'],
      followUpVariations: ['N-Queens with Bitmasks', 'Word Search II (Trie + Grid DFS)', 'Palindrome Partitioning'],
    },
    dryRunTrace: [
      { step: 1, state: 'idx=0, path=[] -> record []', action: 'Start recursion at root.' },
      { step: 2, state: 'Choose 1 -> [1] -> Choose 2 -> [1,2] -> [1,2,3]', action: 'Descend leftmost branch.' },
      { step: 3, state: 'Pop 3, Pop 2 -> Choose 3 -> [1,3]', action: 'Unwind and explore next branches.' },
    ],
    approachesComparison: [
      { name: 'Bitmask Iteration', time: 'O(N * 2^N)', space: 'O(1) aux', tradeoff: 'Clean for subsets, harder when constraints prune mid-way.' },
      { name: 'Backtracking DFS', time: 'O(N * 2^N) worst', space: 'O(N)', tradeoff: 'Allows aggressive pruning for N-Queens/Sudoku.' },
    ],
    interviewerFollowUps: [
      { question: 'How do you skip duplicates in Subsets II cleanly?', answer: 'Sort nums first, then in the loop skip if `i > start && nums[i] == nums[i - 1]`.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-bt-1',
        author: 'Shreya Nair',
        role: 'Adobe MTS',
        title: 'Copy the path when pushing to res!',
        body: 'Pushing `path` directly without `[...path]` / `new ArrayList<>(path)` leaves you with empty lists at the end of recursion.',
        approachTag: 'Classic Pitfall',
        createdAt: '2d ago',
      },
    ],
  },

  'segment-bit-dsu': {
    id: 'segment-bit-dsu',
    category: 'Segment Trees & DSU',
    pattern: 'Segment Tree / Fenwick BIT / Union-Find DSU',
    timeComplexity: 'O(log N) per query/update or O(alpha(N))',
    spaceComplexity: 'O(N) — Compact tree or parent/rank arrays',
    descriptionLead:
      'Support dynamic range queries & point/lazy updates in O(log N) via Segment Tree / Fenwick Tree, or track dynamic connected components in near-O(1) via DSU with path compression & union by rank.',
    requirements: [
      'Allocate `4 * N` nodes for iterative/recursive Segment Trees or `N + 1` for 1-indexed Fenwick BIT.',
      'Push lazy tags down to children before recursing in Lazy Propagation.',
    ],
    sampleCases: [
      {
        input: 'nums = [1, 3, 5], sumRange(0, 2), update(1, 2), sumRange(0, 2)',
        output: '9, then 8',
        explanation: 'Point update adjusts tree nodes along root-to-leaf path in O(log N).',
      },
      {
        input: 'n = 5, edges = [[0,1],[1,2],[3,4]]',
        output: '2 components',
        explanation: 'Union-Find merges sets in amortized O(alpha(N)).',
      },
      {
        input: 'arr = [5, 2, 6, 1] (Count Smaller After Self)',
        output: '[2, 1, 1, 0]',
        explanation: 'Coordinate-compressed Fenwick Tree queries prefix frequencies in O(N log N).',
      },
    ],
    constraints: ['1 <= N, Q <= 2 * 10^5', 'Time per op: O(log N) or O(alpha(N))'],
    intuition: 'Hierarchical tree partitions summarize associative monoids (sum, min, max, gcd, xor) across log2(N) intervals.',
    formulaInvariant: 'Invariant [SegTree / DSU]: tree[node] = merge(tree[2*node], tree[2*node + 1]) | find(x) => p[x] = find(p[x])',
    hints: [
      'Use 1-indexed Fenwick Tree (`idx += idx & -idx`) whenever the operation is invertible like sum or XOR.',
      'Use Segment Tree (4 * N size) when you need non-invertible range queries like min, max, or GCD.',
      'In DSU, pair Path Compression in find() with Union by Size/Rank in union().',
    ],
    answerSummary:
      'Build the tree in O(N) and handle each update/query in O(log N) by splitting ranges across at most O(log N) canonical tree nodes.',
    code: {
      java: `public class Main {
    static class Fenwick {
        long[] bit;
        Fenwick(int n) { bit = new long[n + 1]; }
        void add(int i, long delta) {
            for (++i; i < bit.length; i += i & -i) bit[i] += delta;
        }
        long prefixSum(int i) {
            long s = 0;
            for (++i; i > 0; i -= i & -i) s += bit[i];
            return s;
        }
        long rangeSum(int l, int r) {
            return prefixSum(r) - (l > 0 ? prefixSum(l - 1) : 0);
        }
    }

    public static void main(String[] args) {
        int[] nums = {1, 3, 5};
        Fenwick fw = new Fenwick(nums.length);
        for (int i = 0; i < nums.length; i++) fw.add(i, nums[i]);
        System.out.println(fw.rangeSum(0, 2));
        fw.add(1, -1); // 3 -> 2
        System.out.println(fw.rangeSum(0, 2));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

struct Fenwick {
    vector<long long> bit;
    Fenwick(int n) : bit(n + 1, 0) {}
    void add(int i, long long delta) {
        for (++i; i < (int)bit.size(); i += i & -i) bit[i] += delta;
    }
    long long prefix(int i) {
        long long s = 0;
        for (++i; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
    long long rangeSum(int l, int r) { return prefix(r) - (l > 0 ? prefix(l - 1) : 0); }
};

int main() {
    Fenwick fw(3);
    fw.add(0, 1); fw.add(1, 3); fw.add(2, 5);
    cout << fw.rangeSum(0, 2) << "\\n";
    fw.add(1, -1);
    cout << fw.rangeSum(0, 2) << "\\n";
    return 0;
}`,
      python: `class Fenwick:
    def __init__(self, n):
        self.bit = [0] * (n + 1)

    def add(self, i, delta):
        i += 1
        while i < len(self.bit):
            self.bit[i] += delta
            i += i & -i

    def prefix(self, i):
        i += 1
        s = 0
        while i > 0:
            s += self.bit[i]
            i -= i & -i
        return s

    def range_sum(self, l, r):
        return self.prefix(r) - (self.prefix(l - 1) if l > 0 else 0)

fw = Fenwick(3)
for idx, val in enumerate([1, 3, 5]):
    fw.add(idx, val)
print(fw.range_sum(0, 2))`,
      js: `class Fenwick {
  constructor(n) { this.bit = new Array(n + 1).fill(0); }
  add(i, delta) {
    for (i++; i < this.bit.length; i += i & -i) this.bit[i] += delta;
  }
  prefix(i) {
    let s = 0;
    for (i++; i > 0; i -= i & -i) s += this.bit[i];
    return s;
  }
  rangeSum(l, r) { return this.prefix(r) - (l > 0 ? this.prefix(l - 1) : 0); }
}

const fw = new Fenwick(3);
[1, 3, 5].forEach((v, i) => fw.add(i, v));
console.log(fw.rangeSum(0, 2));`,
    },
    starterCode: {
      java: `public class Main {
    public static void main(String[] args) { System.out.println("Segment/BIT ready"); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "Segment/BIT ready\\n"; }`,
      python: `print("Segment/BIT ready")`,
      js: `console.log("Segment/BIT ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Recomputing range aggregates or rebuilding prefix arrays takes O(N) per query or update -> O(Q * N).',
      optimalApproach: 'Fenwick BIT (15 lines) or Segment Tree keeps both point updates and range queries at O(log N).',
      complexityProof: 'Bitwise LSB hops or binary tree height bound every query and update to ceil(log2 N) steps.',
      edgeCases: ['0-based vs 1-based indexing in Fenwick BIT', '64-bit sums overflow 32-bit int', 'Coordinate compression when values reach 10^9'],
      followUpVariations: ['Lazy Propagation Range Add & Query', 'Dynamic Segment Tree / Merge Sort Tree', 'Rollback DSU for Offline Queries'],
    },
    dryRunTrace: [
      { step: 1, state: 'add(0,1), add(1,3), add(2,5) -> bit=[0,1,4,5]', action: 'Populate tree branches via i += i & -i.' },
      { step: 2, state: 'rangeSum(0, 2) -> prefix(2) = bit[3]+bit[2] = 5+4 = 9', action: 'Aggregate log N nodes.' },
      { step: 3, state: 'add(1, -1) updates bit[2]=3 -> rangeSum(0,2) = 8', action: 'Point delta propagates upward.' },
    ],
    approachesComparison: [
      { name: 'Prefix Sum Array', time: 'O(1) query / O(N) update', space: 'O(N)', tradeoff: 'Slow when updates are frequent.' },
      { name: 'Fenwick / Segment Tree', time: 'O(log N) both', space: 'O(N)', tradeoff: 'Balanced O(log N) for mixed updates and queries.' },
    ],
    interviewerFollowUps: [
      { question: 'Why choose Segment Tree over Fenwick Tree?', answer: 'Fenwick only works for invertible operations (sum, XOR); Segment Tree handles min, max, GCD, and range updates with lazy tags.' },
    ],
    starterDiscussions: [
      {
        id: 'disc-seg-1',
        author: 'Arjun Nair',
        role: 'ICPC Finalist',
        title: 'Fenwick Tree is 10x faster to code under interview time pressure',
        body: 'Whenever a problem asks for dynamic prefix sums or inversions, a 12-line BIT avoids Segment Tree off-by-one bugs.',
        approachTag: 'Contest Speed',
        createdAt: '2d ago',
      },
    ],
  },

  'bit-math': {
    id: 'bit-math',
    category: 'Bit Manipulation & Math',
    pattern: 'XOR Cancellation / Binary Exponentiation / Sieve',
    timeComplexity: 'O(N) or O(log E)',
    spaceComplexity: 'O(1) — Register bit operations',
    descriptionLead:
      'Leverage XOR self-cancellation (`a ^ a = 0`), bitmask subsets, `n & (n - 1)` lowest-set-bit clearing, or binary exponentiation `a^b mod M`.',
    requirements: [
      'Use `1L << k` (64-bit) instead of `1 << k` when shifts exceed 30 bits.',
      'Apply modulo at every multiplication step to prevent overflow.',
    ],
    sampleCases: [
      {
        input: 'nums = [4, 1, 2, 1, 2]',
        output: '4',
        explanation: 'Pairs 1^1=0 and 2^2=0 cancel out, leaving 4.',
      },
      {
        input: 'base = 2, exp = 10, mod = 1000000007',
        output: '1024',
        explanation: 'Binary exponentiation computes 2^10 in 4 squaring steps.',
      },
      {
        input: 'n = 29 (binary 11101)',
        output: '4 set bits',
        explanation: 'Brian Kernighan loop clears lowest set bit 4 times.',
      },
    ],
    constraints: ['0 <= x <= 10^9', 'Avoid floating-point pow() precision loss', 'Time: O(N) or O(log exp)'],
    intuition: 'Bitwise operations operate on all 32/64 bits simultaneously in 1 CPU cycle without branching.',
    formulaInvariant: 'Invariant [Bit / Math]: n &= (n - 1) strips rightmost 1-bit | pow(a, b) squares base when b&1',
    hints: [
      'Remember XOR is associative and commutative: order of numbers does not matter.',
      'To split two unique numbers from XOR = a ^ b, isolate rightmost set bit with `diff = xor & -xor`.',
      'Never use Math.pow for modular exponentiation; multiply with `% MOD` inside a bit-shift loop.',
    ],
    answerSummary:
      'Apply bit properties (`x ^ x = 0`, `n & (n - 1)`, or binary squaring) to solve in O(N) or O(log E) time and O(1) space.',
    code: {
      java: `public class Main {
    public static long modPow(long base, long exp, long mod) {
        long res = 1;
        base %= mod;
        while (exp > 0) {
            if ((exp & 1L) == 1L) res = (res * base) % mod;
            base = (base * base) % mod;
            exp >>= 1;
        }
        return res;
    }

    public static int singleNumber(int[] nums) {
        int x = 0;
        for (int v : nums) x ^= v;
        return x;
    }

    public static void main(String[] args) {
        System.out.println("Single: " + singleNumber(new int[]{4, 1, 2, 1, 2}));
        System.out.println("2^10 mod: " + modPow(2, 10, 1_000_000_007L));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

long long modPow(long long base, long long exp, long long mod) {
    long long res = 1;
    base %= mod;
    while (exp > 0) {
        if (exp & 1LL) res = (res * base) % mod;
        base = (base * base) % mod;
        exp >>= 1;
    }
    return res;
}

int main() {
    cout << modPow(2, 10, 1000000007LL) << "\\n";
    return 0;
}`,
      python: `def mod_pow(base, exp, mod=10**9 + 7):
    res = 1
    base %= mod
    while exp > 0:
        if exp & 1:
            res = (res * base) % mod
        base = (base * base) % mod
        exp >>= 1
    return res

print(mod_pow(2, 10))`,
      js: `function modPow(base, exp, mod = 1000000007n) {
  let res = 1n, b = BigInt(base) % mod, e = BigInt(exp);
  while (e > 0n) {
    if (e & 1n) res = (res * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return res.toString();
}

console.log(modPow(2, 10));`,
    },
    starterCode: {
      java: `public class Main {
    public static void main(String[] args) { System.out.println("Bit & Math ready"); }
}`,
      cpp: `#include <iostream>
using namespace std;
int main() { cout << "Bit & Math ready\\n"; }`,
      python: `print("Bit & Math ready")`,
      js: `console.log("Bit & Math ready");`,
    },
    fivePointAnalysis: {
      bruteForce: 'Multiplying base exp times takes O(exp) and using a HashSet takes O(N) memory.',
      optimalApproach: 'Bitwise parity & binary exponentiation halve the exponent each step in O(1) space.',
      complexityProof: 'At most 64 iterations for 64-bit exponents -> O(log E) time and O(1) space.',
      edgeCases: ['exp = 0 returns 1 % mod', 'Negative numbers in right-shift (use >>> unsigned shift in Java)', 'JS 32-bit bitwise truncation (use BigInt for >31 bits)'],
      followUpVariations: ['Single Number II (mod-3 bit counting)', 'Fermat Little Theorem Modular Inverse', 'Segmented Sieve of Eratosthenes'],
    },
    dryRunTrace: [
      { step: 1, state: 'exp=10 (1010_2), base=2, res=1', action: 'Bit 0 is 0 -> base=4, exp=5.' },
      { step: 2, state: 'exp=5 (101_2), bit 0 is 1', action: 'res = 1 * 4 = 4; base=16, exp=2.' },
      { step: 3, state: 'exp=2 -> base=256, exp=1 -> res = 4 * 256 = 1024', action: 'Finished in 4 steps.' },
    ],
    approachesComparison: [
      { name: 'HashSet / Loop Multiply', time: 'O(N) / O(exp)', space: 'O(N) / O(1)', tradeoff: 'Extra memory or linear exponent timeout.' },
      { name: 'Bitwise / Binary Pow', time: 'O(N) / O(log exp)', space: 'O(1)', tradeoff: 'Register-level speed & constant space.' },
    ],
    interviewerFollowUps: [
      { question: 'How do you find modular inverse (a^-1 mod p) when p is prime?', answer: 'By Fermat Little Theorem, a^-1 mod p equals modPow(a, p - 2, p).' },
    ],
    starterDiscussions: [
      {
        id: 'disc-bit-1',
        author: 'Nikhil Rao',
        role: 'Cisco SWE',
        title: 'Operator precedence trap: == binds tighter than &!',
        body: 'Always write `(n & 1) == 0`, NEVER `n & 1 == 0` because Java/C++/JS evaluate `1 == 0` first.',
        approachTag: 'Precedence Trap',
        createdAt: '3d ago',
      },
    ],
  },
};
