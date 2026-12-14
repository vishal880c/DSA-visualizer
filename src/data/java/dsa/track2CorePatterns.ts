import type { JavaDsaChapter } from '../../../types/javaDsa';

export const JAVA_DSA_TRACK2_CHAPTERS: JavaDsaChapter[] = [
  {
    id: 'dsa-ch03-array',
    order: 3,
    track: 'core-patterns',
    title: 'Chapter 3: Array',
    shortTitle: 'Array',
    estimatedMinutes: 22,
    overview:
      'Master Java arrays—contiguous 0-based memory layout, O(1) indexing, copying, jagged/2D arrays, Array vs ArrayList, and insertion/deletion tradeoffs.',
    subtopics: [
      'Declaration, Creation & Default Values',
      'Contiguous Memory & O(1) Indexing Formula',
      'Traversal, Search, Insertion & Deletion Shifts',
      'System.arraycopy(), Arrays.copyOf() & Arrays Utility',
      '2D & Jagged Arrays',
      'Array vs ArrayList Comparison',
    ],
    sections: [
      {
        id: 'basics-and-defaults',
        title: '3.1 Declaration, Creation, Initialization & Default Values',
        summary: 'Arrays store fixed-size homogeneous elements in contiguous memory with 0-based indexing.',
        paragraphs: [
          'In Java, arr.length is a final field (no parentheses, unlike String.length()). Valid indices span from 0 to arr.length - 1; accessing outside throws ArrayIndexOutOfBoundsException at runtime.',
          'You can initialize arrays after creation (arr[0] = 10), directly with literals (int[] arr = {10, 20, 30}), or with new int[]{10, 20, 30}. Passing an array to a method passes a copy of the object reference, so mutating elements inside the method modifies the caller array.',
        ],
        table: {
          caption: 'Java Array Default Values Upon new T[size]',
          headers: ['Data Type', 'Default Value'],
          rows: [
            ['int, byte, short', '0'],
            ['long', '0L'],
            ['float / double', '0.0f / 0.0'],
            ['char', "'\\u0000'"],
            ['boolean', 'false'],
            ['Reference types (String, Object, etc.)', 'null'],
          ],
        },
        asciiDiagram: `Contiguous O(1) Address Calculation:
Index:      0     1     2     3     4
Value:    [ 10 |  20 |  30 |  40 |  50 ]
Address:  1000  1004  1008  1012  1016   (4 bytes per int)
Formula:  address(i) = base_address + i * element_size`,
      },
      {
        id: 'operations-and-copying',
        title: '3.2 Traversal, Search, Insertion/Deletion Shifts & Arrays Utility',
        summary: 'Direct access/update is O(1); middle insertion or deletion shifts elements in O(n).',
        paragraphs: [
          'Because arrays occupy contiguous blocks, inserting or deleting at the beginning or middle requires shifting subsequent elements left or right in O(n) time. Updating or appending at a known tail slot takes O(1).',
          'Prefer Arrays.equals(a, b) over a == b (which compares object references), Arrays.toString(arr) for readable printing, System.arraycopy() for native fast bulk copies, and Arrays.copyOf(arr, newLen) for resizing.',
        ],
        table: {
          caption: 'Array Operations Complexity & Array vs ArrayList',
          headers: ['Operation / Aspect', 'Array (int[])', 'ArrayList<Integer>'],
          rows: [
            ['Access / Update at index i', 'O(1)', 'O(1)'],
            ['Linear Search', 'O(n)', 'O(n)'],
            ['Insert / Delete at beginning or middle', 'O(n) shift', 'O(n) shift'],
            ['Size flexibility', 'Fixed length after new', 'Dynamic auto-resizing (amortized O(1) add)'],
            ['Primitive storage', 'Stores primitives directly (low overhead)', 'Stores boxed Integer objects'],
          ],
        },
        codeSnippets: [
          {
            title: 'Array Copying, 2D Jagged Matrix & Reference Behavior',
            code: `import java.util.Arrays;

public class Main {
    static void doubleFirst(int[] arr) {
        arr[0] *= 2; // Modifies caller's array via copied reference
    }

    public static void main(String[] args) {
        int[] nums = {10, 20, 30, 40};
        doubleFirst(nums);
        System.out.println("After method: " + Arrays.toString(nums));

        int[] resized = Arrays.copyOf(nums, 6);
        resized[4] = 50;
        System.out.println("Resized copy: " + Arrays.toString(resized));

        // Jagged 2D array (rows with different lengths)
        int[][] jagged = new int[3][];
        jagged[0] = new int[]{1, 2};
        jagged[1] = new int[]{3, 4, 5};
        jagged[2] = new int[]{6};
        System.out.println("Jagged: " + Arrays.deepToString(jagged));
    }
}`,
            expectedOutput: `After method: [20, 20, 30, 40]
Resized copy: [20, 20, 30, 40, 50, 0]
Jagged: [[1, 2], [3, 4, 5], [6]]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'arr.length is a property (O(1) array access via base + i * size).',
      'Middle insertion/deletion requires shifting elements, costing O(n) time.',
      'Use Arrays.equals(a, b) for value equality and Arrays.copyOf() / System.arraycopy() for copies.',
      '2D arrays in Java are arrays of row references, allowing jagged rows of unequal lengths.',
    ],
  },
  {
    id: 'dsa-ch04-string',
    order: 4,
    track: 'core-patterns',
    title: 'Chapter 4: String',
    shortTitle: 'String',
    estimatedMinutes: 20,
    overview:
      'Understand String Pool vs Heap, immutability, == vs .equals(), substring/concatenation complexity, and mutable StringBuilder vs StringBuffer.',
    subtopics: [
      'String Pool vs new String() Heap Objects',
      'Why String Immutability Matters',
      '== vs .equals() & Key String Methods',
      'Concatenation Cost & StringBuilder (Mutable)',
      'String vs StringBuilder vs StringBuffer',
      'char[] Conversion, Empty vs Blank vs Null',
    ],
    sections: [
      {
        id: 'pool-and-immutability',
        title: '4.1 String Pool, Immutability & Comparison Rules',
        summary: 'Literals share pooled references; new String() creates a distinct heap object; always compare values with .equals().',
        paragraphs: [
          'String literals like String a = "Java"; and String b = "Java"; point to the same object in the String Constant Pool, so a == b is true. Writing new String("Java") forces a separate heap object outside the pool, making a == c false even though a.equals(c) is true.',
          'Strings are immutable in Java: once created, their character sequence cannot change. Immutability enables String Pool sharing, thread safety without locks, safe hashCode() caching for HashMap keys, and security for file paths/URLs.',
        ],
        callout: {
          label: 'Never Use == for String Content',
          text: '== checks reference equality (memory address), whereas .equals() and .equalsIgnoreCase() check character-by-character value equality.',
        },
        asciiDiagram: `String a = "Alex";              --> [ String Pool: "Alex" ] <--- String b = "Alex"
String c = new String("Alex");  --> [ Heap Object: "Alex" ]     (a == c is false, a.equals(c) is true)`,
      },
      {
        id: 'methods-and-builder',
        title: '4.2 Essential Methods, StringBuilder & Complexity',
        summary: 'Avoid String concatenation inside loops (O(n²)); use mutable StringBuilder for O(n) linear building.',
        paragraphs: [
          'Because String is immutable, concatenating inside an n-step loop creates O(n) copies of increasing size: 1 + 2 + ... + n = O(n²) total work. Replacing with StringBuilder appends into a resizable internal buffer in O(n) total time.',
          'StringBuilder is fast and non-synchronized (best for single-threaded DSA); StringBuffer is synchronized/thread-safe with slight locking overhead.',
          'Distinguish "" (empty String of length 0), " " (whitespace String of length 1), and null (no object reference—calling .length() throws NullPointerException).',
        ],
        table: {
          caption: 'String vs StringBuilder vs StringBuffer',
          headers: ['Feature', 'String', 'StringBuilder', 'StringBuffer'],
          rows: [
            ['Mutability', 'Immutable', 'Mutable', 'Mutable'],
            ['Thread Safety', 'Thread-safe (immutable)', 'Not synchronized', 'Synchronized (thread-safe)'],
            ['Performance in loops', 'Slow — O(n²) copies', 'Fastest — O(n) amortized', 'Slightly slower than StringBuilder'],
            ['Best Use Case', 'Keys, constants, read-only text', 'DSA string building / reverse', 'Shared multi-threaded buffers'],
          ],
        },
        codeSnippets: [
          {
            title: 'StringBuilder Reverse, Substring, char[] & Null/Empty Checks',
            code: `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = new String("Java");
        System.out.println("== : " + (s1 == s2) + ", equals : " + s1.equals(s2));

        // Efficient O(n) building with StringBuilder
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 4; i++) sb.append(i).append("-");
        sb.deleteCharAt(sb.length() - 1);
        System.out.println("Built: " + sb);
        System.out.println("Reversed: " + new StringBuilder("algorithm").reverse());

        // char[] conversion for in-place character swaps
        char[] chars = "hello".toCharArray();
        chars[0] = 'H';
        System.out.println("Modified: " + new String(chars));

        String empty = "";
        String blank = " ";
        System.out.println("empty.isEmpty()=" + empty.isEmpty() + ", blank.isBlank()=" + blank.isBlank());
    }
}`,
            expectedOutput: `== : false, equals : true
Built: 1-2-3-4
Reversed: mhtirogla
Modified: Hello
empty.isEmpty()=true, blank.isBlank()=true`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Literals live in the String Pool; always use .equals() to compare string content.',
      'String is immutable: concatenation in a loop costs O(n²); use StringBuilder for O(n).',
      'substring(start, end) takes O(k) time/space where k = end - start (since Java 7+).',
      'Convert via s.toCharArray() for O(1) index character swaps and new String(chars) afterward.',
    ],
  },
  {
    id: 'dsa-ch05-hashing',
    order: 5,
    track: 'core-patterns',
    title: 'Chapter 5: Hashing',
    shortTitle: 'Hashing',
    estimatedMinutes: 24,
    overview:
      'Learn hash functions, collisions, separate chaining vs open addressing, load factor & rehashing, and the 5 core HashMap/HashSet interview patterns.',
    subtopics: [
      'Hash Function, Buckets & Modulo Mapping',
      'Collisions: Separate Chaining vs Open Addressing',
      'Load Factor (0.75) & Rehashing',
      'hashCode() & equals() Contract in Java HashMap',
      '5 HashMap Patterns (Frequency, Two Sum, Set, Index, Grouping)',
    ],
    sections: [
      {
        id: 'hash-table-mechanics',
        title: '5.1 Hash Tables, Collisions, Load Factor & Rehashing',
        summary: 'Hashing maps keys to bucket indexes in O(1) average time while resolving bucket collisions cleanly.',
        paragraphs: [
          'A hash function converts a key into an integer, then maps it to a bucket index (e.g., index = abs(hash) % capacity). When two different keys map to the same bucket, a collision occurs.',
          'Java HashMap uses Separate Chaining: each bucket holds a linked list (and automatically treeifies into a balanced Red-Black tree once a bucket exceeds 8 entries on a sufficiently large table, bounding worst-case bucket lookup to O(log n)).',
          'Load Factor = size / capacity (default 0.75 in Java). When entries exceed capacity × 0.75, HashMap doubles capacity and rehashes all keys into new buckets in O(n) time, keeping average get/put/remove at O(1).',
        ],
        table: {
          caption: 'HashMap vs HashSet & Time Complexities',
          headers: ['Structure / Operation', 'Average Case', 'Worst Case', 'When to Use'],
          rows: [
            ['HashMap put / get / containsKey / remove', 'O(1)', 'O(n) / O(log n) treeified', 'Associate key -> count, index, or list'],
            ['HashSet add / contains / remove', 'O(1)', 'O(n) / O(log n)', 'Membership check, deduplication, uniqueness'],
            ['HashMap traversal (entrySet)', 'O(n + capacity)', 'O(n + capacity)', 'Read both keys and values without extra lookups'],
          ],
        },
        callout: {
          label: 'hashCode() & equals() Contract',
          text: 'Equal objects MUST return the exact same hashCode(). Otherwise HashMap searches the wrong bucket and fails to find an existing key. Never use HashMap when only membership is needed (use HashSet).',
        },
      },
      {
        id: 'five-hashmap-patterns',
        title: '5.2 Five Essential HashMap & HashSet Patterns',
        summary: 'Recognize Frequency, Lookup (Complement), Set Membership, Index Mapping, and Grouping immediately.',
        paragraphs: [
          '1) Frequency Pattern: count occurrences with map.put(x, map.getOrDefault(x, 0) + 1).',
          '2) Lookup Pattern (Two Sum): check if target - nums[i] was already stored before putting nums[i].',
          '3) Set Pattern: detect duplicates or check visited elements in O(1) using HashSet.contains().',
          '4) Index Mapping: store first seen index, last seen index, or computeIfAbsent(k, _ -> new ArrayList<>()).',
          '5) Grouping Pattern: transform each item to a canonical key (e.g., sorted string for Group Anagrams).',
        ],
        codeSnippets: [
          {
            title: 'All 5 Hashing Patterns in One Runnable Java Class',
            code: `import java.util.*;

public class Main {
    // Pattern 1: Frequency Count
    static Map<Integer, Integer> freqCount(int[] arr) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int x : arr) map.put(x, map.getOrDefault(x, 0) + 1);
        return map;
    }

    // Pattern 2: Lookup (Two Sum)
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{seen.get(need), i};
            seen.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }

    // Pattern 3: Set Membership (Contains Duplicate)
    static boolean hasDuplicate(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) if (!set.add(x)) return true;
        return false;
    }

    // Pattern 5: Grouping (Group Anagrams)
    static List<List<String>> groupAnagrams(String[] words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            char[] ch = w.toCharArray();
            Arrays.sort(ch);
            String key = new String(ch);
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }

    public static void main(String[] args) {
        System.out.println("Freq: " + freqCount(new int[]{2, 3, 2, 5, 3, 2}));
        System.out.println("TwoSum(9): " + Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println("HasDup: " + hasDuplicate(new int[]{1, 2, 3, 1}));
        System.out.println("Anagrams: " + groupAnagrams(new String[]{"eat", "tea", "tan", "ate", "nat", "bat"}));
    }
}`,
            expectedOutput: `Freq: {2=3, 3=2, 5=1}
TwoSum(9): [0, 1]
HasDup: true
Anagrams: [[eat, tea, ate], [bat], [tan, nat]]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'HashMap load factor defaults to 0.75; exceeding capacity * 0.75 triggers O(n) rehashing.',
      'HashMap does NOT preserve insertion or sorted order (use LinkedHashMap or TreeMap for that).',
      'Use getOrDefault() for counting, computeIfAbsent() for grouping lists, and entrySet() for iteration.',
      'Prefer HashSet over HashMap<K, Boolean> when you only need membership.',
    ],
  },
  {
    id: 'dsa-ch06-two-pointer',
    order: 6,
    track: 'core-patterns',
    title: 'Chapter 6: Two Pointer Pattern',
    shortTitle: 'Two Pointers',
    estimatedMinutes: 20,
    overview:
      'Replace O(n²) nested scans with O(n) time, O(1) space using Opposite-End, Same-Direction (Fast/Slow), Partition, and Dutch National Flag pointers.',
    subtopics: [
      'Opposite-End Pointers (Pair Sum, Reverse Array)',
      'Same-Direction Fast / Slow (Remove Value & Duplicates)',
      'Partition Template',
      'Dutch National Flag (0, 1, 2 Three-Pointer Sort)',
      'Why Two Pointers Achieve O(n) Amortized Time',
    ],
    sections: [
      {
        id: 'opposite-and-same-direction',
        title: '6.1 Opposite Ends & Same-Direction Fast/Slow Pointers',
        summary: 'Each pointer moves monotonically toward a limit, bounding total steps to O(n) with O(1) extra space.',
        paragraphs: [
          'Opposite Ends (left = 0, right = n - 1): Ideal on sorted arrays (Pair Sum: if sum < target move left++, if sum > target move right--) and symmetric checks (Reverse Array, Palindrome).',
          'Same Direction (slow = write position, fast = read scanner): Ideal for in-place compaction such as removing a value or deduplicating a sorted array without shifting on every removal.',
        ],
        table: {
          caption: 'Two Pointer Variants at a Glance',
          headers: ['Variant', 'Pointer Setup', 'Movement Rule', 'Typical Problems'],
          rows: [
            ['Opposite Ends', 'left = 0, right = n - 1', 'Shrink inward based on condition', 'Sorted Two Sum, Container With Most Water, Reverse'],
            ['Same Direction (Write/Read)', 'slow = 0, fast = 0..n-1', 'fast scans every element; slow writes valid ones', 'Remove Element, Remove Duplicates, Move Zeroes'],
            ['Slow / Fast (1x vs 2x)', 'slow += 1, fast += 2', 'Detect middle or cycle overlap', 'Middle of Linked List, Cycle Detection'],
            ['3-Way Partition (DNF)', 'low = 0, mid = 0, high = n - 1', 'Sort 0s, 1s, 2s into 3 regions', 'Sort Colors (Dutch National Flag)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Pair Sum, Remove Duplicates & Dutch National Flag (0, 1, 2)',
            code: `import java.util.Arrays;

public class Main {
    static boolean hasPairSum(int[] sorted, int target) {
        int left = 0, right = sorted.length - 1;
        while (left < right) {
            int sum = sorted[left] + sorted[right];
            if (sum == target) return true;
            if (sum < target) left++;
            else right--;
        }
        return false;
    }

    static int removeDuplicates(int[] arr) {
        if (arr.length == 0) return 0;
        int slow = 0;
        for (int fast = 1; fast < arr.length; fast++) {
            if (arr[fast] != arr[slow]) {
                slow++;
                arr[slow] = arr[fast];
            }
        }
        return slow + 1;
    }

    // Dutch National Flag: 0s -> [0..low-1], 1s -> [low..mid-1], 2s -> [high+1..n-1]
    static void sortColors(int[] arr) {
        int low = 0, mid = 0, high = arr.length - 1;
        while (mid <= high) {
            if (arr[mid] == 0) {
                int tmp = arr[low]; arr[low] = arr[mid]; arr[mid] = tmp;
                low++; mid++;
            } else if (arr[mid] == 1) {
                mid++;
            } else {
                // Swap with high: DO NOT increment mid because swapped value is uninspected!
                int tmp = arr[mid]; arr[mid] = arr[high]; arr[high] = tmp;
                high--;
            }
        }
    }

    public static void main(String[] args) {
        System.out.println("Pair sum 9: " + hasPairSum(new int[]{1, 2, 4, 5, 8}, 9));
        int[] dup = {1, 1, 2, 2, 3, 4, 4};
        int len = removeDuplicates(dup);
        System.out.println("Unique len=" + len + ": " + Arrays.toString(Arrays.copyOf(dup, len)));
        int[] colors = {2, 0, 2, 1, 1, 0};
        sortColors(colors);
        System.out.println("DNF sorted: " + Arrays.toString(colors));
    }
}`,
            expectedOutput: `Pair sum 9: true
Unique len=4: [1, 2, 3, 4]
DNF sorted: [0, 0, 1, 1, 2, 2]`,
          },
        ],
        callout: {
          label: 'Why mid Does NOT Increment When Swapping With high',
          text: 'The element swapped back from arr[high] was in the unexamined [mid..high] region—it could be 0, 1, or 2, so mid must inspect it next.',
        },
      },
    ],
    revisionBullets: [
      'Two pointers eliminate inner loops whenever pointers only move monotonically, yielding O(n) time and O(1) space.',
      'Write/Read (slow/fast) updates arrays in-place without extra memory.',
      'In Dutch National Flag, increment low & mid on 0, only mid on 1, and only decrement high on 2.',
    ],
  },
  {
    id: 'dsa-ch07-sliding-window',
    order: 7,
    track: 'core-patterns',
    title: 'Chapter 7: Sliding Window Pattern',
    shortTitle: 'Sliding Window',
    estimatedMinutes: 22,
    overview:
      'Maintain contiguous subarray/substring state in O(n) using Fixed-Size, Variable Expand-Shrink, HashSet, and Monotonic Deque windows.',
    subtopics: [
      'Fixed-Size Window (right - left + 1 == k)',
      'Variable Expand-Shrink Window (Longest vs Shortest Rule)',
      'Longest Substring Without Repeating Characters',
      'Negative Numbers Limitation',
      'Monotonic Deque & Sliding Window Maximum',
    ],
    sections: [
      {
        id: 'fixed-and-variable',
        title: '7.1 Fixed-Size vs Variable-Size Expand-Shrink Windows',
        summary: 'Update window state incrementally as right enters and left exits, avoiding O(n·k) recomputation.',
        paragraphs: [
          'Fixed-Size Window: expand right, once right - left + 1 == k update answer, then remove arr[left] and advance left.',
          'Variable-Size Window rule: For LONGEST valid window, expand right and shrink left WHILE INVALID until valid again, then record length. For SHORTEST valid window (e.g., sum >= target), expand right and record/shrink left WHILE VALID.',
        ],
        callout: {
          label: 'Crucial Limitation on Negative Numbers',
          text: 'Standard variable sliding window fails when arrays contain negative numbers and target sums, because shrinking left might accidentally increase the sum instead of decreasing it. Use Prefix Sum + HashMap/HashSet in that case.',
        },
        table: {
          caption: 'Fixed vs Variable vs Monotonic Window',
          headers: ['Pattern', 'Window Size', 'Main Rule', 'Classic Example'],
          rows: [
            ['Fixed Window', 'Constant k', 'Slide left when size == k', 'Max Sum Subarray of Size K'],
            ['Variable Longest', 'Dynamic', 'Shrink while invalid; update when valid', 'Longest Substring Without Repeating Chars'],
            ['Variable Shortest', 'Dynamic', 'Record & shrink while valid', 'Minimum Size Subarray Sum >= Target'],
            ['Monotonic Deque', 'Fixed k', 'Pop out-of-window front + smaller back indexes', 'Sliding Window Maximum'],
          ],
        },
        codeSnippets: [
          {
            title: 'Fixed Max Sum, Longest Unique Substring & Monotonic Deque Max',
            code: `import java.util.*;

public class Main {
    static int maxSumSizeK(int[] arr, int k) {
        int left = 0, sum = 0, best = Integer.MIN_VALUE;
        for (int right = 0; right < arr.length; right++) {
            sum += arr[right];
            if (right - left + 1 == k) {
                best = Math.max(best, sum);
                sum -= arr[left++];
            }
        }
        return best;
    }

    static int longestUniqueSubstring(String s) {
        Set<Character> set = new HashSet<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            while (set.contains(c)) {
                set.remove(s.charAt(left++));
            }
            set.add(c);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    static int[] maxSlidingWindow(int[] arr, int k) {
        int[] res = new int[arr.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>(); // stores indexes with decreasing values
        int idx = 0;
        for (int right = 0; right < arr.length; right++) {
            while (!dq.isEmpty() && dq.peekFirst() <= right - k) dq.pollFirst();
            while (!dq.isEmpty() && arr[dq.peekLast()] <= arr[right]) dq.pollLast();
            dq.offerLast(right);
            if (right >= k - 1) res[idx++] = arr[dq.peekFirst()];
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println("Max sum k=3: " + maxSumSizeK(new int[]{2, 1, 5, 1, 3, 2}, 3));
        System.out.println("Unique len: " + longestUniqueSubstring("abcabcbb"));
        System.out.println("Window max: " + Arrays.toString(maxSlidingWindow(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)));
    }
}`,
            expectedOutput: `Max sum k=3: 9
Unique len: 3
Window max: [3, 3, 5, 5, 6, 7]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Fixed window triggers update at right - left + 1 == k, then subtracts arr[left++].',
      'Longest valid window shrinks while INVALID; shortest valid window shrinks while VALID.',
      'Sliding Window Maximum uses a decreasing Monotonic Deque storing indexes in O(n) time, O(k) space.',
    ],
  },
  {
    id: 'dsa-ch08-more-array-patterns',
    order: 8,
    track: 'core-patterns',
    title: 'Chapter 8: More Array Patterns',
    shortTitle: 'Array Patterns',
    estimatedMinutes: 26,
    overview:
      'Master Prefix Sum, Prefix XOR, 2D Prefix Sum, Kadane’s Algorithm, Max Product Subarray, Prefix+Map Subarray Sum, Lower/Upper Bound, and Binary Search on Answer.',
    subtopics: [
      'Prefix Sum (1D & n+1), Prefix XOR & 2D Prefix Sum',
      "Kadane's Max Subarray Sum & Max Product Subarray",
      'Subarray With Given Sum & Count Subarrays (Prefix + HashMap)',
      'Binary Search, Lower Bound, Upper Bound & First/Last Occurrence',
      'Binary Search on Answer (Ship Within Days)',
    ],
    sections: [
      {
        id: 'prefix-and-kadane',
        title: '8.1 Prefix Sum / XOR / 2D Matrix & Kadane Patterns',
        summary: 'Answer range queries in O(1) after O(n) preprocessing, and solve optimal subarray sums/products in O(n).',
        paragraphs: [
          'Prefix Sum answers sum(L..R) in O(1) via prefix[R] - prefix[L - 1] (or using an n+1 1-indexed array where prefix[0] = 0 so sum(L..R) = pref[R + 1] - pref[L] with zero boundary checks). Prefix XOR uses the cancellation property x ^ x = 0.',
          'Kadane’s Algorithm tracks currentSum = max(arr[i], currentSum + arr[i]) and maxSum = max(maxSum, currentSum). Initialize BOTH to arr[0] (not 0!) so all-negative arrays like [-5, -2, -8] correctly return -2.',
          'For Subarray Sum Count = target (including negative numbers!), maintain Map<PrefixSum, Frequency> seeded with freq.put(0, 1) and add freq.getOrDefault(prefix - target, 0).',
        ],
        codeSnippets: [
          {
            title: "Prefix Sum, Kadane's, Max Product & Count Subarrays = K",
            code: `import java.util.*;

public class Main {
    static int maxSubarraySum(int[] arr) {
        int cur = arr[0], best = arr[0];
        for (int i = 1; i < arr.length; i++) {
            cur = Math.max(arr[i], cur + arr[i]);
            best = Math.max(best, cur);
        }
        return best;
    }

    static int maxProduct(int[] arr) {
        int maxEnd = arr[0], minEnd = arr[0], ans = arr[0];
        for (int i = 1; i < arr.length; i++) {
            int num = arr[i];
            int prevMax = maxEnd;
            maxEnd = Math.max(num, Math.max(prevMax * num, minEnd * num));
            minEnd = Math.min(num, Math.min(prevMax * num, minEnd * num));
            ans = Math.max(ans, maxEnd);
        }
        return ans;
    }

    static int countSubarraysWithSum(int[] arr, int target) {
        Map<Integer, Integer> freq = new HashMap<>();
        freq.put(0, 1); // handles subarrays starting at index 0
        int prefix = 0, count = 0;
        for (int num : arr) {
            prefix += num;
            count += freq.getOrDefault(prefix - target, 0);
            freq.put(prefix, freq.getOrDefault(prefix, 0) + 1);
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println("Kadane: " + maxSubarraySum(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
        System.out.println("MaxProd: " + maxProduct(new int[]{2, 3, -2, 4}));
        System.out.println("Count sum=2: " + countSubarraysWithSum(new int[]{1, 1, 1}, 2));
    }
}`,
            expectedOutput: `Kadane: 6
MaxProd: 6
Count sum=2: 2`,
          },
        ],
      },
      {
        id: 'binary-search-patterns',
        title: '8.2 Binary Search, Bounds & Binary Search on Answer',
        summary: 'Whenever the answer space is monotonic (FFFFTTTT or TTTTFFFF), binary search the answer in O(log(range) * check).',
        paragraphs: [
          'Always compute mid = left + (right - left) / 2 to avoid integer overflow. Lower Bound finds the first index with arr[i] >= target; Upper Bound finds the first index with arr[i] > target.',
          'Binary Search on Answer applies when a feasibility check isPossible(mid) flips monotonically from false to true (e.g., Minimum Shipping Capacity within D days: low = max(weights), high = sum(weights)).',
        ],
        codeSnippets: [
          {
            title: 'Lower/Upper Bound & Minimum Shipping Capacity (BS on Answer)',
            code: `public class Main {
    static int lowerBound(int[] arr, int target) {
        int l = 0, r = arr.length;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (arr[mid] >= target) r = mid;
            else l = mid + 1;
        }
        return l;
    }

    static int shipWithinDays(int[] weights, int days) {
        int low = 0, high = 0;
        for (int w : weights) {
            low = Math.max(low, w);
            high += w;
        }
        int ans = high;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (canShip(weights, days, mid)) {
                ans = mid;
                high = mid - 1; // try smaller capacity
            } else {
                low = mid + 1;
            }
        }
        return ans;
    }

    static boolean canShip(int[] weights, int days, int cap) {
        int usedDays = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) {
                usedDays++;
                load = 0;
            }
            load += w;
        }
        return usedDays <= days;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 4, 4, 6, 8};
        System.out.println("Lower bound of 4: index " + lowerBound(a, 4));
        int[] weights = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
        System.out.println("Min ship capacity (5 days): " + shipWithinDays(weights, 5));
    }
}`,
            expectedOutput: `Lower bound of 4: index 2
Min ship capacity (5 days): 15`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Initialize Kadane currentSum and maxSum to arr[0] so negative arrays work properly.',
      'For subarray sum count with negatives, use HashMap<PrefixSum, Freq> seeded with (0, 1).',
      'Compute Binary Search mid as left + (right - left) / 2 to prevent int overflow.',
      'Binary Search on Answer needs 4 steps: define [low, high], pick mid, test feasibility, shrink half.',
    ],
  },
];
