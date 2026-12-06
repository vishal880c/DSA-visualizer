import type { JavaTopicNote } from '../../types/java';

export const ADVANCED_JAVA_NOTES: JavaTopicNote[] = [
  {
    moduleId: 'java-multithreading',
    simpleDefinition:
      'Multithreading lets a single Java process execute multiple concurrent execution paths (Threads) simultaneously while coordinating shared data safely using synchronization, Locks, Executors, and Concurrent Collections.',
    detailedExplanation: [
      'Process vs Thread & Lifecycle: A Process owns isolated OS memory; Threads inside a process share Heap & Method Area while maintaining private Call Stacks. Thread states: NEW -> RUNNABLE -> BLOCKED / WAITING / TIMED_WAITING -> TERMINATED.',
      'Creating Threads: Extend Thread (limits inheritance) OR implement Runnable / Callable<V> cleanly. Always launch threads via t.start() (creates OS/JVM thread), NEVER t.run() (runs synchronously on caller thread!).',
      'Synchronization, wait/notify & Deadlock: Race conditions happen when multiple threads mutate shared mutable state simultaneously. synchronized methods/blocks acquire an intrinsic monitor lock. wait()/notifyAll() coordinate producer-consumer signals inside synchronized blocks. Deadlock occurs when threads lock resources in opposite circular orders — avoid via consistent global lock ordering.',
      'Modern java.util.concurrent: Prefer ExecutorService thread pools (Executors.newFixedThreadPool), Callable + Future (returns values & propagates exceptions cleanly), ReentrantLock / tryLock(), and lock-free/striped ConcurrentHashMap & AtomicInteger over raw low-level threads.',
    ],
    whyWeUseIt:
      'Concurrency unlocks multi-core CPU throughput and handles thousands of non-blocking background jobs, API fan-outs, and asynchronous pipelines.',
    syntax: `ExecutorService pool = Executors.newFixedThreadPool(4);
Future<Integer> fut = pool.submit(() -> computeSum());
Integer result = fut.get();
pool.shutdown();`,
    workingMechanism: [
      't.start() allocates a new native thread and schedules its run() method.',
      'volatile guarantees cross-thread visibility (happen-before main memory reads); synchronized guarantees both mutual exclusion AND visibility.',
    ],
    stepByStepExample: {
      scenario: 'Avoiding race conditions in a shared counter via AtomicInteger / synchronized',
      steps: [
        'Plain count++ involves 3 non-atomic steps: read -> increment -> write, dropping updates under contention.',
        'Replace int count with AtomicInteger (uses CPU CAS instruction) or guard increments with synchronized.',
        'Await thread completion via .join() or ExecutorService.awaitTermination().',
      ],
    },
    realWorldApplications: [
      'Web server request thread pools (Tomcat/Netty), parallel API aggregation, and financial order matching engines.',
    ],
    codeExamples: [
      {
        title: 'ExecutorService, Callable<V>, Future & AtomicInteger',
        code: `import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws Exception {
        AtomicInteger counter = new AtomicInteger(0);
        ExecutorService pool = Executors.newFixedThreadPool(2);

        Callable<String> task1 = () -> "Processed #" + counter.incrementAndGet();
        Callable<String> task2 = () -> "Processed #" + counter.incrementAndGet();

        Future<String> f1 = pool.submit(task1);
        Future<String> f2 = pool.submit(task2);
        System.out.println(f1.get() + " & " + f2.get());
        pool.shutdown();
    }
}`,
        expectedOutput: `Processed #1 & Processed #2`,
        explanation:
          'Demonstrates thread-safe AtomicInteger increments inside parallel Callable jobs managed cleanly by an ExecutorService.',
      },
    ],
    commonMistakes: [
      'Calling t.run() directly instead of t.start() — executes single-threaded on main!',
      'Forgetting pool.shutdown() keeping non-daemon executor threads running forever.',
      'Calling wait() or notify() outside a synchronized block (throws IllegalMonitorStateException).',
    ],
    advantages: [
      'Maximizes multi-core CPU utilization and responsive background processing.',
    ],
    disadvantages: [
      'Concurrency bugs (deadlocks, livelocks, race conditions) are non-deterministic and harder to debug.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Difference between Runnable and Callable?',
        answer:
          'Runnable.run() returns void and cannot throw checked exceptions. Callable<V>.call() returns a typed result V, can throw checked exceptions, and works with Future<V>.',
      },
      {
        difficulty: 'Advanced',
        question: 'volatile vs synchronized vs AtomicInteger?',
        answer:
          'volatile guarantees visibility across threads only (not compound atomicity). synchronized enforces mutual exclusion and visibility. AtomicInteger provides lock-free atomic CAS operations for single variables.',
      },
    ],
    revisionNotes: [
      'Always start threads with start(), never run().',
      'Order locks consistently to prevent deadlocks.',
      'Prefer ExecutorService + ConcurrentHashMap + Atomic classes over raw Thread & synchronized blocks.',
    ],
  },
  {
    moduleId: 'java-8-modern',
    simpleDefinition:
      'Java 8 transformed Java with functional programming tools — Lambdas, Functional Interfaces, Method References, the declarative Stream API, null-safe Optional, and immutable java.time APIs.',
    detailedExplanation: [
      'Lambda Expressions & Functional Interfaces: A Functional Interface holds exactly ONE abstract method (marked @FunctionalInterface). Lambdas write anonymous implementations concisely: (a, b) -> a + b. Core built-ins in java.util.function: Predicate<T> (test -> boolean), Function<T,R> (apply), Consumer<T> (accept -> void), Supplier<T> (get -> T).',
      'Method References: Even shorter shorthand referencing existing methods directly via :: (e.g., System.out::println, String::toUpperCase, Integer::parseInt).',
      'Stream API (Lazy Data Pipelines): Collections stream through zero or more Intermediate operations (filter, map, flatMap, sorted, distinct — lazy until terminal!) ending in one Terminal operation (collect, reduce, forEach, count, findFirst). Streams never mutate the original source collection and can only be consumed once.',
      'Optional & Date/Time API: Optional<T> explicitly models possibly-absent values using orElse(), orElseThrow(), and map() instead of fragile null checks. java.time (LocalDate, LocalTime, LocalDateTime, ZonedDateTime, Duration) replaces old mutable java.util.Date with immutable, thread-safe APIs.',
    ],
    whyWeUseIt:
      'Streams & Lambdas replace nested boilerplate loops with clear, declarative data transformations common across modern Spring Boot & microservice codebases.',
    syntax: `List<Integer> evensSquared = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * n)
    .toList();`,
    workingMechanism: [
      'Intermediate Stream stages fuse lazily and only iterate elements once a Terminal operator requests results.',
      'Lambdas compile via invokedynamic without heavy anonymous inner-class disk bloat.',
    ],
    stepByStepExample: {
      scenario: 'Filtering active salaried names and summing total bonus with Stream + reduce',
      steps: [
        'Filter records with Predicate (salary > 50_000).',
        'Map each record to its bonus integer value.',
        'Reduce starting at 0 using Integer::sum cleanly.',
      ],
    },
    realWorldApplications: [
      'DTO transformation pipelines, grouping metrics via Collectors.groupingBy, and timezone-aware scheduling with Instant/ZonedDateTime.',
    ],
    codeExamples: [
      {
        title: 'Streams, Lambdas, Optional & LocalDate',
        code: `import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

public class Main {
    public static void main(String[] args) {
        List<String> langs = Arrays.asList("java", "python", "javascript", "go", "kotlin");
        List<String> upperLong = langs.stream()
            .filter(s -> s.length() >= 4)
            .map(String::toUpperCase)
            .sorted()
            .collect(Collectors.toList());
        System.out.println("Filtered: " + upperLong);

        int sumLen = langs.stream().map(String::length).reduce(0, Integer::sum);
        System.out.println("Total chars: " + sumLen);

        Optional<String> found = langs.stream().filter(s -> s.startsWith("j")).findFirst();
        System.out.println("First J: " + found.orElse("None") + " | Date: " + LocalDate.of(2026, 12, 6));
    }
}`,
        expectedOutput: `Filtered: [JAVA, JAVASCRIPT, KOTLIN, PYTHON]\nTotal chars: 28\nFirst J: java | Date: 2026-12-06`,
        explanation:
          'Combines Stream filter/map/sorted/collect, method references, reduce aggregation, null-safe Optional, and LocalDate.',
      },
    ],
    commonMistakes: [
      'Trying to reuse the same Stream twice (throws IllegalStateException: stream has already been operated upon or closed).',
      'Forgetting a terminal operation on a Stream — intermediate operations alone do nothing!',
      'Using Optional as method parameters or entity fields instead of return types.',
    ],
    advantages: [
      'Readable, concise pipelines, null safety via Optional, easy parallelization via parallelStream().',
    ],
    disadvantages: [
      'Stepping through chained lambdas in debuggers can require extra watches; parallelStream hurts tiny datasets.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Difference between map() and flatMap() in Streams?',
        answer:
          'map() transforms each element 1-to-1 into another object. flatMap() transforms each element into a Stream and flattens all inner streams into one single continuous stream.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Difference between Intermediate and Terminal Stream operations?',
        answer:
          'Intermediate operations (filter, map) are lazy and return a new Stream. Terminal operations (collect, reduce, forEach) trigger pipeline execution and yield a final non-stream result.',
      },
    ],
    revisionNotes: [
      '4 Core Functional Interfaces: Predicate (boolean), Function (T->R), Consumer (void), Supplier (->T).',
      'Streams are lazy and single-use.',
      'Prefer java.time over legacy Date/Calendar.',
    ],
  },
  {
    moduleId: 'java-file-io',
    simpleDefinition:
      'Java File I/O and NIO.2 read and persist files across bytes (Streams), characters (Readers/Writers), serialized object graphs, and non-blocking high-throughput path channels.',
    detailedExplanation: [
      'File vs NIO Path/Files: java.io.File handles legacy paths; modern Java 7+ NIO.2 (java.nio.file.Path & Files) offers cleaner atomic reads/writes (Files.readString, Files.writeString, Files.lines streaming).',
      'Byte vs Character Streams: InputStream / OutputStream move raw binary bytes (images, PDFs, ZIPs). Reader / Writer (FileReader, FileWriter, BufferedReader, BufferedWriter) handle encoded Unicode text cleanly using buffers to slash disk syscalls.',
      'Serialization & Deserialization: Serialization saves an object’s state to a byte stream (ObjectOutputStream) when the class implements Serializable; Deserialization reconstructs it (ObjectInputStream). Mark sensitive/temporary fields transient so they are skipped during serialization, and define serialVersionUID for version compatibility.',
    ],
    whyWeUseIt:
      'Apps constantly load config files, export reports/logs, stream media uploads, and persist state reliably without memory leaks via try-with-resources.',
    syntax: `try (BufferedReader br = new BufferedReader(new FileReader("data.txt"))) {
    String line;
    while ((line = br.readLine()) != null) System.out.println(line);
}`,
    workingMechanism: [
      'Buffered wrappers cache ~8KB chunks in memory, dramatically reducing slow OS disk system calls.',
      'try-with-resources guarantees .close() executes automatically on every AutoCloseable stream.',
    ],
    stepByStepExample: {
      scenario: 'Writing and reading serialized & text data safely in memory/files',
      steps: [
        'Declare class User implements Serializable with private static final long serialVersionUID = 1L and transient String password.',
        'Write object into ByteArrayOutputStream / ObjectOutputStream.',
        'Deserialize with ObjectInputStream -> username restores, while transient password returns null.',
      ],
    },
    realWorldApplications: [
      'Log rotation pipelines, CSV/JSON exporters, Spring multipart uploads, and session cache persistence.',
    ],
    codeExamples: [
      {
        title: 'In-Memory Serialization & transient Field Protection',
        code: `import java.io.*;

public class Main {
    static class User implements Serializable {
        private static final long serialVersionUID = 1L;
        String username;
        transient String secretToken; // skipped on serialize

        User(String u, String s) { this.username = u; this.secretToken = s; }
    }

    public static void main(String[] args) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(new User("rohit_dev", "top-secret-123"));
        }

        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(baos.toByteArray()))) {
            User restored = (User) ois.readObject();
            System.out.println("User: " + restored.username + ", Secret: " + restored.secretToken);
        }
    }
}`,
        expectedOutput: `User: rohit_dev, Secret: null`,
        explanation:
          'Serializes an object safely inside memory streams using try-with-resources and proves transient fields are excluded.',
      },
    ],
    commonMistakes: [
      'Forgetting to close streams cleanly -> leaks OS file descriptors.',
      'Using FileReader/FileWriter for binary PNG/ZIP files (corrupts bytes via character encoding!).',
      'Deserializing untrusted external byte payloads without strict filters (security risk).',
    ],
    advantages: [
      'NIO Files utility makes text & directory operations one-liners.',
      'try-with-resources eliminates resource-leak boilerplate.',
    ],
    disadvantages: [
      'Java native binary serialization is fragile across refactors and generally avoided for public APIs in favor of JSON/Protobuf.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What is the purpose of transient and serialVersionUID?',
        answer:
          'transient excludes sensitive or non-serializable fields during serialization. serialVersionUID guards class version compatibility during deserialization.',
      },
    ],
    revisionNotes: [
      'Byte streams = InputStream/OutputStream; Text streams = Reader/Writer.',
      'Always use try-with-resources.',
      'Modern NIO uses java.nio.file.Path & Files.',
    ],
  },
  {
    moduleId: 'java-jdbc',
    simpleDefinition:
      'JDBC (Java Database Connectivity) is Java’s standard API for connecting to relational databases (MySQL, PostgreSQL, Oracle), executing parameterized SQL CRUD queries safely, and managing ACID transactions.',
    detailedExplanation: [
      'JDBC Architecture & Connectivity: Your app uses standard java.sql interfaces (Connection, PreparedStatement, ResultSet) while a vendor JDBC Driver JAR (e.g., mysql-connector-j, postgresql driver) translates calls to database wire protocols.',
      'Core Steps: (1) Obtain Connection from DriverManager.getConnection(url, user, pass) or a production DataSource pool (HikariCP). (2) Create a PreparedStatement — NEVER concatenate user input into Statement SQL strings (prevents SQL Injection!). (3) Bind parameters (? placeholders) via setString / setInt. (4) Execute executeQuery() -> ResultSet (SELECT) or executeUpdate() -> row count (INSERT/UPDATE/DELETE).',
      'Transactions (ACID): Call conn.setAutoCommit(false) before multi-step transfers, execute debit + credit statements, call conn.commit() on success or conn.rollback() inside catch on failure.',
    ],
    whyWeUseIt:
      'Every ORM like Hibernate and Spring Data JPA sits directly on top of JDBC connections and PreparedStatements under the hood.',
    syntax: `String sql = "SELECT id, name FROM users WHERE email = ?";
try (Connection conn = DriverManager.getConnection(url, user, pass);
     PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setString(1, email);
    try (ResultSet rs = ps.executeQuery()) { ... }
}`,
    workingMechanism: [
      'PreparedStatement precompiles the parameterized SQL plan on the DB server separately from user values.',
      'Connection pools (HikariCP) reuse open TCP DB sockets instead of costly per-request handshakes.',
    ],
    stepByStepExample: {
      scenario: 'Executing a safe atomic fund transfer between two bank accounts with rollback',
      steps: [
        'Disable auto-commit: conn.setAutoCommit(false).',
        'Debit Account A via PreparedStatement update; check affected rows == 1.',
        'Credit Account B via PreparedStatement update.',
        'If both succeed, conn.commit(); on any SQLException, invoke conn.rollback().',
      ],
    },
    realWorldApplications: [
      'Transactional banking transfers, reporting exports, batch ETL pipelines, and custom microservice DAOs.',
    ],
    codeExamples: [
      {
        title: 'Production JDBC PreparedStatement & Transaction Template',
        code: `import java.sql.*;

public class Main {
    public static void transferFunds(Connection conn, int fromId, int toId, double amount) throws SQLException {
        boolean prevAuto = conn.getAutoCommit();
        conn.setAutoCommit(false);
        try (PreparedStatement debit = conn.prepareStatement("UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?");
             PreparedStatement credit = conn.prepareStatement("UPDATE accounts SET balance = balance + ? WHERE id = ?")) {
            debit.setDouble(1, amount);
            debit.setInt(2, fromId);
            debit.setDouble(3, amount);
            if (debit.executeUpdate() != 1) throw new SQLException("Insufficient funds or missing source account");

            credit.setDouble(1, amount);
            credit.setInt(2, toId);
            credit.executeUpdate();
            conn.commit();
        } catch (SQLException ex) {
            conn.rollback();
            throw ex;
        } finally {
            conn.setAutoCommit(prevAuto);
        }
    }

    public static void main(String[] args) {
        System.out.println("JDBC Transfer template ready (requires live DB URL & JDBC driver JAR).");
    }
}`,
        expectedOutput: `JDBC Transfer template ready (requires live DB URL & JDBC driver JAR).`,
        explanation:
          'Illustrates parameterized queries blocking SQL injection, atomic commit/rollback boundaries, and try-with-resources resource safety.',
      },
    ],
    commonMistakes: [
      'Concatenating variables into Statement strings ("WHERE name = \'" + input + "\'") — critical SQL Injection vulnerability!',
      'Not closing ResultSet / PreparedStatement / Connection inside try-with-resources.',
      'Forgetting conn.rollback() inside catch when autoCommit is false.',
    ],
    advantages: [
      'Direct SQL optimization control, vendor portability, lowest runtime latency.',
    ],
    disadvantages: [
      'Boilerplate ResultSet-to-Object mapping compared to Spring Data JPA.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Statement vs PreparedStatement — why prefer PreparedStatement?',
        answer:
          'PreparedStatement precompiles parameterized SQL (? placeholders), completely neutralizes SQL injection, and caches execution plans on repeated runs.',
      },
    ],
    revisionNotes: [
      'Always use PreparedStatement + ? placeholders — never raw string SQL.',
      'executeQuery() for SELECT -> ResultSet; executeUpdate() for INSERT/UPDATE/DELETE -> int count.',
      'conn.setAutoCommit(false) + commit()/rollback() handles ACID transactions.',
    ],
  },
  {
    moduleId: 'java-jvm-internals',
    simpleDefinition:
      'Understanding JVM Internals reveals how ClassLoaders verify bytecode, where objects vs local frames live across Heap/Stack/Metaspace, and how Garbage Collectors reclaim unused memory automatically.',
    detailedExplanation: [
      'ClassLoader Subsystem: Loads classes lazily via Delegation Hierarchy (Bootstrap -> Platform/Extension -> Application/System ClassLoader) in 3 phases: Loading, Linking (Verify, Prepare, Resolve), and Initialization (static blocks).',
      'Runtime Data Areas: Shared across all threads: (1) Heap Memory (all objects & arrays; split into Young Gen [Eden, S0, S1] and Old/Tenured Gen), (2) Method Area / Metaspace (class metadata, static variables, constant pool). Private per thread: (3) JVM Stack (method call frames + local primitives/references), (4) PC Register, (5) Native Method Stack.',
      'Garbage Collection (GC): Identifies unreachable objects no longer linked from GC Roots (active stack locals, static fields, active threads). Uses Mark-and-Sweep / Copying algorithms (Minor GC collects Eden/Survivor quickly; Major/Full GC collects Old Gen; modern G1GC and ZGC deliver low-pause scalability).',
    ],
    whyWeUseIt:
      'Diagnosing OutOfMemoryError, tuning Heap (-Xms / -Xmx), and avoiding lingering static cache references require mastering JVM memory layout.',
    syntax: `// Inspect JVM Heap stats inside code
Runtime rt = Runtime.getRuntime();
long usedMB = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);`,
    workingMechanism: [
      'Short-lived objects allocate into Eden using fast pointer-bumping; survivors copy between S0/S1 before aging into Old Gen.',
      'Stack frames push/pop strictly LIFO at method entry/exit without needing GC.',
    ],
    stepByStepExample: {
      scenario: 'Tracing where every part of a method call lives in JVM memory',
      steps: [
        'main() pushes a Stack Frame holding local int x = 10 and reference Student s.',
        'new Student() allocates the Student object instance on the Heap.',
        'Student class blueprint & static schoolName metadata live in Metaspace.',
        'Once s goes out of scope (unreachable from GC Roots), GC can reclaim that Heap memory.',
      ],
    },
    realWorldApplications: [
      'Profiling production Heap dumps, fixing memory leaks in caches/ThreadLocals, and choosing ZGC/G1GC for low-latency microservices.',
    ],
    codeExamples: [
      {
        title: 'Inspecting Live JVM Memory & GC Usage',
        code: `public class Main {
    public static void main(String[] args) {
        Runtime rt = Runtime.getRuntime();
        long mb = 1024 * 1024;
        System.out.println("Available CPUs: " + rt.availableProcessors());
        System.out.println("Total Heap (MB): " + (rt.totalMemory() / mb));
        System.out.println("Max Heap   (MB): " + (rt.maxMemory() / mb));
        System.out.println("ClassLoader of Main: " + Main.class.getClassLoader().getClass().getSimpleName());
    }
}`,
        expectedOutput: `Available CPUs: 4\nTotal Heap (MB): 64\nMax Heap   (MB): 1024\nClassLoader of Main: AppClassLoader`,
        explanation:
          'Reads live Heap capacities and inspects the Application ClassLoader used to load Main.',
      },
    ],
    commonMistakes: [
      'Expecting System.gc() to run garbage collection immediately (it is strictly an advisory hint to the JVM!).',
      'Holding strong references in static collections/ThreadLocals causing subtle Heap memory leaks.',
    ],
    advantages: [
      'Eliminates manual malloc/free dangling pointer bugs; JIT optimizes hot loops dynamically at runtime.',
    ],
    disadvantages: [
      'Garbage Collection Stop-The-World pauses if un-tuned on massive heaps.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Difference between Stack and Heap memory in Java?',
        answer:
          'Stack is per-thread LIFO memory storing method frames, primitives, and object references; throws StackOverflowError when full. Heap is shared globally across threads storing actual objects and arrays; managed by GC and throws OutOfMemoryError.',
      },
      {
        difficulty: 'Advanced',
        question: 'What replaced PermGen in Java 8?',
        answer:
          'Metaspace (allocated in native OS memory rather than fixed JVM Heap, dynamically expanding by default).',
      },
    ],
    revisionNotes: [
      'Stack = per-thread frames & locals; Heap = shared objects; Metaspace = class definitions & statics.',
      'Objects die when unreachable from GC Roots.',
    ],
  },
  {
    moduleId: 'java-advanced-features',
    simpleDefinition:
      'Modern & Advanced Java language features — Annotations, Reflection, Enums, Nested/Inner Classes, Records, Sealed Classes, Switch Expressions, and Pattern Matching — add expressive compile-time modeling and framework metadata.',
    detailedExplanation: [
      'Annotations & Reflection: Annotations (@Override, @Deprecated, @Retention(RetentionPolicy.RUNTIME)) attach structured metadata. Reflection API (java.lang.reflect) inspects/invokes classes, fields, and annotations dynamically at runtime — powering Spring DI, JUnit, and Jackson JSON.',
      'Enums & Nested Classes: Enums define fixed type-safe sets of named constants that can carry fields, constructors, and methods. Nested classes organize helpers cleanly: static nested classes (no outer reference), non-static inner classes, and local/anonymous classes.',
      'Records, Sealed Classes & Pattern Matching (Java 14–21): record User(int id, String name) {} auto-generates immutable fields, constructor, getters, equals, hashCode, and toString in 1 line! sealed interface Result permits Success, Error restricts exactly which subtypes may exist, enabling exhaustive Pattern-Matching switch checks without fallback bugs.',
    ],
    whyWeUseIt:
      'Records slash DTO boilerplate by 90%, Enums eradicate fragile magic strings/ints, and Annotations drive modern Spring & JUnit frameworks.',
    syntax: `public record Point(int x, int y) {}
enum Role { ADMIN(10), USER(1); final int level; Role(int l) { level = l; } }`,
    workingMechanism: [
      'javac expands record declarations into final immutable classes extending java.lang.Record.',
      'Reflection inspects compiled Class<?> metadata from Metaspace at runtime.',
    ],
    stepByStepExample: {
      scenario: 'Replacing a 40-line immutable DTO class with a 1-line Java Record',
      steps: [
        'Define record EmployeeDto(int id, String name, String dept) {}.',
        'Compiler auto-creates private final fields, canonical constructor, accessor id()/name()/dept(), equals(), hashCode(), and toString().',
        'Instances behave safely inside HashMaps & REST JSON serializers.',
      ],
    },
    realWorldApplications: [
      'API Request/Response Records, Domain state machines with Sealed Types & Enums, Custom validation annotations.',
    ],
    codeExamples: [
      {
        title: 'Java Record, Enum with Behavior & Nested Helper',
        code: `public class Main {
    enum Priority {
        HIGH(1), MEDIUM(2), LOW(3);
        final int rank;
        Priority(int rank) { this.rank = rank; }
    }

    record Task(String title, Priority priority) {}

    public static void main(String[] args) {
        Task t1 = new Task("Deploy Service", Priority.HIGH);
        Task t2 = new Task("Deploy Service", Priority.HIGH);
        System.out.println(t1 + " | rank=" + t1.priority().rank);
        System.out.println("Value equality: " + t1.equals(t2));
    }
}`,
        expectedOutput: `Task[title=Deploy Service, priority=HIGH] | rank=1\nValue equality: true`,
        explanation:
          'Demonstrates concise immutable Java Records with built-in value equality alongside rich Enum state.',
      },
    ],
    commonMistakes: [
      'Attempting to subclass a record or declare non-static mutable fields inside a record.',
      'Overusing Reflection inside hot runtime loops (much slower than direct calls and bypasses encapsulation).',
    ],
    advantages: [
      'Dramatically cleaner immutable data carriers (Records) and exhaustive domain modeling (Sealed + Enums).',
    ],
    disadvantages: [
      'Overusing deep anonymous/inner classes can hurt readability or retain hidden outer instance references.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Can a Java Record extend another class?',
        answer:
          'No. Every record implicitly extends java.lang.Record and is implicitly final, though it CAN implement interfaces.',
      },
      {
        difficulty: 'Advanced',
        question: 'Difference between static nested class and non-static inner class?',
        answer:
          'A static nested class has NO implicit reference to an enclosing Outer instance and can be instantiated without Outer. An inner class holds a hidden Outer.this reference.',
      },
    ],
    revisionNotes: [
      'Records are shallowly immutable final data classes.',
      'Enums can hold fields, constructors (private), and methods.',
      'Sealed classes strictly whitelist permitted subclasses.',
    ],
  },
  {
    moduleId: 'java-testing-tools',
    simpleDefinition:
      'Professional Java engineering pairs automated JUnit 5 unit tests and IDE Debugging with Maven/Gradle dependency management and Git/GitHub version control workflows.',
    detailedExplanation: [
      'JUnit 5 & Unit Testing: Automated tests verify units deterministically using Arrange-Act-Assert. Key JUnit annotations: @Test, @BeforeEach, @AfterEach, @BeforeAll, @ParameterizedTest, plus assertions assertEquals, assertThrows, assertAll.',
      'Debugging: Replace scattershot System.out prints with IDE Breakpoints, Step Over (F8), Step Into (F7), Watch expressions, and Conditional Breakpoints.',
      'Maven vs Gradle: Build tools manage third-party JARs (Maven Central), compile cycles, and packaging (mvn clean test / mvn package). Maven uses declarative XML (pom.xml); Gradle uses concise Groovy/Kotlin DSL (build.gradle) with incremental build caching.',
      'Git & GitHub: Branch cleanly (feature/...), commit atomic logical changes, run tests locally before pushing, and review diffs cleanly via Pull Requests.',
    ],
    whyWeUseIt:
      'Production teams rely on CI/CD test suites and reproducible builds to refactor safely without regressions.',
    syntax: `// JUnit 5 Sample
@Test
void divideByZeroThrowsException() {
    assertThrows(ArithmeticException.class, () -> calc.divide(10, 0));
}`,
    workingMechanism: [
      'Maven phases execute linearly: validate -> compile -> test -> package -> install.',
      'JUnit 5 creates a fresh test class instance per @Test method to isolate test state.',
    ],
    stepByStepExample: {
      scenario: 'Structuring an Arrange-Act-Assert unit test and Maven pom dependency',
      steps: [
        'Arrange inputs & mocks (e.g., PriceCalculator calc = new PriceCalculator()).',
        'Act by invoking target method calc.applyCoupon(1000, 10).',
        'Assert exact result assertEquals(900.0, actual, 0.001).',
      ],
    },
    realWorldApplications: [
      'CI pipelines running thousands of JUnit + Mockito tests before every GitHub PR merge.',
    ],
    codeExamples: [
      {
        title: 'Self-Contained Unit Assertion Runner Pattern',
        code: `public class Main {
    static int discount(int price, int pct) {
        if (pct < 0 || pct > 100) throw new IllegalArgumentException("Invalid %");
        return price - (price * pct) / 100;
    }

    static void assertEqual(int expected, int actual, String name) {
        if (expected != actual) throw new AssertionError(name + " expected " + expected + " got " + actual);
        System.out.println("PASS: " + name);
    }

    public static void main(String[] args) {
        assertEqual(900, discount(1000, 10), "TenPercentOff");
        assertEqual(1000, discount(1000, 0), "ZeroPercentOff");
    }
}`,
        expectedOutput: `PASS: TenPercentOff\nPASS: ZeroPercentOff`,
        explanation:
          'Demonstrates the core unit-test assertion principle used inside JUnit 5 without requiring external JARs in standalone preview.',
      },
    ],
    commonMistakes: [
      'Writing flaky unit tests that depend on current wall-clock time or execution order.',
      'Committing compiled target/ or build/ artifacts directly into Git (use .gitignore!).',
    ],
    advantages: [
      'High confidence when refactoring, instant regression alerts, reproducible builds across laptops & CI.',
    ],
    disadvantages: [
      'Over-mocking tests to mirror implementation details instead of behavior creates brittle test suites.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Difference between @BeforeEach and @BeforeAll in JUnit 5?',
        answer:
          '@BeforeEach executes before EVERY individual @Test method. @BeforeAll (usually static) runs strictly ONCE before all tests in the class begin.',
      },
    ],
    revisionNotes: [
      'Follow Arrange -> Act -> Assert inside every unit test.',
      'Maven uses pom.xml; Gradle uses build.gradle.',
      'Never commit compiled /target or secrets (.env) to Git.',
    ],
  },
  {
    moduleId: 'java-backend-dev',
    simpleDefinition:
      'Java Backend Development powers enterprise web APIs using HTTP fundamentals, Servlets, Spring Boot auto-configuration, Dependency Injection (IoC), REST Controllers, and Hibernate/Spring Data JPA with MySQL.',
    detailedExplanation: [
      'HTTP & Servlets: Clients send HTTP requests (GET, POST, PUT, DELETE + headers + JSON body) receiving HTTP responses (200 OK, 201 Created, 400 Bad Request, 404 Not Found, 500 Internal Error). Historically Java Servlets parsed HttpServletRequest inside Tomcat.',
      'Spring Framework & Spring Boot: Spring manages application objects (Beans) inside an IoC Container via Dependency Injection (@Autowired / Constructor Injection — constructor injection is preferred!). Spring Boot adds opinionated auto-configuration, embedded Tomcat, and starter POMs so APIs boot cleanly in seconds.',
      'REST APIs & Layered Architecture: Controller (@RestController, @GetMapping, @PostMapping) receives HTTP/JSON -> delegates business rules to Service (@Service) -> calls Repository (@Repository extending JpaRepository<Entity, Long>).',
      'Hibernate & Spring Data JPA with MySQL: ORM maps @Entity Java classes to relational MySQL tables automatically while generating parameterized SQL CRUD methods out of the box via JpaRepository.',
    ],
    whyWeUseIt:
      'Spring Boot is the #1 enterprise Java backend standard, enabling rapid creation of secure, scalable REST microservices backed by MySQL/PostgreSQL.',
    syntax: `@RestController
@RequestMapping("/api/students")
class StudentController {
    private final StudentService service;
    StudentController(StudentService service) { this.service = service; }
    @GetMapping public List<Student> all() { return service.findAll(); }
}`,
    workingMechanism: [
      'DispatcherServlet intercepts incoming HTTP requests and routes to matching @RestController handlers.',
      'Jackson serializes Java Objects/Records automatically to/from JSON payloads.',
      'Hibernate/JPA translates repository method names like findByEmail(...) into parameterized JDBC queries.',
    ],
    stepByStepExample: {
      scenario: 'Tracing an HTTP POST /api/students request through Spring Boot layers',
      steps: [
        'Client sends JSON {"name": "Kavya", "email": "k@uni.edu"} via POST.',
        '@PostMapping validates DTO (@Valid) and calls studentService.create(dto).',
        '@Service enforces business rules and calls studentRepo.save(entity).',
        'Spring Data JPA + Hibernate persists row to MySQL and Controller returns HTTP 201 Created.',
      ],
    },
    realWorldApplications: [
      'E-commerce checkout services, fintech payment APIs, SaaS multi-tenant backends, and auth microservices.',
    ],
    codeExamples: [
      {
        title: 'Clean Spring Boot Layered Architecture Blueprint (Mockable In-Memory)',
        code: `import java.util.*;

public class Main {
    record StudentDto(int id, String name) {}

    interface StudentRepo {
        void save(StudentDto s);
        List<StudentDto> findAll();
    }

    static class InMemoryRepo implements StudentRepo {
        private final List<StudentDto> db = new ArrayList<>();
        public void save(StudentDto s) { db.add(s); }
        public List<StudentDto> findAll() { return List.copyOf(db); }
    }

    static class StudentController {
        private final StudentRepo repo; // Constructor Dependency Injection
        StudentController(StudentRepo repo) { this.repo = repo; }
        String postStudent(StudentDto dto) { repo.save(dto); return "201 Created: " + dto.name(); }
    }

    public static void main(String[] args) {
        StudentController ctrl = new StudentController(new InMemoryRepo());
        System.out.println(ctrl.postStudent(new StudentDto(1, "Meera")));
    }
}`,
        expectedOutput: `201 Created: Meera`,
        explanation:
          'Demonstrates Spring’s core Constructor Dependency Injection pattern between Controller and Repository interfaces in pure compilable Java.',
      },
    ],
    commonMistakes: [
      'Using field injection (@Autowired on private field) everywhere instead of Constructor Injection (makes unit testing harder).',
      'Leaking raw JPA @Entity classes straight out of @RestController (watch out for lazy-loading JSON loops — use DTO/Record projections!).',
      'Triggering N+1 query performance problems in Hibernate @OneToMany relationships.',
    ],
    advantages: [
      'Production-ready metrics, embedded Tomcat, Spring Security, and minimal XML setup.',
    ],
    disadvantages: [
      'Annotation magic requires understanding proxy AOP & transaction boundaries thoroughly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Why prefer Constructor Injection over @Autowired Field Injection in Spring?',
        answer:
          'Constructor injection allows immutable final fields, guarantees dependencies are non-null at instantiation, exposes circular dependencies early, and allows trivial JUnit testing without starting Spring context.',
      },
      {
        difficulty: 'Advanced',
        question: 'What is @SpringBootApplication made of?',
        answer:
          'It combines @Configuration (bean source), @EnableAutoConfiguration (classpath-based setup), and @ComponentScan (auto-discovers beans in subpackages).',
      },
    ],
    revisionNotes: [
      'Controller (HTTP/DTO) -> Service (@Transactional logic) -> Repository (JPA/MySQL).',
      'Prefer Constructor Injection for all mandatory Spring beans.',
      'JPA sits atop Hibernate (ORM) which sits atop JDBC.',
    ],
  },
];
