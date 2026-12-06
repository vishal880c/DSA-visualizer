import type { CodingProblem } from '../../types/problems';
import { buildProblems, cc, cf, gfg, hr, ib, lc, type CompactProblemSpec } from './helpers';

const GROUP_3_SPECS: CompactProblemSpec[] = [
  // =========================================================================
  // 9. SEARCHING ALGORITHMS (8 Problems)
  // =========================================================================
  {
    id: 'prob-search-01',
    topicId: 'searching',
    title: 'Binary Search',
    pattern: 'Classic Halving',
    difficulty: 'Easy',
    platforms: [
      lc('binary-search', 704),
      gfg('binary-search-1587115620', 'GFG Binary Search'),
      cc('TRICOIN'),
      ib('binary-search', 'IB Sorted Search'),
    ],
    companies: ['TCS NQT', 'Infosys', 'Wipro', 'Accenture', 'Amazon', 'Microsoft'],
    statement:
      'Given an array of integers nums sorted in ascending order and a target integer, return the index of target if present, otherwise return -1 in O(log n) time.',
    examples: [
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 9', output: '4' },
      { input: 'nums = [-1, 0, 3, 5, 9, 12], target = 2', output: '-1' },
    ],
    constraints: ['1 <= nums.length <= 10^4', '-10^4 < nums[i], target < 10^4', 'All integers in nums are unique'],
    hints: [
      'Maintain inclusive boundaries low = 0 and high = nums.length - 1.',
      'Compute mid = low + (high - low) / 2 to avoid 32-bit signed integer overflow.',
    ],
    approach:
      'Compare nums[mid] with target and discard half of the remaining search space every iteration until low crosses high.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int search(int[] nums, int target) {
  int lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    pythonCode: `def search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
  {
    id: 'prob-search-02',
    topicId: 'searching',
    title: 'Find First and Last Position of Element',
    pattern: 'Lower & Upper Bound',
    difficulty: 'Medium',
    platforms: [
      lc('find-first-and-last-position-of-element-in-sorted-array', 34),
      gfg('first-and-last-occurrences-of-x3116', 'GFG First & Last Occurrences'),
      cf(474, 'B'),
    ],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'TCS NQT', 'Cognizant'],
    statement:
      'Given a sorted array with duplicates and a target value, find the starting and ending index of target. Return [-1, -1] if target does not appear.',
    examples: [{ input: 'nums = [5, 7, 7, 8, 8, 10], target = 8', output: '[3, 4]' }],
    constraints: ['0 <= nums.length <= 10^5', 'nums is sorted in non-decreasing order'],
    hints: [
      'Run two separate binary searches: one biased leftward when nums[mid] == target, one biased rightward.',
      'Alternatively compute lowerBound(target) and upperBound(target) - 1.',
    ],
    approach:
      'Keep recording candidate index whenever nums[mid] == target, shrinking hi = mid - 1 to find leftmost and lo = mid + 1 to find rightmost.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int[] searchRange(int[] nums, int target) {
  return new int[] { bound(nums, target, true), bound(nums, target, false) };
}
private int bound(int[] nums, int target, boolean first) {
  int lo = 0, hi = nums.length - 1, ans = -1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) {
      ans = mid;
      if (first) hi = mid - 1;
      else lo = mid + 1;
    } else if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return ans;
}`,
    pythonCode: `def search_range(nums: list[int], target: int) -> list[int]:
    def bound(first: bool) -> int:
        lo, hi, ans = 0, len(nums) - 1, -1
        while lo <= hi:
            mid = lo + (hi - lo) // 2
            if nums[mid] == target:
                ans = mid
                if first:
                    hi = mid - 1
                else:
                    lo = mid + 1
            elif nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return ans
    return [bound(True), bound(False)]`,
  },
  {
    id: 'prob-search-03',
    topicId: 'searching',
    title: 'Search in Rotated Sorted Array',
    pattern: 'Modified Binary Search',
    difficulty: 'Medium',
    platforms: [
      lc('search-in-rotated-sorted-array', 33),
      gfg('search-in-a-rotated-array4618', 'GFG Rotated Search'),
      ib('rotated-sorted-array-search', 'IB Rotated Search'),
      cc('RRSUM'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Adobe', 'Walmart'],
    statement:
      'An ascending distinct array was rotated at an unknown pivot index. Return the index of target in O(log n) time or -1 if absent.',
    examples: [{ input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4' }],
    constraints: ['1 <= nums.length <= 5000', 'All elements are unique'],
    hints: [
      'At least one of the two halves [lo..mid] or [mid..hi] is always strictly sorted.',
      'Check if target lies inside the sorted half; otherwise discard that half.',
    ],
    approach:
      'Inspect nums[lo] <= nums[mid] to determine which half is sorted, then test whether target falls in its range.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int search(int[] nums, int target) {
  int lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
    pythonCode: `def search(nums: list[int], target: int) -> int:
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
    return -1`,
  },
  {
    id: 'prob-search-04',
    topicId: 'searching',
    title: 'Find Peak Element',
    pattern: 'Slope Binary Search',
    difficulty: 'Medium',
    platforms: [
      lc('find-peak-element', 162),
      gfg('peak-element', 'GFG Peak Element'),
      ib('find-a-peak-element', 'IB Find Peak'),
    ],
    companies: ['Google', 'Meta', 'Amazon', 'Infosys', 'Accenture'],
    statement:
      'A peak element is strictly greater than its neighbors. Given nums where nums[i] != nums[i + 1], return the index of any peak element in O(log n) time.',
    examples: [{ input: 'nums = [1, 2, 1, 3, 5, 6, 4]', output: '5' }],
    constraints: ['1 <= nums.length <= 1000', 'Assume nums[-1] = nums[n] = -infinity'],
    hints: [
      'If nums[mid] < nums[mid + 1], the array is rising rightwards, guaranteeing a peak in [mid + 1..hi].',
      'Otherwise the downward slope guarantees a peak in [lo..mid].',
    ],
    approach:
      'Binary search toward the higher neighbor until lo == hi.',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int findPeakElement(int[] nums) {
  int lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
    pythonCode: `def find_peak_element(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] < nums[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
  },
  {
    id: 'prob-search-05',
    topicId: 'searching',
    title: 'Koko Eating Bananas',
    pattern: 'Binary Search on Answer',
    difficulty: 'Medium',
    platforms: [
      lc('koko-eating-bananas', 875),
      gfg('koko-eating-bananas', 'GFG Koko Bananas'),
      cc('MINBAN'),
    ],
    companies: ['Google', 'Amazon', 'Flipkart', 'Infosys'],
    statement:
      'Given n piles of bananas and h hours, find the minimum integer eating speed k (bananas/hour) so all piles can be finished within h hours.',
    examples: [{ input: 'piles = [3, 6, 7, 11], h = 8', output: '4' }],
    constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9'],
    hints: [
      'Feasibility is monotonic: if speed k finishes within h hours, any speed > k also succeeds.',
      'Search k in [1, max(piles)] and compute ceil(pile / k) = (pile + k - 1) / k.',
    ],
    approach:
      'Apply binary search on the answer space [1..maxPile] verifying total hours in O(n) per guess.',
    timeComplexity: 'O(n log maxPile)',
    spaceComplexity: 'O(1)',
    javaCode: `public int minEatingSpeed(int[] piles, int h) {
  int lo = 1, hi = 0;
  for (int p : piles) hi = Math.max(hi, p);
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    long hours = 0;
    for (int p : piles) hours += (p + mid - 1L) / mid;
    if (hours <= h) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    pythonCode: `def min_eating_speed(piles: list[int], h: int) -> int:
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  },
  {
    id: 'prob-search-06',
    topicId: 'searching',
    title: 'Aggressive Cows / Magnetic Force Between Balls',
    pattern: 'Maximize Minimum Distance',
    difficulty: 'Hard',
    platforms: [
      lc('magnetic-force-between-two-balls', 1552),
      gfg('aggressive-cows', 'GFG Aggressive Cows'),
      cf(1201, 'C'),
    ],
    companies: ['Google', 'Amazon', 'Goldman Sachs', 'Flipkart'],
    statement:
      'Place k cows into n sorted stall positions such that the minimum distance between any two cows is maximized. Return the largest possible minimum distance.',
    examples: [{ input: 'stalls = [1, 2, 4, 8, 9], k = 3', output: '3' }],
    constraints: ['2 <= k <= n <= 10^5'],
    hints: [
      'Sort stall coordinates first, then binary search candidate minimum gap d in [1, max - min].',
      'Greedily place cows left to right whenever stall[i] - lastPlaced >= d.',
    ],
    approach:
      'Sort positions and binary search on the feasibility predicate canPlace(d) that greedily places cows spaced at least d apart.',
    timeComplexity: 'O(n log n + n log maxDist)',
    spaceComplexity: 'O(1)',
    javaCode: `public int maxDistance(int[] pos, int k) {
  java.util.Arrays.sort(pos);
  int lo = 1, hi = pos[pos.length - 1] - pos[0], ans = 1;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (canPlace(pos, k, mid)) { ans = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return ans;
}
private boolean canPlace(int[] pos, int k, int d) {
  int count = 1, last = pos[0];
  for (int i = 1; i < pos.length; i++) {
    if (pos[i] - last >= d) {
      if (++count == k) return true;
      last = pos[i];
    }
  }
  return false;
}`,
    pythonCode: `def max_distance(pos: list[int], k: int) -> int:
    pos.sort()
    def ok(d: int) -> bool:
        cnt, last = 1, pos[0]
        for x in pos[1:]:
            if x - last >= d:
                cnt += 1
                last = x
                if cnt == k:
                    return True
        return False

    lo, hi, ans = 1, pos[-1] - pos[0], 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if ok(mid):
            ans = mid
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
  },
  {
    id: 'prob-search-07',
    topicId: 'searching',
    title: 'Allocate Minimum Number of Pages',
    pattern: 'Split Subarray Min-Max',
    difficulty: 'Hard',
    platforms: [
      lc('split-array-largest-sum', 410),
      gfg('allocate-minimum-number-of-pages0937', 'GFG Allocate Pages'),
      ib('allocate-books', 'IB Allocate Books'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Walmart', 'Infosys'],
    statement:
      'Given n books with pages[i] and m students, assign contiguous books to each student so every student gets at least one book and the maximum pages assigned to any student is minimized.',
    examples: [{ input: 'pages = [12, 34, 67, 90], m = 2', output: '113' }],
    constraints: ['1 <= m <= n <= 10^5'],
    hints: [
      'Lower bound is max(pages); upper bound is sum(pages).',
      'Count greedy contiguous partitions under cap mid: if studentsNeeded <= m, cap is feasible.',
    ],
    approach:
      'Binary search the maximum allowed pages per student and verify student count in linear time.',
    timeComplexity: 'O(n log(sum - max))',
    spaceComplexity: 'O(1)',
    javaCode: `public int splitArray(int[] nums, int m) {
  int lo = 0, hi = 0;
  for (int x : nums) { lo = Math.max(lo, x); hi += x; }
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    int parts = 1, cur = 0;
    for (int x : nums) {
      if (cur + x > mid) { parts++; cur = 0; }
      cur += x;
    }
    if (parts <= m) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
    pythonCode: `def split_array(nums: list[int], m: int) -> int:
    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        parts, cur = 1, 0
        for x in nums:
            if cur + x > mid:
                parts += 1
                cur = 0
            cur += x
        if parts <= m:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  },
  {
    id: 'prob-search-08',
    topicId: 'searching',
    title: 'Median of Two Sorted Arrays',
    pattern: 'Partition Binary Search',
    difficulty: 'Hard',
    platforms: [
      lc('median-of-two-sorted-arrays', 4),
      gfg('median-of-2-sorted-arrays-of-different-sizes', 'GFG Median of 2 Arrays'),
      ib('median-of-array', 'IB Median of Array'),
    ],
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Given two sorted arrays nums1 and nums2 of size m and n, return the overall median in O(log(min(m, n))) time.',
    examples: [{ input: 'nums1 = [1, 3], nums2 = [2]', output: '2.0' }],
    constraints: ['0 <= m, n <= 1000', '1 <= m + n <= 2000'],
    hints: [
      'Always binary search on the shorter array so left partition size (m + n + 1) / 2 uniquely fixes the cut in the second array.',
      'Valid partition satisfies maxLeft1 <= minRight2 and maxLeft2 <= minRight1.',
    ],
    approach:
      'Partition both sorted arrays into balanced left and right halves via binary search on the smaller array, handling out-of-bounds sentinels cleanly.',
    timeComplexity: 'O(log min(m, n))',
    spaceComplexity: 'O(1)',
    javaCode: `public double findMedianSortedArrays(int[] a, int[] b) {
  if (a.length > b.length) return findMedianSortedArrays(b, a);
  int m = a.length, n = b.length, half = (m + n + 1) / 2;
  int lo = 0, hi = m;
  while (lo <= hi) {
    int i = lo + (hi - lo) / 2, j = half - i;
    int aL = i == 0 ? Integer.MIN_VALUE : a[i - 1];
    int aR = i == m ? Integer.MAX_VALUE : a[i];
    int bL = j == 0 ? Integer.MIN_VALUE : b[j - 1];
    int bR = j == n ? Integer.MAX_VALUE : b[j];
    if (aL <= bR && bL <= aR) {
      if ((m + n) % 2 == 1) return Math.max(aL, bL);
      return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
    } else if (aL > bR) hi = i - 1;
    else lo = i + 1;
  }
  return 0.0;
}`,
    pythonCode: `def find_median_sorted_arrays(a: list[int], b: list[int]) -> float:
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        aL = float('-inf') if i == 0 else a[i - 1]
        aR = float('inf') if i == m else a[i]
        bL = float('-inf') if j == 0 else b[j - 1]
        bR = float('inf') if j == n else b[j]
        if aL <= bR and bL <= aR:
            if (m + n) % 2:
                return float(max(aL, bL))
            return (max(aL, bL) + min(aR, bR)) / 2.0
        elif aL > bR:
            hi = i - 1
        else:
            lo = i + 1
    return 0.0`,
  },

  // =========================================================================
  // 10. SORTING ALGORITHMS (8 Problems)
  // =========================================================================
  {
    id: 'prob-sort-01',
    topicId: 'sorting',
    title: 'Sort an Array (Merge Sort)',
    pattern: 'Divide & Conquer Stable Sort',
    difficulty: 'Medium',
    platforms: [
      lc('sort-an-array', 912),
      gfg('merge-sort', 'GFG Merge Sort'),
      hr('insertionsort1', 'HR Sorting Track'),
      cc('TSORT'),
    ],
    companies: ['TCS NQT', 'Infosys', 'Wipro', 'Amazon', 'Microsoft'],
    statement:
      'Sort an integer array nums in ascending order in guaranteed O(n log n) worst-case time without relying on built-in library sort.',
    examples: [{ input: 'nums = [5, 2, 3, 1]', output: '[1, 2, 3, 5]' }],
    constraints: ['1 <= nums.length <= 5 * 10^4', '-5 * 10^4 <= nums[i] <= 5 * 10^4'],
    hints: [
      'Split nums into [l..mid] and [mid+1..r], sort each recursively, then merge with a single shared temp buffer.',
      'Reusing one O(n) scratch array avoids repeated allocations per recursion call.',
    ],
    approach:
      'Classic top-down Merge Sort guaranteeing worst-case O(n log n) comparisons and stability.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] sortArray(int[] nums) {
  int[] tmp = new int[nums.length];
  mergeSort(nums, tmp, 0, nums.length - 1);
  return nums;
}
private void mergeSort(int[] a, int[] tmp, int l, int r) {
  if (l >= r) return;
  int m = l + (r - l) / 2;
  mergeSort(a, tmp, l, m);
  mergeSort(a, tmp, m + 1, r);
  int i = l, j = m + 1, k = l;
  while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
  while (i <= m) tmp[k++] = a[i++];
  while (j <= r) tmp[k++] = a[j++];
  System.arraycopy(tmp, l, a, l, r - l + 1);
}`,
    pythonCode: `def sort_array(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = sort_array(nums[:mid])
    right = sort_array(nums[mid:])
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    res.extend(left[i:])
    res.extend(right[j:])
    return res`,
  },
  {
    id: 'prob-sort-02',
    topicId: 'sorting',
    title: 'Merge Sorted Array In-Place',
    pattern: 'Backward Two-Pointer Merge',
    difficulty: 'Easy',
    platforms: [
      lc('merge-sorted-array', 88),
      gfg('merge-two-sorted-arrays-1587115620', 'GFG Merge Sorted'),
      ib('merge-two-sorted-lists-ii', 'IB Merge Sorted'),
    ],
    companies: ['Meta', 'Amazon', 'Microsoft', 'TCS NQT', 'Accenture'],
    statement:
      'Given nums1 of size m + n (first m elements initialized) and nums2 of size n, merge nums2 into nums1 as one sorted array in-place.',
    examples: [{ input: 'nums1 = [1, 2, 3, 0, 0, 0], m = 3, nums2 = [2, 5, 6], n = 3', output: '[1, 2, 2, 3, 5, 6]' }],
    constraints: ['0 <= m, n <= 200', '1 <= m + n <= 200'],
    hints: [
      'Filling from index 0 overwrites elements in nums1; instead write from the largest end at m + n - 1 backwards.',
    ],
    approach:
      'Compare trailing pointers i = m - 1 and j = n - 1, placing the larger element at write = m + n - 1.',
    timeComplexity: 'O(m + n)',
    spaceComplexity: 'O(1)',
    javaCode: `public void merge(int[] nums1, int m, int[] nums2, int n) {
  int i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[w--] = nums1[i--];
    else nums1[w--] = nums2[j--];
  }
}`,
    pythonCode: `def merge(nums1: list[int], m: int, nums2: list[int], n: int) -> None:
    i, j, w = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[w] = nums1[i]
            i -= 1
        else:
            nums1[w] = nums2[j]
            j -= 1
        w -= 1`,
  },
  {
    id: 'prob-sort-03',
    topicId: 'sorting',
    title: 'Merge Intervals',
    pattern: 'Sort by Start + Sweep',
    difficulty: 'Medium',
    platforms: [
      lc('merge-intervals', 56),
      gfg('overlapping-intervals--170633', 'GFG Overlapping Intervals'),
      ib('merge-overlapping-intervals', 'IB Merge Intervals'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Flipkart', 'Adobe'],
    statement:
      'Given an array of intervals [start, end], merge all overlapping intervals and return a sorted list of non-overlapping intervals covering the same ranges.',
    examples: [{ input: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]', output: '[[1, 6], [8, 10], [15, 18]]' }],
    constraints: ['1 <= intervals.length <= 10^4'],
    hints: [
      'Sort intervals by start time ascending.',
      'An interval overlaps the previous merged one iff cur[0] <= last[1].',
    ],
    approach:
      'Sort intervals by start coordinate, then extend the last merged end whenever the next interval begins on or before it.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[][] merge(int[][] intervals) {
  java.util.Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
  java.util.List<int[]> res = new java.util.ArrayList<>();
  for (int[] iv : intervals) {
    if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) {
      res.add(iv);
    } else {
      res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
    }
  }
  return res.toArray(new int[0][]);
}`,
    pythonCode: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    res: list[list[int]] = []
    for s, e in intervals:
        if not res or res[-1][1] < s:
            res.append([s, e])
        else:
            res[-1][1] = max(res[-1][1], e)
    return res`,
  },
  {
    id: 'prob-sort-04',
    topicId: 'sorting',
    title: 'Kth Largest Element in an Array (Quickselect)',
    pattern: 'Randomized Quickselect',
    difficulty: 'Medium',
    platforms: [
      lc('kth-largest-element-in-an-array', 215),
      gfg('kth-smallest-element5635', 'GFG Kth Element'),
      cf(1352, 'A'),
    ],
    companies: ['Meta', 'Amazon', 'Google', 'Flipkart', 'Infosys'],
    statement:
      'Find the kth largest element in an unsorted array without sorting the entire array if possible in expected linear time.',
    examples: [{ input: 'nums = [3, 2, 1, 5, 6, 4], k = 2', output: '5' }],
    constraints: ['1 <= k <= nums.length <= 10^5'],
    hints: [
      'The kth largest element sits at index n - k in sorted order.',
      'Use 3-way (Dutch National Flag) randomized partitioning to avoid quadratic blowup on duplicates.',
    ],
    approach:
      'Partition around a random pivot into <, ==, and > zones and recurse only into the zone containing target index n - k.',
    timeComplexity: 'O(n) expected',
    spaceComplexity: 'O(1)',
    javaCode: `public int findKthLargest(int[] nums, int k) {
  int target = nums.length - k, lo = 0, hi = nums.length - 1;
  java.util.Random rng = new java.util.Random();
  while (lo <= hi) {
    int pivot = nums[lo + rng.nextInt(hi - lo + 1)];
    int lt = lo, i = lo, gt = hi;
    while (i <= gt) {
      if (nums[i] < pivot) { int t = nums[lt]; nums[lt++] = nums[i]; nums[i++] = t; }
      else if (nums[i] > pivot) { int t = nums[i]; nums[i] = nums[gt]; nums[gt--] = t; }
      else i++;
    }
    if (target < lt) hi = lt - 1;
    else if (target > gt) lo = gt + 1;
    else return nums[target];
  }
  return -1;
}`,
    pythonCode: `import random

def find_kth_largest(nums: list[int], k: int) -> int:
    target = len(nums) - k
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        pivot = nums[random.randint(lo, hi)]
        lt, i, gt = lo, lo, hi
        while i <= gt:
            if nums[i] < pivot:
                nums[lt], nums[i] = nums[i], nums[lt]
                lt += 1; i += 1
            elif nums[i] > pivot:
                nums[i], nums[gt] = nums[gt], nums[i]
                gt -= 1
            else:
                i += 1
        if target < lt:
            hi = lt - 1
        elif target > gt:
            lo = gt + 1
        else:
            return nums[target]
    return -1`,
  },
  {
    id: 'prob-sort-05',
    topicId: 'sorting',
    title: 'Count Inversions in an Array',
    pattern: 'Merge Sort Counting',
    difficulty: 'Hard',
    platforms: [
      lc('global-and-local-inversions', 775),
      gfg('inversion-of-array-1587115620', 'GFG Count Inversions'),
      hr('ctci-merge-sort', 'HR Merge Sort Counting'),
      cc('INVCNT'),
    ],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe', 'Walmart'],
    statement:
      'Count pairs (i, j) such that i < j and nums[i] > nums[j].',
    examples: [{ input: 'nums = [2, 4, 1, 3, 5]', output: '3' }],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: [
      'During Merge Sort merge step, whenever right[j] < left[i], every remaining element left[i..mid] is also greater than right[j].',
      'That adds (mid - i + 1) inversions in O(1).',
    ],
    approach:
      'Augment Merge Sort to accumulate split inversions whenever an element from the right sorted half is chosen before remaining elements in the left half.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public long countInversions(int[] nums) {
  int[] tmp = new int[nums.length];
  return sortCount(nums, tmp, 0, nums.length - 1);
}
private long sortCount(int[] a, int[] tmp, int l, int r) {
  if (l >= r) return 0;
  int m = l + (r - l) / 2;
  long inv = sortCount(a, tmp, l, m) + sortCount(a, tmp, m + 1, r);
  int i = l, j = m + 1, k = l;
  while (i <= m && j <= r) {
    if (a[i] <= a[j]) tmp[k++] = a[i++];
    else { inv += (m - i + 1); tmp[k++] = a[j++]; }
  }
  while (i <= m) tmp[k++] = a[i++];
  while (j <= r) tmp[k++] = a[j++];
  System.arraycopy(tmp, l, a, l, r - l + 1);
  return inv;
}`,
    pythonCode: `def count_inversions(nums: list[int]) -> int:
    def ms(a: list[int]) -> tuple[list[int], int]:
        if len(a) <= 1:
            return a, 0
        mid = len(a) // 2
        L, c1 = ms(a[:mid])
        R, c2 = ms(a[mid:])
        inv, i, j, merged = c1 + c2, 0, 0, []
        while i < len(L) and j < len(R):
            if L[i] <= R[j]:
                merged.append(L[i]); i += 1
            else:
                inv += len(L) - i
                merged.append(R[j]); j += 1
        merged.extend(L[i:]); merged.extend(R[j:])
        return merged, inv
    return ms(nums)[1]`,
  },
  {
    id: 'prob-sort-06',
    topicId: 'sorting',
    title: 'Next Permutation',
    pattern: 'Lexicographical Pivot Swap',
    difficulty: 'Medium',
    platforms: [
      lc('next-permutation', 31),
      gfg('next-permutation5226', 'GFG Next Permutation'),
      ib('next-permutation', 'IB Next Permutation'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'TCS NQT', 'Infosys'],
    statement:
      'Rearrange nums in-place into the lexicographically next greater permutation of numbers (or lowest possible order if already descending).',
    examples: [{ input: 'nums = [1, 2, 3]', output: '[1, 3, 2]' }],
    constraints: ['1 <= nums.length <= 100'],
    hints: [
      'Scan from right to find first index i where nums[i] < nums[i + 1].',
      'Swap nums[i] with the rightmost element > nums[i], then reverse the suffix [i + 1..n - 1].',
    ],
    approach:
      'Find the longest non-increasing suffix, swap its preceding pivot with the smallest suffix item larger than it, and reverse the suffix.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public void nextPermutation(int[] nums) {
  int i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    int j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
  }
  for (int l = i + 1, r = nums.length - 1; l < r; l++, r--) {
    int t = nums[l]; nums[l] = nums[r]; nums[r] = t;
  }
}`,
    pythonCode: `def next_permutation(nums: list[int]) -> None:
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    l, r = i + 1, len(nums) - 1
    while l < r:
        nums[l], nums[r] = nums[r], nums[l]
        l += 1; r -= 1`,
  },
  {
    id: 'prob-sort-07',
    topicId: 'sorting',
    title: 'Largest Number from Array',
    pattern: 'Custom Comparator Sort',
    difficulty: 'Medium',
    platforms: [
      lc('largest-number', 179),
      gfg('largest-number-formed-from-an-array1117', 'GFG Largest Number'),
      ib('largest-number', 'IB Largest Number'),
    ],
    companies: ['Amazon', 'Goldman Sachs', 'Paytm / Walmart', 'Cognizant', 'Wipro'].slice(0, 4) as ('Amazon' | 'Goldman Sachs' | 'Cognizant' | 'Wipro')[],
    statement:
      'Given non-negative integers nums, arrange them such that they form the largest possible number string.',
    examples: [{ input: 'nums = [3, 30, 34, 5, 9]', output: '"9534330"' }],
    constraints: ['1 <= nums.length <= 100'],
    hints: [
      'Compare two string representations a and b by ordering a + b vs b + a.',
      'Handle leading zeros when all inputs are 0.',
    ],
    approach:
      'Convert integers to strings, sort using comparator (b + a).compareTo(a + b), then concatenate.',
    timeComplexity: 'O(n log n * k)',
    spaceComplexity: 'O(n * k)',
    javaCode: `public String largestNumber(int[] nums) {
  String[] arr = new String[nums.length];
  for (int i = 0; i < nums.length; i++) arr[i] = String.valueOf(nums[i]);
  java.util.Arrays.sort(arr, (a, b) -> (b + a).compareTo(a + b));
  if (arr[0].equals("0")) return "0";
  return String.join("", arr);
}`,
    pythonCode: `from functools import cmp_to_key

def largest_number(nums: list[int]) -> str:
    strs = [str(x) for x in nums]
    strs.sort(key=cmp_to_key(lambda a, b: -1 if a + b > b + a else (1 if a + b < b + a else 0)))
    return "0" if strs[0] == "0" else "".join(strs)`,
  },
  {
    id: 'prob-sort-08',
    topicId: 'sorting',
    title: 'Sort Linked List (O(n log n), O(1) Space)',
    pattern: 'Bottom-Up / Split Merge Sort',
    difficulty: 'Medium',
    platforms: [
      lc('sort-list', 148),
      gfg('sort-a-linked-list', 'GFG Sort Linked List'),
      ib('sort-list', 'IB Sort List'),
    ],
    companies: ['Microsoft', 'Amazon', 'Adobe', 'Accenture'],
    statement:
      'Sort a singly linked list head in ascending order in O(n log n) time.',
    examples: [{ input: 'head = [4, 2, 1, 3]', output: '[1, 2, 3, 4]' }],
    constraints: ['0 <= nodes <= 5 * 10^4'],
    hints: [
      'Use slow/fast pointers to split the list at the middle node and sever mid.next.',
      'Recursively sort halves and merge two sorted lists.',
    ],
    approach:
      'Split linked list via tortoise-and-hare pointers, recursively sort both halves, and merge sorted chains.',
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(log n)',
    javaCode: `public ListNode sortList(ListNode head) {
  if (head == null || head.next == null) return head;
  ListNode slow = head, fast = head.next;
  while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
  ListNode right = slow.next;
  slow.next = null;
  return merge(sortList(head), sortList(right));
}
private ListNode merge(ListNode a, ListNode b) {
  ListNode dummy = new ListNode(0), tail = dummy;
  while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = (a != null) ? a : b;
  return dummy.next;
}`,
    pythonCode: `def sort_list(head):
    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    right = slow.next
    slow.next = None
    l, r = sort_list(head), sort_list(right)
    dummy = tail = ListNode(0)
    while l and r:
        if l.val <= r.val:
            tail.next, l = l, l.next
        else:
            tail.next, r = r, r.next
        tail = tail.next
    tail.next = l or r
    return dummy.next`,
  },

  // =========================================================================
  // 11. TREES & BINARY SEARCH TREES (8 Problems)
  // =========================================================================
  {
    id: 'prob-tree-01',
    topicId: 'trees-bst',
    title: 'Binary Tree Level Order Traversal',
    pattern: 'BFS Tree Queue',
    difficulty: 'Medium',
    platforms: [
      lc('binary-tree-level-order-traversal', 102),
      gfg('level-order-traversal', 'GFG Level Order'),
      hr('tree-level-order-traversal', 'HR Level Order'),
      ib('level-order', 'IB Level Order'),
    ],
    companies: ['Amazon', 'Microsoft', 'Meta', 'TCS NQT', 'Infosys', 'Cognizant'],
    statement:
      'Given the root of a binary tree, return the level-by-level traversal of node values from left to right.',
    examples: [{ input: 'root = [3, 9, 20, null, null, 15, 7]', output: '[[3], [9, 20], [15, 7]]' }],
    constraints: ['0 <= nodes <= 2000'],
    hints: [
      'Snapshot queue.size() at the start of each level so all children pushed stay grouped in the next level.',
    ],
    approach:
      'Run Breadth-First Search with a FIFO queue, collecting queue.size() nodes per depth layer.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public java.util.List<java.util.List<Integer>> levelOrder(TreeNode root) {
  java.util.List<java.util.List<Integer>> res = new java.util.ArrayList<>();
  if (root == null) return res;
  java.util.Queue<TreeNode> q = new java.util.LinkedList<>();
  q.offer(root);
  while (!q.isEmpty()) {
    int sz = q.size();
    java.util.List<Integer> row = new java.util.ArrayList<>();
    for (int i = 0; i < sz; i++) {
      TreeNode cur = q.poll();
      row.add(cur.val);
      if (cur.left != null) q.offer(cur.left);
      if (cur.right != null) q.offer(cur.right);
    }
    res.add(row);
  }
  return res;
}`,
    pythonCode: `from collections import deque

def level_order(root) -> list[list[int]]:
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        row = []
        for _ in range(len(q)):
            cur = q.popleft()
            row.append(cur.val)
            if cur.left: q.append(cur.left)
            if cur.right: q.append(cur.right)
        res.append(row)
    return res`,
  },
  {
    id: 'prob-tree-02',
    topicId: 'trees-bst',
    title: 'Diameter of Binary Tree',
    pattern: 'Postorder Height Aggregation',
    difficulty: 'Easy',
    platforms: [
      lc('diameter-of-binary-tree', 543),
      gfg('diameter-of-binary-tree', 'GFG Tree Diameter'),
      cc('TREEDIA'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Accenture', 'Wipro'],
    statement:
      'Find the length (number of edges) of the longest path between any two nodes in a binary tree (path may or may not pass through root).',
    examples: [{ input: 'root = [1, 2, 3, 4, 5]', output: '3' }],
    constraints: ['1 <= nodes <= 10^4'],
    hints: [
      'At any node, the longest path passing through it has length leftHeight + rightHeight.',
      'Compute leftHeight and rightHeight in one DFS and track global maximum.',
    ],
    approach:
      'Bottom-up DFS returns subtree height while updating global diameter = max(diameter, leftH + rightH).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    javaCode: `private int best = 0;
public int diameterOfBinaryTree(TreeNode root) {
  best = 0;
  height(root);
  return best;
}
private int height(TreeNode node) {
  if (node == null) return 0;
  int lh = height(node.left), rh = height(node.right);
  best = Math.max(best, lh + rh);
  return 1 + Math.max(lh, rh);
}`,
    pythonCode: `def diameter_of_binary_tree(root) -> int:
    best = 0
    def dfs(node) -> int:
        nonlocal best
        if not node:
            return 0
        lh, rh = dfs(node.left), dfs(node.right)
        best = max(best, lh + rh)
        return 1 + max(lh, rh)
    dfs(root)
    return best`,
  },
  {
    id: 'prob-tree-03',
    topicId: 'trees-bst',
    title: 'Validate Binary Search Tree',
    pattern: 'Bounded Range DFS',
    difficulty: 'Medium',
    platforms: [
      lc('validate-binary-search-tree', 98),
      gfg('check-for-bst', 'GFG Check for BST'),
      hr('is-binary-search-tree', 'HR Is BST'),
      ib('valid-binary-search-tree', 'IB Valid BST'),
    ],
    companies: ['Amazon', 'Microsoft', 'Meta', 'Goldman Sachs', 'Infosys'],
    statement:
      'Determine if a binary tree is a valid BST where every node in the left subtree is strictly smaller and every node in the right subtree is strictly greater.',
    examples: [{ input: 'root = [5, 1, 4, null, null, 3, 6]', output: 'false' }],
    constraints: ['1 <= nodes <= 10^4', '-2^31 <= Node.val <= 2^31 - 1'],
    hints: [
      'Checking only immediate children fails for nodes deeper in a subtree.',
      'Pass (minAllowed, maxAllowed) bounds down recursion using 64-bit bounds.',
    ],
    approach:
      'Propagate exclusive interval (low, high) during DFS or verify strictly increasing inorder traversal.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    javaCode: `public boolean isValidBST(TreeNode root) {
  return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
private boolean valid(TreeNode node, long lo, long hi) {
  if (node == null) return true;
  if (node.val <= lo || node.val >= hi) return false;
  return valid(node.left, lo, node.val) && valid(node.right, node.val, hi);
}`,
    pythonCode: `def is_valid_bst(root) -> bool:
    def valid(node, lo: float, hi: float) -> bool:
        if not node:
            return True
        if not (lo < node.val < hi):
            return False
        return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)
    return valid(root, float('-inf'), float('inf'))`,
  },
  {
    id: 'prob-tree-04',
    topicId: 'trees-bst',
    title: 'Lowest Common Ancestor of a Binary Tree',
    pattern: 'Postorder Bubble-Up',
    difficulty: 'Medium',
    platforms: [
      lc('lowest-common-ancestor-of-a-binary-tree', 236),
      gfg('lowest-common-ancestor-in-a-binary-tree', 'GFG LCA'),
      ib('least-common-ancestor', 'IB LCA'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Flipkart', 'Adobe'],
    statement:
      'Given root and two distinct nodes p and q in a binary tree, find their lowest common ancestor (deepest node having both as descendants).',
    examples: [{ input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1', output: '3' }],
    constraints: ['2 <= nodes <= 10^5', 'All Node.val are unique'],
    hints: [
      'If root equals p or q, root itself may be the LCA — return root upward.',
      'If both left and right calls return non-null, current root is the split point (LCA).',
    ],
    approach:
      'Single postorder traversal returning matched descendant upward; when left and right both return non-null, the current node is the LCA.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    javaCode: `public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
  if (root == null || root == p || root == q) return root;
  TreeNode left = lowestCommonAncestor(root.left, p, q);
  TreeNode right = lowestCommonAncestor(root.right, p, q);
  if (left != null && right != null) return root;
  return left != null ? left : right;
}`,
    pythonCode: `def lowest_common_ancestor(root, p, q):
    if not root or root == p or root == q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left or right`,
  },
  {
    id: 'prob-tree-05',
    topicId: 'trees-bst',
    title: 'Kth Smallest Element in a BST',
    pattern: 'Early-Stop Inorder DFS',
    difficulty: 'Medium',
    platforms: [
      lc('kth-smallest-element-in-a-bst', 230),
      gfg('find-k-th-smallest-element-in-bst', 'GFG Kth Smallest BST'),
      ib('kth-smallest-element-in-tree', 'IB Kth Smallest'),
    ],
    companies: ['Amazon', 'Google', 'Uber' as never, 'Flipkart', 'Cognizant'].filter((x) => x !== ('Uber' as never)) as ('Amazon' | 'Google' | 'Flipkart' | 'Cognizant')[],
    statement:
      'Return the kth smallest 1-indexed value in a Binary Search Tree.',
    examples: [{ input: 'root = [5, 3, 6, 2, 4, null, null, 1], k = 3', output: '3' }],
    constraints: ['1 <= k <= n <= 10^4'],
    hints: [
      'Inorder traversal visits BST nodes in sorted ascending order.',
      'Use an explicit stack to halt immediately after popping the kth node.',
    ],
    approach:
      'Iterative inorder traversal stopping as soon as k pops are completed.',
    timeComplexity: 'O(h + k)',
    spaceComplexity: 'O(h)',
    javaCode: `public int kthSmallest(TreeNode root, int k) {
  java.util.Deque<TreeNode> st = new java.util.ArrayDeque<>();
  TreeNode cur = root;
  while (cur != null || !st.isEmpty()) {
    while (cur != null) { st.push(cur); cur = cur.left; }
    cur = st.pop();
    if (--k == 0) return cur.val;
    cur = cur.right;
  }
  return -1;
}`,
    pythonCode: `def kth_smallest(root, k: int) -> int:
    st, cur = [], root
    while cur or st:
        while cur:
            st.append(cur)
            cur = cur.left
        cur = st.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
    return -1`,
  },
  {
    id: 'prob-tree-06',
    topicId: 'trees-bst',
    title: 'Construct Binary Tree from Preorder & Inorder',
    pattern: 'Root Index Split + Hash Map',
    difficulty: 'Medium',
    platforms: [
      lc('construct-binary-tree-from-preorder-and-inorder-traversal', 105),
      gfg('construct-tree-1', 'GFG Construct Tree'),
      ib('construct-binary-tree-from-inorder-and-preorder', 'IB Build Tree'),
    ],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Walmart'],
    statement:
      'Reconstruct the unique binary tree given its distinct preorder and inorder traversal arrays.',
    examples: [{ input: 'preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7]', output: '[3, 9, 20, null, null, 15, 7]' }],
    constraints: ['1 <= preorder.length <= 3000'],
    hints: [
      'The next element in preorder is always the subtree root.',
      'Pre-index inorder values in a HashMap to split left and right subtrees in O(1).',
    ],
    approach:
      'Consume preorder sequentially as roots and partition the inorder span [inL..inR] using an O(1) index map.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `private int preIdx = 0;
public TreeNode buildTree(int[] preorder, int[] inorder) {
  java.util.Map<Integer, Integer> pos = new java.util.HashMap<>();
  for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
  return build(preorder, pos, 0, inorder.length - 1);
}
private TreeNode build(int[] pre, java.util.Map<Integer, Integer> pos, int l, int r) {
  if (l > r) return null;
  TreeNode root = new TreeNode(pre[preIdx++]);
  int mid = pos.get(root.val);
  root.left = build(pre, pos, l, mid - 1);
  root.right = build(pre, pos, mid + 1, r);
  return root;
}`,
    pythonCode: `def build_tree(preorder: list[int], inorder: list[int]):
    pos = {v: i for i, v in enumerate(inorder)}
    it = iter(preorder)
    def helper(l: int, r: int):
        if l > r:
            return None
        val = next(it)
        node = TreeNode(val)
        mid = pos[val]
        node.left = helper(l, mid - 1)
        node.right = helper(mid + 1, r)
        return node
    return helper(0, len(inorder) - 1)`,
  },
  {
    id: 'prob-tree-07',
    topicId: 'trees-bst',
    title: 'Binary Tree Right Side View',
    pattern: 'Rightmost Level / Preorder Depth',
    difficulty: 'Medium',
    platforms: [
      lc('binary-tree-right-side-view', 199),
      gfg('right-view-of-binary-tree', 'GFG Right View'),
      ib('right-view-of-binary-tree', 'IB Right View'),
    ],
    companies: ['Meta', 'Amazon', 'Flipkart', 'Accenture'],
    statement:
      'Return the list of node values visible when standing on the right side of a binary tree ordered top to bottom.',
    examples: [{ input: 'root = [1, 2, 3, null, 5, null, 4]', output: '[1, 3, 4]' }],
    constraints: ['0 <= nodes <= 100'],
    hints: [
      'Visit node -> right -> left in DFS; the first time depth == result.size(), that node is the rightmost at that depth.',
    ],
    approach:
      'Reverse-preorder DFS (root, right, left) appends node.val whenever depth == res.size().',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    javaCode: `public java.util.List<Integer> rightSideView(TreeNode root) {
  java.util.List<Integer> res = new java.util.ArrayList<>();
  dfs(root, 0, res);
  return res;
}
private void dfs(TreeNode node, int d, java.util.List<Integer> res) {
  if (node == null) return;
  if (d == res.size()) res.add(node.val);
  dfs(node.right, d + 1, res);
  dfs(node.left, d + 1, res);
}`,
    pythonCode: `def right_side_view(root) -> list[int]:
    res: list[int] = []
    def dfs(node, d: int) -> None:
        if not node:
            return
        if d == len(res):
            res.append(node.val)
        dfs(node.right, d + 1)
        dfs(node.left, d + 1)
    dfs(root, 0)
    return res`,
  },
  {
    id: 'prob-tree-08',
    topicId: 'trees-bst',
    title: 'Serialize and Deserialize Binary Tree',
    pattern: 'Preorder Null Sentinel Codec',
    difficulty: 'Hard',
    platforms: [
      lc('serialize-and-deserialize-binary-tree', 297),
      gfg('serialize-and-deserialize-a-binary-tree', 'GFG Serialize Tree'),
    ],
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Adobe'],
    statement:
      'Design an algorithm to encode a binary tree into a string and reconstruct the exact tree back from that string.',
    examples: [{ input: 'root = [1, 2, 3, null, null, 4, 5]', output: '"1,2,#,#,3,4,#,#,5,#,#"' }],
    constraints: ['0 <= nodes <= 10^4'],
    hints: [
      'Preorder output including explicit "#" markers for null children uniquely determines any binary tree without needing inorder.',
    ],
    approach:
      'Encode tree via preorder DFS writing "#" on nulls; decode by reading tokens sequentially with an index/iterator.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public String serialize(TreeNode root) {
  StringBuilder sb = new StringBuilder();
  ser(root, sb);
  return sb.toString();
}
private void ser(TreeNode n, StringBuilder sb) {
  if (n == null) { sb.append("#,"); return; }
  sb.append(n.val).append(',');
  ser(n.left, sb);
  ser(n.right, sb);
}
public TreeNode deserialize(String data) {
  java.util.Queue<String> q = new java.util.LinkedList<>(java.util.Arrays.asList(data.split(",")));
  return des(q);
}
private TreeNode des(java.util.Queue<String> q) {
  String tok = q.poll();
  if (tok == null || tok.equals("#")) return null;
  TreeNode n = new TreeNode(Integer.parseInt(tok));
  n.left = des(q);
  n.right = des(q);
  return n;
}`,
    pythonCode: `def serialize(root) -> str:
    out: list[str] = []
    def dfs(n):
        if not n:
            out.append('#')
            return
        out.append(str(n.val))
        dfs(n.left); dfs(n.right)
    dfs(root)
    return ','.join(out)

def deserialize(data: str):
    it = iter(data.split(','))
    def dfs():
        tok = next(it)
        if tok == '#':
            return None
        node = TreeNode(int(tok))
        node.left = dfs()
        node.right = dfs()
        return node
    return dfs()`,
  },

  // =========================================================================
  // 12. GRAPHS (8 Problems)
  // =========================================================================
  {
    id: 'prob-graph-01',
    topicId: 'graphs',
    title: 'Number of Islands',
    pattern: 'Grid Flood Fill DFS/BFS',
    difficulty: 'Medium',
    platforms: [
      lc('number-of-islands', 200),
      gfg('find-the-number-of-islands', 'GFG Number of Islands'),
      cc('ISLAND'),
      ib('black-shapes', 'IB Black Shapes'),
    ],
    companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Flipkart', 'Goldman Sachs'],
    statement:
      'Given an m x n binary grid of "1" (land) and "0" (water), count the number of connected islands (4-directional).',
    examples: [{ input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]', output: '2' }],
    constraints: ['1 <= m, n <= 300'],
    hints: [
      'Every unvisited "1" increments island count and triggers DFS/BFS to sink its entire connected component to "0".',
    ],
    approach:
      'Scan every cell; whenever land is encountered, increment counter and flood-fill its 4-neighbors.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
    javaCode: `public int numIslands(char[][] grid) {
  int count = 0;
  for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[0].length; c++) {
      if (grid[r][c] == '1') { count++; sink(grid, r, c); }
    }
  }
  return count;
}
private void sink(char[][] g, int r, int c) {
  if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
  g[r][c] = '0';
  sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}`,
    pythonCode: `def num_islands(grid: list[list[str]]) -> int:
    R, C = len(grid), len(grid[0])
    def dfs(r: int, c: int) -> None:
        if r < 0 or c < 0 or r >= R or c >= C or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)

    ans = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1':
                ans += 1
                dfs(r, c)
    return ans`,
  },
  {
    id: 'prob-graph-02',
    topicId: 'graphs',
    title: 'Clone Graph',
    pattern: 'Graph DFS + Node Hash Map',
    difficulty: 'Medium',
    platforms: [
      lc('clone-graph', 133),
      gfg('clone-graph', 'GFG Clone Graph'),
      ib('clone-graph', 'IB Clone Graph'),
    ],
    companies: ['Meta', 'Google', 'Amazon', 'Microsoft', 'Adobe'],
    statement:
      'Return a deep copy (clone) of a connected undirected graph where each node contains val and a list of neighbors.',
    examples: [{ input: 'adjList = [[2,4],[1,3],[2,4],[1,3]]', output: '[[2,4],[1,3],[2,4],[1,3]]' }],
    constraints: ['0 <= nodes <= 100'],
    hints: [
      'Store map[originalNode] = clonedNode BEFORE recursing into neighbors to break cycles.',
    ],
    approach:
      'DFS with an old-to-clone HashMap creates each copy once and wires cloned neighbors.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    javaCode: `public Node cloneGraph(Node node) {
  if (node == null) return null;
  return clone(node, new java.util.HashMap<>());
}
private Node clone(Node u, java.util.Map<Node, Node> map) {
  if (map.containsKey(u)) return map.get(u);
  Node copy = new Node(u.val);
  map.put(u, copy);
  for (Node v : u.neighbors) copy.neighbors.add(clone(v, map));
  return copy;
}`,
    pythonCode: `def clone_graph(node):
    if not node:
        return None
    clones = {}
    def dfs(u):
        if u in clones:
            return clones[u]
        copy = Node(u.val)
        clones[u] = copy
        for v in u.neighbors:
            copy.neighbors.append(dfs(v))
        return copy
    return dfs(node)`,
  },
  {
    id: 'prob-graph-03',
    topicId: 'graphs',
    title: 'Course Schedule II (Topological Order)',
    pattern: 'Kahn’s BFS Cycle + Order',
    difficulty: 'Medium',
    platforms: [
      lc('course-schedule-ii', 210),
      gfg('course-schedule', 'GFG Course Schedule'),
      cf(510, 'C'),
      ib('possibility-of-finishing-all-courses-given-prerequisites', 'IB Course Schedule'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Meta', 'Flipkart', 'Walmart'],
    statement:
      'Given numCourses and prerequisite pairs [course, prereq], return a valid ordering to finish all courses, or an empty array if a cycle exists.',
    examples: [{ input: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]', output: '[0, 1, 2, 3]' }],
    constraints: ['1 <= numCourses <= 2000'],
    hints: [
      'Compute indegree[v] for all nodes; push all nodes with indegree 0 into a queue.',
      'Pop each node, decrement neighbor indegrees, and push newly zero-indegree nodes. A cycle exists if processed != numCourses.',
    ],
    approach:
      'Kahn’s BFS topological sort constructs the prerequisite-free schedule and verifies DAG acyclicity.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    javaCode: `public int[] findOrder(int n, int[][] prereq) {
  java.util.List<java.util.List<Integer>> g = new java.util.ArrayList<>();
  int[] indeg = new int[n];
  for (int i = 0; i < n; i++) g.add(new java.util.ArrayList<>());
  for (int[] e : prereq) { g.get(e[1]).add(e[0]); indeg[e[0]]++; }
  java.util.Queue<Integer> q = new java.util.LinkedList<>();
  for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
  int[] order = new int[n];
  int idx = 0;
  while (!q.isEmpty()) {
    int u = q.poll();
    order[idx++] = u;
    for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
  }
  return idx == n ? order : new int[0];
}`,
    pythonCode: `from collections import deque

def find_order(n: int, prereq: list[list[int]]) -> list[int]:
    g = [[] for _ in range(n)]
    indeg = [0] * n
    for c, p in prereq:
        g[p].append(c)
        indeg[c] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in g[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else []`,
  },
  {
    id: 'prob-graph-04',
    topicId: 'graphs',
    title: 'Dijkstra’s Shortest Path / Network Delay Time',
    pattern: 'Min-Heap SSSP',
    difficulty: 'Medium',
    platforms: [
      lc('network-delay-time', 743),
      gfg('implementing-dijkstra-set-1-adjacency-matrix', 'GFG Dijkstra'),
      hr('dijkstrashortreach', 'HR Dijkstra Shortest Reach'),
      cf(20, 'C'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart', 'Goldman Sachs'],
    statement:
      'In a weighted directed graph with non-negative travel times, compute the minimum time for a signal sent from node k to reach every vertex (-1 if any vertex is unreachable).',
    examples: [{ input: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2', output: '2' }],
    constraints: ['1 <= k <= n <= 100', '0 <= weight <= 100'],
    hints: [
      'Use a min-heap keyed by cumulative distance (dist, node).',
      'Skip stale popped pairs where dist > bestDist[node].',
    ],
    approach:
      'Relax outgoing edges greedily using Dijkstra’s priority queue and return the maximum distance across all vertices.',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    javaCode: `public int networkDelayTime(int[][] times, int n, int k) {
  java.util.List<int[]>[] g = new java.util.ArrayList[n + 1];
  for (int i = 1; i <= n; i++) g[i] = new java.util.ArrayList<>();
  for (int[] t : times) g[t[0]].add(new int[]{t[1], t[2]});
  int[] dist = new int[n + 1];
  java.util.Arrays.fill(dist, Integer.MAX_VALUE);
  dist[k] = 0;
  java.util.PriorityQueue<int[]> pq = new java.util.PriorityQueue<>((a, b) -> a[0] - b[0]);
  pq.offer(new int[]{0, k});
  while (!pq.isEmpty()) {
    int[] cur = pq.poll();
    if (cur[0] > dist[cur[1]]) continue;
    for (int[] e : g[cur[1]]) {
      if (cur[0] + e[1] < dist[e[0]]) {
        dist[e[0]] = cur[0] + e[1];
        pq.offer(new int[]{dist[e[0]], e[0]});
      }
    }
  }
  int ans = 0;
  for (int i = 1; i <= n; i++) {
    if (dist[i] == Integer.MAX_VALUE) return -1;
    ans = Math.max(ans, dist[i]);
  }
  return ans;
}`,
    pythonCode: `import heapq

def network_delay_time(times: list[list[int]], n: int, k: int) -> int:
    g = [[] for _ in range(n + 1)]
    for u, v, w in times:
        g[u].append((v, w))
    dist = [float('inf')] * (n + 1)
    dist[k] = 0
    pq = [(0, k)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    mx = max(dist[1:])
    return -1 if mx == float('inf') else int(mx)`,
  },
  {
    id: 'prob-graph-05',
    topicId: 'graphs',
    title: 'Is Graph Bipartite?',
    pattern: '2-Coloring BFS/DFS',
    difficulty: 'Medium',
    platforms: [
      lc('is-graph-bipartite', 785),
      gfg('bipartite-graph', 'GFG Bipartite Graph'),
      cf(687, 'A'),
    ],
    companies: ['Meta', 'Google', 'Samsung / Amazon'.slice(10) as 'Amazon', 'Infosys'],
    statement:
      'Determine whether the vertices of an undirected graph can be partitioned into two independent sets such that every edge connects vertices from opposite sets.',
    examples: [{ input: 'graph = [[1,3],[0,2],[1,3],[0,2]]', output: 'true' }],
    constraints: ['1 <= n <= 100'],
    hints: [
      'A graph is bipartite iff it contains no odd-length cycle.',
      'Color every unvisited component starting with 0 and assign 1 - color[u] to neighbors; any conflict returns false.',
    ],
    approach:
      'Iterate over all components and attempt 2-coloring via BFS; detect any same-color adjacent edge.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    javaCode: `public boolean isBipartite(int[][] graph) {
  int n = graph.length;
  int[] color = new int[n];
  java.util.Arrays.fill(color, -1);
  for (int i = 0; i < n; i++) {
    if (color[i] != -1) continue;
    java.util.Queue<Integer> q = new java.util.LinkedList<>();
    q.offer(i); color[i] = 0;
    while (!q.isEmpty()) {
      int u = q.poll();
      for (int v : graph[u]) {
        if (color[v] == -1) { color[v] = 1 - color[u]; q.offer(v); }
        else if (color[v] == color[u]) return false;
      }
    }
  }
  return true;
}`,
    pythonCode: `from collections import deque

def is_bipartite(graph: list[list[int]]) -> bool:
    color = [-1] * len(graph)
    for i in range(len(graph)):
        if color[i] != -1:
            continue
        q = deque([i])
        color[i] = 0
        while q:
            u = q.popleft()
            for v in graph[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,
  },
  {
    id: 'prob-graph-06',
    topicId: 'graphs',
    title: 'Number of Provinces / Connected Components (Union-Find)',
    pattern: 'Disjoint Set Union (DSU)',
    difficulty: 'Medium',
    platforms: [
      lc('number-of-provinces', 547),
      gfg('number-of-provinces', 'GFG Number of Provinces'),
      cf(277, 'A'),
    ],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Cognizant', 'Accenture'],
    statement:
      'Given an n x n adjacency matrix isConnected, count the total number of connected provinces.',
    examples: [{ input: 'isConnected = [[1,1,0],[1,1,0],[0,0,1]]', output: '2' }],
    constraints: ['1 <= n <= 200'],
    hints: [
      'Initialize n separate components; each successful union of distinct roots decrements the component count by 1.',
    ],
    approach:
      'Disjoint Set Union with path compression and union-by-rank over upper triangular edges of isConnected.',
    timeComplexity: 'O(n^2 * alpha(n))',
    spaceComplexity: 'O(n)',
    javaCode: `public int findCircleNum(int[][] M) {
  int n = M.length, comps = n;
  int[] parent = new int[n];
  for (int i = 0; i < n; i++) parent[i] = i;
  for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
      if (M[i][j] == 1) {
        int ri = find(parent, i), rj = find(parent, j);
        if (ri != rj) { parent[ri] = rj; comps--; }
      }
    }
  }
  return comps;
}
private int find(int[] p, int x) {
  return p[x] == x ? x : (p[x] = find(p, p[x]));
}`,
    pythonCode: `def find_circle_num(M: list[list[int]]) -> int:
    n = len(M)
    p = list(range(n))
    def find(x: int) -> int:
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x
    comps = n
    for i in range(n):
        for j in range(i + 1, n):
            if M[i][j]:
                ri, rj = find(i), find(j)
                if ri != rj:
                    p[ri] = rj
                    comps -= 1
    return comps`,
  },
  {
    id: 'prob-graph-07',
    topicId: 'graphs',
    title: 'Word Ladder (Shortest Transformation)',
    pattern: 'Unweighted Graph BFS',
    difficulty: 'Hard',
    platforms: [
      lc('word-ladder', 127),
      gfg('word-ladder', 'GFG Word Ladder'),
      ib('word-ladder-i', 'IB Word Ladder'),
    ],
    companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Flipkart'],
    statement:
      'Transform beginWord into endWord changing one character at a time such that each intermediate word exists in wordList. Return shortest sequence length or 0.',
    examples: [{ input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: '5' }],
    constraints: ['1 <= beginWord.length <= 10', '1 <= wordList.length <= 5000'],
    hints: [
      'Each word can mutate any index i to 25 other letters; check membership in a HashSet in O(L) and erase visited words immediately.',
    ],
    approach:
      'BFS from beginWord generating 1-letter neighbors over a dictionary HashSet, pruning words upon first visit.',
    timeComplexity: 'O(N * L^2)',
    spaceComplexity: 'O(N * L)',
    javaCode: `public int ladderLength(String beginWord, String endWord, java.util.List<String> wordList) {
  java.util.Set<String> dict = new java.util.HashSet<>(wordList);
  if (!dict.contains(endWord)) return 0;
  java.util.Queue<String> q = new java.util.LinkedList<>();
  q.offer(beginWord);
  int steps = 1;
  while (!q.isEmpty()) {
    for (int sz = q.size(); sz > 0; sz--) {
      char[] arr = q.poll().toCharArray();
      for (int i = 0; i < arr.length; i++) {
        char old = arr[i];
        for (char ch = 'a'; ch <= 'z'; ch++) {
          arr[i] = ch;
          String nxt = new String(arr);
          if (nxt.equals(endWord)) return steps + 1;
          if (dict.remove(nxt)) q.offer(nxt);
        }
        arr[i] = old;
      }
    }
    steps++;
  }
  return 0;
}`,
    pythonCode: `from collections import deque

def ladder_length(begin_word: str, end_word: str, word_list: list[str]) -> int:
    dict_set = set(word_list)
    if end_word not in dict_set:
        return 0
    q = deque([(begin_word, 1)])
    while q:
        w, d = q.popleft()
        if w == end_word:
            return d
        for i in range(len(w)):
            for c in 'abcdefghijklmnopqrstuvwxyz':
                nxt = w[:i] + c + w[i + 1:]
                if nxt in dict_set:
                    dict_set.remove(nxt)
                    q.append((nxt, d + 1))
    return 0`,
  },
  {
    id: 'prob-graph-08',
    topicId: 'graphs',
    title: 'Minimum Spanning Tree (Kruskal / Prim)',
    pattern: 'Greedy Edge Sort + DSU',
    difficulty: 'Hard',
    platforms: [
      lc('min-cost-to-connect-all-points', 1584),
      gfg('minimum-spanning-tree', 'GFG MST'),
      hr('kruskalmstrsub', 'HR Kruskal MST'),
      cc('MST'),
    ],
    companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    statement:
      'Given n weighted points (or an edge-weighted undirected graph), connect all vertices with minimum total edge cost.',
    examples: [{ input: 'points = [[0,0],[2,2],[3,10],[5,2],[7,0]]', output: '20' }],
    constraints: ['1 <= n <= 1000'],
    hints: [
      'Prim’s algorithm without an explicit O(n^2) edge array solves dense complete graphs like Manhatten points in O(n^2) time and O(n) space.',
    ],
    approach:
      'Prim’s MST tracking minDist[] to the growing tree picks the nearest unvisited vertex at each step.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n)',
    javaCode: `public int minCostConnectPoints(int[][] pts) {
  int n = pts.length, total = 0;
  int[] minDist = new int[n];
  boolean[] vis = new boolean[n];
  java.util.Arrays.fill(minDist, Integer.MAX_VALUE);
  minDist[0] = 0;
  for (int iter = 0; iter < n; iter++) {
    int u = -1;
    for (int i = 0; i < n; i++) {
      if (!vis[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
    }
    vis[u] = true;
    total += minDist[u];
    for (int v = 0; v < n; v++) {
      if (!vis[v]) {
        int d = Math.abs(pts[u][0] - pts[v][0]) + Math.abs(pts[u][1] - pts[v][1]);
        if (d < minDist[v]) minDist[v] = d;
      }
    }
  }
  return total;
}`,
    pythonCode: `def min_cost_connect_points(pts: list[list[int]]) -> int:
    n = len(pts)
    min_d = [float('inf')] * n
    vis = [False] * n
    min_d[0] = 0
    total = 0
    for _ in range(n):
        u = min((d, i) for i, d in enumerate(min_d) if not vis[i])[1]
        vis[u] = True
        total += int(min_d[u])
        ux, uy = pts[u]
        for v in range(n):
            if not vis[v]:
                d = abs(ux - pts[v][0]) + abs(uy - pts[v][1])
                if d < min_d[v]:
                    min_d[v] = d
    return total`,
  },
];

export const GROUP_3_PROBLEMS: CodingProblem[] = buildProblems(GROUP_3_SPECS);
