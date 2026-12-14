import type { JavaInterviewQuestion } from '../../../types/javaInterview';

export const JAVA_INTERVIEW_PART3: JavaInterviewQuestion[] = [
  {
    "id": "q134",
    "qNum": 134,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What are generics and what problem do they solve?",
    "shortAnswer": "Generics provide compile-time type safety and remove the need for manual casting.",
    "detailedExplanation": "Generics provide type safety by allowing developers to define classes and methods with type parameters, moving type checks from runtime to compile-time. This eliminates the need for unsafe manual casting and prevents ClassCastExceptions.",
    "codeSnippet": "List<String> list = new ArrayList<>(); // compile-time check",
    "tip": "Always use parameterized types rather than raw types to catch bugs early.",
    "commonMistake": "Using raw types (e.g., List list = new ArrayList()) instead of generics, which disables type checking.",
    "followUps": [
      "What is a raw type?",
      "Can generics be used with primitives?"
    ]
  },
  {
    "id": "q135",
    "qNum": 135,
    "chapterId": "ch10-generics",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What is type erasure and what are its consequences?",
    "shortAnswer": "The compiler removes generic type info at runtime to maintain binary backward compatibility.",
    "detailedExplanation": "Type erasure is the process where the compiler removes generic type information after checking for safety, resulting in bytecode that works with non-generic code. Consequently, generic types are not available at runtime, meaning you cannot use instanceof with specific generic parameters or create arrays of a generic type.",
    "codeSnippet": "new T() // cannot instantiate type parameter;\n// workaround: pass Class token",
    "tip": "Erasure exists for backward compatibility, and the price is you cannot do new T(), new T[], or instanceof List<String>.",
    "commonMistake": "Trying to create an array of a generic type like 'new T[10]', which will result in a compiler error because the type is unknown at runtime.",
    "followUps": [
      "How do you work around the inability to create arrays of generic types?",
      "What is a 'reifiable' type?"
    ]
  },
  {
    "id": "q136",
    "qNum": 136,
    "chapterId": "ch10-generics",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "What are wildcards? Explain PECS.",
    "shortAnswer": "PECS = Producer Extends, Consumer Super. Use ? extends T to read, ? super T to write.",
    "detailedExplanation": "Wildcards solve the problem of Java generics being invariant, meaning List<String> is not a subtype of List<Object>. PECS stands for Producer Extends, Consumer Super; use 'extends' when you only read from a structure to allow subtypes, and 'super' when you only write to a structure to allow broader types.",
    "codeSnippet": "public static void copy(List<? super T> dest, List<? extends T> src)",
    "tip": "Say PECS - Producer Extends, Consumer Super and give Collections.copy signature.",
    "commonMistake": "Trying to write to a 'List<? extends T>' collection, which is disallowed because the compiler cannot guarantee the specific type being added.",
    "followUps": [
      "Why is List<Integer> not a subtype of List<Number>?",
      "What is the PECS rule for an immutable collection?"
    ]
  },
  {
    "id": "q137",
    "qNum": 137,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you write a generic class and a generic method with bounds?",
    "shortAnswer": "Use <T extends Bound> for bounded type parameters.",
    "detailedExplanation": "Bounded type parameters restrict the types that can be used as type arguments in a generic class or method. By using 'T extends Bound', you ensure that T must be a subclass of or implement the specified bound, enabling access to methods defined in the bound.",
    "codeSnippet": "public static <T extends Comparable<T>> T max(List<T> list)",
    "tip": "Naming conventions: T (type), E (element), K/V (key/value), N (number), R (result), S/U (additional types).",
    "commonMistake": "Using 'extends' for both interfaces and classes when defining multiple bounds (the correct syntax is <T extends Class & Interface1 & Interface2>).",
    "followUps": [
      "Can a generic method have multiple bounds?",
      "How do multiple bounds interact with type erasure?"
    ]
  },
  {
    "id": "q138",
    "qNum": 138,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Why can't you create a generic array?",
    "shortAnswer": "Because of type erasure, it would be unsafe, allowing a List<String> to be stored in an Object[] array, leading to a ClassCastException.",
    "detailedExplanation": "Java prohibits generic array creation because arrays are covariant and generics are invariant; allowing them would lead to heap pollution. If you could create 'new List<String>[10]', you could assign it to 'List<Object>[]' and store an Integer, causing a ClassCastException at runtime.",
    "codeSnippet": "T[] array = (T[]) new Object[10]; // standard workaround",
    "tip": "Use collections like ArrayList instead of arrays whenever possible to avoid these type-safety issues.",
    "commonMistake": "Attempting to instantiate a generic array directly, such as 'new T[10]'.",
    "followUps": [
      "What is the standard workaround for generic arrays?",
      "Why are arrays covariant while generics are not?"
    ]
  },
  {
    "id": "q139",
    "qNum": 139,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between List<Object>, List<?> and a raw List?",
    "shortAnswer": "List<Object> accepts any Object, List<?> is read-only (except null), and Raw List is for legacy compatibility and unchecked.",
    "detailedExplanation": "List<Object> is a list of any object but is invariant (cannot take List<String>). List<?> is an unknown type, making it read-only for anything other than null. A raw List bypasses all generic type checks, effectively turning off the compiler's safety warnings.",
    "codeSnippet": "unknown.add(null); // only legal addition to List<?>",
    "tip": "Always prefer List<?> over raw types to maintain some level of type safety.",
    "commonMistake": "Treating List<Object> as a universal container for any list (e.g., trying to pass a List<String> to a method expecting List<Object>).",
    "followUps": [
      "Why should you never use raw types in modern Java?",
      "When is it appropriate to use a wildcard instead of a specific type?"
    ]
  },
  {
    "id": "q140",
    "qNum": 140,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is heap pollution and @SafeVarargs?",
    "shortAnswer": "Heap pollution occurs when a variable of a parameterized type refers to an object not of that type. @SafeVarargs asserts that a varargs method does not perform unsafe operations.",
    "detailedExplanation": "Heap pollution occurs when a variable of a parameterized type refers to an object that is not of that type. The @SafeVarargs annotation allows developers to suppress warnings on methods that use varargs with generics, asserting that the method does not perform unsafe operations on the varargs array.",
    "codeSnippet": "@SafeVarargs public static <T> List<T> ListOf(T... items)",
    "tip": "Only apply @SafeVarargs to methods that are either final or static, as they cannot be overridden in a way that violates safety.",
    "commonMistake": "Applying @SafeVarargs to a non-final, non-static method, which is risky because subclasses could override the method and perform unsafe operations.",
    "followUps": [
      "How does @SafeVarargs prevent heap pollution warnings?",
      "Can varargs be safely mixed with generics without annotations?"
    ]
  },
  {
    "id": "q141",
    "qNum": 141,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Can a generic class extend another? How does inheritance work with generics?",
    "shortAnswer": "",
    "detailedExplanation": "Generic classes can extend other classes, but inheritance does not apply to the generic types themselves. Because generics are invariant, a Box<Integer> is not a subclass of Box<Number>. The compiler manages this via bridge methods, which allow subclasses to override methods with specific types while maintaining compatibility with the base class.",
    "codeSnippet": "class Box<T> {\n  \n}\nclass NumberBox<T extends Number> extends Box<T> {\n  \n}\nclass StringBox extends Box<String> {\n  \n}",
    "tip": "Understand that inheritance applies to the class structure, not the relationship between the generic type arguments.",
    "commonMistake": "Assuming that inheritance rules for classes automatically translate to their generic wrappers.",
    "followUps": [
      "What are bridge methods and why are they necessary?",
      "How do you define a subclass of a generic class while fixing the type parameter?"
    ]
  },
  {
    "id": "q142",
    "qNum": 142,
    "chapterId": "ch10-generics",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do frameworks read generic types at runtime if erasure removes them?",
    "shortAnswer": "Erasure removes the type argument from instances, but the declaration keeps it in the class file's signature attribute.",
    "detailedExplanation": "While type erasure removes generic parameters from instances at runtime, the compiler preserves them in the class metadata (the class file's signature attribute). Frameworks use reflection to read these signatures from anonymous class supertypes to reconstruct the lost generic type information.",
    "codeSnippet": "new TypeReference<List<String>>(){\n  \n}\n.getClass().getGenericSuperclass();",
    "tip": "This technique is the core of how libraries like Jackson handle JSON deserialization into generic types.",
    "commonMistake": "Trying to read generic type information directly from an object instance rather than from its class metadata/superclass definition.",
    "followUps": [
      "What is the limitation of TypeReference?",
      "Does this work for generic method parameters?"
    ]
  },
  {
    "id": "q143",
    "qNum": 143,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is serialization? How do you make a class serializable?",
    "shortAnswer": "Serialization converts an object graph into a byte stream so it can be persisted or transmitted; deserialization rebuilds it. A class opts in by implementing the marker interface Serializable.",
    "detailedExplanation": "Serialization converts an object graph into a stream of bytes for storage or transport, while deserialization restores it. Implementing the Serializable marker interface indicates a class can be serialized, and the process ignores constructors, static fields, and transient fields.",
    "codeSnippet": "public class Employee implements Serializable {\n  private static final long serialVersionUID = 1L;\n\n}",
    "tip": "Ensure all non-serializable fields are marked as transient to avoid NotSerializableException.",
    "commonMistake": "Forgetting to define serialVersionUID, which makes the class vulnerable to deserialization errors when minor code changes occur.",
    "followUps": [
      "What happens if the superclass is not serializable?",
      "Is the constructor called during deserialization?",
      "Can you serialize a Thread or a Socket?"
    ]
  },
  {
    "id": "q144",
    "qNum": 144,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is serialVersionUID and what happens if you omit it?",
    "shortAnswer": "It is the version identifier used to verify that the sender and receiver have compatible classes. If omitted, the JVM computes one, which can cause InvalidClassException upon minor class changes.",
    "detailedExplanation": "The serialVersionUID acts as a version control mechanism; the JVM compares the UID of the serialized data with the loaded class's UID. If they mismatch, the JVM throws an InvalidClassException, preventing deserialization of incompatible class definitions.",
    "codeSnippet": "private static final long serialVersionUID = 1L;",
    "tip": "Always explicitly define a serialVersionUID to maintain control over class evolution.",
    "commonMistake": "Relying on the compiler to generate the UID automatically, as different compiler implementations can result in different IDs for the same class.",
    "followUps": [
      "What happens if you change a class but do not update the serialVersionUID?",
      "When is it safe to change a class without changing its serialVersionUID?"
    ]
  },
  {
    "id": "q145",
    "qNum": 145,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is transient? How do you serialize a transient field anyway?",
    "shortAnswer": "Transient fields are ignored by default serialization. You can serialize them manually by defining writeObject and readObject hooks.",
    "detailedExplanation": "Transient fields are ignored by default Java serialization, making them useful for sensitive data (like passwords) or data that is easily recomputed. You can manually handle the serialization of these fields by defining the private 'writeObject' and 'readObject' methods in your class.",
    "codeSnippet": "private void writeObject(ObjectOutputStream out) {\n  out.defaultWriteObject();\nout.writeObject(encrypt(token));\n\n}",
    "tip": "Use transient for (1) sensitive data, (2) non-serializable references, and (3) derived/cached values.",
    "commonMistake": "Assuming a transient field will be initialized to its default value upon deserialization (it is, but the developer often needs a custom hook to restore its state).",
    "followUps": [
      "Can you serialize a static field by defining writeObject?",
      "How do you handle sensitive data during serialization?"
    ]
  },
  {
    "id": "q146",
    "qNum": 146,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Serializable vs Externalizable",
    "shortAnswer": "",
    "detailedExplanation": "Serializable is a marker interface that uses slow, automated reflection to save object state. Externalizable extends Serializable and requires implementing writeExternal and readExternal, providing the developer full manual control over which fields are serialized, resulting in better performance.",
    "codeSnippet": "public class User implements Externalizable {\n  public User() {\n  \n}\npublic void writeExternal(ObjectOutput out) {\n  ... \n}\n\n}",
    "tip": "Use Externalizable when serialization performance is critical and you need to customize the byte stream.",
    "commonMistake": "Forgetting to provide a public no-arg constructor when implementing Externalizable, which causes runtime errors during deserialization.",
    "followUps": [
      "Why is Externalizable faster than Serializable?",
      "Does Externalizable bypass the default serialization mechanism?"
    ]
  },
  {
    "id": "q147",
    "qNum": 147,
    "chapterId": "ch11-serialization",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "How does serialization break the singleton pattern, and how do you fix it?",
    "shortAnswer": "Deserialization creates a new instance. Fix by implementing the readResolve() method.",
    "detailedExplanation": "Serialization creates a new object instance, bypassing the Singleton's private constructor and creating a second instance. The 'readResolve()' method allows a class to replace the deserialized object with the intended singleton instance, returning it during the deserialization process.",
    "codeSnippet": "private Object readResolve() { return INSTANCE; }",
    "tip": "Singleton can be broken by reflection, serialization, and cloning. Enums solve all three.",
    "commonMistake": "Assuming that a private constructor is enough to protect a Singleton against all forms of access.",
    "followUps": [
      "Why are Enums the best way to implement singletons?",
      "How does reflection also break the singleton pattern?"
    ]
  },
  {
    "id": "q148",
    "qNum": 148,
    "chapterId": "ch11-serialization",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Why is Java serialization considered a security risk?",
    "shortAnswer": "Because readObject executes code from untrusted bytes, leading to gadget chain attacks.",
    "detailedExplanation": "Java serialization is a security risk because deserialization can instantiate arbitrary classes present on the classpath, leading to 'gadget chain' attacks. These chains execute unintended code during the object reconstruction process, often leading to remote code execution.",
    "codeSnippet": "in.setObjectInputFilter(filter);",
    "tip": "Avoid Java serialization for untrusted data; use formats like JSON, XML, or Protobuf instead.",
    "commonMistake": "Accepting serialized objects from network sources without implementing strict input filters.",
    "followUps": [
      "What is a gadget chain in the context of serialization?",
      "How do ObjectInputFilters help mitigate security risks?"
    ]
  },
  {
    "id": "q149",
    "qNum": 149,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What happens to a nested/aggregated object during serialization?",
    "shortAnswer": "The whole reachable object graph is serialized (depth-first) with cycle detection.",
    "detailedExplanation": "Serialization uses a depth-first search to save the entire object graph, keeping track of visited objects to handle circular references automatically. If any object in the graph is not marked as Serializable, the process throws a NotSerializableException.",
    "codeSnippet": "oos.writeObject(rootObject);",
    "tip": "Always favor serializing a DTO (Data Transfer Object) rather than a complex entity that might hold database references.",
    "commonMistake": "Serializing an entity with a lazy Hibernate collection (triggers LazyInitializationException). Always serialize a DTO.",
    "followUps": [
      "How does the JVM handle cyclic references during serialization?",
      "What happens if a nested object is not serializable?"
    ]
  },
  {
    "id": "q150",
    "qNum": 150,
    "chapterId": "ch11-serialization",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Deep copy vs shallow copy - how do you implement each?",
    "shortAnswer": "Shallow copy copies references; deep copy creates copies of the nested objects as well.",
    "detailedExplanation": "A shallow copy copies the object's fields as they are, including references to other objects. A deep copy creates a new object and recursively creates new instances of all objects referred to by the original object, ensuring the new object graph is completely independent.",
    "codeSnippet": "public Employee(Employee other) {\n  this.name = other.name;\nthis.address = new Address(other.address);\n\n}",
    "tip": "Joshua Bloch: 'avoid Cloneable'. It is broken; use a copy constructor.",
    "commonMistake": "Using 'clone()' and forgetting that it performs a shallow copy by default, leading to shared mutable state between objects.",
    "followUps": [
      "Why is the Cloneable interface considered flawed?",
      "What are the benefits of using a copy constructor over clone()?"
    ]
  },
  {
    "id": "q151",
    "qNum": 151,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is the difference between byte streams and character streams?",
    "shortAnswer": "Byte streams (InputStream/OutputStream) handle 8-bit bytes (binary). Character streams (Reader/Writer) handle 16-bit characters (Unicode/Text).",
    "detailedExplanation": "Byte streams (InputStream/OutputStream) process raw binary data as 8-bit bytes, making them ideal for images, audio, or files. Character streams (Reader/Writer) process 16-bit Unicode characters, handling character encoding translation automatically during read/write operations.",
    "codeSnippet": "InputStream is = new FileInputStream(\"file.bin\");\nReader reader = new InputStreamReader(is, StandardCharsets.UTF_8);",
    "tip": "Always specify a charset explicitly (e.g., UTF_8) rather than relying on the JVM's default, which varies across platforms.",
    "commonMistake": "Using new FileReader(file) without specifying charset (causes issues across platforms).",
    "followUps": [
      "How do you convert a Byte stream into a Character stream?",
      "When is it appropriate to use a BufferedInputStream versus a BufferedReader?"
    ]
  },
  {
    "id": "q152",
    "qNum": 152,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Why is buffering important? What does BufferedReader actually do?",
    "shortAnswer": "Buffering reduces system calls by reading/writing blocks of data rather than individual bytes, making I/O orders of magnitude faster.",
    "detailedExplanation": "Buffering reduces the frequency of expensive system calls by reading or writing large chunks of data into an internal memory buffer. BufferedReader, specifically, reads large blocks from the underlying stream into a buffer, allowing it to parse characters and find line delimiters in memory rather than hitting the disk for every byte.",
    "codeSnippet": "new BufferedReader(new InputStreamReader(new FileInputStream(f), UTF_8))",
    "tip": "Java I/O is a classic example of the Decorator pattern.",
    "commonMistake": "Wrapping a BufferedReader around another BufferedReader, which adds unnecessary layers and memory overhead.",
    "followUps": [
      "What happens to the buffer if an exception occurs during reading?",
      "Can you manually flush a BufferedReader?"
    ]
  },
  {
    "id": "q153",
    "qNum": 153,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is NIO.2 (java.nio.file) and how is it better than java.io.File?",
    "shortAnswer": "NIO.2 (Path/Files) provides better exception handling, atomic operations, symbolic link support, and lazy directory streaming.",
    "detailedExplanation": "NIO.2 (java.nio.file) is a modern replacement for the legacy java.io.File API, providing robust exception handling and better support for file attributes. It introduces the Path interface for path manipulation and the Files class, which offers atomic operations, symbolic link support, and efficient directory walking capabilities.",
    "codeSnippet": "Files.delete(Path.of(\"file.txt\"));\n// Throws Exception instead of returning false",
    "tip": "Use Files.walk() or Files.list() for memory-efficient directory traversal compared to File.listFiles().",
    "commonMistake": "Continuing to use File.exists() and File.delete() in new code instead of leveraging the more descriptive Path/Files API.",
    "followUps": [
      "How do you handle symbolic links when walking a directory tree?",
      "What are the benefits of using Path over File for URI handling?"
    ]
  },
  {
    "id": "q154",
    "qNum": 154,
    "chapterId": "ch12-file-io",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "How do you read a 10 GB file without running out of memory?",
    "shortAnswer": "Stream the data line-by-line or chunk-by-chunk instead of loading the entire file into memory.",
    "detailedExplanation": "To process massive files without exceeding heap limits, you must stream data rather than loading it entirely into memory. Approaches include using Files.lines() for line-by-line processing, BufferedReader for manual chunking, or Memory-Mapped files (MappedByteBuffer) for efficient access to large disk files through virtual memory.",
    "codeSnippet": "Files.lines(path, StandardCharsets.UTF_8).filter(l -> l.contains(\"ERROR\")).count();",
    "tip": "Memory-mapped files are particularly useful for random access to very large files that exceed RAM capacity.",
    "commonMistake": "Using Files.readAllLines(), which loads the entire file content into an ArrayList and triggers an OutOfMemoryError for large inputs.",
    "followUps": [
      "How would you handle a file that doesn't have line breaks?",
      "How do you safely close the resources when using Files.lines()?"
    ]
  },
  {
    "id": "q155",
    "qNum": 155,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between blocking IO, NIO and asynchronous IO?",
    "shortAnswer": "Varies by model: Blocking IO uses one thread per connection, Non-blocking NIO uses one thread for many connections via selector, Async IO uses OS notifications via callbacks/Future, Virtual threads allow plain blocking code with non-blocking scale.",
    "detailedExplanation": "Blocking I/O requires one dedicated thread per connection, often leading to thread-exhaustion. NIO uses non-blocking selectors to handle multiple connections with few threads by registering interest in I/O events, while Asynchronous I/O (AIO) uses OS-level notifications to trigger completion handlers. Java's Virtual Threads simplify this by allowing developers to write blocking code that scales as effectively as non-blocking I/O.",
    "codeSnippet": "Selector selector = Selector.open(); // Traditional NIO approach",
    "tip": "Virtual threads let you write plain blocking code and still get non-blocking scalability, which removes most of the reason to hand-write NIO selector loops.",
    "commonMistake": "Assuming that non-blocking I/O is always faster; it is more complex and only provides benefits when connection counts are extremely high.",
    "followUps": [
      "Under what circumstances would you choose NIO over Virtual Threads?",
      "What is the role of a Channel in the NIO architecture?"
    ]
  },
  {
    "id": "q156",
    "qNum": 156,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Write code to copy a file, count word frequency and find the largest file in a directory.",
    "shortAnswer": "",
    "detailedExplanation": "File operations are handled efficiently via the java.nio.file.Files utility class. You can copy files with Files.copy, perform stream-based frequency analysis on text files using Files.lines combined with Collectors.groupingBy, and find the largest file by walking the file tree using Files.walk.",
    "codeSnippet": "Files.copy(source, target, StandardCopyOption.REPLACE_EXISTING);",
    "tip": "Always combine these operations within a try-with-resources block to ensure files are closed, especially when working with Stream-based file readers.",
    "commonMistake": "Ignoring the StandardCopyOption and failing to specify behaviors for existing files, which can cause IOException on overwrite.",
    "followUps": [
      "How do you handle permissions errors when walking large directory trees?",
      "How would you parallelize the word frequency counting?"
    ]
  },
  {
    "id": "q157",
    "qNum": 157,
    "chapterId": "ch12-file-io",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What happens if you forget to close a stream?",
    "shortAnswer": "You leak a native file descriptor. The OS limit is eventually hit, leading to 'Too many open files' errors, and buffered writers lose unflushed data.",
    "detailedExplanation": "Failing to close a stream leaks native OS file descriptors, eventually hitting the process limit and causing 'Too many open files' exceptions. Furthermore, buffered streams may not flush remaining data in the buffer to the destination if not explicitly closed or flushed, leading to data corruption.",
    "codeSnippet": "try (var in = Files.newInputStream(path);\nvar out = Files.newOutputStream(dest)) {\n  in.transferTo(out);\n\n}",
    "tip": "Use the try-with-resources statement to guarantee that streams are closed automatically even if an exception occurs.",
    "commonMistake": "Manually calling close() in a finally block without null-checks, which can throw secondary NullPointerExceptions.",
    "followUps": [
      "How can you check the current number of open file descriptors on a Linux system?",
      "What is the purpose of AutoCloseable in the context of streams?"
    ]
  },
  {
    "id": "q158",
    "qNum": 158,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is an ExecutorService and why is it better than creating threads?",
    "shortAnswer": "It decouples task submission from execution. Threads are REUSED. It avoids per-task creation costs (stack memory, syscalls), provides back-pressure via queues, and offers lifecycle management (Future).",
    "detailedExplanation": "ExecutorService decouples task submission from execution by maintaining a managed pool of worker threads. This avoids the overhead of thread creation and destruction for every task and provides mechanisms for queuing, thread reuse, and task lifecycle tracking through Future objects.",
    "codeSnippet": "ExecutorService pool = Executors.newFixedThreadPool(8);",
    "tip": "Always prefer ExecutorService over manually creating 'new Thread()' for task execution in enterprise applications.",
    "commonMistake": "Forgetting to shut down the pool, keeping the JVM alive forever.",
    "followUps": [
      "How does a Future handle the result of an asynchronous computation?",
      "What happens to queued tasks if the thread pool is shut down?"
    ]
  },
  {
    "id": "q159",
    "qNum": 159,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "Explain the Executors factory methods and why you should avoid them.",
    "shortAnswer": "Factory methods like newFixedThreadPool and newCachedThreadPool often use unbounded queues, which can lead to OutOfMemoryErrors.",
    "detailedExplanation": "The factory methods in the Executors class, like newFixedThreadPool, use unbounded LinkedBlockingQueues by default. This allows the queue to grow indefinitely under load, leading to OutOfMemoryErrors instead of failing fast or applying back-pressure; therefore, one should construct ThreadPoolExecutor manually.",
    "codeSnippet": "new ThreadPoolExecutor(4, 16, 60L, TimeUnit.SECONDS, new ArrayBlockingQueue<>(1000));",
    "tip": "Say 'I avoid Executors.newFixedThreadPool because its unbounded queue turns back-pressure into OutOfMemoryError — I construct ThreadPoolExecutor with a bounded queue and CallerRunsPolicy'.",
    "commonMistake": "Using Executors.newCachedThreadPool in high-load scenarios, which creates an unbounded number of threads and can crash the JVM.",
    "followUps": [
      "What is the role of a ThreadFactory in the constructor?",
      "When would you choose a CallerRunsPolicy as a rejection handler?"
    ]
  },
  {
    "id": "q160",
    "qNum": 160,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "How does ThreadPoolExecutor decide to queue vs create a thread?",
    "shortAnswer": "Core threads are filled first. If the queue accepts the task, it waits there. Only after the queue is full are non-core threads created (up to maxPoolSize).",
    "detailedExplanation": "When a task is submitted, the executor first attempts to use a core thread. If all core threads are busy, the executor attempts to place the task in the queue; if the queue is full, it will spawn new threads up to the maximum pool size. If the maximum is reached and the queue is full, the RejectedExecutionHandler is triggered.",
    "codeSnippet": "// Flow: corePool -> queue -> maxPool -> reject",
    "tip": "Remember that an unbounded queue prevents the executor from ever creating more than corePoolSize threads.",
    "commonMistake": "Setting maximumPoolSize=100 with a default unbounded queue; you will only ever get corePoolSize threads.",
    "followUps": [
      "What happens if the queue size is set to zero?",
      "How does the keepAliveTime impact threads beyond the core count?"
    ]
  },
  {
    "id": "q161",
    "qNum": 161,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "synchronized VS ReentrantLock — when do you need the lock?",
    "shortAnswer": "synchronized is implicit and JVM-optimized. ReentrantLock is explicit and provides advanced features like tryLock (no blocking), timeouts, interruptibility, fairness, and multiple conditions.",
    "detailedExplanation": "Synchronized is a language-level keyword that is simpler to use and often better optimized by the JIT compiler, but it is inflexible. ReentrantLock provides advanced features like interruptible locks, fairness policies, timeout support (tryLock), and multiple Condition variables for finer-grained thread signalling.",
    "codeSnippet": "lock.lock();\ntry {\n  /* protected code */ \n}\nfinally {\n  lock.unlock();\n\n}",
    "tip": "Default to synchronized for simplicity; reach for ReentrantLock only when you need tryLock, timeout, interruptibility, fairness or multiple conditions.",
    "commonMistake": "Failing to release a ReentrantLock in a finally block, which causes permanent deadlocks if an exception is thrown.",
    "followUps": [
      "What is the difference between fairness and non-fairness in ReentrantLock?",
      "When should you use ReadWriteLock instead of ReentrantLock?"
    ]
  },
  {
    "id": "q162",
    "qNum": 162,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What are atomic classes and how does CAS work?",
    "shortAnswer": "Atomic classes provide lock-free thread-safe operations using Compare-And-Swap (CAS), a CPU instruction that updates a value only if it equals the expected value.",
    "detailedExplanation": "Atomic classes (e.g., AtomicInteger) leverage CPU-level Compare-And-Swap (CAS) instructions to perform thread-safe updates without traditional locks. CAS attempts to set a variable only if its current value matches an expected value; if the update fails because the value changed, the operation typically retries in a loop.",
    "codeSnippet": "while (!compareAndSet(current, next));",
    "tip": "For high contention, prefer LongAdder or DoubleAdder over AtomicLong, as they reduce contention by maintaining internal sub-variables.",
    "commonMistake": "Ignoring the ABA problem, where a value changes from A to B and back to A, potentially causing a CAS to succeed when it should have failed.",
    "followUps": [
      "What is the ABA problem and how do you solve it?",
      "How does LongAdder perform better than AtomicLong under high contention?"
    ]
  },
  {
    "id": "q163",
    "qNum": 163,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain CountDownLatch, CyclicBarrier, Semaphore and Phaser.",
    "shortAnswer": "These are synchronisers for thread coordination. Latch waits for N events (one-shot); Barrier waits for N threads (resettable); Semaphore limits concurrent access; Phaser is a more flexible/dynamic barrier.",
    "detailedExplanation": "CountDownLatch allows one or more threads to wait for a set of operations to complete. CyclicBarrier allows a fixed number of threads to wait for each other at a common barrier point and is reusable. Semaphore controls access to a resource via permits, while Phaser acts as a more flexible, reusable, and dynamic version of a barrier.",
    "codeSnippet": "CountDownLatch latch = new CountDownLatch(3);\nlatch.countDown();\nlatch.await();",
    "tip": "The one-line distinction: a latch waits for events and cannot be reset; a barrier waits for threads and resets automatically.",
    "commonMistake": "Attempting to reset a CountDownLatch; once the count reaches zero, it cannot be reused.",
    "followUps": [
      "In what scenario would you choose Semaphore over a standard lock?",
      "How does Phaser differ from CyclicBarrier in handling dynamic thread registration?"
    ]
  },
  {
    "id": "q164",
    "qNum": 164,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is the Fork/Join framework and work stealing?",
    "shortAnswer": "Fork/Join divides large tasks into smaller subtasks (recursive decomposition) and executes them in parallel. Work stealing allows idle worker threads to take tasks from the back of other workers' deques.",
    "detailedExplanation": "The Fork/Join framework implements a divide-and-conquer strategy by breaking large tasks into smaller sub-tasks (fork) and aggregating the results (join). It uses work-stealing, where idle threads pull tasks from the back of the work queues of busy threads, maximizing CPU utilization in multi-core environments.",
    "codeSnippet": "ForkJoinPool.commonPool().invoke(new SumTask(data, 0, data.length));",
    "tip": "Use the common pool for tasks to avoid the overhead of creating custom pools unless you need strict isolation.",
    "commonMistake": "Performing blocking operations inside a ForkJoinTask, which can lead to thread starvation across the entire pool.",
    "followUps": [
      "Why is work-stealing more efficient than simple load balancing?",
      "What is the difference between RecursiveTask and RecursiveAction?"
    ]
  },
  {
    "id": "q165",
    "qNum": 165,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "Difference between shutdown() and shutdownNow()?",
    "shortAnswer": "shutdown() stops accepting tasks and allows currently running tasks to finish. shutdownNow() attempts to interrupt running tasks and discards queued tasks, returning a list of pending tasks.",
    "detailedExplanation": "shutdown() prevents new tasks from being submitted but allows currently running and queued tasks to complete execution. shutdownNow() attempts to stop all actively executing tasks by sending an interrupt signal and drains the waiting task queue, returning them as a list to the caller.",
    "codeSnippet": "List<Runnable> pending = executor.shutdownNow();",
    "tip": "Always check for Thread.interrupted() in your tasks to ensure they respect the interrupt signal sent by shutdownNow().",
    "commonMistake": "Assuming shutdownNow() kills tasks; it only interrupts them. Tasks must check Thread.interrupted().",
    "followUps": [
      "How do you gracefully wait for all tasks to finish after calling shutdown()?",
      "What happens to tasks that are submitted after shutdown() has been called?"
    ]
  },
  {
    "id": "q166",
    "qNum": 166,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "How do you handle exceptions in an ExecutorService?",
    "shortAnswer": "Exceptions inside submit() are swallowed into the Future; they only appear when calling get(). Exceptions inside execute() propagate to the thread's UncaughtExceptionHandler.",
    "detailedExplanation": "Exceptions in tasks submitted via submit() are encapsulated in the returned Future; they surface only upon calling get(). Exceptions in tasks executed via execute() trigger the thread's UncaughtExceptionHandler, often printing to stderr unless handled. To ensure visibility, wrap task logic in try-catch blocks or use a ThreadFactory that assigns a custom UncaughtExceptionHandler.",
    "codeSnippet": "pool.submit(() -> {\n  try {\n  doWork();\n\n}\ncatch (Exception e) {\n  log.error(e);\n\n}\n\n}\n);",
    "tip": "The difference between submit() and execute() for exception visibility is a frequent interview question.",
    "commonMistake": "Assuming exceptions will crash the main application thread; in an Executor, they are silently swallowed if not retrieved from the Future or handled in the task.",
    "followUps": [
      "How can you set a global exception handler for all threads in a pool?",
      "Why does a silent exception in a scheduled task cause the recurring execution to stop?"
    ]
  },
  {
    "id": "q167",
    "qNum": 167,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is ScheduledExecutorService? scheduleAtFixedRate VS scheduleWithFixedDelay?",
    "shortAnswer": "ScheduledExecutorService manages tasks in the future. scheduleAtFixedRate starts at a fixed interval regardless of duration (can bunch up). scheduleWithFixedDelay starts after the previous task finishes (guarantees a gap).",
    "detailedExplanation": "ScheduledExecutorService handles delayed or periodic tasks. scheduleAtFixedRate schedules tasks based on the initial start time, potentially causing execution overlaps if the task duration exceeds the period. scheduleWithFixedDelay ensures a constant gap between the completion of one execution and the start of the next, preventing overlap.",
    "codeSnippet": "sched.scheduleAtFixedRate(task, 0, 5, TimeUnit.SECONDS);",
    "tip": "Always account for task execution duration; if a task takes longer than the interval in FixedRate, it will run immediately after finishing to catch up.",
    "commonMistake": "If a scheduled task throws an uncaught exception, the schedule is cancelled silently and never runs again.",
    "followUps": [
      "How do you handle tasks that might take longer than the fixed rate interval?",
      "What happens to the thread pool if the scheduled task is extremely long-running?"
    ]
  },
  {
    "id": "q168",
    "qNum": 168,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What are the concurrent collections and when do you use each?",
    "shortAnswer": "Concurrent collections provide thread-safe alternatives to standard collections. Examples include ConcurrentHashMap for high concurrency, CopyOnWriteArrayList for read-heavy sets, and blocking queues for producer-consumer.",
    "detailedExplanation": "Concurrent collections provide thread-safety without global locks. ConcurrentHashMap is optimized for high-concurrency read/write operations; CopyOnWriteArrayList is suited for read-heavy scenarios where updates are rare and involve full array replacement; BlockingQueues (ArrayBlockingQueue) manage producer-consumer handoffs using thread-blocking primitives.",
    "codeSnippet": "Map<String, String> map = new ConcurrentHashMap<>();\nList<String> list = new CopyOnWriteArrayList<>();",
    "tip": "Use ConcurrentHashMap over synchronized Map for almost all high-performance scenarios.",
    "commonMistake": "Assuming that thread-safe collections make compound operations (like check-then-act) atomic; use putIfAbsent or computeIfAbsent for atomic operations.",
    "followUps": [
      "When would you prefer ConcurrentSkipListMap over ConcurrentHashMap?",
      "How does the iterator of ConcurrentHashMap handle concurrent structural modifications?"
    ]
  },
  {
    "id": "q169",
    "qNum": 169,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "What is Future and its limitations?",
    "shortAnswer": "null",
    "detailedExplanation": "Future represents the result of an asynchronous computation. Its primary limitations are the inability to attach completion callbacks, the blocking nature of get(), lack of chaining support for multi-stage pipelines, and the inability to manually trigger completion. CompletableFuture addresses these by providing a functional API for orchestration and asynchronous pipelining.",
    "codeSnippet": "Future<String> f = pool.submit(task);\nf.isDone();\nf.cancel(true);\nString e = f.get();",
    "tip": "Prefer CompletableFuture in modern Java to avoid blocking the calling thread unnecessarily.",
    "commonMistake": "Blocking on get() inside a critical path, which negates the benefits of asynchronous execution.",
    "followUps": [
      "How do you combine multiple Futures in Java 8+?",
      "What is the difference between exceptionally() and handle() in CompletableFuture?"
    ]
  },
  {
    "id": "q170",
    "qNum": 170,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "How would you implement a thread-safe cache with expiry?",
    "shortAnswer": "null",
    "detailedExplanation": "A thread-safe cache can be implemented using ConcurrentHashMap and the computeIfAbsent method to ensure atomic creation of values. For expiry, wrap entries in a container class containing a timestamp and validate the timestamp upon retrieval, replacing the value if it has expired.",
    "codeSnippet": "map.compute(key, (k, existing) -> existing == null || existing.expired() ? new Entry<>(loader.apply(k), System.nanoTime() + ttlNanos) : existing);",
    "tip": "For enterprise-grade applications, use established libraries like Caffeine or Guava Cache instead of rolling a custom implementation.",
    "commonMistake": "Calling a slow or recursive loader inside computeIfAbsent. It holds the bin lock, so a long load blocks other keys in the same bin, and recursion on the same map can deadlock.",
    "followUps": [
      "How can you implement LRU eviction manually?",
      "What are the concurrency trade-offs of using a single global lock versus computeIfAbsent?"
    ]
  },
  {
    "id": "q171",
    "qNum": 171,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [
      "EXPERT"
    ],
    "question": "What is false sharing and why does it matter?",
    "shortAnswer": "Two independent variables that happen to sit on the same 64-byte CPU cache line. When one core writes to its variable, the whole line is invalidated on every other core — so unrelated threads slow each other down dramatically.",
    "detailedExplanation": "False sharing occurs when unrelated variables residing on the same CPU cache line (typically 64 bytes) are modified by different threads. When one thread modifies its variable, the CPU invalidates the cache line for all other cores, forcing them to reload from memory even if their specific data didn't change, causing performance degradation.",
    "codeSnippet": "class Padded {\n  volatile long a;\nlong p1, p2, p3, p4, p5, p6, p7;\nvolatile long b;\n\n}",
    "tip": "Use the @Contended annotation (internal JVM annotation) to handle padding automatically if allowed in your environment.",
    "commonMistake": "Trying to solve performance issues with padding before verifying the bottleneck with a profiler or hardware counters.",
    "followUps": [
      "How does the Java Memory Model relate to cache lines?",
      "Are there risks to using excessive padding in your data structures?"
    ]
  },
  {
    "id": "q172",
    "qNum": 172,
    "chapterId": "ch13-concurrency",
    "difficulty": "Advanced",
    "tags": [],
    "question": "How would you rate-limit an API in Java?",
    "shortAnswer": "null",
    "detailedExplanation": "Rate limiting restricts the frequency of operations. A Semaphore can limit concurrent access to a resource, while a Token Bucket algorithm is ideal for controlling requests over time by granting tokens at a fixed rate, allowing for short bursts of traffic.",
    "codeSnippet": "public synchronized boolean tryConsume() {\n  refill();\nif (tokens >= 1) {\n  tokens--;\nreturn true;\n\n}\nreturn false;\n\n}",
    "tip": "Consider using Bucket4j or Resilience4j for robust, production-ready rate limiting.",
    "commonMistake": "Implementing rate limiting with Thread.sleep(), which wastes system resources and threads.",
    "followUps": [
      "How do you implement a distributed rate limiter across multiple application instances?",
      "What is the difference between leaky bucket and token bucket algorithms?"
    ]
  },
  {
    "id": "q173",
    "qNum": 173,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Implement a thread-safe Singleton. Compare all approaches.",
    "shortAnswer": "null",
    "detailedExplanation": "The Bill Pugh Singleton (Static Inner Class) is generally the best approach as it is lazy-loaded, thread-safe by class-loading guarantees, and performant. Enum singletons are considered the most robust as they handle serialization and reflection attacks automatically. Avoid synchronized methods due to performance overhead.",
    "codeSnippet": "public enum EnumSingleton { INSTANCE; public void doWork() {} }",
    "tip": "Ending with 'in a Spring application I would not write a singleton at all - a @Component is already a singleton per container, and it is testable and injectable' shows real-world judgement.",
    "commonMistake": "Using 'double-checked locking' without the volatile keyword, which can lead to partially initialized objects due to instruction reordering.",
    "followUps": [
      "How does Java ensure that Enum instances are truly singletons?",
      "Why is the Bill Pugh approach considered superior to Eager initialization?"
    ]
  },
  {
    "id": "q174",
    "qNum": 174,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Factory and Abstract Factory patterns.",
    "shortAnswer": "null",
    "detailedExplanation": "The Factory pattern provides an interface for creating objects in a superclass but allows subclasses to alter the type of objects created. The Abstract Factory provides an interface for creating families of related objects without specifying their concrete classes. Centralizing creation via a registry of Suppliers improves maintainability.",
    "codeSnippet": "private static final Map<String, Supplier<Service>> registry = Map.of(\"A\", ServiceA::new);",
    "tip": "Use a Map of functional suppliers to replace bulky switch-case or if-else blocks in factory classes.",
    "commonMistake": "Hardcoding concrete implementations inside the factory instead of injecting a registry or using configuration.",
    "followUps": [
      "How can Spring simplify the implementation of a Factory pattern?",
      "When is the Factory pattern overkill for a project?"
    ]
  },
  {
    "id": "q175",
    "qNum": 175,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Implement the Builder pattern. Why is it better than a telescoping constructor?",
    "shortAnswer": "null",
    "detailedExplanation": "The Builder pattern separates the construction of a complex object from its representation. It is superior to telescoping constructors because it provides readability, prevents 'telescoping' parameter complexity, allows for incremental construction, and enforces immutability by setting fields via the build() method.",
    "codeSnippet": "HttpRequest req = HttpRequest.builder(\"https://api.example.com/orders\").method(\"POST\").build();",
    "tip": "Use Lombok's @Builder to eliminate boilerplate while maintaining clean, readable code.",
    "commonMistake": "Making the builder objects mutable without proper validation inside the build() method.",
    "followUps": [
      "Can you implement the Builder pattern without Lombok?",
      "How does the Builder pattern handle optional vs. mandatory parameters?"
    ]
  },
  {
    "id": "q176",
    "qNum": 176,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Strategy pattern and how it removes if-else chains.",
    "shortAnswer": "null",
    "detailedExplanation": "The Strategy pattern defines a family of algorithms, encapsulates each one, and makes them interchangeable. By using a strategy interface and a registry, you eliminate complex if-else or switch-case chains, allowing the runtime to select the appropriate implementation based on context.",
    "codeSnippet": "private final Map<String, PaymentStrategy> strategies;\npublic PaymentResult pay(String type, BigDecimal amount) {\n  return strategies.getOrDefault(type, this::unsupported).pay(amount);\n\n}",
    "tip": "Inject all strategies into a Map automatically using Spring's dependency injection capabilities.",
    "commonMistake": "Hardcoding the selection logic inside the main class instead of using a registry or factory to resolve the strategy.",
    "followUps": [
      "How would you handle a new strategy being added to the system dynamically?",
      "What is the primary difference between the Strategy pattern and the State pattern?"
    ]
  },
  {
    "id": "q177",
    "qNum": 177,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Observer pattern.",
    "shortAnswer": "null",
    "detailedExplanation": "The Observer pattern defines a one-to-many dependency where one object (the subject) notifies its dependents (observers) of state changes. Use CopyOnWriteArrayList to store listeners to ensure thread-safe iteration while notifying, especially if listeners might be added or removed during the notification process.",
    "codeSnippet": "listeners.forEach(l -> l.onOrderPlaced(o));",
    "tip": "In Spring, use the built-in ApplicationEventPublisher and @EventListener to decouple components.",
    "commonMistake": "Not removing listeners when they are destroyed, leading to memory leaks.",
    "followUps": [
      "How do you handle synchronous vs. asynchronous observers?",
      "Why is memory management a common issue with the Observer pattern?"
    ]
  },
  {
    "id": "q178",
    "qNum": 178,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Decorator pattern with a JDK example.",
    "shortAnswer": "null",
    "detailedExplanation": "The Decorator pattern attaches additional responsibilities to an object dynamically by wrapping the original object in a decorator class that implements the same interface. This provides a flexible alternative to subclassing for extending functionality, as seen in the java.io package where streams are wrapped repeatedly.",
    "codeSnippet": "new GZIPInputStream(new BufferedInputStream(new FileInputStream(\"data.gz\")));",
    "tip": "Use decorators when you need to add features like logging, caching, or encryption to existing components without modifying their source code.",
    "commonMistake": "Creating decorators that significantly deviate from the contract of the interface they wrap.",
    "followUps": [
      "What are the disadvantages of having too many decorators in a chain?",
      "How does the Decorator pattern compare to the Proxy pattern?"
    ]
  },
  {
    "id": "q179",
    "qNum": 179,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Explain the Proxy pattern and dynamic proxies.",
    "shortAnswer": "null",
    "detailedExplanation": "The Proxy pattern provides a surrogate or placeholder for another object to control access to it. Dynamic proxies (java.lang.reflect.Proxy) generate a wrapper at runtime, allowing developers to intercept method calls without explicit implementation of the target interface, which is the foundation of frameworks like Spring AOP.",
    "codeSnippet": "Proxy.newProxyInstance(Service.class.getClassLoader(), new Class<?>[] {\n  Service.class \n}\n, new LoggingProxy(realService));",
    "tip": "Say that Spring uses JDK dynamic proxies when the bean implements an interface and CGLIB subclass proxies otherwise. Explains why @Transactional called within the same class doesn't start a transaction.",
    "commonMistake": "Assuming that a proxy method call inside the same class will trigger its own proxy logic (self-invocation does not pass through the proxy).",
    "followUps": [
      "Explain why @Transactional does not work when calling a method from another method in the same class.",
      "What is the performance overhead of using reflection-based dynamic proxies?"
    ]
  },
  {
    "id": "q180",
    "qNum": 180,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Template Method and Adapter patterns.",
    "shortAnswer": "null",
    "detailedExplanation": "The Template Method pattern defines the skeleton of an algorithm in a base class, deferring some steps to subclasses for customization without changing the algorithm's structure. The Adapter pattern converts the interface of a class into another interface that clients expect, allowing incompatible classes to work together.",
    "codeSnippet": "public abstract class Base {\n  public final void run() {\n  step1();\nstep2();\n\n}\n\n}",
    "tip": "Use Template Method to enforce rigid execution workflows while allowing granular flexibility in specific business logic steps.",
    "commonMistake": "Overusing the Adapter pattern instead of refactoring the target interface if you have control over the source code.",
    "followUps": [
      "How do you use protected methods to facilitate the Template Method pattern?",
      "In what scenario would an Adapter be preferred over a Decorator?"
    ]
  },
  {
    "id": "q181",
    "qNum": 181,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Which design patterns are used inside the JDK? Name at least ten.",
    "shortAnswer": "null",
    "detailedExplanation": "Design patterns in the JDK provide standard, proven solutions for recurring object-oriented problems. These patterns allow developers to understand complex framework code by recognizing structural and behavioral conventions used by Java's library designers.",
    "codeSnippet": "Singleton (Runtime), Factory (Calendar.getInstance), Builder (StringBuilder), Strategy (Comparator), Template Method (AbstractList), Prototype (Object.clone), Command (Runnable), Decorator (BufferedReader), Observer (java.util.Flow), Iterator (Iterator), Adapter (Arrays.asList), Proxy (java.lang.reflect.Proxy), Flyweight (Integer.valueOf), Chain of Responsibility (Servlet Filter).",
    "tip": "Focus on understanding *why* these patterns exist in the JDK (e.g., performance, API extensibility, or memory efficiency).",
    "commonMistake": "Confusing a pattern implementation with standard language features (e.g., mistaking basic composition for the Decorator pattern).",
    "followUps": [
      "Can you implement the Singleton pattern in a thread-safe way?",
      "How does the Flyweight pattern specifically reduce memory usage in the Integer.valueOf(n) cache?"
    ]
  },
  {
    "id": "q182",
    "qNum": 182,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is dependency injection and what problem does it solve?",
    "shortAnswer": "null",
    "detailedExplanation": "Dependency Injection (DI) is a technique where an object receives its dependencies from an external entity rather than constructing them internally. This achieves loose coupling, enabling better unit testing, easier maintenance, and flexible configuration management.",
    "codeSnippet": "public OrderService(OrderRepository repo) { this.repo = repo; }",
    "tip": "Constructor Injection, always",
    "commonMistake": "Overusing DI to inject objects into other objects that should be simple POJOs, leading to 'DI bloat'.",
    "followUps": [
      "What are the benefits of constructor injection over setter injection?",
      "How does dependency injection facilitate mocking during unit testing?"
    ]
  },
  {
    "id": "q183",
    "qNum": 183,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is an anti-pattern? Name a few you have removed.",
    "shortAnswer": "null",
    "detailedExplanation": "An anti-pattern is a common response to a recurring problem that is usually ineffective and risks being highly counterproductive. Identifying and removing them is essential for reducing technical debt and improving long-term system maintainability.",
    "codeSnippet": "Examples: God Classes (classes doing too much), Anemic Domain Models (classes with only getters/setters), Magic Numbers, Hardcoded URLs, and Swallowing Exceptions.",
    "tip": "When refactoring, use the 'Boy Scout Rule': leave the code slightly cleaner than you found it.",
    "commonMistake": "Attempting to fix architectural anti-patterns with minor syntax cleanups without addressing the underlying design flaw.",
    "followUps": [
      "How do you handle the 'God Class' problem during a refactor?",
      "Why is 'Swallowing Exceptions' considered a critical production risk?"
    ]
  },
  {
    "id": "q184",
    "qNum": 184,
    "chapterId": "ch14-design-patterns",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Flyweight pattern with a Java example.",
    "shortAnswer": "Flyweight shares immutable instances instead of creating duplicates to save memory.",
    "detailedExplanation": "The Flyweight pattern minimizes memory usage by sharing as much data as possible with other similar objects. It is used when an application needs to create a massive number of objects, many of which share state that can be externalized.",
    "codeSnippet": "public class Currency {\n  private static final Map<String, Currency> CACHE = new ConcurrentHashMap<>();\nprivate String code;\nprivate Currency(String code) {\n  this.code = code;\n\n}\npublic static Currency of(String code) {\n  return CACHE.computeIfAbsent(code, Currency::new);\n\n}\n\n}",
    "tip": "Apply Flyweight only when object creation is a memory bottleneck; otherwise, the extra complexity is not justified.",
    "commonMistake": "Using mutable state within a Flyweight object, which invalidates the sharing mechanism and causes cross-thread bugs.",
    "followUps": [
      "What is the difference between intrinsic and extrinsic state in Flyweight?",
      "Is the String Pool in Java an example of the Flyweight pattern?"
    ]
  },
  {
    "id": "q185",
    "qNum": 185,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is Inversion of Control and Dependency Injection in Spring?",
    "shortAnswer": "IoC means the framework controls object creation and wiring. DI is how IoC is implemented by instantiating and injecting dependencies.",
    "detailedExplanation": "Inversion of Control (IoC) shifts the responsibility of object lifecycle and wiring from the application code to the framework. Dependency Injection is the primary mechanism by which the Spring IoC container provides required components to classes.",
    "codeSnippet": "@Service public class OrderService {\n  private final OrderRepository repo;\nprivate final PaymentGateway gateway;\npublic OrderService(OrderRepository repo, PaymentGateway gateway) {\n  this.repo = repo;\nthis.gateway = gateway;\n\n}\n\n}",
    "tip": "Use constructor injection to ensure dependencies are immutable and fully initialized before the bean is used.",
    "commonMistake": "Creating a circular dependency where Bean A requires Bean B and Bean B requires Bean A, preventing startup.",
    "followUps": [
      "Constructor vs setter vs field Injection - which and why?",
      "What happens with two beans of the same type? (@Qualifier or @Primary)",
      "How does Spring resolve a circular dependency? (It fails for constructor injection; @Lazy or redesign.)"
    ]
  },
  {
    "id": "q186",
    "qNum": 186,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What are Spring bean scopes?",
    "shortAnswer": "Defines the lifecycle and visibility of a bean instance.",
    "detailedExplanation": "Spring bean scopes determine the instance lifecycle and accessibility of a bean within the application context. Choosing the correct scope is critical for managing state in a concurrent environment.",
    "codeSnippet": "Singleton: Single instance (default);\nPrototype: New instance per request;\nRequest/Session: Web-scoped instances tied to HTTP lifecycle.",
    "tip": "Singleton beans must be stateless — a mutable field in a singleton is shared across every concurrent request and is a real production bug.",
    "commonMistake": "Injecting a prototype bean into a singleton. It is resolved once at startup, so you get the same instance forever. Use ObjectProvider<T>, a Provider, or method injection.",
    "followUps": [
      "How do you inject a prototype bean into a singleton bean correctly?",
      "Why is the default scope singleton?"
    ]
  },
  {
    "id": "q187",
    "qNum": 187,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Explain the Spring bean lifecycle.",
    "shortAnswer": "The process from instantiation to destruction.",
    "detailedExplanation": "The Spring bean lifecycle encompasses the full sequence of events from bean instantiation, dependency injection, and configuration to post-initialization processing and final destruction.",
    "codeSnippet": "@Component public class CacheWarmer {\n  @PostConstruct public void init() {\n  loadCache();\n\n}\n@PreDestroy public void cleanup() {\n  flushToDisk();\n\n}\n\n}",
    "tip": "Use @PostConstruct and @PreDestroy for standard initialization and cleanup rather than implementing BeanPostProcessor where possible.",
    "commonMistake": "Accessing dependencies in the constructor that are expected to be injected, as they are not available until the setter/field injection phase.",
    "followUps": [
      "At what point in the lifecycle are AOP proxies created?",
      "What is the difference between InitializingBean and @PostConstruct?"
    ]
  },
  {
    "id": "q188",
    "qNum": 188,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between @Component, @Service, @Repository and @Controller?",
    "shortAnswer": "Semantic markers for different layers.",
    "detailedExplanation": "These stereotypes differentiate the architectural layers of an application. While most are functional equivalents for component scanning, @Repository includes specific exception translation to convert persistence-layer exceptions into Spring's DataAccessException hierarchy.",
    "codeSnippet": "@Component (General), @Service (Logic), @Repository (Persistence), @Controller (Web Layer).",
    "tip": "The only one with real extra behaviour is @Repository (exception translation). The rest are semantic markers.",
    "commonMistake": "Using @Component for everything instead of layer-specific annotations which aid in maintainability and configuration.",
    "followUps": [
      "What is the actual functional difference between @Controller and @RestController?",
      "Does swapping @Service with @Component break any logic?"
    ]
  },
  {
    "id": "q189",
    "qNum": 189,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "How does Spring Boot auto-configuration work?",
    "shortAnswer": "@EnableAutoConfiguration loads classes in META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports and guards them with @Conditional annotations.",
    "detailedExplanation": "Spring Boot auto-configuration automatically configures beans based on classpath dependencies and existing configuration. It uses @Conditional annotations to verify environmental factors before instantiating beans.",
    "codeSnippet": "@Configuration @ConditionalOnClass(DataSource.class) @ConditionalOnMissingBean(DataSource.class) public class DataSourceAutoConfiguration {\n  \n}",
    "tip": "Mentioning the --debug conditions report, and @ConditionalOnMissingBean as the reason your own bean always wins, is a strong, practical answer.",
    "commonMistake": "Overriding auto-configuration with manual configuration that is less efficient or breaks compatibility.",
    "followUps": [
      "How do you prevent an auto-configured bean from loading?",
      "Where are auto-configuration classes registered in the project?"
    ]
  },
  {
    "id": "q190",
    "qNum": 190,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is @Transactional and what are its pitfalls?",
    "shortAnswer": "Declarative transaction management for database operations.",
    "detailedExplanation": "The @Transactional annotation provides a declarative way to manage database transactions. It works by creating a proxy around the target object to manage the transaction lifecycle (start, commit, rollback).",
    "codeSnippet": "@Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED, rollbackFor = Exception.class, timeout = 10)",
    "tip": "Always be aware that the transaction is only triggered by external calls to the proxied object; internal method calls skip the proxy.",
    "commonMistake": "Throwing a checked exception within a @Transactional method without specifying 'rollbackFor', which will NOT trigger a rollback by default.",
    "followUps": [
      "Propagation types: REQUIRED, REQUIRES_NEW, SUPPORTS, MANDATORY, NEVER/NOT_SUPPORTED, NESTED."
    ]
  },
  {
    "id": "q191",
    "qNum": 191,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you build a REST API in Spring Boot? Show the annotations.",
    "shortAnswer": "Using @RestController and Mapping annotations.",
    "detailedExplanation": "REST APIs in Spring Boot are constructed using @RestController to map HTTP requests to controller methods. Use standard HTTP status codes and @Valid for request body validation to ensure high-quality APIs.",
    "codeSnippet": "@RestController @RequestMapping(\"/api\") public class ApiController {\n  @PostMapping(\"/resource\") public ResponseEntity create(...) {\n  ... \n}\n\n}",
    "tip": "Know the difference between PUT and PATCH (full replace vs partial update) and status code 201 Created with Location header.",
    "commonMistake": "Returning raw domain entities directly instead of using DTOs, which leads to security vulnerabilities and rigid APIs.",
    "followUps": [
      "Why is it better to use DTOs instead of Entities in your response body?",
      "How do you handle versioning in a REST API?"
    ]
  },
  {
    "id": "q192",
    "qNum": 192,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between @RequestParam, @PathVariable, @RequestBody and @RequestHeader?",
    "shortAnswer": "Annotations for different input sources in REST.",
    "detailedExplanation": "These annotations allow the framework to extract data from different parts of an HTTP request. Correct usage ensures clean code and proper separation of request input sources.",
    "codeSnippet": "@PathVariable (URL), @RequestParam (Query), @RequestBody (JSON Body), @RequestHeader (Headers).",
    "tip": "Use @RequestBody for complex objects in POST/PUT requests and @RequestParam for filtering or simple query parameters.",
    "commonMistake": "Confusing @RequestParam and @PathVariable; the former is for query strings (?key=val), the latter is for URI segments (/resource/{id}).",
    "followUps": [
      "How do you mark a parameter as optional in @RequestParam?",
      "What is the difference between @RequestBody and @ModelAttribute?"
    ]
  },
  {
    "id": "q193",
    "qNum": 193,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you handle exceptions globally in Spring Boot?",
    "shortAnswer": "Using @RestControllerAdvice and @ExceptionHandler.",
    "detailedExplanation": "Global exception handling uses @RestControllerAdvice to intercept exceptions thrown by any controller. This centralizes error responses, ensuring the client receives consistent, clean, and secure error messages.",
    "codeSnippet": "@RestControllerAdvice public class GlobalHandler {\n  @ExceptionHandler(Exception.class) public Error handle(Exception e) {\n  ... \n}\n\n}",
    "tip": "Security note: Never return a stack trace or internal message to the client. Log the detail server-side and return a generic message plus a correlation ID.",
    "commonMistake": "Catching generic 'Exception.class' and returning the same error for every scenario, which hinders API debugging.",
    "followUps": [
      "How can you validate input and handle validation errors globally?",
      "What is the role of ProblemDetail in modern Spring Boot error handling?"
    ]
  },
  {
    "id": "q194",
    "qNum": 194,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What is Spring Data JPA? Explain the N+1 problem.",
    "shortAnswer": "Framework for simplified database access using Repository interfaces.",
    "detailedExplanation": "Spring Data JPA abstracts the persistence layer, but the N+1 problem occurs when fetching N entities leads to N additional select queries for related entities. This happens because related data is often lazy-loaded by default.",
    "codeSnippet": "@Query(\"SELECT o FROM Order o JOIN FETCH o.items WHERE o.status = :status\") List<Order> findWithItems(@Param(\"status\") String status);",
    "tip": "N+1 is asked in almost every backend interview with 1+ years of experience. Also mention enabling spring.jpa.show-sql or p6spy to see the query count.",
    "commonMistake": "Ignoring the N+1 problem, which often leads to significant performance degradation as the database scales.",
    "followUps": [
      "What is the difference between JOIN FETCH and @EntityGraph?",
      "When is lazy loading actually beneficial?"
    ]
  },
  {
    "id": "q195",
    "qNum": 195,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is Spring AOP and where have you used it?",
    "shortAnswer": "Aspect-Oriented Programming for cross-cutting concerns like logging, transactions, security.",
    "detailedExplanation": "Spring AOP enables Aspect-Oriented Programming, allowing the modularization of cross-cutting concerns (e.g., logging, security, auditing) that affect multiple classes. It works via proxies that intercept calls to methods defined by pointcuts.",
    "codeSnippet": "@Aspect @Component public class LoggingAspect {\n  @Around(\"execution(* com.app.service.*.*(..))\") public Object log(ProceedingJoinPoint pjp) {\n  ... \n}\n\n}",
    "tip": "Use AOP for cross-cutting logic only; do not attempt to implement core business requirements via Aspects, as it makes the flow hard to trace.",
    "commonMistake": "Applying Aspects to private or static methods, which are not supported by the standard Spring AOP proxy mechanism.",
    "followUps": [
      "Advice types: @Before, @After, @AfterReturning, @AfterThrowing, @Around."
    ]
  },
  {
    "id": "q196",
    "qNum": 196,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you externalise configuration and manage profiles?",
    "shortAnswer": "Using application.yaml, @ConfigurationProperties, and @Profile.",
    "detailedExplanation": "Configuration externalization allows changing application behavior without recompiling the binary. Spring Boot uses a hierarchical property resolution where specific locations or profiles override general ones, typically following the order: command-line arguments, system properties, environment variables, and then configuration files like application.yaml.",
    "codeSnippet": "@ConfigurationProperties(prefix = \"app.retry\") public record RetryProperties(int maxAttempts, Duration backoff) {\n  \n}",
    "tip": "Prefer @ConfigurationProperties over scattered @Value annotations — It is type-safe, validated, testable and documents the whole configuration in one class.",
    "commonMistake": "Hardcoding configuration values in source code instead of using placeholders that resolve via environment variables.",
    "followUps": [
      "How can you validate configuration properties at startup?",
      "What is the difference between @ConfigurationProperties and @Value?"
    ]
  },
  {
    "id": "q197",
    "qNum": 197,
    "chapterId": "ch15-spring-boot",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you test a Spring Boot application?",
    "shortAnswer": "Using different levels: Unit, Web Slice, Data Slice, and Integration tests.",
    "detailedExplanation": "Testing in Spring Boot follows the test pyramid, prioritizing unit tests for pure logic. Slice tests like @WebMvcTest and @DataJpaTest isolate specific layers by only loading relevant beans, while @SpringBootTest loads the entire application context for integration testing.",
    "codeSnippet": "@Test void findOrder() {\n  when(repo.findById(1L)).thenReturn(Optional.of(new Order(1L)));\nassertThat(service.findById(1L).id()).isEqualTo(1L);\n\n}",
    "tip": "Mention the test pyramid — many unit tests, some slice tests, few end-to-end tests — and Testcontainers for a real database in integration tests.",
    "commonMistake": "Writing exclusively @SpringBootTest classes, which leads to extremely slow build times due to the full context initialization.",
    "followUps": [
      "When would you choose a slice test over a full integration test?",
      "How do you mock an external API in your tests?"
    ]
  }
];
