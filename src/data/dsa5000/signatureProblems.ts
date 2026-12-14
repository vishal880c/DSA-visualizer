import type { Dsa5000Detail, Dsa5000Summary, Dsa5000Tier } from '../../types/dsa5000';

export interface SignatureProblemSeed {
  number: number;
  title: string;
  tier: Dsa5000Tier;
  category: string;
  pattern: string;
  companies: string[];
  archetypeId: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
  sampleCases: Dsa5000Detail['sampleCases'];
  constraints: string[];
  intuition: string;
  formulaInvariant: string;
  hints: [string, string, string];
  answerSummary: string;
  code: Dsa5000Detail['code'];
  starterCode?: Dsa5000Detail['starterCode'];
  dryRunTrace?: Dsa5000Detail['dryRunTrace'];
  interviewerFollowUps?: Dsa5000Detail['interviewerFollowUps'];
}

export const SIGNATURE_PROBLEMS: SignatureProblemSeed[] = [
  {
    number: 1,
    title: 'Find Maximum Element in Array',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Linear Scan / Traversal',
    companies: ['Amazon', 'TCS', 'Infosys', 'Wipro', 'Accenture'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Single pass through N elements',
    spaceComplexity: 'O(1) — Constant auxiliary memory',
    description:
      'Given an integer array arr of size N, find and return the largest element present in the array.\n\nInitialize a max variable with the first element arr[0] and iterate sequentially through the array, updating max whenever a strictly greater element is encountered.',
    sampleCases: [
      {
        input: 'arr = [3, 2, 1, 5, 6, 4]',
        output: '6',
        explanation: 'The largest value in the array is 6 at index 4.',
      },
      {
        input: 'arr = [-10, -5, -20, -1]',
        output: '-1',
        explanation: 'All values are negative; -1 is the highest.',
      },
      {
        input: 'arr = [42]',
        output: '42',
        explanation: 'Single element is both the maximum and minimum.',
      },
    ],
    constraints: [
      '1 <= N <= 2 * 10^5',
      'Time complexity requirement: O(N) — Single pass through N elements.',
      'Auxiliary space limit: O(1) — Constant auxiliary memory.',
    ],
    intuition: 'Single linear scan maintaining a running maximum.',
    formulaInvariant: 'Invariant [Linear Scan / Traversal]: max = Math.max(max, arr[i]) for 1 <= i < N',
    hints: [
      'Initialize max = arr[0] rather than 0 so arrays containing only negative integers work properly.',
      'Compare each element from index 1 to N - 1 against max and update when arr[i] > max.',
      'Validate non-empty input before reading index 0 so edge cases fail safely.',
    ],
    answerSummary:
      'Track max starting at arr[0] across one sequential loop in O(N) time and O(1) auxiliary space without sorting.',
    code: {
      java: `public class Main {
    public static int findMax(int[] arr) {
        if (arr == null || arr.length == 0) throw new IllegalArgumentException("Empty array");
        int max = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > max) {
                max = arr[i];
            }
        }
        return max;
    }

    public static void main(String[] args) {
        System.out.println(findMax(new int[]{3, 2, 1, 5, 6, 4}));
        System.out.println(findMax(new int[]{-10, -5, -20, -1}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <stdexcept>
using namespace std;

int findMax(const vector<int>& arr) {
    if (arr.empty()) throw invalid_argument("Empty array");
    int mx = arr[0];
    for (size_t i = 1; i < arr.size(); ++i) {
        if (arr[i] > mx) mx = arr[i];
    }
    return mx;
}

int main() {
    cout << findMax({3, 2, 1, 5, 6, 4}) << "\\n";
    cout << findMax({-10, -5, -20, -1}) << "\\n";
    return 0;
}`,
      python: `def find_max(arr):
    if not arr:
        raise ValueError("Empty array")
    mx = arr[0]
    for x in arr[1:]:
        if x > mx:
            mx = x
    return mx

if __name__ == "__main__":
    print(find_max([3, 2, 1, 5, 6, 4]))
    print(find_max([-10, -5, -20, -1]))`,
      js: `function findMax(arr) {
  if (!arr || arr.length === 0) throw new Error("Empty array");
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) max = arr[i];
  }
  return max;
}

console.log(findMax([3, 2, 1, 5, 6, 4]));
console.log(findMax([-10, -5, -20, -1]));`,
    },
    dryRunTrace: [
      { step: 1, state: 'i = 0, max = 3', action: 'Seed running maximum from arr[0] = 3.' },
      { step: 2, state: 'i = 1 (2 <= 3), i = 2 (1 <= 3)', action: 'No update; max remains 3.' },
      { step: 3, state: 'i = 3 (5 > 3 -> max = 5)', action: 'Update running maximum to 5.' },
      { step: 4, state: 'i = 4 (6 > 5 -> max = 6)', action: 'Update running maximum to 6.' },
      { step: 5, state: 'i = 5 (4 <= 6), return 6', action: 'End of scan; return 6.' },
    ],
  },
  {
    number: 2,
    title: 'Find Minimum Element in Array',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Linear Scan / Traversal',
    companies: ['TCS', 'Infosys', 'Cognizant', 'Wipro'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Single linear pass',
    spaceComplexity: 'O(1) — Constant extra space',
    description:
      'Given an integer array arr of length N, return the smallest element present in the array using a single linear pass and constant extra space.',
    sampleCases: [
      { input: 'arr = [8, 3, 9, 1, 5]', output: '1', explanation: '1 at index 3 is strictly smaller than all other entries.' },
      { input: 'arr = [-4, -19, -2, -8]', output: '-19', explanation: '-19 is the lowest negative integer.' },
      { input: 'arr = [7]', output: '7', explanation: 'Single element array yields 7.' },
    ],
    constraints: ['1 <= N <= 2 * 10^5', '-10^9 <= arr[i] <= 10^9', 'Time: O(N) · Space: O(1)'],
    intuition: 'Seed min with arr[0] and tighten it whenever arr[i] < min.',
    formulaInvariant: 'Invariant [Linear Scan]: min = Math.min(min, arr[i]) for 1 <= i < N',
    hints: [
      'Start min at arr[0] so positive-only arrays do not falsely return 0.',
      'Update min whenever arr[i] < min during one forward loop.',
      'Return min after scanning index N - 1.',
    ],
    answerSummary: 'Scan once tracking min = arr[0] in O(N) time and O(1) space.',
    code: {
      java: `public class Main {
    public static int findMin(int[] arr) {
        if (arr == null || arr.length == 0) throw new IllegalArgumentException("Empty array");
        int min = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] < min) min = arr[i];
        }
        return min;
    }
    public static void main(String[] args) {
        System.out.println(findMin(new int[]{8, 3, 9, 1, 5}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int findMin(const vector<int>& arr) {
    int mn = arr[0];
    for (size_t i = 1; i < arr.size(); ++i) if (arr[i] < mn) mn = arr[i];
    return mn;
}
int main() { cout << findMin({8, 3, 9, 1, 5}) << "\\n"; return 0; }`,
      python: `def find_min(arr):
    mn = arr[0]
    for x in arr[1:]:
        if x < mn:
            mn = x
    return mn

print(find_min([8, 3, 9, 1, 5]))`,
      js: `function findMin(arr) {
  let min = arr[0];
  for (let i = 1; i < arr.length; i++) if (arr[i] < min) min = arr[i];
  return min;
}
console.log(findMin([8, 3, 9, 1, 5]));`,
    },
  },
  {
    number: 3,
    title: 'Find Sum of Array',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Accumulator Loop / Linear Scan',
    companies: ['Capgemini', 'Wipro', 'TCS', 'Accenture'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Single pass accumulation',
    spaceComplexity: 'O(1) — 64-bit accumulator',
    description:
      'Compute the total sum of all elements in a given integer array using a 64-bit accumulator to prevent 32-bit signed integer overflow.',
    sampleCases: [
      { input: 'arr = [1, 2, 3, 4, 5]', output: '15', explanation: '1 + 2 + 3 + 4 + 5 = 15.' },
      { input: 'arr = [1000000000, 1000000000, 1000000000]', output: '3000000000', explanation: '64-bit accumulator avoids 32-bit overflow.' },
      { input: 'arr = [-5, 5, 0]', output: '0', explanation: 'Negative and positive values cancel cleanly.' },
    ],
    constraints: ['1 <= N <= 2 * 10^5', '-10^9 <= arr[i] <= 10^9', 'Use 64-bit integer sum'],
    intuition: 'Accumulate into a long/long long counter initialized to 0.',
    formulaInvariant: 'Prefix Sum Invariant: total[i] = total[i - 1] + arr[i]',
    hints: [
      'Initialize sum = 0L (64-bit integer).',
      'Add every element in one pass.',
      'Be mindful of 32-bit integer overflow when values are around 10^9.',
    ],
    answerSummary: 'Use a 64-bit accumulator variable over one linear traversal for O(N) time and O(1) space.',
    code: {
      java: `public class Main {
    public static long arraySum(int[] arr) {
        long sum = 0L;
        for (int x : arr) sum += x;
        return sum;
    }
    public static void main(String[] args) {
        System.out.println(arraySum(new int[]{1, 2, 3, 4, 5}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
long long arraySum(const vector<int>& arr) {
    long long sum = 0;
    for (int x : arr) sum += x;
    return sum;
}
int main() { cout << arraySum({1, 2, 3, 4, 5}) << "\\n"; return 0; }`,
      python: `def array_sum(arr):
    total = 0
    for x in arr:
        total += x
    return total

print(array_sum([1, 2, 3, 4, 5]))`,
      js: `function arraySum(arr) {
  let sum = 0;
  for (const x of arr) sum += x;
  return sum;
}
console.log(arraySum([1, 2, 3, 4, 5]));`,
    },
  },
  {
    number: 4,
    title: 'Reverse an Array',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Two Pointers (In-Place Swap)',
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Infosys', 'TCS'],
    archetypeId: 'two-pointers',
    timeComplexity: 'O(N) — N/2 swaps in-place',
    spaceComplexity: 'O(1) — No auxiliary array',
    description:
      'Reverse the elements of an array in-place without allocating a second array by swapping symmetric indices from both ends inward.',
    sampleCases: [
      { input: 'arr = [1, 2, 3, 4, 5]', output: '[5, 4, 3, 2, 1]', explanation: 'Swap (1,5) and (2,4); middle element 3 stays fixed.' },
      { input: 'arr = [10, 20]', output: '[20, 10]', explanation: 'Single swap puts 20 before 10.' },
      { input: 'arr = [9]', output: '[9]', explanation: 'Loop terminates immediately when left == right.' },
    ],
    constraints: ['0 <= N <= 2 * 10^5', 'Modify array in-place in O(1) auxiliary space'],
    intuition: 'Converging left and right indices swap mirrored positions until left >= right.',
    formulaInvariant: 'Mirror Invariant: swap(arr[l], arr[r]); l++; r-- while l < r',
    hints: [
      'Place l = 0 and r = n - 1.',
      'Swap arr[l] and arr[r], then move l++ and r--.',
      'Stop as soon as l >= r so elements are not swapped back.',
    ],
    answerSummary: 'In-place two-pointer swap accomplishes full reversal in N/2 swaps and O(1) memory.',
    code: {
      java: `import java.util.Arrays;
public class Main {
    public static void reverse(int[] arr) {
        int l = 0, r = arr.length - 1;
        while (l < r) {
            int tmp = arr[l];
            arr[l++] = arr[r];
            arr[r--] = tmp;
        }
    }
    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        reverse(a);
        System.out.println(Arrays.toString(a));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;
void reverseArr(vector<int>& arr) {
    int l = 0, r = (int)arr.size() - 1;
    while (l < r) swap(arr[l++], arr[r--]);
}
int main() {
    vector<int> a = {1, 2, 3, 4, 5};
    reverseArr(a);
    for (int x : a) cout << x << " ";
    return 0;
}`,
      python: `def reverse_arr(arr):
    l, r = 0, len(arr) - 1
    while l < r:
        arr[l], arr[r] = arr[r], arr[l]
        l += 1
        r -= 1
    return arr

print(reverse_arr([1, 2, 3, 4, 5]))`,
      js: `function reverseArr(arr) {
  let l = 0, r = arr.length - 1;
  while (l < r) {
    [arr[l], arr[r]] = [arr[r], arr[l]];
    l++;
    r--;
  }
  return arr;
}
console.log(reverseArr([1, 2, 3, 4, 5]));`,
    },
  },
  {
    number: 5,
    title: 'Check if Array is Sorted',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Adjacent Comparison',
    companies: ['Microsoft', 'Amazon', 'Oracle', 'Wipro'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Worst-case single pass',
    spaceComplexity: 'O(1) — Constant extra space',
    description:
      'Determine whether an array arr is sorted in non-decreasing order (arr[i - 1] <= arr[i] for every valid i). Return true if sorted, false otherwise.',
    sampleCases: [
      { input: 'arr = [1, 2, 2, 4, 9]', output: 'true', explanation: 'Every adjacent pair satisfies arr[i - 1] <= arr[i].' },
      { input: 'arr = [1, 5, 3, 6]', output: 'false', explanation: 'Pair (5, 3) violates non-decreasing order.' },
      { input: 'arr = [4]', output: 'true', explanation: 'An array of length 0 or 1 is trivially sorted.' },
    ],
    constraints: ['0 <= N <= 2 * 10^5', 'Early return allowed on first inversion'],
    intuition: 'If any adjacent pair has arr[i] < arr[i - 1], return false immediately.',
    formulaInvariant: 'Sortedness Invariant: forall i in [1..N-1], arr[i - 1] <= arr[i]',
    hints: [
      'A sequence is non-decreasing iff every adjacent pair respects <=.',
      'Start loop at i = 1 and check arr[i] < arr[i - 1].',
      'Equal consecutive elements are still considered sorted unless strictly increasing is requested.',
    ],
    answerSummary: 'Verify arr[i - 1] <= arr[i] across adjacent indices with early exit on violation.',
    code: {
      java: `public class Main {
    public static boolean isSorted(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] < arr[i - 1]) return false;
        }
        return true;
    }
    public static void main(String[] args) {
        System.out.println(isSorted(new int[]{1, 2, 2, 4, 9}));
        System.out.println(isSorted(new int[]{1, 5, 3, 6}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
bool isSorted(const vector<int>& arr) {
    for (size_t i = 1; i < arr.size(); ++i) if (arr[i] < arr[i - 1]) return false;
    return true;
}
int main() { cout << boolalpha << isSorted({1, 2, 2, 4, 9}) << "\\n"; return 0; }`,
      python: `def is_sorted(arr):
    for i in range(1, len(arr)):
        if arr[i] < arr[i - 1]:
            return False
    return True

print(is_sorted([1, 2, 2, 4, 9]))`,
      js: `function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}
console.log(isSorted([1, 2, 2, 4, 9]));`,
    },
  },
  {
    number: 6,
    title: 'Find Second Largest Element',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Single-Pass Tracking Two Variables',
    companies: ['Amazon', 'Microsoft', 'Morgan Stanley', 'TCS'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Single pass without sorting',
    spaceComplexity: 'O(1) — Two state trackers',
    description:
      'Find the second largest distinct element in an array in a single pass without sorting. Return -1 if no distinct second largest element exists.',
    sampleCases: [
      { input: 'arr = [12, 35, 1, 10, 34, 1]', output: '34', explanation: 'Largest is 35, second largest distinct is 34.' },
      { input: 'arr = [10, 10, 10]', output: '-1', explanation: 'All elements are equal so no distinct second largest exists.' },
      { input: 'arr = [5, 8]', output: '5', explanation: '8 is first, 5 is second.' },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Handle duplicate maximum values cleanly'],
    intuition: 'Maintain first and second; demote first to second whenever a new strictly larger element arrives.',
    formulaInvariant: 'Rank-2 Invariant: x > first => (second = first, first = x); else if x < first && x > second => second = x',
    hints: [
      'Track first = Integer.MIN_VALUE and second = Integer.MIN_VALUE (or Long.MIN_VALUE).',
      'Skip updates when x == first so duplicates do not overwrite second.',
      'Do not sort the array — single pass is faster and uses O(1) space.',
    ],
    answerSummary: 'Single-pass dual tracker cleanly avoids O(N log N) sorting and handles duplicates.',
    code: {
      java: `public class Main {
    public static int secondLargest(int[] arr) {
        long first = Long.MIN_VALUE, second = Long.MIN_VALUE;
        for (int x : arr) {
            if (x > first) {
                second = first;
                first = x;
            } else if (x < first && x > second) {
                second = x;
            }
        }
        return second == Long.MIN_VALUE ? -1 : (int) second;
    }
    public static void main(String[] args) {
        System.out.println(secondLargest(new int[]{12, 35, 1, 10, 34, 1}));
        System.out.println(secondLargest(new int[]{10, 10, 10}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <climits>
using namespace std;
int secondLargest(const vector<int>& arr) {
    long long first = LLONG_MIN, second = LLONG_MIN;
    for (int x : arr) {
        if (x > first) { second = first; first = x; }
        else if (x < first && x > second) { second = x; }
    }
    return second == LLONG_MIN ? -1 : (int)second;
}
int main() { cout << secondLargest({12, 35, 1, 10, 34, 1}) << "\\n"; return 0; }`,
      python: `def second_largest(arr):
    first = second = float("-inf")
    for x in arr:
        if x > first:
            second = first
            first = x
        elif first > x > second:
            second = x
    return -1 if second == float("-inf") else second

print(second_largest([12, 35, 1, 10, 34, 1]))`,
      js: `function secondLargest(arr) {
  let first = -Infinity, second = -Infinity;
  for (const x of arr) {
    if (x > first) {
      second = first;
      first = x;
    } else if (x < first && x > second) {
      second = x;
    }
  }
  return second === -Infinity ? -1 : second;
}
console.log(secondLargest([12, 35, 1, 10, 34, 1]));`,
    },
  },
  {
    number: 7,
    title: 'Find Second Smallest Element',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Single-Pass Tracking Two Variables',
    companies: ['Google', 'Amazon', 'Infosys', 'Cognizant'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Single pass without sorting',
    spaceComplexity: 'O(1) — Two state trackers',
    description:
      'Return the second smallest distinct element from an array of integers in one traversal and O(1) auxiliary space.',
    sampleCases: [
      { input: 'arr = [12, 13, 1, 10, 34, 1]', output: '10', explanation: 'Smallest is 1; second smallest distinct is 10.' },
      { input: 'arr = [4, 4, 4]', output: '-1', explanation: 'No second smallest distinct element exists.' },
      { input: 'arr = [-3, -9, 0, 2]', output: '-3', explanation: '-9 is smallest, -3 is second smallest.' },
    ],
    constraints: ['1 <= N <= 2 * 10^5', 'Must execute in single O(N) pass'],
    intuition: 'Mirror of Second Largest using < comparisons and +Infinity sentinels.',
    formulaInvariant: 'x < first => (second = first, first = x); else if x > first && x < second => second = x',
    hints: [
      'Initialize first and second to Long.MAX_VALUE / Infinity.',
      'Check x > first strictly when updating second so duplicates of minimum are ignored.',
      'Return -1 if second never changes from Infinity.',
    ],
    answerSummary: 'Track first and second minima simultaneously in one O(N) scan with O(1) memory.',
    code: {
      java: `public class Main {
    public static int secondSmallest(int[] arr) {
        long first = Long.MAX_VALUE, second = Long.MAX_VALUE;
        for (int x : arr) {
            if (x < first) {
                second = first;
                first = x;
            } else if (x > first && x < second) {
                second = x;
            }
        }
        return second == Long.MAX_VALUE ? -1 : (int) second;
    }
    public static void main(String[] args) {
        System.out.println(secondSmallest(new int[]{12, 13, 1, 10, 34, 1}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <climits>
using namespace std;
int secondSmallest(const vector<int>& arr) {
    long long first = LLONG_MAX, second = LLONG_MAX;
    for (int x : arr) {
        if (x < first) { second = first; first = x; }
        else if (x > first && x < second) { second = x; }
    }
    return second == LLONG_MAX ? -1 : (int)second;
}
int main() { cout << secondSmallest({12, 13, 1, 10, 34, 1}) << "\\n"; return 0; }`,
      python: `def second_smallest(arr):
    first = second = float("inf")
    for x in arr:
        if x < first:
            second = first
            first = x
        elif first < x < second:
            second = x
    return -1 if second == float("inf") else second

print(second_smallest([12, 13, 1, 10, 34, 1]))`,
      js: `function secondSmallest(arr) {
  let first = Infinity, second = Infinity;
  for (const x of arr) {
    if (x < first) {
      second = first;
      first = x;
    } else if (x > first && x < second) {
      second = x;
    }
  }
  return second === Infinity ? -1 : second;
}
console.log(secondSmallest([12, 13, 1, 10, 34, 1]));`,
    },
  },
  {
    number: 8,
    title: 'Two Sum (Index Pair)',
    tier: 'Easy',
    category: 'Hashing & Prefix Sums',
    pattern: 'Complement Hash Map',
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Adobe'],
    archetypeId: 'prefix-hashing',
    timeComplexity: 'O(N) — Single hash map lookup pass',
    spaceComplexity: 'O(N) — Value-to-index map',
    description:
      'Given an array nums and an integer target, return the 0-based indices of the two distinct elements that add up to target.',
    sampleCases: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] == 2 + 7 == 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: '2 + 4 == 6.' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]', explanation: 'Checking map before inserting prevents self-pairing.' },
    ],
    constraints: ['2 <= nums.length <= 10^5', 'Exactly one valid solution exists'],
    intuition: 'Store value -> index in a HashMap and query (target - nums[i]) before inserting nums[i].',
    formulaInvariant: 'if seen.has(target - nums[i]) return [seen.get(target - nums[i]), i]',
    hints: [
      'Brute force nested loops take O(N^2). Can you look up the needed complement in O(1)?',
      'Query seen BEFORE adding the current index so an element never pairs with itself.',
      'Sorting loses original indices unless you wrap pairs.',
    ],
    answerSummary: 'Single-pass HashMap complement check yields O(N) time and O(N) space.',
    code: {
      java: `import java.util.*;
public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
    }
}`,
      cpp: `#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;
vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); ++i) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}
int main() { auto res = twoSum({2, 7, 11, 15}, 9); cout << res[0] << "," << res[1] << "\\n"; }`,
      python: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9))`,
      js: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));`,
    },
  },
  {
    number: 9,
    title: 'Move All Zeros to End',
    tier: 'Easy',
    category: 'Two Pointers',
    pattern: 'Slow/Fast Write Cursor',
    companies: ['Meta', 'Amazon', 'Microsoft', 'Flipkart'],
    archetypeId: 'two-pointers',
    timeComplexity: 'O(N) — Single in-place sweep',
    spaceComplexity: 'O(1) — Constant extra memory',
    description:
      'Move all 0s in an integer array to the end while preserving the relative order of all non-zero elements in-place.',
    sampleCases: [
      { input: 'nums = [0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]', explanation: 'Relative order [1, 3, 12] preserved at front.' },
      { input: 'nums = [0]', output: '[0]', explanation: 'Single zero remains unchanged.' },
      { input: 'nums = [4, 2, 7]', output: '[4, 2, 7]', explanation: 'No zeros to shift.' },
    ],
    constraints: ['1 <= N <= 10^5', 'Must execute in-place without making a copy of the array'],
    intuition: 'Write index w swaps every non-zero read by fast index i.',
    formulaInvariant: 'if nums[i] !== 0 -> swap(nums[w++], nums[i])',
    hints: [
      'Keep a write pointer w = 0 tracking where the next non-zero belongs.',
      'Whenever nums[i] != 0, swap nums[w] and nums[i] then increment w.',
      'Swapping automatically pushes zeros rightward with minimal writes.',
    ],
    answerSummary: 'Single-pass slow/fast swap moves zeros to the back in O(N) time and O(1) space.',
    code: {
      java: `import java.util.Arrays;
public class Main {
    public static void moveZeroes(int[] nums) {
        int w = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != 0) {
                int tmp = nums[w];
                nums[w++] = nums[i];
                nums[i] = tmp;
            }
        }
    }
    public static void main(String[] args) {
        int[] a = {0, 1, 0, 3, 12};
        moveZeroes(a);
        System.out.println(Arrays.toString(a));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <utility>
using namespace std;
void moveZeroes(vector<int>& nums) {
    for (int w = 0, i = 0; i < (int)nums.size(); ++i)
        if (nums[i] != 0) swap(nums[w++], nums[i]);
}
int main() { vector<int> a = {0,1,0,3,12}; moveZeroes(a); for (int x : a) cout << x << " "; }`,
      python: `def move_zeroes(nums):
    w = 0
    for i in range(len(nums)):
        if nums[i] != 0:
            nums[w], nums[i] = nums[i], nums[w]
            w += 1
    return nums

print(move_zeroes([0, 1, 0, 3, 12]))`,
      js: `function moveZeroes(nums) {
  let w = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) {
      [nums[w], nums[i]] = [nums[i], nums[w]];
      w++;
    }
  }
  return nums;
}
console.log(moveZeroes([0, 1, 0, 3, 12]));`,
    },
  },
  {
    number: 10,
    title: 'Binary Search in Sorted Array',
    tier: 'Easy',
    category: 'Binary Search',
    pattern: 'Half-Interval Search',
    companies: ['Google', 'Amazon', 'Microsoft', 'Apple', 'Oracle'],
    archetypeId: 'binary-search',
    timeComplexity: 'O(log N) — Halves search space per iteration',
    spaceComplexity: 'O(1) — Iterative pointers',
    description:
      'Given a sorted ascending array nums and an integer target, return the index of target if found, or -1 otherwise.',
    sampleCases: [
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9', output: '4', explanation: '9 is located at index 4.' },
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 2', output: '-1', explanation: '2 does not exist in nums.' },
      { input: 'nums = [5], target = 5', output: '0', explanation: 'Single element matches target.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'Array strictly ascending', 'O(log N) required'],
    intuition: 'Maintain closed interval [lo, hi] and compute mid = lo + (hi - lo) / 2 to avoid overflow.',
    formulaInvariant: 'mid = lo + ((hi - lo) >> 1); discard half violating target monotonicity',
    hints: [
      'Always use lo + (hi - lo) / 2 instead of (lo + hi) / 2 to prevent 32-bit overflow.',
      'Check lo <= hi for closed bounds.',
      'Return -1 only after the search interval becomes empty.',
    ],
    answerSummary: 'Iterative closed-interval binary search runs in O(log N) time and O(1) space.',
    code: {
      java: `public class Main {
    public static int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
    public static void main(String[] args) {
        System.out.println(search(new int[]{-1, 0, 3, 5, 9, 12}, 9));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
int search(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
int main() { cout << search({-1, 0, 3, 5, 9, 12}, 9) << "\\n"; }`,
      python: `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(binary_search([-1, 0, 3, 5, 9, 12], 9))`,
      js: `function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
console.log(search([-1, 0, 3, 5, 9, 12], 9));`,
    },
  },
  {
    number: 11,
    title: 'Valid Parentheses Checker',
    tier: 'Easy',
    category: 'Stacks & Monotonic Stack',
    pattern: 'LIFO Bracket Stack',
    companies: ['Amazon', 'Meta', 'Google', 'Bloomberg', 'Adobe'],
    archetypeId: 'monotonic-stack',
    timeComplexity: 'O(N) — Each bracket pushed & popped once',
    spaceComplexity: 'O(N) — Auxiliary character stack',
    description:
      'Given a string s containing only "(", ")", "{", "}", "[", and "]", determine if the input brackets are opened and closed in valid nested order.',
    sampleCases: [
      { input: 's = "({[]})"', output: 'true', explanation: 'Every closing bracket matches the most recent unclosed opener.' },
      { input: 's = "([)]"', output: 'false', explanation: 'Closing ")" cannot close "[" before "]".' },
      { input: 's = "((("', output: 'false', explanation: 'Stack is non-empty at end of string.' },
    ],
    constraints: ['1 <= s.length <= 10^5', 'Characters strictly in (){}[]'],
    intuition: 'Push expected closing delimiter on openers and verify exact match on closers.',
    formulaInvariant: 'Valid iff stack top matches closing pair on every closer AND stack.isEmpty() at end',
    hints: [
      'An odd-length string can immediately return false.',
      'Push the matching closer (")", "}", "]") when seeing an opener to simplify pop checks.',
      'Check stack empty before popping AND after finishing the loop.',
    ],
    answerSummary: 'Single-pass LIFO stack validates nesting in O(N) time and O(N) worst-case space.',
    code: {
      java: `import java.util.*;
public class Main {
    public static boolean isValid(String s) {
        if ((s.length() & 1) == 1) return false;
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') st.push(')');
            else if (c == '{') st.push('}');
            else if (c == '[') st.push(']');
            else if (st.isEmpty() || st.pop() != c) return false;
        }
        return st.isEmpty();
    }
    public static void main(String[] args) {
        System.out.println(isValid("({[]})"));
        System.out.println(isValid("([)]"));
    }
}`,
      cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;
bool isValid(const string& s) {
    if (s.size() & 1) return false;
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '{') st.push('}');
        else if (c == '[') st.push(']');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}
int main() { cout << boolalpha << isValid("({[]})") << "\\n"; }`,
      python: `def is_valid(s: str) -> bool:
    if len(s) % 2:
        return False
    pairs = {"(": ")", "{": "}", "[": "]"}
    stack = []
    for c in s:
        if c in pairs:
            stack.append(pairs[c])
        elif not stack or stack.pop() != c:
            return False
    return not stack

print(is_valid("({[]})"))`,
      js: `function isValid(s) {
  if (s.length % 2 === 1) return false;
  const st = [];
  for (const c of s) {
    if (c === "(") st.push(")");
    else if (c === "{") st.push("}");
    else if (c === "[") st.push("]");
    else if (st.length === 0 || st.pop() !== c) return false;
  }
  return st.length === 0;
}
console.log(isValid("({[]})"));`,
    },
  },
  {
    number: 12,
    title: 'Maximum Subarray Sum (Kadane Algorithm)',
    tier: 'Easy',
    category: 'Arrays',
    pattern: 'Kadane Running Subarray DP',
    companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs', 'Uber'],
    archetypeId: 'array-linear',
    timeComplexity: 'O(N) — Optimal linear scan',
    spaceComplexity: 'O(1) — Constant extra variables',
    description:
      'Given an integer array nums (which may include negative values), find the contiguous non-empty subarray with the largest sum and return its sum.',
    sampleCases: [
      { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'Subarray [4, -1, 2, 1] produces max sum 6.' },
      { input: 'nums = [-8, -3, -6, -2]', output: '-2', explanation: 'All-negative array picks largest single negative value.' },
      { input: 'nums = [5, 4, -1, 7, 8]', output: '23', explanation: 'Entire array maximizes sum.' },
    ],
    constraints: ['1 <= nums.length <= 10^5', 'Must choose at least one element'],
    intuition: 'Either extend the previous best subarray (cur + x) or restart fresh at x: cur = max(x, cur + x).',
    formulaInvariant: 'cur = max(nums[i], cur + nums[i]); best = max(best, cur)',
    hints: [
      'A negative prefix sum strictly hurts any future subarray — reset when cur + x < x.',
      'Initialize cur = nums[0] and best = nums[0] to handle all-negative arrays.',
      'Only one pass is needed without storing a DP table.',
    ],
    answerSummary: 'Kadane recurrence cur = max(x, cur + x) tracks best subarray ending at index i in O(N)/O(1).',
    code: {
      java: `public class Main {
    public static int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int maxSubArray(const vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}
int main() { cout << maxSubArray({-2, 1, -3, 4, -1, 2, 1, -5, 4}) << "\\n"; }`,
      python: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`,
      js: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}
console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));`,
    },
  },
  {
    number: 1301,
    title: 'Longest Substring Without Repeating Characters',
    tier: 'Medium',
    category: 'Sliding Window',
    pattern: 'Variable Sliding Window + Last Index Map',
    companies: ['Amazon', 'Google', 'Meta', 'Microsoft', 'Bloomberg'],
    archetypeId: 'sliding-window',
    timeComplexity: 'O(N) — Each character visited at most twice',
    spaceComplexity: 'O(min(N, Sigma)) — Character last-seen map',
    description:
      'Given a string s, find the length of the longest contiguous substring without any duplicate characters.',
    sampleCases: [
      { input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.' },
      { input: 's = "bbbbb"', output: '1', explanation: '"b" has length 1.' },
      { input: 's = "pwwkew"', output: '3', explanation: '"wke" is contiguous of length 3 ("pwke" is a subsequence).' },
    ],
    constraints: ['0 <= s.length <= 10^5', 'ASCII / Unicode character set'],
    intuition: 'Jump left boundary directly to Math.max(left, lastSeen[ch] + 1) upon seeing a repeat.',
    formulaInvariant: 'left = max(left, lastSeen[s[right]] + 1); ans = max(ans, right - left + 1)',
    hints: [
      'A brute force checks O(N^2) substrings; sliding window expands right one char at a time.',
      'Never move left backward — always wrap with Math.max(left, prevIdx + 1).',
      'Track character positions in an array of size 128 or HashMap.',
    ],
    answerSummary: 'Jumping left pointer via last-seen index maintains uniqueness invariant in single O(N) sweep.',
    code: {
      java: `import java.util.*;
public class Main {
    public static int lengthOfLongestSubstring(String s) {
        int[] last = new int[128];
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last[c] >= left) left = last[c] + 1;
            last[c] = right;
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(lengthOfLongestSubstring("abcabcbb"));
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
using namespace std;
int lengthOfLongestSubstring(const string& s) {
    vector<int> last(128, -1);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); ++right) {
        unsigned char c = s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
int main() { cout << lengthOfLongestSubstring("abcabcbb") << "\\n"; }`,
      python: `def length_of_longest_substring(s: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(length_of_longest_substring("abcabcbb"))`,
      js: `function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(lengthOfLongestSubstring("abcabcbb"));`,
    },
  },
  {
    number: 3001,
    title: 'Trapping Rain Water',
    tier: 'Hard',
    category: 'Two Pointers',
    pattern: 'Two-Pointer Prefix/Suffix Envelope',
    companies: ['Google', 'Amazon', 'Meta', 'Goldman Sachs', 'Citadel'],
    archetypeId: 'two-pointers',
    timeComplexity: 'O(N) — Single converging scan',
    spaceComplexity: 'O(1) — Two running boundary maxima',
    description:
      'Given n non-negative integers representing an elevation map where width of each bar is 1, compute total units of rainwater trapped after raining.',
    sampleCases: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: 'Water pockets accumulate sums of 1 + 4 + 1 = 6 units.' },
      { input: 'height = [4,2,0,3,2,5]', output: '9', explanation: 'Bounded by left max 4 and right max 5.' },
      { input: 'height = [1,2,3,4]', output: '0', explanation: 'Monotonic slope traps zero water.' },
    ],
    constraints: ['1 <= height.length <= 2 * 10^5', '0 <= height[i] <= 10^5'],
    intuition: 'Whichever side has smaller running max determines the exact water level at its pointer without precomputing suffix arrays.',
    formulaInvariant: 'if leftMax <= rightMax: ans += (leftMax - h[l++]) else ans += (rightMax - h[r--])',
    hints: [
      'Water at bar i is min(leftMax[i], rightMax[i]) - height[i].',
      'Compare leftMax and rightMax: the smaller one already bottlenecks min(leftMax, rightMax) for that end.',
      'Advance the smaller pointer inward in O(1) space.',
    ],
    answerSummary: 'Two-pointer envelope computes trapped rainwater in O(N) time and strictly O(1) auxiliary space.',
    code: {
      java: `public class Main {
    public static int trap(int[] height) {
        int l = 0, r = height.length - 1, lMax = 0, rMax = 0, water = 0;
        while (l < r) {
            lMax = Math.max(lMax, height[l]);
            rMax = Math.max(rMax, height[r]);
            if (lMax <= rMax) water += lMax - height[l++];
            else water += rMax - height[r--];
        }
        return water;
    }
    public static void main(String[] args) {
        System.out.println(trap(new int[]{0,1,0,2,1,0,1,3,2,1,2,1}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, lMax = 0, rMax = 0, ans = 0;
    while (l < r) {
        lMax = max(lMax, h[l]);
        rMax = max(rMax, h[r]);
        ans += (lMax <= rMax) ? (lMax - h[l++]) : (rMax - h[r--]);
    }
    return ans;
}
int main() { cout << trap({0,1,0,2,1,0,1,3,2,1,2,1}) << "\\n"; }`,
      python: `def trap(height):
    l, r = 0, len(height) - 1
    l_max = r_max = water = 0
    while l < r:
        l_max = max(l_max, height[l])
        r_max = max(r_max, height[r])
        if l_max <= r_max:
            water += l_max - height[l]
            l += 1
        else:
            water += r_max - height[r]
            r -= 1
    return water

print(trap([0,1,0,2,1,0,1,3,2,1,2,1]))`,
      js: `function trap(h) {
  let l = 0, r = h.length - 1, lMax = 0, rMax = 0, water = 0;
  while (l < r) {
    lMax = Math.max(lMax, h[l]);
    rMax = Math.max(rMax, h[r]);
    water += lMax <= rMax ? lMax - h[l++] : rMax - h[r--];
  }
  return water;
}
console.log(trap([0,1,0,2,1,0,1,3,2,1,2,1]));`,
    },
  },
  {
    number: 4201,
    title: 'Dynamic Segment Tree with Lazy Range Updates',
    tier: 'Advanced',
    category: 'Segment Trees & Fenwick',
    pattern: 'Lazy Propagation Segment Tree',
    companies: ['Google', 'Citadel', 'AtCoder', 'ByteDance', 'Airbnb'],
    archetypeId: 'segment-bit-dsu',
    timeComplexity: 'O(log N) per range query & range update',
    spaceComplexity: 'O(4 * N) — Binary segment heap',
    description:
      'Support online range addition updates [l, r, +delta] and range sum queries [l, r] over an integer sequence of length N up to 2 * 10^5 in logarithmic time per operation.',
    sampleCases: [
      { input: 'n = 5, ops: add(1, 3, +4), query(0, 4)', output: '12', explanation: 'Three elements gain +4 -> total range sum becomes 12.' },
      { input: 'n = 4, ops: add(0, 3, +2), add(2, 3, +5), query(2, 3)', output: '14', explanation: 'Indices 2 and 3 carry 2 + 5 = 7 each.' },
      { input: 'n = 1, ops: add(0, 0, 9), query(0, 0)', output: '9', explanation: 'Single-node tree resolves in O(1).' },
    ],
    constraints: ['1 <= N, Q <= 2 * 10^5', 'Use 64-bit longs to prevent overflow on accumulated range sums'],
    intuition: 'Defer range additions inside internal nodes via lazy tags and pushDown only when descending into partial overlaps.',
    formulaInvariant: 'pushDown(u): tree[2u] += lazy[u] * lenLeft; tree[2u+1] += lazy[u] * lenRight; lazy[u] = 0',
    hints: [
      'A node covering interval [tl, tr] adds delta * (tr - tl + 1) to its aggregate sum.',
      'Push lazy state downward strictly BEFORE visiting left/right children.',
      'Store range sums and lazy deltas in 64-bit long integers.',
    ],
    answerSummary: 'Recursive Segment Tree with pushDown lazy tags answers range add + range sum in O(log N) worst-case time.',
    code: {
      java: `public class Main {
    static long[] tree, lazy;
    static int n;

    static void pushDown(int u, int tl, int tr) {
        if (lazy[u] == 0 || tl == tr) return;
        int mid = (tl + tr) >> 1;
        long v = lazy[u];
        tree[2 * u] += v * (mid - tl + 1);
        tree[2 * u + 1] += v * (tr - mid);
        lazy[2 * u] += v;
        lazy[2 * u + 1] += v;
        lazy[u] = 0;
    }

    static void update(int u, int tl, int tr, int l, int r, long delta) {
        if (l <= tl && tr <= r) {
            tree[u] += delta * (tr - tl + 1);
            lazy[u] += delta;
            return;
        }
        pushDown(u, tl, tr);
        int mid = (tl + tr) >> 1;
        if (l <= mid) update(2 * u, tl, mid, l, r, delta);
        if (r > mid) update(2 * u + 1, mid + 1, tr, l, r, delta);
        tree[u] = tree[2 * u] + tree[2 * u + 1];
    }

    static long query(int u, int tl, int tr, int l, int r) {
        if (l <= tl && tr <= r) return tree[u];
        pushDown(u, tl, tr);
        int mid = (tl + tr) >> 1;
        long res = 0;
        if (l <= mid) res += query(2 * u, tl, mid, l, r);
        if (r > mid) res += query(2 * u + 1, mid + 1, tr, l, r);
        return res;
    }

    public static void main(String[] args) {
        n = 5;
        tree = new long[4 * n];
        lazy = new long[4 * n];
        update(1, 0, n - 1, 1, 3, 4);
        System.out.println(query(1, 0, n - 1, 0, 4));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;
struct SegTree {
    int n;
    vector<long long> t, lz;
    SegTree(int n) : n(n), t(4 * n, 0), lz(4 * n, 0) {}
    void push(int u, int tl, int tr) {
        if (!lz[u] || tl == tr) return;
        int m = (tl + tr) >> 1;
        t[2*u] += lz[u] * (m - tl + 1); lz[2*u] += lz[u];
        t[2*u+1] += lz[u] * (tr - m); lz[2*u+1] += lz[u];
        lz[u] = 0;
    }
    void add(int u, int tl, int tr, int l, int r, long long v) {
        if (l <= tl && tr <= r) { t[u] += v * (tr - tl + 1); lz[u] += v; return; }
        push(u, tl, tr);
        int m = (tl + tr) >> 1;
        if (l <= m) add(2*u, tl, m, l, r, v);
        if (r > m) add(2*u+1, m+1, tr, l, r, v);
        t[u] = t[2*u] + t[2*u+1];
    }
    long long sum(int u, int tl, int tr, int l, int r) {
        if (l <= tl && tr <= r) return t[u];
        push(u, tl, tr);
        int m = (tl + tr) >> 1;
        long long res = 0;
        if (l <= m) res += sum(2*u, tl, m, l, r);
        if (r > m) res += sum(2*u+1, m+1, tr, l, r);
        return res;
    }
};
int main() { SegTree st(5); st.add(1,0,4,1,3,4); cout << st.sum(1,0,4,0,4) << "\\n"; }`,
      python: `class SegTree:
    def __init__(self, n):
        self.n = n
        self.t = [0] * (4 * n)
        self.lz = [0] * (4 * n)

    def _push(self, u, tl, tr):
        if self.lz[u] == 0 or tl == tr:
            return
        m = (tl + tr) >> 1
        v = self.lz[u]
        self.t[2*u] += v * (m - tl + 1)
        self.t[2*u+1] += v * (tr - m)
        self.lz[2*u] += v
        self.lz[2*u+1] += v
        self.lz[u] = 0

    def add(self, u, tl, tr, l, r, v):
        if l <= tl and tr <= r:
            self.t[u] += v * (tr - tl + 1)
            self.lz[u] += v
            return
        self._push(u, tl, tr)
        m = (tl + tr) >> 1
        if l <= m: self.add(2*u, tl, m, l, r, v)
        if r > m: self.add(2*u+1, m+1, tr, l, r, v)
        self.t[u] = self.t[2*u] + self.t[2*u+1]

    def query(self, u, tl, tr, l, r):
        if l <= tl and tr <= r:
            return self.t[u]
        self._push(u, tl, tr)
        m = (tl + tr) >> 1
        ans = 0
        if l <= m: ans += self.query(2*u, tl, m, l, r)
        if r > m: ans += self.query(2*u+1, m+1, tr, l, r)
        return ans

st = SegTree(5)
st.add(1, 0, 4, 1, 3, 4)
print(st.query(1, 0, 4, 0, 4))`,
      js: `class SegTree {
  constructor(n) {
    this.n = n;
    this.t = new Array(4 * n).fill(0);
    this.lz = new Array(4 * n).fill(0);
  }
  push(u, tl, tr) {
    if (!this.lz[u] || tl === tr) return;
    const m = (tl + tr) >> 1, v = this.lz[u];
    this.t[2*u] += v * (m - tl + 1); this.lz[2*u] += v;
    this.t[2*u+1] += v * (tr - m); this.lz[2*u+1] += v;
    this.lz[u] = 0;
  }
  add(u, tl, tr, l, r, v) {
    if (l <= tl && tr <= r) { this.t[u] += v * (tr - tl + 1); this.lz[u] += v; return; }
    this.push(u, tl, tr);
    const m = (tl + tr) >> 1;
    if (l <= m) this.add(2*u, tl, m, l, r, v);
    if (r > m) this.add(2*u+1, m+1, tr, l, r, v);
    this.t[u] = this.t[2*u] + this.t[2*u+1];
  }
  query(u, tl, tr, l, r) {
    if (l <= tl && tr <= r) return this.t[u];
    this.push(u, tl, tr);
    const m = (tl + tr) >> 1;
    let res = 0;
    if (l <= m) res += this.query(2*u, tl, m, l, r);
    if (r > m) res += this.query(2*u+1, m+1, tr, l, r);
    return res;
  }
}
const st = new SegTree(5);
st.add(1, 0, 4, 1, 3, 4);
console.log(st.query(1, 0, 4, 0, 4));`,
    },
  },
];

export const SIGNATURE_MAP: Map<number, SignatureProblemSeed> = new Map(
  SIGNATURE_PROBLEMS.map((item) => [item.number, item]),
);

export function signatureToSummary(seed: SignatureProblemSeed): Dsa5000Summary {
  return {
    id: `dsa5k-${seed.number}`,
    number: seed.number,
    title: seed.title,
    tier: seed.tier,
    category: seed.category,
    pattern: seed.pattern,
    companies: seed.companies,
    archetypeId: seed.archetypeId,
    variantNote: seed.answerSummary,
    timeComplexity: seed.timeComplexity,
    spaceComplexity: seed.spaceComplexity,
  };
}
