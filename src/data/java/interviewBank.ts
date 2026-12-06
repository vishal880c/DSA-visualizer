import type { JavaInterviewCategoryId, JavaInterviewEntry } from '../../types/java';

export const JAVA_INTERVIEW_CATEGORIES: Array<{
  id: JavaInterviewCategoryId;
  title: string;
  subtitle: string;
}> = [
  { id: 'core-java', title: 'Core Java Interview Questions', subtitle: 'JVM, Strings, == vs equals, static, pass-by-value' },
  { id: 'oop', title: 'OOP Interview Questions', subtitle: 'Encapsulation, polymorphism, abstract vs interface, SOLID' },
  { id: 'collections', title: 'Collections Interview Questions', subtitle: 'HashMap internals, ConcurrentHashMap, fail-fast, Comparable' },
  { id: 'exceptions', title: 'Exception Handling Questions', subtitle: 'Checked vs unchecked, try-with-resources, finally edge cases' },
  { id: 'multithreading', title: 'Multithreading Questions', subtitle: 'Lifecycle, synchronized, volatile, ExecutorService, deadlocks' },
  { id: 'java-8', title: 'Java 8 Interview Questions', subtitle: 'Lambdas, Stream API, map vs flatMap, Optional, LocalDate' },
  { id: 'jvm', title: 'JVM Interview Questions', subtitle: 'ClassLoader, Heap vs Stack, Metaspace, GC algorithms' },
  { id: 'spring-boot', title: 'Spring Boot Interview Questions', subtitle: 'IoC, DI, AutoConfiguration, JPA Hibernate, REST APIs' },
];

export const JAVA_INTERVIEW_BANK: JavaInterviewEntry[] = [
  // CORE JAVA
  {
    id: 'int-core-1',
    category: 'core-java',
    difficulty: 'Beginner',
    question: 'What is the difference between == and .equals() in Java?',
    answer:
      '== compares primitive values directly OR compares memory reference addresses for objects. .equals() compares logical content equality when overridden (such as String, Integer, List, Record). Object.equals() defaults to == unless overridden.',
    codeSnippet: `String a = new String("Java");
String b = new String("Java");
System.out.println(a == b);       // false
System.out.println(a.equals(b));  // true`,
    followUpTip: 'Follow up with the equals-hashCode contract whenever Maps or Sets come up.',
  },
  {
    id: 'int-core-2',
    category: 'core-java',
    difficulty: 'Beginner',
    question: 'Why is String immutable in Java?',
    answer:
      'Immutability makes String Pool interning safe, guarantees fixed cached hashCodes for O(1) HashMap lookups, makes Strings inherently thread-safe, and stops sensitive config/SQL/URL values from mutating after validation.',
    followUpTip: 'Mention StringBuilder (fast mutable) vs StringBuffer (synchronized mutable).',
  },
  {
    id: 'int-core-3',
    category: 'core-java',
    difficulty: 'Intermediate',
    question: 'How does pass-by-value work when passing objects in Java?',
    answer:
      'Java ALWAYS passes arguments by value. For object parameters, the copied value is the object reference pointer. Mutating object fields via the parameter affects the original Heap object, but reassigning the parameter reference to a new object does NOT affect the caller.',
    codeSnippet: `void reset(StringBuilder sb) {
    sb.append("!");         // mutates caller object
    sb = new StringBuilder(); // local copy rebound only
}`,
    followUpTip: 'Keep the swap(a, b) impossibility example ready to prove pass-by-value.',
  },
  {
    id: 'int-core-4',
    category: 'core-java',
    difficulty: 'Intermediate',
    question: 'Difference between String, StringBuilder, and StringBuffer?',
    answer:
      'String is immutable (new instance per modification). StringBuilder is mutable and non-synchronized (fastest for single threads). StringBuffer is mutable with synchronized methods (thread-safe, slower).',
    followUpTip: 'Compiler converts simple one-line + expressions into StringBuilder, NOT across loop iterations.',
  },
  {
    id: 'int-core-5',
    category: 'core-java',
    difficulty: 'Advanced',
    question: 'How do you create a truly immutable class in Java?',
    answer:
      'Make the class final (or constructors private), make all fields private final, omit setters, copy mutable inputs defensively inside the constructor, and return defensive copies (or unmodifiable views) from getters.',
    followUpTip: 'Contrast custom immutable classes with Java 16+ concise record declarations.',
  },

  // OOP
  {
    id: 'int-oop-1',
    category: 'oop',
    difficulty: 'Beginner',
    question: 'Compare Method Overloading vs Method Overriding.',
    answer:
      'Overloading: same method name, DIFFERENT parameter list, within same class or subclass, resolved at compile time. Overriding: identical signature and compatible return type in subclass, resolved dynamically at runtime via object type.',
    followUpTip: 'static, private, and final methods cannot be overridden (static is hidden, not overridden).',
  },
  {
    id: 'int-oop-2',
    category: 'oop',
    difficulty: 'Intermediate',
    question: 'Abstract Class vs Interface — when should you choose each?',
    answer:
      'Use an Abstract Class when tightly related subclasses share common mutable instance fields, constructors, and base behavior (IS-A core identity). Use an Interface to define pluggable capabilities across unrelated classes (CAN-DO capability), taking advantage of multiple implementation.',
    followUpTip: 'Since Java 8, interfaces also allow default & static helper methods (and private methods since Java 9).',
  },
  {
    id: 'int-oop-3',
    category: 'oop',
    difficulty: 'Intermediate',
    question: 'Why prefer Composition over Inheritance?',
    answer:
      'Inheritance exposes parent internals and locks subclasses rigidly at compile time (fragile base class problem). Composition delegates cleanly via HAS-A interfaces so implementations can swap dynamically at runtime and test easily.',
    followUpTip: 'Cite Strategy Pattern (injecting PaymentProcessor rather than subclassing Order).',
  },
  {
    id: 'int-oop-4',
    category: 'oop',
    difficulty: 'Advanced',
    question: 'Explain the Liskov Substitution Principle (LSP) with a Java pitfall.',
    answer:
      'Subtypes must remain substitutable everywhere base types are expected without breaking behavior invariants. Classic violation: making Square extend Rectangle where setWidth silently mutates height.',
    followUpTip: 'Mention how checked exception rules in Java overriding (cannot throw broader checked exceptions) enforce LSP.',
  },

  // COLLECTIONS
  {
    id: 'int-col-1',
    category: 'collections',
    difficulty: 'Beginner',
    question: 'ArrayList vs LinkedList — time complexities and real preference?',
    answer:
      'ArrayList gives O(1) get/set and amortized O(1) tail add using a contiguous array with great CPU cache locality. LinkedList uses doubly-linked nodes giving O(n) index lookup and high pointer memory overhead; ArrayList is faster almost everywhere unless doing frequent middle/iterator removals.',
    followUpTip: 'For stacks & queues, recommend ArrayDeque over both Stack and LinkedList.',
  },
  {
    id: 'int-col-2',
    category: 'collections',
    difficulty: 'Intermediate',
    question: 'How does HashMap work internally in Java 8+?',
    answer:
      'HashMap hashes key.hashCode() and mixes upper bits into a bucket index (h & (n - 1)). Collisions store entries in a linked list, and once a single bucket exceeds TREEIFY_THRESHOLD (8) while capacity >= 64, it converts the bucket to a Red-Black Tree reducing worst-case lookup from O(n) to O(log n). Load factor default is 0.75 before resizing 2x.',
    followUpTip: 'Mention why keys must consistently override equals() AND hashCode().',
  },
  {
    id: 'int-col-3',
    category: 'collections',
    difficulty: 'Intermediate',
    question: 'Fail-Fast vs Fail-Safe Iterators?',
    answer:
      'Fail-fast iterators (ArrayList, HashMap) track a modCount and throw ConcurrentModificationException immediately if modified structurally during iteration (outside iterator.remove()). Fail-safe iterators (CopyOnWriteArrayList, ConcurrentHashMap) iterate snapshots or weakly consistent views without throwing.',
    followUpTip: 'Mention list.removeIf(...) as the cleanest modern removal idiom.',
  },
  {
    id: 'int-col-4',
    category: 'collections',
    difficulty: 'Advanced',
    question: 'Why is ConcurrentHashMap faster than Hashtable or Collections.synchronizedMap?',
    answer:
      'Hashtable locks the entire map on every read or write. ConcurrentHashMap allows lock-free volatile reads and uses fine-grained CAS + per-bucket synchronized locking on head nodes during updates, delivering high parallel scalability.',
    followUpTip: 'Note ConcurrentHashMap rejects null keys and null values to eliminate ambiguity under concurrency.',
  },

  // EXCEPTIONS
  {
    id: 'int-exc-1',
    category: 'exceptions',
    difficulty: 'Beginner',
    question: 'Checked vs Unchecked Exceptions in Java?',
    answer:
      'Checked exceptions (direct subclasses of Exception except RuntimeException, e.g., IOException, SQLException) are enforced at compile time via try-catch or throws. Unchecked exceptions (subclasses of RuntimeException, e.g., NullPointerException) represent programmatic defects and are not checked by javac.',
    followUpTip: 'Custom domain exceptions often extend RuntimeException in Spring Boot so service signatures stay clean.',
  },
  {
    id: 'int-exc-2',
    category: 'exceptions',
    difficulty: 'Intermediate',
    question: 'How does try-with-resources improve over manual finally cleanup?',
    answer:
      'Any resource implementing AutoCloseable declared in try (Resource r = ...) automatically closes in reverse order when leaving try, AND preserves primary exceptions as primary while attaching close() failures as suppressed exceptions (getSuppressed()).',
    followUpTip: 'Resources declared before try must be effectively final if referenced in Java 9+ try(r).',
  },
  {
    id: 'int-exc-3',
    category: 'exceptions',
    difficulty: 'Advanced',
    question: 'What happens if both try and finally contain a return statement?',
    answer:
      'The return inside finally overwrites the value from try and swallows any exception thrown inside try! Never put return inside finally.',
    followUpTip: 'Clean code only performs resource cleanup or logging inside finally.',
  },

  // MULTITHREADING
  {
    id: 'int-thr-1',
    category: 'multithreading',
    difficulty: 'Beginner',
    question: 'Thread States in Java Thread.State enum?',
    answer:
      'Six states: NEW, RUNNABLE (ready or currently running on OS CPU), BLOCKED (waiting to acquire a monitor lock), WAITING (wait()/join() without timeout), TIMED_WAITING (sleep(ms)/wait(ms)), and TERMINATED.',
    followUpTip: 'Calling start() twice on the same Thread object throws IllegalThreadStateException.',
  },
  {
    id: 'int-thr-2',
    category: 'multithreading',
    difficulty: 'Intermediate',
    question: 'What does volatile actually guarantee — and what does it NOT guarantee?',
    answer:
      'volatile guarantees cross-thread visibility (reads/writes bypass per-core stale CPU caches directly to main memory) and happens-before instruction ordering. It does NOT make compound read-modify-write ops like count++ atomic — use synchronized or AtomicInteger for that.',
    followUpTip: 'Classic use case: double-checked locking Singleton instance field.',
  },
  {
    id: 'int-thr-3',
    category: 'multithreading',
    difficulty: 'Intermediate',
    question: 'Why call wait() / notify() inside synchronized blocks AND a while loop?',
    answer:
      'Threads must own the object monitor before calling wait/notify (else IllegalMonitorStateException). Always wrap wait() in a while (!condition) loop rather than if (!condition) to protect against spurious wakeups.',
    followUpTip: 'Compare with Lock + Condition await()/signal() for cleaner multi-queue signaling.',
  },
  {
    id: 'int-thr-4',
    category: 'multithreading',
    difficulty: 'Advanced',
    question: 'How do CompletableFuture and Virtual Threads (Java 21) scale concurrency?',
    answer:
      'CompletableFuture composes non-blocking async stages (supplyAsync -> thenApply -> thenCombine). Java 21 Virtual Threads (Thread.ofVirtual()) decouple lightweight JVM threads from expensive OS kernel threads so blocking I/O can scale cleanly to hundreds of thousands of concurrent tasks.',
    followUpTip: 'Watch out for synchronized pinning on I/O if using virtual threads on Java 21 (prefer ReentrantLock).',
  },

  // JAVA 8
  {
    id: 'int-j8-1',
    category: 'java-8',
    difficulty: 'Beginner',
    question: 'What makes an interface a Functional Interface? Why allow default methods?',
    answer:
      'It has strictly ONE abstract method (@FunctionalInterface enforces this). Default and static methods do not break that single abstract contract, enabling APIs like List.sort and Stream chaining backward-compatibly.',
    followUpTip: 'Name the big 4 in java.util.function: Predicate, Function, Consumer, Supplier.',
  },
  {
    id: 'int-j8-2',
    category: 'java-8',
    difficulty: 'Intermediate',
    question: 'Why must local variables referenced inside a Lambda be effectively final?',
    answer:
      'Local primitive/reference variables live on the enclosing thread Stack frame which disappears once the method returns. Lambdas capture copies of those values safely rather than dangling stack pointers.',
    followUpTip: 'Instance fields or AtomicInteger wrappers on Heap can be mutated from lambdas safely.',
  },
  {
    id: 'int-j8-3',
    category: 'java-8',
    difficulty: 'Intermediate',
    question: 'Compare findFirst() vs findAny() and orElse() vs orElseGet().',
    answer:
      'orElse(fallback()) ALWAYS evaluates its fallback argument eagerly even when Optional is present! orElseGet(Supplier) runs lazily only if empty. On parallel streams, findAny() avoids ordering coordination unlike findFirst().',
    followUpTip: 'Avoid expensive DB calls inside orElse(...) — always use orElseGet(() -> ...).',
  },

  // JVM
  {
    id: 'int-jvm-1',
    category: 'jvm',
    difficulty: 'Beginner',
    question: 'Explain the ClassLoader Parent Delegation Model.',
    answer:
      'When loading a class, the Application ClassLoader delegates upward first to Platform ClassLoader, which delegates to Bootstrap ClassLoader. Only if parents cannot locate it does the child attempt loading — preventing spoofing core java.lang.* classes.',
    followUpTip: 'Recall the 3 lifecycle steps: Loading -> Linking (Verify/Prepare/Resolve) -> Initialization.',
  },
  {
    id: 'int-jvm-2',
    category: 'jvm',
    difficulty: 'Intermediate',
    question: 'Explain Young Generation (Eden, S0, S1) vs Old Generation in Heap.',
    answer:
      'Most objects die young (weak generational hypothesis). New objects allocate in Eden. Survivors from Minor GC bounce between S0 and S1 until exceeding an age threshold and promoting into Old Gen (Tenured).',
    followUpTip: 'Mention JIT escape analysis allocating non-escaping objects via scalar replacement on Stack.',
  },
  {
    id: 'int-jvm-3',
    category: 'jvm',
    difficulty: 'Advanced',
    question: 'What types of References exist in Java besides Strong References?',
    answer:
      'Strong (never GC’d while reachable), SoftReference (reclaimed only under memory pressure — caches), WeakReference (reclaimed on next GC cycle — WeakHashMap), PhantomReference (tracks post-finalization cleanup with ReferenceQueue).',
    followUpTip: 'Avoid ThreadLocal leaks by always calling threadLocal.remove() after request completion.',
  },

  // SPRING BOOT
  {
    id: 'int-sb-1',
    category: 'spring-boot',
    difficulty: 'Beginner',
    question: 'What is Inversion of Control (IoC) and Dependency Injection (DI)?',
    answer:
      'Instead of classes manually constructing dependencies with new, the Spring IoC Container instantiates, configures, and injects managed Beans into constructors cleanly, reducing tight coupling.',
    followUpTip: 'Singleton is the default Spring Bean scope (one shared instance per ApplicationContext).',
  },
  {
    id: 'int-sb-2',
    category: 'spring-boot',
    difficulty: 'Intermediate',
    question: 'Explain Spring Bean Scopes and @Transactional pitfalls.',
    answer:
      'Core scopes: singleton, prototype, request, session. @Transactional uses dynamic AOP proxies: calling a @Transactional method from another method INSIDE the same class (self-invocation) bypasses the proxy and runs without a transaction! Also unchecked RuntimeExceptions roll back by default, whereas checked exceptions do not unless rollbackFor is set.',
    followUpTip: 'Always place @Transactional at the public @Service boundary.',
  },
  {
    id: 'int-sb-3',
    category: 'spring-boot',
    difficulty: 'Advanced',
    question: 'How do you fix the Hibernate N+1 query problem in Spring Data JPA?',
    answer:
      'If fetching 20 Orders triggers 1 query for Orders + 20 extra queries to load customer items lazily, solve it using JOIN FETCH in @Query, @EntityGraph, or DTO projections.',
    followUpTip: 'Enable spring.jpa.show-sql=true or SQL counter assertions in integration tests to catch N+1 early.',
  },
];
