import type { OopsInterviewQuestion } from '../../../types/oopsInterview';

export const OOPS_PART3_QUESTIONS: OopsInterviewQuestion[] = [
  // =========================================================================
  // STAGE 5: ABSTRACTION (Q91–Q110)
  // =========================================================================
  {
    id: 'oops-q091',
    qNum: 91,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'What is abstraction in Java?',
    quickAnswer:
      'Abstraction is the OOP principle of hiding complex internal implementation details and exposing only the essential operations to the user—focusing on *what* an object does rather than *how* it does it.',
    detailedExplanation:
      'When you call `list.sort(...)` or `payment.pay(500)`, you rely on a simple abstract capability without worrying about merge-sort partitions or payment gateway HTTP retries underneath. In Java, abstraction is achieved using **abstract classes** (0–100% abstraction, combining shared state/concrete methods with abstract methods) and **interfaces** (defining pure behavioral contracts).',
    keyPoints: [
      'Hides implementation mechanics; exposes essential high-level capabilities.',
      'Focuses on "What it does" instead of "How it works internally".',
      'Achieved in Java via `abstract` classes and `interface`s.',
    ],
    realWorldAnalogy: 'Driving a car: you operate steering wheel, accelerator, and brake pedals without needing to manage spark plugs or fuel-injection timing.',
    interviewTip: 'Always cite the two Java mechanisms (`abstract class` and `interface`) right after defining abstraction.',
    followUps: ['Does Java’s `abstract` class provide 100% abstraction?'],
  },
  {
    id: 'oops-q092',
    qNum: 92,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'How is abstraction different from encapsulation?',
    quickAnswer:
      'Abstraction hides implementation complexity at the design/interface level ("what an object does" via abstract classes & interfaces); encapsulation hides internal data state at the implementation level ("how data is protected" via `private` fields & getters/setters).',
    detailedExplanation:
      'Abstraction and encapsulation are complementary halves of clean OOP design. Abstraction lets a client depend purely on a `Vehicle.start()` contract without knowing about pistons vs electric motors. Encapsulation ensures that inside `ElectricCar`, fields like `private int batteryPercentage` cannot be arbitrarily corrupted from outside.',
    keyPoints: [
      'Abstraction = design-level hiding of *complexity/behavior* via abstract classes & interfaces.',
      'Encapsulation = object-level hiding of *data/state* via access modifiers & getters/setters.',
    ],
    comparisonTable: {
      caption: 'Abstraction vs Encapsulation',
      headers: ['Feature', 'Abstraction', 'Encapsulation'],
      rows: [
        ['Purpose', 'Hides implementation complexity; shows only essential functionality', 'Hides internal state and protects data from direct access'],
        ['How Implemented', 'Abstract classes and Interfaces', 'Access modifiers (`private`, `protected`) + getters/setters'],
        ['Focus', 'What an object does', 'How an object stores and guards its data'],
        ['Example', '`Vehicle` exposes `start()` but hides engine mechanics', '`Car` makes `speed` private and exposes `getSpeed()`'],
      ],
    },
    interviewTip: 'Using the 4-row matrix (`Purpose`, `Mechanism`, `Focus`, `Example`) makes this distinction unmistakable.',
    followUps: ['Which SOLID principles align most closely with abstraction? (Interface Segregation & Dependency Inversion).'],
  },
  {
    id: 'oops-q093',
    qNum: 93,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Why do we need abstraction in OOP?',
    quickAnswer:
      'Abstraction reduces cognitive complexity for callers, increases code reuse, decouples modules so implementations can change independently, and supports polymorphism cleanly.',
    detailedExplanation:
      'Imagine every service having to talk directly to `MySQLConnection` instead of the JDBC `Connection` interface: switching to PostgreSQL would force changes across the entire application. By programming to abstractions (`Connection`, `List`, `PaymentGateway`), teams gain plug-and-play flexibility, clean testing via mocks/stubs, and isolated maintenance.',
    keyPoints: [
      'Reduces complexity by exposing only meaningful operations.',
      'Increases reusability across interchangeable implementations.',
      'Enables polymorphism: one interface handles many concrete types.',
      'Improves maintainability & testability: implementation swaps or mocks leave client code untouched.',
    ],
    interviewTip: 'Mention unit testing/mocking as a major practical reason engineers program to interfaces.',
    followUps: ['What does "Program to an interface, not an implementation" mean?'],
  },
  {
    id: 'oops-q094',
    qNum: 94,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'What is an abstract class in Java?',
    quickAnswer:
      'An `abstract` class is a class declared with the `abstract` keyword that cannot be instantiated directly; it can hold both `abstract` methods (contracts without bodies) and concrete methods, fields, and constructors for subclasses to extend.',
    detailedExplanation:
      'An abstract class acts as a partial blueprint for closely related subclasses (`Vehicle` -> `Car`, `Bike`). It can share common instance fields, constructors, and concrete helper methods (`stop()`), while forcing subclasses to override any `abstract` methods (`abstract void start()`). Even a class with zero abstract methods can be marked `abstract` purely to forbid direct instantiation.',
    keyPoints: [
      'Declared using `abstract class Name`.',
      'Can contain abstract methods (no body) AND concrete methods (with body), fields, static methods, and constructors.',
      'Cannot be instantiated via `new AbstractClass()` directly.',
      'A subclass must implement all abstract methods OR be declared `abstract` itself.',
    ],
    codeSnippet: `abstract class Vehicle {
    String brand;
    Vehicle(String brand) { this.brand = brand; }
    abstract void start(); // must be implemented by subclass
    void stop() { System.out.println(brand + " stopped."); }
}`,
    runnableCode: `abstract class Vehicle {
    String brand;
    Vehicle(String brand) { this.brand = brand; }
    abstract void start();
    void stop() { System.out.println(brand + " stopped."); }
}

class Car extends Vehicle {
    Car(String brand) { super(brand); }
    @Override void start() { System.out.println(brand + " engine started."); }
}

public class Main {
    public static void main(String[] args) {
        Vehicle v = new Car("Toyota");
        v.start();
        v.stop();
    }
}`,
    expectedOutput: 'Toyota engine started.\nToyota stopped.',
    interviewTip: 'Clarify that an abstract class does NOT *require* having an abstract method, though having any abstract method forces the class to be marked `abstract`.',
    followUps: ['Can an abstract class contain `final` concrete methods? (Yes—using the Template Method pattern!).'],
  },
  {
    id: 'oops-q095',
    qNum: 95,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'Can an abstract class have a constructor? If yes, why is it useful?',
    quickAnswer:
      'Yes! Although you cannot instantiate an abstract class with `new`, it CAN (and often should) have constructors so subclass constructors can initialize fields common to the entire hierarchy via `super(...)`.',
    detailedExplanation:
      'When a subclass (`Car`) is created, its constructor automatically chains up to the abstract parent (`Vehicle`) constructor via `super()`. This guarantees fields defined inside `Vehicle` (like `speed`, `fuelType`, `createdAt`) are properly validated and initialized in one single place instead of duplicating that setup in every subclass. Even if you write no constructor in an abstract class, `javac` synthesizes a default no-arg constructor.',
    keyPoints: [
      'Abstract classes CAN declare constructors (no-arg or parameterized).',
      'Executed automatically via `super(...)` when a concrete subclass is instantiated.',
      'Initializes shared superclass state (including `private final` parent fields) consistently across all subclasses.',
    ],
    codeSnippet: `abstract class Vehicle {
    final String fuelType;
    Vehicle(String fuelType) {
        this.fuelType = fuelType;
    }
}
class Car extends Vehicle {
    Car() { super("Petrol"); }
}`,
    commonMistake: 'Saying "No, abstract classes cannot have constructors because you cannot instantiate them."',
    interviewTip: 'Explain *when* it runs: during concrete subclass instantiation via constructor chaining (`super(...)`).',
    followUps: ['What happens if an abstract class has only a parameterized constructor and a subclass defines `class Bike extends Vehicle {}` without calling `super(...)`?'],
  },
  {
    id: 'oops-q096',
    qNum: 96,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can an abstract class have both abstract and non-abstract (concrete) methods?',
    quickAnswer:
      'Yes. That hybrid capability (0% to 100% abstraction) is the defining advantage of an abstract class: abstract methods enforce contracts subclasses must fulfill, while concrete methods provide shared default implementations.',
    detailedExplanation:
      'This combination naturally supports the **Template Method design pattern**: a `final` concrete method in the abstract parent defines the fixed algorithmic skeleton, delegating variable steps to `abstract` (or hook) methods implemented by subclasses.',
    keyPoints: [
      'Abstract methods enforce what subclasses MUST implement.',
      'Concrete methods share reusable default behavior across all subclasses.',
      'Supports 0% abstraction (only concrete methods) up to 100% abstraction (only abstract methods).',
    ],
    codeSnippet: `abstract class Vehicle {
    abstract void start(); // subclass must implement
    void stop() { System.out.println("Vehicle stopped"); } // shared concrete method
}`,
    interviewTip: 'Cite the Template Method pattern (`DataParser`: concrete `parse()` calling abstract `readData()` + `processData()`) for senior polish.',
    followUps: ['If all methods in an abstract class are abstract, should it probably be an interface instead?'],
  },
  {
    id: 'oops-q097',
    qNum: 97,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can you instantiate an abstract class? Why or why not?',
    quickAnswer:
      'No—`new AbstractClass()` fails at compile time because an abstract class is an incomplete template that may declare abstract methods without implementations.',
    detailedExplanation:
      'If Java allowed `new Vehicle()` when `start()` has no body, calling `v.start()` would have no code to execute. You must create a concrete subclass (or an **anonymous inner class** right inline: `Vehicle v = new Vehicle() { void start() { ... } };`) that supplies bodies for every abstract method—note that even an anonymous inner class creates an implicit concrete subclass instance, NOT the abstract class directly!',
    keyPoints: [
      'Direct instantiation (`new Vehicle()`) is a compile-time error.',
      'Conceptually represents an incomplete contract.',
      'Note: `new Vehicle() { ... }` compiles because Java generates an anonymous concrete subclass behind the scenes.',
    ],
    codeSnippet: `abstract class Shape { abstract void draw(); }
// Shape s = new Shape(); // Compile Error!
Shape s = new Shape() {   // Valid: anonymous concrete subclass
    @Override void draw() { System.out.println("Inline shape"); }
};`,
    commonMistake: 'Seeing `new Shape() { void draw() {} }` and thinking that instantiates `Shape` itself—it actually defines and instantiates an anonymous subclass (`Main$1`).',
    interviewTip: 'Explicitly clarify the anonymous-inner-class nuance so interviewers know you understand the bytecode reality.',
    followUps: ['If an abstract class has NO abstract methods at all, can you instantiate it? (Still NO!).'],
  },
  {
    id: 'oops-q098',
    qNum: 98,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'What is an interface in Java?',
    quickAnswer:
      'An interface is a pure behavioral contract declaring abstract methods (plus optional `default`, `static`, and `private` methods since Java 8/9) and `public static final` constants; classes adopt it with `implements` and can implement multiple interfaces.',
    detailedExplanation:
      'An interface defines a capability ("can-do" like `Comparable`, `Serializable`, `Runnable`, `AutoCloseable`) completely decoupled from class inheritance hierarchies. All non-private/non-default/non-static methods in an interface are implicitly `public abstract`, and all fields are implicitly `public static final`. Interfaces have no constructors and cannot hold mutable instance state.',
    keyPoints: [
      'Pure capability contract (`interface Printable { void print(); }`).',
      'Fields are implicitly `public static final` constants; abstract methods are implicitly `public abstract`.',
      'Supports `default` & `static` methods (Java 8+) and `private` helper methods (Java 9+).',
      'Enables multiple inheritance of types (`class Report implements Printable, Exportable`).',
    ],
    interviewTip: 'Emphasize the conceptual difference: Abstract Class = *"is-a"* shared family identity; Interface = *"can-do"* capability contract.',
    followUps: ['What is a Functional Interface in Java 8+? (Exactly one abstract method, usable with lambdas).'],
  },
  {
    id: 'oops-q099',
    qNum: 99,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'Can interfaces have method implementations in Java? If yes, how (default, static, private methods)?',
    quickAnswer:
      'Yes! Since Java 8, interfaces can declare `default` methods (overridable concrete instance behavior) and `static` methods (utility helpers bound to the interface); since Java 9, interfaces can also have `private` methods to share internal helper code cleanly.',
    detailedExplanation:
      'Before Java 8, interfaces were strictly method signatures. To evolve `Collection` with `.stream()` and `List` with `.sort()` without breaking millions of existing classes, Java 8 added:\n1) **`default` methods**: inherited by implementing classes and optionally overridden.\n2) **`static` methods**: utility methods called via `InterfaceName.helper()` (never inherited or overridden).\n3) **`private` / `private static` methods (Java 9)**: prevent code duplication across multiple `default`/`static` methods inside the interface without leaking helpers to callers.',
    keyPoints: [
      '`default` (Java 8): concrete method inherited by implementers; can be overridden.',
      '`static` (Java 8): belongs solely to the interface; invoked as `Interface.method()`, cannot be overridden.',
      '`private` / `private static` (Java 9): internal helpers shared between `default` and `static` methods.',
    ],
    codeSnippet: `interface Logger {
    void log(String msg); // abstract

    default void logError(String msg) { log(format("ERROR", msg)); } // Java 8 default
    static boolean isBlank(String s) { return s == null || s.isBlank(); } // Java 8 static
    private String format(String lvl, String msg) { return "[" + lvl + "] " + msg; } // Java 9 private
}`,
    runnableCode: `interface Logger {
    void log(String msg);
    default void logError(String msg) { log(format("ERROR", msg)); }
    static String version() { return "1.0"; }
    private String format(String lvl, String msg) { return "[" + lvl + "] " + msg; }
}

public class Main {
    public static void main(String[] args) {
        Logger l = System.out::println;
        l.logError("Disk almost full");
        System.out.println("Logger v" + Logger.version());
    }
}`,
    expectedOutput: '[ERROR] Disk almost full\nLogger v1.0',
    interviewTip: 'Explain *why* `default` methods were introduced in Java 8 (to add `stream()`, `forEach()` without breaking backward compatibility).',
    followUps: ['Can an interface have `protected` or package-private methods? (No—only `public` or `private`).'],
  },
  {
    id: 'oops-q100',
    qNum: 100,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'What is the difference between an abstract class and an interface in Java?',
    quickAnswer:
      'An abstract class allows single inheritance, instance variables, constructors, and any access modifiers; an interface supports multiple inheritance, only `public static final` constants, zero constructors, and `default`/`static`/`private` methods alongside abstract contracts.',
    detailedExplanation:
      'Use an **abstract class** when subclasses share a strong family identity (`IS-A`), mutable instance state, constructors, or `protected` helpers. Use an **interface** when unrelated classes share a behavioral contract (`can-do` like `Flyable` or `Serializable`), or when a class needs multiple type inheritance.',
    keyPoints: [
      'Multiple Inheritance: No (abstract class) vs Yes (interface).',
      'State & Constructors: Abstract classes hold instance fields + constructors; interfaces hold only constants and no constructors.',
      'Java 8/9 bridged method bodies via `default`, `static`, and `private`, yet state/constructors remain exclusive to abstract classes.',
    ],
    comparisonTable: {
      caption: 'Abstract Class vs Interface',
      headers: ['Feature', 'Abstract Class', 'Interface'],
      rows: [
        ['Multiple Inheritance', 'No (single `extends`)', 'Yes (multiple `implements`)'],
        ['Methods', 'Abstract + Concrete (any modifier)', 'Abstract + `default` + `static` + `private` (Java 8/9+)'],
        ['Variables', 'Instance, static, final, mutable allowed', 'Only `public static final` constants'],
        ['Constructor', 'Allowed', 'Not allowed'],
        ['Access Modifiers', 'Any (`private`, `protected`, default, `public`)', '`public` by default (`private` allowed in Java 9+)'],
      ],
    },
    interviewTip: 'Emphasize *state & constructors* as the permanent structural distinction even after Java 8 added default methods.',
    followUps: ['When should you choose an abstract class over an interface in Java 21?'],
  },
  {
    id: 'oops-q101',
    qNum: 101,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can a class extend multiple abstract classes? Why or why not?',
    quickAnswer:
      'No. Abstract classes are still classes, so extending multiple abstract classes (`class C extends A, B`) is forbidden in Java for the same reason as concrete classes: avoiding the Diamond Problem and state/constructor conflicts.',
    detailedExplanation:
      'Because abstract classes can hold mutable instance fields, constructors, and concrete methods, inheriting from two abstract classes simultaneously would reintroduce conflicting constructor initialization chains and method ambiguity. The idiomatic Java solution is extending at most one abstract class while implementing as many interfaces as required.',
    keyPoints: [
      'Java forbids `extends` on multiple classes—whether concrete or abstract.',
      'Prevents Diamond Problem state/constructor conflicts.',
      'Solution: combine 1 optional `extends AbstractBase` + N `implements Interface1, Interface2`.',
    ],
    interviewTip: 'Be firm: the `abstract` keyword doesn’t relax Java’s single-class-inheritance rule.',
    followUps: ['How can an abstract class itself participate in multiple inheritance of capabilities? (By implementing multiple interfaces!).'],
  },
  {
    id: 'oops-q102',
    qNum: 102,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'Can a class implement multiple interfaces? How is this different from multiple inheritance in classes?',
    quickAnswer:
      'Yes, a class can implement any number of interfaces (`class C implements I1, I2, I3`). Unlike classes, interfaces have no mutable instance state or constructors, eliminating diamond ambiguity (and conflicting Java 8 `default` methods force an explicit override).',
    detailedExplanation:
      'If `I1` and `I2` both declare `void run()`, `C` writes one `public void run()` satisfying both with zero conflict. If both provide a `default void run()` body, `javac` stops compilation until `C` explicitly overrides `run()` (optionally delegating to `I1.super.run()` or `I2.super.run()`). Thus Java safely gains multiple capability inheritance without silent ambiguity.',
    keyPoints: [
      'No limit on the number of interfaces a class can implement.',
      'Zero state or constructor conflict since interfaces store no instance fields.',
      'Default-method diamonds are caught at compile time and resolved explicitly using `InterfaceName.super.method()`.',
    ],
    codeSnippet: `interface A { default void hello() { System.out.println("From A"); } }
interface B { default void hello() { System.out.println("From B"); } }

class C implements A, B {
    @Override
    public void hello() {
        A.super.hello(); // explicit disambiguation required
    }
}`,
    runnableCode: `interface A { default void hello() { System.out.println("From A"); } }
interface B { default void hello() { System.out.println("From B"); } }

class C implements A, B {
    @Override
    public void hello() {
        A.super.hello();
        B.super.hello();
    }
}

public class Main {
    public static void main(String[] args) {
        new C().hello();
    }
}`,
    expectedOutput: 'From A\nFrom B',
    interviewTip: 'Showing `A.super.hello()` right away proves mastery of Java 8+ interface rules.',
    followUps: ['What if a class inherits a concrete method from `Parent` AND a matching `default` method from `InterfaceA`? (Rule: Class always wins over Interface!).'],
  },
  {
    id: 'oops-q103',
    qNum: 103,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can an interface extend another interface? Can it extend multiple interfaces?',
    quickAnswer:
      'Yes to both! An interface uses `extends` (never `implements`) to inherit from one or *multiple* parent interfaces: `interface C extends A, B {}`.',
    detailedExplanation:
      'Interface inheritance composes small focused contracts into richer contracts (e.g., `interface List<E> extends Collection<E>` and `interface Collection<E> extends Iterable<E>`). Notice the keyword distinction: classes `extends` a class and `implements` interfaces, whereas an interface *`extends`* one or more interfaces.',
    keyPoints: [
      'An interface uses `extends` (NOT `implements`) to inherit from other interfaces.',
      'An interface CAN extend multiple interfaces cleanly (`interface SmartDevice extends WifiEnabled, BluetoothEnabled`).',
      'Supports clean Interface Segregation Principle (compose fine-grained capabilities).',
    ],
    codeSnippet: `interface Readable { void read(); }
interface Writable { void write(); }
interface ReadWritable extends Readable, Writable {
    void sync();
}`,
    commonMistake: 'Writing `interface B implements A` instead of `interface B extends A`—causes a compile error.',
    interviewTip: 'Point to `java.util.List` extending `SequencedCollection` / `Collection` / `Iterable` as real JDK proof.',
    followUps: ['Why can an interface extend multiple interfaces without the Diamond Problem?'],
  },
  {
    id: 'oops-q104',
    qNum: 104,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can an abstract class implement an interface? Explain.',
    quickAnswer:
      'Yes! An abstract class can implement an interface either completely or **partially**—implementing shared methods cleanly while leaving the remaining interface methods to concrete subclasses.',
    detailedExplanation:
      'Unlike a concrete class (which MUST implement every abstract method of its interface), an `abstract` class can fulfill half the contract (for example `java.util.AbstractList implements List`) and leave specific operations (`get`, `size`) unimplemented for subclasses (`ArrayList`, `LinkedList`) to define. Note that any method implemented in the abstract class from the interface MUST still be `public`.',
    keyPoints: [
      'Abstract classes use `implements InterfaceName` just like concrete classes.',
      'May implement zero, some, or all methods of the interface.',
      'Any interface method implemented must remain `public` (cannot narrow visibility).',
    ],
    codeSnippet: `interface Worker { void clockIn(); void performTask(); }

abstract class BaseWorker implements Worker {
    @Override
    public void clockIn() { System.out.println("Clocked in at 9 AM"); }
    // performTask() remains unimplemented for subclasses
}

class Developer extends BaseWorker {
    @Override
    public void performTask() { System.out.println("Writing Java services"); }
}`,
    runnableCode: `interface Worker { void clockIn(); void performTask(); }

abstract class BaseWorker implements Worker {
    @Override public void clockIn() { System.out.println("Clocked in"); }
}
class Developer extends BaseWorker {
    @Override public void performTask() { System.out.println("Coding Java"); }
}

public class Main {
    public static void main(String[] args) {
        Worker w = new Developer();
        w.clockIn();
        w.performTask();
    }
}`,
    expectedOutput: 'Clocked in\nCoding Java',
    interviewTip: 'Cite `AbstractList` / `AbstractMap` in `java.util` as textbook JDK examples of partial interface implementation.',
    followUps: ['If `BaseWorker` overrides `performTask()` and leaves nothing unimplemented, why might it still be declared `abstract`?'],
  },
  {
    id: 'oops-q105',
    qNum: 105,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'What is the purpose of default methods in interfaces?',
    quickAnswer:
      'Introduced in Java 8, `default` methods allow adding new concrete methods to existing interfaces safely without breaking backward compatibility for classes that already implement the interface.',
    detailedExplanation:
      'When Java 8 introduced Streams (`Collection.stream()`), `forEach()`, and `List.sort()`, modifying the `Collection` interface with an abstract method would have broken every third-party collection library on Earth. Marking `.stream()` as a `default` method provided an out-of-the-box implementation inherited automatically by every implementer, while still permitting subclasses to override it for optimization.',
    keyPoints: [
      'Enables backward-compatible interface evolution.',
      'Provides optional concrete default behavior inherited by all implementing classes.',
      'Implementing classes may use it as-is or override it.',
    ],
    codeSnippet: `interface Vehicle {
    void move();
    default void honk() { System.out.println("Beep!"); }
}`,
    interviewTip: 'Always tell the Java 8 Streams / backward compatibility story—it directly answers "why do default methods exist?".',
    followUps: ['Between a superclass method and an interface `default` method with the exact same signature, which wins? ("Class wins" rule).'],
  },
  {
    id: 'oops-q106',
    qNum: 106,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'Can static methods in interfaces be overridden in implementing classes? Why or why not?',
    quickAnswer:
      'No. `static` methods in an interface belong strictly to the interface itself, are NOT inherited by implementing classes, cannot be called on an instance or implementing class name, and cannot be overridden.',
    detailedExplanation:
      'Unlike class static methods (which *can* be accessed via subclass name `Child.staticMethod()` in Java, creating hiding), interface `static` methods aren’t even inherited by sub-interfaces or implementing classes! They must be invoked directly through the declaring interface (`MyInterface.helper()`). Defining a same-named static method in an implementing class creates a completely separate unrelated method.',
    keyPoints: [
      'Interface `static` methods belong solely to the declaring interface.',
      'Not inherited by implementing classes or extending sub-interfaces.',
      'Calling `ImplClass.interfaceStaticMethod()` or `implObj.interfaceStaticMethod()` fails compilation—you MUST write `InterfaceName.method()`.',
    ],
    codeSnippet: `interface MathUtil {
    static int square(int n) { return n * n; }
}
// Must be called as: MathUtil.square(5);
// Calling new MyImpl().square(5) does NOT compile!`,
    commonMistake: 'Assuming an implementing class inherits interface static methods like a subclass inherits class static methods.',
    interviewTip: 'Point out that subtle twist: class static methods ARE inherited (though not overridable), whereas *interface* static methods are NOT even inherited!',
    followUps: ['Why did Java 8 disallow inheriting interface `static` methods? (Prevents conflicts when implementing two unrelated interfaces with `static` helpers).'],
  },
  {
    id: 'oops-q107',
    qNum: 107,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Intermediate',
    question: 'Can a private method exist in an interface? How is it used?',
    quickAnswer:
      'Yes, since Java 9, interfaces support `private` (and `private static`) methods with concrete bodies so multiple `default` or `static` methods inside the interface can reuse shared helper logic without exposing it publicly.',
    detailedExplanation:
      'Once Java 8 enabled `default` and `static` implementations inside interfaces, complex interfaces suffered duplicated helper logic—and any helper method added previously had to be `public`, polluting the interface API. Java 9 solved this cleanly: `private` methods can be called by `default` methods, and `private static` methods can be called by both `default` and `static` methods, remaining completely encapsulated.',
    keyPoints: [
      'Added in Java 9 (`private` and `private static` concrete methods).',
      'Eliminates code duplication between `default` and `static` interface methods.',
      'Hidden from implementing classes and external callers (cannot be `abstract`).',
    ],
    codeSnippet: `interface Notifier {
    default void notifyEmail(String user) { send("EMAIL", user); }
    default void notifySms(String user)   { send("SMS", user); }

    private void send(String channel, String user) {
        System.out.println("Sending " + channel + " to " + user);
    }
}`,
    runnableCode: `interface Notifier {
    default void notifyEmail(String user) { send("EMAIL", user); }
    default void notifySms(String user)   { send("SMS", user); }

    private void send(String channel, String user) {
        System.out.println("Sending " + channel + " to " + user);
    }
}

class AlertService implements Notifier {}

public class Main {
    public static void main(String[] args) {
        AlertService service = new AlertService();
        service.notifyEmail("Asha");
        service.notifySms("Asha");
    }
}`,
    expectedOutput: 'Sending EMAIL to Asha\nSending SMS to Asha',
    interviewTip: 'Note that `private` interface methods MUST have a body (they cannot be `abstract`).',
    followUps: ['Can a `default` interface method call a `private static` method, and vice versa?'],
  },
  {
    id: 'oops-q108',
    qNum: 108,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'Can you declare variables in an interface? What are their default modifiers?',
    quickAnswer:
      'Yes, you can declare variables in an interface, and every variable is **implicitly `public static final`** (compile-time/class constants) and must be initialized at declaration. Interfaces cannot have mutable instance variables.',
    detailedExplanation:
      'Writing `int MAX_RETRIES = 3;` inside an interface is identical to writing `public static final int MAX_RETRIES = 3;`. Because interfaces cannot be instantiated on their own and hold no per-object instance state, all fields belong globally to the interface as unchangeable constants.',
    keyPoints: [
      'Implicit modifiers on every interface variable: `public`, `static`, and `final`.',
      'Must be initialized inline (`int X = 10;`); blank variables fail compilation.',
      'Cannot be mutated or made instance-scoped in implementing classes.',
    ],
    codeSnippet: `interface Config {
    int TIMEOUT_MS = 5000; // implicitly: public static final int TIMEOUT_MS = 5000;
}`,
    commonMistake: 'Trying to declare `private int count;` or leaving an interface variable uninitialized without `= value`.',
    interviewTip: 'Mention the "Constant Interface Anti-Pattern": using an interface solely to hold constants and implementing it in classes is discouraged in favor of `public final class Constants` + static imports or `enum`s.',
    followUps: ['Why is implementing an interface just to inherit constants considered an anti-pattern?'],
  },
  {
    id: 'oops-q109',
    qNum: 109,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'How does abstraction help achieve polymorphism in Java?',
    quickAnswer:
      'By declaring common methods in an abstract class or interface (`Shape.draw()`), client code can store and invoke any concrete subtype (`Circle`, `Rectangle`) through the same abstract reference, letting runtime polymorphism dispatch the right behavior.',
    detailedExplanation:
      'Abstraction provides the uniform supertype contract (`Shape s`) that callers depend on; polymorphism supplies the runtime execution mechanism so `s.draw()` executes `Circle.draw()` or `Rectangle.draw()` depending on the underlying object. Without a shared abstraction (`interface`/`abstract class`/parent class), callers would be stuck calling concrete types separately.',
    keyPoints: [
      'Abstraction defines the shared contract (`Shape`, `Payment`, `List`).',
      'Polymorphism swaps concrete implementations (`Circle`, `Rectangle`, `Triangle`) behind that contract dynamically.',
    ],
    codeSnippet: `interface Shape { void draw(); }
class Circle implements Shape { public void draw() { System.out.println("Circle"); } }
class Rectangle implements Shape { public void draw() { System.out.println("Rectangle"); } }

Shape s1 = new Circle();
Shape s2 = new Rectangle();
s1.draw(); // Circle
s2.draw(); // Rectangle`,
    runnableCode: `interface Shape { void draw(); }
class Circle implements Shape { public void draw() { System.out.println("Drawing Circle"); } }
class Rectangle implements Shape { public void draw() { System.out.println("Drawing Rectangle"); } }

public class Main {
    public static void main(String[] args) {
        Shape[] canvas = { new Circle(), new Rectangle() };
        for (Shape s : canvas) s.draw();
    }
}`,
    expectedOutput: 'Drawing Circle\nDrawing Rectangle',
    interviewTip: 'Connect both concepts tightly: "Abstraction creates the uniform handle; Polymorphism brings it to life at runtime."',
    followUps: ['How does the JDBC API (`Connection`, `Statement`, `ResultSet`) demonstrate abstraction + polymorphism?'],
  },
  {
    id: 'oops-q110',
    qNum: 110,
    stageId: 'stage5-abstraction',
    subsection: 'Abstract Classes & Interfaces',
    difficulty: 'Beginner',
    question: 'How does abstraction improve code maintainability, flexibility, and scalability in large projects?',
    quickAnswer:
      'Abstraction shields callers from internal changes (maintainability), lets teams swap or add new implementations without modifying existing code (flexibility), and scales architectures modularly via decoupled plugins and interfaces (scalability).',
    detailedExplanation:
      'In large enterprise platforms, teams separate interface boundaries (`NotificationSender`, `CacheStore`, `PaymentProcessor`) from concrete drivers (Redis vs Caffeine, SendGrid vs SES). Upgrading Redis or adding Kafka notifications becomes an isolated implementation task that leaves dozens of caller services completely untouched.',
    keyPoints: [
      'Maintainability: internal changes inside concrete implementations never break client contracts.',
      'Flexibility: swap implementations (`LocalStorage` -> `S3Storage`) via Dependency Injection.',
      'Scalability: plug in new features cleanly as independent classes implementing stable interfaces.',
    ],
    interviewTip: 'Tie maintainability, flexibility, and scalability to concrete real-world swaps (e.g., swapping DB/cache/storage providers cleanly).',
    followUps: ['What is the Dependency Inversion Principle (the D in SOLID)?'],
  },

  // =========================================================================
  // STAGE 6: OBJECT RELATIONSHIPS (Q111–Q120)
  // =========================================================================
  {
    id: 'oops-q111',
    qNum: 111,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'What is object association in Java?',
    quickAnswer:
      'Association is a general structural relationship between two independent classes whose objects collaborate or link ("uses-a" or "works-with")—such as a `Teacher` teaching multiple `Student`s, where both lifecycles stay completely independent.',
    detailedExplanation:
      'Unlike inheritance (`IS-A`), association captures how separate peer objects interact across object references (one-to-one, one-to-many, many-to-one, or many-to-many). Neither object *owns* the other exclusively—if a `Teacher` leaves, the `Student` objects still exist independently.',
    keyPoints: [
      'Represents a general peer collaboration ("uses-a" / "works-with").',
      'Supports 1:1, 1:N, N:1, and M:N multiplicities.',
      'Both objects have completely independent lifecycles.',
    ],
    codeSnippet: `class Teacher { String name; }
class Student {
    String name;
    Teacher advisor; // Association: Teacher and Student exist independently
}`,
    realWorldAnalogy: 'Teacher and Student (or Bank and Customer): they interact and know about each other, yet both exist independently.',
    interviewTip: 'Frame Association as the broad umbrella category under which Aggregation and Composition are specialized "HAS-A" forms.',
    followUps: ['What is bidirectional vs unidirectional association?'],
  },
  {
    id: 'oops-q112',
    qNum: 112,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'What is aggregation? How is it different from association?',
    quickAnswer:
      'Aggregation is a specialized form of association representing a weak **"HAS-A" / whole-part** relationship with shared ownership and independent lifecycles—e.g., a `Library` aggregates `Book`s, and destroying the `Library` leaves the `Book`s still valid.',
    detailedExplanation:
      'While plain association represents general peer links (`Teacher <-> Student`), aggregation explicitly models a **Container (Whole) -> Component (Part)** hierarchy where the component is passed in from outside (typically via constructor/setter) rather than strictly created inside. Because parts are shared/independent, deleting the whole does not destroy the parts.',
    keyPoints: [
      'Whole-part ("HAS-A") relationship with **independent** lifecycles.',
      'Parts are typically injected into the container rather than exclusively owned.',
      'Association = general link; Aggregation = directional whole-part ownership without lifecycle binding.',
    ],
    codeSnippet: `class Book { String title; Book(String t) { title = t; } }
class Library {
    private java.util.List<Book> books; // Aggregation: Books exist outside Library
    Library(java.util.List<Book> books) { this.books = books; }
}`,
    realWorldAnalogy: 'Library and Books, or Department and Professors: if the Department closes, Professors still exist.',
    interviewTip: 'Remember the lifecycle test: "If I delete the Whole, do the Parts survive?" -> Yes = Aggregation.',
    followUps: ['How do you typically spot Aggregation vs Composition in constructor code?'],
  },
  {
    id: 'oops-q113',
    qNum: 113,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'What is composition? How is it different from aggregation?',
    quickAnswer:
      'Composition is a strong form of "HAS-A" ownership with **dependent lifecycles**: the child part cannot meaningfully exist without the parent whole (e.g., a `House` creates and exclusively owns its `Room`s; if the `House` is destroyed, its `Room`s are destroyed too).',
    detailedExplanation:
      'In Java code, composition usually shows up when the parent class creates and holds its `private final` child objects internally (e.g., `private final List<Room> rooms = new ArrayList<>();`), never exposing raw references to leak them elsewhere. When the parent `House` becomes eligible for garbage collection, its owned `Room` objects become unreachable and get collected with it.',
    keyPoints: [
      'Strong whole-part relationship ("part-of") with **exclusive** ownership.',
      'Dependent lifecycle: child cannot exist independently of the parent.',
      'Aggregation = weak HAS-A (independent lifecycles); Composition = strong HAS-A (dependent lifecycle).',
    ],
    codeSnippet: `class Room {
    private final String name;
    Room(String name) { this.name = name; }
}
class House {
    private final Room kitchen; // Created and exclusively owned by House
    House() { this.kitchen = new Room("Kitchen"); }
}`,
    realWorldAnalogy: 'House and Rooms, or Order and OrderLineItems (line items have no independent life outside their Order).',
    interviewTip: 'Contrast constructor behavior: Aggregation takes an *injected* object; Composition often *constructs* (`new`) and owns the part privately.',
    followUps: ['Which relationship is stronger in UML: Aggregation (hollow diamond) or Composition (filled diamond)?'],
  },
  {
    id: 'oops-q114',
    qNum: 114,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'Can you give real-world examples of association, aggregation, and composition?',
    quickAnswer:
      'Association: `Teacher <-> Student` (independent interaction). Aggregation: `Library -> Book` (weak whole-part; books outlive a closed library). Composition: `House -> Room` (strong exclusive ownership; rooms perish with the house).',
    detailedExplanation:
      'Asking "Can the parts exist independently, and can they belong to multiple owners?" cleanly separates all three. Students have multiple teachers (Association); Books belong to a Library yet survive closure or transfer (Aggregation); Rooms exist solely inside one specific House (Composition).',
    keyPoints: [
      'Association -> Teacher <-> Student (independent peers).',
      'Aggregation -> Library -> Book (weak HAS-A, independent lifecycle).',
      'Composition -> House -> Room (strong HAS-A, dependent lifecycle).',
    ],
    comparisonTable: {
      caption: 'Real-World Examples: Association, Aggregation & Composition',
      headers: ['Relationship Type', 'Real-World Example', 'Lifecycle & Ownership'],
      rows: [
        ['Association', 'Teacher ↔ Student', 'Both exist independently and interact / collaborate'],
        ['Aggregation', 'Library → Book', 'Weak HAS-A; books still exist even if the library closes'],
        ['Composition', 'House → Room', 'Strong HAS-A; rooms do not exist without the house'],
      ],
    },
    interviewTip: 'Keep these three memorable examples handy—every interviewer recognizes `Teacher-Student`, `Library-Book`, `House-Room`.',
    followUps: ['How does UML draw the difference between Association, Aggregation, and Composition?'],
  },
  {
    id: 'oops-q115',
    qNum: 115,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'What is the difference between HAS-A and IS-A relationships?',
    quickAnswer:
      '`IS-A` models class/interface inheritance (`Dog extends Animal`) defining subtype identity; `HAS-A` models composition/aggregation (`Car` holds an `Engine` reference) defining ownership or capability delegation.',
    detailedExplanation:
      '`IS-A` binds classes rigidly at compile time via `extends`, exposing protected parent internals and locking the hierarchy. `HAS-A` wires classes dynamically via object fields (`private Engine engine`), enabling runtime component swapping (`ElectricEngine`, `HybridEngine`) and cleaner encapsulation.',
    keyPoints: [
      'IS-A -> `extends` / `implements` (static compile-time inheritance).',
      'HAS-A -> instance reference field (flexible composition/aggregation).',
    ],
    comparisonTable: {
      caption: 'IS-A vs HAS-A',
      headers: ['Relationship', 'Description', 'Mechanism', 'Example'],
      rows: [
        ['IS-A', 'Inheritance relationship (subtype of superclass)', 'extends / implements', 'Dog IS-A Animal'],
        ['HAS-A', 'Aggregation or composition (contains component object)', 'Member field reference', 'Car HAS-A Engine'],
      ],
    },
    interviewTip: 'Remember: a `Car HAS-A Engine` (NOT `Car IS-A Engine`!), and a `Sedan IS-A Car`.',
    followUps: ['Why did `java.util.Properties extends Hashtable` become a classic JDK `IS-A` mistake? (Because it exposed `Hashtable.put(Object, Object)` breaking String-only invariants!).'],
  },
  {
    id: 'oops-q116',
    qNum: 116,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Intermediate',
    question: 'When should you prefer composition over inheritance?',
    quickAnswer:
      'Prefer composition (`HAS-A`) over inheritance (`IS-A`) when you want loose coupling, runtime behavior swapping, multiple combined capabilities without Java’s single-inheritance limit, or when you want to avoid inheriting unwanted parent methods (Fragile Base Class problem).',
    detailedExplanation:
      'Inheritance breaks encapsulation between parent and child: any change inside a superclass method can unexpectedly break subclasses (as `Properties extends Hashtable` or `Stack extends Vector` famously suffered in the JDK). With composition (`class Car { private Engine engine; }`), `Car` exposes only what makes sense for a car, delegates internally to `engine`, and can swap `PetrolEngine` for `ElectricEngine` cleanly at runtime.',
    keyPoints: [
      'Loose coupling: interacts solely through component’s public interface.',
      'Runtime flexibility: swap `Engine` or `PricingStrategy` without changing class definitions.',
      'Avoids Fragile Base Class bugs and unwanted inherited methods (`Stack` exposing `Vector.insertElementAt`!).',
      'Works around Java’s single-class-inheritance limit cleanly.',
    ],
    codeSnippet: `interface Engine { void start(); }
class ElectricEngine implements Engine { public void start() { System.out.println("Silent EV start"); } }
class PetrolEngine implements Engine { public void start() { System.out.println("Petrol roar"); } }

class Car {
    private Engine engine; // Prefer composition!
    Car(Engine engine) { this.engine = engine; }
    void setEngine(Engine engine) { this.engine = engine; }
    void start() { engine.start(); }
}`,
    runnableCode: `interface Engine { void start(); }
class ElectricEngine implements Engine { public void start() { System.out.println("Silent EV start"); } }
class PetrolEngine implements Engine { public void start() { System.out.println("Petrol roar"); } }

class Car {
    private Engine engine;
    Car(Engine engine) { this.engine = engine; }
    void setEngine(Engine engine) { this.engine = engine; }
    void start() { engine.start(); }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car(new PetrolEngine());
        car.start();
        car.setEngine(new ElectricEngine());
        car.start();
    }
}`,
    expectedOutput: 'Petrol roar\nSilent EV start',
    interviewTip: 'Quote Effective Java Item 18: "Favor composition over inheritance" and mention `Stack extends Vector` as proof.',
    followUps: ['When IS inheritance actually better than composition? (True `IS-A` hierarchies designed and documented specifically for extension).'],
  },
  {
    id: 'oops-q117',
    qNum: 117,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Intermediate',
    question: 'What is dependency in OOP?',
    quickAnswer:
      'Dependency ("uses temporarily") is the weakest relationship where one class briefly uses another class during method execution—typically as a method parameter, local variable, or static call—without storing it as a permanent field.',
    detailedExplanation:
      'If `Driver` has `void drive(Car car)` or `ReportExporter` receives a `Formatter` inside `export(Data d, Formatter fmt)`, `Driver` depends on `Car` only while `drive()` executes. Unlike association/aggregation, `Driver` holds no `private Car car;` field, so the link disappears the instant the method returns.',
    keyPoints: [
      'Temporary, method-level ("uses") coupling.',
      'Appears as a method parameter, local variable, return type, or static utility call.',
      'Changes to `Car`’s method signature can affect `Driver`, so it’s still a compile-time dependency.',
    ],
    codeSnippet: `class Driver {
    // Dependency: Car is used only during method execution (not stored as a field)
    void drive(Car car) {
        car.move();
    }
}`,
    realWorldAnalogy: 'Driver borrowing/driving a Car during one trip, or PaymentService calling BankAPI inside `process()`.',
    interviewTip: 'Point out that Dependency appears in method signatures/locals, whereas Aggregation/Composition appears as class fields.',
    followUps: ['Rank these from loosest to tightest coupling: Dependency, Association, Aggregation, Composition, Inheritance.'],
  },
  {
    id: 'oops-q118',
    qNum: 118,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Intermediate',
    question: 'How does dependency differ from aggregation?',
    quickAnswer:
      'Dependency is a **temporary, method-level** usage (object passed as parameter or local variable during a call), whereas Aggregation is a **structural, class-level** whole-part relationship stored as an instance field.',
    detailedExplanation:
      'Compare `PaymentService.pay(BankAPI api)` (Dependency—`BankAPI` only lives on the method stack frame for that single invocation) against `Library` holding `private List<Book> books` (Aggregation—`Library` keeps structural references to `Book`s across its entire object lifetime).',
    keyPoints: [
      'Dependency -> temporary, method parameter / local variable.',
      'Aggregation -> persistent class field ("HAS-A" structural part).',
    ],
    comparisonTable: {
      caption: 'Dependency vs Aggregation',
      headers: ['Concept', 'Dependency', 'Aggregation'],
      rows: [
        ['Nature', 'Temporary (method-level)', 'Structural (class-level HAS-A)'],
        ['Lifetime', 'Exists only during method execution', 'Stored as a class member field'],
        ['Example', '`PaymentService` accepts `BankAPI` parameter', '`Library` aggregates `Book` objects in a field'],
      ],
    },
    interviewTip: 'Simple rule: parameter/local variable = Dependency; class field = Association/Aggregation/Composition.',
    followUps: ['What happens if `PaymentService` stores `private final BankAPI api` via constructor injection? (It becomes Association / Aggregation!).'],
  },
  {
    id: 'oops-q119',
    qNum: 119,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'Can a class have multiple associations with another class?',
    quickAnswer:
      'Yes! Two classes can hold multiple distinct associations simultaneously whenever each association represents a different domain role or relationship.',
    detailedExplanation:
      'For example, a `User` and a `Project` can have `createdProjects` (Creator role) and `assignedProjects` (Contributor role), or a `Teacher` can both *teach* a `Student` (Classroom Instructor) and *mentor* a `Student` (Capstone Advisor). Each distinct role translates cleanly into its own field or collection.',
    keyPoints: [
      'A class can link to the same target class through multiple fields representing distinct roles.',
      'Example: `Teacher` teaches `Student` AND `Teacher` mentors `Student`.',
      'Even self-associations (`Employee.manager` pointing to `Employee`) are completely common.',
    ],
    codeSnippet: `class Course {
    Teacher primaryInstructor; // Association 1: teaches
    Teacher guestLecturer;     // Association 2: guest speaks
}`,
    interviewTip: 'Also mention *self-association* (e.g., `Employee` referencing `Employee manager` or LinkedList `Node next`)—interviewers love seeing edge-case awareness.',
    followUps: ['What is an example of self-association in OOP?'],
  },
  {
    id: 'oops-q120',
    qNum: 120,
    stageId: 'stage6-relationships',
    subsection: 'Association, Aggregation, Composition & Dependency',
    difficulty: 'Beginner',
    question: 'Can aggregation exist without a “has-a” relationship?',
    quickAnswer:
      'No. By definition, aggregation IS a specialized whole-part ("HAS-A") relationship with shared ownership; if two objects interact loosely without whole-part ownership, that is a general **association** or **dependency**, not aggregation.',
    detailedExplanation:
      'Recall the clean hierarchy: **Association** is the broad peer link ("works-with" / "uses-a", e.g., `Teacher <-> Student`). Only when a relationship expresses **whole-part ownership ("HAS-A")** does it become either **Aggregation** (weak/shared ownership, independent lifecycle: `Library -> Book`) or **Composition** (strong/exclusive ownership, dependent lifecycle: `House -> Room`).',
    keyPoints: [
      'Aggregation ALWAYS implies a whole-part "HAS-A" relationship.',
      'Peer connections without ownership are simple Association (`Teacher <-> Student`), not Aggregation.',
    ],
    comparisonTable: {
      caption: 'Object Relationships Summary Matrix',
      headers: ['Relationship', 'Type', 'Ownership', 'Lifecycle Dependency', 'Example'],
      rows: [
        ['Association', 'Uses-a', 'No', 'Independent', 'Teacher – Student'],
        ['Aggregation', 'Has-a (weak)', 'Shared', 'Independent', 'Library – Book'],
        ['Composition', 'Has-a (strong)', 'Exclusive', 'Dependent', 'House – Room'],
        ['Dependency', 'Uses temporarily', 'No', 'Temporary', 'Driver – Car'],
      ],
    },
    interviewTip: 'Keep the 4-row Summary Matrix memorized—it answers Q111–Q120 effortlessly!',
    followUps: ['Why do modern codebases care less about drawing rigid UML lines between Association and Aggregation unless lifecycle management matters?'],
  },

  // =========================================================================
  // STAGE 7: IMPORTANT OOP KEYWORDS (Q121–Q130)
  // =========================================================================
  {
    id: 'oops-q121',
    qNum: 121,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Intermediate',
    question: 'Can a constructor be declared final, static, or abstract? Why or why not?',
    quickAnswer:
      'No—none of `final`, `static`, or `abstract` is valid on a Java constructor (`javac` rejects all three at compile time).',
    detailedExplanation:
      '1) **`final`**: Means "cannot be overridden by subclasses", which makes zero sense because constructors aren’t inherited or overridable anyway.\n2) **`static`**: Means "belongs to the class without creating an object", directly contradicting a constructor’s job of initializing a newly created object instance.\n3) **`abstract`**: Means "has no body and must be implemented by a subclass", whereas constructors are never inherited and must have concrete initialization code.',
    keyPoints: [
      '`final` constructor -> Illegal (constructors are never inherited/overridden).',
      '`static` constructor -> Illegal (constructors initialize object instances, not class globals).',
      '`abstract` constructor -> Illegal (constructors cannot be left unimplemented for subclasses).',
      'Only access modifiers (`public`, `protected`, default, `private`) are allowed on constructors.',
    ],
    codeSnippet: `class Demo {
    // final Demo() {}    // Compile Error
    // static Demo() {}   // Compile Error
    // abstract Demo() {} // Compile Error
}`,
    commonMistake: 'Confusing a `static {}` initializer block (valid!) with a `static ClassName() {}` constructor (illegal in Java, unlike C#’s static constructors!).',
    interviewTip: 'If asked "How do you run static setup once like a constructor?", point to `static { ... }` initializer blocks!',
    followUps: ['What modifiers ARE legal on a Java constructor? (Only `public`, `protected`, package-private, `private`).'],
  },
  {
    id: 'oops-q122',
    qNum: 122,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'Can we use this() and super() together in the same constructor? Why or why not?',
    quickAnswer:
      'No! Both `this()` and `super()` are strictly required to be the **very first statement** inside a constructor, so two first statements cannot coexist.',
    detailedExplanation:
      'You must pick one: if a constructor delegates to an overloaded sibling constructor via `this(...)`, that sibling constructor will eventually execute `super(...)` at the end of the chain—ensuring the superclass still gets initialized exactly once without double initialization!',
    keyPoints: [
      'Both `this(...)` and `super(...)` must occupy line 1 of a constructor.',
      'A constructor can therefore contain at most ONE of them.',
      'Using `this(...)` cleanly guarantees the delegated constructor runs `super(...)` once.',
    ],
    codeSnippet: `class Child extends Parent {
    Child() {
        // super(); this(10); // Compile Error: only one can be first!
        this(10); // Child(int) calls super()
    }
    Child(int x) {
        super();
    }
}`,
    interviewTip: 'Explain the safety design behind this rule: allowing both could double-initialize `Parent`!',
    followUps: ['What does `javac` insert if a constructor starts with neither `this(...)` nor `super(...)`?'],
  },
  {
    id: 'oops-q123',
    qNum: 123,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Intermediate',
    question: 'What is the difference between a static block and an instance initializer block?',
    quickAnswer:
      'A **static block (`static {}`)** runs **once** when the class is loaded into memory and can access only static members; an **instance initializer block (`{}`)** runs **every time an object is created** (right after `super()`, before the constructor body) and can access both instance and static members.',
    detailedExplanation:
      'Execution order across inheritance:\n1) Parent static blocks -> Child static blocks (once per class load, before `main` or first `new`).\n2) On every `new Child()`: Parent `super()` -> Parent instance blocks -> Parent constructor body -> Child instance blocks -> Child constructor body. Instance blocks are useful for sharing common field setup across multiple constructors without repeating code, or initializing anonymous inner classes (which cannot declare named constructors!).',
    keyPoints: [
      'Static block (`static {}`): executes once at class initialization; static members only.',
      'Instance block (`{}`): executes per `new` instance, injected after `super()` before constructor body.',
      'Anonymous inner classes rely on instance initializer blocks since they cannot have named constructors.',
    ],
    comparisonTable: {
      caption: 'Static Block vs Instance Initializer Block',
      headers: ['Feature', 'Static Block (`static {}`)', 'Instance Initializer Block (`{}`)'],
      rows: [
        ['When Executed', 'Once when the class is loaded/initialized', 'Every time a new object is created (before constructor body)'],
        ['Access to Instance Members', 'No (static context only)', 'Yes (instance + static members)'],
        ['Use Case', 'Initialize complex static variables / load native drivers', 'Share setup across all constructors or initialize anonymous classes'],
      ],
    },
    codeSnippet: `class Demo {
    static { System.out.println("Static block"); }
    { System.out.println("Instance block"); }
    Demo() { System.out.println("Constructor"); }
}`,
    runnableCode: `class Demo {
    static { System.out.println("Static block"); }
    { System.out.println("Instance block"); }
    Demo() { System.out.println("Constructor"); }
}

public class Main {
    public static void main(String[] args) {
        new Demo();
        new Demo();
    }
}`,
    expectedOutput: 'Static block\nInstance block\nConstructor\nInstance block\nConstructor',
    interviewTip: 'Know exact execution order: Static (Parent->Child once) -> per object: Parent instance block -> Parent ctor -> Child instance block -> Child ctor.',
    followUps: ['Why would you use an instance initializer block inside an anonymous subclass?'],
  },
  {
    id: 'oops-q124',
    qNum: 124,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'What happens if you declare a static variable inside a method?',
    quickAnswer:
      'It causes a **compile-time error**! Java forbids `static` local variables inside methods because local variables live on a method’s temporary thread Stack frame, whereas static variables belong to the class in shared class memory.',
    detailedExplanation:
      'Unlike C/C++ (which allow `static int count = 0;` inside a function to persist across calls), Java enforces clean separation: anything local to a method lives and dies with that method’s Stack frame, and anything shared across invocations must be explicitly declared at the class level (`private static int count = 0;`) inside the class body.',
    keyPoints: [
      'Compile-time error (`illegal start of expression`)—unlike C/C++, Java disallows static local variables.',
      'Local variables reside on the per-thread Stack frame; static fields reside in class-level storage.',
      'Use a `private static` class field instead if state must outlive method calls.',
    ],
    codeSnippet: `class Demo {
    void countCalls() {
        // static int x = 0; // Compile Error in Java!
        int x = 0;           // Valid local variable
    }
}`,
    commonMistake: 'C/C++ developers trying `static int calls = 0;` inside a Java method expecting it to retain counts between calls.',
    interviewTip: 'Mention the contrast with C/C++—that shows strong language fluency.',
    followUps: ['Can you declare a `final` local variable inside a method? (Yes—e.g., so lambdas/anonymous classes can capture it!).'],
  },
  {
    id: 'oops-q125',
    qNum: 125,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'Can a class be both abstract and final at the same time?',
    quickAnswer:
      'No! `abstract` means "incomplete—MUST be subclassed to be instantiated", while `final` means "complete—CANNOT be subclassed". They are direct logical opposites, so Java rejects `abstract final class` at compile time.',
    detailedExplanation:
      'An `abstract` class cannot be instantiated with `new`; its entire existence relies on subclasses extending it. Making it `final` blocks any subclass from ever existing, producing a completely unusable dead-end class. For identical reasons, a method also cannot be marked `abstract final`.',
    keyPoints: [
      '`abstract final class Foo {}` fails compilation (`illegal combination of modifiers: abstract and final`).',
      'Likewise, `abstract final void run();` is illegal on methods.',
    ],
    codeSnippet: `// abstract final class Impossible {} // Compile Error: contradictory modifiers!`,
    interviewTip: 'List the entire family of illegal `abstract` combinations in one breath: `abstract + final`, `abstract + static`, and `abstract + private` (methods).',
    followUps: ['What about an `abstract` class containing a `final` concrete method? (Completely valid! Used in Template Method pattern).'],
  },
  {
    id: 'oops-q126',
    qNum: 126,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'Can a static method be abstract? Why or why not?',
    quickAnswer:
      'No. `abstract` methods exist solely to be overridden dynamically by subclasses, whereas `static` methods belong to the class and cannot be overridden—making `abstract static` contradictory and illegal.',
    detailedExplanation:
      'Because `static` methods bind directly to the declaring class at compile time and never dispatch polymorphically through subclasses, an abstract static method could never receive a polymorphic body from subclasses and could never be called safely. Thus `javac` forbids `abstract static` (note: an interface *can* have a `static` method with a concrete body since Java 8, never an abstract static method).',
    keyPoints: [
      '`abstract static void foo();` is a compile-time error.',
      'Static methods cannot be overridden; abstract methods require overriding.',
    ],
    codeSnippet: `abstract class Base {
    // abstract static void process(); // Compile Error: illegal combination!
    abstract void process();           // Valid
}`,
    interviewTip: 'Remember: abstract = runtime overriding contract; static = compile-time class binding.',
    followUps: ['Can a `static` nested class be marked `abstract`? (Yes! `static abstract class Nested {}` IS valid because `static` there means non-inner nested class, not a method!).'],
  },
  {
    id: 'oops-q127',
    qNum: 127,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'Can a static method access non-static data members or methods?',
    quickAnswer:
      'Not directly—static methods have no `this` object instance. However, they CAN access non-static fields/methods once they create or receive an explicit object reference (`obj.x`, `obj.display()`).',
    detailedExplanation:
      'Because static methods execute at the class level (`Test.show()`), there is no implicit target object. Trying to read `x` directly fails compilation because the compiler doesn’t know *which* `Test` object’s `x` you want. Constructing `Test obj = new Test();` (or passing `Test obj` as a parameter) provides a concrete object reference so `obj.x` works seamlessly.',
    keyPoints: [
      'Direct access (`x`) inside a `static` method -> Compile-time error.',
      'Explicit access via an object reference (`obj.x`) -> Valid and idiomatic (`main()` does this constantly!).',
    ],
    codeSnippet: `class Test {
    int x = 5;
    static void show() {
        // System.out.println(x); // Compile Error
        Test obj = new Test();
        System.out.println(obj.x); // Valid -> 5
    }
}`,
    runnableCode: `class Test {
    int x = 5;
    static void show() {
        Test obj = new Test();
        System.out.println("Accessed via object reference: " + obj.x);
    }
}

public class Main {
    public static void main(String[] args) {
        Test.show();
    }
}`,
    expectedOutput: 'Accessed via object reference: 5',
    interviewTip: 'Point out that `public static void main(String[] args)` creates objects and calls `obj.method()` every day—so the answer is "Not directly, yes via an object reference."',
    followUps: ['Can a non-static method access `static` members directly? (Yes, cleanly!).'],
  },
  {
    id: 'oops-q128',
    qNum: 128,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'What happens if you call this() or super() from a normal method (not a constructor)?',
    quickAnswer:
      'It causes an immediate **compile-time error**. Constructor-invocation syntax `this(...)` and `super(...)` is legal ONLY as the first statement inside a constructor.',
    detailedExplanation:
      '`this(...)` and `super(...)` trigger object construction chaining (`invokespecial <init>`). Normal methods operate on an *already constructed* object—re-running `<init>` mid-lifecycle would violate JVM bytecode verification and corrupt initialized `final` fields. Inside normal methods, you can use `this.method()`, `this.field`, `super.method()`, and `super.field`—never `this()` or `super()`.',
    keyPoints: [
      '`this()` / `super()` are valid ONLY on line 1 of a constructor.',
      'Calling them from any normal method fails compilation (`call to this/super must be first statement in constructor`).',
      'Inside normal methods, use `this.x` / `super.method()` without constructor call parentheses.',
    ],
    codeSnippet: `class Demo extends Parent {
    void helper() {
        // this();  // Compile Error!
        // super(); // Compile Error!
        super.greet(); // Valid: calls parent method
    }
}`,
    interviewTip: 'Explain the JVM invariant reason: constructors (`<init>`) initialize `final` fields once; re-invoking them inside normal methods would break object safety.',
    followUps: ['Can a constructor call a normal method (`helper()`)? (Yes, though beware of calling overridable methods!).'],
  },
  {
    id: 'oops-q129',
    qNum: 129,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Intermediate',
    question: 'Can you override a method and make it static in the subclass?',
    quickAnswer:
      'No! If the superclass method is an instance method, redeclaring it as `static` in the subclass is a compile-time error. You can only redeclare a parent **`static`** method as `static` in the subclass—which is **method hiding**, not overriding.',
    detailedExplanation:
      'Java strictly enforces matching class-vs-instance binding across parent and child:\n• Parent `instance` -> Child `static` = **Compile Error**.\n• Parent `static` -> Child `instance` = **Compile Error**.\n• Parent `static` -> Child `static` = **Method Hiding** (compile-time resolution by reference type: `Parent.show()` prints `"Parent"`, `Child.show()` prints `"Child"`, and `Parent p = new Child(); p.show();` prints `"Parent"`!).',
    keyPoints: [
      'Cannot switch an inherited instance method to `static` (or `static` to instance)—compile error.',
      'Parent `static` + Child `static` = **Method Hiding**, resolved at compile time by reference type.',
    ],
    codeSnippet: `class Parent {
    static void show() { System.out.println("Parent"); }
}
class Child extends Parent {
    static void show() { System.out.println("Child"); } // Method Hiding
}`,
    runnableCode: `class Parent {
    static void show() { System.out.println("Parent"); }
}
class Child extends Parent {
    static void show() { System.out.println("Child"); }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.show();        // Resolved by reference type -> Parent!
        Child.show();    // Child
    }
}`,
    expectedOutput: 'Parent\nChild',
    commonMistake: 'Thinking you can put `static` on a subclass method overriding a parent’s non-static method.',
    interviewTip: 'Clearly address both halves: Parent instance -> Child static (Compile Error!) vs Parent static -> Child static (Method Hiding!).',
    followUps: ['Does `@Override` work on method hiding? (No, `@Override` causes a compile error on static methods).'],
  },
  {
    id: 'oops-q130',
    qNum: 130,
    stageId: 'stage7-keywords',
    subsection: 'Keywords & Initialization Traps',
    difficulty: 'Beginner',
    question: 'What happens if you make an interface variable non-final or non-static?',
    quickAnswer:
      'You cannot! Every variable declared inside a Java interface is **implicitly `public static final`**. Writing mutable or non-final assignments in implementing classes triggers a compile-time error, and even omitting modifiers still makes it `public static final`.',
    detailedExplanation:
      'Interfaces represent stateless behavioral contracts, not object storage. Any field declaration inside an interface (`int LIMIT = 5;`) automatically receives `public static final` from `javac`—cannot be reassigned by implementing classes (`Cannot assign a value to final variable`), and cannot be prefixed with `private` or `protected`.',
    keyPoints: [
      'All interface variables are automatically `public static final` constants.',
      'Reassigning an interface variable in an implementing class fails compilation.',
      'Cannot declare `private` or uninitialized instance variables in an interface.',
    ],
    comparisonTable: {
      caption: 'Core OOP Keywords Summary',
      headers: ['Keyword', 'Meaning', 'Valid Contexts'],
      rows: [
        ['this', 'Refers to current object instance', 'Instance methods, constructors, instance blocks'],
        ['super', 'Refers to immediate parent class', 'Subclass instance methods and constructors'],
        ['final', 'Prevents reassignment, overriding, or subclassing', 'Classes, methods, fields, local variables, parameters'],
        ['static', 'Belongs to class rather than instance', 'Variables, methods, initializer blocks, nested classes'],
        ['abstract', 'Incomplete contract requiring subclass completion', 'Classes and instance methods'],
      ],
    },
    codeSnippet: `interface Settings {
    int MAX_USERS = 100; // implicitly public static final
}
class App implements Settings {
    void update() {
        // MAX_USERS = 200; // Compile Error: cannot assign a value to final variable!
    }
}`,
    interviewTip: 'Use the 5-keyword summary matrix (`this`, `super`, `final`, `static`, `abstract`) right here as a fast check before coding rounds.',
    followUps: ['What if a class implements two interfaces that both declare a constant `int VALUE = 1;` and `int VALUE = 2;`? (Referencing bare `VALUE` inside the class is ambiguous unless qualified: `I1.VALUE`!).'],
  },
];
