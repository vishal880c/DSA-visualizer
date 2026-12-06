import type { CodingProblem } from '../../types/problems';
import { buildProblems, cc, cf, gfg, hr, ib, lc, type CompactProblemSpec } from './helpers';

const GROUP_4_SPECS: CompactProblemSpec[] = [
  // =========================================================================
  // 13. HASHING (8 Problems)
  // =========================================================================
  {
    id: 'prob-hash-01',
    topicId: 'hashing',
    title: 'Longest Consecutive Sequence',
    pattern: 'HashSet Streak Start Detection',
    difficulty: 'Medium',
    platforms: [
      lc('longest-consecutive-sequence', 128),
      gfg('longest-consecutive-subsequence2449', 'GFG Consecutive Subseq'),
      ib('longest-consecutive-sequence', 'IB Longest Consecutive'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
    statement:
      'Given an unsorted array of integers nums, return the length of the longest consecutive elements sequence in O(n) time.',
    examples: [{ input: 'nums = [100, 4, 200, 1, 3, 2]', output: '4' }],
    constraints: ['0 <= nums.length <= 10^5'],
    hints: [
      'Only begin counting upward from x when (x - 1) is NOT in the HashSet.',
      'Each element is visited at most twice total across outer and inner loops.',
    ],
    approach:
      'Insert all numbers into a HashSet; start counting consecutive lengths exclusively at sequence heads where (x - 1) is absent.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int longestConsecutive(int[] nums) {
  java.util.Set<Integer> set = new java.util.HashSet<>();
  for (int x : nums) set.add(x);
  int best = 0;
  for (int x : set) {
    if (!set.contains(x - 1)) {
      int cur = x;
      while (set.contains(cur + 1)) cur++;
      best = Math.max(best, cur - x + 1);
    }
  }
  return best;
}`,
    pythonCode: `def longest_consecutive(nums: list[int]) -> int:
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            cur = x
            while cur + 1 in s:
                cur += 1
            best = max(best, cur - x + 1)
    return best`,
  },
  {
    id: 'prob-hash-02',
    topicId: 'hashing',
    title: 'Largest Subarray with 0 Sum',
    pattern: 'First-Seen Prefix Sum Map',
    difficulty: 'Easy',
    platforms: [
      lc('contiguous-array', 525),
      gfg('largest-subarray-with-0-sum', 'GFG 0 Sum Subarray'),
      hr('count-triplets-1', 'HR Hashing Track'),
    ],
    companies: ['Amazon', 'MakeMyTrip / Flipkart'.slice(13) as 'Flipkart', 'TCS NQT', 'Infosys', 'Accenture'],
    statement:
      'Given an integer array containing positive, negative, and zero values, find the length of the longest contiguous subarray summing to 0.',
    examples: [{ input: 'nums = [15, -2, 2, -8, 1, 7, 10, 23]', output: '5' }],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'If prefixSum[i] == prefixSum[j] with i < j, then subarray [i+1..j] has sum 0.',
      'Only store the FIRST occurrence of each prefix sum to maximize j - firstIdx[sum].',
    ],
    approach:
      'Seed HashMap with prefix sum 0 -> -1 and record earliest index for every new prefix sum.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int maxLenZeroSum(int[] arr) {
  java.util.Map<Integer, Integer> first = new java.util.HashMap<>();
  first.put(0, -1);
  int sum = 0, best = 0;
  for (int i = 0; i < arr.length; i++) {
    sum += arr[i];
    if (first.containsKey(sum)) best = Math.max(best, i - first.get(sum));
    else first.put(sum, i);
  }
  return best;
}`,
    pythonCode: `def max_len_zero_sum(arr: list[int]) -> int:
    first = {0: -1}
    s = best = 0
    for i, x in enumerate(arr):
        s += x
        if s in first:
            best = max(best, i - first[s])
        else:
            first[s] = i
    return best`,
  },
  {
    id: 'prob-hash-03',
    topicId: 'hashing',
    title: 'Subarray Sums Divisible by K',
    pattern: 'Modular Prefix Frequency',
    difficulty: 'Medium',
    platforms: [
      lc('subarray-sums-divisible-by-k', 974),
      gfg('sub-array-sum-divisible-by-k2613', 'GFG Divisible by K'),
      cc('DIVSUBS'),
    ],
    companies: ['Goldman Sachs', 'Amazon', 'Google', 'Walmart', 'Wipro'],
    statement:
      'Count the number of non-empty contiguous subarrays whose sum is divisible by integer k.',
    examples: [{ input: 'nums = [4, 5, 0, -2, -3, 1], k = 5', output: '7' }],
    constraints: ['1 <= nums.length <= 3 * 10^4', '2 <= k <= 10^4'],
    hints: [
      'Normalize negative remainders in Java using ((sum % k) + k) % k.',
      'Subarray sum between two identical mod-k prefix remainders is divisible by k.',
    ],
    approach:
      'Track frequency of normalized prefix remainder ((prefix % k) + k) % k in a size-k array.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    javaCode: `public int subarraysDivByK(int[] nums, int k) {
  int[] rem = new int[k];
  rem[0] = 1;
  int sum = 0, ans = 0;
  for (int x : nums) {
    sum = ((sum + x) % k + k) % k;
    ans += rem[sum];
    rem[sum]++;
  }
  return ans;
}`,
    pythonCode: `def subarrays_div_by_k(nums: list[int], k: int) -> int:
    rem = [0] * k
    rem[0] = 1
    s = ans = 0
    for x in nums:
        s = (s + x) % k
        ans += rem[s]
        rem[s] += 1
    return ans`,
  },
  {
    id: 'prob-hash-04',
    topicId: 'hashing',
    title: 'Count Subarrays with Given XOR K',
    pattern: 'Prefix XOR Hash Map',
    difficulty: 'Medium',
    platforms: [
      lc('count-triplets-that-can-form-two-arrays-of-equal-xor', 1442),
      gfg('count-subarray-with-given-xor', 'GFG Subarray XOR'),
      ib('subarray-with-given-xor', 'IB Subarray XOR'),
    ],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    statement:
      'Count the number of contiguous subarrays whose bitwise XOR equals target K.',
    examples: [{ input: 'arr = [4, 2, 2, 6, 4], k = 6', output: '4' }],
    constraints: ['1 <= arr.length <= 10^5'],
    hints: [
      'If XR ^ priorXR == k, then priorXR == XR ^ k.',
      'Seed map.put(0, 1) before iterating.',
    ],
    approach:
      'Maintain running prefix XOR and add freq.getOrDefault(xr ^ k, 0) at each index.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public long subarrayXor(int[] arr, int k) {
  java.util.Map<Integer, Integer> freq = new java.util.HashMap<>();
  freq.put(0, 1);
  int xr = 0;
  long count = 0;
  for (int x : arr) {
    xr ^= x;
    count += freq.getOrDefault(xr ^ k, 0);
    freq.put(xr, freq.getOrDefault(xr, 0) + 1);
  }
  return count;
}`,
    pythonCode: `from collections import defaultdict

def subarray_xor(arr: list[int], k: int) -> int:
    freq = defaultdict(int, {0: 1})
    xr = ans = 0
    for x in arr:
        xr ^= x
        ans += freq[xr ^ k]
        freq[xr] += 1
    return ans`,
  },
  {
    id: 'prob-hash-05',
    topicId: 'hashing',
    title: 'Isomorphic Strings',
    pattern: 'Bijective Character Mapping',
    difficulty: 'Easy',
    platforms: [
      lc('isomorphic-strings', 205),
      gfg('isomorphic-strings-1587115620', 'GFG Isomorphic Strings'),
    ],
    companies: ['TCS NQT', 'Cognizant', 'Capgemini', 'Google', 'Amazon'],
    statement:
      'Determine if strings s and t are isomorphic: every occurrence of a character in s can be mapped uniquely to a character in t while preserving order (no two chars map to the same char).',
    examples: [{ input: 's = "egg", t = "add"', output: 'true' }],
    constraints: ['1 <= s.length == t.length <= 5 * 10^4'],
    hints: [
      'Maintain two last-seen arrays (or maps) of length 256 for s and t simultaneously.',
    ],
    approach:
      'Compare lastSeenS[c1] != lastSeenT[c2] for every position i and update both to i + 1.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public boolean isIsomorphic(String s, String t) {
  int[] m1 = new int[256], m2 = new int[256];
  for (int i = 0; i < s.length(); i++) {
    if (m1[s.charAt(i)] != m2[t.charAt(i)]) return false;
    m1[s.charAt(i)] = i + 1;
    m2[t.charAt(i)] = i + 1;
  }
  return true;
}`,
    pythonCode: `def is_isomorphic(s: str, t: str) -> bool:
    return len(set(s)) == len(set(t)) == len(set(zip(s, t)))`,
  },
  {
    id: 'prob-hash-06',
    topicId: 'hashing',
    title: 'Insert Delete GetRandom O(1)',
    pattern: 'HashMap + Dynamic Array Swap-Pop',
    difficulty: 'Medium',
    platforms: [
      lc('insert-delete-getrandom-o1', 380),
      gfg('design-a-data-structure-for-o1-operations', 'GFG O(1) Set'),
    ],
    companies: ['Meta', 'Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Implement RandomizedSet supporting insert(val), remove(val), and getRandom() all in average O(1) time.',
    examples: [{ input: 'insert(1), remove(2), insert(2), getRandom()', output: 'true, false, true, 1 or 2' }],
    constraints: ['Up to 2 * 10^5 operations'],
    hints: [
      'Store values in a dynamic ArrayList for O(1) random index lookup and a HashMap val -> index.',
      'On remove(val), overwrite index with the last element of the list and pop the tail.',
    ],
    approach:
      'Pair a resizable array with an index HashMap, executing swap-with-last on removal so no shifting is needed.',
    timeComplexity: 'O(1) avg',
    spaceComplexity: 'O(n)',
    javaCode: `class RandomizedSet {
  private final java.util.List<Integer> list = new java.util.ArrayList<>();
  private final java.util.Map<Integer, Integer> pos = new java.util.HashMap<>();
  private final java.util.Random rng = new java.util.Random();
  public boolean insert(int val) {
    if (pos.containsKey(val)) return false;
    pos.put(val, list.size());
    list.add(val);
    return true;
  }
  public boolean remove(int val) {
    Integer idx = pos.remove(val);
    if (idx == null) return false;
    int last = list.remove(list.size() - 1);
    if (idx < list.size()) { list.set(idx, last); pos.put(last, idx); }
    return true;
  }
  public int getRandom() { return list.get(rng.nextInt(list.size())); }
}`,
    pythonCode: `import random

class RandomizedSet:
    def __init__(self):
        self.arr = []
        self.pos = {}

    def insert(self, val: int) -> bool:
        if val in self.pos:
            return False
        self.pos[val] = len(self.arr)
        self.arr.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.pos:
            return False
        idx = self.pos.pop(val)
        last = self.arr.pop()
        if idx < len(self.arr):
            self.arr[idx] = last
            self.pos[last] = idx
        return True

    def get_random(self) -> int:
        return random.choice(self.arr)`,
  },
  {
    id: 'prob-hash-07',
    topicId: 'hashing',
    title: '4Sum (Unique Quadruplets)',
    pattern: 'Sort + Nested Two Pointers / Hashing',
    difficulty: 'Medium',
    platforms: [
      lc('4sum', 18),
      gfg('find-all-four-sum-numbers1732', 'GFG 4Sum'),
      ib('4-sum', 'IB 4Sum'),
    ],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'TCS NQT'],
    statement:
      'Find all unique quadruplets [nums[a], nums[b], nums[c], nums[d]] that sum up to target.',
    examples: [{ input: 'nums = [1, 0, -1, 0, -2, 2], target = 0', output: '[[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]' }],
    constraints: ['1 <= nums.length <= 200', '-10^9 <= target <= 10^9'],
    hints: [
      'Sort first, fix i and j skipping duplicates, then run two pointers l and r using 64-bit long sums to prevent overflow.',
    ],
    approach:
      'Sort nums, fix outer pair (i, j), and run linear two-pointer scan while deduplicating all four positions.',
    timeComplexity: 'O(n^3)',
    spaceComplexity: 'O(1) aux',
    javaCode: `public java.util.List<java.util.List<Integer>> fourSum(int[] nums, int target) {
  java.util.Arrays.sort(nums);
  java.util.List<java.util.List<Integer>> res = new java.util.ArrayList<>();
  int n = nums.length;
  for (int i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;
    for (int j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] == nums[j - 1]) continue;
      int l = j + 1, r = n - 1;
      while (l < r) {
        long s = (long) nums[i] + nums[j] + nums[l] + nums[r];
        if (s == target) {
          res.add(java.util.Arrays.asList(nums[i], nums[j], nums[l], nums[r]));
          l++; r--;
          while (l < r && nums[l] == nums[l - 1]) l++;
          while (l < r && nums[r] == nums[r + 1]) r--;
        } else if (s < target) l++;
        else r--;
      }
    }
  }
  return res;
}`,
    pythonCode: `def four_sum(nums: list[int], target: int) -> list[list[int]]:
    nums.sort()
    n, res = len(nums), []
    for i in range(n - 3):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and nums[j] == nums[j - 1]:
                continue
            l, r = j + 1, n - 1
            while l < r:
                s = nums[i] + nums[j] + nums[l] + nums[r]
                if s == target:
                    res.append([nums[i], nums[j], nums[l], nums[r]])
                    l += 1; r -= 1
                    while l < r and nums[l] == nums[l - 1]: l += 1
                    while l < r and nums[r] == nums[r + 1]: r -= 1
                elif s < target:
                    l += 1
                else:
                    r -= 1
    return res`,
  },
  {
    id: 'prob-hash-08',
    topicId: 'hashing',
    title: 'Subarrays with K Distinct Integers',
    pattern: 'AtMost(K) - AtMost(K - 1) Hashing',
    difficulty: 'Hard',
    platforms: [
      lc('subarrays-with-k-different-integers', 992),
      gfg('subarrays-with-k-different-integers', 'GFG K Distinct'),
      cf(616, 'D'),
    ],
    companies: ['Google', 'Amazon', 'Flipkart', 'Goldman Sachs'],
    statement:
      'Count the number of subarrays containing exactly k distinct integers.',
    examples: [{ input: 'nums = [1, 2, 1, 2, 3], k = 2', output: '7' }],
    constraints: ['1 <= k <= nums.length <= 2 * 10^4'],
    hints: [
      'Sliding window directly struggles on exact-K; transform exact(k) into atMost(k) - atMost(k - 1).',
      'At each right pointer in atMost(k), add (right - left + 1) to total.',
    ],
    approach:
      'Apply two frequency-map sliding windows computing count(atMost k) - count(atMost k - 1).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int subarraysWithKDistinct(int[] nums, int k) {
  return atMost(nums, k) - atMost(nums, k - 1);
}
private int atMost(int[] nums, int k) {
  java.util.Map<Integer, Integer> freq = new java.util.HashMap<>();
  int l = 0, ans = 0;
  for (int r = 0; r < nums.length; r++) {
    freq.put(nums[r], freq.getOrDefault(nums[r], 0) + 1);
    while (freq.size() > k) {
      int c = freq.get(nums[l]) - 1;
      if (c == 0) freq.remove(nums[l]); else freq.put(nums[l], c);
      l++;
    }
    ans += r - l + 1;
  }
  return ans;
}`,
    pythonCode: `from collections import defaultdict

def subarrays_with_k_distinct(nums: list[int], k: int) -> int:
    def at_most(bound: int) -> int:
        freq = defaultdict(int)
        l = ans = 0
        for r, x in enumerate(nums):
            freq[x] += 1
            while len(freq) > bound:
                freq[nums[l]] -= 1
                if freq[nums[l]] == 0:
                    del freq[nums[l]]
                l += 1
            ans += r - l + 1
        return ans
    return at_most(k) - at_most(k - 1)`,
  },

  // =========================================================================
  // 14. HEAP / PRIORITY QUEUE (8 Problems)
  // =========================================================================
  {
    id: 'prob-heap-01',
    topicId: 'heap',
    title: 'Kth Largest Element in a Stream',
    pattern: 'Size-K Min-Heap',
    difficulty: 'Easy',
    platforms: [
      lc('kth-largest-element-in-a-stream', 703),
      gfg('kth-largest-element-in-a-stream2220', 'GFG Stream Kth Largest'),
      cc('KLARGE'),
    ],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Accenture', 'Wipro'],
    statement:
      'Design a class to track the kth largest element in an incoming stream of numbers on every add(val) call.',
    examples: [{ input: 'k = 3, nums = [4,5,8,2]; add(3), add(5), add(10)', output: '4, 5, 5' }],
    constraints: ['1 <= k <= 10^4'],
    hints: [
      'Keep only the k largest seen elements inside a min-heap.',
      'Whenever heap size exceeds k, pop the smallest; heap.peek() is always the kth largest.',
    ],
    approach:
      'Maintain a min-heap capped at size k so its root always holds the kth largest element seen so far.',
    timeComplexity: 'O(log k) per add',
    spaceComplexity: 'O(k)',
    javaCode: `class KthLargest {
  private final int k;
  private final java.util.PriorityQueue<Integer> pq = new java.util.PriorityQueue<>();
  public KthLargest(int k, int[] nums) {
    this.k = k;
    for (int x : nums) add(x);
  }
  public int add(int val) {
    pq.offer(val);
    if (pq.size() > k) pq.poll();
    return pq.peek();
  }
}`,
    pythonCode: `import heapq

class KthLargest:
    def __init__(self, k: int, nums: list[int]):
        self.k = k
        self.h = []
        for x in nums:
            self.add(x)

    def add(self, val: int) -> int:
        heapq.heappush(self.h, val)
        if len(self.h) > self.k:
            heapq.heappop(self.h)
        return self.h[0]`,
  },
  {
    id: 'prob-heap-02',
    topicId: 'heap',
    title: 'Top K Frequent Elements',
    pattern: 'Frequency Map + Bucket / Min-Heap',
    difficulty: 'Medium',
    platforms: [
      lc('top-k-frequent-elements', 347),
      gfg('top-k-frequent-elements-in-array', 'GFG Top K Frequent'),
      ib('top-k-frequent-elements', 'IB Top K Frequent'),
    ],
    companies: ['Meta', 'Amazon', 'Google', 'Flipkart', 'Infosys'],
    statement:
      'Given integer array nums and integer k, return the k most frequent elements in better than O(n log n) time.',
    examples: [{ input: 'nums = [1, 1, 1, 2, 2, 3], k = 2', output: '[1, 2]' }],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'After counting frequencies in O(n), either maintain a size-k min-heap or bucket-sort by frequency index 1..n.',
    ],
    approach:
      'Frequency-bucket array (or size-k min-heap) yields O(n) worst-case (or O(n log k)) extraction.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] topKFrequent(int[] nums, int k) {
  java.util.Map<Integer, Integer> freq = new java.util.HashMap<>();
  for (int x : nums) freq.put(x, freq.getOrDefault(x, 0) + 1);
  java.util.PriorityQueue<Integer> pq = new java.util.PriorityQueue<>(
      (a, b) -> freq.get(a) - freq.get(b));
  for (int key : freq.keySet()) {
    pq.offer(key);
    if (pq.size() > k) pq.poll();
  }
  int[] res = new int[k];
  for (int i = k - 1; i >= 0; i--) res[i] = pq.poll();
  return res;
}`,
    pythonCode: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for val, c in counts.items():
        buckets[c].append(val)
    res = []
    for freq in range(len(buckets) - 1, 0, -1):
        for val in buckets[freq]:
            res.append(val)
            if len(res) == k:
                return res
    return res`,
  },
  {
    id: 'prob-heap-03',
    topicId: 'heap',
    title: 'K Closest Points to Origin',
    pattern: 'Size-K Max-Heap Selection',
    difficulty: 'Medium',
    platforms: [
      lc('k-closest-points-to-origin', 973),
      gfg('k-closest-points-to-origin', 'GFG K Closest Points'),
    ],
    companies: ['Meta', 'Amazon', 'Google', 'Walmart'],
    statement:
      'Given 2D coordinates points[i] = [xi, yi], return the k closest points to the origin (0, 0).',
    examples: [{ input: 'points = [[3,3],[5,-1],[-2,4]], k = 2', output: '[[3,3],[-2,4]]' }],
    constraints: ['1 <= k <= points.length <= 10^4'],
    hints: [
      'Avoid sqrt since x^2 + y^2 preserves distance ordering cleanly without floating point error.',
      'Maintain a max-heap of size k and pop whenever size > k.',
    ],
    approach:
      'Keep a size-k max-heap keyed by squared Euclidean distance x^2 + y^2.',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    javaCode: `public int[][] kClosest(int[][] points, int k) {
  java.util.PriorityQueue<int[]> pq = new java.util.PriorityQueue<>(
      (a, b) -> (b[0]*b[0] + b[1]*b[1]) - (a[0]*a[0] + a[1]*a[1]));
  for (int[] p : points) {
    pq.offer(p);
    if (pq.size() > k) pq.poll();
  }
  return pq.toArray(new int[k][]);
}`,
    pythonCode: `import heapq

def k_closest(points: list[list[int]], k: int) -> list[list[int]]:
    h = []
    for x, y in points:
        heapq.heappush(h, (-(x * x + y * y), x, y))
        if len(h) > k:
            heapq.heappop(h)
    return [[x, y] for _, x, y in h]`,
  },
  {
    id: 'prob-heap-04',
    topicId: 'heap',
    title: 'Minimum Cost of Ropes',
    pattern: 'Huffman / Greedy Min-Heap Merge',
    difficulty: 'Easy',
    platforms: [
      lc('minimum-cost-to-connect-sticks', 1167),
      gfg('minimum-cost-of-ropes-1587115620', 'GFG Min Cost of Ropes'),
      hr('jesse-and-cookies', 'HR Priority Queue Merge'),
    ],
    companies: ['Amazon', 'Goldman Sachs', 'TCS NQT', 'Cognizant', 'Capgemini'],
    statement:
      'Given n ropes of different lengths, repeatedly connect any two ropes at cost equal to the sum of their lengths until one rope remains. Minimize total cost.',
    examples: [{ input: 'ropes = [4, 3, 2, 6]', output: '29' }],
    constraints: ['1 <= n <= 10^5'],
    hints: [
      'Repeatedly joining the two shortest available ropes minimizes cumulative weighted path cost.',
    ],
    approach:
      'Push all lengths into a min-heap, pop the two smallest values, add their sum to cost, and push the combined rope back.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public long minCost(long[] arr) {
  java.util.PriorityQueue<Long> pq = new java.util.PriorityQueue<>();
  for (long x : arr) pq.offer(x);
  long cost = 0;
  while (pq.size() > 1) {
    long merged = pq.poll() + pq.poll();
    cost += merged;
    pq.offer(merged);
  }
  return cost;
}`,
    pythonCode: `import heapq

def min_cost(arr: list[int]) -> int:
    h = list(arr)
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        merged = heapq.heappop(h) + heapq.heappop(h)
        cost += merged
        heapq.heappush(h, merged)
    return cost`,
  },
  {
    id: 'prob-heap-05',
    topicId: 'heap',
    title: 'Merge K Sorted Lists',
    pattern: 'K-Way Min-Heap Merge',
    difficulty: 'Hard',
    platforms: [
      lc('merge-k-sorted-lists', 23),
      gfg('merge-k-sorted-linked-lists', 'GFG Merge K Lists'),
      ib('merge-k-sorted-lists', 'IB Merge K Lists'),
    ],
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Adobe'],
    statement:
      'Given an array of k ascending sorted linked lists, merge them into one sorted linked list.',
    examples: [{ input: 'lists = [[1,4,5],[1,3,4],[2,6]]', output: '[1,1,2,3,4,4,5,6]' }],
    constraints: ['0 <= k <= 10^4', 'Total nodes <= 10^4'],
    hints: [
      'Seed a min-heap with the head node of each non-empty list.',
      'Pop the smallest node, append to output, and push node.next if non-null.',
    ],
    approach:
      'K-way priority queue selects the next globally smallest list node in O(log k) per node.',
    timeComplexity: 'O(N log k)',
    spaceComplexity: 'O(k)',
    javaCode: `public ListNode mergeKLists(ListNode[] lists) {
  java.util.PriorityQueue<ListNode> pq = new java.util.PriorityQueue<>((a, b) -> a.val - b.val);
  for (ListNode head : lists) if (head != null) pq.offer(head);
  ListNode dummy = new ListNode(0), tail = dummy;
  while (!pq.isEmpty()) {
    ListNode cur = pq.poll();
    tail.next = cur;
    tail = cur;
    if (cur.next != null) pq.offer(cur.next);
  }
  return dummy.next;
}`,
    pythonCode: `import heapq

def merge_k_lists(lists):
    h = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(h, (node.val, i, node))
    dummy = tail = ListNode(0)
    while h:
        _, i, cur = heapq.heappop(h)
        tail.next = cur
        tail = cur
        if cur.next:
            heapq.heappush(h, (cur.next.val, i, cur.next))
    return dummy.next`,
  },
  {
    id: 'prob-heap-06',
    topicId: 'heap',
    title: 'Find Median from Data Stream',
    pattern: 'Two Balanced Heaps (Max + Min)',
    difficulty: 'Hard',
    platforms: [
      lc('find-median-from-data-stream', 295),
      gfg('find-median-in-a-stream-1587115620', 'GFG Stream Median'),
      hr('find-the-running-median', 'HR Running Median'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Support addNum(int num) and findMedian() in a dynamic number stream.',
    examples: [{ input: 'addNum(1), addNum(2), findMedian(), addNum(3), findMedian()', output: '1.5, 2.0' }],
    constraints: ['Up to 5 * 10^4 calls'],
    hints: [
      'Keep a max-heap lo for the smaller half and a min-heap hi for the larger half.',
      'Maintain invariant: lo.size() == hi.size() or lo.size() == hi.size() + 1.',
    ],
    approach:
      'Rebalance max-heap (left half) and min-heap (right half) on each insertion so medians read in O(1).',
    timeComplexity: 'O(log n) add, O(1) median',
    spaceComplexity: 'O(n)',
    javaCode: `class MedianFinder {
  private final java.util.PriorityQueue<Integer> lo = new java.util.PriorityQueue<>(java.util.Collections.reverseOrder());
  private final java.util.PriorityQueue<Integer> hi = new java.util.PriorityQueue<>();
  public void addNum(int num) {
    lo.offer(num);
    hi.offer(lo.poll());
    if (lo.size() < hi.size()) lo.offer(hi.poll());
  }
  public double findMedian() {
    return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;
  }
}`,
    pythonCode: `import heapq

class MedianFinder:
    def __init__(self):
        self.lo = []  # max-heap via negation
        self.hi = []  # min-heap

    def add_num(self, num: int) -> None:
        heapq.heappush(self.lo, -num)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.lo) < len(self.hi):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def find_median(self) -> float:
        return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2.0`,
  },
  {
    id: 'prob-heap-07',
    topicId: 'heap',
    title: 'Task Scheduler with Cooldown',
    pattern: 'Max-Heap + Cooldown Queue / Greedy Formula',
    difficulty: 'Medium',
    platforms: [
      lc('task-scheduler', 621),
      gfg('task-scheduler', 'GFG Task Scheduler'),
    ],
    companies: ['Meta', 'Amazon', 'Google', 'Flipkart'],
    statement:
      'Execute CPU tasks labeled A-Z with minimum intervals such that identical tasks are separated by at least n cooldown intervals.',
    examples: [{ input: 'tasks = ["A","A","A","B","B","B"], n = 2', output: '8' }],
    constraints: ['1 <= tasks.length <= 10^4', '0 <= n <= 100'],
    hints: [
      'Most frequent tasks dictate the frame layout: (maxFreq - 1) full cycles of length (n + 1) plus countMax ties.',
      'Edge case: if total tasks exceed that frame, answer is simply tasks.length.',
    ],
    approach:
      'Compute max frequency maxF and number of letters achieving maxF; answer is max(tasks.length, (maxF - 1) * (n + 1) + countMax).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int leastInterval(char[] tasks, int n) {
  int[] freq = new int[26];
  int maxF = 0, maxCnt = 0;
  for (char c : tasks) maxF = Math.max(maxF, ++freq[c - 'A']);
  for (int f : freq) if (f == maxF) maxCnt++;
  return Math.max(tasks.length, (maxF - 1) * (n + 1) + maxCnt);
}`,
    pythonCode: `from collections import Counter

def least_interval(tasks: list[str], n: int) -> int:
    vals = list(Counter(tasks).values())
    max_f = max(vals)
    max_cnt = vals.count(max_f)
    return max(len(tasks), (max_f - 1) * (n + 1) + max_cnt)`,
  },
  {
    id: 'prob-heap-08',
    topicId: 'heap',
    title: 'Reorganize String',
    pattern: 'Alternating Max-Heap Placement',
    difficulty: 'Medium',
    platforms: [
      lc('reorganize-string', 767),
      gfg('reorganize-string', 'GFG Reorganize String'),
      cf(1284, 'B'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    statement:
      'Rearrange characters of s so no two adjacent characters are identical, or return "" if impossible.',
    examples: [{ input: 's = "aab"', output: '"aba"' }],
    constraints: ['1 <= s.length <= 500'],
    hints: [
      'Impossible if any character frequency exceeds (n + 1) / 2.',
      'Hold aside the previously placed character pair before pushing it back on the next turn.',
    ],
    approach:
      'Max-heap pulls the most frequent valid character each step while keeping the immediately previous character cooled down by 1 position.',
    timeComplexity: 'O(n log 26)',
    spaceComplexity: 'O(26)',
    javaCode: `public String reorganizeString(String s) {
  int[] f = new int[26];
  for (char c : s.toCharArray()) f[c - 'a']++;
  java.util.PriorityQueue<int[]> pq = new java.util.PriorityQueue<>((a, b) -> b[1] - a[1]);
  for (int i = 0; i < 26; i++) if (f[i] > 0) pq.offer(new int[]{i, f[i]});
  StringBuilder sb = new StringBuilder();
  int[] prev = null;
  while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    sb.append((char) ('a' + cur[0]));
    if (prev != null && prev[1] > 0) pq.offer(prev);
    cur[1]--;
    prev = cur;
  }
  return sb.length() == s.length() ? sb.toString() : "";
}`,
    pythonCode: `import heapq
from collections import Counter

def reorganize_string(s: str) -> str:
    pq = [(-c, ch) for ch, c in Counter(s).items()]
    heapq.heapify(pq)
    out, prev = [], None
    while pq:
        c, ch = heapq.heappop(pq)
        out.append(ch)
        if prev and prev[0] < 0:
            heapq.heappush(pq, prev)
        prev = (c + 1, ch)
    res = ''.join(out)
    return res if len(res) == len(s) else ''`,
  },

  // =========================================================================
  // 15. GREEDY ALGORITHMS (8 Problems)
  // =========================================================================
  {
    id: 'prob-greedy-01',
    topicId: 'greedy',
    title: 'N Meetings in One Room (Activity Selection)',
    pattern: 'Earliest Finish Time Greedy',
    difficulty: 'Easy',
    platforms: [
      lc('non-overlapping-intervals', 435),
      gfg('n-meetings-in-one-room-1587115620', 'GFG N Meetings'),
      cc('ACTIVITY'),
    ],
    companies: ['Flipkart', 'Amazon', 'TCS NQT', 'Infosys', 'Accenture', 'Wipro'],
    statement:
      'Given start and end times of n meetings, schedule the maximum number of non-overlapping meetings in one room.',
    examples: [{ input: 'start = [1, 3, 0, 5, 8, 5], end = [2, 4, 6, 7, 9, 9]', output: '4' }],
    constraints: ['1 <= n <= 10^5'],
    hints: [
      'Always picking the meeting that finishes earliest leaves the maximum remaining timeline for future meetings.',
    ],
    approach:
      'Sort meetings by end time ascending and greedily accept each meeting whose start > lastEnd.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int maxMeetings(int[] start, int[] end) {
  int n = start.length;
  int[][] m = new int[n][2];
  for (int i = 0; i < n; i++) { m[i][0] = start[i]; m[i][1] = end[i]; }
  java.util.Arrays.sort(m, (a, b) -> Integer.compare(a[1], b[1]));
  int count = 0, lastEnd = -1;
  for (int[] iv : m) {
    if (iv[0] > lastEnd) { count++; lastEnd = iv[1]; }
  }
  return count;
}`,
    pythonCode: `def max_meetings(start: list[int], end: list[int]) -> int:
    meetings = sorted(zip(start, end), key=lambda x: x[1])
    count, last_end = 0, -1
    for s, e in meetings:
        if s > last_end:
            count += 1
            last_end = e
    return count`,
  },
  {
    id: 'prob-greedy-02',
    topicId: 'greedy',
    title: 'Fractional Knapsack',
    pattern: 'Value-to-Weight Ratio Sort',
    difficulty: 'Medium',
    platforms: [
      lc('maximum-units-on-a-truck', 1710),
      gfg('fractional-knapsack-1587115620', 'GFG Fractional Knapsack'),
      hr('greedy-florist', 'HR Greedy Track'),
    ],
    companies: ['Microsoft', 'Amazon', 'Infosys', 'Cognizant', 'TCS NQT'],
    statement:
      'Maximize total profit in a knapsack of capacity W where items can be broken into arbitrary fractions.',
    examples: [{ input: 'values = [60, 100, 120], weights = [10, 20, 30], W = 50', output: '240.0' }],
    constraints: ['1 <= n <= 10^5', '1 <= W <= 10^5'],
    hints: [
      'Take as much as possible of the item with the highest value / weight ratio first.',
    ],
    approach:
      'Sort items by value/weight descending and take whole items until remaining capacity needs only a fraction.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) aux',
    javaCode: `public double fractionalKnapsack(int W, int[] val, int[] wt) {
  Integer[] idx = new Integer[val.length];
  for (int i = 0; i < val.length; i++) idx[i] = i;
  java.util.Arrays.sort(idx, (a, b) -> Double.compare((double) val[b] / wt[b], (double) val[a] / wt[a]));
  double profit = 0;
  int rem = W;
  for (int i : idx) {
    if (rem >= wt[i]) { profit += val[i]; rem -= wt[i]; }
    else { profit += ((double) val[i] / wt[i]) * rem; break; }
  }
  return profit;
}`,
    pythonCode: `def fractional_knapsack(W: int, val: list[int], wt: list[int]) -> float:
    items = sorted(zip(val, wt), key=lambda x: x[0] / x[1], reverse=True)
    profit = 0.0
    rem = W
    for v, w in items:
        if rem >= w:
            profit += v
            rem -= w
        else:
            profit += (v / w) * rem
            break
    return profit`,
  },
  {
    id: 'prob-greedy-03',
    topicId: 'greedy',
    title: 'Jump Game I & II (Minimum Jumps)',
    pattern: 'Farthest Reachable Envelope',
    difficulty: 'Medium',
    platforms: [
      lc('jump-game-ii', 45),
      gfg('minimum-number-of-jumps-1587115620', 'GFG Min Jumps'),
      ib('min-jumps-array', 'IB Min Jumps'),
    ],
    companies: ['Amazon', 'Google', 'Flipkart', 'Adobe', 'Infosys'],
    statement:
      'Starting at index 0 where nums[i] is maximum jump length, return the minimum number of jumps to reach index n - 1.',
    examples: [{ input: 'nums = [2, 3, 1, 1, 4]', output: '2' }],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: [
      'Track current BFS-like jump range [l..curEnd] and record farthest reachable index for the next jump.',
      'Increment jumps every time i reaches curEnd before the final element.',
    ],
    approach:
      'Greedy horizon expansion scans i from 0 to n - 2, updating farthest and stepping curEnd = farthest whenever i == curEnd.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int jump(int[] nums) {
  int jumps = 0, curEnd = 0, farthest = 0;
  for (int i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i == curEnd) {
      jumps++;
      curEnd = farthest;
    }
  }
  return jumps;
}`,
    pythonCode: `def jump(nums: list[int]) -> int:
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps`,
  },
  {
    id: 'prob-greedy-04',
    topicId: 'greedy',
    title: 'Minimum Platforms Required for Railway Station',
    pattern: 'Two-Pointer Event Sweep',
    difficulty: 'Medium',
    platforms: [
      lc('meeting-rooms-ii', 253),
      gfg('minimum-platforms-1587115620', 'GFG Minimum Platforms'),
      ib('meeting-rooms', 'IB Meeting Rooms'),
    ],
    companies: ['Flipkart', 'Amazon', 'Goldman Sachs', 'Walmart', 'TCS NQT', 'Accenture'],
    statement:
      'Given arrival and departure times of n trains, compute the minimum number of platforms needed so no train waits.',
    examples: [{ input: 'arr = [900,940,950,1100,1500,1800], dep = [910,1200,1120,1130,1900,2000]', output: '3' }],
    constraints: ['1 <= n <= 5 * 10^4'],
    hints: [
      'Sort arrivals and departures independently.',
      'If next arrival <= earliest departure, occupy an extra platform; otherwise free one platform.',
    ],
    approach:
      'Sort both event arrays and sweep with two pointers tracking concurrent occupied platforms.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) aux',
    javaCode: `public int findPlatform(int[] arr, int[] dep) {
  java.util.Arrays.sort(arr);
  java.util.Arrays.sort(dep);
  int i = 0, j = 0, active = 0, ans = 0;
  while (i < arr.length) {
    if (arr[i] <= dep[j]) { active++; ans = Math.max(ans, active); i++; }
    else { active--; j++; }
  }
  return ans;
}`,
    pythonCode: `def find_platform(arr: list[int], dep: list[int]) -> int:
    arr.sort(); dep.sort()
    i = j = active = ans = 0
    while i < len(arr):
        if arr[i] <= dep[j]:
            active += 1
            ans = max(ans, active)
            i += 1
        else:
            active -= 1
            j += 1
    return ans`,
  },
  {
    id: 'prob-greedy-05',
    topicId: 'greedy',
    title: 'Job Sequencing with Deadlines',
    pattern: 'Profit Sort + Latest Available Slot',
    difficulty: 'Medium',
    platforms: [
      lc('maximum-profit-in-job-scheduling', 1235),
      gfg('job-sequencing-problem-1587115620', 'GFG Job Sequencing'),
      cc('JOBSEQ'),
    ],
    companies: ['Microsoft', 'Amazon', 'Flipkart', 'Accenture', 'Wipro'],
    statement:
      'Each unit-time job has a deadline and profit. Schedule a subset of jobs on one machine to maximize total profit.',
    examples: [{ input: 'jobs = [(d=4,p=20),(d=1,p=10),(d=1,p=40),(d=1,p=30)]', output: '60 (2 jobs)' }],
    constraints: ['1 <= n <= 10^5'],
    hints: [
      'Sort jobs by descending profit and place each job as close to its deadline as possible.',
      'Disjoint Set path compression speeds up finding the latest free slot to nearly O(1).',
    ],
    approach:
      'Sort descending by profit and greedily claim the latest unoccupied slot <= deadline.',
    timeComplexity: 'O(n log n + n * maxD)',
    spaceComplexity: 'O(maxD)',
    javaCode: `public int jobSchedulingProfit(int[] deadline, int[] profit) {
  int n = profit.length, maxD = 0;
  Integer[] idx = new Integer[n];
  for (int i = 0; i < n; i++) { idx[i] = i; maxD = Math.max(maxD, deadline[i]); }
  java.util.Arrays.sort(idx, (a, b) -> profit[b] - profit[a]);
  boolean[] slot = new boolean[maxD + 1];
  int total = 0;
  for (int i : idx) {
    for (int t = deadline[i]; t >= 1; t--) {
      if (!slot[t]) { slot[t] = true; total += profit[i]; break; }
    }
  }
  return total;
}`,
    pythonCode: `def job_scheduling_profit(deadline: list[int], profit: list[int]) -> int:
    jobs = sorted(zip(profit, deadline), reverse=True)
    max_d = max(deadline) if deadline else 0
    slot = [False] * (max_d + 1)
    total = 0
    for p, d in jobs:
        for t in range(d, 0, -1):
            if not slot[t]:
                slot[t] = True
                total += p
                break
    return total`,
  },
  {
    id: 'prob-greedy-06',
    topicId: 'greedy',
    title: 'Candy Distribution (Two-Pass)',
    pattern: 'Left & Right Neighbor Greedy Pass',
    difficulty: 'Hard',
    platforms: [
      lc('candy', 135),
      gfg('candy', 'GFG Candy'),
      ib('distribute-candy', 'IB Candy'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    statement:
      'Children stand in a line with ratings. Give every child >= 1 candy such that children with higher rating than an immediate neighbor get more candies. Minimize total candies.',
    examples: [{ input: 'ratings = [1, 0, 2]', output: '5' }],
    constraints: ['1 <= n <= 2 * 10^4'],
    hints: [
      'Enforce left-neighbor inequality in a forward sweep, then right-neighbor inequality in a backward sweep.',
    ],
    approach:
      'Initialize candies = 1; left-to-right pass ensures rising right slopes, right-to-left pass enforces rising left slopes using Math.max.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int candy(int[] r) {
  int n = r.length;
  int[] c = new int[n];
  java.util.Arrays.fill(c, 1);
  for (int i = 1; i < n; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (int i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  int sum = 0;
  for (int x : c) sum += x;
  return sum;
}`,
    pythonCode: `def candy(r: list[int]) -> int:
    n = len(r)
    c = [1] * n
    for i in range(1, n):
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)`,
  },
  {
    id: 'prob-greedy-07',
    topicId: 'greedy',
    title: 'Partition Labels',
    pattern: 'Last Occurrence End Tracking',
    difficulty: 'Medium',
    platforms: [
      lc('partition-labels', 763),
      gfg('partition-labels', 'GFG Partition Labels'),
    ],
    companies: ['Amazon', 'Meta', 'Microsoft', 'Cognizant'],
    statement:
      'Partition lowercase string s into as many parts as possible so each letter appears in at most one part. Return list of partition sizes.',
    examples: [{ input: 's = "ababcbacadefegdehijhklij"', output: '[9, 7, 8]' }],
    constraints: ['1 <= s.length <= 500'],
    hints: [
      'Record last[ch] for every character first.',
      'Extend current cut end = max(end, last[s[i]]); whenever i == end, close the partition.',
    ],
    approach:
      'Greedy interval closure cuts immediately whenever the current scan index catches up to the farthest last index of seen characters.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public java.util.List<Integer> partitionLabels(String s) {
  int[] last = new int[26];
  for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
  java.util.List<Integer> res = new java.util.ArrayList<>();
  int start = 0, end = 0;
  for (int i = 0; i < s.length(); i++) {
    end = Math.max(end, last[s.charAt(i) - 'a']);
    if (i == end) { res.add(end - start + 1); start = i + 1; }
  }
  return res;
}`,
    pythonCode: `def partition_labels(s: str) -> list[int]:
    last = {c: i for i, c in enumerate(s)}
    res, start, end = [], 0, 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res`,
  },
  {
    id: 'prob-greedy-08',
    topicId: 'greedy',
    title: 'Non-Overlapping Intervals (Min Removals)',
    pattern: 'Finish-Time Interval Retention',
    difficulty: 'Medium',
    platforms: [
      lc('non-overlapping-intervals', 435),
      gfg('non-overlapping-intervals', 'GFG Non-Overlapping'),
      cf(1462, 'B'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Goldman Sachs'],
    statement:
      'Return the minimum number of intervals you must remove to make the rest non-overlapping.',
    examples: [{ input: 'intervals = [[1,2],[2,3],[3,4],[1,3]]', output: '1' }],
    constraints: ['1 <= intervals.length <= 10^5'],
    hints: [
      'Minimum removals equals total intervals minus maximum compatible non-overlapping intervals.',
      'Sort by end coordinate ascending.',
    ],
    approach:
      'Sort intervals by finish coordinate and count how many sequential intervals satisfy start >= lastEnd.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1) aux',
    javaCode: `public int eraseOverlapIntervals(int[][] intervals) {
  java.util.Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
  int keep = 1, lastEnd = intervals[0][1];
  for (int i = 1; i < intervals.length; i++) {
    if (intervals[i][0] >= lastEnd) { keep++; lastEnd = intervals[i][1]; }
  }
  return intervals.length - keep;
}`,
    pythonCode: `def erase_overlap_intervals(intervals: list[list[int]]) -> int:
    intervals.sort(key=lambda x: x[1])
    keep, last_end = 1, intervals[0][1]
    for s, e in intervals[1:]:
        if s >= last_end:
            keep += 1
            last_end = e
    return len(intervals) - keep`,
  },

  // =========================================================================
  // 16. DYNAMIC PROGRAMMING (8 Problems)
  // =========================================================================
  {
    id: 'prob-dp-01',
    topicId: 'dynamic-programming',
    title: 'Climbing Stairs & House Robber (1D DP)',
    pattern: 'Linear State Recurrence',
    difficulty: 'Easy',
    platforms: [
      lc('house-robber', 198),
      gfg('stickler-theif-1587115620', 'GFG House Robber'),
      cc('SUMTRIAN'),
    ],
    companies: ['TCS NQT', 'Infosys', 'Wipro', 'Accenture', 'Amazon', 'Google'],
    statement:
      'Given non-negative cash amounts in adjacent houses along a street, compute the maximum amount you can rob without alerting the police (never rob two adjacent houses).',
    examples: [{ input: 'nums = [2, 7, 9, 3, 1]', output: '12' }],
    constraints: ['1 <= nums.length <= 100'],
    hints: [
      'At house i, either skip it (keep dp[i-1]) or rob it (nums[i] + dp[i-2]).',
      'Only two rolling variables prev2 and prev1 are required.',
    ],
    approach:
      'Roll prev1 = max(prev1, prev2 + x) through the array in O(1) space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int rob(int[] nums) {
  int prev2 = 0, prev1 = 0;
  for (int x : nums) {
    int cur = Math.max(prev1, prev2 + x);
    prev2 = prev1;
    prev1 = cur;
  }
  return prev1;
}`,
    pythonCode: `def rob(nums: list[int]) -> int:
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
  },
  {
    id: 'prob-dp-02',
    topicId: 'dynamic-programming',
    title: '0/1 Knapsack & Partition Equal Subset Sum',
    pattern: 'Reverse-Loop Subset Sum DP',
    difficulty: 'Medium',
    platforms: [
      lc('partition-equal-subset-sum', 416),
      gfg('0-1-knapsack-problem0945', 'GFG 0/1 Knapsack'),
      hr('unbounded-knapsack', 'HR Knapsack Track'),
    ],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe', 'TCS NQT', 'Infosys'],
    statement:
      'Determine whether an integer array nums can be partitioned into two subsets with equal sum.',
    examples: [{ input: 'nums = [1, 5, 11, 5]', output: 'true' }],
    constraints: ['1 <= nums.length <= 200', '1 <= nums[i] <= 100'],
    hints: [
      'If total sum is odd, return false immediately.',
      'Otherwise solve 0/1 subset sum for target = sum / 2, iterating weight backward from target down to x.',
    ],
    approach:
      '1D boolean DP over target = sum / 2 iterating s from target down to num so each item is used at most once.',
    timeComplexity: 'O(n * sum)',
    spaceComplexity: 'O(sum)',
    javaCode: `public boolean canPartition(int[] nums) {
  int sum = 0;
  for (int x : nums) sum += x;
  if ((sum & 1) == 1) return false;
  int target = sum / 2;
  boolean[] dp = new boolean[target + 1];
  dp[0] = true;
  for (int x : nums) {
    for (int s = target; s >= x; s--) dp[s] |= dp[s - x];
  }
  return dp[target];
}`,
    pythonCode: `def can_partition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
    return dp[target]`,
  },
  {
    id: 'prob-dp-03',
    topicId: 'dynamic-programming',
    title: 'Coin Change (Minimum Coins)',
    pattern: 'Unbounded Knapsack Min-Count',
    difficulty: 'Medium',
    platforms: [
      lc('coin-change', 322),
      gfg('number-of-coins1824', 'GFG Min Coins'),
      hr('coin-change', 'HR Coin Change'),
      cc('COINCHNG'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Goldman Sachs', 'Walmart'],
    statement:
      'Given coin denominations and target amount, compute the fewest number of coins needed to make up that amount (-1 if impossible).',
    examples: [{ input: 'coins = [1, 2, 5], amount = 11', output: '3' }],
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    hints: [
      'Initialize dp[0] = 0 and dp[1..amount] = amount + 1 sentinel.',
      'Loop forward s from c to amount so coins can be reused arbitrarily.',
    ],
    approach:
      'Bottom-up unbounded knapsack DP taking min(dp[a], 1 + dp[a - coin]).',
    timeComplexity: 'O(coins * amount)',
    spaceComplexity: 'O(amount)',
    javaCode: `public int coinChange(int[] coins, int amount) {
  int[] dp = new int[amount + 1];
  java.util.Arrays.fill(dp, amount + 1);
  dp[0] = 0;
  for (int c : coins) {
    for (int a = c; a <= amount; a++) {
      dp[a] = Math.min(dp[a], dp[a - c] + 1);
    }
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
    pythonCode: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for a in range(c, amount + 1):
            if dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return -1 if dp[amount] > amount else dp[amount]`,
  },
  {
    id: 'prob-dp-04',
    topicId: 'dynamic-programming',
    title: 'Longest Increasing Subsequence (LIS)',
    pattern: 'Patience Sorting Binary Search',
    difficulty: 'Medium',
    platforms: [
      lc('longest-increasing-subsequence', 300),
      gfg('longest-increasing-subsequence-1587115620', 'GFG LIS'),
      ib('longest-increasing-subsequence', 'IB LIS'),
      cf(340, 'D'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Adobe'],
    statement:
      'Return the length of the longest strictly increasing subsequence in O(n log n) time.',
    examples: [{ input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4' }],
    constraints: ['1 <= nums.length <= 2500'],
    hints: [
      'Maintain an increasing tails array where tails[k] is the smallest ending value of an increasing subsequence of length k + 1.',
      'Binary search the first index >= x (lower_bound) to replace in O(log n).',
    ],
    approach:
      'Maintain active tail array with lower-bound binary search replacement for optimal O(n log n) runtime.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int lengthOfLIS(int[] nums) {
  int[] tails = new int[nums.length];
  int len = 0;
  for (int x : nums) {
    int lo = 0, hi = len;
    while (lo < hi) {
      int mid = lo + (hi - lo) / 2;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
    if (lo == len) len++;
  }
  return len;
}`,
    pythonCode: `from bisect import bisect_left

def length_of_lis(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        pos = bisect_left(tails, x)
        if pos == len(tails):
            tails.append(x)
        else:
            tails[pos] = x
    return len(tails)`,
  },
  {
    id: 'prob-dp-05',
    topicId: 'dynamic-programming',
    title: 'Longest Common Subsequence (LCS)',
    pattern: '2D String Grid DP',
    difficulty: 'Medium',
    platforms: [
      lc('longest-common-subsequence', 1143),
      gfg('longest-common-subsequence-1587115620', 'GFG LCS'),
      hr('dynamic-programming-classics-the-longest-common-subsequence', 'HR LCS'),
      ib('longest-common-subsequence', 'IB LCS'),
    ],
    companies: ['Amazon', 'Microsoft', 'Google', 'TCS NQT', 'Infosys', 'Cognizant'],
    statement:
      'Given two strings text1 and text2, return the length of their longest common subsequence.',
    examples: [{ input: 'text1 = "abcde", text2 = "ace"', output: '3' }],
    constraints: ['1 <= text1.length, text2.length <= 1000'],
    hints: [
      'If s[i-1] == t[j-1], dp[i][j] = 1 + dp[i-1][j-1]; otherwise max(dp[i-1][j], dp[i][j-1]).',
      'Can be space-compressed to a 1D row of length min(m, n).',
    ],
    approach:
      'Space-optimized 1D DP maintaining prevRow[j] and previous diagonal prevDiag.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int longestCommonSubsequence(String s, String t) {
  int m = s.length(), n = t.length();
  int[] dp = new int[n + 1];
  for (int i = 1; i <= m; i++) {
    int prevDiag = 0;
    for (int j = 1; j <= n; j++) {
      int temp = dp[j];
      if (s.charAt(i - 1) == t.charAt(j - 1)) dp[j] = 1 + prevDiag;
      else dp[j] = Math.max(dp[j], dp[j - 1]);
      prevDiag = temp;
    }
  }
  return dp[n];
}`,
    pythonCode: `def longest_common_subsequence(s: str, t: str) -> int:
    dp = [0] * (len(t) + 1)
    for ch1 in s:
        prev_diag = 0
        for j, ch2 in enumerate(t, 1):
            temp = dp[j]
            if ch1 == ch2:
                dp[j] = 1 + prev_diag
            elif dp[j - 1] > dp[j]:
                dp[j] = dp[j - 1]
            prev_diag = temp
    return dp[-1]`,
  },
  {
    id: 'prob-dp-06',
    topicId: 'dynamic-programming',
    title: 'Edit Distance (Levenshtein)',
    pattern: '2D String Alignment DP',
    difficulty: 'Hard',
    platforms: [
      lc('edit-distance', 72),
      gfg('edit-distance3702', 'GFG Edit Distance'),
      ib('edit-distance', 'IB Edit Distance'),
      cc('EDIST'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Return the minimum number of insert, delete, or replace operations required to convert word1 to word2.',
    examples: [{ input: 'word1 = "horse", word2 = "ros"', output: '3' }],
    constraints: ['0 <= word1.length, word2.length <= 500'],
    hints: [
      'Matching characters cost 0 transition from dp[i-1][j-1].',
      'Mismatch costs 1 + min(replace: dp[i-1][j-1], delete: dp[i-1][j], insert: dp[i][j-1]).',
    ],
    approach:
      '2D DP table (with base boundaries for empty prefixes) minimizing insert, delete, and substitution transitions.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int minDistance(String a, String b) {
  int m = a.length(), n = b.length();
  int[] dp = new int[n + 1];
  for (int j = 0; j <= n; j++) dp[j] = j;
  for (int i = 1; i <= m; i++) {
    int prevDiag = dp[0];
    dp[0] = i;
    for (int j = 1; j <= n; j++) {
      int temp = dp[j];
      if (a.charAt(i - 1) == b.charAt(j - 1)) dp[j] = prevDiag;
      else dp[j] = 1 + Math.min(prevDiag, Math.min(dp[j], dp[j - 1]));
      prevDiag = temp;
    }
  }
  return dp[n];
}`,
    pythonCode: `def min_distance(a: str, b: str) -> int:
    dp = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev_diag = dp[0]
        dp[0] = i
        for j, cb in enumerate(b, 1):
            temp = dp[j]
            if ca == cb:
                dp[j] = prev_diag
            else:
                dp[j] = 1 + min(prev_diag, dp[j], dp[j - 1])
            prev_diag = temp
    return dp[-1]`,
  },
  {
    id: 'prob-dp-07',
    topicId: 'dynamic-programming',
    title: 'Unique Paths (Grid DP)',
    pattern: 'Grid Combinatorics / Rolling DP',
    difficulty: 'Medium',
    platforms: [
      lc('unique-paths', 62),
      gfg('number-of-unique-paths5339', 'GFG Unique Paths'),
      ib('grid-unique-paths', 'IB Unique Paths'),
    ],
    companies: ['Google', 'Amazon', 'TCS NQT', 'Accenture', 'Capgemini'],
    statement:
      'Count how many unique paths reach the bottom-right corner of an m x n grid from top-left moving only right or down.',
    examples: [{ input: 'm = 3, n = 7', output: '28' }],
    constraints: ['1 <= m, n <= 100'],
    hints: [
      'ways[r][c] = ways[r-1][c] + ways[r][c-1].',
      'Rolling 1D row updates dp[c] += dp[c - 1] in O(n) space.',
    ],
    approach:
      'Accumulate top and left path counts in a single row array dp[0..n-1] initialized to 1.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int uniquePaths(int m, int n) {
  int[] dp = new int[n];
  java.util.Arrays.fill(dp, 1);
  for (int r = 1; r < m; r++) {
    for (int c = 1; c < n; c++) dp[c] += dp[c - 1];
  }
  return dp[n - 1];
}`,
    pythonCode: `def unique_paths(m: int, n: int) -> int:
    dp = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            dp[c] += dp[c - 1]
    return dp[-1]`,
  },
  {
    id: 'prob-dp-08',
    topicId: 'dynamic-programming',
    title: 'Burst Balloons / Matrix Chain DP (Interval DP)',
    pattern: 'Interval / Partition DP',
    difficulty: 'Hard',
    platforms: [
      lc('burst-balloons', 312),
      gfg('matrix-chain-multiplication0303', 'GFG Matrix Chain'),
      cf(149, 'D'),
    ],
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Given n balloons indexed 0..n-1 with values nums[i], bursting balloon i yields nums[left] * nums[i] * nums[right] coins. Find the maximum coins obtainable by bursting all balloons wisely.',
    examples: [{ input: 'nums = [3, 1, 5, 8]', output: '167' }],
    constraints: ['1 <= nums.length <= 300'],
    hints: [
      'Think in reverse: choose which balloon k is burst LAST inside padded range (l..r).',
      'If k is last in (l..r), its immediate surviving neighbors are guaranteed to be padded boundaries l and r.',
    ],
    approach:
      'Pad nums with 1 at both ends, then run bottom-up interval DP over span length choosing the last balloon k in every subrange.',
    timeComplexity: 'O(n^3)',
    spaceComplexity: 'O(n^2)',
    javaCode: `public int maxCoins(int[] nums) {
  int n = nums.length;
  int[] a = new int[n + 2];
  a[0] = a[n + 1] = 1;
  for (int i = 0; i < n; i++) a[i + 1] = nums[i];
  int[][] dp = new int[n + 2][n + 2];
  for (int len = 2; len <= n + 1; len++) {
    for (int l = 0; l + len <= n + 1; l++) {
      int r = l + len;
      for (int k = l + 1; k < r; k++) {
        dp[l][r] = Math.max(dp[l][r], a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]);
      }
    }
  }
  return dp[0][n + 1];
}`,
    pythonCode: `def max_coins(nums: list[int]) -> int:
    a = [1] + nums + [1]
    n = len(a)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for l in range(0, n - length):
            r = l + length
            dp[l][r] = max(
                a[l] * a[k] * a[r] + dp[l][k] + dp[k][r]
                for k in range(l + 1, r)
            )
    return dp[0][n - 1]`,
  },
];

export const GROUP_4_PROBLEMS: CodingProblem[] = buildProblems(GROUP_4_SPECS);
