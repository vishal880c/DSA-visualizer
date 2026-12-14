import type { JavaInterviewQuestion } from '../../../types/javaInterview';

export const JAVA_INTERVIEW_PART4: JavaInterviewQuestion[] = [
  {
    "id": "q198",
    "qNum": 198,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Reverse a string and check if it is a palindrome - without library methods.",
    "shortAnswer": "Reverse using a two-pointer approach swapping characters in a char array; Palindrome using two pointers ignoring non-alphanumerics.",
    "detailedExplanation": "To reverse a string without library methods, swap characters using a two-pointer approach from the outside in. For palindrome checks, ignore non-alphanumeric characters and compare pointers while moving toward the center, returning false immediately upon mismatch.",
    "codeSnippet": "public static String reverse(String s) {\n  char[] c = s.toCharArray();\nfor(int i=0, j=c.length-1;\ni<j;\ni++, j--) {\n  char t = c[i];\nc[i] = c[j];\nc[j] = t;\n\n}\nreturn new String(c);\n\n}",
    "tip": "Always use a char array for manipulation because strings are immutable in Java.",
    "commonMistake": "Creating a new String in every iteration of a loop during reversal, which results in O(n^2) complexity.",
    "followUps": [
      "How would you handle Unicode characters in a string reversal?",
      "Can you solve this using recursion?"
    ]
  },
  {
    "id": "q199",
    "qNum": 199,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Factorial and Fibonacci - iterative, recursive and memoised.",
    "shortAnswer": "Prefer iterative solutions; use memoization for recursive Fibonacci to avoid O(2^n).",
    "detailedExplanation": "Factorial is best solved iteratively to prevent StackOverflowErrors on large inputs. Fibonacci sequence computation is highly inefficient with naive recursion (O(2^n)), so it should be implemented using either iterative approaches (O(n) time, O(1) space) or memoization to store previously computed results.",
    "codeSnippet": "long fib(int n) {\n  long a = 0, b = 1;\nfor(int i=0;\ni<n;\ni++) {\n  long t = a;\na = b;\nb = t + b;\n\n}\nreturn a;\n\n}",
    "tip": "Say 'naive recursion is O(2^n) with overlapping subproblems, so I'll memoise it or use the iterative O(n) version'.",
    "commonMistake": "Using naive recursion for Fibonacci without a memoization cache in a production environment.",
    "followUps": [
      "What is the maximum Fibonacci number you can store in a long?",
      "How does memoization change the space complexity?"
    ]
  },
  {
    "id": "q200",
    "qNum": 200,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Check whether a number is prime, and print primes up to N.",
    "shortAnswer": "isPrime: O(sqrt(n)); Sieve of Eratosthenes: O(n log log n).",
    "detailedExplanation": "Primality testing requires checking divisibility only up to the square root of n, as factors appear in pairs. For finding multiple primes, the Sieve of Eratosthenes is the most efficient algorithm, iteratively marking multiples of found primes as non-prime.",
    "codeSnippet": "public static boolean isPrime(int n) {\n  if (n < 2) return false;\nfor (int i = 2;\ni * i <= n;\ni++) if (n % i == 0) return false;\nreturn true;\n\n}",
    "tip": "Checking up to sqrt(n) is the key insight.",
    "commonMistake": "Iterating all the way up to n instead of sqrt(n) for the primality test.",
    "followUps": [
      "How would you implement the Sieve of Eratosthenes memory-efficiently?",
      "What is the time complexity of the Sieve?"
    ]
  },
  {
    "id": "q201",
    "qNum": 201,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Find the first non-repeating character and count character frequency.",
    "shortAnswer": "Two passes with an integer array frequency count or LinkedHashMap for order.",
    "detailedExplanation": "To find the first non-repeating character, perform two passes: first, populate a frequency map or array, and second, iterate through the string again to return the first character with a count of one. Using a LinkedHashMap preserves input order, simplifying the second pass.",
    "codeSnippet": "int[] freq = new int[256];\nfor (char c : s.toCharArray()) freq[c]++;",
    "tip": "If the input is limited to ASCII, use an int array of size 256 for significantly faster performance than a Map.",
    "commonMistake": "Iterating through the frequency map instead of the string in the second pass, losing track of the original order.",
    "followUps": [
      "What would you change if the input includes Unicode characters?",
      "Can you do this in a single pass?"
    ]
  },
  {
    "id": "q202",
    "qNum": 202,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Find duplicates, the missing number, and the second largest in an array.",
    "shortAnswer": "Duplicates: HashSet; Missing number: sum formula; Second largest: single pass variables.",
    "detailedExplanation": "Finding duplicates is efficient with a HashSet that tracks visited items. For the missing number in a sequence, use the arithmetic series sum formula (n*(n+1)/2) and subtract the actual array sum. Tracking the second largest number requires only two variables updated during a single iteration through the array.",
    "codeSnippet": "int max1 = Integer.MIN_VALUE, max2 = Integer.MIN_VALUE;\nfor(int n : arr) {\n  if(n > max1) {\n  max2 = max1;\nmax1 = n;\n\n}\nelse if(n > max2 && n != max1) max2 = n;\n\n}",
    "tip": "For the missing number, be mindful of potential integer overflow when calculating the sum for large n.",
    "commonMistake": "Sorting the array to find the second largest, which increases complexity to O(n log n) instead of O(n).",
    "followUps": [
      "How do you find the missing number if there are multiple missing numbers?",
      "What if the array is unsorted?"
    ]
  },
  {
    "id": "q203",
    "qNum": 203,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Two Sum, and check if two strings are anagrams.",
    "shortAnswer": "Two Sum: Map (value -> index); Anagrams: Frequency array of size 26.",
    "detailedExplanation": "Two Sum is optimally solved using a HashMap to store the difference (target - current) as the key and current index as the value. Two strings are anagrams if their character frequency maps are identical; an integer array of size 26 works for standard lowercase English letters.",
    "codeSnippet": "Map<Integer, Integer> map = new HashMap<>();\nfor(int i=0;\ni<nums.length;\ni++) {\n  if(map.containsKey(target-nums[i])) return new int[]{\n  map.get(target-nums[i]), i\n}\n;\nmap.put(nums[i], i);\n\n}",
    "tip": "Using a HashMap for Two Sum reduces the time complexity from O(n^2) to O(n).",
    "commonMistake": "Sorting the input array for Two Sum, which loses the original indices if the problem asks for them.",
    "followUps": [
      "What if there are multiple pairs that sum to the target?",
      "How would you handle anagrams with case sensitivity?"
    ]
  },
  {
    "id": "q204",
    "qNum": 204,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Reverse a linked list and detect a cycle.",
    "shortAnswer": "Reverse: iterative 3-pointer swap. Cycle: Floyd's tortoise and hare.",
    "detailedExplanation": "A linked list is reversed by iterating through the nodes and updating each node's next pointer to the previous node. Cycle detection uses the 'tortoise and hare' algorithm, where two pointers move at different speeds; a cycle exists if they ever point to the same node.",
    "codeSnippet": "while (fast != null && fast.next != null) {\n  slow = slow.next;\nfast = fast.next.next;\n\n}",
    "tip": "Always maintain three pointers (prev, curr, next) during reversal to avoid losing the rest of the list.",
    "commonMistake": "Forgetting to update the head of the list at the end of the reversal process.",
    "followUps": [
      "What is the time and space complexity of detecting a cycle?",
      "How would you find the starting node of the cycle?"
    ]
  },
  {
    "id": "q205",
    "qNum": 205,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED",
      "CODING"
    ],
    "question": "Write an Immutable class - with a mutable field inside.",
    "shortAnswer": "Final class, private final fields, defensive copies in constructor and getters.",
    "detailedExplanation": "An immutable class must be declared final to prevent subclassing, and all fields must be private and final. If the class contains mutable fields (like Lists or Dates), provide defensive copies in both the constructor and the getter methods to ensure the internal state remains private.",
    "codeSnippet": "public final class ImmutableHolder {\n  private final List<String> list;\npublic ImmutableHolder(List<String> l) {\n  this.list = List.copyOf(l);\n\n}\npublic List<String> getList() {\n  return list;\n\n}\n\n}",
    "tip": "Use modern Java features like List.copyOf() or Collections.unmodifiableList() to handle collection immutability effectively.",
    "commonMistake": "Shallow copying a mutable object in the constructor, allowing the caller to modify the internal state via the original reference.",
    "followUps": [
      "What happens if the internal object is a custom mutable class?",
      "Why does the class need to be final?"
    ]
  },
  {
    "id": "q206",
    "qNum": 206,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Write a custom exception with a cause and use it properly.",
    "shortAnswer": "Extend RuntimeException, implement constructors for message and cause, and chain the exception.",
    "detailedExplanation": "A custom exception should extend RuntimeException (for unchecked) or Exception (for checked), providing constructors that accept messages and causes. Chaining the exception by passing the cause to the super constructor is vital for preserving the original stack trace during troubleshooting.",
    "codeSnippet": "public class AppException extends RuntimeException {\n  public AppException(String msg, Throwable cause) {\n  super(msg, cause);\n\n}\n\n}",
    "tip": "Follow the Java standard of providing a constructor that accepts both a message and a Throwable cause.",
    "commonMistake": "Swallowing the original exception by not passing it to the superclass constructor, losing the root cause debug info.",
    "followUps": [
      "When would you choose a checked vs unchecked exception?",
      "Should you include error codes in custom exceptions?"
    ]
  },
  {
    "id": "q207",
    "qNum": 207,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Write a thread-safe singleton (all five ways) - see Q173, plus break it with reflection.",
    "shortAnswer": "Use enum for the safest singleton or double-checked locking; guard against reflection in private constructor.",
    "detailedExplanation": "A thread-safe singleton is best implemented via an Enum, which provides built-in serializability and protection against reflection. Other methods include double-checked locking using a volatile instance variable, or the Bill Pugh singleton pattern utilizing a static inner class.",
    "codeSnippet": "if (instance != null) throw new IllegalStateException();",
    "tip": "Enums are the gold standard for singletons because the JVM strictly guarantees they are instantiated only once, even under intense reflection attacks.",
    "commonMistake": "Omitting the 'volatile' keyword when implementing double-checked locking, which allows thread-unsafe partial initialization.",
    "followUps": [
      "How do you protect a non-enum singleton from reflection?",
      "Why is the static inner class approach considered lazy-loading?"
    ]
  },
  {
    "id": "q208",
    "qNum": 208,
    "chapterId": "ch16-coding",
    "difficulty": "Intermediate",
    "tags": [
      "CODING"
    ],
    "question": "Write the producer-consumer problem (see Q86) and a bounded blocking buffer from scratch.",
    "shortAnswer": "Use synchronized methods with wait() and notifyAll() on a circular array buffer.",
    "detailedExplanation": "The producer-consumer problem requires a shared buffer and synchronization to coordinate access. Producers wait when the buffer is full using wait(), while consumers wait when it is empty; both signal the other group using notifyAll() once a state change occurs to allow the blocked threads to proceed.",
    "codeSnippet": "synchronized(lock) {\n  while(count == size) lock.wait();\nbuffer[in] = item;\ncount++;\nlock.notifyAll();\n\n}",
    "tip": "Always use 'while' loops to check condition states before waiting to protect against spurious wakeups.",
    "commonMistake": "Using 'notify()' instead of 'notifyAll()', which can lead to a deadlock where the wrong thread is woken up.",
    "followUps": [
      "How would you rewrite this using the java.util.concurrent locks package?",
      "What are the benefits of using a BlockingQueue over manual synchronization?"
    ]
  },
  {
    "id": "q209",
    "qNum": 209,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO.",
      "CODING"
    ],
    "question": "Implement an LRU cache in O(1) - without LinkedHashMap.",
    "shortAnswer": "HashMap for O(1) lookup + Doubly Linked List for O(1) reordering.",
    "detailedExplanation": "An LRU cache combines a HashMap for O(1) retrieval and a Doubly Linked List to maintain order based on access frequency. Moving accessed nodes to the head and removing from the tail ensures that the least recently used element is always ready for eviction.",
    "codeSnippet": "class Node {\n  K key;\nV val;\nNode prev, next;\n\n}\n// Map<K, Node> allows O(1) lookup, DLL updates pointers for O(1) move-to-head.",
    "tip": "Use dummy head and tail nodes; they eliminate every null check in remove/addFirst.",
    "commonMistake": "Using a standard ArrayList for the cache, which results in O(n) performance for reordering elements.",
    "followUps": [
      "How do you handle thread-safety in your LRU cache?",
      "What happens to the performance if you use a Singly Linked List?"
    ]
  },
  {
    "id": "q210",
    "qNum": 210,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Write code that creates a deadlock, then fix it.",
    "shortAnswer": "Use ManagementFactory.getThreadMXBean() to detect deadlocks.",
    "detailedExplanation": "Deadlocks occur when two or more threads wait indefinitely for locks held by each other. Resolution involves identifying the circular dependency using the ThreadMXBean API and redesigning the acquisition order of locks to be consistent across the entire application.",
    "codeSnippet": "ThreadMXBean bean = ManagementFactory.getThreadMXBean();\nlong[] deadlocked = bean.findDeadlockedThreads();",
    "tip": "Prevent deadlocks by establishing a global locking order—always acquire multiple locks in the exact same sequence.",
    "commonMistake": "Attempting to fix deadlocks by adding Thread.sleep() or arbitrary delays, which only masks the issue without solving it.",
    "followUps": [
      "How can you use jstack to identify deadlocks in a running JVM?",
      "What is the difference between a deadlock and a livelock?"
    ]
  },
  {
    "id": "q211",
    "qNum": 211,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO.",
      "CODING"
    ],
    "question": "Print even and odd numbers alternately using two threads.",
    "shortAnswer": "Use synchronized monitor object with wait() and notify().",
    "detailedExplanation": "Two threads synchronize on a shared object, using a volatile or atomic shared counter to track state. Threads check the parity of the counter within a while loop, wait() if it is not their turn, and notifyAll() after updating the counter to trigger the next thread.",
    "codeSnippet": "synchronized(lock) {\n  while (number <= max) {\n  if (number % 2 == expected) {\n  print();\nnumber++;\nlock.notifyAll();\n\n}\nelse {\n  lock.wait();\n\n}\n\n}\n\n}",
    "tip": "Always use a 'while' loop instead of 'if' when checking conditions to handle spurious wakeups.",
    "commonMistake": "Using notify() instead of notifyAll(), which can lead to a deadlock if the wrong thread is woken up.",
    "followUps": [
      "How would you implement this using Java's ReentrantLock and Condition variables?",
      "What happens if one thread encounters an exception inside the synchronized block?"
    ]
  },
  {
    "id": "q212",
    "qNum": 212,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Sort a list of objects by multiple fields, and sort a Map by value.",
    "shortAnswer": "",
    "detailedExplanation": "Multiple field sorting is achieved via Comparator.thenComparing() chain. To sort a Map by value, convert entrySet to a stream, sort by entry comparison logic, and collect into a LinkedHashMap to preserve the new iteration order.",
    "codeSnippet": "staff.sort(Comparator.comparing(Employee::dept).thenComparing(Employee::salary, Comparator.reverseOrder()).thenComparing(Employee::name));\nMap<String, Integer> sorted = map.entrySet().stream().sorted(Map.Entry.comparingByValue().reversed()).collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new));",
    "tip": "Use Map.Entry.comparingByValue().reversed() to easily handle descending sorts on map values.",
    "commonMistake": "Sorting a HashMap directly, which is inherently unordered, rather than collecting into a LinkedHashMap.",
    "followUps": [
      "What is the time complexity of sorting a Map?",
      "How would you handle null values in the fields being compared?"
    ]
  },
  {
    "id": "q213",
    "qNum": 213,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Rotate an array, and find the maximum subarray sum (Kadane's algorithm).",
    "shortAnswer": "",
    "detailedExplanation": "Array rotation is efficient using the triple-reversal algorithm: reverse the whole array, then reverse segments [0, k-1] and [k, n-1]. Kadane's algorithm finds the max sum by iterating once, maintaining the current local maximum and the global maximum seen so far.",
    "codeSnippet": "Rotate: reverse parts k % n, 0 to k-1, k to n-1. Kadane: best = a[0], current = a[0];\nloop: current = Math.max(a[i], current + a[i]);\nbest = Math.max(best, current);",
    "tip": "In Kadane's, remember that the subarray sum can be negative if all elements are negative.",
    "commonMistake": "Allocating a new array for rotation (O(n) space) instead of doing it in-place (O(1) space).",
    "followUps": [
      "How do you modify Kadane's to return the indices of the subarray?",
      "What is the time complexity of the rotation algorithm?"
    ]
  },
  {
    "id": "q214",
    "qNum": 214,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Implement binary search, and check for a balanced parenthesis string.",
    "shortAnswer": "",
    "detailedExplanation": "Binary search divides the search range by half each iteration based on target comparison. Balanced parenthesis checks use a stack; push openers, and when a closer appears, verify it matches the top of the stack and pop.",
    "codeSnippet": "Binary Search: mid = lo + (hi - lo) / 2. Balanced: Stack<Character>, push on open, pop and check on close.",
    "tip": "Use 'lo + (hi - lo) / 2' to prevent integer overflow compared to '(lo + hi) / 2'.",
    "commonMistake": "Forgetting to check if the stack is empty before popping in the parenthesis validator.",
    "followUps": [
      "How would you implement binary search on a rotated sorted array?",
      "How would you handle multiple types of brackets (e.g., {}, [], ())?"
    ]
  },
  {
    "id": "q215",
    "qNum": 215,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Remove duplicates from a list, and merge two sorted arrays.",
    "shortAnswer": "",
    "detailedExplanation": "Removing duplicates is best done by passing the collection into a LinkedHashSet (to preserve order) or using Stream.distinct(). Merging sorted arrays uses two pointers, comparing elements at each index and moving the pointer of the smaller element forward.",
    "codeSnippet": "Unique: new ArrayList<>(new LinkedHashSet<>(list)). Merge: while loop with pointer i and j, comparing values and incrementing index.",
    "tip": "When merging, remember to append any remaining elements from the longer array after the loop ends.",
    "commonMistake": "Using a nested loop for removing duplicates, resulting in O(n^2) complexity.",
    "followUps": [
      "Can you merge two arrays in place if the first one has extra buffer capacity?",
      "How does the performance of LinkedHashSet compare to using a Stream.distinct()?"
    ]
  },
  {
    "id": "q216",
    "qNum": 216,
    "chapterId": "ch16-coding",
    "difficulty": "Advanced",
    "tags": [
      "CODING"
    ],
    "question": "Implement a simple thread pool from scratch.",
    "shortAnswer": "",
    "detailedExplanation": "A thread pool maintains a queue of tasks and a fixed set of worker threads. Workers continuously poll the BlockingQueue; when a task is retrieved, the worker executes it, ensuring exceptions are caught so the thread does not die.",
    "codeSnippet": "Uses BlockingQueue<Runnable>, list of Worker threads. Worker run loop: queue.poll with timeout, try-catch RuntimeException, interrupt handling.",
    "tip": "Use a ThreadFactory to provide meaningful names to worker threads for easier debugging in thread dumps.",
    "commonMistake": "Not handling the InterruptedException which occurs when the thread pool is shut down.",
    "followUps": [
      "What happens to tasks in the queue when the thread pool is shut down?",
      "How would you implement a task rejection policy if the queue is full?"
    ]
  },
  {
    "id": "q217",
    "qNum": 217,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "Your API's p99 latency jumped from 200 ms to 3 s after a deploy. How do you debug it?",
    "shortAnswer": "Confirm blast radius, compare against deploy timeline, narrow to: app code, database, downstream dependency, or JVM/infrastructure. Roll back first if customers affected.",
    "detailedExplanation": "Sudden latency spikes require an immediate 'rollback' if customer-facing. Investigation involves checking infrastructure metrics (CPU/Memory), database query performance, and external service dependency metrics to isolate the bottleneck.",
    "codeSnippet": "N/A",
    "tip": "Say 'I would roll back first' early.",
    "commonMistake": "Spending time debugging code before checking if the issue is a simple infrastructure configuration change.",
    "followUps": [
      "How would you use Distributed Tracing to identify the exact slow component?",
      "What if the rollback fails?"
    ]
  },
  {
    "id": "q218",
    "qNum": 218,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "A service throws OutOfMemoryError once a week in production. Walk me through it.",
    "shortAnswer": "",
    "detailedExplanation": "OutOfMemoryError in production requires a heap dump analysis using tools like Eclipse MAT. Common causes include memory leaks in static collections, unbounded queues, or inefficient processing of large datasets that don't fit in the heap.",
    "codeSnippet": "JVM Arg: -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/logs",
    "tip": "'Weekly' suggests something accumulating per request.",
    "commonMistake": "Ignoring the difference between Heap space and Metaspace/Native memory usage.",
    "followUps": [
      "How do you inspect a heap dump if the file is larger than your local machine's RAM?",
      "What is the difference between a shallow heap and a retained heap?"
    ]
  },
  {
    "id": "q219",
    "qNum": 219,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "Two users click \"Book\" on the last available seat at the same time. How do you prevent double booking?",
    "shortAnswer": "Database-level guarantee: optimistic locking (version column), pessimistic locking (SELECT FOR UPDATE), unique constraints, or distributed locks (Redis).",
    "detailedExplanation": "Double booking is prevented by enforcing constraints at the database level. Options include optimistic locking (version column in DB) or pessimistic locking (SELECT FOR UPDATE) to ensure data consistency across multiple application nodes.",
    "codeSnippet": "SQL: UPDATE seats SET status = 'BOOKED', version = version + 1 WHERE id = ? AND version = ?;",
    "tip": "Always favor DB-level constraints for critical state changes where race conditions are possible.",
    "commonMistake": "Using 'synchronized', which only works in a single JVM.",
    "followUps": [
      "Under what conditions would you prefer optimistic locking over pessimistic?",
      "How would you handle a situation where a user has reserved a seat but never completed payment?"
    ]
  },
  {
    "id": "q220",
    "qNum": 220,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "A scheduled job silently stopped running after a few days. Why?",
    "shortAnswer": "Uncaught exception in ScheduledExecutorService cancels the task permanently. Wrap task in try/catch.",
    "detailedExplanation": "ScheduledExecutorService stops executing tasks if an uncaught exception escapes the task execution. The task remains in the queue but is effectively 'dead' because the scheduler catches the exception internally and ceases further scheduling.",
    "codeSnippet": "scheduler.scheduleAtFixedRate(() -> {\n  try {\n  runTask();\n\n}\ncatch (Throwable t) {\n  log.error(t);\n\n}\n\n}\n, 0, 1, TimeUnit.HOURS);",
    "tip": "Always wrap the body of a scheduled task in a global try-catch block.",
    "commonMistake": "Assuming that a recurring task will continue even if its code throws an unhandled RuntimeException.",
    "followUps": [
      "What is the difference between scheduleAtFixedRate and scheduleWithFixedDelay?",
      "How can you monitor if a scheduled job has stopped running?"
    ]
  },
  {
    "id": "q221",
    "qNum": 221,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "You must process 10 million records from a database and write a report. How do you design it?",
    "shortAnswer": "",
    "detailedExplanation": "Processing 10 million records requires avoiding loading everything into memory. Use server-side cursors or streaming to process records one by one, batch database operations, and ensure idempotency for every record processed to allow for safe restarts.",
    "codeSnippet": "try (Stream<Record> stream = repo.streamAll()) {\n  stream.forEach(batchProcessor::add);\n\n}",
    "tip": "Use keyset pagination instead of OFFSET-based pagination for large datasets to maintain performance.",
    "commonMistake": "Fetching all records at once, causing an immediate OutOfMemoryError.",
    "followUps": [
      "How would you track the progress of this job to resume from the last point?",
      "How does database transaction isolation affect large batch processing?"
    ]
  },
  {
    "id": "q222",
    "qNum": 222,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "A third-party API you call is intermittently slow. How do you protect your service?",
    "shortAnswer": "",
    "detailedExplanation": "Protecting against slow third-party APIs requires aggressive timeout settings on HTTP clients. Implementing a Circuit Breaker prevents cascading failures by stopping calls when the remote service is known to be unresponsive, while retries with exponential backoff handle transient errors.",
    "codeSnippet": "HttpComponentsClientHttpRequestFactory factory = new HttpComponentsClientHttpRequestFactory();\nfactory.setConnectTimeout(500);\nfactory.setReadTimeout(1000);",
    "tip": "Always set a short timeout rather than using default values, which can be infinite.",
    "commonMistake": "Retrying without backoff or jitter, which can cause 'retry storms' that worsen the target service's load.",
    "followUps": [
      "What are the risks of using a circuit breaker if the fallback logic is also expensive?",
      "How do you test the circuit breaker behavior?"
    ]
  },
  {
    "id": "q223",
    "qNum": 223,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "Your HashMap-based cache is causing high CPU. What could be wrong?",
    "shortAnswer": "",
    "detailedExplanation": "High CPU in a HashMap-based cache is often caused by concurrent modifications in a non-thread-safe map, which can lead to infinite loops during re-hashing in older Java versions. If logic is correct, look for poor hashCode implementations leading to O(n) lookups.",
    "codeSnippet": "Use ConcurrentHashMap instead: Map<K, V> cache = new ConcurrentHashMap<>();",
    "tip": "Use a specialized caching library like Caffeine or Guava instead of manual HashMap implementation.",
    "commonMistake": "Manually synchronizing a standard HashMap instead of using a ConcurrentHashMap.",
    "followUps": [
      "How does ConcurrentHashMap achieve thread safety without locking the entire map?",
      "What is the difference between computeIfAbsent and putIfAbsent?"
    ]
  },
  {
    "id": "q224",
    "qNum": 224,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "How would you design a URL shortener in Java? (High level.)",
    "shortAnswer": "",
    "detailedExplanation": "A URL shortener maps a unique ID (from a database auto-increment) to a Base62 encoded string. This string acts as the lookup key. Use a fast Key-Value store like Redis for caching the redirect lookups to avoid constant DB hits.",
    "codeSnippet": "ID (12345) -> Base62('dnh') -> URL;\nTable: {\n  short_key: 'dnh', long_url: '...'\n}",
    "tip": "Use a unique database constraint on the short key to prevent collisions.",
    "commonMistake": "Generating random strings for keys, which requires checking the database for collisions repeatedly.",
    "followUps": [
      "How would you handle URL expiration?",
      "How do you track click metrics without slowing down the redirect?"
    ]
  },
  {
    "id": "q225",
    "qNum": 225,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "A junior developer wrote catch (Exception e) {} everywhere. How do you explain the problem?",
    "shortAnswer": "",
    "detailedExplanation": "Catching 'Exception' globally hides bugs, swallows critical thread interrupts, and prevents proper error handling. Only catch specific, checked exceptions that the application can meaningfully recover from or provide useful feedback on.",
    "codeSnippet": "catch (SQLException e) {\n  log.error(\"DB failure\", e);\nthrow new CustomAppException(e);\n\n}",
    "tip": "Never suppress InterruptedException; catch it and restore the interrupt status.",
    "commonMistake": "Catching 'Exception' and doing nothing, making the code appear successful when it actually failed.",
    "followUps": [
      "What is the correct way to handle InterruptedException?",
      "How do you implement a global exception handler in a web application?"
    ]
  },
  {
    "id": "q226",
    "qNum": 226,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "You need to migrate a monolith to microservices. What are the Java-level concerns?",
    "shortAnswer": "",
    "detailedExplanation": "Java-level migration requires decomposing monolithic codebases into domain-driven modules using dependency injection to enforce boundaries. You must replace in-process method calls with asynchronous messaging or API calls, and shift from ACID transactions to Saga patterns (or outbox pattern) to maintain data consistency. Proper distributed tracing (e.g., Sleuth/Zipkin) becomes mandatory to track requests across service boundaries.",
    "codeSnippet": "public interface OrderService {\n  void process(Order o);\n\n}\n// Move implementations to separate JVMs",
    "tip": "Distributed monolith is worse than a monolith.",
    "commonMistake": "Attempting to keep a shared database between microservices, which creates tight coupling and defeats the purpose of autonomy.",
    "followUps": [
      "How do you handle service discovery in a dynamic environment?",
      "What are the benefits of using an API Gateway in this architecture?"
    ]
  },
  {
    "id": "q227",
    "qNum": 227,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "Your application works in dev but throws NoSuchMethodError in production. Why?",
    "shortAnswer": "Dependency version conflict (JAR hell).",
    "detailedExplanation": "NoSuchMethodError occurs at runtime when a class is loaded that differs from the one compiled against, usually due to a classpath conflict where an older version of a JAR takes precedence over a newer one. Use 'mvn dependency:tree' or 'gradle dependencies' to visualize the dependency graph and identify version mismatches. Utilize Maven's <dependencyManagement> or Gradle's platform features to enforce consistent versions across the project.",
    "codeSnippet": "mvn dependency:tree -Dverbose -Dincludes=groupId:artifactId",
    "tip": "Use the Maven Enforcer Plugin to ban duplicate dependencies or specific versions during the build process.",
    "commonMistake": "Ignoring warnings during the build process or failing to resolve dependency conflicts, hoping they won't manifest in production.",
    "followUps": [
      "How does the ClassLoader hierarchy in Java contribute to this issue?",
      "What is the difference between NoSuchMethodError and MethodNotFoundException?"
    ]
  },
  {
    "id": "q228",
    "qNum": 228,
    "chapterId": "ch17-scenarios",
    "difficulty": "Advanced",
    "tags": [
      "SCENARIO"
    ],
    "question": "How do you make an API idempotent, and why does it matter?",
    "shortAnswer": "Idempotent means calling twice has the same effect as once. Required because clients retry on network blips/timeouts.",
    "detailedExplanation": "An idempotent operation ensures that the final state of the system is the same regardless of whether a request is processed once or multiple times. This is essential for distributed systems where network instability causes clients to retry requests that may have actually succeeded. Implementation typically involves using a unique 'idempotency-key' in the request header, stored in a database to track processed request IDs.",
    "codeSnippet": "if (processedIds.contains(req.getIdempotencyKey())) return cachedResponse;\nelse process(req);",
    "tip": "Always return the original response result if a duplicate request with the same key is received.",
    "commonMistake": "Failing to verify the identity of the requester along with the idempotency key, leading to potential replay attacks.",
    "followUps": [
      "How would you handle idempotency for a 'delete' vs 'update' operation?",
      "Does REST PUT imply idempotency by definition?"
    ]
  },
  {
    "id": "q229",
    "qNum": 229,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Integer cache",
      "Boxing",
      "TRICKY"
    ],
    "question": "Integer comparison",
    "shortAnswer": "Integer cache ranges from -128 to 127. Values outside this range are separate objects.",
    "detailedExplanation": "Integer objects are cached for values between -128 and 127, meaning '==' returns true for these values because they refer to the same memory object. For values outside this range, new Integer objects are instantiated, requiring the use of '.equals()' for correct value comparison. Relying on '==' for objects can lead to intermittent bugs that only appear when numbers exceed the cache range.",
    "codeSnippet": "Integer a=127, b=127;\n// a==b is true. Integer c=128, d=128;\n// c==d is false. c.equals(d) is true.",
    "tip": "Always use .equals() for comparing wrapper types (Integer, Long, etc.) or compare as primitives using .intValue().",
    "commonMistake": "Using '==' for Integer objects, which works during unit testing with small numbers but fails in production with larger values.",
    "followUps": [
      "Does the Integer cache size change with different JVM versions?",
      "Why is comparing wrapper objects with '==' considered a code smell?"
    ]
  },
  {
    "id": "q230",
    "qNum": 230,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Floating point",
      "TRICKY"
    ],
    "question": "Floating point arithmetic",
    "shortAnswer": "IEEE 754 floating point arithmetic leads to precision errors. Use BigDecimal for currency.",
    "detailedExplanation": "Floating-point arithmetic (float and double) uses binary representations based on IEEE 754, which cannot accurately represent many decimal fractions, leading to cumulative rounding errors. BigDecimal provides arbitrary-precision signed decimal numbers, making it the standard choice for financial or scientific applications requiring exact precision. Always use the String constructor for BigDecimal to avoid initial floating-point inaccuracies.",
    "codeSnippet": "new BigDecimal(\"0.1\") is better than new BigDecimal(0.1). 1.0/0.0 results in Infinity.",
    "tip": "Never use float or double for currency calculations.",
    "commonMistake": "Initializing BigDecimal with a double value, which inadvertently carries the original floating-point precision error into the object.",
    "followUps": [
      "How do you handle rounding modes in BigDecimal?",
      "What are the performance trade-offs when using BigDecimal versus double?"
    ]
  },
  {
    "id": "q231",
    "qNum": 231,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Operator order",
      "TRICKY"
    ],
    "question": "String identity and concatenation",
    "shortAnswer": "Operator order matters. Strings concatenated with primitives convert primitives to Strings.",
    "detailedExplanation": "The '+' operator is evaluated left-to-right; if any operand is a String, subsequent primitives are converted to Strings via concatenation. If the expression begins with arithmetic operations, those are evaluated first until a String operand is encountered. This order of operations fundamentally changes the resulting String value.",
    "codeSnippet": "\"1\"+2+3 is \"123\"; 1+2+\"3\" is \"33\".",
    "tip": "Use parentheses to force evaluation order or StringBuilder for complex concatenation.",
    "commonMistake": "Assuming that Java will perform arithmetic throughout the expression, leading to unexpected String concatenation.",
    "followUps": [
      "How does String.concat() differ from the '+' operator?",
      "Is string concatenation inside a loop efficient in modern Java?"
    ]
  },
  {
    "id": "q232",
    "qNum": 232,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Ternary boxing",
      "NPE",
      "TRICKY"
    ],
    "question": "The ternary operator's hidden unboxing NPE",
    "shortAnswer": "If a ternary expression mixes primitive and wrapper types, Java unboxes the wrapper. If null, it throws NullPointerException.",
    "detailedExplanation": "The ternary operator automatically unboxes the result of its expression if a primitive type is involved in either the second or third branch. If the variable assigned to the expression is a wrapper type (like Integer) and the branch returns a null, Java attempts to unbox null into a primitive, triggering a NullPointerException.",
    "codeSnippet": "Integer value = null;\nboolean flag = false;\nInteger result = flag ? 1 : value;\n// NPE",
    "tip": "Always ensure the result type of both ternary branches matches, or be wary of mixing primitives and wrappers.",
    "commonMistake": "Assuming that assigning to a wrapper type prevents unboxing; the compiler evaluates the ternary expression type first.",
    "followUps": [
      "How does Java 17+ or newer versions handle this type of unboxing?",
      "Is this behavior consistent across all operator types?"
    ]
  },
  {
    "id": "q233",
    "qNum": 233,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Inheritance traps",
      "TRICKY"
    ],
    "question": "Inheritance and field hiding",
    "shortAnswer": "Fields and static methods in Java are not polymorphic; they are resolved by reference type.",
    "detailedExplanation": "Fields in Java are bound to the reference type, not the object type; thus, they are not polymorphic. When you access a field via a reference, the JVM uses the field belonging to the reference's class, even if the actual object is a subclass. Instance methods, however, use dynamic dispatch and will resolve to the subclass implementation.",
    "codeSnippet": "A ref = new B();\nref.name uses A's field. ref.who() uses B's method (instance method).",
    "tip": "Avoid shadowing parent fields; encapsulate fields and use getter methods instead to ensure polymorphism.",
    "commonMistake": "Redefining variables in a subclass and expecting them to override the parent class's variables in all contexts.",
    "followUps": [
      "How do static methods behave in the context of inheritance?",
      "Why is field hiding generally discouraged in object-oriented design?"
    ]
  },
  {
    "id": "q234",
    "qNum": 234,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Overload resolution",
      "TRICKY"
    ],
    "question": "Overload resolution with null",
    "shortAnswer": "The compiler selects the most specific applicable overload. Ambiguity results in a compilation error.",
    "detailedExplanation": "When overloaded methods have parameters that are compatible with null, the compiler selects the most specific type. If there are multiple equally specific types (e.g., String and Integer both extend Object), the compiler flags the call as ambiguous. You can resolve this by casting the null argument to the desired specific type to guide the compiler.",
    "codeSnippet": "f(null) is ambiguous for Object and String;\nexplicit cast f((String)null) resolves it.",
    "tip": "Be explicit with null arguments when calling overloaded methods to prevent brittle code.",
    "commonMistake": "Relying on the compiler to infer the 'correct' overload when multiple methods accept null.",
    "followUps": [
      "What happens if you have an overload for an interface and a concrete class?",
      "Does varargs affect overload resolution with null?"
    ]
  },
  {
    "id": "q235",
    "qNum": 235,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Integer arithmetic",
      "TRICKY"
    ],
    "question": "Integer overflow and division",
    "shortAnswer": "Int overflow wraps around silently. Division by zero throws ArithmeticException. Use Math.addExact for safety.",
    "detailedExplanation": "Integer addition, subtraction, and multiplication overflow by wrapping around silently within the range of the integer's bits (two's complement). Division by zero, however, triggers an ArithmeticException. Use the 'java.lang.Math' methods like 'addExact' or 'multiplyExact' if you need to detect overflows via an exception.",
    "codeSnippet": "Integer.MAX_VALUE + 1 is Integer.MIN_VALUE.",
    "tip": "Use Math.addExact, Math.subtractExact, and Math.multiplyExact for critical arithmetic where overflow must be handled.",
    "commonMistake": "Assuming integer math will throw an error on overflow, which only happens if you specifically use the 'Exact' methods.",
    "followUps": [
      "How does this impact logic involving loop counters?",
      "Are there similar methods for long values?"
    ]
  },
  {
    "id": "q236",
    "qNum": 236,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Collections",
      "TRICKY"
    ],
    "question": "Collection removal traps",
    "shortAnswer": "list.remove(int) removes by index; list.remove(Object) removes by content.",
    "detailedExplanation": "The List interface provides 'remove(int index)' and 'remove(Object o)'. If you have a list of integers, passing an integer might be interpreted as an index, causing errors. Furthermore, removing elements from a collection while iterating with a standard 'for-each' loop triggers a ConcurrentModificationException; always use an Iterator's 'remove()' or the 'Collection.removeIf()' method.",
    "codeSnippet": "Use Iterator or list.removeIf() to safely remove items while iterating.",
    "tip": "Always use 'removeIf' or an explicit Iterator when filtering collections while looping.",
    "commonMistake": "Passing a literal integer to remove(Object) in a List of Integers, which treats the value as an index instead of a value.",
    "followUps": [
      "What is the performance difference between ArrayList and LinkedList for removal?",
      "How does removeIf handle concurrent modifications in thread-safe collections?"
    ]
  },
  {
    "id": "q237",
    "qNum": 237,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Initialization",
      "TRICKY"
    ],
    "question": "Static and Instance initialization order",
    "shortAnswer": "Static blocks run once when the class loads. Instance blocks and constructors run per instance creation.",
    "detailedExplanation": "Initialization follows a strict sequence: static blocks/fields are executed once when the class is loaded, followed by instance blocks/fields and the constructor every time a new instance is created. Static initialization happens in the order they appear in the file, ensuring that the base class initializes before the subclass.",
    "codeSnippet": "Order: Static fields -> Static block -> Instance fields -> Instance block -> Constructor.",
    "tip": "Keep initialization logic simple; avoid calling methods that depend on uninitialized variables within static blocks.",
    "commonMistake": "Attempting to access instance variables from a static block, which results in a compilation error.",
    "followUps": [
      "What is the impact of static initialization failures on the application?",
      "How do static blocks affect class loading time?"
    ]
  },
  {
    "id": "q238",
    "qNum": 238,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Exception handling",
      "TRICKY"
    ],
    "question": "Exception in finally and try-with-resources",
    "shortAnswer": "Finally blocks can swallow exceptions if they return a value or throw a new exception.",
    "detailedExplanation": "If an exception is thrown in a 'try' block, and another exception is thrown or a return statement is executed in the 'finally' block, the original exception is suppressed and lost. Try-with-resources avoids this by using the 'suppressed exception' mechanism, which correctly captures and attaches secondary exceptions to the primary one.",
    "codeSnippet": "try {\n  throw new Exception();\n\n}\nfinally {\n  return 3;\n\n}\n// returns 3, exception is lost.",
    "tip": "Always use try-with-resources for closing auto-closeable resources to avoid swallowing exceptions.",
    "commonMistake": "Using a return statement inside a finally block, which silences any exceptions thrown in the try block.",
    "followUps": [
      "How do suppressed exceptions work in Java 7+?",
      "Is it possible to use try-with-resources for non-AutoCloseable objects?"
    ]
  },
  {
    "id": "q239",
    "qNum": 239,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Flow control",
      "TRICKY"
    ],
    "question": "Switch fall-through",
    "shortAnswer": "Switch cases fall through until a break is encountered. Java 14+ switch expressions avoid this.",
    "detailedExplanation": "In traditional switch statements, control flow 'falls through' from one case to the next if a break statement is omitted. Java 14 introduced switch expressions, which use arrow syntax (->) to execute only the code associated with the matching case, automatically preventing fall-through behavior.",
    "codeSnippet": "switch(val) {\n  case 1 -> System.out.println(\"One\");\ncase 2 -> System.out.println(\"Two\");\n\n}",
    "tip": "Prefer switch expressions (case ->) over standard switch statements to reduce bugs related to missing break statements.",
    "commonMistake": "Forgetting a break statement in a switch block, causing multiple case blocks to execute unexpectedly.",
    "followUps": [
      "How does the 'yield' keyword work in switch expressions?",
      "Can you switch on string objects in modern Java?"
    ]
  },
  {
    "id": "q240",
    "qNum": 240,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Arrays",
      "TRICKY"
    ],
    "question": "Array and generics traps",
    "shortAnswer": "Arrays are covariant and store runtime types. Collections use type erasure.",
    "detailedExplanation": "Arrays are covariant, meaning 'String[]' is a subtype of 'Object[]', and the JVM performs runtime type checks to ensure only Strings are inserted. Conversely, Java Generics use type erasure, meaning the type information (e.g., List<String>) is removed at runtime. Therefore, you can have arrays of primitives or types, but you cannot create arrays of generic types (e.g., new List<String>[10] is illegal).",
    "codeSnippet": "new String[2] as Object[] causes ArrayStoreException if assigning an Integer.",
    "tip": "Use Collections instead of arrays for type-safe, compile-time checked data structures.",
    "commonMistake": "Assuming Generics and Arrays behave with the same type safety; arrays provide runtime safety, while Generics provide compile-time safety.",
    "followUps": [
      "Why does Java disallow the creation of generic arrays?",
      "What is the benefit of using the List interface instead of an array?"
    ]
  },
  {
    "id": "q241",
    "qNum": 241,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Casting",
      "TRICKY"
    ],
    "question": "char, byte and Implicit casting",
    "shortAnswer": "Compound assignment operators (+=) perform an implicit cast. Primitives must be cast explicitly if narrowing.",
    "detailedExplanation": "Java automatically promotes smaller types (byte, short, char) to int during arithmetic operations. Compound assignment operators like += implicitly perform a narrowing cast back to the target type, whereas b = b + 1 requires an explicit cast because the right side is evaluated as an int.",
    "codeSnippet": "b = b + 1 is a compile error; b += 1 is valid.",
    "tip": "Always use compound assignment (+=, -=) when performing math on small primitive types to keep code concise and avoid casting boilerplate.",
    "commonMistake": "Assuming b = b + 1 is valid for bytes/shorts without considering that the result of the addition is promoted to a 32-bit integer.",
    "followUps": [
      "Why does Java promote small integers to 32-bit int during arithmetic?",
      "How does this behavior differ when working with the 'final' keyword?"
    ]
  },
  {
    "id": "q242",
    "qNum": 242,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Operators",
      "TRICKY"
    ],
    "question": "Short-circuit vs bitwise operators",
    "shortAnswer": "&& and || are short-circuiting; & and | evaluate both sides.",
    "detailedExplanation": "Logical short-circuit operators (&&, ||) evaluate the right operand only if the result is not determined by the left, preventing unnecessary computation or errors. Bitwise/Logical operators (&, |) always evaluate both operands regardless of the left side's value.",
    "codeSnippet": "s != null && s.length() > 0 is safe;\ns != null & s.length() > 0 throws NPE.",
    "tip": "Use short-circuit operators for conditional logic to improve performance and prevent NullPointerExceptions.",
    "commonMistake": "Using bitwise '&' instead of '&&' in conditional statements, which forces execution of all conditions and risks runtime exceptions.",
    "followUps": [
      "In what specific scenarios would you intentionally choose to use bitwise operators instead of short-circuiting ones?",
      "Does the use of short-circuiting affect the evaluation of side effects within method calls?"
    ]
  },
  {
    "id": "q243",
    "qNum": 243,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Collections",
      "TRICKY"
    ],
    "question": "HashSet, equals and hashCode",
    "shortAnswer": "If you override equals(), you MUST override hashCode(). Otherwise, objects end up in wrong buckets.",
    "detailedExplanation": "HashSet uses the hashCode() result to determine the bucket location for an object, and equals() to resolve collisions within that bucket. If hashCode() is not overridden to match equals(), two objects that are logically equal may be assigned to different buckets, preventing the Set from identifying them as duplicates.",
    "codeSnippet": "Set.add() relies on both hash calculation and equality comparison.",
    "tip": "Always use IDE-generated hashCode and equals methods to ensure consistency and compliance with the contract defined in the Object class.",
    "commonMistake": "Including mutable fields in the hashCode calculation, which causes an object's bucket location to change after it has been added to a HashSet, effectively losing the object.",
    "followUps": [
      "What is the contract between equals() and hashCode() as defined in the Java documentation?",
      "What are the performance implications of a poor hashCode implementation that returns the same value for every object?"
    ]
  },
  {
    "id": "q244",
    "qNum": 244,
    "chapterId": "ch18-tricky",
    "difficulty": "Intermediate",
    "tags": [
      "Multithreading",
      "TRICKY"
    ],
    "question": "Threads, loops and the missing volatile",
    "shortAnswer": "Without volatile, the JIT compiler may hoist the read of a variable out of a loop, leading to infinite loops.",
    "detailedExplanation": "The volatile keyword ensures that the thread reading a variable always sees the most recent write from any other thread by preventing the JIT compiler from caching the value in a local CPU register. Without it, a loop condition might read a stale value from a register, resulting in an infinite loop even after the variable has been updated in main memory.",
    "codeSnippet": "static volatile boolean stop = false;\n// volatile guarantees visibility.",
    "tip": "Use volatile for simple flag-based state changes between threads, but prefer Atomic variables or Locks for complex read-modify-write operations.",
    "commonMistake": "Believing that volatile makes non-atomic operations (like incrementing a counter) thread-safe; volatile only guarantees visibility, not atomicity.",
    "followUps": [
      "How does volatile relate to the Java Memory Model's happens-before relationship?",
      "Can you achieve thread safety for a counter using only volatile, and if not, why?"
    ]
  }
];
