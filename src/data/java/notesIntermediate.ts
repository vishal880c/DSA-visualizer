import type { JavaTopicNote } from '../../types/java';

export const INTERMEDIATE_JAVA_NOTES: JavaTopicNote[] = [
  {
    moduleId: 'java-oop',
    simpleDefinition:
      'Object-Oriented Programming organizes software around reusable blueprints called Classes and runtime instances called Objects initialized by Constructors and controlled with this, static, and final.',
    detailedExplanation: [
      'Class & Object: A class defines state (fields) and behavior (methods); an object is a heap-allocated instance created via new. Multiple objects share methods from Method Area bytecode while keeping separate instance fields on the Heap.',
      'Constructors: Special blocks matching the exact class name (with NO return type) called automatically on new. If no constructor is declared, javac inserts a no-arg Default Constructor. Writing Parameterized Constructors and multiple constructors creates Constructor Overloading (chaining via this(...)).',
      'this Keyword: Refers to the current executing object instance — disambiguates shadowed fields (this.name = name;), invokes overloaded constructors (this(0); as first line), or passes current object as argument.',
      'static & final Keywords: static belongs to the Class rather than any single instance (shared counters, utility helpers, static blocks loaded once). final prevents mutation: final variables cannot be reassigned, final methods cannot be overridden, and final classes (like String) cannot be subclassed.',
    ],
    whyWeUseIt:
      'Classes, overloaded constructors, and explicit mutability modifiers model domain entities cleanly while preventing accidental invalid object states.',
    syntax: `class Student {
    static int total = 0;
    final int roll;
    String name;
    Student(int roll, String name) { this.roll = roll; this.name = name; total++; }
}`,
    workingMechanism: [
      'Class loads once -> static fields & static initializers execute once.',
      'new Student(...) allocates zeroed Heap memory -> runs instance fields -> executes matching constructor.',
    ],
    stepByStepExample: {
      scenario: 'Tracking object creation count across overloaded Student constructors',
      steps: [
        'Declare private static int totalCount = 0 inside class Student.',
        'Constructor Student() chains this("Guest", 0) to the parameterized constructor.',
        'Parameterized constructor assigns this.name and increments totalCount.',
      ],
    },
    realWorldApplications: [
      'Entity models (User, Account, Order), Factory utility helpers, and immutable Value Objects.',
    ],
    codeExamples: [
      {
        title: 'Constructors, this(), static Counter & final Field',
        code: `public class Main {
    static class User {
        private static int count = 0;
        final int id;
        String name;

        User() { this("Guest"); }
        User(String name) {
            this.id = ++count;
            this.name = name;
        }
        static int getCount() { return count; }
    }

    public static void main(String[] args) {
        User u1 = new User();
        User u2 = new User("Ananya");
        System.out.println(u1.id + ": " + u1.name);
        System.out.println(u2.id + ": " + u2.name);
        System.out.println("Total Users: " + User.getCount());
    }
}`,
        expectedOutput: `1: Guest\n2: Ananya\nTotal Users: 2`,
        explanation:
          'Illustrates constructor chaining with this(...), shared static state, and per-object final ID assignment.',
      },
    ],
    commonMistakes: [
      'Giving a constructor a void return type (turns it into an ordinary method, not a constructor!).',
      'Forgetting that defining ANY parameterized constructor removes the implicit compiler default no-arg constructor.',
      'Accessing non-static instance variables directly inside a static method.',
    ],
    advantages: [
      'Clear lifecycle initialization via constructors.',
      'static saves memory on shared constants and stateless utility helpers.',
    ],
    disadvantages: [
      'Overusing mutable static state introduces hidden tight coupling across tests.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'If you declare a parameterized constructor, can you still call new MyClass()?',
        answer:
          'No, unless you explicitly write a no-arg constructor as well — the compiler only generates a default constructor when zero constructors exist.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Can static methods use the this keyword?',
        answer:
          'No. Static methods execute at class level without an object instance, so no "this" reference exists.',
      },
    ],
    revisionNotes: [
      'Constructors have NO return type and exact class name.',
      'this(...) or super(...) must be the very first statement in a constructor.',
      'final variable = constant reference; final method = no override; final class = no inheritance.',
    ],
  },
  {
    moduleId: 'java-oop-pillars',
    simpleDefinition:
      'The Four Pillars of OOP — Encapsulation, Inheritance, Polymorphism, and Abstraction — work together to create secure, extensible, and maintainable object architectures.',
    detailedExplanation: [
      '1. Encapsulation (Data Hiding): Wrapping fields (declared private) and controlled accessors (public getters/setters with validation) inside a class unit so callers cannot corrupt object invariants directly (e.g., setting negative bank balance).',
      '2. Inheritance (IS-A Reuse): Allowing a subclass to inherit non-private fields and methods of a superclass using extends. Supports single, multilevel, and hierarchical inheritance (Java forbids multiple class inheritance to prevent Diamond ambiguity). Use super to access parent constructors/methods.',
      '3. Polymorphism (Many Forms): Compile-time (static) polymorphism via Method Overloading; Runtime (dynamic) polymorphism via Method Overriding where a Parent reference holds a Child instance and JVM dynamic dispatch invokes the Child implementation.',
      '4. Abstraction (Hiding Complexity): Exposing essential behavior ("what it does") while hiding implementation steps ("how it does it") using abstract classes and interfaces.',
    ],
    whyWeUseIt:
      'OOP pillars decouple high-level workflows from brittle concrete implementations so teams can add new payment methods or vehicle types without rewriting existing callers.',
    syntax: `abstract class Shape { abstract double area(); }
class Circle extends Shape {
    private double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}`,
    workingMechanism: [
      'Encapsulation guards mutation via private access + setter validation.',
      'JVM resolves overridden methods via vtable Dynamic Method Dispatch at runtime using the actual Heap object type.',
    ],
    stepByStepExample: {
      scenario: 'Processing diverse Payment accounts through one unified superclass/interface',
      steps: [
        'Define private double balance inside BankAccount with deposit(amt) validating amt > 0 (Encapsulation).',
        'Extend SavingsAccount from BankAccount inheriting deposit() and customizing withdraw() (Inheritance).',
        'Hold BankAccount acc = new SavingsAccount(); and invoke acc.withdraw(500) -> JVM runs SavingsAccount.withdraw (Runtime Polymorphism).',
      ],
    },
    realWorldApplications: [
      'Payment gateways (Payable -> CardPayment, UpiPayment), UI widget trees, and Spring service abstractions.',
    ],
    codeExamples: [
      {
        title: 'All Four OOP Pillars in One Bank Example',
        code: `public class Main {
    static abstract class Account {
        private double balance; // Encapsulation
        Account(double initial) { this.balance = initial; }
        public double getBalance() { return balance; }
        protected void setBalance(double b) { this.balance = b; }
        abstract void withdraw(double amount); // Abstraction
    }

    static class SavingsAccount extends Account { // Inheritance
        SavingsAccount(double initial) { super(initial); }
        @Override
        void withdraw(double amount) { // Runtime Polymorphism
            if (amount > 0 && getBalance() - amount >= 500) {
                setBalance(getBalance() - amount);
                System.out.println("Withdrew " + amount + ", Bal: " + getBalance());
            } else {
                System.out.println("Min balance 500 violated");
            }
        }
    }

    public static void main(String[] args) {
        Account acc = new SavingsAccount(2000);
        acc.withdraw(1200);
        acc.withdraw(500);
    }
}`,
        expectedOutput: `Withdrew 1200.0, Bal: 800.0\nMin balance 500 violated`,
        explanation:
          'Demonstrates private balance encapsulation, inheritance via extends/super, abstract contract, and dynamic dispatch on Account reference.',
      },
    ],
    commonMistakes: [
      'Breaking encapsulation by making mutable internal lists/arrays public without defensive copies.',
      'Misusing Inheritance solely to reuse utility methods when Composition (HAS-A) fits better.',
    ],
    advantages: [
      'Modular, testable, loosely coupled systems adhering to Open/Closed Principle.',
    ],
    disadvantages: [
      'Deep inheritance hierarchies become fragile ("fragile base class problem") if overused.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Difference between compile-time and runtime polymorphism?',
        answer:
          'Compile-time polymorphism is Method Overloading resolved by the compiler using parameter types. Runtime polymorphism is Method Overriding resolved by the JVM based on the actual object instance.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why does Java prohibit multiple inheritance with classes?',
        answer:
          'To avoid the Diamond Problem where two parent classes define conflicting method implementations or duplicate state.',
      },
    ],
    revisionNotes: [
      'Encapsulation = private fields + validated methods.',
      'Inheritance = IS-A reuse (extends); Polymorphism = Parent ref -> Child override.',
      'Abstraction = hide implementation behind abstract classes / interfaces.',
    ],
  },
  {
    moduleId: 'java-advanced-oop',
    simpleDefinition:
      'Advanced OOP refines polymorphic contracts via Method Overriding rules, Abstract Classes vs Interfaces, Multiple Interface Implementation, Object Relationships (Association/Aggregation/Composition), and Type Casting.',
    detailedExplanation: [
      'Method Overloading vs Overriding: Overloading keeps same name + different params inside one class hierarchy; Overriding redefines an inherited superclass method with identical signature, covariant (same/narrower) return type, and equal or broader visibility (@Override catches typos at compile time). static, private, and final methods CANNOT be overridden.',
      'Abstract Class vs Interface: Abstract classes can contain constructors, mutable instance fields, and concrete + abstract methods (0–100% abstraction, single extends). Interfaces define pure capability contracts with public static final constants, abstract methods, plus Java 8+ default & static methods — a class implements multiple interfaces seamlessly.',
      'Association, Aggregation & Composition (HAS-A): Association is a general link (Teacher uses Student). Aggregation is a weak HAS-A where child can outlive parent (Department has Professors). Composition is strong ownership where parts cannot exist independently (Car owns Engine).',
      'Upcasting & Downcasting: Upcasting (Animal a = new Dog();) is always safe and implicit. Downcasting (Dog d = (Dog) a;) accesses Dog-specific methods — always guard with instanceof (if (a instanceof Dog d)) to avoid ClassCastException.',
    ],
    whyWeUseIt:
      'Favoring interfaces and composition over rigid concrete inheritance enables swappable plugins, multiple capabilities, and safe polymorphic casting.',
    syntax: `interface Flyable { void fly(); }
interface Swimmable { void swim(); }
class Duck implements Flyable, Swimmable {
    public void fly() { ... }
    public void swim() { ... }
}`,
    workingMechanism: [
      'Interface method calls compile to invokeinterface bytecode resolved cleanly at runtime.',
      'instanceof checks runtime Heap class metadata before permitting safe downcasting.',
    ],
    stepByStepExample: {
      scenario: 'Guarding Downcasting with instanceof before invoking child-only methods',
      steps: [
        'Animal pet = new Dog(); (safe automatic Upcasting).',
        'Calling pet.speak() runs Dog.speak() dynamically.',
        'Calling pet.fetch() fails compile check because Animal lacks fetch().',
        'Verify if (pet instanceof Dog d) d.fetch(); safely casts at runtime.',
      ],
    },
    realWorldApplications: [
      'Plugin APIs (Comparable, Serializable, AutoCloseable), DI repositories, and Domain Composition.',
    ],
    codeExamples: [
      {
        title: 'Multiple Interfaces, Default Methods & Safe Downcasting',
        code: `public class Main {
    interface Printable { void print(); }
    interface Exportable {
        default String format() { return "PDF"; }
    }

    static class Invoice implements Printable, Exportable {
        public void print() { System.out.println("Printing Invoice (" + format() + ")"); }
        void archive() { System.out.println("Invoice archived."); }
    }

    public static void main(String[] args) {
        Printable doc = new Invoice(); // Upcasting
        doc.print();
        if (doc instanceof Invoice inv) { // Safe pattern-matching Downcast
            inv.archive();
        }
    }
}`,
        expectedOutput: `Printing Invoice (PDF)\nInvoice archived.`,
        explanation:
          'Demonstrates implementing multiple interfaces, inheriting a default interface method, upcasting, and safe instanceof downcasting.',
      },
    ],
    commonMistakes: [
      'Attempting to instantiate an abstract class or interface directly with new.',
      'Reducing visibility when overriding (e.g., overriding public method as protected — compile error!).',
      'Downcasting blindly without instanceof causing ClassCastException at runtime.',
    ],
    advantages: [
      'Multiple capability composition through clean interfaces.',
      'Strong decoupling between contract and concrete vendor implementation.',
    ],
    disadvantages: [
      'Too many tiny single-use interfaces can clutter simple modules.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What happens if a class implements two interfaces containing the same default method signature?',
        answer:
          'Compilation fails unless the implementing class explicitly overrides that method (optionally invoking InterfaceName.super.method()).',
      },
      {
        difficulty: 'Intermediate',
        question: 'Difference between Aggregation and Composition?',
        answer:
          'Both represent HAS-A. Aggregation is weak ownership (parts exist independently), while Composition is strong ownership where destroying the container destroys its parts.',
      },
    ],
    revisionNotes: [
      'Class extends 1 Class, implements N Interfaces.',
      'Composition = strong HAS-A; Aggregation = weak HAS-A.',
      'Always verify with instanceof before downcasting.',
    ],
  },
  {
    moduleId: 'java-packages-modifiers',
    simpleDefinition:
      'Packages organize classes into logical namespaces preventing name collisions, while Access Modifiers enforce exact visibility boundaries across classes, packages, and subclasses.',
    detailedExplanation: [
      'Packages & Imports: A package mirrors the folder directory hierarchy using reverse-domain convention (e.g., package com.neon.dsa.service;). Always declared on the very first non-comment line. Import external classes via import java.util.List; or static members via import static java.lang.Math.*;. java.lang.* is automatically imported in every file.',
      'Four Access Levels (Narrowest -> Broadest):',
      '1. private: Accessible ONLY within the same declaring class.',
      '2. default (package-private, no modifier): Accessible inside the SAME package only — even subclasses in external packages cannot see default members.',
      '3. protected: Accessible within the SAME package AND by subclasses in DIFFERENT packages (through inheritance).',
      '4. public: Accessible universally everywhere.',
    ],
    whyWeUseIt:
      'Packages structure large multi-thousand-file applications without class name clashes (java.util.Date vs java.sql.Date), while modifiers lock down internal helper code.',
    syntax: `package com.app.billing;
import java.util.List;
public class InvoiceService {
    private double internalTax = 0.18;
    protected void applyDiscount() { ... }
}`,
    workingMechanism: [
      'Compiler enforces visibility during symbol resolution and flags cross-package unauthorized access immediately.',
      'JVM classloaders locate classes along CLASSPATH matching package directories.',
    ],
    stepByStepExample: {
      scenario: 'Evaluating member visibility from an external package subclass',
      steps: [
        'Suppose class Base in pkg1 defines private a, int b (default), protected c, public d.',
        'Class Child in pkg2 extends Base.',
        'Inside Child: c (protected) and d (public) are accessible; a (private) and b (package-private) fail to compile.',
      ],
    },
    realWorldApplications: [
      'Layered Spring Boot packages (controller, service, repository, model) and SDK internal hiding.',
    ],
    codeExamples: [
      {
        title: 'Access Visibility Scope Matrix Demo',
        code: `import static java.lang.Math.PI;
import static java.lang.Math.pow;

public class Main {
    private static String secret = "InternalKey";
    static String packageVisible = "PackageShared";
    protected static String familyVisible = "SubclassVisible";
    public static String globalVisible = "PublicAPI";

    public static void main(String[] args) {
        double area = PI * pow(5, 2);
        System.out.printf("Static import circle area: %.2f%n", area);
        System.out.println(secret + " | " + packageVisible + " | " + familyVisible + " | " + globalVisible);
    }
}`,
        expectedOutput: `Static import circle area: 78.54\nInternalKey | PackageShared | SubclassVisible | PublicAPI`,
        explanation:
          'Uses static imports cleanly and contrasts the four visibility modifier declarations inside Main.',
      },
    ],
    commonMistakes: [
      'Assuming a top-level class can be marked private or protected (top-level classes may only be public or package-private!).',
      'Believing default access is visible to subclasses in other packages — only protected grants cross-package subclass access.',
    ],
    advantages: [
      'Prevents namespace collisions and preserves clean internal API encapsulation.',
    ],
    disadvantages: [
      'Poorly organized wildcard imports (import java.util.*;) can obscure class origin.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Rank Java’s 4 access modifiers from most restrictive to least restrictive.',
        answer: 'private -> default (package-private) -> protected -> public.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Difference between default and protected access?',
        answer:
          'Default is limited strictly to the same package. Protected is visible within the same package PLUS subclasses residing in other packages.',
      },
    ],
    revisionNotes: [
      'private (class) < default (package) < protected (package + cross-pkg child) < public (all).',
      'java.lang is imported implicitly.',
    ],
  },
  {
    moduleId: 'java-exceptions',
    simpleDefinition:
      'Exception Handling gracefully catches runtime disruptions (bad input, missing files, division by zero) using try, catch, finally, throw, and throws without crashing the entire JVM.',
    detailedExplanation: [
      'Throwable Hierarchy: Throwable splits into Error (unrecoverable JVM failures like OutOfMemoryError, StackOverflowError) and Exception.',
      'Checked vs Unchecked Exceptions: Checked exceptions (IOException, SQLException) are verified at compile time — methods MUST handle them with try-catch or declare them with throws. Unchecked (RuntimeException subclasses like NullPointerException, ArithmeticException, IndexOutOfBoundsException) happen dynamically due to logic bugs.',
      'try / catch / finally & try-with-resources: Code that might fail runs inside try. Order multiple catch blocks from most specific subclass to general Exception. finally executes whether an exception occurred or not (except System.exit()), ideal for cleanup — though try-with-resources (try (Scanner sc = ...) {}) auto-closes AutoCloseable resources cleanly.',
      'throw vs throws & Custom Exceptions: throw explicitly fires one exception instance inside code; throws advertises potential checked exceptions in the method header. Create domain exceptions by extending Exception (checked) or RuntimeException (unchecked).',
    ],
    whyWeUseIt:
      'Separating clean normal business logic from recovery logic keeps enterprise servers resilient when networks timeout or users pass invalid inputs.',
    syntax: `class InsufficientFundsException extends RuntimeException {
    InsufficientFundsException(String msg) { super(msg); }
}
try {
    if (amt > bal) throw new InsufficientFundsException("Low balance");
} catch (InsufficientFundsException e) {
    System.out.println(e.getMessage());
} finally {
    System.out.println("Audit complete");
}`,
    workingMechanism: [
      'When an exception is thrown, normal flow aborts and the JVM unwinds stack frames upward until a matching catch block is located.',
      'If no handler matches before main(), the thread terminates printing a diagnostic StackTrace.',
    ],
    stepByStepExample: {
      scenario: 'Handling multiple catch blocks cleanly with a guaranteed finally block',
      steps: [
        'Divide 100 / 0 inside try -> JVM raises ArithmeticException.',
        'Specific catch (ArithmeticException e) executes first, bypassing trailing catch (Exception e).',
        'finally executes immediately afterward before returning control.',
      ],
    },
    realWorldApplications: [
      'Global REST API error handlers translating BusinessExceptions into clean HTTP 400/404 JSON responses.',
    ],
    codeExamples: [
      {
        title: 'Custom Exception, Multi-Catch & finally Block',
        code: `public class Main {
    static class InvalidAgeException extends Exception {
        InvalidAgeException(String msg) { super(msg); }
    }

    static void register(int age) throws InvalidAgeException {
        if (age < 18) throw new InvalidAgeException("Minimum age is 18, got " + age);
        System.out.println("Registered age: " + age);
    }

    public static void main(String[] args) {
        try {
            register(15);
        } catch (InvalidAgeException e) {
            System.out.println("Validation Failed: " + e.getMessage());
        } finally {
            System.out.println("Registration attempt logged.");
        }
    }
}`,
        expectedOutput: `Validation Failed: Minimum age is 18, got 15\nRegistration attempt logged.`,
        explanation:
          'Defines a custom checked exception, advertises it with throws, throws conditionally, catches specifically, and logs in finally.',
      },
    ],
    commonMistakes: [
      'Placing catch (Exception e) BEFORE a specific child like catch (IOException e) — unreachable code compile error!',
      'Swallowing exceptions silently inside empty catch blocks.',
      'Returning inside both try and finally (a return in finally silently overrides try’s return value or exception!).',
    ],
    advantages: [
      'Clean propagation of errors across call stacks without cluttering return codes.',
    ],
    disadvantages: [
      'Constructing stack traces is expensive — never use Exceptions for normal loop control flow.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Difference between throw and throws?',
        answer:
          'throw executes inside a block to raise one Exception object. throws sits in a method signature warning callers which checked exceptions the method may propagate.',
      },
      {
        difficulty: 'Intermediate',
        question: 'When does a finally block NOT execute?',
        answer:
          'Only if the JVM terminates abruptly via System.exit(0), fatal crash, power loss, or an infinite loop inside try/catch.',
      },
    ],
    revisionNotes: [
      'Order catches: Child exception first -> Parent exception last.',
      'Checked = checked at compile time; Unchecked = RuntimeException.',
      'Use try-with-resources for streams, files, and DB connections.',
    ],
  },
  {
    moduleId: 'java-collections',
    simpleDefinition:
      'The Java Collections Framework (java.util) delivers battle-tested dynamic lists, unique sets, associative maps, priority heaps, and sorting contracts (Comparable & Comparator).',
    detailedExplanation: [
      'Collection Hierarchy: Root interface Iterable -> Collection -> List, Set, Queue. Separate Map<K,V> hierarchy handles key-value dictionaries.',
      'List Implementations: ArrayList (dynamic array, O(1) random access, O(n) middle insert — default pick), LinkedList (doubly-linked list + Deque, O(1) ends, O(n) random index), Vector & Stack (legacy synchronized classes; prefer ArrayDeque over Stack for LIFO!).',
      'Set Implementations: HashSet (O(1) avg unordered hash table), LinkedHashSet (O(1) avg preserving insertion order), TreeSet (Red-Black Tree keeping sorted order in O(log n)).',
      'Map & Queue Implementations: HashMap (O(1) avg unordered keys, allows 1 null key), LinkedHashMap (insertion/LRU access order), TreeMap (sorted keys in O(log n)), PriorityQueue (binary Min-Heap by default; pass Comparator.reverseOrder() for Max-Heap).',
      'Iteration & Ordering: Iterator safely traverses collections and lets you call it.remove() during iteration (avoiding ConcurrentModificationException). Comparable<T> defines natural order (compareTo inside class); Comparator<T> supplies custom external ordering lambda ((a, b) -> ...).',
    ],
    whyWeUseIt:
      'Picking the exact data structure (HashMap vs TreeMap, ArrayList vs HashSet) slashes algorithm runtimes from O(n^2) down to O(n) or O(n log n).',
    syntax: `List<String> list = new ArrayList<>();
Map<String, Integer> freq = new HashMap<>();
Set<Integer> sorted = new TreeSet<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());`,
    workingMechanism: [
      'HashMap hashes keys into buckets (converting long chains >= 8 into balanced Red-Black trees since Java 8).',
      'Always override BOTH equals() and hashCode() consistently when placing custom objects inside HashSet/HashMap.',
    ],
    stepByStepExample: {
      scenario: 'Sorting custom Employee records by salary descending then name ascending',
      steps: [
        'Store Employee objects inside ArrayList<Employee>.',
        'Sort using Comparator.comparingInt(Employee::salary).reversed().thenComparing(Employee::name).',
        'Deduplicate departments cleanly with a HashSet.',
      ],
    },
    realWorldApplications: [
      'Caching layers (LinkedHashMap LRU), frequency analytics, task schedulers (PriorityQueue), and DB result sets.',
    ],
    codeExamples: [
      {
        title: 'List, HashMap, TreeSet, PriorityQueue & Custom Comparator',
        code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> scores = new HashMap<>();
        scores.put("Alice", 92);
        scores.put("Bob", 85);
        scores.put("Charlie", 98);

        List<String> names = new ArrayList<>(scores.keySet());
        names.sort((a, b) -> Integer.compare(scores.get(b), scores.get(a)));
        System.out.println("Ranked: " + names);

        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        pq.addAll(Arrays.asList(10, 40, 25));
        System.out.println("Max Heap Top: " + pq.poll());
    }
}`,
        expectedOutput: `Ranked: [Charlie, Alice, Bob]\nMax Heap Top: 40`,
        explanation:
          'Demonstrates HashMap key-value mapping, custom descending Comparator sorting, and PriorityQueue max-heap polling.',
      },
    ],
    commonMistakes: [
      'Removing items directly from an ArrayList inside a for-each loop -> throws ConcurrentModificationException (use Iterator.remove() or removeIf()).',
      'Using primitive types like List<int> instead of wrapper List<Integer>.',
      'Overriding equals() on a custom class used as a HashMap key without overriding hashCode().',
    ],
    advantages: [
      'Polymorphic API, zero manual pointer/array resizing bugs, high performance.',
    ],
    disadvantages: [
      'Boxing overhead when storing primitives inside generic Collections.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Difference between HashMap, LinkedHashMap, and TreeMap?',
        answer:
          'HashMap gives O(1) avg access with no order guarantee; LinkedHashMap maintains insertion (or LRU access) order in O(1); TreeMap keeps keys sorted in O(log n).',
      },
      {
        difficulty: 'Intermediate',
        question: 'Compare Comparable vs Comparator.',
        answer:
          'Comparable lives inside the entity class (compareTo(T o)) defining one natural sort order. Comparator is an external strategy (compare(T a, T b)) enabling multiple sort criteria without editing the class.',
      },
    ],
    revisionNotes: [
      'Always override equals() AND hashCode() together.',
      'Prefer ArrayDeque over legacy Stack.',
      'Use Iterator.remove() / collection.removeIf() when deleting while iterating.',
    ],
  },
  {
    moduleId: 'java-generics',
    simpleDefinition:
      'Generics parameterize classes, interfaces, and methods over types (<T>), enabling compile-time type safety without brittle explicit casts.',
    detailedExplanation: [
      'Why Generics?: Pre-Java 5 collections stored raw Object, letting bugs sneak in until ClassCastException struck at runtime. Generics move type verification to compile time.',
      'Generic Classes & Methods: class Box<T> creates type-safe containers (T = Type, E = Element, K/V = Key/Value). Generic methods declare <T> before their return type: public static <T> void printArr(T[] arr).',
      'Bounded Type Parameters & Type Erasure: <T extends Number> restricts T to Number or its subclasses so you can safely invoke .doubleValue(). At compile time, Java applies Type Erasure — replacing T with Object (or its upper bound) so bytecode remains backward-compatible.',
      'Wildcards (?): Unknown wildcard List<?>; Upper-bounded <? extends Number> for safe reading ("Producer Extends"); Lower-bounded <? super Integer> for safe writing ("Consumer Super") — remembered by PECS!',
    ],
    whyWeUseIt:
      'Generics let you write one reusable Data Structure or Utility Algorithm that works cleanly across Integer, String, or custom Models with zero runtime casts.',
    syntax: `class Pair<K, V> {
    final K key; final V val;
    Pair(K k, V v) { this.key = k; this.val = v; }
}
public static double sumList(List<? extends Number> nums) { ... }`,
    workingMechanism: [
      'javac checks parameterized type compatibility and inserts implicit casts into bytecode.',
      'JVM erases generic type arguments at runtime (Type Erasure), meaning new T() or instanceof List<String> are illegal.',
    ],
    stepByStepExample: {
      scenario: 'Writing a type-safe generic Pair<K, V> and bounded Number summer',
      steps: [
        'Declare class Pair<K, V> holding key and val.',
        'Write sum(List<? extends Number> list) accepting List<Integer>, List<Double>, etc.',
        'Iterate n -> total += n.doubleValue() seamlessly.',
      ],
    },
    realWorldApplications: [
      'Spring Data JpaRepository<User, Long>, CompletableFuture<T>, ResponseEntity<T>, and Collections.',
    ],
    codeExamples: [
      {
        title: 'Generic Pair Class, Generic Method & Upper-Bounded Wildcard',
        code: `import java.util.*;

public class Main {
    static class Pair<K, V> {
        final K key;
        final V value;
        Pair(K key, V value) { this.key = key; this.value = value; }
        @Override public String toString() { return "(" + key + ", " + value + ")"; }
    }

    static double sumNumbers(List<? extends Number> nums) {
        double sum = 0;
        for (Number n : nums) sum += n.doubleValue();
        return sum;
    }

    public static void main(String[] args) {
        Pair<String, Integer> rank = new Pair<>("Rank", 1);
        System.out.println(rank);
        System.out.println("Int sum: " + sumNumbers(Arrays.asList(10, 20, 30)));
        System.out.println("Double sum: " + sumNumbers(Arrays.asList(1.5, 2.5)));
    }
}`,
        expectedOutput: `(Rank, 1)\nInt sum: 60.0\nDouble sum: 4.0`,
        explanation:
          'Creates a reusable immutable Pair<K, V> and sums any Number list safely using <? extends Number>.',
      },
    ],
    commonMistakes: [
      'Expecting List<Integer> to be a subtype of List<Number> — Generics are INVARIANT (use List<? extends Number> instead).',
      'Trying to allocate new T() or new T[10] directly (prohibited due to Type Erasure).',
      'Passing primitive int instead of Integer wrapper inside <...> type brackets.',
    ],
    advantages: [
      'Compile-time error detection replacing runtime ClassCastException.',
      'Self-documenting APIs.',
    ],
    disadvantages: [
      'Type erasure limits runtime reflection of exact generic arguments without extra Class<T> tokens.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Explain Type Erasure and PECS (Producer Extends, Consumer Super).',
        answer:
          'Type Erasure removes generic type parameters during compilation, replacing them with Object or bounds. Use ? extends T when reading/producing T values from a structure, and ? super T when writing/consuming T values into it.',
      },
    ],
    revisionNotes: [
      'Generics work only with reference types (never primitives).',
      'List<Integer> is NOT a List<Object>; use List<?> or <? extends Number>.',
      'PECS: Producer Extends, Consumer Super.',
    ],
  },
];
