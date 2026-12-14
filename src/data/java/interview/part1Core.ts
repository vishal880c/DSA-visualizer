import type { JavaInterviewQuestion } from '../../../types/javaInterview';

export const JAVA_INTERVIEW_PART1: JavaInterviewQuestion[] = [
  {
    "id": "q1",
    "qNum": 1,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is the difference between JDK, JRE and JVM?",
    "shortAnswer": "JVM is the engine that executes bytecode. JRE is JVM + the core class libraries needed to run a Java application. JDK is JRE + development tools (compiler, debugger, jar) needed to build one. So JDK > JRE > JVM.",
    "detailedExplanation": "JVM is a specification (HotSpot/OpenJ9 are implementations) that is platform-dependent. JRE provides runtime libraries. JDK includes tools like javac and jlink. Contains a containment view diagram and a comparison table of JDK, JRE, and JVM.",
    "codeSnippet": "java -version // 21.0.2 -> runtime present;\njavac -version // 21.0.2 -> full JDK present",
    "tip": "The JVM is a specification; HotSpot is Oracle's implementation, and since Java 11 the standalone JRE was dropped in favour of jlink custom runtimes.",
    "commonMistake": "Saying 'JVM is platform independent'. It is the opposite — the JVM is platform dependent so that bytecode can be platform independent.",
    "followUps": [
      "Can you run a Java program with only a JRE installed? What breaks?",
      "Why is the JVM called 'virtual'?",
      "What is JIT and where does it live — JVM, JRE or JDK?",
      "Difference between OpenJDK and Oracle JDK?"
    ]
  },
  {
    "id": "q2",
    "qNum": 2,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [
      "FRESHER"
    ],
    "question": "Why is Java called platform independent? What does 'Write Once, Run Anywhere' really mean?",
    "shortAnswer": "Because javac compiles source into BYTECODE, not machine code. Bytecode is a universal instruction set that any JVM on any OS can execute. The JVM is platform-specific; your .class file is not.",
    "detailedExplanation": "C compilers produce .exe files (machine code); Java produces bytecode which the local JVM interpreter/JIT compiler translates at runtime. This causes slower startup but optimized long-running throughput.",
    "codeSnippet": "Hello.java -> javac (one time, on any machine) -> Hello.class (BYTECODE) -> JVM(Windows/Linux/macOS) -> Run",
    "tip": "Say 'WORA is really Write Once, Run Anywhere a JVM exists.' Adding that nuance shows you understand the limitation rather than repeating marketing.",
    "commonMistake": "Claiming Java is 'purely interpreted'. Modern JVMs use tiered compilation — C1 for fast warmup, C2 for aggressive optimisation.",
    "followUps": [
      "Is Java compiled or interpreted? Defend your answer.",
      "Then why is C faster at startup but sometimes slower in steady state?",
      "What makes a Java program platform dependent despite the JVM?"
    ]
  },
  {
    "id": "q3",
    "qNum": 3,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain the public static void main(String[] args) signature. Can we change it?",
    "shortAnswer": "public so the JVM can call it from outside the class, static so no object is required before the program starts, void because the JVM expects nothing back, and String[] args to receive command-line arguments. You may reorder public static or rename args, but nothing else.",
    "detailedExplanation": "The JVM identifies the program entry point by searching for a method with the exact signature 'public static void main(String[])'. The 'public' modifier ensures accessibility, 'static' allows invocation without an instance, 'void' signifies no return value, and the array parameter captures command-line arguments.",
    "codeSnippet": "public static void main(String[] args) {\n  System.out.println(\"Args: \" + args.length);\n\n}",
    "tip": "The killer follow-up is 'Can main be overloaded?' Answer: yes, but the JVM only invokes the String[] version; any other main is an ordinary method you must call yourself.",
    "commonMistake": "Saying the program 'won't compile' without static. It compiles perfectly — it fails at runtime with NoSuchMethodError.",
    "followUps": [
      "Can main be final? Can it be private?",
      "What happens if a class has no main but you run it?",
      "Can we run a Java class without main at all? (Yes—historically via a static block before Java 7.)"
    ]
  },
  {
    "id": "q4",
    "qNum": 4,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What are the 8 primitive types, and why does Java have primitives at all?",
    "shortAnswer": "byte, short, int, long, float, double, char, boolean. They exist for performance — primitives live directly on the stack (or inline in objects) with no header, no pointer indirection and no GC pressure, unlike wrapper objects.",
    "detailedExplanation": "Includes a table of sizes, ranges, defaults, and wrappers. Explains the memory overhead difference between an int (4 bytes) and an Integer object (~16 bytes).",
    "codeSnippet": "N/A",
    "tip": "Local variables of primitive type live in the stack frame; primitive fields live inside the object on the heap. Interviewers love that distinction.",
    "commonMistake": "Using float/double for money. 0.1 + 0.2 == 0.30000000000000004. Always use BigDecimal with a String constructor for currency.",
    "followUps": [
      "Why is char 2 bytes in Java but 1 byte in C?",
      "What is the size of boolean?",
      "Which primitive has no negative value?"
    ]
  },
  {
    "id": "q5",
    "qNum": 5,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "Is Java pass-by-value or pass-by-reference?",
    "shortAnswer": "Java IS ALWAYS PASS-BY-VALUE. For objects, the value being copied is the reference, so the method can mutate the object but cannot make the caller's variable point elsewhere.",
    "detailedExplanation": "Detailed diagram showing that copying a reference allows mutation of the shared heap object but local reassignments to the copy do not affect the caller's reference variable.",
    "codeSnippet": "mutate(StringBuilder sb) {\n  sb.append(\"World\");\n\n}\n// visible;\nreassign(sb) {\n  sb = new ... \n}\n// not visible",
    "tip": "The sentence that wins this question: 'Java passes the value of the reference, not the reference itself.' Then immediately offer the swap test.",
    "commonMistake": "Primitives are pass-by-value, objects are pass-by-reference. This is the single most common wrong answer in Java interviews.",
    "followUps": [
      "Write a method that swaps two Integer objects. Why is it impossible?",
      "How would you actually return two values from a method?",
      "Does the answer change for arrays?"
    ]
  },
  {
    "id": "q6",
    "qNum": 6,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Intermediate",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What are autoboxing and unboxing? What are the hidden traps?",
    "shortAnswer": "Autoboxing is the compiler automatically converting a primitive to its wrapper (Integer.valueOf(int)); unboxing is the reverse (intValue()). The traps are NullPointerException on unboxing null, == comparison outside the Integer cache, and silent performance loss in loops.",
    "detailedExplanation": "Autoboxing is the automatic conversion of primitives to wrapper objects, while unboxing is the reverse. The primary traps include NullPointerException during unboxing, the unexpected inequality of cached versus non-cached objects, and performance overhead due to object creation in loops.",
    "codeSnippet": "Integer a = 127, b = 127;\na == b // true (cached);\nInteger c = 128, d = 128;\nc == d // false (objects)",
    "tip": "The cache upper bound is tunable with -XX:AutoBoxCacheMax=1000. Mentioning this flag is a strong senior signal.",
    "commonMistake": "N/A",
    "followUps": [
      "Which wrappers are cached, and over what range? (Byte, Short, Integer, Long: -128..127; Character 0..127; Boolean both.)",
      "Why are wrapper classes immutable?",
      "What does Integer.valueOf(\"10\") == Integer.valueOf(\"10\") return?"
    ]
  },
  {
    "id": "q7",
    "qNum": 7,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What does the static keyword mean? Where can it be applied?",
    "shortAnswer": "static binds a member to the CLASS rather than to any instance. One copy exists per class loader, it is created during class initialisation, and it can be used without creating an object. It applies to variables, methods, nested classes and initialiser blocks.",
    "detailedExplanation": "• static variable — shared state; lives in the metaspace class structure (the object it points to still lives on the heap). Initialised once when the class is initialised.\n• static method — no this; cannot access instance members directly; cannot be overridden (it is hidden, resolved at compile time by reference type).\n• static block — runs once, in textual order, at class initialisation; used for loading drivers, building lookup tables.\n• static nested class — does not hold an implicit reference to the outer instance, so it does not leak the outer object. Prefer it over inner classes.",
    "codeSnippet": "public class Counter {\n  private static int instances;\nprivate final int id;\nstatic {\n  System.out.println(\"Class initialised\");\ninstances = 0;\n\n}\npublic Counter() {\n  this.id = ++instances;\n\n}\npublic static int getInstances() {\n  return instances;\n\n}\n\n}\n// Execution order: static block -> instance block -> constructor",
    "tip": "Mention that static fields holding collections are a classic memory-leak source in long-running servers, because they are GC roots that never die.",
    "commonMistake": "Saying \"static methods can be overridden\". They cannot — redeclaring a static method in a subclass is method hiding, and the version called depends on the reference type, not the object.",
    "followUps": [
      "Can a static method access this or super?",
      "Can we override a static method? What about hiding?",
      "Can the main method be non-static? Why is it static?",
      "Where are static variables stored in memory in Java 8 and later?"
    ]
  },
  {
    "id": "q8",
    "qNum": 8,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Difference between final, finally and finalize()?",
    "shortAnswer": "final is a modifier (constant variable, non-overridable method, non-extendable class). finally is a block that always executes after try/catch. finalize() was a GC callback on Object - deprecated since Java 9 and REMOVED IN JAVA 18+.",
    "detailedExplanation": "A table compares final (keyword), finally (block), and finalize() (deprecated method). final is compiler-enforced, finally manages JVM control flow for cleanup, and finalize() was used for GC cleanup. try-with-resources is the modern replacement for resource cleanup.",
    "codeSnippet": "final int MAX = 100;\nfinal class Immutable {\n  \n}\n;\nclass Base {\n  final void audit() {\n  \n}\n\n}\n;\ntry {\n  return compute();\n\n}\ncatch (Exception e) {\n  return -1;\n\n}\nfinally {\n  releaseResources();\n\n}",
    "tip": "If finally also returns, it overrides the try's return value (returning from finally is banned in good code reviews).",
    "commonMistake": "Believing finalize() is a destructor. It has no guarantee of being called and delays object reclamation.",
    "followUps": [
      "Is a final object immutable?",
      "Can a final variable be left uninitialised?",
      "When will finally not execute?"
    ]
  },
  {
    "id": "q9",
    "qNum": 9,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "Difference between == and .equals()?",
    "shortAnswer": "== compares values for primitives and REFERENCE IDENTITY for objects. .equals() is a method whose default implementation in Object is also identity, but classes like String and the wrappers override it to compare CONTENT.",
    "detailedExplanation": "== compares addresses (references) in heap for objects, while .equals() checks semantic equality. String intern() allows sharing references in the string pool.",
    "codeSnippet": "String s1 = \"java\";\nString s2 = \"java\";\nString s3 = new String(\"java\");\ns1 == s2;\n// true, s1 == s3;\n// false, s1.equals(s3);\n// true",
    "tip": "For enums, == is preferred over equals() as it is null-safe and provides a compile-time type check.",
    "commonMistake": "Overriding equals() without hashCode(). The object then 'disappears' inside a HashMap or HashSet.",
    "followUps": [
      "What is Objects.equals(a, b) and why is it safer?",
      "Can a.equals(b) be true while a == b is false? And the reverse?"
    ]
  },
  {
    "id": "q10",
    "qNum": 10,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What is the difference between i++ and ++i? Predict the output of i = i++;",
    "shortAnswer": "i++ returns the old value then increments; ++i increments then returns the new value. i = i++ leaves i unchanged because the old value is saved, i is incremented, and then the saved old value is assigned back over it.",
    "detailedExplanation": "Bytecode view shows i++ as: iload_1 (push current), iinc 1, 1 (increment), istore_1 (pop back to variable), which demonstrates the overwrite effect.",
    "codeSnippet": "int i = 5; i = i++; // i is 5; int j = 5; j = ++j; // j is 6",
    "tip": "Explaining this with bytecode (load -> inc -> store) demonstrates high technical credibility.",
    "commonMistake": "None specifically listed, but the 'classic trap' of i = i++ is emphasized.",
    "followUps": [
      "Why does byte b = 5; b = b + 1; fail to compile but b += 1; succeed?",
      "What is the output of System.out.println(i++ + i++); for i = 1?"
    ]
  },
  {
    "id": "q11",
    "qNum": 11,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What is the difference between an instance initializer block, a static block and a constructor? What is the execution order?",
    "shortAnswer": "Static blocks run once at class initialisation; instance blocks run before every constructor body; constructors run last. Order: parent static -> child static -> parent instance block -> parent constructor -> child instance block -> child constructor.",
    "detailedExplanation": "Compiler copies instance initializer blocks into the top of every constructor, right after the implicit super() call.",
    "codeSnippet": "static {\n  ... \n}\n// static block;\n{\n  ... \n}\n// instance block;\nClassName() {\n  ... \n}\n// constructor",
    "tip": "The rule that compiler copies instance blocks into the top of every constructor explains the entire ordering rule.",
    "commonMistake": "None, but the distinction between class initialization and object instantiation is key.",
    "followUps": [
      "Run new Child() twice - what changes in the output?",
      "Can a static block throw a checked exception?"
    ]
  },
  {
    "id": "q12",
    "qNum": 12,
    "chapterId": "ch01-fundamentals",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What is the difference between a path and classpath, and what are packages and access modifiers?",
    "shortAnswer": "PATH tells the OS where to find executables like java and javac. CLASSPATH tells the JVM where to find .class files and JARs. Packages namespace your classes; access modifiers control who may see them.",
    "detailedExplanation": "A visibility matrix outlines access scope for private, default (no modifier), protected, and public. Protected is accessible in the same package and by subclasses in other packages through inheritance.",
    "codeSnippet": "Access scope: private (class), default (package), protected (package + subclass), public (everywhere)",
    "tip": "The precise protected rule is a favorite trap; subclasses in different packages access members only via a reference of their own type.",
    "commonMistake": "Saying a top-level class can be private or protected.",
    "followUps": [
      "Can a .java file contain two public classes?",
      "What does java -cp do?",
      "Why is protected weaker than default in some scenarios?"
    ]
  },
  {
    "id": "q13",
    "qNum": 13,
    "chapterId": "ch02-oop",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Explain the four pillars of OOP with real examples.",
    "shortAnswer": "Encapsulation: bundle data with methods. Inheritance: reuse behavior via is-a. Polymorphism: one interface, many implementations. Abstraction: expose what an object does, hide how.",
    "detailedExplanation": "Encapsulation protects invariants (e.g., BankAccount balance). Inheritance creates coupling; favor composition. Polymorphism uses virtual method tables. Abstraction is achieved via interfaces and abstract classes.",
    "codeSnippet": "class BankAccount {\n  private double balance;\npublic void withdraw(double amount) {\n  ... \n}\n\n}",
    "tip": "In projects, explain abstract classes by how they facilitate adding new features without changing existing code (Open/Closed principle).",
    "commonMistake": "Confusing abstraction (design level) with encapsulation (implementation/data hiding).",
    "followUps": [
      "Is a class with all public fields still object-oriented?",
      "Which pillar does an interface serve most?",
      "Give an example where inheritance was the wrong choice."
    ]
  },
  {
    "id": "q14",
    "qNum": 14,
    "chapterId": "ch02-oop",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Difference between method overloading and method overriding?",
    "shortAnswer": "Overloading: same method name, different parameter list, same class, resolved at compile time (static binding). Overriding: same signature, subclass, redefines a parent method, resolved at runtime (dynamic binding).",
    "detailedExplanation": "Table compares overloading and overriding by signature, return type, access modifier, binding, and inheritance requirements.",
    "codeSnippet": "@Override keyword used in child classes to enforce overriding and prevent silent overloading bugs.",
    "tip": "Always write @Override to turn accidental overloading into a compiler error.",
    "commonMistake": "Believing you can overload by changing only the return type.",
    "followUps": [
      "Can we override a private or static method?",
      "What is covariant return type?",
      "Which is faster and why?"
    ]
  },
  {
    "id": "q15",
    "qNum": 15,
    "chapterId": "ch02-oop",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Abstract class vs Interface - when do you choose which?",
    "shortAnswer": "Use abstract class when implementations share state and partial behavior ('is-a' with common code). Use interface when defining a capability for unrelated types or for multiple inheritance. Since Java 8, interfaces have default/static methods, so the real differentiator is state and constructors.",
    "detailedExplanation": "Choose abstract classes when you need to define shared state (fields) or common implementation logic for closely related classes. Choose interfaces when defining capabilities for unrelated types, enforcing multiple inheritance of type, or leveraging default methods for flexible API evolution.",
    "codeSnippet": "abstract class Base { protected int state; abstract void action(); }\ninterface Capability { void execute(); }",
    "tip": "None provided.",
    "commonMistake": "None provided.",
    "followUps": [
      "Can an interface have a constructor?",
      "How do default methods in interfaces impact diamond inheritance?"
    ]
  },
  {
    "id": "q16",
    "qNum": 16,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "Why does Java not support multiple inheritance of classes? How do default methods handle the diamond problem?",
    "shortAnswer": "To avoid the DIAMOND PROBLEM — ambiguity about which parent's state and implementation to inherit. Interfaces are allowed because (before Java 8) they carried no implementation. With default methods, the compiler forces you to resolve any conflict explicitly using InterfaceName.super.method().",
    "detailedExplanation": "The Diamond Problem occurs when a class implements two interfaces that both define the same default method. Resolution rules: 1. A class method always wins over an interface default method. 2. The most specific sub-interface wins over its super-interface. 3. Otherwise, a compile error occurs, and you must override and disambiguate.",
    "codeSnippet": "class Smartphone implements Camera, Phone {\n  @Override public void turnOn() {\n  Phone.super.turnOn();\nCamera.super.turnOn();\n\n}\n\n}",
    "tip": "State the three resolution rules in order. Very few candidates know rule 1 ('class wins'), and it is the exact follow-up interviewers use.",
    "followUps": [
      "What if one interface has a default method and a superclass has the same concrete method?",
      "Can a default method be final or static?",
      "Does Java support multiple inheritance of type? (Yes, via interfaces.)"
    ]
  },
  {
    "id": "q17",
    "qNum": 17,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "What is the contract between equals() and hashCode()? What breaks if you violate it?",
    "shortAnswer": "If two objects are equals(), they MUST return the same hashCode(). The reverse is not required — unequal objects may collide. Violating it makes objects unfindable in HashMap/HashSet, producing duplicate entries and silent data loss.",
    "detailedExplanation": "HashMap lookup: (1) compute hashCode() to find bucket, (2) compare with equals(). If you override equals() only, objects land in different buckets; if hashCode() only, identity equality fails. equals() must be reflexive, symmetric, transitive, consistent, and x.equals(null) must be false.",
    "codeSnippet": "@Override public boolean equals(Object o) {\n  ... \n}\n@Override public int hashCode() {\n  return Objects.hash(id, email);\n\n}",
    "tip": "Prefer getClass() != o.getClass() over instanceof in equals() when the class is not final — instanceof can break the symmetry rule with subclasses.",
    "commonMistake": "The mutable key bug: if you mutate a field used in hashCode() after inserting into a HashSet, the object is stranded in the old bucket.",
    "followUps": [
      "Can hashCode() return a constant?",
      "Why is String's hashCode cached?",
      "What does the default Object.hashCode() return?",
      "How does a record implement these methods?"
    ]
  },
  {
    "id": "q18",
    "qNum": 18,
    "chapterId": "ch02-oop",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "How do you create an immutable class? Write one.",
    "shortAnswer": "Make the class final, all fields private final, set them only in the constructor, provide no setters, and DEFENSIVELY COPY any mutable field on the way in and on the way out.",
    "detailedExplanation": "Immutability matters for thread safety, hashmap key safety, and JVM optimization. Examples: String, BigDecimal, LocalDate, UUID.",
    "codeSnippet": "public final class ImmutableEmployee {\n  private final String name;\nprivate final Date joinDate;\n... public ImmutableEmployee(String name, Date joinDate) {\n  this.joinDate = new Date(joinDate.getTime());\n\n}\n\n}",
    "tip": "In modern Java use a record with List.copy( ) in a compact constructor.",
    "commonMistake": "Returning the internal List or Date directly, allowing the caller to mutate the internal state.",
    "followUps": [
      "Is a final class automatically immutable?",
      "Are records fully immutable?",
      "How is String immutability implemented internally?"
    ]
  },
  {
    "id": "q19",
    "qNum": 19,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Composition vs Inheritance — which one and why?",
    "shortAnswer": "Inheritance is an 'is-a' relationship evaluated at compile time and creates tight coupling. Composition is a 'has-a' relationship that is far more flexible. The industry rule is: FAVOUR COMPOSITION OVER INHERITANCE.",
    "detailedExplanation": "Inheritance exposes the parent's whole API (fragile base class). Composition exposes only delegated methods, allowing easy mocking for tests.",
    "codeSnippet": "public class SafeStack<E> {\n  private final Deque<E> items = new ArrayDeque<>();\npublic void push(E e) {\n  items.addFirst(e);\n\n}\n\n}",
    "tip": "Quote the JDK's own mistakes: Stack extends Vector and Properties extends Hashtable are the textbook examples of inheritance abuse.",
    "followUps": [
      "What is the fragile base class problem?",
      "How does Spring's dependency injection relate to composition?",
      "When is inheritance the right answer?"
    ]
  },
  {
    "id": "q20",
    "qNum": 20,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "Explain SOLID principles with a one-line Java example each.",
    "shortAnswer": "Single Responsibility, Open/Closed, Liskov substitution, Interface segregation, Dependency Inversion — five design rules that keep code changeable.",
    "detailedExplanation": "S: One class, one reason to change. O: Open for extension, closed for modification. L: Subtype must work where supertype works. I: Many small interfaces better than one fat one. D: Depend on abstractions.",
    "codeSnippet": "public class CheckoutService {\n  private final DiscountPolicy policy;\n// depends on ABSTRACTION ... \n}",
    "tip": "For 2+ years experience, be ready to say which principle you applied and what pain it removed.",
    "followUps": [
      "Which SOLID principle does the strategy pattern implement?",
      "Give a Liskov violation from the JDK."
    ]
  },
  {
    "id": "q21",
    "qNum": 21,
    "chapterId": "ch02-oop",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What is constructor chaining? Difference between this() and super()?",
    "shortAnswer": "this() calls another constructor in the same class; super() calls the parent constructor. Either must be the FIRST STATEMENT, so you can use only one of them.",
    "detailedExplanation": "Constructor chaining is the process of one constructor calling another within the same class (this()) or the parent class (super()). Since the call must be the very first statement, only one of these can be invoked per constructor, creating a chain that ensures proper initialization.",
    "codeSnippet": "Car() {\n  this(0);\n\n}\nCar(int wheels) {\n  super();\nthis.wheels = wheels;\n\n}",
    "tip": "If neither 'this()' nor 'super()' is specified, the compiler implicitly inserts a 'super()' call to the parent's no-arg constructor.",
    "commonMistake": "Trying to use this() and super() in the same constructor; both must be the first statement, which is impossible.",
    "followUps": [
      "Can a constructor be final, static or abstract?",
      "Can a constructor throw an exception?",
      "Can a constructor be private?"
    ]
  },
  {
    "id": "q22",
    "qNum": 22,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is an enum in Java and why is it more powerful than constants?",
    "shortAnswer": "An enum is a special class whose instances are a fixed, compile-time-checked set of singletons. It is type-safe, can hold fields and methods, works in switch, and is serialization- and reflection-safe.",
    "detailedExplanation": "Enums can have custom constructors, methods, and constant-specific bodies. EnumMap and EnumSet provide high-performance operations.",
    "codeSnippet": "public enum OrderStatus { CHEATED(\"Placed\", false), ... }",
    "tip": "Joshua Bloch's advice: a single-element enum is the best way to implement a singleton.",
    "commonMistake": "Persisting ordinal() in a database; reordering the enum corrupts every stored row.",
    "followUps": [
      "Can an enum implement an interface? Extend a class?",
      "Why are EnumMap and EnumSet faster than HashMap/HashSet?",
      "Can an enum have abstract methods?"
    ]
  },
  {
    "id": "q23",
    "qNum": 23,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What are Inner classes? Explain static nested, Inner, local and anonymous classes.",
    "shortAnswer": "Four kinds: STATIC NESTED (no outer reference), INNER/MEMBER (holds an implicit outer reference), LOCAL (declared inside a method), and ANONYMOUS (a one-off implementation created at the point of use).",
    "detailedExplanation": "Nested classes include static nested classes (independent), inner classes (tied to an outer instance), local classes (within methods), and anonymous classes (one-off implementations). Each serves a different scope, with static nested classes being the most memory-efficient when no outer reference is needed.",
    "codeSnippet": "Outer.Nested n = new Outer.Nested();\nOuter.Inner i = new Outer().new Inner();",
    "tip": "Use static nested classes whenever possible to avoid accidental retention of outer class instances, which can lead to memory leaks.",
    "commonMistake": "A non-static inner class Runnable submitted to a long-lived executor keeps the entire outer object alive—a classic Android/server memory leak. Make it static whenever it does not need outer state.",
    "followUps": [
      "Why must local variables captured by an inner class be effectively final?",
      "Difference between an anonymous class and a lambda? (Lambda has no this shadowing and no separate class file.)"
    ]
  },
  {
    "id": "q24",
    "qNum": 24,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the Object class and what are its methods?",
    "shortAnswer": "java.lang.Object is the implicit superclass of every class. Its 11 methods are equals, hashCode, toString, getClass, clone, notify, notifyAll, three wait overloads, and (historically) finalize.",
    "detailedExplanation": "A table outlines the methods: equals, hashCode, toString, getClass, clone, wait/notify/notifyAll, and finalize, with their purposes and notes.",
    "tip": "A great follow-up is \"Why are wait/notify on Object and not on Thread?\"—because every object has a monitor lock, and threads wait on an object's monitor, not on a thread.",
    "followUps": [
      "Difference between shallow and deep copy? How do you implement a deep copy properly?",
      "Why is getClass() final?"
    ]
  },
  {
    "id": "q25",
    "qNum": 25,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is polymorphic (dynamic) method dispatch, and can fields be polymorphic?",
    "shortAnswer": "Methods are dispatched on the RUNTIME OBJECT TYPE using the virtual method table. Fields and static methods are NOT polymorphic—they are resolved at compile time from the REFERENCE TYPE. This is called field hiding.",
    "detailedExplanation": "Dynamic method dispatch resolves method calls based on the runtime object type, enabling polymorphism. Fields and static methods are not polymorphic; they are resolved at compile time based on the declared reference type, a concept known as field hiding.",
    "codeSnippet": "Parent ref = new Child();\nref.whoAmI();\n// Child method -> runtime, virtual dispatch;\nref.name;\n// PARENT -> compile time, reference type",
    "tip": "Always remember that only instance methods participate in runtime polymorphism; fields do not.",
    "commonMistake": "Expecting ref.name to print 'CHILD'. Only instance methods participate in runtime polymorphism.",
    "followUps": [
      "What is a vtable and how does the JVM use it?",
      "Why does the JIT sometimes devirtualise a call?"
    ]
  },
  {
    "id": "q26",
    "qNum": 26,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Can we override a method and reduce its visibility? What are the exact overriding rules?",
    "shortAnswer": "No—an override may widen visibility but never narrow it, otherwise Liskov substitution would break. The signature must be identical, the return type must be the same or covariant, and it may not declare new or broader CHECKED exceptions.",
    "detailedExplanation": "Overriding rules require the signature to match, return types to be covariant, and visibility to be equal or wider than the parent. You cannot narrow the visibility or declare broader checked exceptions because it would violate the Liskov Substitution Principle.",
    "codeSnippet": "class SqlRepo extends Repo {\n  @Override public Integer find(String id) throws FileNotFoundException {\n  return 42;\n\n}\n\n}",
    "tip": "Visibility can only be widened, never narrowed; this ensures the child class remains a valid substitute for the parent.",
    "commonMistake": "Attempting to override a method while throwing a new, broader checked exception, which causes a compilation error.",
    "followUps": [
      "Can an overriding method throw RuntimeException when the parent throws nothing? (Yes.)",
      "Why can visibility only widen?"
    ]
  },
  {
    "id": "q27",
    "qNum": 27,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between association, aggregation and composition?",
    "shortAnswer": "Association is any 'uses-a' link. Aggregation is a weak has-a where the part survives the whole (Department-Professor). Composition is a strong has-a where the part dies with the whole (House-Room).",
    "detailedExplanation": "Association is a general 'uses-a' relationship. Aggregation is a 'has-a' relationship where the part can exist independently of the whole (e.g., Department and Professor). Composition is a strong 'has-a' relationship where the part is strictly owned and destroyed by the whole (e.g., House and Room).",
    "codeSnippet": "// Composition example\nclass House { private Room room = new Room(); }",
    "tip": "Focus on the lifecycle; if the part dies when the container dies, it is composition.",
    "commonMistake": "Confusing aggregation and composition; test if the child object's existence depends entirely on the parent.",
    "followUps": [
      "Which one does Spring dependency injection usually create?",
      "How do you represent these in a UML diagram?"
    ]
  },
  {
    "id": "q28",
    "qNum": 28,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is a marker Interface? Are they still relevant?",
    "shortAnswer": "A marker interface has no methods and exists purely to tag a class with metadata that the JVM or a library checks at runtime—for example Serializable, Cloneable, RandomAccess. Annotations have largely replaced them, but markers still give compile-time type checking that annotations cannot.",
    "detailedExplanation": "A marker interface has no methods and serves solely to tag a class for metadata. While annotations have replaced many use cases, marker interfaces remain relevant because they provide compile-time type safety by allowing the interface to be used as a parameter type.",
    "codeSnippet": "if (entity instanceof Auditable) { auditlog.record(entity); }",
    "tip": "The strongest answer names the trade-off: a marker interface can be used as a method parameter type (compile-time enforcement); an annotation cannot.",
    "commonMistake": "Forgetting that 'instanceof' checks are runtime operations; markers define a type, not just a label.",
    "followUps": [
      "Why is Serializable a marker instead of having a serialize() method?",
      "What does RandomAccess change in Collections.binarySearch()?"
    ]
  },
  {
    "id": "q29",
    "qNum": 29,
    "chapterId": "ch02-oop",
    "difficulty": "Intermediate",
    "tags": [
      "MODERN JAVA"
    ],
    "question": "What is a record (Java 16+) and when should you use it over a class?",
    "shortAnswer": "A record is a transparent, immutable data carrier. The compiler generates the constructor, accessors, equals, hashCode and toString from the header. Use it for DTOs, value objects and API responses—anything whose identity is its data.",
    "detailedExplanation": "Records are immutable, transparent data carriers introduced in Java 16. The compiler automatically provides the constructor, accessors, equals, hashCode, and toString based on the component header, making them ideal for DTOs and value objects.",
    "codeSnippet": "public record Money(String currency, BigDecimal amount) {}",
    "tip": "Pair records with sealed interfaces and pattern matching for switch (Java 21)—the JDK's answer to algebraic data types.",
    "commonMistake": "Trying to add instance fields to a record; records are intended to be plain data carriers and forbid additional state.",
    "followUps": [
      "Can a record be mutable? Can it have static factories?",
      "Difference between a record and a Lombok @Value class?",
      "What is a sealed interface and why does it pair with records?"
    ]
  },
  {
    "id": "q30",
    "qNum": 30,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED",
      "PRODUCT CO."
    ],
    "question": "Why is String immutable in Java?",
    "shortAnswer": "For four reasons: the STRING POOL can only be safely shared if strings never change, SECURITY (file paths, URLs, class names and credentials cannot be mutated after validation), HASHCODE CACHING (making String a perfect HashMap key), and THREAD SAFETY without synchronisation.",
    "detailedExplanation": "String immutability is fundamental for performance (String Pool), security (preventing unauthorized modification of sensitive paths), and thread safety (shared constants don't need synchronization). Furthermore, the cached hashCode allows Strings to be used reliably as keys in hash-based collections.",
    "codeSnippet": "public final class String { private final byte[] value; ... }",
    "tip": "Tip: Add compact strings: \"Since Java 9, String is backed by byte[] with a coder flag, so Latin-1 text uses one byte per character instead of two—it cut typical heap usage by 10-15%.\"",
    "commonMistake": "Storing passwords in a String. It stays in memory (and possibly in the pool) until GC, and you cannot wipe it. Use char[] and call Arrays.fill(pwd, '0')—this is exactly why JPasswordField.getPassword() returns char[].",
    "followUps": [
      "Can you break String immutability using reflection? (Yes, historically—and it corrupts the pool.)",
      "Is StringBuilder immutable?",
      "Why does substring() no longer share the backing array since Java 7u6?"
    ]
  },
  {
    "id": "q31",
    "qNum": 31,
    "chapterId": "ch03-strings",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is the String Constant Pool? How many objects does new String(\"java\") create?",
    "shortAnswer": "The pool is a special area of the heap where string literals are de-duplicated. A literal is pooled and reused; new String(\"java\") forces a separate heap object, creating TWO objects if the literal is not already pooled, otherwise one.",
    "detailedExplanation": "ASCII diagram shows pool vs heap references. Explains constant folding at compile-time.",
    "codeSnippet": "String a1 = \"java\";\nString a3 = new String(\"java\");\n// a1 == a3 -> false",
    "tip": "The trick question is \"How many objects does new String(\"java\") create?\"—the correct answer is \"one or two, depending on whether the literal was already in the pool\". Saying \"always two\" is the average answer; the conditional version is the correct one.",
    "followUps": [
      "What exactly does intern() do and when would you call it?",
      "Where is the pool located in Java 6 vs Java 7+?",
      "What does new String(\"a\") == new String(\"a\") return?"
    ]
  },
  {
    "id": "q32",
    "qNum": 32,
    "chapterId": "ch03-strings",
    "difficulty": "Beginner",
    "tags": [
      "MOST ASKED"
    ],
    "question": "String vs StringBuilder vs StringBuffer",
    "shortAnswer": "String is immutable. StringBuilder is mutable and NOT thread-safe—the default choice. StringBuffer is mutable and synchronised, so it is slower and only needed when a single builder is genuinely shared across threads.",
    "detailedExplanation": "String is immutable and safe for constant pooling. StringBuilder is a mutable, non-synchronized buffer, making it the preferred choice for performance in single-threaded logic. StringBuffer is the thread-safe version, though it is rarely needed in modern single-threaded applications.",
    "codeSnippet": "StringBuilder sb = new StringBuilder();\nsb.append(\"a\").append(\"b\");",
    "tip": "Always favor StringBuilder over String concatenation in loops to avoid unnecessary object creation.",
    "commonMistake": "Using StringBuffer when thread safety is not required, incurring an unnecessary performance penalty for synchronization.",
    "followUps": [
      "When is StringBuffer actually the right choice?",
      "What happens if you concatenate Strings inside a loop?"
    ]
  },
  {
    "id": "q33",
    "qNum": 33,
    "chapterId": "ch03-strings",
    "difficulty": "Beginner",
    "tags": [],
    "question": "What does intern() do? Predict the output.",
    "shortAnswer": "intern() checks the string pool: if an equal string exists it returns that reference, otherwise it adds this string to the pool and returns it. It lets you convert a runtime-built string into the canonical pooled instance.",
    "detailedExplanation": "String.intern() returns a canonical representation of a string from the string pool. If the pool already contains an equal string, it returns that reference; otherwise, it adds the string to the pool and returns its reference.",
    "codeSnippet": "String s1 = new String(\"hello\");\nString s2 = \"hello\";\nString s3 = s1.intern();\n// s2 == s3 is true",
    "tip": "Be careful with interning; interning millions of unique runtime strings can quickly exhaust the memory allocated to the string pool.",
    "commonMistake": "Calling intern() everywhere to \"save memory\". Interning millions of unique strings makes lookups slow.",
    "followUps": [
      "Where does intern() store the string in Java 6 vs Java 8?",
      "Can interned strings be garbage collected?"
    ]
  },
  {
    "id": "q34",
    "qNum": 34,
    "chapterId": "ch03-strings",
    "difficulty": "Beginner",
    "tags": [],
    "question": "Why is String a popular HashMap key?",
    "shortAnswer": "Because it is immutable (its hash can never drift), it caches its hashCode, and it correctly overrides equals() and hashCode().",
    "detailedExplanation": "String is an ideal HashMap key because it is immutable, ensuring its hash remains consistent throughout the object's life. Additionally, it provides a well-optimized, cached hashCode implementation that avoids redundant re-calculation.",
    "codeSnippet": "public int hashCode() {\n  int h = hash;\nif (h == 0) {\n  ... \n}\nreturn h;\n\n}",
    "tip": "Why 31? Odd prime, good distribution, multiplication compiles to a shift-and-subtract.",
    "commonMistake": "Using a mutable object as a HashMap key, which can cause the entry to become unreachable if the hash changes.",
    "followUps": [
      "What happens if a mutable object is used as a HashMap key?",
      "Do \"Aa\" and \"BB\" have the same hashCode?"
    ]
  },
  {
    "id": "q35",
    "qNum": 35,
    "chapterId": "ch03-strings",
    "difficulty": "Beginner",
    "tags": [],
    "question": "Explain String.split(), substring(), compareTo() and the common traps.",
    "shortAnswer": "split() takes a regex, not a literal, and drops trailing empty strings unless a negative limit is passed. substring(a, b) is start-inclusive and end-exclusive. compareTo() returns the lexicographic difference.",
    "detailedExplanation": "String methods like split() rely on regex, which requires escaping special characters like '.' or '|'. substring() extracts ranges, while compareTo() performs lexicographic comparisons. Modern additions like strip() and isBlank() have improved readability compared to older trim() variants.",
    "codeSnippet": "'a.b.c'.split(\".\") returns empty because '.' is a regex metacharacter;\nuse 'a.b.c'.split(\"\\\\.\").",
    "tip": "Always use Pattern.quote() or manual escaping if your split delimiter contains regex metacharacters.",
    "commonMistake": "split(\".\") or split(\"|\") returning nothing. Both are regex metacharacters — escape them or use Pattern.quote().",
    "followUps": [
      "Difference between trim() and strip()?",
      "Why did substring() cause memory leaks before Java 7u6?"
    ]
  },
  {
    "id": "q36",
    "qNum": 36,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How does switch on String work internally?",
    "shortAnswer": "The compiler turns it into two switches: a lookupswitch on hashCode() to narrow candidates, then an equals() check to handle collisions, and finally a tableswitch on the resulting index. O(1).",
    "detailedExplanation": "The compiler optimizes switch-on-String by using two steps. First, it computes the hashCode of the input and uses a lookupswitch to jump to the matching bucket; second, it performs an equals() call to verify the actual value and resolve potential collisions.",
    "codeSnippet": "switch(role) {\n  case \"ADMIN\" -> grantAll();\ncase \"USER\" -> readOnly();\ndefault -> throw new IllegalArgumentException();\n\n}",
    "tip": "In Java 21+, use pattern matching with switch to handle nulls and types more safely.",
    "commonMistake": "Forgetting that a null switch selector throws NPE in classic switch.",
    "followUps": [
      "Which types are allowed in a switch?",
      "Difference between tableswitch and lookupswitch?"
    ]
  },
  {
    "id": "q37",
    "qNum": 37,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between String.valueOf(), toString() and string concatenation for null?",
    "shortAnswer": "String.valueOf(null-object) returns the text \"null\"; calling toString() on a null reference throws NPE. Concatenation also produces \"null\".",
    "detailedExplanation": "Illustrates the ambiguity trap where String.valueOf(null) results in an NPE due to method overload resolution choosing char[] over Object.",
    "codeSnippet": "System.out.println(String.valueOf((Object) null));\n// \"null\" - cast fixes it",
    "tip": "The String.valueOf(null) NPE is a classic output-prediction question. Compiler picks the most specific overload, which is char[].",
    "followUps": [
      "What is Objects.toString(obj, \"default\")?",
      "Why does System.out.println(null) not compile?"
    ]
  },
  {
    "id": "q38",
    "qNum": 38,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What are text blocks and the modern String APIs you should mention (Java 11-21)?",
    "shortAnswer": "Text blocks (Java 15) are triple-quoted multi-line strings with automatic incidental-indentation stripping. Java 11 added strip, isBlank, lines, repeat; Java 12 added indent and transform.",
    "detailedExplanation": "Text blocks (Java 15) allow multi-line string literals enclosed in triple quotes, automatically stripping incidental whitespace based on the indentation of the closing delimiter. Modern String APIs like lines(), strip(), and isBlank() simplify common text processing tasks without needing regex.",
    "codeSnippet": "json.lines().map(String::strip).filter(l -> !l.isBlank()).forEach(System.out::println);",
    "tip": "Use the backslash escape sequence (\\) at the end of a line to prevent the inclusion of an unwanted newline character in the string.",
    "commonMistake": "Mixing tabs and spaces for indentation, which can cause the compiler to throw a WhitespaceMismatch exception.",
    "followUps": [
      "How does a text block decide the indentation to strip?",
      "What does a trailing \\ do inside a text block?"
    ]
  },
  {
    "id": "q39",
    "qNum": 39,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Predict the output - string identity puzzle.",
    "shortAnswer": "Checks knowledge of compile-time constant folding vs runtime object allocation.",
    "detailedExplanation": "String literals are stored in the String Pool to save memory via interned references. Compile-time constants (e.g., \"a\" + \"b\") are folded into a single literal, while concatenations involving variables are computed at runtime using StringBuilder, resulting in different object references.",
    "codeSnippet": "String s1 = \"abc\"; String s2 = \"abc\"; // s1 == s2 is true",
    "tip": "The single concept: compile-time constant expressions are folded and pooled; runtime concatenations are not.",
    "commonMistake": "Using '==' instead of '.equals()' for content comparison, which leads to bugs when strings are not pooled.",
    "followUps": [
      "When does the String Pool clear its contents?",
      "Is string interning performant in a memory-constrained environment?"
    ]
  },
  {
    "id": "q40",
    "qNum": 40,
    "chapterId": "ch03-strings",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How would you efficiently check if two strings are anagrams, and reverse a string in place?",
    "shortAnswer": "Anagram check: O(n) time, O(1) space with a frequency array. Reverse: O(n) two-pointer approach.",
    "detailedExplanation": "Anagram detection is efficiently solved in O(n) time using a frequency array of size 256 or 26 to count character occurrences. String reversal is best achieved in-place by swapping characters from both ends using two pointers, resulting in O(n) time and O(1) space complexity.",
    "codeSnippet": "freq[a.charAt(i) - 'a']++; freq[b.charAt(i) - 'a']--;",
    "tip": "Always state complexity before writing code. Interviewers score that sentence more than the code.",
    "commonMistake": "Attempting to reverse a String directly using string concatenation, which is O(n^2) due to immutability.",
    "followUps": [
      "How would you handle Unicode / mixed case / spaces?",
      "Group all anagrams from a list of words."
    ]
  },
  {
    "id": "q41",
    "qNum": 41,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Draw and explain the Collections framework hierarchy.",
    "shortAnswer": "Two roots: Collection (List, Set, Queue) and Map (which is NOT a Collection). Iterable sits above Collection.",
    "detailedExplanation": "Provides a comprehensive ASCII hierarchy tree showing sub-interfaces and classes like ArrayList, LinkedList, HashSet, TreeMap, etc.",
    "tip": "When asked \"why is Map not a Collection?\", answer: \"Because Collection's contract is add(E) over single elements; a map's unit is a pair. But map.entrySet(), keySet() and values() give you Collection views.\"",
    "followUps": [
      "Difference between Collection and Collections?",
      "Why does Set add no methods over Collection?"
    ]
  },
  {
    "id": "q42",
    "qNum": 42,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "How does HashMap work internally? Explain put and get end to end.",
    "shortAnswer": "Array of buckets. On put, key's hashCode is XORed with upper 16 bits, then index = (n - 1) & hash. Collisions form a linked list which converts to a Red-Black Tree at 8 nodes.",
    "detailedExplanation": "HashMap stores key-value pairs in an array of buckets. When putting a key, it computes a hash, applies a perturbation function to reduce collisions, and masks it to the array index; if a collision occurs, it traverses a linked list or, if the threshold is met, a Red-Black tree.",
    "codeSnippet": "hash = key.hashCode();\nhash = hash ^ (hash >>> 16);\nindex = (n - 1) & hash;",
    "tip": "Ensure your custom objects used as keys have robust hashCode() and equals() implementations to minimize collisions.",
    "commonMistake": "Overlooking the load factor threshold; increasing the size of the underlying array (rehashing) is an expensive operation.",
    "followUps": [
      "What happens if the load factor is set too high or too low?",
      "Why is the treeification threshold exactly 8?"
    ]
  },
  {
    "id": "q43",
    "qNum": 43,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "ArrayList vs LinkedList — which and when?",
    "shortAnswer": "ArrayList is a realzable array: O(1) random access, O(n) middle insertion. LinkedList is a doubly linked list: O(1) insert/remove given a node, but O(n) to reach it. In practice ArrayList wins almost always because of CPU cache locality.",
    "detailedExplanation": "ArrayList provides contiguous memory (better cache locality), O(1) random access, and O(n) insertion/removal. LinkedList provides O(1) insertion/removal if you have the node, but O(n) access. ArrayList grows at 1.5x, LinkedList has no resizing. ArrayList implements List and RandomAccess, LinkedList implements List, Deque, and Queue.",
    "tip": "Senior answer: Benchmark ArrayList first. System.arraycopy is an intrinsic that runs at memory bandwidth; LinkedList's pointer chasing destroys cache lines. Use ArrayDeque for queue/deque.",
    "commonMistake": "Saying 'LinkedList is faster for insertion.' Only if you already hold the position (via an iterator). Inserting at an index still costs O(n) traversal.",
    "followUps": [
      "What is the default capacity of ArrayList and when is the array actually allocated? (10, lazily on first add.)",
      "What is the RandomAccess marker Interface for?",
      "How does ArrayList.remove(int) differ from remove(Object)?"
    ]
  },
  {
    "id": "q44",
    "qNum": 44,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "HashMap vs Hashtable vs ConcurrentHashMap",
    "shortAnswer": "HashMap is unsynchronised and allows one null key. Hashtable is legacy, synchronises every method on the whole object, and allows no nulls. ConcurrentHashMap is the modern concurrent choice - it locks only individual bins, so reads are lock-free and writes scale across threads.",
    "detailedExplanation": "HashMap is not thread-safe and fastest for single-threaded. Hashtable uses whole-map locking. ConcurrentHashMap uses per-bucket/node locking. ConcurrentHashMap disallows null keys/values to remove ambiguity for atomicity.",
    "codeSnippet": "ConcurrentHashMap<String, Integer> votes = new ConcurrentHashMap<>();\nvotes.merge(\"java\", 1, Integer::sum);",
    "tip": "Java 7 ConcurrentHashMap used 16 segments (segment locking). Java 8 dropped segments in favour of CAS on the first node plus synchronized on that node, and added treeification.",
    "followUps": [
      "What is the difference between Collections.synchronizedMap() and ConcurrentHashMap?",
      "Does size() on ConcurrentHashMap lock the map? (No - it is an estimate via counter cells.)",
      "Can ConcurrentHashMap iteration throw ConcurrentModificationException? (No.)"
    ]
  },
  {
    "id": "q45",
    "qNum": 45,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "HashMap vs LinkedHashMap vs TreeMap",
    "shortAnswer": "HashMap has no ordering guarantees. LinkedHashMap keeps insertion (or access) order using a doubly linked list through the entries. TreeMap keeps keys sorted in a red-black tree with O(log n) operations.",
    "detailedExplanation": "HashMap provides O(1) average lookup with no order; LinkedHashMap maintains insertion or access order via a doubly-linked list of entries; TreeMap keeps keys sorted in a Red-Black tree structure, offering O(log n) performance for standard operations.",
    "codeSnippet": "class LruCache<K, V> extends LinkedHashMap<K, V> {\n  @Override protected boolean removeEldestEntry(Map.Entry<K,V> eldest) {\n    return size() > capacity;\n  }\n}",
    "tip": "Prefer LinkedHashMap if you need to iterate over entries in the order they were inserted.",
    "commonMistake": "Using TreeMap when you do not need sorting, which unnecessarily incurs the O(log n) overhead.",
    "followUps": [
      "How would you build an LRU cache without LinkedHashMap?",
      "Why does TreeMap throw NPE for a null key?",
      "What does TreeMap use when you pass a Comparator?"
    ]
  },
  {
    "id": "q46",
    "qNum": 46,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "What is fail-fast vs fail-safe iteration? Why does ConcurrentModificationException happen?",
    "shortAnswer": "Fail-fast iterators track a modCount and throw ConcurrentModificationException the moment the collection is structurally modified during iteration. Fail-safe iterators (CopyOnWriteArrayList, ConcurrentHashMap) work on a snapshot or are weakly consistent, so they never throw — but may not see the newest data.",
    "detailedExplanation": "Fail-fast iterators (ArrayList) track the collection's modCount and throw ConcurrentModificationException if the collection structure changes during iteration. Fail-safe iterators (CopyOnWriteArrayList) operate on a snapshot of the collection, allowing concurrent structural modifications without throwing exceptions.",
    "codeSnippet": "Iterator<String> it = list.iterator();\nwhile(it.hasNext()) {\n  it.remove(); // Safe modification\n}",
    "tip": "Use the Iterator.remove() method if you need to remove elements while traversing; never use the collection's remove() method.",
    "commonMistake": "Believing that removing the second-to-last element in a for-each is safe. It actually is - hasNext() returns false early and the check never runs.",
    "followUps": [
      "Is CME thrown only in multithreaded code? (No - single-threaded is the common case.)",
      "What is modCount and where is it stored?",
      "Cost of CopyOnWriteArrayList? (Every write copies the whole array - read-heavy use only.)"
    ]
  },
  {
    "id": "q47",
    "qNum": 47,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [
      "MOST ASKED"
    ],
    "question": "Comparable vs Comparator — with code.",
    "shortAnswer": "Comparable defines a class's single NATURAL ORDERING via compareTo() inside the class. Comparator is an external strategy that defines any number of alternative orderings without touching the class.",
    "detailedExplanation": "Comparable belongs to java.lang, method compareTo(T o), modifies the class. Comparator belongs to java.util, method compare(a, b), does not modify the class.",
    "codeSnippet": "staff.sort(Comparator.comparing(Employee::getDept).thenComparing(Employee::getSalary, Comparator.reverseOrder()));",
    "tip": "Say that compareTo should be consistent with equals; otherwise a TreeSet will silently treat two unequal objects as duplicates.",
    "commonMistake": "Implementing compare as (int)(a.salary - b.salary). Subtraction overflows for large/negative values and truncates for doubles. Use Integer.compare / Double.compare.",
    "followUps": [
      "Which sorting algorithm does Collections.sort use? (TimSort — stable, O(n log n), O(n) on nearly-sorted data.)",
      "Why does Arrays.sort use dual-pivot quicksort for primitives but TimSort for objects?",
      "Can a lambda implement Comparable? (No - it is not a functional interface for that purpose.)"
    ]
  },
  {
    "id": "q48",
    "qNum": 48,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "HashSet vs TreeSet vs LinkedHashSet — and how does HashSet work internally?",
    "shortAnswer": "HashSet is literally a HashMap where every value is a shared dummy object. TreeSet wraps a TreeMap (sorted, O(log n)); LinkedHashSet wraps a LinkedHashMap (insertion ordered).",
    "detailedExplanation": "HashSet is an abstraction that stores elements as keys in a backing HashMap with a constant dummy object as the value. TreeSet uses a TreeMap, and LinkedHashSet uses a LinkedHashMap, inheriting their sorting and ordering properties respectively.",
    "codeSnippet": "private static final Object PRESENT = new Object();\npublic boolean add(E e) {\n  return map.put(e, PRESENT) == null;\n\n}",
    "tip": "Use HashSet by default for uniqueness; use TreeSet only if sorted iteration is required.",
    "commonMistake": "Adding a mutable object to a HashSet and then modifying the field used in hashCode(), which effectively 'loses' the object in the set.",
    "followUps": [
      "How does a Set guarantee uniqueness? (Through the key uniqueness of the backing map — i.e., equals/hashCode.)",
      "What happens if you add a mutable object to a HashSet and then mutate it?"
    ]
  },
  {
    "id": "q49",
    "qNum": 49,
    "chapterId": "ch04-collections",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "Give the Big-O complexity of the main collection operations.",
    "shortAnswer": "Summary table provided showing Big-O for get/contains, add, and remove operations for various collection types.",
    "detailedExplanation": "Collections efficiency is defined by underlying data structures: ArrayList offers O(1) access but O(n) removal, while Hash-based structures offer O(1) amortized access and Tree-based structures offer O(log n) ordered access.",
    "codeSnippet": "/* Summary: HashMap (get: O(1)), TreeMap (get: O(log n)), ArrayList (get: O(1), add: O(1)) */",
    "tip": "Memorise this table. 'What is the complexity of contains() on an ArrayList vs a HashSet?' is asked constantly.",
    "commonMistake": "Confusing the O(n) remove/contains cost of ArrayList with the O(1) cost of HashSet.",
    "followUps": [
      "How does the time complexity change for ArrayList when adding at the beginning vs the end?",
      "Why is LinkedList rarely preferred over ArrayList?"
    ]
  },
  {
    "id": "q50",
    "qNum": 50,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Array vs ArrayList",
    "shortAnswer": "Array is fixed at creation, supports primitives. ArrayList grows dynamically, objects only.",
    "detailedExplanation": "Arrays are fixed-size, contiguous memory blocks that support primitives and provide covariant type checking. ArrayLists are dynamic, generic wrappers around arrays that handle resizing automatically but only support object types via boxing.",
    "codeSnippet": "String[] arr = {\n  \"a\", \"b\"\n}\n;\nList<String> list = Arrays.asList(arr);\n// FIXED-SIZE view",
    "tip": "Use ArrayList for dynamic growth and Arrays for high-performance, memory-efficient fixed-size storage.",
    "commonMistake": "Calling add() on Arrays.asList() and getting UnsupportedOperationException. It returns a fixed-size view, not an ArrayList.",
    "followUps": [
      "Why are arrays covariant but generics invariant?",
      "What does Arrays.asList(intarray) return for an int[]? (A single-element List<int[]>!)"
    ]
  },
  {
    "id": "q51",
    "qNum": 51,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you make a collection immutable or synchronized? What are the options?",
    "shortAnswer": "Java 9+ offers truly immutable methods (List.of, Set.of, Map.of, List.copyOf). For older Java, use Collections.unmodifiableView (this is a view, not a copy). For synchronization, use Collections.synchronized wrappers.",
    "detailedExplanation": "Java 9+ provides static factory methods like List.of() to create truly immutable, unmodifiable collections. Collections.unmodifiableList() creates a read-only view that reflects changes in the underlying list, whereas List.copyOf() creates a safe, independent defensive copy.",
    "codeSnippet": "List<String> list = List.of(\"a\", \"b\");\nList<String> copy = List.copyOf(existing);\nList<String> view = Collections.unmodifiableList(source);\nList<String> sync = Collections.synchronizedList(new ArrayList<>());",
    "tip": "Prefer List.of() or List.copyOf() over Collections.unmodifiableList() to ensure thread safety and true immutability.",
    "commonMistake": "Assuming Collections.unmodifiableList() creates a copy.",
    "followUps": [
      "Do List.of() collections allow null? (No - NPE on creation and on contains(null))",
      "Why must you manually synchronize when iterating a synchronized wrapper?"
    ]
  },
  {
    "id": "q52",
    "qNum": 52,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is PriorityQueue and how does it work?",
    "shortAnswer": "An unbounded queue backed by a binary min-heap stored in an array. peek() and poll() return the smallest element.",
    "detailedExplanation": "A PriorityQueue is a min-heap implementation backed by an array. It orders elements based on their natural ordering or a custom Comparator, with O(log n) complexity for insertion and extraction, ensuring the head is always the smallest element.",
    "codeSnippet": "PriorityQueue<Integer> minHeap = new PriorityQueue<>();\nPriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());",
    "tip": "Remember that PriorityQueue iteration does not guarantee sorted order; only the head element is guaranteed to be the minimum.",
    "commonMistake": "Printing a PriorityQueue and expecting sorted output.",
    "followUps": [
      "Is PriorityQueue thread-safe? (No - use PriorityBlockingQueue)",
      "Does it allow duplicates? (Yes) Null? (No)"
    ]
  },
  {
    "id": "q53",
    "qNum": 53,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between Iterator, ListIterator and Enumeration?",
    "shortAnswer": "Enumeration is legacy (1.0). Iterator (1.2) supports forward traversal and removal. ListIterator (1.2) adds backward traversal, add(), and set().",
    "detailedExplanation": "Iterator is a simple, forward-only traversal mechanism. ListIterator extends this to provide bidirectional traversal, element replacement, and addition for List implementations. Enumeration is a legacy interface that lacks support for removing elements.",
    "codeSnippet": "ListIterator<String> li = list.listIterator();\nwhile(li.hasNext()) { li.next(); li.add(\"new\"); }",
    "tip": "Use ListIterator when you need to manipulate the list during iteration.",
    "commonMistake": "Using a legacy Enumeration object in modern Java code, as it lacks modern safety and utility features.",
    "followUps": [
      "What is a Spliterator and why was it added in Java 8? (Parallel-capable splitting for streams)",
      "Why can a for-each loop not remove elements?"
    ]
  },
  {
    "id": "q54",
    "qNum": 54,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How would you sort a Map by value?",
    "shortAnswer": "Use Java 8 streams to collect entries into a LinkedHashMap.",
    "detailedExplanation": "Sorting a Map by value requires streaming the entrySet, sorting by the value using a Comparator, and collecting the results into a Map implementation that preserves order, specifically a LinkedHashMap.",
    "codeSnippet": "scores.entrySet().stream().sorted(Map.Entry.comparingByValue()).collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new));",
    "tip": "The fourth argument LinkedHashMap::new is critical; otherwise, collectors.toMap returns a HashMap and sorting is lost.",
    "commonMistake": "Omitting the fourth argument (LinkedHashMap::new), which defaults to a HashMap and loses the sorted order.",
    "followUps": [
      "How would you sort in reverse order?",
      "What is the performance impact of sorting a large map?"
    ]
  },
  {
    "id": "q55",
    "qNum": 55,
    "chapterId": "ch04-collections",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "What are BlockingQueue implementations and where do you use them?",
    "shortAnswer": "BlockingQueue blocks producers when full and consumers when empty. Common implementations: ArrayBlockingQueue, LinkedBlockingQueue, SynchronousQueue, DelayQueue.",
    "detailedExplanation": "BlockingQueues facilitate producer-consumer concurrency by automatically suspending threads when the queue is full (producers) or empty (consumers). They are essential for decoupling thread tasks and managing resource pools.",
    "codeSnippet": "BlockingQueue<Task> queue = new LinkedBlockingQueue<>(100);\nqueue.put(new Task()); // blocks if full\nTask t = queue.take(); // blocks if empty",
    "tip": "ThreadPoolExecutor uses a BlockingQueue internally (e.g., SynchronousQueue for cached pools, unbounded LinkedBlockingQueue for fixed pools).",
    "commonMistake": "Using unbounded queues in thread pools, which can lead to OutOfMemoryErrors under heavy production load.",
    "followUps": [
      "What is the difference between SynchronousQueue and LinkedBlockingQueue?",
      "How does a BlockingQueue handle thread interruptions?"
    ]
  },
  {
    "id": "q56",
    "qNum": 56,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Vector vs ArrayList, and Stack vs ArrayDeque",
    "shortAnswer": "Vector is a synchronized legacy class; ArrayList is unsynchronized. Stack extends Vector and is discouraged in favor of ArrayDeque.",
    "detailedExplanation": "Vector is a synchronized, legacy thread-safe list that suffers from significant performance overhead due to global locking. Stack inherits from Vector, forcing synchronized behavior and leaking implementation details, making it inferior to ArrayDeque which is specifically designed for stack and queue operations without the performance penalty of synchronization.",
    "codeSnippet": "Deque<Integer> stack = new ArrayDeque<>();\nstack.push(1);\nDeque<Integer> queue = new ArrayDeque<>();\nqueue.offer(1);",
    "tip": "Always use ArrayDeque for LIFO or FIFO needs; it is faster and cleaner than Vector or LinkedList.",
    "commonMistake": "Using Vector or Stack in modern code due to legacy habit rather than functional requirement.",
    "followUps": [
      "Why is Stack extends Vector considered a design mistake?",
      "Does ArrayDeque allow null? (No - null is used as a sentinel)"
    ]
  },
  {
    "id": "q57",
    "qNum": 57,
    "chapterId": "ch04-collections",
    "difficulty": "Advanced",
    "tags": [
      "PRODUCT CO."
    ],
    "question": "What happens if you use a mutable object as a HashMap key? Demonstrate.",
    "shortAnswer": "The entry becomes unreachable if the hashcode changes because the map looks in the wrong bucket.",
    "detailedExplanation": "When an object used as a HashMap key is mutated, its hashCode value changes, causing the map to look in the wrong bucket during retrieval. Because the object is stored in a bucket corresponding to its original hash, the map cannot find the entry even if the key is 'logically' present, leading to silent data loss.",
    "codeSnippet": "p.x = 99; // MUTATION. map.get(p) returns null.",
    "tip": "Always use immutable objects (like Strings or record types) as keys in hash-based collections.",
    "commonMistake": "This is a real production memory leak pattern. Always use immutable keys.",
    "followUps": [
      "How does String immutability help in caching?",
      "Can you provide an example of an effectively immutable object?"
    ]
  },
  {
    "id": "q58",
    "qNum": 58,
    "chapterId": "ch04-collections",
    "difficulty": "Advanced",
    "tags": [
      "EXPERIENCED"
    ],
    "question": "What are WeakHashMap and IdentityHashMap?",
    "shortAnswer": "WeakHashMap removes entries automatically when keys have no strong references. IdentityHashMap compares keys with == instead of equals().",
    "detailedExplanation": "WeakHashMap stores entries with weak references to keys, meaning entries are automatically removed when the key is no longer strongly referenced elsewhere. IdentityHashMap ignores equals() and hashCode(), instead using reference equality (==) and System.identityHashCode(), which is useful when distinct object instances must be treated as different keys regardless of their content.",
    "codeSnippet": "WeakHashMap<Key, Value> cache = new WeakHashMap<>();",
    "tip": "A String literal key never gets collected in WeakHashMap because the intern pool maintains a strong reference.",
    "commonMistake": "Attempting to use a local variable as a key in WeakHashMap, expecting it to persist when it is actually eligible for garbage collection immediately.",
    "followUps": [
      "In what scenario would you prefer IdentityHashMap over HashMap?",
      "How does WeakHashMap interact with the Garbage Collector?"
    ]
  },
  {
    "id": "q59",
    "qNum": 59,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "How do you remove duplicates from a list while preserving order? Multiple ways.",
    "shortAnswer": "1. Using LinkedHashSet. 2. Using Stream.distinct(). 3. Grouping/Collecting. 4. Using a custom stateful predicate.",
    "detailedExplanation": "To remove duplicates while preserving insertion order, use a LinkedHashSet, which internally maintains the sequence of elements while enforcing uniqueness. For functional pipelines, Stream.distinct() achieves this cleanly by keeping the first occurrence of each element based on object equality.",
    "codeSnippet": "new ArrayList<>(new LinkedHashSet<>(input));\ninput.stream().distinct().collect(Collectors.toList());",
    "tip": "Use a LinkedHashSet constructor for a concise, efficient one-liner that maintains order.",
    "commonMistake": "Using HashSet to filter, which destroys the original list order.",
    "followUps": [
      "What is the time complexity of LinkedHashSet versus a simple List iteration?",
      "How would you remove duplicates based on a specific property of an object?"
    ]
  },
  {
    "id": "q60",
    "qNum": 60,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the initial capacity and load factor? How do you size a HashMap correctly?",
    "shortAnswer": "Default capacity is 16, load factor is 0.75. Resize threshold is 12.",
    "detailedExplanation": "The initial capacity is 16 and the load factor is 0.75, meaning the map resizes when it reaches 12 entries. To avoid expensive resizing, pre-calculate the size using `(int)(n / loadFactor) + 1` or use the static factory `HashMap.newHashMap(n)` available in newer Java versions.",
    "codeSnippet": "Map<String, String> map = HashMap.newHashMap(100);",
    "tip": "Requested capacity is rounded up to the next power of two.",
    "commonMistake": "Setting an initial capacity of exactly 'n', which causes a resize immediately when the load factor threshold is hit.",
    "followUps": [
      "Why is the default load factor 0.75?",
      "What happens to performance when the hash distribution is poor?"
    ]
  },
  {
    "id": "q61",
    "qNum": 61,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "What is the difference between Collections.emptyList(), new ArrayList<>(), and null?",
    "shortAnswer": "Never return null. Return Collections.emptyList() for read-only or empty results to avoid null checks.",
    "detailedExplanation": "Collections.emptyList() returns a shared, immutable singleton instance, reducing memory pressure. Returning an empty list instead of null removes the need for null-checks in the calling code, preventing NullPointerExceptions and cleaner control flow.",
    "codeSnippet": "public List<String> getNames() {\n  return Collections.emptyList();\n\n}",
    "tip": "Prefer returning an empty collection over null to enforce a 'no-null' contract.",
    "commonMistake": "Returning null, forcing every caller to add an 'if (list != null)' check.",
    "followUps": [
      "Is Collections.emptyList() mutable?",
      "What is the difference between emptyList() and List.of()?"
    ]
  },
  {
    "id": "q62",
    "qNum": 62,
    "chapterId": "ch04-collections",
    "difficulty": "Intermediate",
    "tags": [],
    "question": "Difference between Collection and Collections, and what utilities does Collections provide?",
    "shortAnswer": "Collection is an interface. Collections is a utility class with static methods.",
    "detailedExplanation": "Collection is the root interface for the collections framework, while Collections is a utility class providing static methods to operate on these interfaces. Common utilities include sorting, searching, reversing, creating synchronized wrappers, and creating unmodifiable views.",
    "codeSnippet": "Collections.sort(list); Collections.unmodifiableList(list);",
    "tip": "Same pattern exists for Array vs Arrays and Object vs Objects.",
    "commonMistake": "Implementing the Collections class interface; it is purely a utility provider.",
    "followUps": [
      "How do you make a Collection thread-safe?",
      "What is the return type of Collections.unmodifiableList?"
    ]
  }
];
