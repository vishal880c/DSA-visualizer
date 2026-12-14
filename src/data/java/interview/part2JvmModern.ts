import type { JavaInterviewQuestion } from '../../../types/javaInterview';

export const JAVA_INTERVIEW_PART2: JavaInterviewQuestion[] = [
  {
    "id": "q63",
    "qNum": 63,
    "chapterId": "ch05-exceptions",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Draw the exception hierarchy. What is the difference between Error and Exception?",
    "shortAnswer": "Throwable has two children: Error (serious JVM issues, don't catch) and Exception (application issues, can recover). RuntimeException subclasses are unchecked.",
    "detailedExplanation": "Throwable is the base class with two branches: Error (serious issues like OutOfMemoryError, typically unrecoverable) and Exception (application-level issues). Checked exceptions (Exception subclasses) require explicit handling, while unchecked exceptions (RuntimeException) represent logic bugs and are not required to be caught.",
    "codeSnippet": "try { ... } catch (IOException e) { ... }",
    "tip": "Never catch Throwable or Error, as you cannot programmatically recover from JVM-level failures.",
    "commonMistake": "Catching Throwable or Error.",
    "followUps": [
      "Is StackOverflowError catchable?",
      "Which exception is thrown when a static initializer fails? (ExceptionInInitializerError)",
      "Difference between ClassNotFoundException and NoClassDefFoundError?"
    ]
  },
  {
    "id": "q64",
    "qNum": 64,
    "chapterId": "ch05-exceptions",
    "difficulty": "Beginner",
    "tags": [],
    "question": "Difference between throw and throws? And final vs finally in this context?",
    "shortAnswer": "throw raises an exception; throws declares it in the method signature.",
    "detailedExplanation": "throw is an executable statement used to raise an exception instance within a method body. throws is a declaration placed in the method signature to inform the compiler and callers that this method may propagate specific checked exceptions.",
    "codeSnippet": "throw new IOException(\"x\");\npublic void read() throws IOException {\n  \n}",
    "tip": "Always declare checked exceptions in the signature so callers know what to handle.",
    "commonMistake": "Confusing the two; one is for raising, the other for propagating.",
    "followUps": [
      "Can a method throw an exception without declaring it?",
      "What is the difference between final, finally, and finalize?"
    ]
  },
  {
    "id": "q65",
    "qNum": 65,
    "chapterId": "ch05-exceptions",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "Can finally be skipped? What happens if both try and finally return?",
    "shortAnswer": "finally always runs except on JVM exit, crash, or infinite loops. Returning in finally overrides the try block's result.",
    "detailedExplanation": "The finally block executes after the try and catch blocks, regardless of whether an exception occurred. However, if a return statement is present in both the try and the finally blocks, the one in finally will override the try return, and any exceptions in the try block will be discarded.",
    "codeSnippet": "try { return 1; } finally { return 2; } // Result is 2",
    "tip": "Avoid return statements inside finally blocks as they lead to confusing, non-intuitive code.",
    "commonMistake": "Returning from finally; it discards exceptions.",
    "followUps": [
      "Does finally run if System.exit(0) is called?",
      "How do try-with-resources blocks replace the need for finally in many cases?"
    ]
  },
  {
    "id": "q66",
    "qNum": 66,
    "chapterId": "ch05-exceptions",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is try-with-resources and why is it better than finally?",
    "shortAnswer": "Introduced in Java 7, it auto-closes any resource implementing AutoCloseable in REVERSE ORDER of creation, even on exception. It also fixes the 'suppressed exception' problem.",
    "detailedExplanation": "Old finally blocks were verbose and could mask real exceptions with close() failures. Try-with-resources ensures resources are closed automatically and correctly, preserving suppressed exceptions.",
    "codeSnippet": "try (BufferedReader br = Files.newBufferedReader(Path.of(\"data.txt\"))) {\n  br.readLine();\n\n}",
    "tip": "Difference between AutoCloseable (Java 7, general, can throw any Exception) and Closeable (Java 5, IO-specific, throws IOException, must be idempotent).",
    "followUps": [
      "Can you have try without catch?",
      "Order of execution when catch also returns?"
    ]
  },
  {
    "id": "q67",
    "qNum": 67,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you create a custom exception? Checked or unchecked?",
    "shortAnswer": "Unchecked (extends RuntimeException) for programming errors/business rules the caller cannot fix. Checked (extends Exception) for recoverable external failures.",
    "detailedExplanation": "Create custom exceptions by extending Exception (checked) or RuntimeException (unchecked). Use unchecked exceptions for programming errors or violations of business rules that cannot be handled locally; use checked exceptions for recoverable external conditions like file I/O or network timeouts. Always provide constructors that accept a message and a Throwable cause.",
    "codeSnippet": "public class MyException extends RuntimeException {\n  public MyException(String msg, Throwable cause) {\n  super(msg, cause);\n\n}\n\n}",
    "tip": "Checked if the caller can reasonably recover; unchecked if it indicates a bug or unrecoverable business violation. Always include the cause.",
    "commonMistake": "Catching Exception and calling printStackTrace() (swallows error and continues with corrupt state).",
    "followUps": [
      "When is it better to use a standard library exception instead of a custom one?",
      "Should custom exceptions be serialized?"
    ]
  },
  {
    "id": "q68",
    "qNum": 68,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is multi-catch and what are the ordering rules for catch blocks?",
    "shortAnswer": "Allows handling multiple unrelated exception types in a single block. The catch parameter is implicitly final.",
    "detailedExplanation": "Multi-catch allows handling multiple exception types in one block, provided they are not subclasses of each other. The catch variable is implicitly final and cannot be reassigned. Blocks must be ordered from most specific subclass to the most general superclass.",
    "codeSnippet": "catch (IOException | SQLException e) { log.error(e); }",
    "tip": "Use multi-catch to reduce code duplication when different exceptions are handled with the exact same logic.",
    "commonMistake": "Ordering catch blocks with the superclass before the subclass, which results in a compilation error.",
    "followUps": [
      "Why is the multi-catch parameter implicitly final?",
      "What is 'more precise rethrow' in Java 7?"
    ]
  },
  {
    "id": "q69",
    "qNum": 69,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is NullPointerException and how do you avoid it? What are helpful NPE messages?",
    "shortAnswer": "NPE occurs when dereferencing a null reference. Avoid via Objects.requireNonNull, Optional, constant-first equals, and never returning null collections. Java 14+ provides helpful messages.",
    "detailedExplanation": "A NullPointerException occurs when attempting to use a null reference as an object. Avoid it by using Optional for potential absent values, Objects.requireNonNull for parameter validation, and using constant-first comparisons like 'expected'.equals(actual). Modern Java versions provide detailed diagnostics specifying which field was null.",
    "codeSnippet": "Objects.requireNonNull(userId, \"userId must not be null\");\n\"ADMIN\".equals(role);",
    "tip": "Use Optional only as a return type to signal the absence of a value; avoid it as a field or parameter.",
    "commonMistake": "Using Optional as a field or method parameter (it is for return types only).",
    "followUps": [
      "How does Optional change API design?",
      "What are the performance implications of using Optional?"
    ]
  },
  {
    "id": "q70",
    "qNum": 70,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Can an overriding method throw a broader checked exception? Explain the rule.",
    "shortAnswer": "No. The overriding method can only throw the same exception or a narrower one (subclass). It cannot throw a broader exception or a new checked exception.",
    "detailedExplanation": "An overriding method cannot throw a broader checked exception because it violates the Liskov Substitution Principle. Existing client code expecting the parent class's behavior would not have a 'catch' block for the new, broader exception, leading to runtime failures if the subclass were injected.",
    "codeSnippet": "class P {\n  void m() throws IOException {\n  \n}\n\n}\nclass C extends P {\n  void m() throws FileNotFoundException {\n  \n}\n\n}",
    "tip": "Liskov substitution: code written against Parent only handles IOException. If a subclass could throw something broader, existing code would break.",
    "commonMistake": "Trying to throw a generic Exception in a subclass when the parent only declares specific checked exceptions.",
    "followUps": [
      "Does this rule apply to RuntimeExceptions?",
      "How does this constraint impact method overloading?"
    ]
  },
  {
    "id": "q71",
    "qNum": 71,
    "chapterId": "ch05-exceptions",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What is the difference between ClassNotFoundException and NoClassDefFoundError?",
    "shortAnswer": "ClassNotFoundException is a checked exception when a class is not found during dynamic loading. NoClassDefFoundError is an Error thrown when a class present at compile time is missing at runtime.",
    "detailedExplanation": "ClassNotFoundException is a checked exception thrown when an application attempts to load a class via string name (e.g., Class.forName) and it is missing. NoClassDefFoundError is an unchecked Error thrown by the JVM when a class that was available at compile-time cannot be found at runtime, often due to a failure in a static initializer.",
    "codeSnippet": "Class.forName(\"com.mysql.cj.jdbc.Driver\");\n// Throws ClassNotFoundException",
    "tip": "Mentioning that NoClassDefFoundError could be caused by a failed static initializer shows you have operated a Java service in production.",
    "commonMistake": "Confusing dynamic class loading errors (checked) with runtime class definition errors (unchecked).",
    "followUps": [
      "Can you recover from a NoClassDefFoundError?",
      "What role does the ClassLoader play in these two issues?"
    ]
  },
  {
    "id": "q72",
    "qNum": 72,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is exception chaining and why does getCause() matter?",
    "shortAnswer": "Exception chaining wraps a lower-level exception in a higher-level one while preserving the root cause. It is essential for debugging.",
    "detailedExplanation": "Exception chaining allows you to associate a low-level cause with a high-level exception, preserving the original stack trace. By passing the root cause into the exception constructor, you ensure that diagnostic information is not lost as the error bubbles up through various layers of the application.",
    "codeSnippet": "throw new DataAccessException(\"query failed for \" + sql, e);",
    "tip": "Always pass the original exception to the constructor of the new one to avoid 'swallowing' the root cause.",
    "commonMistake": "Losing the cause is the #1 reason production bugs take hours instead of minutes to diagnose.",
    "followUps": [
      "What is the difference between getCause() and getStackTrace()?",
      "Can you chain exceptions if the constructor doesn't accept a Throwable?"
    ]
  },
  {
    "id": "q73",
    "qNum": 73,
    "chapterId": "ch05-exceptions",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "How do you handle exceptions inside lambdas and streams?",
    "shortAnswer": "Standard functional interfaces don't allow checked exceptions. Either wrap in a try-catch block inside the lambda, or use a custom throwing functional interface.",
    "detailedExplanation": "Standard functional interfaces in Java do not support checked exceptions, which prevents direct use of code that throws checked exceptions inside a lambda. To handle this, you can either wrap the checked exception in a try-catch block to rethrow it as an unchecked one, or use a custom functional interface designed to allow thrown exceptions.",
    "codeSnippet": "paths.stream().map(p -> {\n  try {\n  return Files.readString(p);\n\n}\ncatch (IOException e) {\n  throw new UncheckedIOException(e);\n\n}\n\n}\n).toList();",
    "tip": "Use UncheckedIOException for IO operations or create a custom wrapper interface for business logic exceptions.",
    "commonMistake": "Using empty catch blocks or printing stack traces inside a lambda, which silences errors and breaks error propagation.",
    "followUps": [
      "How can you write a custom functional interface that throws checked exceptions?",
      "Why is UncheckedIOException preferred over RuntimeException in streaming contexts?"
    ]
  },
  {
    "id": "q74",
    "qNum": 74,
    "chapterId": "ch05-exceptions",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "What are the exception-handling best practices you follow?",
    "shortAnswer": "Fail fast, catch late, chain causes, use try-with-resources, log with context, and centralize translation.",
    "detailedExplanation": "Effective exception management follows the principle of catching exceptions only at the level where they can be meaningfully handled. Best practices include failing fast, avoiding generic catches (like catching Exception), utilizing try-with-resources for automatic resource cleanup, and centralizing error translation to maintain clean, readable code.",
    "codeSnippet": "@ExceptionHandler(ResourceNotFoundException.class) public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {\n  return new ResponseEntity<>(new ApiError(ex.getMessage()), HttpStatus.NOT_FOUND);\n\n}",
    "tip": "Always include relevant contextual information in your custom exception messages.",
    "commonMistake": "Using exceptions for control flow logic, which is computationally expensive and makes the code difficult to follow.",
    "followUps": [
      "When is it appropriate to use a custom unchecked exception?",
      "How does @ControllerAdvice help in centralizing error handling in Spring applications?"
    ]
  },
  {
    "id": "q75",
    "qNum": 75,
    "chapterId": "ch05-exceptions",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Predict the output - exception puzzles.",
    "shortAnswer": "Puzzle 1: A C, then exception propagates. Puzzle 2: 'Arithmetic' is caught. Puzzle 3: 'Finally i=2' then returns 1.",
    "detailedExplanation": "The JVM evaluates the return expression and stores the result in a temporary variable before entering the finally block. Even if the finally block modifies the local variable, the previously calculated return value remains unaffected and is returned after the finally block executes.",
    "codeSnippet": "try { return i; } finally { i = 2; } // returns original i",
    "tip": "The return expression is evaluated and stored before finally runs, so mutating the local afterwards has no effect.",
    "commonMistake": "Assuming that changes to variables in the finally block will influence the return value of a try-block.",
    "followUps": [
      "What happens if an exception is thrown in both the try block and the finally block?",
      "Can you return a value from within a finally block?"
    ]
  },
  {
    "id": "q76",
    "qNum": 76,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain the thread lifecycle with all states.",
    "shortAnswer": "Six states: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED. Java does not distinguish 'running' from 'ready'.",
    "detailedExplanation": "Java threads exist in one of six states defined by the Thread.State enum: NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, and TERMINATED. The JVM does not differentiate between 'ready' and 'running', merging both into the RUNNABLE state.",
    "codeSnippet": "Thread t = new Thread(() -> { ... }); t.start();",
    "tip": "Understand that BLOCKED signifies waiting for a monitor lock, while WAITING signifies waiting for an explicit signal or notification.",
    "commonMistake": "Saying there is a RUNNING state. There is not—the JVM merges ready and running into RUNNABLE.",
    "followUps": [
      "Difference between BLOCKED and WAITING?",
      "Can a thread be restarted after termination?",
      "What state is a thread in while waiting for I/O?"
    ]
  },
  {
    "id": "q77",
    "qNum": 77,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Thread vs Runnable vs Callable - which do you use and why?",
    "shortAnswer": "Runnable (Java 1.0) is for void tasks with no return value. Callable (Java 5) allows return values and checked exceptions. Avoid extending Thread.",
    "detailedExplanation": "Runnable is a functional interface for tasks that do not return a value, while Callable allows for return values and throwing checked exceptions. Extending the Thread class directly is discouraged because it tightly couples the task logic with the execution mechanism and limits object-oriented design due to single inheritance.",
    "codeSnippet": "ExecutorService pool = Executors.newFixedThreadPool(4);\nFuture<Integer> future = pool.submit(job);",
    "tip": "Always prefer Runnable/Callable over extending Thread. Java only allows one superclass, and this separates the task from the execution mechanism.",
    "commonMistake": "Calling t.run() instead of t.start(). run() executes on the current thread, creating no new thread.",
    "followUps": [
      "How do you cancel a submitted Callable task?",
      "What is the advantage of using Future over simply passing a callback?"
    ]
  },
  {
    "id": "q78",
    "qNum": 78,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is synchronized? Object lock vs class lock.",
    "shortAnswer": "synchronized acquires an object's intrinsic monitor lock, giving both mutual exclusion and a happens-before memory guarantee. An instance method locks 'this'; a static method locks the Class object — two different locks that do not block each other.",
    "detailedExplanation": "Synchronized guarantees mutual exclusion, visibility (cache flush), and ordering (no reordering across monitor boundary). JVM uses lock escalation: biased lock -> thin (CAS spin) lock -> heavyweight OS monitor.",
    "codeSnippet": "public class Counter {\n  private final Object lock = new Object();\npublic synchronized void inc() {\n  count++;\n\n}\npublic static synchronized void incTotal() {\n  total++;\n\n}\npublic void incBlock() {\n  synchronized(lock) {\n  count += computed;\n\n}\n\n}\n\n}",
    "tip": "JVM starts with a biased lock, escalates to a thin (CAS spin) lock and only then to a heavyweight OS monitor. Uncontended synchronized is therefore nearly free.",
    "commonMistake": "synchronized on a String literal or an Integer — these are pooled, so unrelated code can accidentally share your lock and deadlock. Always lock a private final Object.",
    "followUps": [
      "Can two threads run two different synchronized methods of the same object simultaneously? (No.)",
      "Can a synchronized and a non-synchronized method run concurrently on the same object? (Yes.)",
      "Is synchronized reentrant? (Yes.)",
      "Can a constructor be synchronized? (No — the object is not yet published.)"
    ]
  },
  {
    "id": "q79",
    "qNum": 79,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "What does volatile do? How is it different from synchronized?",
    "shortAnswer": "volatile guarantees visibility and prevents instruction reordering — every read comes from main memory and every write goes to main memory. It does NOT give atomicity, so count++ is still unsafe.",
    "detailedExplanation": "Comparison of volatile, synchronized, and AtomicInteger across Visibility, Atomicity, Blocking, Applicability, Cost, and Use Case.",
    "codeSnippet": "Correct volatile use: private volatile boolean running = true;\nSingleton use: private static volatile Singleton instance;\n... if (instance == null) {\n  synchronized(Singleton.class) {\n  if (instance == null) instance = new Singleton();\n\n}\n\n}",
    "tip": "Explain why double-checked locking needs volatile: new Singleton() is three steps (allocate, construct, assign) and the JVM may reorder assign before construct.",
    "commonMistake": "Using volatile for ++, which is a read-modify-write operation (three operations).",
    "followUps": [
      "Can volatile replace synchronized? (Only for single reads/writes.)",
      "Are long and double writes atomic? (Not guaranteed on 32-bit JVMs unless volatile.)",
      "What is the Java Memory Model happens-before relationship?"
    ]
  },
  {
    "id": "q80",
    "qNum": 80,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain wait(), notify() and notifyAll(). Why are they on Object?",
    "shortAnswer": "They coordinate threads through an object's monitor. wait() releases the lock and parks the thread; notify() wakes one waiter; notifyAll() wakes all. They live on Object because every object has a monitor, and they must be called while holding that monitor.",
    "detailedExplanation": "Comparison table between wait() and sleep(). wait() is for inter-thread communication, sleep() is for pausing the current thread.",
    "codeSnippet": "SharedBuffer example with put() and take() methods using synchronized, wait(), and notifyAll() inside while loops.",
    "tip": "notify() vs notifyALL(): notify() is cheaper but risks a 'lost wakeup' when waiters are waiting on different conditions. Use notifyALL() unless you can prove all waiters are interchangeable.",
    "commonMistake": "Using if instead of while around wait(). A spurious wakeup or another thread consuming the item first will let execution continue with a false condition.",
    "followUps": [
      "What is IllegalMonitorStateException?",
      "How does Condition.await()/signal() improve on wait/notify? (Multiple wait-sets per lock.)",
      "What is a spurious wakeup?"
    ]
  },
  {
    "id": "q81",
    "qNum": 81,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "What is a deadlock? How do you detect and prevent it? Write code that deadlocks.",
    "shortAnswer": "A deadlock is two or more threads each holding a lock the other needs, so none can proceed. It requires four conditions: mutual exclusion, hold-and-wait, no preemption, and circular wait. Break any one and the deadlock is impossible; the practical fix is GLOBAL LOCK ORDERING.",
    "detailedExplanation": "A deadlock occurs when two or more threads are permanently blocked, each waiting for a lock held by the other. This scenario typically arises from violating lock ordering, hold-and-wait, no-preemption, or circular-wait conditions.",
    "codeSnippet": "DeadlockDemo creates two threads grabbing LOCK_A then LOCK_B and vice-versa. Fixes: Global lock ordering by ID or tryLock with timeout.",
    "tip": "Enforce a global lock ordering or use Lock.tryLock() with a timeout to avoid indefinite blocking.",
    "commonMistake": "Assuming that a single lock cannot lead to deadlock (e.g., recursive locks without reentrancy).",
    "followUps": [
      "Name the four Coffman conditions.",
      "Can deadlock occur with a single lock? (Yes—with a non-reentrant lock, or a thread waiting on itself.)",
      "How would you find a deadlock in production?"
    ]
  },
  {
    "id": "q82",
    "qNum": 82,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is a race condition? Show one and fix it three ways.",
    "shortAnswer": "A race condition occurs when multiple threads access and modify shared data simultaneously, and the final outcome depends on the thread execution order.",
    "detailedExplanation": "A race condition arises when the correctness of a computation depends on the relative timing of interleaved thread operations. Using compound operations like 'read-modify-write' on shared state without synchronization leads to inconsistent data.",
    "codeSnippet": "Fix 1: synchronized method. Fix 2: AtomicInteger. Fix 3: LongAdder (for high contention).",
    "tip": "Knowing LongAdder (Java 8) beats AtomicLong under heavy contention — because it splits the counter into striped cells to avoid CAS retries — is a genuine senior differentiator.",
    "commonMistake": "Thinking that concurrent collection classes, like ConcurrentHashMap, guarantee the thread safety of compound operations like 'put-if-absent' without using the provided atomic methods.",
    "followUps": [
      "How does compare-and-swap (CAS) work internally?",
      "When would you choose a ReentrantLock over synchronized?"
    ]
  },
  {
    "id": "q83",
    "qNum": 83,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "What is ThreadLocal and where is it used? What is the danger?",
    "shortAnswer": "ThreadLocal gives each thread its own independent copy of a variable, removing the need for synchronisation. It is used for SimpleDateFormat, database connections, security context and correlation IDs. The danger is MEMORY LEAKS IN THREAD POOLS, because pooled threads never die.",
    "detailedExplanation": "ThreadLocal provides thread-confined variables, ensuring each thread has its own isolated instance. While useful for patterns like transaction context or security principals, it poses significant risk in thread pools where threads are reused, potentially leading to memory leaks if values are not explicitly removed.",
    "codeSnippet": "Usage: ThreadLocal.withInitial(() -> new SimpleDateFormat(\"yyyy-MM-dd\")). Remember to call .remove() in a finally block.",
    "tip": "Always call threadLocal.remove() in a finally block to ensure the entry is cleared when the task completes.",
    "commonMistake": "Forgetting remove() in a servlet or executor. The ThreadLocalMap entry survives the request, leaks the classloader in hot redeploys, and can eventually cause OutOfMemoryError: Metaspace.",
    "followUps": [
      "How does ThreadLocalMap implementation impact memory usage?",
      "What is the difference between ThreadLocal and InheritableThreadLocal?"
    ]
  },
  {
    "id": "q84",
    "qNum": 84,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is join(), yield(), sleep() and thread interruption?",
    "shortAnswer": "join() waits for a thread, yield() is a hint to the OS scheduler, sleep() pauses without releasing locks, interruption is a cooperative cancellation mechanism.",
    "detailedExplanation": "join() pauses the current thread until the target thread finishes, yield() provides a hint to the scheduler to favor other threads, and sleep() pauses execution without releasing locks. Interruption is the standard mechanism for requesting that a thread stop its work gracefully.",
    "codeSnippet": "Example of proper interrupt handling: try {\n  Thread.sleep(1000);\n\n}\ncatch (InterruptedException e) {\n  Thread.currentThread().interrupt();\nbreak;\n\n}",
    "tip": "stop(), suspend() and resume() are deprecated because they release locks abruptly, leaving objects in a corrupted state. Interruption is the sanctioned mechanism.",
    "commonMistake": "Swallowing InterruptedException with an empty catch. Catching it clears the interrupt flag, so the rest of the system never learns the thread was asked to stop.",
    "followUps": [
      "Why were stop() and suspend() deprecated?",
      "Can you interrupt a thread that is blocked in an I/O operation?"
    ]
  },
  {
    "id": "q85",
    "qNum": 85,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is a daemon thread?",
    "shortAnswer": "A background thread the JVM does not wait for. When only daemon threads remain, the JVM exits immediately — and their finally blocks do NOT run. The GC threads are the canonical example. You must call setDaemon(true) before start().",
    "detailedExplanation": "A daemon thread is a service-oriented thread that does not prevent the JVM from exiting. When only daemon threads remain, the JVM terminates immediately, causing daemon threads to stop abruptly without executing their finally blocks or performing cleanup operations.",
    "codeSnippet": "Thread cleaner = new Thread(this::periodicCleanup);\ncleaner.setDaemon(true);\ncleaner.start();",
    "tip": "Use daemon threads for background infrastructure tasks like garbage collection or log rotation, not for tasks involving critical resource management.",
    "commonMistake": "Assuming finally blocks or shutdown hooks will execute for daemon threads when the JVM shuts down.",
    "followUps": [
      "How do you determine if a thread is a daemon thread?",
      "Can you change a thread's daemon status after it has started?"
    ]
  },
  {
    "id": "q86",
    "qNum": 86,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Write the producer-consumer solution three ways.",
    "shortAnswer": "Solution 1: BlockingQueue (easiest/best). Solution 2: wait/notifyAll. Solution 3: ReentrantLock + Conditions.",
    "detailedExplanation": "The producer-consumer problem is best handled using a BlockingQueue, which abstracts away the synchronization and signaling logic. For custom implementations, one uses wait/notifyAll on shared object monitors or Condition objects with ReentrantLock for fine-grained control.",
    "codeSnippet": "ReentrantLock approach uses condition variables notFull and notEmpty to signal waiting threads specifically, avoiding the broad wakeups of notifyAll().",
    "tip": "Prefer BlockingQueue to implement high-level concurrency patterns to reduce the likelihood of subtle synchronization bugs.",
    "commonMistake": "Using notify() instead of notifyAll(), which can cause a thread to wake up without a task being available, leading to missed signals.",
    "followUps": [
      "Why is notifyAll() generally safer than notify()?",
      "Compare the performance of ReentrantLock versus synchronized in high-throughput scenarios."
    ]
  },
  {
    "id": "q87",
    "qNum": 87,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What is the Java Memory Model and happens-before?",
    "shortAnswer": "The JMM defines when a write by one thread becomes visible to another. HAPPENS-BEFORE is the ordering relation that provides that guarantee.",
    "detailedExplanation": "The Java Memory Model (JMM) specifies the rules for visibility and ordering between thread operations. The 'happens-before' relationship is a partial ordering that ensures that memory writes by one thread are visible to another thread when specific actions (like volatile writes or monitor releases) occur.",
    "codeSnippet": "private volatile boolean flag;\n// Write to 'flag' happens-before any subsequent read of 'flag'.",
    "tip": "Without a happens-before edge, there is no guarantee the other thread ever sees my write - not 'later', but possibly never.",
    "commonMistake": "Assuming that reading and writing non-volatile shared variables will be visible across threads without proper synchronization.",
    "followUps": [
      "How does the 'happens-before' rule apply to thread joining?",
      "Does a volatile write guarantee atomicity for non-primitive operations?"
    ]
  },
  {
    "id": "q88",
    "qNum": 88,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "How do you make a class thread-safe? List the strategies.",
    "shortAnswer": "Immutability, Confinement, Synchronisation, Atomics, Concurrent collections, and Delegation.",
    "detailedExplanation": "Thread safety is achieved through strategies like immutability (making objects unmodifiable), confinement (restricting access to a single thread), synchronization (using locks), and utilizing atomic classes or concurrent collections. These methods prevent data corruption during concurrent access.",
    "codeSnippet": "public final class ImmutablePoint { private final int x, y; ... }",
    "tip": "Immutability is the simplest and safest way to ensure thread safety as it eliminates the need for locks.",
    "commonMistake": "Believing that using a ConcurrentHashMap makes the whole class thread-safe. Each call is atomic, but if (map.containsKey(k)) map.put(k, v); is still a race.",
    "followUps": [
      "Explain the performance trade-offs of using immutable objects.",
      "How do you safely share a mutable object across threads?"
    ]
  },
  {
    "id": "q89",
    "qNum": 89,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "Process vs Thread",
    "shortAnswer": "",
    "detailedExplanation": "A process represents an independent execution environment with its own memory space, while a thread is a lightweight unit of execution within a process that shares memory resources. Modern Java introduces virtual threads, which provide a low-overhead, lightweight alternative to platform threads for high-concurrency applications.",
    "codeSnippet": "Thread.ofVirtual().start(() -> {\n  System.out.println(\"Running in a virtual thread\");\n\n}\n);",
    "tip": "Add Java 21 virtual threads: a platform thread maps 1:1 to an OS thread and costs ~1 MB; a virtual thread is a JVM-scheduled continuation costing a few hundred bytes.",
    "commonMistake": "Attempting to pool virtual threads; they are designed to be created on-demand due to their low memory footprint.",
    "followUps": [
      "What are the limitations of virtual threads?",
      "How do virtual threads affect thread-local usage?"
    ]
  },
  {
    "id": "q90",
    "qNum": 90,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "Why are Vector and Hashtable not enough for thread safety?",
    "shortAnswer": "",
    "detailedExplanation": "While Vector and Hashtable methods are individually synchronized, compound operations like 'check-then-act' (e.g., if-not-exists-then-put) are not atomic across multiple calls. Between the 'check' and the 'act', another thread can modify the collection, invalidating the previous check. Use ConcurrentHashMap or explicit locks for atomic complex operations.",
    "codeSnippet": "Map map = new ConcurrentHashMap();\nmap.computeIfAbsent(key, k -> newValue); // Atomic compound action",
    "tip": "This is the 'check-then-act' anti-pattern. Being able to name it and show the fix is worth more than listing collection differences.",
    "commonMistake": "Thinking that just because a class is 'thread-safe' (like Vector), using it prevents all race conditions.",
    "followUps": [
      "What is the difference between synchronized collections and concurrent collections?",
      "How does ConcurrentHashMap achieve thread safety without locking the entire map?"
    ]
  },
  {
    "id": "q91",
    "qNum": 91,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [
      "MODERN JAVA"
    ],
    "question": "What are virtual threads (Java 21)?",
    "shortAnswer": "Virtual threads are lightweight threads scheduled by the JVM rather than the OS. Blocking a virtual thread parks a continuation instead of an OS thread.",
    "detailedExplanation": "Virtual threads are lightweight, user-mode threads managed by the JVM rather than the OS kernel. When a virtual thread performs a blocking I/O operation, the JVM unmounts it from the underlying carrier thread, allowing that carrier to execute other tasks, and remounts it upon completion.",
    "codeSnippet": "try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    executor.submit(() -> System.out.println(\"Running in a virtual thread\"));\n}",
    "tip": "Virtual threads provide high throughput for I/O-bound applications, making thread-per-request models highly efficient again.",
    "commonMistake": "Pooling virtual threads. They are cheap and disposable - create one per task. Also avoid synchronized around blocking I/O.",
    "followUps": [
      "How do virtual threads differ from platform threads?",
      "Why is pinning a concern with virtual threads?"
    ]
  },
  {
    "id": "q92",
    "qNum": 92,
    "chapterId": "ch06-multithreading",
    "difficulty": "Advanced",
    "tags": [],
    "question": "Predict the output - threading puzzles.",
    "shortAnswer": "",
    "detailedExplanation": "Threading puzzles test the understanding of execution context and atomicity. Calling run() directly executes the code in the current thread instead of spawning a new one, and ++ is not atomic, leading to lost updates in multi-threaded increments.",
    "codeSnippet": "new Thread(runnable).start(); // Correct\nrunnable.run(); // Executes on current thread, not a new one",
    "tip": "Always remember that start() initializes the new call stack, while run() is just a standard method call.",
    "commonMistake": "Assuming increment operations are atomic because they look like one line of code.",
    "followUps": [
      "What happens if an exception is thrown inside a thread's run() method?",
      "How can you ensure the visibility of a shared variable modified by multiple threads?"
    ]
  },
  {
    "id": "q93",
    "qNum": 93,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain the JVM memory structure - heap, stack, metaspace.",
    "shortAnswer": "Each thread gets its own stack (frames, local variables, references) and PC register. All threads share the heap (objects), metaspace (class metadata), and code cache.",
    "detailedExplanation": "The JVM memory is divided into Thread Stacks, which store local variables and call frames, and the Heap, which stores all objects. Metaspace stores class metadata and is located in native memory, not the heap.",
    "codeSnippet": "void method() {\n    int stackPrimitive = 1; // Stack\n    Object heapObject = new Object(); // Ref on stack, object on heap\n}",
    "tip": "Primitive local variables live on the stack; primitive fields live inside the object on the heap. References are on the stack, objects are always on the heap.",
    "commonMistake": "Confusing Metaspace with PermGen (which was removed) or assuming all objects are created on the stack.",
    "followUps": [
      "What is the difference between StackOverflowError and OutOfMemoryError?",
      "How do the stack and heap interact during object instantiation?"
    ]
  },
  {
    "id": "q94",
    "qNum": 94,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "How does garbage collection work? Explain minor vs major GC.",
    "shortAnswer": "GC uses MARK-SWEEP-COMPACT starting from GC roots. It relies on the weak generational hypothesis.",
    "detailedExplanation": "Garbage collection uses a reachability algorithm starting from GC roots. Minor GC focuses on the Young Generation using a fast copying collector, while Major/Full GC handles the Old Generation, which is more expensive and often causes 'stop-the-world' pauses.",
    "codeSnippet": "// No code needed; conceptual process: Mark -> Sweep -> Compact",
    "tip": "Say 'stop-the-world' and 'GC roots' explicitly.",
    "commonMistake": "Saying System.gc() 'runs the garbage collector'. It is only a request.",
    "followUps": [
      "What are the GC roots in Java?",
      "How does the generational hypothesis improve GC performance?"
    ]
  },
  {
    "id": "q95",
    "qNum": 95,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Compare the garbage collectors: Serial, Parallel, CMS, G1, ZGC.",
    "shortAnswer": "",
    "detailedExplanation": "Serial GC is for single-threaded environments; Parallel GC maximizes throughput; CMS (deprecated) focuses on low latency; G1GC balances throughput and latency by partitioning the heap; ZGC is designed for sub-millisecond pauses on massive heaps.",
    "codeSnippet": "-XX:+UseG1GC // Default collector flag",
    "tip": "G1 is the default since Java 9 - it divides the heap into ~2048 regions and collects the ones with the most garbage first.",
    "commonMistake": "Assuming there is a 'one-size-fits-all' garbage collector for every application type.",
    "followUps": [
      "When would you choose ZGC over G1GC?",
      "What criteria influence the selection of a JVM garbage collector?"
    ]
  },
  {
    "id": "q96",
    "qNum": 96,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What causes a memory leak in Java if there is a garbage collector?",
    "shortAnswer": "A Java memory leak is an UNINTENTIONAL REFERENCE - objects no longer needed are still reachable from a GC root.",
    "detailedExplanation": "A memory leak in Java occurs when objects are no longer needed but are still referenced by long-lived structures like static collections, unclosed resources, or ThreadLocals. Because these objects remain reachable from GC roots, the garbage collector cannot reclaim their memory.",
    "codeSnippet": "public static List cache = new ArrayList();\n// Static collection never cleared causes leak",
    "tip": "Tell it as a story: Our old gen kept climbing after every full GC. We replaced a static HashMap with a Caffeine cache.",
    "commonMistake": "Assuming that Java is immune to memory leaks just because it has a Garbage Collector.",
    "followUps": [
      "How do you identify a memory leak in a running production system?",
      "Why does a ThreadLocal without remove() cause a memory leak?"
    ]
  },
  {
    "id": "q97",
    "qNum": 97,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Explain strong, soft, weak and phantom references.",
    "shortAnswer": "Strong: never collected if reachable. Soft: collected only when memory is low. Weak: at next GC. Phantom: after finalization.",
    "detailedExplanation": "References determine how the GC handles an object. Strong references prevent collection; Soft references are cleared under memory pressure; Weak references are cleared during the next GC; Phantom references allow cleanup tracking after finalization.",
    "codeSnippet": "SoftReference, WeakReference usage examples.",
    "tip": "Use WeakReferences for caches to allow GC to reclaim memory when needed.",
    "commonMistake": "Using SoftReference for caching large objects when a proper cache library (like Caffeine) is more efficient.",
    "followUps": [
      "What is the practical application of a WeakHashMap?",
      "How are ReferenceQueues used in conjunction with references?"
    ]
  },
  {
    "id": "q98",
    "qNum": 98,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What are the different OutOfMemoryError types and how do you fix each?",
    "shortAnswer": "",
    "detailedExplanation": "OOM errors indicate different resource exhausts: 'Java heap space' is lack of heap, 'Metaspace' is lack of native memory for class definitions, and 'Unable to create new native thread' means OS limits on threads are reached.",
    "codeSnippet": "-XX:+HeapDumpOnOutOfMemoryError // Essential for debugging",
    "tip": "Always run production with -XX:+HeapDumpOnOutOfMemoryError.",
    "commonMistake": "Ignoring the specific error message and blindly increasing the -Xmx heap size.",
    "followUps": [
      "How do you analyze a heap dump file?",
      "What does 'GC overhead limit exceeded' mean?"
    ]
  },
  {
    "id": "q99",
    "qNum": 99,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is StackOverflowError and how do you avoid it?",
    "shortAnswer": "",
    "detailedExplanation": "StackOverflowError occurs when the thread stack limit is exceeded, typically due to infinite recursion. Java lacks tail-call optimization, so deep recursion consumes stack space linearly.",
    "codeSnippet": "static int bad(int n) { return bad(n - 1); }",
    "tip": "Typical stack depth is 10,000-20,000 frames on a 512 KB-1 MB stack.",
    "commonMistake": "Attempting to solve recursion issues simply by increasing -Xss, which only delays the crash.",
    "followUps": [
      "How can you refactor recursive algorithms into iterative ones?",
      "What is the relationship between stack size and thread limits?"
    ]
  },
  {
    "id": "q100",
    "qNum": 100,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Which JVM flags do you actually use in production?",
    "shortAnswer": "",
    "detailedExplanation": "Production JVM tuning should focus on predictable behavior and diagnostics. Flags like -Xms/-Xmx ensure stable memory allocation, while diagnostic flags like -XX:+HeapDumpOnOutOfMemoryError are crucial for post-mortem analysis in containerized environments.",
    "codeSnippet": "-Xms2g -Xmx2g -Xss512k -XX:MaxRAMPercentage=75.0",
    "tip": "MaxRAMPercentage is the modern, container-correct answer.",
    "commonMistake": "Setting -Xmx to 100% of the container memory, which causes the container to get killed by the OOM killer when the JVM uses native memory.",
    "followUps": [
      "How does -XX:MaxRAMPercentage handle container memory limits?",
      "What is the impact of -Xss on total memory usage in high-concurrency apps?"
    ]
  },
  {
    "id": "q101",
    "qNum": 101,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is the difference between -Xms, -Xmx, -Xmn and -Xss?",
    "shortAnswer": "",
    "detailedExplanation": "-Xms sets the initial heap, -Xmx sets the maximum, -Xmn sets the young generation size, and -Xss defines the stack size per thread. Properly balancing these is key to reducing GC frequency and preventing stack overflows.",
    "codeSnippet": "java -Xms512m -Xmx4g -Xmn1g -Xss256k -jar app.jar",
    "tip": "For most web apps, -Xms and -Xmx should be set to the same value to prevent heap resizing overhead.",
    "commonMistake": "Setting -Xmx equal to the whole container limit; leave headroom for JVM structures.",
    "followUps": [
      "How do you determine the optimal -Xmn value?",
      "What happens if -Xss is set too low?"
    ]
  },
  {
    "id": "q102",
    "qNum": 102,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "How would you debug high CPU usage in a Java application?",
    "shortAnswer": "",
    "detailedExplanation": "To debug high CPU, identify the process, find the thread consuming most CPU via 'top', convert that thread ID to hexadecimal, and use 'jstack' to examine the specific stack trace of that thread to pinpoint the problematic method.",
    "codeSnippet": "top -H -p <pid>",
    "tip": "The 'top -H -> hex -> jstack' sequence is a well-known 'have you actually done this?' test.",
    "commonMistake": "Taking a full jstack dump and scrolling through it manually instead of filtering by thread ID.",
    "followUps": [
      "How does async-profiler simplify this process?",
      "What are common causes of high CPU in Java besides infinite loops?"
    ]
  },
  {
    "id": "q103",
    "qNum": 103,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [],
    "question": "When is an object eligible for garbage collection?",
    "shortAnswer": "",
    "detailedExplanation": "An object is eligible for GC when it is no longer reachable from any GC root (thread stacks, static variables, JNI references). Circular references ('islands of isolation') are automatically collected because they are not reachable from outside the isolated group.",
    "codeSnippet": "a.next = b; b.next = a; a = null; b = null; // both collected",
    "tip": "Java's reachability analysis is much more robust than older reference counting methods.",
    "commonMistake": "Thinking you must explicitly set variables to null to help the GC; letting variables go out of scope is usually enough.",
    "followUps": [
      "How does the JVM handle inter-generational references during GC?",
      "Are there cases where an object should be explicitly nulled?"
    ]
  },
  {
    "id": "q104",
    "qNum": 104,
    "chapterId": "ch07-memory",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is finalize() and what replaced it?",
    "shortAnswer": "A GC callback with no timing guarantees, deprecated in Java 9, removed in 18.",
    "detailedExplanation": "The finalize() method is a deprecated mechanism for object cleanup that is unreliable, causes performance issues, and provides no timing guarantees. It has been replaced by try-with-resources for deterministic closing of streams/handles and the java.lang.ref.Cleaner API for managing native resources.",
    "codeSnippet": "this.cleanable = CLEANER.register(this, new CleanupTask(handle));",
    "tip": "Avoid finalize() entirely; focus on the AutoCloseable interface.",
    "commonMistake": "Relying on finalize() for critical resource management like file or socket closing.",
    "followUps": [
      "How does java.lang.ref.Cleaner differ from finalize()?",
      "What are the benefits of the AutoCloseable interface?"
    ]
  },
  {
    "id": "q105",
    "qNum": 105,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain the JVM architecture end to end.",
    "shortAnswer": "",
    "detailedExplanation": "The JVM architecture encompasses the Class Loader Subsystem, which loads classes, and the Runtime Data Areas (Method Area, Heap, Stacks, PC, Native Stack) where memory is managed. The Execution Engine handles bytecode via the Interpreter and JIT compiler while managing Garbage Collection. Finally, the Native Method Interface links to underlying system libraries.",
    "codeSnippet": "JVM flow: .java source -> Javac -> .class bytecode -> Class Loader -> Memory Area -> Execution Engine (JIT/GC) -> Native Code.",
    "tip": "Draw this on the whiteboard; four boxes, four sentences.",
    "commonMistake": "Confusing the Stack (per-thread) with the Heap (shared) in terms of object allocation.",
    "followUps": [
      "What is the difference between the PermGen and Metaspace?",
      "How does the JVM handle thread-local storage?"
    ]
  },
  {
    "id": "q106",
    "qNum": 106,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What are the class loaders and the parent delegation model?",
    "shortAnswer": "Three built-in loaders: Bootstrap, Platform, and Application/System.",
    "detailedExplanation": "The Parent Delegation Model requires a class loader to first delegate loading to its parent before attempting to load a class itself. This hierarchy ensures core Java API classes are loaded only once by the Bootstrap loader, preventing malicious code from overriding standard classes like String.",
    "codeSnippet": "Class identity = fully qualified name + the class loader that loaded it.",
    "tip": "Explain that 'Class Identity' prevents conflicts when different versions of a library are loaded in the same JVM.",
    "commonMistake": "Thinking the Bootstrap loader is written in Java; it is actually implemented in native code.",
    "followUps": [
      "How do you break the delegation model?",
      "What happens if you try to define your own class in the java.* package?"
    ]
  },
  {
    "id": "q107",
    "qNum": 107,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What are the phases of class loading?",
    "shortAnswer": "",
    "detailedExplanation": "Class loading follows three major steps: Loading (reading binary data), Linking (verification of bytecode, memory preparation for static fields, and resolution of symbolic references), and Initialization (executing static blocks and assigning static field values). This process ensures type safety and consistency before any code is executed.",
    "codeSnippet": "Initialization is LAZY - triggered by new, static method call, or static field access.",
    "tip": "Clarify that 'Verification' happens before 'Initialization' to prevent illegal access.",
    "commonMistake": "Assuming classes are loaded and initialized when the application starts; they are loaded on-demand.",
    "followUps": [
      "What is the difference between symbolic and direct references?",
      "Can static blocks be triggered by reflection?"
    ]
  },
  {
    "id": "q108",
    "qNum": 108,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is JIT compilation? Explain C1, C2 and tiered compilation.",
    "shortAnswer": "JVM profiles hot methods and compiles them to native code via JIT.",
    "detailedExplanation": "JIT compilation improves performance by converting bytecode into native machine code at runtime. Tiered compilation uses C1 (Client) for quick startup and limited optimization, and C2 (Server) for long-running processes requiring aggressive optimization like method inlining and loop unrolling.",
    "codeSnippet": "-XX:+PrintCompilation",
    "tip": "Explains JVM 'warm-up' - the first few thousand requests are slow.",
    "commonMistake": "Assuming all code is interpreted; most hot code is eventually compiled to native machine code.",
    "followUps": [
      "What is Escape Analysis and how does it help?",
      "When does the JVM perform deoptimization?"
    ]
  },
  {
    "id": "q109",
    "qNum": 109,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is bytecode? How do you read it?",
    "shortAnswer": "Java is a STACK machine; everything flows through an operand stack.",
    "detailedExplanation": "Bytecode is an instruction set for the Java Virtual Machine, acting as an abstraction layer between Java source and hardware. Because the JVM is a stack-based machine, instructions like 'iload' push values onto an operand stack, while 'iadd' pops the top two, performs addition, and pushes the result back.",
    "codeSnippet": "0: iload_1; 1: iload_2; 2: iadd; 3: ireturn",
    "tip": "Mention that lambdas compile to invokedynamic + LambdaMetafactory.",
    "commonMistake": "Confusing bytecode instructions with actual assembly instructions for a CPU.",
    "followUps": [
      "Why did Java choose a stack-based architecture over a register-based one?",
      "What does 'invokedynamic' offer over 'invokevirtual'?"
    ]
  },
  {
    "id": "q110",
    "qNum": 110,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is reflection? What are its costs?",
    "shortAnswer": "",
    "detailedExplanation": "Reflection allows inspecting or modifying the behavior of classes, methods, and fields at runtime. While powerful for frameworks like Spring, it incurs significant performance costs because it bypasses compile-time checks and prevents various compiler optimizations like inlining.",
    "codeSnippet": "m.setAccessible(true); // bypassed private",
    "tip": "Always suggest using modern alternatives like MethodHandles if performance is a critical concern.",
    "commonMistake": "Using reflection as a primary design choice rather than a last-resort tool.",
    "followUps": [
      "How does reflection impact security managers?",
      "Is reflection faster in modern Java versions (e.g., 17+)?"
    ]
  },
  {
    "id": "q111",
    "qNum": 111,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is the difference between Class.forName() and ClassLoader.loadClass()?",
    "shortAnswer": "Class.forName() loads AND initializes; loadClass() loads but does NOT initialize.",
    "detailedExplanation": "Class.forName() loads a class and triggers its static initialization block. In contrast, ClassLoader.loadClass() only loads the class definition without executing static initializers, which is useful when deferred execution is required.",
    "codeSnippet": "Class.forName(\"X\", false, loader);\n// explicit: load without initializing",
    "tip": "JDBC 4.0 ServiceLoader mechanism means explicit registration is mostly unneeded.",
    "commonMistake": "Assuming all class loading mechanisms trigger the same initialization behavior.",
    "followUps": [
      "How does this relate to the 'Lazy Initialization' singleton pattern?",
      "What does 'ClassNotFoundException' mean versus 'NoClassDefFoundError'?"
    ]
  },
  {
    "id": "q112",
    "qNum": 112,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [
      "MODERN JAVA"
    ],
    "question": "What is the Java Module System (JPMS)?",
    "shortAnswer": "",
    "detailedExplanation": "JPMS provides strong encapsulation by controlling which packages are visible to other modules, reducing the attack surface. It improves configuration reliability by declaring dependencies explicitly and allows for custom, lightweight runtime images using the 'jlink' tool.",
    "codeSnippet": "module com.app.orders {\n  requires java.sql;\nexports com.app.orders.api;\n\n}",
    "tip": "Frame JPMS as a tool for creating cleaner, more modular architectures and smaller Docker deployments.",
    "commonMistake": "Trying to refactor a massive legacy project to JPMS all at once instead of using 'unnamed modules'.",
    "followUps": [
      "How do modules interact with the classpath?",
      "What are 'open modules' in the context of reflection?"
    ]
  },
  {
    "id": "q113",
    "qNum": 113,
    "chapterId": "ch08-jvm",
    "difficulty": "Advanced",
    "tags": [],
    "question": "Why is System.out.println slow, and what is the code cache?",
    "shortAnswer": "System.out is a synchronized PrintStream that auto-flushes; every call is a synchronized syscall.",
    "detailedExplanation": "System.out.println is slow because it is a synchronized PrintStream that performs auto-flushing on every newline, causing costly context switches to the OS. The Code Cache is a dedicated memory region for storing JIT-compiled native code; if it fills up, the JVM stops compiling code and defaults back to the slower interpreter.",
    "codeSnippet": "log.debug(\"id={}\", id); // use placeholders, not concatenation",
    "tip": "Remind interviewers that string concatenation in logging happens before the log-level check.",
    "commonMistake": "String-concatenating log messages builds the string even when debug is disabled.",
    "followUps": [
      "How can you monitor the size of the Code Cache?",
      "What happens if the Code Cache size limit is reached?"
    ]
  },
  {
    "id": "q114",
    "qNum": 114,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What are the major Java 8 features?",
    "shortAnswer": "Lambda expressions, Stream API, Functional Interfaces, method references, default/static interface methods, Optional, java.time, CompletableFuture, Metaspace.",
    "detailedExplanation": "Java 8 introduced functional programming paradigms with Lambda expressions and the Stream API, enabling concise data processing. It also included Optional to reduce NullPointerExceptions, the java.time package for modern date handling, and default methods in interfaces to allow API evolution without breaking implementations.",
    "codeSnippet": "List<String> result = list.stream().filter(s -> s.startsWith(\"A\")).collect(Collectors.toList());",
    "tip": "Group features by 'Functional', 'API/Quality of Life', and 'Infrastructure'.",
    "commonMistake": "Ignoring the power of default methods in interface design.",
    "followUps": [
      "How do default interface methods handle diamond inheritance conflicts?",
      "What is the underlying implementation of CompletableFuture?"
    ]
  },
  {
    "id": "q115",
    "qNum": 115,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is a lambda expression? How is it different from an anonymous class?",
    "shortAnswer": "A lambda is a concise implementation of a functional interface—a single abstract method—written as (params) -> body. Unlike an anonymous class it generates no extra class file (it uses invokedynamic), and its this refers to the ENCLOSING instance, not to the lambda itself.",
    "detailedExplanation": "A table compares Lambda vs Anonymous class across aspects: Bytecode (invokedynamic vs Outer$1.class), 'this' reference (enclosing vs anonymous object), state (no fields vs yes), target type (functional interface vs any), and verbosity (1 line vs 5+).",
    "codeSnippet": "Comparator<String> c1 = (a, b) -> a.length() - b.length();\n// Lambda usage with variables captured as effectively final",
    "tip": "Why must captured variables be effectively final? Because the lambda may outlive the method's stack frame, so the value is copied. Allowing mutation would create two divergent copies and break thread safety.",
    "followUps": [
      "Can a lambda access instance fields and mutate them?",
      "Can a lambda throw a checked exception?",
      "Can a lambda be recursive?"
    ]
  },
  {
    "id": "q116",
    "qNum": 116,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is a functional interface? Name the built-in ones.",
    "shortAnswer": "An Interface with exactly one abstract method, so it can be the target type of a lambda. @FunctionalInterface makes the compiler enforce that. Default, static and Object methods do not count towards the single-method rule.",
    "detailedExplanation": "A functional interface defines exactly one abstract method, acting as a contract for lambda expressions. Common built-in interfaces include Function (transform), Predicate (test), Consumer (consume), and Supplier (provide). Default or static methods do not count toward the single abstract method limit.",
    "codeSnippet": "Composition examples showing Predicate chaining (and/or/negate) and Function chaining (andThen/compose).",
    "tip": "Know the difference between andThen (this -> then other) and compose (other -> then this). It is a favourite one-line follow-up.",
    "commonMistake": "Overloading functional interfaces, which makes lambda inference ambiguous.",
    "followUps": [
      "What is the significance of the @FunctionalInterface annotation?",
      "Can a lambda access local variables outside its scope?"
    ]
  },
  {
    "id": "q117",
    "qNum": 117,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is the Stream API? Intermediate vs terminal operations.",
    "shortAnswer": "A stream is a pipeline for processing a sequence of elements — it does not store data and does not modify the source. INTERMEDIATE operations (map, filter, sorted) are LAZY and return a new stream; TERMINAL operations (collect, forEach, reduce) trigger execution and consume the stream.",
    "detailedExplanation": "Streams represent a pipeline of data operations that are non-mutating and lazily evaluated. Intermediate operations like filter() and map() are lazy and return new streams, while terminal operations like collect() or forEach() trigger the actual computation and close the stream.",
    "codeSnippet": "Examples of stream laziness (nothing prints without terminal operation) and stream consumption (throws IllegalStateException if reused).",
    "tip": "Stream intermediate operations are lazy and terminal operations are eager.",
    "commonMistake": "Using peek() for real logic. It is documented as a debugging aid and may be skipped by the JVM.",
    "followUps": [
      "How does short-circuiting work in streams?",
      "Can you reuse a stream after a terminal operation?"
    ]
  },
  {
    "id": "q118",
    "qNum": 118,
    "chapterId": "ch09-modern-java",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "Write the stream operations interviewers actually ask for.",
    "shortAnswer": "Various complex stream operations including grouping, counting, finding max, averaging, partitioning, joining, and statistics.",
    "detailedExplanation": "Stream collectors facilitate advanced data aggregation. Common patterns include groupingBy for partitioning data into maps, flatMap for flattening structures, and reduction for summarizing values. Mastering these allows for the replacement of complex nested loops with readable, declarative code.",
    "codeSnippet": "staff.stream().collect(Collectors.groupingBy(Employee::dept));",
    "tip": "Items 1, 3, 7 and 11 are the four most frequently asked stream tasks in real interviews. Practice writing them without an IDE.",
    "commonMistake": "Attempting to perform stream operations on null collections without checking first.",
    "followUps": [
      "How do you implement a custom collector?",
      "What is the performance difference between parallel and sequential streams?"
    ]
  },
  {
    "id": "q119",
    "qNum": 119,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between map() and flatMap()?",
    "shortAnswer": "map() is one-to-one — it transforms each element and keeps the same count. flatMap() is one-to-many — each element becomes a stream, and all those streams are flattened into one.",
    "detailedExplanation": "The map() operation transforms each individual element in a stream (1-to-1). The flatMap() operation transforms each element into a stream of elements and then flattens all those sub-streams into a single continuous stream (1-to-many).",
    "codeSnippet": "nested.stream().map(List::size);\n// [2, 2, 1] vs nested.stream().flatMap(List::stream);\n// [1, 2, 3, 4, 5]",
    "tip": "Think of flatMap as 'extracting and merging' nested data into a flat list.",
    "commonMistake": "Trying to use map() when the result contains multiple items per input item.",
    "followUps": [
      "When is flatMap essential for data processing?",
      "What is the impact of flatMap on performance for very large nested collections?"
    ]
  },
  {
    "id": "q120",
    "qNum": 120,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is Optional? How should it be used correctly?",
    "shortAnswer": "Optional is a container that may or may not hold a value. Its purpose is to make 'this may be absent' explicit in a return type, so callers cannot forget the empty case. It is not a general-purpose null replacement.",
    "detailedExplanation": "Optional is a wrapper for nullable values designed to signify the possibility of absence explicitly. It should be used as a return type to force the caller to handle empty states, rather than as a field or method parameter.",
    "codeSnippet": "x = opt.orElse(expensiveDefault());\n// always evaluated vs y = opt.orElseGet(() -> expensiveDefault());\n// lazy",
    "tip": "orElse vs orElseGet is asked constantly. orElse takes a value and always evaluates it; orElseGet takes a Supplier and is lazy.",
    "commonMistake": "Using Optional.get() without checking isPresent(), which defeats the purpose and can throw an exception.",
    "followUps": [
      "Why is it discouraged to use Optional as a class field?",
      "How does Optional interact with functional streams?"
    ]
  },
  {
    "id": "q121",
    "qNum": 121,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What are method references? What are the four kinds?",
    "shortAnswer": "1. Static method (ClassName::staticMethod), 2. Instance method of a particular object (instance::method), 3. Instance method of an arbitrary object of a type (ClassName::instanceMethod), 4. Constructor reference (ClassName::new).",
    "detailedExplanation": "Method references provide a shorthand for lambda expressions that call an existing method. For 'instance method of an arbitrary object' (ClassName::method), the first argument of the functional interface becomes the receiver of the method call, allowing for concise syntax like String::length instead of s -> s.length().",
    "codeSnippet": "Function<String, Integer> len = String::length;\n// Kind 3: Arbitrary object instance method",
    "tip": "Kind 3 is the one candidates confuse. In String::length, the stream element becomes the receiver.",
    "commonMistake": "Assuming all method references can replace any lambda, forgetting that the parameter signatures must strictly match.",
    "followUps": [
      "When would a constructor reference be preferred over a lambda?",
      "Can a method reference refer to an overloaded method?"
    ]
  },
  {
    "id": "q122",
    "qNum": 122,
    "chapterId": "ch09-modern-java",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "When should you use a parallel stream — and when must you not?",
    "shortAnswer": "Parallel streams split work across the common ForkJoinPool. Use them only for large datasets, CPU-bound stateless operations, and easily splittable sources. Avoid for small collections, I/O-bound work, or shared mutable state.",
    "detailedExplanation": "Parallel streams use the common ForkJoinPool to process data in parallel, which is only beneficial when the cost of splitting and merging the task is offset by significant processing time on large datasets. They must be avoided when operations are I/O-bound or require thread-safety for shared mutable state, as race conditions will occur.",
    "codeSnippet": "list.parallelStream().filter(x -> isComplex(x)).collect(Collectors.toList());",
    "tip": "Only use parallel streams for CPU-intensive tasks on large collections; I/O operations will block the common pool and degrade overall system performance.",
    "commonMistake": "Adding .parallel() to 'make it faster'. For small lists it is reliably slower.",
    "followUps": [
      "How do you provide a custom ForkJoinPool to a parallel stream?",
      "Why is shared mutable state dangerous in parallel streams?"
    ]
  },
  {
    "id": "q123",
    "qNum": 123,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between Collection.stream(), forEach and a for loop?",
    "shortAnswer": "for/for-each is imperative, handles breaking early, and allows local mutations. Stream is declarative, optimized for complex pipelines, and prefers immutability.",
    "detailedExplanation": "Imperative loops offer full control via break, continue, and side-effecting mutations, making them ideal for simple iteration or logic requiring early exit. Streams use a declarative style suitable for functional data transformations where the focus is on the 'what' rather than the 'how'.",
    "codeSnippet": "for (int i : list) { if (i > 10) break; } // Imperative with early exit\nlist.stream().filter(i -> i > 10).toList(); // Declarative pipeline",
    "tip": "Do not claim streams are always better. The honest answer is: streams for transformation pipelines, plain loops for simple iteration or when I need break/continue and mutable accumulators.",
    "commonMistake": "Overusing streams for simple logic where a standard for-each loop is more readable and performant.",
    "followUps": [
      "How do you achieve an early 'break' in a Stream pipeline?",
      "What are the performance implications of creating Stream objects?"
    ]
  },
  {
    "id": "q124",
    "qNum": 124,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is reduce() and what are its three forms?",
    "shortAnswer": "reduce() performs a reduction on elements using an associative accumulation function. Three forms: 1. Accumulator only (returns Optional), 2. Identity + Accumulator, 3. Identity + Accumulator + Combiner (for parallel).",
    "detailedExplanation": "The reduce operation combines elements of a stream into a single result using an associative accumulation function. It comes in three forms: one that returns an Optional (no identity), one with an identity value, and one that includes a combiner function to merge partial results during parallel processing.",
    "codeSnippet": "Integer sum = list.stream().reduce(0, Integer::sum);",
    "tip": "Use the combiner in the third form only if you are processing the stream in parallel; otherwise, it is ignored by sequential execution.",
    "commonMistake": "The identity must be a true identity element f(identity, x) == x and the accumulator must be associative.",
    "followUps": [
      "When would you prefer collect() over reduce()?",
      "Why does the first form of reduce return an Optional?"
    ]
  },
  {
    "id": "q125",
    "qNum": 125,
    "chapterId": "ch09-modern-java",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "What is CompletableFuture and how is it better than Future?",
    "shortAnswer": "Future.get() blocks and offers no composition, chaining or exception handling. CompletableFuture is non-blocking and composable — you attach callbacks, combine several futures, and handle errors in the pipeline.",
    "detailedExplanation": "CompletableFuture represents a promise of a future result that can be explicitly completed, chained, and combined. Unlike the legacy Future, which requires blocking calls like get() to retrieve results, CompletableFuture supports non-blocking pipelines using callbacks like thenApply and thenCompose.",
    "codeSnippet": "CompletableFuture.supplyAsync(() -> task()).thenAccept(System.out::println);",
    "tip": "Always use a custom Executor instead of the default ForkJoinPool.commonPool() for blocking I/O tasks to avoid starving other processes.",
    "commonMistake": "Calling .get() inside a pipeline, which defeats the purpose of non-blocking asynchronous programming.",
    "followUps": [
      "How do you handle exceptions in a CompletableFuture chain?",
      "What is the difference between thenApply and thenCompose?"
    ]
  },
  {
    "id": "q126",
    "qNum": 126,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is wrong with Date / Calendar and what does java.time fix?",
    "shortAnswer": "Date/Calendar are mutable and not thread-safe; months are 0-based and years are offset from 1900. java.time (JSR 310) is immutable, thread-safe, and fluent.",
    "detailedExplanation": "The legacy Date/Calendar classes are mutable, lack thread-safety, and use non-intuitive indexing (months start at 0). The java.time package introduces immutable, thread-safe classes such as Instant, LocalDate, and ZonedDateTime, which correctly model time with clear, type-safe APIs.",
    "codeSnippet": "Instant.now() should be stored in the DB;\nconvert to ZonedDateTime at the presentation layer.",
    "tip": "Store Instant (UTC) in the database and convert to ZonedDateTime only at the presentation layer.",
    "commonMistake": "Continuing to use java.util.Date for logic; always map to java.time classes immediately at the boundary of your application.",
    "followUps": [
      "How do you handle timezones with legacy Date objects versus java.time?",
      "What is the significance of the Instant class?"
    ]
  },
  {
    "id": "q127",
    "qNum": 127,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What are default and static methods in Interfaces, and why were they added?",
    "shortAnswer": "They were added to allow interfaces to evolve without breaking existing implementations.",
    "detailedExplanation": "Default methods provide a concrete implementation in interfaces, enabling backward-compatible evolution by allowing methods to be added without breaking existing classes. Static methods in interfaces act as utility or factory methods, centralizing logic related to the interface without needing a separate companion class.",
    "codeSnippet": "interface Vehicle {\n  default void honk() {\n  print(\"Beep\");\n\n}\nstatic Vehicle of(String type) {\n  return new Car();\n\n}\n\n}",
    "tip": "Use default methods cautiously; if multiple interfaces define the same default method, the implementing class must override it to resolve the ambiguity.",
    "commonMistake": "Overusing default methods to simulate multiple inheritance of state, which interfaces are not designed to hold.",
    "followUps": [
      "Can a default method be overridden?",
      "Can it be final?",
      "Can an interface override Object methods as defaults?"
    ]
  },
  {
    "id": "q128",
    "qNum": 128,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [
      "MODERN JAVA"
    ],
    "question": "What are the key features from Java 9 to Java 21?",
    "shortAnswer": "Java 9: Modules, JShell; 10: var; 11: HTTP Client, String methods; 14: Switch expressions; 16: Records, Pattern matching; 17: Sealed classes; 21: Virtual threads.",
    "detailedExplanation": "Java has evolved significantly, introducing modules in 9, local variable type inference in 10, a modern HTTP client in 11, and pattern matching and records for concise data modeling in later versions. Java 21 introduced virtual threads to solve high-throughput concurrency issues by making blocking operations extremely cheap.",
    "codeSnippet": "record User(String name, int age) {}\nif (obj instanceof String s) { System.out.println(s); }",
    "tip": "Focus on Records and Pattern Matching first, as they drastically reduce boilerplate in domain models.",
    "commonMistake": "Using records for logic-heavy classes; records are intended to be data carriers, not behavioral objects.",
    "followUps": [
      "What are the limitations of Virtual Threads?",
      "How do sealed classes improve API design?"
    ]
  },
  {
    "id": "q129",
    "qNum": 129,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is var? Where can and cannot it be used?",
    "shortAnswer": "var is local variable type inference. It can only be used for local variables with initializers.",
    "detailedExplanation": "The 'var' keyword performs local variable type inference at compile-time based on the initializer. It is strictly limited to local variables where the type can be determined by the right-hand side expression and cannot be used for fields, method signatures, or uninitialized variables.",
    "codeSnippet": "var list = new ArrayList<String>();\n// allowed;\nvar x;\n// not allowed",
    "tip": "var is compile-time inference, not dynamic typing.",
    "commonMistake": "Thinking 'var' creates dynamic types; the type is fixed at compile-time and cannot change later.",
    "followUps": [
      "Why can't var be used for method return types?",
      "Does var have any runtime performance impact?"
    ]
  },
  {
    "id": "q130",
    "qNum": 130,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between Collectors.toList(), toUnmodifiableList() and Stream.toList()?",
    "shortAnswer": "Collectors.toList() is mutable and allows nulls. toUnmodifiableList() (Java 10) is immutable and disallows nulls. Stream.toList() (Java 16) is immutable and allows nulls.",
    "detailedExplanation": "Collectors.toList() returns a mutable list, whereas Collectors.toUnmodifiableList() returns a list that forbids mutations and null elements. Stream.toList() (introduced in Java 16) is a convenient, immutable shorthand that permits null values, making it the preferred modern choice for most use cases.",
    "codeSnippet": "Stream.toList() is unmodifiable but null-tolerant.",
    "tip": "Stream.toList() is unmodifiable but null-tolerant - the one difference from toUnmodifiableList().",
    "commonMistake": "Assuming all unmodifiable collectors handle nulls identically; check the documentation as behaviors differ.",
    "followUps": [
      "Which approach is more performant: Collectors.toList() or Stream.toList()?",
      "When is an explicit Collector required?"
    ]
  },
  {
    "id": "q131",
    "qNum": 131,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you find duplicates, the first non-repeating character, and the top-N using streams?",
    "shortAnswer": "Use Set for duplicates, groupingBy with counting for unique characters, and sorted/limit for top-N.",
    "detailedExplanation": "Streams simplify algorithmic tasks: finding duplicates is done via Set accumulation, counting occurrences uses groupingBy(Function.identity(), counting()), and top-N items are retrieved by sorting in reverse and applying limit().",
    "codeSnippet": "list.stream().sorted(Comparator.comparingDouble(Employee::salary).reversed()).limit(3).toList();",
    "tip": "For large datasets, use a PriorityQueue with a collector instead of sorting the entire stream to find the top-N efficiently.",
    "commonMistake": "Sorting an entire stream to find just a few items; this has O(N log N) complexity when O(N) is possible.",
    "followUps": [
      "How do you handle ties in 'top-N' queries?",
      "How would you find the frequency of elements in parallel?"
    ]
  },
  {
    "id": "q132",
    "qNum": 132,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What are IntStream, boxing costs, and infinite streams?",
    "shortAnswer": "Primitive streams (IntStream) avoid boxing. Infinite streams must be bounded using limit() or short-circuit operators.",
    "detailedExplanation": "Primitive streams like IntStream eliminate the overhead of boxing (e.g., Integer to int) during numerical processing, significantly improving performance. Infinite streams are lazily evaluated and must be bounded using operations like limit() to prevent infinite loops.",
    "codeSnippet": "IntStream.rangeClosed(1, 100).sum();\nStream.iterate(1, n -> n * 2).limit(10);",
    "tip": "Always prefer IntStream, LongStream, or DoubleStream when working with numbers to avoid unnecessary object allocation.",
    "commonMistake": "Forgetting to add a limit() to an infinite stream, resulting in a stack overflow or infinite processing loop.",
    "followUps": [
      "How do you convert a stream of objects to a primitive stream?",
      "What is the default identity for IntStream.sum()?"
    ]
  },
  {
    "id": "q133",
    "qNum": 133,
    "chapterId": "ch09-modern-java",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Predict the output - stream puzzles.",
    "shortAnswer": "Various tricky output scenarios for streams.",
    "detailedExplanation": "Stream pipelines are lazy; intermediate operations are only executed when a terminal operation is invoked. If no terminal operation exists, the pipeline remains inactive. The peek() method is designed for debugging and should not be used to perform business logic mutations.",
    "codeSnippet": "peek() is for debugging;\nintermediate operations without terminal operations do nothing.",
    "tip": "Always ensure your pipeline ends with a terminal operation like collect, reduce, or forEach.",
    "commonMistake": "Expecting peek() to act as a terminal operation or as a substitute for side-effect-free data transformation.",
    "followUps": [
      "Can a stream be traversed more than once?",
      "What happens if you modify the stream source during execution?"
    ]
  }
];
