import { buildProblems, cc, cf, gfg, hr, ib, lc } from './helpers';

export const GROUP_1_PROBLEMS = buildProblems([
  // ==================== 1. DSA FUNDAMENTALS ====================
  {
    id: 'prob-fund-01',
    topicId: 'dsa-fundamentals',
    title: 'Count Primes (Sieve of Eratosthenes)',
    pattern: 'Number Theory & Sieve',
    difficulty: 'Medium',
    platforms: [lc('count-primes', 204), gfg('sieve-of-eratosthenes5242', 'GFG Sieve'), cc('PRIME1')],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Infosys'],
    statement: 'Given an integer n, return the number of prime numbers strictly less than n.',
    examples: [
      { input: 'n = 10', output: '4', explanation: 'Primes < 10 are 2, 3, 5, 7.' },
      { input: 'n = 0', output: '0' },
    ],
    constraints: ['0 <= n <= 5 * 10^6'],
    hints: [
      'Avoid testing divisibility individually for every number up to n.',
      'Mark multiples of each prime p starting from p * p up to n - 1.',
    ],
    approach: 'Use a boolean sieve array of size n and mark composite multiples of primes p <= sqrt(n) starting from p * p.',
    timeComplexity: 'O(n log log n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int countPrimes(int n) {
  if (n <= 2) return 0;
  boolean[] isPrime = new boolean[n];
  Arrays.fill(isPrime, true);
  isPrime[0] = isPrime[1] = false;
  for (int p = 2; p * p < n; p++) {
    if (isPrime[p]) {
      for (int m = p * p; m < n; m += p) isPrime[m] = false;
    }
  }
  int count = 0;
  for (boolean b : isPrime) if (b) count++;
  return count;
}`,
    pythonCode: `def count_primes(n: int) -> int:
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p < n:
        if is_prime[p]:
            for m in range(p * p, n, p):
                is_prime[m] = False
        p += 1
    return sum(is_prime)`,
  },
  {
    id: 'prob-fund-02',
    topicId: 'dsa-fundamentals',
    title: 'Euclidean GCD & LCM',
    pattern: 'Modular Math',
    difficulty: 'Easy',
    platforms: [gfg('lcm-and-gcd4516', 'GFG LCM & GCD'), cc('FLOW016'), hr('gcd')],
    companies: ['TCS NQT', 'Wipro', 'Cognizant', 'Accenture'],
    statement: 'Given two positive integers a and b, compute their Greatest Common Divisor (GCD) and Least Common Multiple (LCM).',
    examples: [{ input: 'a = 12, b = 18', output: 'GCD = 6, LCM = 36' }],
    constraints: ['1 <= a, b <= 10^9'],
    hints: [
      'gcd(a, b) equals gcd(b, a % b) with base case gcd(a, 0) = a.',
      'Compute LCM as (a / gcd) * b to prevent 64-bit integer overflow.',
    ],
    approach: 'Run iterative Euclidean algorithm for GCD, then derive LCM using product divided by GCD.',
    timeComplexity: 'O(log(min(a, b)))',
    spaceComplexity: 'O(1)',
    javaCode: `public long[] lcmAndGcd(long a, long b) {
  long x = a, y = b;
  while (y != 0) {
    long t = x % y;
    x = y;
    y = t;
  }
  long lcm = (a / x) * b;
  return new long[]{lcm, x};
}`,
    pythonCode: `def lcm_and_gcd(a: int, b: int) -> tuple[int, int]:
    x, y = a, b
    while y:
        x, y = y, x % y
    return (a // x) * b, x`,
  },
  {
    id: 'prob-fund-03',
    topicId: 'dsa-fundamentals',
    title: 'Single Number (XOR Bitwise Invariant)',
    pattern: 'Bit Manipulation',
    difficulty: 'Easy',
    platforms: [lc('single-number', 136), gfg('single-number1014', 'GFG Single Number'), cc('XORSN')],
    companies: ['Amazon', 'Google', 'TCS NQT', 'Capgemini'],
    statement: 'Given a non-empty array of integers where every element appears twice except for one, find that single element in linear time and O(1) space.',
    examples: [{ input: 'nums = [4, 1, 2, 1, 2]', output: '4' }],
    constraints: ['1 <= nums.length <= 3 * 10^4'],
    hints: ['a ^ a = 0 and a ^ 0 = a.', 'XOR is commutative and associative.'],
    approach: 'XOR all elements together; identical pairs cancel out leaving only the unique number.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int singleNumber(int[] nums) {
  int ans = 0;
  for (int x : nums) ans ^= x;
  return ans;
}`,
    pythonCode: `def single_number(nums: list[int]) -> int:
    ans = 0
    for x in nums:
        ans ^= x
    return ans`,
  },
  {
    id: 'prob-fund-04',
    topicId: 'dsa-fundamentals',
    title: 'Power of Two & Bit Count',
    pattern: 'Bit Manipulation',
    difficulty: 'Easy',
    platforms: [lc('power-of-two', 231), gfg('power-of-2-1587115620', 'GFG Power of 2'), cf(1562, 'A')],
    companies: ['Adobe', 'TCS NQT', 'Infosys', 'Wipro'],
    statement: 'Given an integer n, return true if it is an exact power of two; otherwise return false.',
    examples: [{ input: 'n = 16', output: 'true', explanation: '2^4 = 16 has exactly one set bit.' }],
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    hints: ['How does n & (n - 1) affect the lowest set bit?', 'Guard against n <= 0.'],
    approach: 'A positive integer is a power of two iff n > 0 and n & (n - 1) == 0.',
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
    javaCode: `public boolean isPowerOfTwo(int n) {
  return n > 0 && (n & (n - 1)) == 0;
}`,
    pythonCode: `def is_power_of_two(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0`,
  },
  {
    id: 'prob-fund-05',
    topicId: 'dsa-fundamentals',
    title: 'Reverse Integer with Overflow Guard',
    pattern: 'Digit Extraction',
    difficulty: 'Medium',
    platforms: [lc('reverse-integer', 7), ib('reverse-integer', 'IB Reverse Int'), gfg('reverse-digit0316', 'GFG Reverse Digit')],
    companies: ['Adobe', 'Google', 'TCS NQT', 'Infosys'],
    statement: 'Reverse the digits of a signed 32-bit integer. If the reversed value overflows 32-bit signed bounds [-2^31, 2^31 - 1], return 0.',
    examples: [{ input: 'x = -123', output: '-321' }],
    constraints: ['-2^31 <= x <= 2^31 - 1'],
    hints: ['Check rev against Integer.MAX_VALUE / 10 before multiplying by 10.'],
    approach: 'Pop digits using % 10 and validate 32-bit bounds before each accumulation step.',
    timeComplexity: 'O(log10(|x|))',
    spaceComplexity: 'O(1)',
    javaCode: `public int reverse(int x) {
  int rev = 0;
  while (x != 0) {
    int pop = x % 10;
    x /= 10;
    if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && pop > 7)) return 0;
    if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && pop < -8)) return 0;
    rev = rev * 10 + pop;
  }
  return rev;
}`,
    pythonCode: `def reverse_int(x: int) -> int:
    sign = -1 if x < 0 else 1
    rev = int(str(abs(x))[::-1]) * sign
    return rev if -2**31 <= rev <= 2**31 - 1 else 0`,
  },
  {
    id: 'prob-fund-06',
    topicId: 'dsa-fundamentals',
    title: 'Set Matrix Zeroes (In-Place Markers)',
    pattern: 'Matrix Flagging',
    difficulty: 'Medium',
    platforms: [lc('set-matrix-zeroes', 73), gfg('make-zeroes4042', 'GFG Set Matrix Zeroes'), ib('set-matrix-zeros', 'IB Set Zeroes')],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Accenture'],
    statement: 'Given an m x n integer matrix, if an element is 0, set its entire row and column to 0 in place.',
    examples: [{ input: '[[1,1,1],[1,0,1],[1,1,1]]', output: '[[1,0,1],[0,0,0],[1,0,1]]' }],
    constraints: ['1 <= m, n <= 200'],
    hints: ['Use the first row and first column as marker arrays.', 'Track column 0 separately with one boolean flag.'],
    approach: 'Mark zeroed rows/cols in row 0 and col 0, then iterate backwards to zero cells without corrupting markers.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(1)',
    javaCode: `public void setZeroes(int[][] m) {
  int r = m.length, c = m[0].length;
  boolean col0 = false;
  for (int i = 0; i < r; i++) {
    if (m[i][0] == 0) col0 = true;
    for (int j = 1; j < c; j++) {
      if (m[i][j] == 0) { m[i][0] = 0; m[0][j] = 0; }
    }
  }
  for (int i = r - 1; i >= 0; i--) {
    for (int j = c - 1; j >= 1; j--) {
      if (m[i][0] == 0 || m[0][j] == 0) m[i][j] = 0;
    }
    if (col0) m[i][0] = 0;
  }
}`,
    pythonCode: `def set_zeroes(m: list[list[int]]) -> None:
    r, c = len(m), len(m[0])
    col0 = False
    for i in range(r):
        if m[i][0] == 0:
            col0 = True
        for j in range(1, c):
            if m[i][j] == 0:
                m[i][0] = m[0][j] = 0
    for i in range(r - 1, -1, -1):
        for j in range(c - 1, 0, -1):
            if m[i][0] == 0 or m[0][j] == 0:
                m[i][j] = 0
        if col0:
            m[i][0] = 0`,
  },
  {
    id: 'prob-fund-07',
    topicId: 'dsa-fundamentals',
    title: 'Missing Number in 0..n',
    pattern: 'Gauss Sum / XOR',
    difficulty: 'Easy',
    platforms: [lc('missing-number', 268), gfg('missing-number-in-array1416', 'GFG Missing Number'), cc('MISSNUM')],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Wipro'],
    statement: 'Given an array nums containing n distinct numbers in the range [0, n], return the only number missing from the array.',
    examples: [{ input: 'nums = [3, 0, 1]', output: '2' }],
    constraints: ['n == nums.length <= 10^4'],
    hints: ['Expected sum is n * (n + 1) / 2, or XOR all indices 0..n with all values.'],
    approach: 'Compute XOR across 0..n and every element in nums; paired values cancel cleanly without overflow.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int missingNumber(int[] nums) {
  int xor = nums.length;
  for (int i = 0; i < nums.length; i++) xor ^= i ^ nums[i];
  return xor;
}`,
    pythonCode: `def missing_number(nums: list[int]) -> int:
    xor = len(nums)
    for i, v in enumerate(nums):
        xor ^= i ^ v
    return xor`,
  },
  {
    id: 'prob-fund-08',
    topicId: 'dsa-fundamentals',
    title: 'Design HashMap Without Built-in Hash Table',
    pattern: 'ADT Implementation',
    difficulty: 'Easy',
    platforms: [lc('design-hashmap', 706), gfg('implement-hashing', 'GFG Design HashMap')],
    companies: ['Google', 'Goldman Sachs', 'Microsoft', 'Capgemini'],
    statement: 'Design a HashMap ADT supporting put(key, value), get(key), and remove(key) using an array of linked buckets.',
    examples: [{ input: 'put(1,1); put(2,2); get(1); remove(2); get(2)', output: '1, -1' }],
    constraints: ['0 <= key, value <= 10^6', 'At most 10^4 calls'],
    hints: ['Use key % BUCKET_COUNT with separate chaining.', 'Keep bucket size prime such as 1009.'],
    approach: 'Create a fixed array of linked nodes hashed via key % 1009 and handle collisions by bucket traversal.',
    timeComplexity: 'O(1) avg / O(n) worst',
    spaceComplexity: 'O(B + n)',
    javaCode: `class MyHashMap {
  static class Node { int k, v; Node next; Node(int k, int v, Node n) { this.k = k; this.v = v; next = n; } }
  private final Node[] buckets = new Node[1009];
  public void put(int key, int val) {
    int idx = key % buckets.length;
    for (Node cur = buckets[idx]; cur != null; cur = cur.next) {
      if (cur.k == key) { cur.v = val; return; }
    }
    buckets[idx] = new Node(key, val, buckets[idx]);
  }
  public int get(int key) {
    for (Node cur = buckets[key % buckets.length]; cur != null; cur = cur.next) {
      if (cur.k == key) return cur.v;
    }
    return -1;
  }
  public void remove(int key) {
    int idx = key % buckets.length;
    Node dummy = new Node(-1, -1, buckets[idx]), prev = dummy;
    while (prev.next != null) {
      if (prev.next.k == key) { prev.next = prev.next.next; break; }
      prev = prev.next;
    }
    buckets[idx] = dummy.next;
  }
}`,
    pythonCode: `class MyHashMap:
    def __init__(self):
        self.size = 1009
        self.buckets = [[] for _ in range(self.size)]

    def put(self, key: int, value: int) -> None:
        b = self.buckets[key % self.size]
        for i, (k, _) in enumerate(b):
            if k == key:
                b[i] = (key, value)
                return
        b.append((key, value))

    def get(self, key: int) -> int:
        for k, v in self.buckets[key % self.size]:
            if k == key:
                return v
        return -1

    def remove(self, key: int) -> None:
        b = self.buckets[key % self.size]
        self.buckets[key % self.size] = [(k, v) for k, v in b if k != key]`,
  },

  // ==================== 2. TIME & SPACE COMPLEXITY ====================
  {
    id: 'prob-comp-01',
    topicId: 'complexity-analysis',
    title: 'Pow(x, n) — Binary Exponentiation',
    pattern: 'Logarithmic Divide & Conquer',
    difficulty: 'Medium',
    platforms: [lc('powx-n', 50), gfg('power-of-numbers-1587115620', 'GFG Power of Numbers'), cc('MODEXP')],
    companies: ['Google', 'Meta', 'Goldman Sachs', 'TCS NQT'],
    statement: 'Implement pow(x, n), which calculates x raised to the power n in O(log |n|) time including negative exponents.',
    examples: [{ input: 'x = 2.0, n = -2', output: '0.25' }],
    constraints: ['-100.0 < x < 100.0', '-2^31 <= n <= 2^31 - 1'],
    hints: ['Cast n to long before negating Integer.MIN_VALUE.', 'Square base x every step while halving exponent e.'],
    approach: 'Iterative binary exponentiation multiplies result by x whenever the current exponent bit is odd.',
    timeComplexity: 'O(log |n|)',
    spaceComplexity: 'O(1)',
    javaCode: `public double myPow(double x, int n) {
  long exp = n;
  if (exp < 0) { x = 1.0 / x; exp = -exp; }
  double res = 1.0;
  while (exp > 0) {
    if ((exp & 1L) == 1L) res *= x;
    x *= x;
    exp >>= 1;
  }
  return res;
}`,
    pythonCode: `def my_pow(x: float, n: int) -> float:
    if n < 0:
        x, n = 1 / x, -n
    res = 1.0
    while n:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res`,
  },
  {
    id: 'prob-comp-02',
    topicId: 'complexity-analysis',
    title: 'Majority Element (Boyer-Moore O(1) Space)',
    pattern: 'Amortized Voting Invariant',
    difficulty: 'Easy',
    platforms: [lc('majority-element', 169), gfg('majority-element-1587115620', 'GFG Majority Element'), cc('MAJ')],
    companies: ['Amazon', 'Microsoft', 'Infosys', 'TCS NQT'],
    statement: 'Find the element that appears strictly more than floor(n / 2) times in an array using O(n) time and O(1) auxiliary space.',
    examples: [{ input: 'nums = [2,2,1,1,1,2,2]', output: '2' }],
    constraints: ['1 <= nums.length <= 5 * 10^4'],
    hints: ['Cancel pairs of distinct elements in one linear pass.'],
    approach: 'Maintain a candidate and net vote balance; decrement on mismatch and reset candidate when count hits 0.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int majorityElement(int[] nums) {
  int cand = 0, count = 0;
  for (int x : nums) {
    if (count == 0) cand = x;
    count += (x == cand) ? 1 : -1;
  }
  return cand;
}`,
    pythonCode: `def majority_element(nums: list[int]) -> int:
    cand = count = 0
    for x in nums:
        if count == 0:
            cand = x
        count += 1 if x == cand else -1
    return cand`,
  },
  {
    id: 'prob-comp-03',
    topicId: 'complexity-analysis',
    title: 'Product of Array Except Self (No Division)',
    pattern: 'Prefix & Suffix Running Product',
    difficulty: 'Medium',
    platforms: [lc('product-of-array-except-self', 238), gfg('product-array-puzzle4525', 'GFG Product Puzzle'), ib('product-of-array', 'IB Product Array')],
    companies: ['Amazon', 'Meta', 'Goldman Sachs', 'Flipkart'],
    statement: 'Return an array answer such that answer[i] equals the product of all elements of nums except nums[i] in O(n) time without division.',
    examples: [{ input: 'nums = [1, 2, 3, 4]', output: '[24, 12, 8, 6]' }],
    constraints: ['2 <= nums.length <= 10^5'],
    hints: ['Write left-prefix products directly into output array, then multiply right-suffix running product backwards.'],
    approach: 'Two linear passes accumulate prefix and suffix products directly in the output buffer for O(1) extra space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) extra',
    javaCode: `public int[] productExceptSelf(int[] nums) {
  int n = nums.length;
  int[] res = new int[n];
  res[0] = 1;
  for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];
  int right = 1;
  for (int i = n - 1; i >= 0; i--) {
    res[i] *= right;
    right *= nums[i];
  }
  return res;
}`,
    pythonCode: `def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    res = [1] * n
    for i in range(1, n):
        res[i] = res[i - 1] * nums[i - 1]
    right = 1
    for i in range(n - 1, -1, -1):
        res[i] *= right
        right *= nums[i]
    return res`,
  },
  {
    id: 'prob-comp-04',
    topicId: 'complexity-analysis',
    title: 'Find the Duplicate Number (Floyd Cycle O(1) Space)',
    pattern: 'Linked Cycle in Value Graph',
    difficulty: 'Medium',
    platforms: [lc('find-the-duplicate-number', 287), gfg('find-duplicates-in-an-array', 'GFG Find Duplicate'), ib('find-duplicate-in-array', 'IB Duplicate')],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Walmart'],
    statement: 'Given an array of n + 1 integers where each integer is in [1, n], prove and return the duplicate integer without modifying the array and using O(1) space.',
    examples: [{ input: 'nums = [1, 3, 4, 2, 2]', output: '2' }],
    constraints: ['1 <= n <= 10^5'],
    hints: ['Treat index -> nums[index] as a functional graph.', 'The duplicate value is the cycle entry point.'],
    approach: 'Run Floyd slow/fast pointer cycle detection until intersection, then reset slow to 0 and advance both by 1.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int findDuplicate(int[] nums) {
  int slow = nums[0], fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow != fast);
  slow = nums[0];
  while (slow != fast) {
    slow = nums[slow];
    fast = nums[fast];
  }
  return slow;
}`,
    pythonCode: `def find_duplicate(nums: list[int]) -> int:
    slow = fast = nums[0]
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow`,
  },
  {
    id: 'prob-comp-05',
    topicId: 'complexity-analysis',
    title: 'Rotate Array by k Steps (In-Place Reversal)',
    pattern: 'Triple Reversal O(1) Space',
    difficulty: 'Medium',
    platforms: [lc('rotate-array', 189), gfg('rotate-array-by-n-elements-1587115621', 'GFG Rotate Array'), cc('ROTATE')],
    companies: ['Amazon', 'TCS NQT', 'Wipro', 'Infosys'],
    statement: 'Rotate an integer array to the right by k steps in O(n) time and O(1) auxiliary space.',
    examples: [{ input: 'nums = [1,2,3,4,5,6,7], k = 3', output: '[5,6,7,1,2,3,4]' }],
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= 10^5'],
    hints: ['Reduce k %= n.', 'Reverse whole array, then reverse [0..k-1] and [k..n-1].'],
    approach: 'Three in-place reversals move the suffix k elements to the front without extra buffer.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public void rotate(int[] nums, int k) {
  int n = nums.length;
  k %= n;
  reverse(nums, 0, n - 1);
  reverse(nums, 0, k - 1);
  reverse(nums, k, n - 1);
}
private void reverse(int[] a, int l, int r) {
  while (l < r) { int t = a[l]; a[l++] = a[r]; a[r--] = t; }
}`,
    pythonCode: `def rotate(nums: list[int], k: int) -> None:
    n = len(nums)
    k %= n
    def rev(l: int, r: int) -> None:
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1
    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)`,
  },
  {
    id: 'prob-comp-06',
    topicId: 'complexity-analysis',
    title: 'Equilibrium / Pivot Index (Prefix Sum)',
    pattern: 'Linear Prefix Trade-off',
    difficulty: 'Easy',
    platforms: [lc('find-pivot-index', 724), gfg('equilibrium-point-1587115620', 'GFG Equilibrium Point'), cc('EQPOINT')],
    companies: ['TCS NQT', 'Accenture', 'Cognizant', 'Amazon'],
    statement: 'Find the leftmost index where the sum of elements strictly to its left equals the sum strictly to its right.',
    examples: [{ input: 'nums = [1, 7, 3, 6, 5, 6]', output: '3' }],
    constraints: ['1 <= nums.length <= 10^4'],
    hints: ['rightSum = totalSum - leftSum - nums[i].'],
    approach: 'Compute total sum first, then scan left-to-right checking if leftSum == totalSum - leftSum - nums[i].',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int pivotIndex(int[] nums) {
  int total = 0, left = 0;
  for (int x : nums) total += x;
  for (int i = 0; i < nums.length; i++) {
    if (left == total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`,
    pythonCode: `def pivot_index(nums: list[int]) -> int:
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1`,
  },
  {
    id: 'prob-comp-07',
    topicId: 'complexity-analysis',
    title: 'Container With Most Water',
    pattern: 'Two-Pointer Greedy Contraction',
    difficulty: 'Medium',
    platforms: [lc('container-with-most-water', 11), gfg('container-with-most-water0535', 'GFG Most Water'), ib('container-with-most-water', 'IB Water')],
    companies: ['Google', 'Amazon', 'Meta', 'Flipkart'],
    statement: 'Given vertical line heights, pick two lines that form a container holding maximum water without slanting.',
    examples: [{ input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49' }],
    constraints: ['2 <= height.length <= 10^5'],
    hints: ['Moving the taller pointer inward can only reduce or keep area bounded by the shorter wall.'],
    approach: 'Initialize left=0, right=n-1 and always advance the pointer at the smaller height.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int maxArea(int[] h) {
  int l = 0, r = h.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
    if (h[l] < h[r]) l++; else r--;
  }
  return best;
}`,
    pythonCode: `def max_area(h: list[int]) -> int:
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, min(h[l], h[r]) * (r - l))
        if h[l] < h[r]:
            l += 1
        else:
            r -= 1
    return best`,
  },
  {
    id: 'prob-comp-08',
    topicId: 'complexity-analysis',
    title: 'Modular Matrix Exponentiation (Nth Fibonacci)',
    pattern: 'O(log n) Linear Recurrence',
    difficulty: 'Hard',
    platforms: [gfg('nth-fibonacci-number1335', 'GFG Matrix Fib'), cc('FIBQ'), cf(450, 'B')],
    companies: ['Google', 'Goldman Sachs', 'Infosys'],
    statement: 'Compute the Nth Fibonacci number modulo 10^9 + 7 for N up to 10^18.',
    examples: [{ input: 'N = 10', output: '55' }],
    constraints: ['1 <= N <= 10^18'],
    hints: ['Express [F(n+1), F(n)] as [[1,1],[1,0]]^n * [1,0].'],
    approach: 'Raise the 2x2 transition matrix to power N - 1 via binary exponentiation modulo 10^9 + 7.',
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    javaCode: `static final long MOD = 1_000_000_007L;
public long fib(long n) {
  if (n <= 1) return n;
  long[][] base = {{1, 1}, {1, 0}}, res = {{1, 0}, {0, 1}};
  long exp = n - 1;
  while (exp > 0) {
    if ((exp & 1L) == 1L) res = mul(res, base);
    base = mul(base, base);
    exp >>= 1;
  }
  return res[0][0];
}
private long[][] mul(long[][] a, long[][] b) {
  long[][] c = new long[2][2];
  for (int i = 0; i < 2; i++)
    for (int j = 0; j < 2; j++)
      c[i][j] = (a[i][0] * b[0][j] + a[i][1] * b[1][j]) % MOD;
  return c;
}`,
    pythonCode: `MOD = 10**9 + 7
def fib(n: int) -> int:
    if n <= 1:
        return n
    def mul(a, b):
        return [
            [(a[0][0]*b[0][0] + a[0][1]*b[1][0]) % MOD, (a[0][0]*b[0][1] + a[0][1]*b[1][1]) % MOD],
            [(a[1][0]*b[0][0] + a[1][1]*b[1][0]) % MOD, (a[1][0]*b[0][1] + a[1][1]*b[1][1]) % MOD],
        ]
    base, res, exp = [[1, 1], [1, 0]], [[1, 0], [0, 1]], n - 1
    while exp:
        if exp & 1:
            res = mul(res, base)
        base = mul(base, base)
        exp >>= 1
    return res[0][0]`,
  },

  // ==================== 3. ARRAYS (1D & 2D) ====================
  {
    id: 'prob-arr-01',
    topicId: 'arrays',
    title: 'Two Sum',
    pattern: 'Hash Map Complement',
    difficulty: 'Easy',
    platforms: [lc('two-sum', 1), gfg('key-pair5616', 'GFG Two Sum'), cc('TWOSUM')],
    companies: ['Google', 'Amazon', 'Microsoft', 'TCS NQT'],
    statement: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
    examples: [{ input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' }],
    constraints: ['2 <= nums.length <= 10^4'],
    hints: ['Store previously seen value -> index in a hash map.'],
    approach: 'Check whether target - nums[i] already exists in the hash map before inserting nums[i].',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] twoSum(int[] nums, int target) {
  Map<Integer, Integer> map = new HashMap<>();
  for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (map.containsKey(need)) return new int[]{map.get(need), i};
    map.put(nums[i], i);
  }
  return new int[0];
}`,
    pythonCode: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
  },
  {
    id: 'prob-arr-02',
    topicId: 'arrays',
    title: 'Best Time to Buy and Sell Stock',
    pattern: 'Running Minimum',
    difficulty: 'Easy',
    platforms: [lc('best-time-to-buy-and-sell-stock', 121), gfg('stock-buy-and-sell-1587115621', 'GFG Buy/Sell Stock'), ib('best-time-to-buy-and-sell-stocks-i', 'IB Stock')],
    companies: ['Amazon', 'Goldman Sachs', 'Microsoft', 'Infosys'],
    statement: 'Choose a single day to buy one stock and a future day to sell it to maximize profit. Return 0 if no profit is possible.',
    examples: [{ input: 'prices = [7,1,5,3,6,4]', output: '5' }],
    constraints: ['1 <= prices.length <= 10^5'],
    hints: ['Track the minimum price seen so far while scanning left to right.'],
    approach: 'Update minPrice and maxProfit = max(maxProfit, price - minPrice) in one pass.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int maxProfit(int[] prices) {
  int minPrice = Integer.MAX_VALUE, best = 0;
  for (int p : prices) {
    minPrice = Math.min(minPrice, p);
    best = Math.max(best, p - minPrice);
  }
  return best;
}`,
    pythonCode: `def max_profit(prices: list[int]) -> int:
    min_p, best = float('inf'), 0
    for p in prices:
        min_p = min(min_p, p)
        best = max(best, p - min_p)
    return int(best)`,
  },
  {
    id: 'prob-arr-03',
    topicId: 'arrays',
    title: "Maximum Subarray (Kadane's Algorithm)",
    pattern: 'Kadane Running Sum',
    difficulty: 'Medium',
    platforms: [lc('maximum-subarray', 53), gfg('kadanes-algorithm-1587115620', 'GFG Kadane'), cc('KADANE')],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'TCS NQT'],
    statement: 'Given an integer array nums, find the contiguous non-empty subarray with the largest sum and return its sum.',
    examples: [{ input: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'Subarray [4,-1,2,1] sums to 6.' }],
    constraints: ['1 <= nums.length <= 10^5'],
    hints: ['Either extend the previous subarray (cur + x) or start fresh at x.'],
    approach: 'Maintain cur = max(x, cur + x) and best = max(best, cur) in one linear pass.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int maxSubArray(int[] nums) {
  int cur = nums[0], best = nums[0];
  for (int i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    pythonCode: `def max_sub_array(nums: list[int]) -> int:
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
  },
  {
    id: 'prob-arr-04',
    topicId: 'arrays',
    title: 'Sort Colors (Dutch National Flag)',
    pattern: 'Three-Way Partition',
    difficulty: 'Medium',
    platforms: [lc('sort-colors', 75), gfg('sort-an-array-of-0s-1s-and-2s4231', 'GFG Sort 012'), ib('sort-by-color', 'IB Sort Colors')],
    companies: ['Amazon', 'Adobe', 'Walmart', 'Accenture'],
    statement: 'Sort an array containing only 0s, 1s, and 2s in-place in a single pass without calling library sort.',
    examples: [{ input: 'nums = [2,0,2,1,1,0]', output: '[0,0,1,1,2,2]' }],
    constraints: ['1 <= nums.length <= 300'],
    hints: ['Maintain low, mid, and high boundaries.', 'Do not increment mid when swapping with high.'],
    approach: 'Use 3 pointers: swap 0s to low, skip 1s at mid, and swap 2s to high.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public void sortColors(int[] a) {
  int low = 0, mid = 0, high = a.length - 1;
  while (mid <= high) {
    if (a[mid] == 0) { int t = a[low]; a[low++] = a[mid]; a[mid++] = t; }
    else if (a[mid] == 1) mid++;
    else { int t = a[mid]; a[mid] = a[high]; a[high--] = t; }
  }
}`,
    pythonCode: `def sort_colors(a: list[int]) -> None:
    low, mid, high = 0, 0, len(a) - 1
    while mid <= high:
        if a[mid] == 0:
            a[low], a[mid] = a[mid], a[low]
            low += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[high] = a[high], a[mid]
            high -= 1`,
  },
  {
    id: 'prob-arr-05',
    topicId: 'arrays',
    title: '3Sum (Unique Triplets Sum to Zero)',
    pattern: 'Sort + Two Pointers',
    difficulty: 'Medium',
    platforms: [lc('3sum', 15), gfg('triplet-sum-in-array-1587115621', 'GFG Triplet Sum'), ib('3-sum', 'IB 3Sum')],
    companies: ['Meta', 'Amazon', 'Google', 'Microsoft'],
    statement: 'Find all unique triplets [nums[i], nums[j], nums[k]] with distinct indices such that their sum equals 0.',
    examples: [{ input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' }],
    constraints: ['3 <= nums.length <= 3000'],
    hints: ['Sort the array first and skip duplicate anchor/pointer values.'],
    approach: 'Sort nums, fix i, and use shrinking two pointers l/r skipping duplicate elements.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1) extra',
    javaCode: `public List<List<Integer>> threeSum(int[] nums) {
  Arrays.sort(nums);
  List<List<Integer>> res = new ArrayList<>();
  for (int i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;
    int l = i + 1, r = nums.length - 1;
    while (l < r) {
      int sum = nums[i] + nums[l] + nums[r];
      if (sum == 0) {
        res.add(Arrays.asList(nums[i], nums[l++], nums[r--]));
        while (l < r && nums[l] == nums[l - 1]) l++;
        while (l < r && nums[r] == nums[r + 1]) r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`,
    pythonCode: `def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s == 0:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]: l += 1
                while l < r and nums[r] == nums[r + 1]: r -= 1
            elif s < 0:
                l += 1
            else:
                r -= 1
    return res`,
  },
  {
    id: 'prob-arr-06',
    topicId: 'arrays',
    title: 'Spiral Matrix Traversal',
    pattern: '2D Boundary Shrinking',
    difficulty: 'Medium',
    platforms: [lc('spiral-matrix', 54), gfg('spirally-traversing-a-matrix-1587115621', 'GFG Spiral Matrix'), hr('matrix-rotation-algo')],
    companies: ['Microsoft', 'Amazon', 'TCS NQT', 'Accenture'],
    statement: 'Given an m x n matrix, return all elements in clockwise spiral order.',
    examples: [{ input: '[[1,2,3],[4,5,6],[7,8,9]]', output: '[1,2,3,6,9,8,7,4,5]' }],
    constraints: ['1 <= m, n <= 10'],
    hints: ['Maintain top, bottom, left, right boundaries and guard top <= bottom & left <= right before reverse legs.'],
    approach: 'Traverse top row, right col, bottom row (if top<=bottom), left col (if left<=right), shrinking bounds each layer.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(1) extra',
    javaCode: `public List<Integer> spiralOrder(int[][] m) {
  List<Integer> res = new ArrayList<>();
  int top = 0, bot = m.length - 1, left = 0, right = m[0].length - 1;
  while (top <= bot && left <= right) {
    for (int j = left; j <= right; j++) res.add(m[top][j]);
    top++;
    for (int i = top; i <= bot; i++) res.add(m[i][right]);
    right--;
    if (top <= bot) {
      for (int j = right; j >= left; j--) res.add(m[bot][j]);
      bot--;
    }
    if (left <= right) {
      for (int i = bot; i >= top; i--) res.add(m[i][left]);
      left++;
    }
  }
  return res;
}`,
    pythonCode: `def spiral_order(m: list[list[int]]) -> list[int]:
    res = []
    top, bot, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bot and left <= right:
        for j in range(left, right + 1): res.append(m[top][j])
        top += 1
        for i in range(top, bot + 1): res.append(m[i][right])
        right -= 1
        if top <= bot:
            for j in range(right, left - 1, -1): res.append(m[bot][j])
            bot -= 1
        if left <= right:
            for i in range(bot, top - 1, -1): res.append(m[i][left])
            left += 1
    return res`,
  },
  {
    id: 'prob-arr-07',
    topicId: 'arrays',
    title: 'Subarray Sum Equals K',
    pattern: 'Prefix Sum + Hash Map',
    difficulty: 'Medium',
    platforms: [lc('subarray-sum-equals-k', 560), gfg('subarrays-with-sum-k', 'GFG Subarray Sum K'), cc('SUBSUMK')],
    companies: ['Meta', 'Google', 'Goldman Sachs', 'Amazon'],
    statement: 'Count the total number of contiguous subarrays whose elements sum to k (including negative values).',
    examples: [{ input: 'nums = [1, 1, 1], k = 2', output: '2' }],
    constraints: ['1 <= nums.length <= 2 * 10^4'],
    hints: ['Sliding window fails with negative numbers; count how many prior prefix sums equal curSum - k.'],
    approach: 'Seed map with {0: 1} and accumulate frequency of running prefix sums.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int subarraySum(int[] nums, int k) {
  Map<Integer, Integer> freq = new HashMap<>();
  freq.put(0, 1);
  int sum = 0, count = 0;
  for (int x : nums) {
    sum += x;
    count += freq.getOrDefault(sum - k, 0);
    freq.put(sum, freq.getOrDefault(sum, 0) + 1);
  }
  return count;
}`,
    pythonCode: `def subarray_sum(nums: list[int], k: int) -> int:
    freq = {0: 1}
    s = count = 0
    for x in nums:
        s += x
        count += freq.get(s - k, 0)
        freq[s] = freq.get(s, 0) + 1
    return count`,
  },
  {
    id: 'prob-arr-08',
    topicId: 'arrays',
    title: 'Trapping Rain Water',
    pattern: 'Two Pointers / Prefix-Suffix Max',
    difficulty: 'Hard',
    platforms: [lc('trapping-rain-water', 42), gfg('trapping-rain-water-1587115621', 'GFG Rain Water'), ib('rain-water-trapped', 'IB Trapped Water')],
    companies: ['Google', 'Amazon', 'Goldman Sachs', 'Flipkart'],
    statement: 'Given n non-negative integers representing an elevation map, compute total water trapped after raining.',
    examples: [{ input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' }],
    constraints: ['1 <= height.length <= 2 * 10^4'],
    hints: ['Water at index i depends on min(maxLeft[i], maxRight[i]) - height[i].'],
    approach: 'Track leftMax and rightMax with two inward pointers; always process the smaller side in O(1) space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int trap(int[] h) {
  int l = 0, r = h.length - 1, lMax = 0, rMax = 0, water = 0;
  while (l < r) {
    if (h[l] <= h[r]) {
      lMax = Math.max(lMax, h[l]);
      water += lMax - h[l++];
    } else {
      rMax = Math.max(rMax, h[r]);
      water += rMax - h[r--];
    }
  }
  return water;
}`,
    pythonCode: `def trap(h: list[int]) -> int:
    l, r = 0, len(h) - 1
    l_max = r_max = water = 0
    while l < r:
        if h[l] <= h[r]:
            l_max = max(l_max, h[l])
            water += l_max - h[l]
            l += 1
        else:
            r_max = max(r_max, h[r])
            water += r_max - h[r]
            r -= 1
    return water`,
  },

  // ==================== 4. STRINGS ====================
  {
    id: 'prob-str-01',
    topicId: 'strings',
    title: 'Valid Anagram',
    pattern: 'Character Frequency Array',
    difficulty: 'Easy',
    platforms: [lc('valid-anagram', 242), gfg('anagram-1587115620', 'GFG Anagram'), hr('anagram')],
    companies: ['Amazon', 'TCS NQT', 'Wipro', 'Capgemini'],
    statement: 'Given two lowercase strings s and t, return true if t is an anagram of s, and false otherwise.',
    examples: [{ input: 's = "anagram", t = "nagaram"', output: 'true' }],
    constraints: ['1 <= s.length, t.length <= 5 * 10^4'],
    hints: ['Increment counts for s and decrement counts for t in a 26-slot array.'],
    approach: 'Verify equal lengths, then balance a 26-element int array across both strings.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public boolean isAnagram(String s, String t) {
  if (s.length() != t.length()) return false;
  int[] cnt = new int[26];
  for (int i = 0; i < s.length(); i++) {
    cnt[s.charAt(i) - 'a']++;
    cnt[t.charAt(i) - 'a']--;
  }
  for (int c : cnt) if (c != 0) return false;
  return true;
}`,
    pythonCode: `from collections import Counter
def is_anagram(s: str, t: str) -> bool:
    return Counter(s) == Counter(t)`,
  },
  {
    id: 'prob-str-02',
    topicId: 'strings',
    title: 'Longest Substring Without Repeating Characters',
    pattern: 'Sliding Window + Last Seen',
    difficulty: 'Medium',
    platforms: [lc('longest-substring-without-repeating-characters', 3), gfg('length-of-the-longest-substring3036', 'GFG Unique Substring'), cc('SUBUNQ')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    statement: 'Given a string s, find the length of the longest substring without repeating characters.',
    examples: [{ input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.' }],
    constraints: ['0 <= s.length <= 5 * 10^4'],
    hints: ['Jump left pointer directly past the previous occurrence of s[right] if inside window.'],
    approach: 'Maintain a sliding window [left, right] using a lastSeen index map.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    javaCode: `public int lengthOfLongestSubstring(String s) {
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
}`,
    pythonCode: `def length_of_longest_substring(s: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
  },
  {
    id: 'prob-str-03',
    topicId: 'strings',
    title: 'Longest Palindromic Substring',
    pattern: 'Expand Around Center',
    difficulty: 'Medium',
    platforms: [lc('longest-palindromic-substring', 5), gfg('longest-palindrome-in-a-string3411', 'GFG Longest Palindrome'), ib('longest-palindromic-substring', 'IB Palindrome')],
    companies: ['Amazon', 'Microsoft', 'Google', 'Infosys'],
    statement: 'Given a string s, return the longest palindromic substring in s.',
    examples: [{ input: 's = "babad"', output: '"bab" (or "aba")' }],
    constraints: ['1 <= s.length <= 1000'],
    hints: ['Every palindrome has a center at i (odd length) or between i and i + 1 (even length).'],
    approach: 'Expand outward from all 2n - 1 centers in O(n^2) time and O(1) space.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(1)',
    javaCode: `public String longestPalindrome(String s) {
  int start = 0, end = 0;
  for (int i = 0; i < s.length(); i++) {
    int len = Math.max(expand(s, i, i), expand(s, i, i + 1));
    if (len > end - start + 1) {
      start = i - (len - 1) / 2;
      end = i + len / 2;
    }
  }
  return s.substring(start, end + 1);
}
private int expand(String s, int l, int r) {
  while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
  return r - l - 1;
}`,
    pythonCode: `def longest_palindrome(s: str) -> str:
    start = end = 0
    def expand(l: int, r: int) -> int:
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        return r - l - 1
    for i in range(len(s)):
        length = max(expand(i, i), expand(i, i + 1))
        if length > end - start + 1:
            start = i - (length - 1) // 2
            end = i + length // 2
    return s[start:end + 1]`,
  },
  {
    id: 'prob-str-04',
    topicId: 'strings',
    title: 'Group Anagrams',
    pattern: 'Canonical Key Hashing',
    difficulty: 'Medium',
    platforms: [lc('group-anagrams', 49), gfg('print-anagrams-together', 'GFG Group Anagrams'), cc('ANAGRAMG')],
    companies: ['Amazon', 'Meta', 'Goldman Sachs', 'Flipkart'],
    statement: 'Given an array of strings strs, group the anagrams together in any order.',
    examples: [{ input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' }],
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100'],
    hints: ['Either sort each word or encode its 26-letter frequency signature as the hash key.'],
    approach: 'Map frequency tuple / sorted string keys to lists of original strings.',
    timeComplexity: 'O(n * k log k)',
    spaceComplexity: 'O(n * k)',
    javaCode: `public List<List<String>> groupAnagrams(String[] strs) {
  Map<String, List<String>> map = new HashMap<>();
  for (String w : strs) {
    char[] ch = w.toCharArray();
    Arrays.sort(ch);
    map.computeIfAbsent(new String(ch), k -> new ArrayList<>()).add(w);
  }
  return new ArrayList<>(map.values());
}`,
    pythonCode: `from collections import defaultdict
def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for w in strs:
        groups[''.join(sorted(w))].append(w)
    return list(groups.values())`,
  },
  {
    id: 'prob-str-05',
    topicId: 'strings',
    title: 'String Compression / Run-Length Encoding',
    pattern: 'Two-Pointer In-Place Write',
    difficulty: 'Medium',
    platforms: [lc('string-compression', 443), gfg('run-length-encoding', 'GFG RLE'), cc('STRCOMP')],
    companies: ['TCS NQT', 'Microsoft', 'Goldman Sachs', 'Accenture'],
    statement: 'Compress consecutive repeating characters in-place into [char][count] (omit count if 1) and return new length.',
    examples: [{ input: 'chars = ["a","a","b","b","c","c","c"]', output: '6 (["a","2","b","2","c","3"])' }],
    constraints: ['1 <= chars.length <= 2000'],
    hints: ['Use a read pointer to count runs and a write pointer for compressed output.'],
    approach: 'Scan consecutive groups with two pointers and overwrite multi-digit counts left to right.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int compress(char[] chars) {
  int write = 0, read = 0;
  while (read < chars.length) {
    char cur = chars[read];
    int count = 0;
    while (read < chars.length && chars[read] == cur) { read++; count++; }
    chars[write++] = cur;
    if (count > 1) {
      for (char d : String.valueOf(count).toCharArray()) chars[write++] = d;
    }
  }
  return write;
}`,
    pythonCode: `def compress(chars: list[str]) -> int:
    write = read = 0
    while read < len(chars):
        cur, count = chars[read], 0
        while read < len(chars) and chars[read] == cur:
            read += 1
            count += 1
        chars[write] = cur
        write += 1
        if count > 1:
            for d in str(count):
                chars[write] = d
                write += 1
    return write`,
  },
  {
    id: 'prob-str-06',
    topicId: 'strings',
    title: 'KMP Substring Search (Find First Index)',
    pattern: 'KMP Prefix / LPS Array',
    difficulty: 'Medium',
    platforms: [lc('find-the-index-of-the-first-occurrence-in-a-string', 28), gfg('search-pattern0205', 'GFG KMP Pattern'), cf(126, 'B')],
    companies: ['Google', 'Microsoft', 'Amazon', 'Adobe'],
    statement: 'Find the first index of needle in haystack in linear O(n + m) worst-case time using KMP failure links.',
    examples: [{ input: 'haystack = "sadbutsad", needle = "sad"', output: '0' }],
    constraints: ['1 <= haystack.length, needle.length <= 10^4'],
    hints: ['Precompute LPS (longest proper prefix which is also suffix) for needle.'],
    approach: 'Build LPS array for pattern in O(m), then scan text without ever backtracking i.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(m)',
    javaCode: `public int strStr(String txt, String pat) {
  int n = txt.length(), m = pat.length();
  int[] lps = new int[m];
  for (int i = 1, len = 0; i < m; ) {
    if (pat.charAt(i) == pat.charAt(len)) lps[i++] = ++len;
    else if (len > 0) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (int i = 0, j = 0; i < n; ) {
    if (txt.charAt(i) == pat.charAt(j)) {
      i++; j++;
      if (j == m) return i - m;
    } else if (j > 0) j = lps[j - 1];
    else i++;
  }
  return -1;
}`,
    pythonCode: `def str_str(txt: str, pat: str) -> int:
    m, n = len(pat), len(txt)
    lps = [0] * m
    i, length = 1, 0
    while i < m:
        if pat[i] == pat[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]
        else:
            i += 1
    i = j = 0
    while i < n:
        if txt[i] == pat[j]:
            i += 1; j += 1
            if j == m:
                return i - m
        elif j > 0:
            j = lps[j - 1]
        else:
            i += 1
    return -1`,
  },
  {
    id: 'prob-str-07',
    topicId: 'strings',
    title: 'Minimum Window Substring',
    pattern: 'Variable Sliding Window',
    difficulty: 'Hard',
    platforms: [lc('minimum-window-substring', 76), gfg('smallest-window-in-a-string-containing-all-the-characters-of-another-string-1587115621', 'GFG Min Window'), ib('window-string', 'IB Window String')],
    companies: ['Meta', 'Google', 'Amazon', 'Uber' as never].slice(0, 3) as ('Meta' | 'Google' | 'Amazon')[],
    statement: 'Given strings s and t, return the minimum-length substring of s that contains every character of t including multiplicities.',
    examples: [{ input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' }],
    constraints: ['1 <= s.length, t.length <= 10^5'],
    hints: ['Expand right until all required counts are satisfied, then shrink left while valid.'],
    approach: 'Use two pointers and a remaining-characters counter over ASCII frequency differences.',
    timeComplexity: 'O(|s| + |t|)',
    spaceComplexity: 'O(1)',
    javaCode: `public String minWindow(String s, String t) {
  int[] need = new int[128];
  for (char c : t.toCharArray()) need[c]++;
  int rem = t.length(), l = 0, bestL = 0, bestLen = Integer.MAX_VALUE;
  for (int r = 0; r < s.length(); r++) {
    if (need[s.charAt(r)]-- > 0) rem--;
    while (rem == 0) {
      if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
      if (++need[s.charAt(l++)] > 0) rem++;
    }
  }
  return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`,
    pythonCode: `from collections import Counter
def min_window(s: str, t: str) -> str:
    need = Counter(t)
    rem = len(t)
    l = best_l = 0
    best_len = float('inf')
    for r, ch in enumerate(s):
        if need[ch] > 0:
            rem -= 1
        need[ch] -= 1
        while rem == 0:
            if r - l + 1 < best_len:
                best_len, best_l = r - l + 1, l
            need[s[l]] += 1
            if need[s[l]] > 0:
                rem += 1
            l += 1
    return "" if best_len == float('inf') else s[best_l:best_l + int(best_len)]`,
  },
  {
    id: 'prob-str-08',
    topicId: 'strings',
    title: 'Reverse Words in a String',
    pattern: 'Two-Pass Tokenization',
    difficulty: 'Medium',
    platforms: [lc('reverse-words-in-a-string', 151), gfg('reverse-words-in-a-given-string5459', 'GFG Reverse Words'), hr('reverse-words')],
    companies: ['Microsoft', 'TCS NQT', 'Cognizant', 'Capgemini'],
    statement: 'Given an input string s, reverse the order of words separated by arbitrary spaces and return words joined by a single space.',
    examples: [{ input: 's = "  hello   world  "', output: '"world hello"' }],
    constraints: ['1 <= s.length <= 10^4'],
    hints: ['Scan backwards extracting non-space word slices directly.'],
    approach: 'Walk from end to start skipping whitespace and appending each word token to a StringBuilder.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public String reverseWords(String s) {
  StringBuilder sb = new StringBuilder();
  int i = s.length() - 1;
  while (i >= 0) {
    while (i >= 0 && s.charAt(i) == ' ') i--;
    if (i < 0) break;
    int end = i;
    while (i >= 0 && s.charAt(i) != ' ') i--;
    if (sb.length() > 0) sb.append(' ');
    sb.append(s, i + 1, end + 1);
  }
  return sb.toString();
}`,
    pythonCode: `def reverse_words(s: str) -> str:
    return ' '.join(reversed(s.split()))`,
  },
]);
