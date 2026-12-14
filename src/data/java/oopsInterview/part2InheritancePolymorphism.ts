import type { OopsInterviewQuestion } from '../../../types/oopsInterview';

export const OOPS_PART2_QUESTIONS: OopsInterviewQuestion[] = [
  // =========================================================================
  // STAGE 3: INHERITANCE (Q51–Q70)
  // =========================================================================
  {
    id: 'oops-q051',
    qNum: 51,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'What is inheritance in Java?',
    quickAnswer:
      'Inheritance is an OOP mechanism where one class (child/subclass) acquires the accessible fields and methods of another class (parent/superclass) using the `extends` keyword, enabling code reuse and hierarchical modeling.',
    detailedExplanation:
      'Through `class Dog extends Animal`, `Dog` inherits all non-private members of `Animal` without rewriting them, and can both add specialized behavior (`bark()`) and customize inherited behavior (`@Override eat()`). Every Java class without an explicit `extends` clause implicitly extends `java.lang.Object`. Inheritance models an `IS-A` hierarchy (`Dog IS-A Animal`).',
    keyPoints: [
      'Subclass uses `extends SuperClass` to inherit accessible fields and methods.',
      'Reuses common superclass behavior while adding or overriding specialized subclass behavior.',
      'Models true `IS-A` type relationships and enables runtime polymorphism.',
    ],
    codeSnippet: `class Animal {
    void eat() { System.out.println("Animal eats"); }
}

class Dog extends Animal {
    void bark() { System.out.println("Dog barks"); }
}

Dog dog = new Dog();
dog.eat();  // inherited from Animal
dog.bark(); // specific to Dog`,
    runnableCode: `class Animal {
    void eat() { System.out.println("Animal eats"); }
}

class Dog extends Animal {
    void bark() { System.out.println("Dog barks"); }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog();
        dog.eat();
        dog.bark();
    }
}`,
    expectedOutput: 'Animal eats\nDog barks',
    commonMistake: 'Using inheritance purely to share helper code when no true `IS-A` relationship exists (use composition `HAS-A` instead).',
    interviewTip: 'Mention `java.lang.Object` as the implicit root superclass of all Java classes.',
    followUps: ['What methods does every class inherit automatically from `java.lang.Object`?'],
  },
  {
    id: 'oops-q052',
    qNum: 52,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'Why do we use inheritance?',
    quickAnswer:
      'We use inheritance for code reuse (eliminating duplicate logic), extensibility (adding specialized subtypes cleanly), runtime polymorphism (method overriding), and modeling logical `IS-A` domain hierarchies.',
    detailedExplanation:
      'If `Car`, `Bike`, and `Bus` all share `start()`, `stop()`, and `fuelLevel`, placing that shared state and behavior in a parent `Vehicle` class keeps maintenance in one place. Beyond reuse, inheritance unlocks subtype polymorphism: a method accepting `Vehicle` seamlessly handles `Car`, `Bike`, or any future `Truck` subclass via dynamic dispatch.',
    keyPoints: [
      'Code Reuse: common state and behavior written once in the superclass.',
      'Extensibility: add new subtypes (`ElectricCar extends Vehicle`) with minimal changes.',
      'Polymorphism Support: parent references invoke overridden subclass behavior at runtime.',
      'Logical Hierarchy: mirrors real-world taxonomies cleanly.',
    ],
    interviewTip: 'Highlight that polymorphism—not just saving keystrokes—is the primary architectural superpower of inheritance.',
    followUps: ['When can overuse of inheritance become harmful (fragile base class problem)?'],
  },
  {
    id: 'oops-q053',
    qNum: 53,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'What is the difference between IS-A and HAS-A relationships?',
    quickAnswer:
      '`IS-A` represents inheritance (`Dog extends Animal` — Dog is a specialized Animal), while `HAS-A` represents composition/aggregation (`Car` holds an `Engine` field — Car has an Engine).',
    detailedExplanation:
      'Use `IS-A` (`extends` / `implements`) only when a subclass truly satisfies Liskov Substitution ("can a `Dog` always be treated anywhere an `Animal` is expected?"). Use `HAS-A` (object reference fields) when a class *uses* or *owns* another component as a part. Because Java restricts single class inheritance while allowing unlimited `HAS-A` fields, `HAS-A` keeps architectures loosely coupled and swappable at runtime.',
    keyPoints: [
      '`IS-A`: Inheritance via `extends` or `implements` (tight compile-time hierarchy).',
      '`HAS-A`: Composition/Aggregation via reference fields (flexible, swappable components).',
      'Design rule of thumb: "Favor composition (`HAS-A`) over inheritance (`IS-A`)".',
    ],
    comparisonTable: {
      caption: 'IS-A vs HAS-A Relationship',
      headers: ['Type', 'Description', 'Keyword / Mechanism', 'Example'],
      rows: [
        ['IS-A', 'Inheritance relationship; subclass is a type of superclass', 'extends / implements', 'Dog IS-A Animal'],
        ['HAS-A', 'Composition/Aggregation; class contains a reference to another object', 'Instance field', 'Car HAS-A Engine'],
      ],
    },
    codeSnippet: `class Engine {}
class Car {
    private Engine engine; // HAS-A relationship
}`,
    commonMistake: 'Writing `class Car extends Engine` just to inherit `start()`—a Car is NOT an Engine!',
    interviewTip: 'Pair both relationships clearly and mention Liskov Substitution for `IS-A` validation.',
    followUps: ['Why should you normally prefer composition (`HAS-A`) over inheritance (`IS-A`)?'],
  },
  {
    id: 'oops-q054',
    qNum: 54,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'What different types of inheritance exist in Java? Explain each.',
    quickAnswer:
      'Java supports Single (A -> B), Multilevel (A -> B -> C), Hierarchical (A -> B and A -> C), and Multiple / Hybrid inheritance *via interfaces* (`class C implements A, B`), while disallowing multiple class inheritance (`extends A, B`).',
    detailedExplanation:
      '1) **Single**: One child extends one parent (`class Child extends Parent`).\n2) **Multilevel**: Inheritance chain across generations (`GrandParent -> Parent -> Child`).\n3) **Hierarchical**: Multiple sibling subclasses extend one common parent (`Dog extends Animal`, `Cat extends Animal`).\n4) **Multiple (via Interfaces)**: A class implements multiple interfaces (`class C implements A, B`) to inherit multiple contracts without state ambiguity.',
    keyPoints: [
      'Single, Multilevel, and Hierarchical work directly with `extends` on classes.',
      'Multiple inheritance with classes (`extends A, B`) is forbidden in Java.',
      'Multiple & Hybrid inheritance of types/behavior is fully supported via `implements Interface1, Interface2`.',
    ],
    codeSnippet: `// 1. Single
class Parent {}
class Child extends Parent {}

// 2. Multilevel
class GrandParent {}
class MidParent extends GrandParent {}
class GrandChild extends MidParent {}

// 3. Hierarchical
class Animal {}
class Dog extends Animal {}
class Cat extends Animal {}

// 4. Multiple via Interfaces
interface A {}
interface B {}
class C implements A, B {}`,
    runnableCode: `interface Swimmable { default String swim() { return "swimming"; } }
interface Flyable { default String fly() { return "flying"; } }

class Bird { void breathe() { System.out.println("Breathing"); } }
class Duck extends Bird implements Swimmable, Flyable {}

public class Main {
    public static void main(String[] args) {
        Duck d = new Duck();
        d.breathe();
        System.out.println("Duck is " + d.swim() + " and " + d.fly());
    }
}`,
    expectedOutput: 'Breathing\nDuck is swimming and flying',
    interviewTip: 'Be explicit: Java supports 3 inheritance forms for classes and achieves multiple/hybrid inheritance cleanly through interfaces.',
    followUps: ['What happens if two implemented interfaces define the same `default` method signature?'],
  },
  {
    id: 'oops-q055',
    qNum: 55,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Intermediate',
    question: 'Why is multiple inheritance not allowed in Java using classes?',
    quickAnswer:
      'To eliminate ambiguity—specifically the "Diamond Problem"—and reduce compiler/JVM complexity when two parent classes define conflicting method implementations or duplicate state.',
    detailedExplanation:
      'Imagine both `Class A` and `Class B` define a `show()` method (perhaps inherited and overridden differently from a shared ancestor `X`). If `Class C extends A, B`, calling `c.show()` leaves the JVM ambiguous as to whether `A.show()` or `B.show()` should run, and how fields from a shared ancestor `X` should be laid out in memory. Java’s creators prioritized simplicity and safety by restricting classes to single `extends` while allowing multiple `implements`.',
    keyPoints: [
      'Avoids the Diamond Problem ambiguity when two superclasses define the same method/field.',
      'Avoids conflicting constructor chaining paths (`super()` ordering).',
      'Java delegates multiple inheritance of contracts/mixins to interfaces.',
    ],
    codeSnippet: `class A { void show() { System.out.println("A"); } }
class B { void show() { System.out.println("B"); } }
// class C extends A, B {} // Compile-time error: Which show() should C inherit?`,
    commonMistake: 'Forgetting what happens in Java 8+ when a class implements *two* interfaces with identical `default` methods: Java avoids the diamond problem by forcing the child class to explicitly override the conflicting method (`InterfaceA.super.show()`).',
    interviewTip: 'Draw or narrate the Diamond (`X -> A, B -> C`) and mention Java 8 `default` conflict resolution (`A.super.method()`) as follow-up readiness.',
    followUps: ['How does Java 8 resolve a default-method diamond between two interfaces?'],
  },
  {
    id: 'oops-q056',
    qNum: 56,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Intermediate',
    question: 'How does Java support multiple inheritance using interfaces?',
    quickAnswer:
      'A class can implement comma-separated multiple interfaces (`class C implements A, B`), inheriting all method contracts and capabilities safely without state conflicts.',
    detailedExplanation:
      'Interfaces contain abstract method contracts and constants (`public static final`) rather than mutable instance state or constructors, avoiding constructor-chaining or duplicate-field diamonds. If two interfaces declare the same abstract method `void log()`, the implementing class provides one concrete body that satisfies both. If both declare the same `default` method signature, `javac` requires `C` to override it explicitly so no hidden ambiguity ever compiles.',
    keyPoints: [
      'Syntax: `class C implements A, B` (no limit on interface count).',
      'Inherits multiple type contracts cleanly without inheriting duplicate instance state.',
      'Conflicting `default` methods require explicit override resolution in class `C`.',
    ],
    codeSnippet: `interface A { void methodA(); }
interface B { void methodB(); }

class C implements A, B {
    public void methodA() { System.out.println("A"); }
    public void methodB() { System.out.println("B"); }
}`,
    runnableCode: `interface A { void methodA(); }
interface B { void methodB(); }

class C implements A, B {
    public void methodA() { System.out.println("A"); }
    public void methodB() { System.out.println("B"); }
}

public class Main {
    public static void main(String[] args) {
        C obj = new C();
        obj.methodA();
        obj.methodB();
    }
}`,
    expectedOutput: 'A\nB',
    interviewTip: 'Emphasize *why* interfaces avoid state diamonds: interfaces hold no instance fields and no constructors.',
    followUps: ['Can a class `extends` one class AND `implements` multiple interfaces simultaneously?'],
  },
  {
    id: 'oops-q057',
    qNum: 57,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'What is the super keyword? Give an example.',
    quickAnswer:
      '`super` is a reference variable pointing to the immediate parent class portion of the current object, used to (1) call parent methods, (2) access hidden parent fields, and (3) invoke parent constructors (`super()`).',
    detailedExplanation:
      'When a subclass overrides a method (`show()`) or shadows a parent field (`int x = 20` hiding parent `int x = 10`), `super` bypasses dynamic dispatch / shadowing and reaches straight into the immediate superclass (`super.show()`, `super.x`). Meanwhile, `super(args)` inside a subclass constructor must appear on line 1 to construct the parent state first. Note that you cannot chain `super.super` in Java.',
    keyPoints: [
      '`super.field` accesses a shadowed parent field.',
      '`super.method()` invokes the immediate parent’s overridden implementation.',
      '`super(args)` calls the parent constructor (must be first statement in subclass constructor).',
    ],
    codeSnippet: `class Parent {
    int x = 10;
    void show() { System.out.println("Parent show"); }
}

class Child extends Parent {
    int x = 20;
    void show() {
        super.show();                   // calls Parent's show()
        System.out.println("Child show");
        System.out.println(super.x);    // accesses Parent's x (10)
    }
}`,
    runnableCode: `class Parent {
    int x = 10;
    void show() { System.out.println("Parent show"); }
}

class Child extends Parent {
    int x = 20;
    void show() {
        super.show();
        System.out.println("Child show");
        System.out.println("Parent x = " + super.x + ", Child x = " + this.x);
    }
}

public class Main {
    public static void main(String[] args) {
        new Child().show();
    }
}`,
    expectedOutput: 'Parent show\nChild show\nParent x = 10, Child x = 20',
    commonMistake: 'Trying `super.super.show()` to skip a level—Java forbids reaching past the immediate superclass.',
    interviewTip: 'Mention the 3 classic uses of `super` cleanly and note `super.super` is illegal.',
    followUps: ['Why is `super.super` not allowed in Java?'],
  },
  {
    id: 'oops-q058',
    qNum: 58,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Intermediate',
    question: 'Can private members of a superclass be inherited? Why or why not?',
    quickAnswer:
      'No—`private` members are scoped strictly to their declaring class and are NOT visible or directly accessible to subclasses, though subclasses can still interact with them indirectly via inherited `public`/`protected` getters, setters, or methods.',
    detailedExplanation:
      'Per the Java Language Specification, a subclass *does* occupy heap space for the parent’s private fields (e.g., `Parent`’s `private int secret` lives inside the `Child` heap object because `Child` IS-A `Parent` initialized by `super()`), yet visibility rules strictly block `Child` code from naming or overriding `private` members directly. Accessing `getSecret()` inherited from `Parent` works seamlessly.',
    keyPoints: [
      '`private` fields and methods are NOT directly accessible or overridable in subclasses.',
      'Heap allocation for a `Child` instance still contains the `Parent`’s private state initialized via `super()`.',
      'Indirect access works cleanly via `public` or `protected` getters/setters in the superclass.',
    ],
    codeSnippet: `class Parent {
    private int secret = 123;
    public int getSecret() { return secret; }
}

class Child extends Parent {
    void revealSecret() {
        // System.out.println(secret);      // Compile Error
        System.out.println(getSecret());    // Allowed -> 123
    }
}`,
    runnableCode: `class Parent {
    private int secret = 123;
    public int getSecret() { return secret; }
}

class Child extends Parent {
    void revealSecret() {
        System.out.println("Revealed via getter: " + getSecret());
    }
}

public class Main {
    public static void main(String[] args) {
        new Child().revealSecret();
    }
}`,
    expectedOutput: 'Revealed via getter: 123',
    interviewTip: 'Distinguish between *memory existence* (parent private field exists inside child heap object) and *inheritance/visibility* (cannot be referenced directly by subclass code).',
    followUps: ['If a subclass declares a method with the exact same name as a parent `private` method, is that overriding?'],
  },
  {
    id: 'oops-q059',
    qNum: 59,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Beginner',
    question: 'Can constructors be inherited?',
    quickAnswer:
      'No. Constructors are specific to each class and are never inherited, though subclasses must call a parent constructor via `super(...)` to initialize inherited state.',
    detailedExplanation:
      'A constructor’s job is initializing the specific class in which it is written, and its name must equal that class name. Therefore constructors are excluded from inheritance. Every class declares its own constructor(s) (or gets a compiler default no-arg constructor calling `super()`), chaining upward to initialize superclass state.',
    keyPoints: [
      'Constructors are never inherited into subclasses.',
      'Each class defines its own constructors (or receives a compiler no-arg default).',
      'Subclasses invoke superclass constructors explicitly via `super(...)` or implicitly via `super()`.',
    ],
    interviewTip: 'Be ready to explain what happens when a parent class has ONLY parameterized constructors (`Child` gets a compile error unless it explicitly calls `super(args)`).',
    followUps: ['How does a subclass initialize `private` fields declared in its superclass?'],
  },
  {
    id: 'oops-q060',
    qNum: 60,
    stageId: 'stage3-inheritance',
    subsection: 'A. Core Inheritance Concepts',
    difficulty: 'Intermediate',
    question: 'What is constructor chaining in inheritance?',
    quickAnswer:
      'In inheritance, constructor chaining is the automatic top-down execution where a subclass constructor first calls its parent constructor via `super(...)`, ensuring the ancestor state initializes before the subclass body executes.',
    detailedExplanation:
      'Whether you write `super();` explicitly or omit it, the Java compiler guarantees line 1 of every constructor either calls `this(...)` or `super(...)`. Walking up the chain from `Child` -> `Parent` -> `Object`, constructor bodies always finish in ancestor-first order (`Object` -> `Parent` -> `Child`) so that subclass code never observes uninitialized parent fields.',
    keyPoints: [
      '`super()` executes first, walking all the way up to `java.lang.Object`.',
      'Compiler inserts an implicit `super()` call if neither `this(...)` nor `super(...)` is written.',
      'Output always prints superclass initialization before subclass initialization.',
    ],
    codeSnippet: `class Parent {
    Parent() { System.out.println("Parent constructor"); }
}

class Child extends Parent {
    Child() {
        super(); // call parent constructor first
        System.out.println("Child constructor");
    }
}`,
    runnableCode: `class Parent {
    Parent() { System.out.println("Parent constructor"); }
}

class Child extends Parent {
    Child() {
        super();
        System.out.println("Child constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        new Child();
    }
}`,
    expectedOutput: 'Parent constructor\nChild constructor',
    commonMistake: 'Calling an overridable method inside `Parent()` constructor—during chaining, `Child`’s overridden method runs *before* `Child`’s own fields are initialized!',
    interviewTip: 'Mention the "calling an overridable method inside parent constructor" anti-pattern if asked about tricky constructor-chaining bugs.',
    followUps: ['What happens if `Parent` constructor calls a method overridden by `Child`?'],
  },
  {
    id: 'oops-q061',
    qNum: 61,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'Write a simple example of single inheritance (Parent -> Child) in Java.',
    quickAnswer:
      'Single inheritance connects one subclass (`Child`) directly to one superclass (`Parent`) via `extends`, allowing `Child` instances to invoke inherited methods alongside their own.',
    detailedExplanation:
      'In single inheritance, `Child` automatically acquires `greet()` from `Parent` while adding `greetChild()`. This eliminates duplicate logic and demonstrates the `IS-A` relationship (`Child IS-A Parent`).',
    keyPoints: [
      'Uses `class Child extends Parent`.',
      'Child acquires accessible superclass behavior (`greet()`) without duplicating it.',
      'Child can extend functionality with new specialized methods (`greetChild()`).',
    ],
    codeSnippet: `class Parent {
    void greet() { System.out.println("Hello from Parent"); }
}

class Child extends Parent {
    void greetChild() { System.out.println("Hello from Child"); }
}

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        c.greet();      // inherited from Parent
        c.greetChild(); // specific to Child
    }
}`,
    runnableCode: `class Parent {
    void greet() { System.out.println("Hello from Parent"); }
}

class Child extends Parent {
    void greetChild() { System.out.println("Hello from Child"); }
}

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        c.greet();
        c.greetChild();
    }
}`,
    expectedOutput: 'Hello from Parent\nHello from Child',
    interviewTip: 'Point out that `Parent p = new Child();` can call `p.greet()` cleanly, whereas `p.greetChild()` wouldn’t compile because the reference type `Parent` doesn’t declare `greetChild()`.',
    followUps: ['Can `Parent p = new Child()` access `greetChild()` directly?'],
  },
  {
    id: 'oops-q062',
    qNum: 62,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'Write an example of multilevel inheritance (GrandParent -> Parent -> Child).',
    quickAnswer:
      'Multilevel inheritance creates a multi-step chain (`GrandParent -> Parent -> Child`), where the leaf `Child` inherits accessible members accumulated across all ancestors.',
    detailedExplanation:
      'In a multilevel hierarchy, `Parent` extends `GrandParent`, and `Child` extends `Parent`. A `Child` instance inherits `message()` from `GrandParent`, `messageParent()` from `Parent`, and also defines `messageChild()`. Note that this is NOT multiple inheritance—each class still has only *one* direct parent.',
    keyPoints: [
      'Chain: `GrandParent -> Parent -> Child`.',
      'Transitive inheritance: `Child` inherits from both `Parent` and `GrandParent`.',
      'Still obeys single inheritance because each class extends only one direct parent.',
    ],
    codeSnippet: `class GrandParent { void message() { System.out.println("GrandParent Message"); } }
class Parent extends GrandParent { void messageParent() { System.out.println("Parent Message"); } }
class Child extends Parent { void messageChild() { System.out.println("Child Message"); } }`,
    runnableCode: `class GrandParent {
    void message() { System.out.println("GrandParent Message"); }
}
class Parent extends GrandParent {
    void messageParent() { System.out.println("Parent Message"); }
}
class Child extends Parent {
    void messageChild() { System.out.println("Child Message"); }
}

public class Main {
    public static void main(String[] args) {
        Child child = new Child();
        child.message();
        child.messageParent();
        child.messageChild();
    }
}`,
    expectedOutput: 'GrandParent Message\nParent Message\nChild Message',
    interviewTip: 'Don’t confuse multilevel inheritance (vertical chain) with multiple inheritance (multiple direct parents).',
    followUps: ['In what order do constructors run for `new Child()`?'],
  },
  {
    id: 'oops-q063',
    qNum: 63,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'Show how to call the superclass constructor from a subclass.',
    quickAnswer:
      'Invoke `super(...)` as the very first statement inside the subclass constructor to pass arguments or trigger the superclass constructor before subclass setup runs.',
    detailedExplanation:
      'When a parent class requires parameters (e.g., `Parent(String role)`) or performs essential setup in its constructor, `Child` must explicitly invoke `super(...)` on line 1 of its constructor. Calling `new Child()` then runs `Parent` constructor first, followed by `Child` constructor.',
    keyPoints: [
      '`super(...)` must be line 1 inside the subclass constructor.',
      'Required explicitly if the superclass lacks a no-arg constructor.',
      'Guarantees parent fields are initialized before child logic uses them.',
    ],
    codeSnippet: `class Parent {
    Parent() { System.out.println("Parent Constructor"); }
}
class Child extends Parent {
    Child() {
        super(); // call Parent constructor
        System.out.println("Child Constructor");
    }
}`,
    runnableCode: `class Parent {
    Parent() { System.out.println("Parent Constructor"); }
}
class Child extends Parent {
    Child() {
        super();
        System.out.println("Child Constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        new Child();
    }
}`,
    expectedOutput: 'Parent Constructor\nChild Constructor',
    interviewTip: 'Practice an example passing arguments like `super(name, id)` too, since that’s the #1 practical reason to write `super(...)` manually.',
    followUps: ['Can a subclass constructor call `this()` and `super()` together?'],
  },
  {
    id: 'oops-q064',
    qNum: 64,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Intermediate',
    question: 'Can we override a static method in Java? Explain with an example.',
    quickAnswer:
      'No. Static methods belong to the class, not the object instance, so they cannot be overridden. Declaring a static method with the same signature in a subclass is **method hiding**, resolved at compile time by reference type.',
    detailedExplanation:
      'True overriding uses runtime dynamic dispatch based on the actual heap object type. Because `static` methods use static binding (`invokestatic`) resolved at compile time from the *declared reference type*, writing `Parent p = new Child(); p.staticMethod();` prints `"Parent static"`—NOT `"Child static"`! Adding `@Override` on a subclass static method triggers a compile error.',
    keyPoints: [
      'Static methods cannot be overridden—only hidden.',
      '`Parent p = new Child(); p.staticMethod();` invokes `Parent.staticMethod()` because the reference type is `Parent`.',
      'You cannot hide a parent’s `static` method with an instance method, or override an instance method with a `static` method (both are compile errors).',
    ],
    codeSnippet: `class Parent {
    static void staticMethod() { System.out.println("Parent static"); }
}
class Child extends Parent {
    static void staticMethod() { System.out.println("Child static"); }
}

Parent p = new Child();
p.staticMethod(); // Prints: Parent static (method hiding, resolved at compile time)`,
    runnableCode: `class Parent {
    static void staticMethod() { System.out.println("Parent static"); }
}
class Child extends Parent {
    static void staticMethod() { System.out.println("Child static"); }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.staticMethod();
        Child.staticMethod();
    }
}`,
    expectedOutput: 'Parent static\nChild static',
    commonMistake: 'Predicting `Child static` when `Parent p = new Child(); p.staticMethod();` runs.',
    interviewTip: 'State the golden rule: instance methods follow the *Object* type; static methods (and fields) follow the *Reference* type.',
    followUps: ['What happens if a subclass defines an instance method with the same signature as a parent static method?'],
  },
  {
    id: 'oops-q065',
    qNum: 65,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Intermediate',
    question: 'What happens if a subclass defines a method with the same name but different parameters as the superclass?',
    quickAnswer:
      'That is **method overloading**, not overriding. Both methods coexist in the subclass and are resolved at compile time by argument signature.',
    detailedExplanation:
      'For overriding to occur, the method name AND parameter list must match identically (and putting `@Override` lets the compiler verify this). When `Child` declares `void display(String msg)` alongside `Parent`’s `void display()`, `Child` inherits `display()` and adds an overloaded `display(String)`. Note that `Parent p = new Child(); p.display("Hi");` will NOT compile unless `Parent` declares `display(String)`.',
    keyPoints: [
      'Different parameters = method overloading across the inheritance boundary.',
      'Subclass has access to *both* versions (`c.display()` and `c.display("Hello")`).',
      'Always use `@Override` to catch accidental signature mismatches at compile time.',
    ],
    codeSnippet: `class Parent {
    void display() { System.out.println("Parent display"); }
}
class Child extends Parent {
    void display(String msg) { System.out.println("Child display: " + msg); }
}

Child c = new Child();
c.display();        // Parent method
c.display("Hello"); // Child overloaded method`,
    runnableCode: `class Parent {
    void display() { System.out.println("Parent display"); }
}
class Child extends Parent {
    void display(String msg) { System.out.println("Child display: " + msg); }
}

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        c.display();
        c.display("Hello");
    }
}`,
    expectedOutput: 'Parent display\nChild display: Hello',
    commonMistake: 'Forgetting `@Override` and accidentally overloading `equals(MyClass)` instead of overriding `equals(Object)`!',
    interviewTip: 'Cite the classic real-world `equals(MyClass)` bug as why `@Override` should always be written.',
    followUps: ['Why did `c.equals(other)` fail to work in a `HashSet` when someone wrote `public boolean equals(Person p)`?'],
  },
  {
    id: 'oops-q066',
    qNum: 66,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Intermediate',
    question: 'Can a subclass access protected members of the superclass in another package?',
    quickAnswer:
      'Yes, ONLY through inheritance inside the subclass (on `this` or a subclass reference `childObj.data`), NOT via a plain superclass reference (`parentObj.data`) created outside the parent’s package.',
    detailedExplanation:
      'This is one of Java’s most misunderstood visibility rules! When `Child` (in `pkg2`) extends `Parent` (in `pkg1`), `Child` can access `protected int data` directly as an inherited member (`System.out.println(data)` or `child.data`). However, inside `pkg2`, `Child` CANNOT write `new Parent().data`—cross-package `protected` access requires the receiver expression’s static type to be `Child` (or a subtype of `Child`), preventing outsiders from poking arbitrary `Parent` instances.',
    keyPoints: [
      'Same package: any class can access `protected` members.',
      'Different package: subclass can access inherited `protected` members directly or via a subclass reference.',
      'Different package catch: `new Parent().protectedField` fails compilation inside `Child`!',
    ],
    codeSnippet: `// package pkg1;
public class Parent {
    protected int data = 100;
}

// package pkg2;
// import pkg1.Parent;
class Child extends Parent {
    void show() {
        System.out.println(data); // Allowed (inherited)
        // System.out.println(new Parent().data); // Compile Error across packages!
    }
}`,
    commonMistake: 'Thinking a subclass in another package can access `new Parent().protectedMember` on a raw `Parent` reference.',
    interviewTip: 'Stating that cross-package `protected` works through inheritance (`this.data` / `child.data`) but NOT via `new Parent().data` is an A+ senior answer.',
    followUps: ['What if a sibling subclass `Child2 extends Parent` in `pkg2` accesses a `Child1` object’s protected field?'],
  },
  {
    id: 'oops-q067',
    qNum: 67,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'Write an example demonstrating method overriding in Java.',
    quickAnswer:
      'Method overriding occurs when a subclass provides its own implementation for an inherited instance method with the same name and parameters; at runtime, `Parent p = new Child(); p.show();` executes `Child`’s version.',
    detailedExplanation:
      'In Java, non-static, non-final, non-private methods are polymorphic by default. Assigning `new Child()` to a `Parent` reference and invoking `p.show()` checks the actual Heap object type at runtime via dynamic method dispatch and executes `Child.show()`.',
    keyPoints: [
      'Same method name, exact same parameters, compatible return type.',
      'Use `@Override` so the compiler verifies the signature matches a parent method.',
      'Executes `Child`’s method at runtime even through a `Parent` reference.',
    ],
    codeSnippet: `class Parent {
    void show() { System.out.println("Parent show"); }
}

class Child extends Parent {
    @Override
    void show() { System.out.println("Child show"); }
}

Parent p = new Child();
p.show(); // Output: Child show`,
    runnableCode: `class Parent {
    void show() { System.out.println("Parent show"); }
}

class Child extends Parent {
    @Override
    void show() { System.out.println("Child show"); }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.show();
    }
}`,
    expectedOutput: 'Child show',
    interviewTip: 'Always demonstrate overriding using an upcast reference (`Parent p = new Child()`) rather than `Child c = new Child()`, because upcasting proves dynamic dispatch.',
    followUps: ['What happens if `Parent`’s `show()` throws `IOException` and `Child`’s `show()` wants to throw `Exception`?'],
  },
  {
    id: 'oops-q068',
    qNum: 68,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Intermediate',
    question: 'Explain what happens when a subclass hides a superclass field with the same name.',
    quickAnswer:
      'Field (variable) hiding occurs when a subclass declares a field with the same name as a superclass field. Fields NEVER override polymorphically—Java resolves which field is accessed purely by the **declared reference type** at compile time.',
    detailedExplanation:
      'Even if `Child` initializes `int x = 20` and `Parent` has `int x = 10`, a `Child` object in heap actually contains *two* separate `x` slots. Which `x` gets read depends strictly on the variable type at compile time: `c.x` returns `20`, while `Parent p = c; p.x` (or `((Parent) c).x`) returns `10`!',
    keyPoints: [
      'Fields are never polymorphic—there is no "variable overriding" in Java.',
      'Access is resolved at compile time using the reference variable’s declared type.',
      'Subclass can still reach the hidden parent field explicitly via `super.x`.',
    ],
    codeSnippet: `class Parent { int x = 10; }
class Child extends Parent { int x = 20; }

Child c = new Child();
System.out.println(c.x);           // 20 (Child ref)
System.out.println(((Parent)c).x); // 10 (Parent ref)`,
    runnableCode: `class Parent { int x = 10; }
class Child extends Parent { int x = 20; }

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        Parent p = c;
        System.out.println("c.x = " + c.x);
        System.out.println("p.x = " + p.x);
        System.out.println("((Parent)c).x = " + ((Parent) c).x);
    }
}`,
    expectedOutput: 'c.x = 20\np.x = 10\n((Parent)c).x = 10',
    commonMistake: 'Predicting `20` for `Parent p = new Child(); System.out.println(p.x);` by confusing fields with overridden methods.',
    interviewTip: 'Remember: "Methods resolve by object (runtime); fields and static methods resolve by reference (compile time)."',
    followUps: ['Does field hiding still apply even if the two fields have different data types (e.g., `int x` vs `String x`)?'],
  },
  {
    id: 'oops-q069',
    qNum: 69,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'How do you prevent a class from being subclassed?',
    quickAnswer:
      'Declare the class with the `final` keyword (`final class Parent {}`), or (as a softer internal restriction) make all its constructors `private` (so only nested or factory classes can construct it).',
    detailedExplanation:
      'Marking a class `final` instructs `javac` to reject any `extends` declaration inheriting from it. Standard JDK classes like `String`, `Integer`, `LocalDate`, and `Math` are `final` specifically to preserve immutability, security guarantees, and JVM optimizations. Alternatively, Java 17 introduced `sealed` classes (`sealed class Shape permits Circle, Rect`) when you want a *controlled* fixed set of permitted subclasses rather than zero.',
    keyPoints: [
      '`final class Parent {}` makes any `extends Parent` a compile-time error.',
      'Protects immutability and security invariants (why `java.lang.String` is `final`).',
      'Private constructors also prevent external subclassing; Java 17 `sealed` classes allow restricting to an explicit `permits` list.',
    ],
    codeSnippet: `final class Parent {}
// class Child extends Parent {} // Compile-time Error!`,
    interviewTip: 'Bonus points: cite `String` + mention Java 17 `sealed` classes when you want bounded inheritance instead of total prohibition.',
    followUps: ['What happens if you make an abstract class `final`?'],
  },
  {
    id: 'oops-q070',
    qNum: 70,
    stageId: 'stage3-inheritance',
    subsection: 'B. Implementation / Coding Questions – Inheritance',
    difficulty: 'Beginner',
    question: 'Give a real-world example where inheritance improves code reuse and maintainability.',
    quickAnswer:
      'A `Vehicle` superclass defining `start()`, `stop()`, and `fuelType`, extended by `Car`, `Bike`, and `Bus`—eliminating duplicate code while letting arrays/lists treat `Vehicle[]` polymorphically.',
    detailedExplanation:
      'Instead of repeating ignition and fuel tracking across every vehicle class, `Vehicle` holds the shared state and base lifecycle methods once. Each subclass inherits them automatically, overrides `start()` where behavior differs (e.g., kick-start vs push-button), and caller loops iterate over `Vehicle[]` uniformly without `if/else instanceof` chains.',
    keyPoints: [
      'Shared methods (`start`, `stop`) written once in `Vehicle` -> Code Reuse.',
      'Adding `ElectricScooter extends Vehicle` requires zero edits to existing caller loops -> Maintainability.',
      '`for (Vehicle v : vehicles) v.start();` -> Clean Polymorphism.',
    ],
    codeSnippet: `Vehicle[] vehicles = { new Car(), new Bike(), new Bus() };
for (Vehicle v : vehicles) {
    v.start();
}`,
    runnableCode: `class Vehicle {
    void start() { System.out.println("Vehicle starting"); }
}
class Car extends Vehicle {
    @Override void start() { System.out.println("Car ignition start"); }
}
class Bike extends Vehicle {
    @Override void start() { System.out.println("Bike self-start"); }
}
class Bus extends Vehicle {
    @Override void start() { System.out.println("Bus diesel start"); }
}

public class Main {
    public static void main(String[] args) {
        Vehicle[] vehicles = { new Car(), new Bike(), new Bus() };
        for (Vehicle v : vehicles) {
            v.start();
        }
    }
}`,
    expectedOutput: 'Car ignition start\nBike self-start\nBus diesel start',
    interviewTip: 'Show all three benefits in one example: Reuse (`stop()`), Extensibility (`Bus` added cleanly), and Polymorphism (`Vehicle[]` loop).',
    followUps: ['How would an `Electric` capability cross-cut `Car` and `Bike` without forcing all `Vehicle`s to be electric?'],
  },

  // =========================================================================
  // STAGE 4: POLYMORPHISM (Q71–Q90)
  // =========================================================================
  {
    id: 'oops-q071',
    qNum: 71,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'What is polymorphism in Java?',
    quickAnswer:
      'Polymorphism ("many forms") allows a single interface, parent reference, or method name to take multiple forms and exhibit distinct behaviors depending on parameters or actual runtime object type.',
    detailedExplanation:
      'In Java OOP, polymorphism lets callers write uniform code against a general abstraction (`Animal a`) while different concrete objects (`Dog`, `Cat`) respond in their own specialized way (`Bark`, `Meow`). It manifests in two forms: compile-time polymorphism (method overloading) and runtime polymorphism (method overriding via dynamic dispatch).',
    keyPoints: [
      'Literally "many forms"—one common reference/method signature handles multiple implementations.',
      'Enables open, extensible code: add new subtypes without touching client logic.',
      'Core driver behind loosely coupled architectures and Design Patterns (Strategy, Factory, Observer).',
    ],
    codeSnippet: `class Animal { void sound() { System.out.println("Some sound"); } }
class Dog extends Animal { void sound() { System.out.println("Bark"); } }
class Cat extends Animal { void sound() { System.out.println("Meow"); } }

Animal a1 = new Dog();
Animal a2 = new Cat();
a1.sound(); // Bark
a2.sound(); // Meow`,
    runnableCode: `class Animal { void sound() { System.out.println("Some sound"); } }
class Dog extends Animal { @Override void sound() { System.out.println("Bark"); } }
class Cat extends Animal { @Override void sound() { System.out.println("Meow"); } }

public class Main {
    public static void main(String[] args) {
        Animal a1 = new Dog();
        Animal a2 = new Cat();
        a1.sound();
        a2.sound();
    }
}`,
    expectedOutput: 'Bark\nMeow',
    interviewTip: 'Always define the Greek meaning ("many forms") plus give a quick 3-line `Animal a = new Dog()` example.',
    followUps: ['Is method overloading considered true polymorphism by all OOP purists, or ad-hoc polymorphism?'],
  },
  {
    id: 'oops-q072',
    qNum: 72,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'Why is polymorphism important in OOP?',
    quickAnswer:
      'Polymorphism reduces code complexity and `if/switch` clutter, boosts flexibility/extensibility (Open-Closed Principle), supports dynamic runtime behavior, and encourages loose coupling via interfaces/abstract types.',
    detailedExplanation:
      'Without polymorphism, a billing engine would rely on fragile `if (type == CARD) ... else if (type == UPI) ...` branches everywhere. With polymorphism, every payment channel implements `Payment.pay(amount)`. Adding Crypto or Apple Pay tomorrow requires creating one new class without modifying any existing checkout service code.',
    keyPoints: [
      'Reduces complexity: eliminates branching over object types.',
      'Enhances extensibility (Open-Closed Principle): plug in new classes without editing callers.',
      'Enables dynamic runtime behavior swap (e.g., Strategy pattern).',
      'Encourages loose coupling: depend on interfaces/abstractions, not concrete classes.',
    ],
    interviewTip: 'Connect polymorphism directly to eliminating `if/else instanceof` chains and enabling Dependency Injection.',
    followUps: ['How does Spring Dependency Injection leverage runtime polymorphism?'],
  },
  {
    id: 'oops-q073',
    qNum: 73,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'What are the two types of polymorphism in Java?',
    quickAnswer:
      'Java supports (1) Compile-time (Static) Polymorphism—resolved by `javac` using method overloading, and (2) Runtime (Dynamic) Polymorphism—resolved by the JVM via method overriding.',
    detailedExplanation:
      'Unlike C++, Java does not support user-defined operator overloading (though `+` is overloaded internally for numeric addition vs `String` concatenation). Therefore, compile-time polymorphism in Java primarily means **method overloading** (and constructor overloading), while runtime polymorphism means **method overriding** on inheritance hierarchies.',
    keyPoints: [
      'Compile-time (Static / Early Binding) -> Method & Constructor Overloading.',
      'Runtime (Dynamic / Late Binding) -> Method Overriding.',
      'Java intentionally omits user-defined operator overloading (`+` for Strings is compiler sugar).',
    ],
    interviewTip: 'Mention Java doesn’t allow custom operator overloading unlike C++, focusing purely on overloading vs overriding.',
    followUps: ['Why did Java exclude user-defined operator overloading?'],
  },
  {
    id: 'oops-q074',
    qNum: 74,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'What is compile-time (static) polymorphism?',
    quickAnswer:
      'Compile-time polymorphism occurs when the compiler decides which exact method implementation to invoke during compilation, achieved in Java through method (and constructor) overloading.',
    detailedExplanation:
      'When `Calculator` defines `add(int, int)` and `add(double, double)`, `javac` inspects the argument types at the call site (`calc.add(2, 3)` vs `calc.add(2.5, 3.5)`) and binds the exact method descriptor into bytecode statically. No runtime lookup is needed.',
    keyPoints: [
      'Binding happens completely at compile time based on parameter list.',
      'Zero runtime dispatch overhead.',
      'Changing only the return type is NOT sufficient for overloading.',
    ],
    codeSnippet: `class Calculator {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
}

Calculator calc = new Calculator();
System.out.println(calc.add(2, 3));     // int version -> 5
System.out.println(calc.add(2.5, 3.5)); // double version -> 6.0`,
    runnableCode: `class Calculator {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
}

public class Main {
    public static void main(String[] args) {
        Calculator calc = new Calculator();
        System.out.println(calc.add(2, 3));
        System.out.println(calc.add(2.5, 3.5));
    }
}`,
    expectedOutput: '5\n6.0',
    interviewTip: 'Know the resolution order for overloading with widening, boxing, and varargs (`exact -> widening -> boxing -> varargs`)!',
    followUps: ['What happens if `calc.add(2, 3.5)` is called with an `int` and a `double`?'],
  },
  {
    id: 'oops-q075',
    qNum: 75,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'What is runtime (dynamic) polymorphism?',
    quickAnswer:
      'Runtime polymorphism occurs when the JVM decides which overridden method body to execute at runtime based on the actual object created on the Heap, even when accessed through a superclass or interface reference.',
    detailedExplanation:
      'When you write `Animal a = new Dog(); a.sound();`, the compiler only verifies that `Animal` declares `sound()`. At runtime, the JVM follows the object header’s klass pointer to `Dog`’s vtable (virtual method table) and dispatches `Dog.sound()`. If `a` is later reassigned to `new Cat()`, the same `a.sound()` call dynamically executes `Cat.sound()`.',
    keyPoints: [
      'Requires inheritance/interface implementation AND method overriding.',
      'Upcasting: `Parent ref = new Child()`.',
      'Compiler checks method signature on reference type; JVM picks implementation from actual Heap object type.',
    ],
    codeSnippet: `class Animal { void sound() { System.out.println("Some sound"); } }
class Dog extends Animal { void sound() { System.out.println("Bark"); } }

Animal a = new Dog();
a.sound(); // JVM invokes Dog's sound() -> Bark`,
    runnableCode: `class Animal { void sound() { System.out.println("Some sound"); } }
class Dog extends Animal { @Override void sound() { System.out.println("Bark"); } }

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        a.sound();
    }
}`,
    expectedOutput: 'Bark',
    interviewTip: 'Pair "compile-time checks reference type" vs "runtime checks actual object type" clearly.',
    followUps: ['What happens if `Dog` has an extra method `wagTail()` and you call `a.wagTail()`?'],
  },
  {
    id: 'oops-q076',
    qNum: 76,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'How does method overloading achieve compile-time polymorphism?',
    quickAnswer:
      'By declaring multiple methods sharing the same name with different parameter counts, types, or order, enabling `javac` to select the exact target method statically from argument types at compile time.',
    detailedExplanation:
      'In `Printer`, `print(int a)` and `print(String s)` generate distinct method descriptors in bytecode (`print(I)V` and `print(Ljava/lang/String;)V`). At each call site (`p.print(5)` vs `p.print("Hi")`), the compiler resolves the exact descriptor immediately.',
    keyPoints: [
      'Same method name + distinct parameter signature (number, data types, or parameter order).',
      'Compiler binds each call to an unambiguous bytecode descriptor before execution.',
    ],
    codeSnippet: `class Printer {
    void print(int a) { System.out.println("Int: " + a); }
    void print(String s) { System.out.println("String: " + s); }
}

Printer p = new Printer();
p.print(5);    // calls print(int)
p.print("Hi"); // calls print(String)`,
    runnableCode: `class Printer {
    void print(int a) { System.out.println("Int: " + a); }
    void print(String s) { System.out.println("String: " + s); }
}

public class Main {
    public static void main(String[] args) {
        Printer p = new Printer();
        p.print(5);
        p.print("Hi");
    }
}`,
    expectedOutput: 'Int: 5\nString: Hi',
    interviewTip: 'Mention a famous JDK example of overloading: `System.out.println(...)` has 10 overloaded versions for primitives, `char[]`, `String`, and `Object`.',
    followUps: ['Can `main` method be overloaded in Java? (Yes, though JVM only starts at `main(String[] args)`).'],
  },
  {
    id: 'oops-q077',
    qNum: 77,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'How does method overriding achieve runtime polymorphism?',
    quickAnswer:
      'When a subclass redefines a superclass’s instance method with the same signature and a parent reference points to a subclass object (`Vehicle v = new Car()`), the JVM resolves `v.start()` dynamically at runtime to `Car`’s version.',
    detailedExplanation:
      'At compile time, `javac` encodes `invokevirtual Vehicle.start()V`. When `v.start()` executes at runtime, the JVM inspects the actual class of the `v` instance (`Car`), looks up `start()V` in `Car`’s virtual dispatch table, and executes `Car.start()`. If `v` later refers to a `Bike`, the exact same instruction runs `Bike.start()`.',
    keyPoints: [
      'Same method signature in parent and child class.',
      'Upcast reference `Vehicle v = new Car();` decouples caller from concrete class.',
      'JVM inspects the actual runtime object (`Car`) to invoke the subclass override.',
    ],
    codeSnippet: `class Vehicle { void start() { System.out.println("Vehicle starting"); } }
class Car extends Vehicle {
    @Override
    void start() { System.out.println("Car starting"); }
}

Vehicle v = new Car();
v.start(); // Car starting`,
    runnableCode: `class Vehicle { void start() { System.out.println("Vehicle starting"); } }
class Car extends Vehicle {
    @Override void start() { System.out.println("Car starting"); }
}

public class Main {
    public static void main(String[] args) {
        Vehicle v = new Car();
        v.start();
    }
}`,
    expectedOutput: 'Car starting',
    interviewTip: 'Highlight `@Override`—without it, a small typo creates a brand-new method instead of overriding.',
    followUps: ['Why does `invokevirtual` inspect the object’s class instead of the reference type?'],
  },
  {
    id: 'oops-q078',
    qNum: 78,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'Can constructors be overloaded? Is it polymorphism?',
    quickAnswer:
      'Yes! Constructors can be overloaded with different parameter lists, and yes—it is a form of **compile-time (static) polymorphism**, never runtime polymorphism.',
    detailedExplanation:
      'Whenever you write multiple `Person` constructors (`Person()`, `Person(String name)`), `javac` resolves which constructor `<init>` to invoke at compile time based on arguments passed to `new`. Constructors cannot be inherited or overridden, so they never participate in runtime polymorphism.',
    keyPoints: [
      'Constructor overloading = compile-time polymorphism.',
      'Compiler resolves constructor choice statically from arguments.',
      'Constructors CANNOT participate in runtime polymorphism (not inherited, cannot be overridden).',
    ],
    codeSnippet: `class Person {
    Person() { System.out.println("Default constructor"); }
    Person(String name) { System.out.println("Constructor with name: " + name); }
}`,
    runnableCode: `class Person {
    Person() { System.out.println("Default constructor"); }
    Person(String name) { System.out.println("Constructor with name: " + name); }
}

public class Main {
    public static void main(String[] args) {
        new Person();
        new Person("Kiran");
    }
}`,
    expectedOutput: 'Default constructor\nConstructor with name: Kiran',
    interviewTip: 'Keep the distinction crystal clear: overloaded constructors = compile-time polymorphism; overridden = impossible.',
    followUps: ['Why do frameworks sometimes use static factory methods instead of overloaded constructors?'],
  },
  {
    id: 'oops-q079',
    qNum: 79,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'Can private methods be overridden? Why or why not?',
    quickAnswer:
      'No. `private` methods are strictly invisible outside their declaring class and are bound statically at compile time (`invokespecial`). Writing a same-named private method in a subclass creates an unrelated brand-new method.',
    detailedExplanation:
      'Because `Child` cannot even see `Parent.private void show()`, `Child` cannot override it. In fact, `Parent p = new Child();` calling `show()` inside `Parent` ALWAYS executes `Parent.show()`, never `Child.show()`. Adding `@Override` on `Child.show()` immediately causes a compile error.',
    keyPoints: [
      '`private` methods are invisible to subclasses and statically bound at compile time.',
      'Declaring the same signature in `Child` defines an independent private method—not an override.',
      'Putting `@Override` triggers a compile error.',
    ],
    codeSnippet: `class Parent {
    private void show() { System.out.println("Parent show"); }
    void callShow() { show(); }
}

class Child extends Parent {
    // @Override -> would fail compilation!
    private void show() { System.out.println("Child show"); }
}`,
    runnableCode: `class Parent {
    private void show() { System.out.println("Parent show"); }
    void callShow() { show(); }
}

class Child extends Parent {
    private void show() { System.out.println("Child show"); }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.callShow(); // Calls Parent's private show()!
    }
}`,
    expectedOutput: 'Parent show',
    commonMistake: 'Thinking `p.callShow()` prints `"Child show"` when `p` holds a `new Child()`.',
    interviewTip: 'Use the `callShow()` wrapper test to prove `private` methods use static binding (`invokespecial`), not dynamic dispatch.',
    followUps: ['What about package-private (default) parent methods overridden in a subclass in a *different* package? (Cannot override across packages either!).'],
  },
  {
    id: 'oops-q080',
    qNum: 80,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'What is a covariant return type in method overriding?',
    quickAnswer:
      'Introduced in Java 5, a covariant return type lets an overriding method in a subclass declare a return type that is a **subtype** of the return type declared by the parent method (applies to reference types, NOT primitives).',
    detailedExplanation:
      'If `Parent.getAnimal()` returns `Animal`, `Child.getAnimal()` can legally declare `Dog` as its return type (since `Dog extends Animal`). Why is this type-safe? Because callers holding `Parent p` expect an `Animal`, and a `Dog` IS-A `Animal`! Meanwhile, callers holding a `Child c` directly receive a `Dog` without ugly manual downcasting. Note: covariance applies ONLY to object/array return types—never primitives (`int` cannot be covariantly replaced by `byte` or `long`).',
    keyPoints: [
      'Subclass override can return a narrower subtype of the parent method’s return type.',
      'Eliminates unnecessary casts when working directly with the subclass.',
      'Works ONLY for non-primitive reference types (does NOT work for `int`/`double` or `Integer` vs `int`).',
    ],
    codeSnippet: `class Animal {}
class Dog extends Animal {}

class Parent {
    Animal getAnimal() { return new Animal(); }
}

class Child extends Parent {
    @Override
    Dog getAnimal() { return new Dog(); } // covariant return type
}`,
    runnableCode: `class Animal { String kind() { return "Animal"; } }
class Dog extends Animal { @Override String kind() { return "Dog"; } }

class Parent {
    Animal getAnimal() { return new Animal(); }
}
class Child extends Parent {
    @Override
    Dog getAnimal() { return new Dog(); }
}

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
        Dog d = c.getAnimal(); // No cast required!
        System.out.println("Returned: " + d.kind());
    }
}`,
    expectedOutput: 'Returned: Dog',
    commonMistake: 'Thinking `long` is covariant with `int` (primitive widening is NOT covariant return typing!).',
    interviewTip: 'Mention `Object.clone()` overriding or Builder inheritance (`ChildBuilder build()` / `self()`) as practical uses of covariant returns.',
    followUps: ['Does covariant return type apply to parameters (contravariance) in Java overriding? (No—parameter types must match exactly).'],
  },
  {
    id: 'oops-q081',
    qNum: 81,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'What is the difference between method overloading and method overriding?',
    quickAnswer:
      'Method overloading defines multiple methods with the same name and *different parameters* (resolved at compile time); method overriding redefines an inherited method with the *same name and parameters* in a subclass (resolved at runtime).',
    detailedExplanation:
      'Overloading expands convenience on the *same* class or a subclass by varying inputs (`add(int,int)` vs `add(double,double)`), ignoring return types/modifiers/exceptions. Overriding specializes inherited behavior in a subclass with strict contractual rules: identical parameters, same or covariant return type, equal or *broader* access modifier, and no broader checked exceptions.',
    keyPoints: [
      'Overloading = same name, different params, compile-time binding, any return/modifier/exception.',
      'Overriding = same name & params, runtime binding, covariant return, cannot narrow visibility or throw broader checked exceptions.',
    ],
    comparisonTable: {
      caption: 'Method Overloading vs Method Overriding',
      headers: ['Feature', 'Method Overloading', 'Method Overriding'],
      rows: [
        ['Definition', 'Same method name with different parameters in same class (or subclass)', 'Subclass provides a new implementation of a superclass method'],
        ['Polymorphism', 'Compile-time (static)', 'Runtime (dynamic)'],
        ['Parameters', 'Must be different (number, type, or order)', 'Must be identical (name & parameter types)'],
        ['Return Type', 'Can vary freely (if params differ)', 'Must be same or covariant return type'],
        ['Access Modifier', 'Any access modifier', 'Cannot reduce visibility (can widen, e.g., protected -> public)'],
        ['Checked Exceptions', 'Can throw any exception', 'Cannot throw newer or broader checked exceptions than superclass'],
      ],
    },
    codeSnippet: `// Overloading
class Calculator {
    int add(int a, int b) { return a + b; }
    double add(double a, double b) { return a + b; }
}

// Overriding
class Animal { void sound() { System.out.println("Some sound"); } }
class Dog extends Animal {
    @Override void sound() { System.out.println("Bark"); }
}`,
    interviewTip: 'Never forget the two classic overriding rules interviewers probe: visibility cannot shrink, and checked exceptions cannot widen.',
    followUps: ['What about *unchecked* (`RuntimeException`) exceptions in overridden methods? (Allowed freely!).'],
  },
  {
    id: 'oops-q082',
    qNum: 82,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'Can private, final, or static methods be overridden? Why or why not?',
    quickAnswer:
      'No—none of the three can be overridden: `private` methods aren’t visible to subclasses, `final` methods explicitly forbid overriding, and `static` methods belong to the class (causing compile-time method hiding instead).',
    detailedExplanation:
      '1) `private`: not inherited/visible in subclasses (`invokespecial` static binding).\n2) `final`: explicitly locked against subclass modification (`javac` rejects any subclass override attempt with a compile error).\n3) `static`: class-level binding (`invokestatic`); writing a matching static method in a subclass creates **method hiding**, not dynamic overriding.',
    keyPoints: [
      '`private` -> Cannot be overridden (not visible to subclass; same name creates an unrelated method).',
      '`final` -> Cannot be overridden (compile-time error if subclass redeclares same signature).',
      '`static` -> Cannot be overridden (redeclaring creates compile-time method hiding).',
    ],
    codeSnippet: `class Parent {
    private void privateMethod() {}
    final void finalMethod() {}
    static void staticMethod() {}
}
class Child extends Parent {
    // finalMethod() -> Compile error!
    // staticMethod() -> Method hiding (if also static), NOT overriding
    // privateMethod() -> Brand new unrelated private method
}`,
    commonMistake: 'Saying "Yes, `static` methods can be overridden if you remove `static`" (compile error!) or thinking a same-name `private` method overrides.',
    interviewTip: 'Give the distinct *why* for each of the three keywords (`private` = visibility, `final` = immutability/lock, `static` = class binding).',
    followUps: ['Why do `private` methods implicitly behave like `final` methods?'],
  },
  {
    id: 'oops-q083',
    qNum: 83,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'What is the difference between compile-time and runtime polymorphism in terms of method binding?',
    quickAnswer:
      'Compile-time polymorphism uses **Early (Static) Binding**, where `javac` binds the exact method at compile time; runtime polymorphism uses **Late (Dynamic) Binding**, where the JVM resolves the overridden method at runtime based on actual object type.',
    detailedExplanation:
      'In **Early Binding** (`static`, `private`, `final` methods, plus overloaded signatures), the call target is completely known before the program starts, allowing fast direct invocation and easy JIT inlining. In **Late Binding** (overridden instance methods), the compiler records a virtual call (`invokevirtual`) against the reference type and defers picking the concrete target until the JVM reads the actual Heap object’s class at runtime.',
    keyPoints: [
      'Early / Static Binding -> Resolved by compiler; covers overloading, `static`, `private`, `final`.',
      'Late / Dynamic Binding -> Resolved by JVM at runtime; covers overridden instance methods.',
    ],
    codeSnippet: `Animal a = new Dog(); // Reference: Animal, Runtime Object: Dog
a.sound();            // Late binding: JVM calls Dog.sound() at runtime`,
    interviewTip: 'Mention JIT devirtualization: modern HotSpot JIT can optimistically inline late-bound calls if only one subclass is loaded!',
    followUps: ['Which bytecode instructions correspond to static vs dynamic method calls in Java (`invokestatic`/`invokespecial` vs `invokevirtual`/`invokeinterface`)?'],
  },
  {
    id: 'oops-q084',
    qNum: 84,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'How does Java resolve which method to call at runtime in case of overriding?',
    quickAnswer:
      'Java uses **Dynamic Method Dispatch**: `javac` validates the method signature on the compile-time reference type, and at runtime the JVM inspects the actual Heap object’s class (via its vtable) to invoke the most specific subclass override.',
    detailedExplanation:
      'Two distinct checks happen:\n1) **Compile time**: `javac` checks `Animal` (the declared type of `a`) to ensure `sound()` exists and is accessible.\n2) **Runtime**: When `a.sound()` runs, the JVM follows `a`’s pointer to the Heap object (`Dog`), checks `Dog`’s method table (vtable) for `sound()`, and invokes `Dog.sound()` (falling back up to `Parent` if `Dog` didn’t override it).',
    keyPoints: [
      'Reference type governs compile-time visibility (which methods you are *allowed* to call).',
      'Actual Heap object type governs runtime execution (which override implementation *runs*).',
      'Backed internally by per-class Virtual Method Tables (vtables) in JVM Metaspace.',
    ],
    codeSnippet: `Animal a = new Dog(); // Reference type: Animal | Actual object: Dog
a.sound();            // Reference allows call; JVM runs Dog.sound()`,
    commonMistake: 'Assuming runtime dispatch checks argument runtime types too—argument overload selection happens ONLY at compile time (Java has single dispatch, not multi-dispatch).',
    interviewTip: 'Know that Java is *single-dispatch*: only the receiver (`this` object) is dispatched dynamically at runtime; method parameters are resolved statically!',
    followUps: ['If `overloaded(Animal a)` and `overloaded(Dog d)` exist, and you pass `Animal ref = new Dog()`, which overload runs? (Answer: `overloaded(Animal)`!).'],
  },
  {
    id: 'oops-q085',
    qNum: 85,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'Can constructors participate in runtime polymorphism? Why or why not?',
    quickAnswer:
      'No. Constructors are never inherited, cannot be overridden, and are tied to the exact class being instantiated via `new`—so dynamic method dispatch never applies to them.',
    detailedExplanation:
      'Runtime polymorphism requires overriding an inherited method on an already-polymorphic reference (`Parent p = new Child()`). Because constructors exist exclusively to construct a concrete class named after `new ClassName()`, the compiler statically knows the exact `<init>` method at compile time (`invokespecial`). Note, however, that if a constructor carelessly calls an overridable instance method, *that method* dispatches dynamically to the child before child fields initialize!',
    keyPoints: [
      'Constructors belong strictly to their declaring class and are never inherited.',
      'Only instance methods participate in dynamic method dispatch (`invokevirtual`).',
      'Constructors cannot be overridden (they can only be overloaded statically).',
    ],
    interviewTip: 'Give the clean 3-point reason: not inherited, cannot be overridden, bound statically at `new`.',
    followUps: ['Why is it dangerous to invoke a non-final instance method from inside a superclass constructor?'],
  },
  {
    id: 'oops-q086',
    qNum: 86,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'What is dynamic method dispatch in Java, and how is it related to polymorphism?',
    quickAnswer:
      'Dynamic Method Dispatch (DMD) is the JVM runtime mechanism that resolves a call to an overridden method dynamically based on the actual object rather than the reference type—it is the engine that powers runtime polymorphism.',
    detailedExplanation:
      'Whenever an upcast reference (`Animal a = new Dog()`) calls an overridden method (`a.sound()`), Dynamic Method Dispatch selects `Dog.sound()` at runtime. Because this selection waits until runtime, collections like `List<Shape>` or `Payment[]` can iterate uniformly and execute each object’s unique overridden behavior seamlessly.',
    keyPoints: [
      'DMD = runtime resolution of overridden methods via the actual object.',
      'Direct implementation mechanism behind Runtime Polymorphism.',
      'Reference type controls compile-time interface; runtime object determines method body.',
    ],
    codeSnippet: `class Animal { void sound() { System.out.println("Animal"); } }
class Dog extends Animal { @Override void sound() { System.out.println("Dog"); } }

Animal a = new Dog();
a.sound(); // DMD executes Dog.sound()`,
    interviewTip: 'Summarize DMD in one crisp line: "Reference = visible contract; Object = runtime execution."',
    followUps: ['How does the JVM achieve O(1) method lookup for `invokevirtual` vs `invokeinterface`?'],
  },
  {
    id: 'oops-q087',
    qNum: 87,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'How does polymorphism improve code maintainability and flexibility in large applications?',
    quickAnswer:
      'Polymorphism decouples callers from concrete classes (`Payment p = new UPI(); p.pay(1000)`), letting teams plug in new implementations without modifying existing business workflows.',
    detailedExplanation:
      'In a real payment platform, checkout code only needs to know `interface Payment { void pay(double amount); }`. Whether the user pays with `CreditCard`, `UPI`, or a future `CryptoWallet`, checkout invokes `payment.pay(total)` uniformly. Adding new payment rails requires zero edits to the core checkout class, upholding the Open-Closed and Dependency Inversion principles.',
    keyPoints: [
      'Decouples business logic from concrete implementation classes.',
      'Easy to extend: drop in new `Payment` subclasses without modifying checkout code.',
      'Eliminates brittle type-switching logic and duplicates across modules.',
      'Enables swapping implementations dynamically at runtime or via config/DI.',
    ],
    codeSnippet: `interface Payment { void pay(double amount); }

class CreditCard implements Payment {
    public void pay(double amt) { System.out.println("Paid via card: " + amt); }
}
class UPI implements Payment {
    public void pay(double amt) { System.out.println("Paid via UPI: " + amt); }
}

Payment p = new UPI();
p.pay(1000); // Runtime decides UPI.pay()`,
    runnableCode: `interface Payment { void pay(double amount); }

class CreditCard implements Payment {
    public void pay(double amt) { System.out.println("Paid via card: " + amt); }
}
class UPI implements Payment {
    public void pay(double amt) { System.out.println("Paid via UPI: " + amt); }
}

public class Main {
    static void checkout(Payment p, double amount) {
        p.pay(amount);
    }
    public static void main(String[] args) {
        checkout(new UPI(), 1000);
        checkout(new CreditCard(), 2500);
    }
}`,
    expectedOutput: 'Paid via UPI: 1000.0\nPaid via card: 2500.0',
    interviewTip: 'Use this `Payment` Strategy example in system design / LLD interviews—it is clean, idiomatic, and universally understood.',
    followUps: ['Which GoF design pattern is `Payment` + `UPI`/`CreditCard` an example of? (Strategy Pattern).'],
  },
  {
    id: 'oops-q088',
    qNum: 88,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'What is the difference between polymorphism in Java and C++?',
    quickAnswer:
      'In Java, all non-static, non-final, non-private instance methods are **virtual by default** (automatically supporting runtime polymorphism) and multiple inheritance uses interfaces; in C++, methods are non-virtual unless marked `virtual`, and classes allow multiple inheritance + operator overloading.',
    detailedExplanation:
      'Java intentionally simplifies polymorphism by removing manual `virtual` annotations, pointer slicing subtleties, and custom operator overloading. In C++, calling an overridden method through a base pointer invokes the *base* method unless the base method was declared `virtual`—a frequent source of C++ bugs that Java prevents completely.',
    keyPoints: [
      'Virtual methods: default in Java vs opt-in (`virtual`) in C++.',
      'Multiple inheritance: interfaces only in Java vs full class multiple inheritance in C++ (diamond solved via `virtual` base inheritance).',
      'Operator overloading: unsupported for custom types in Java vs widely supported in C++.',
    ],
    comparisonTable: {
      caption: 'Polymorphism: Java vs C++',
      headers: ['Feature', 'Java', 'C++'],
      rows: [
        ['Method Binding', 'Compile-time & Runtime', 'Compile-time & Runtime'],
        ['Virtual Keyword', 'Not needed (non-final instance methods are virtual by default)', 'Required (`virtual`) to enable runtime polymorphism'],
        ['Static Methods', 'Cannot be overridden (method hiding)', 'Cannot be virtual; hides base method'],
        ['Multiple Inheritance', 'Not allowed for classes; interfaces only', 'Allowed for classes (requires care for diamond problem)'],
        ['Operator Overloading', 'Not user-definable (`+` for String only)', 'Supported for user-defined types'],
      ],
    },
    interviewTip: 'The standout talking point is "Java instance methods are virtual by default, whereas C++ methods require explicit `virtual`."',
    followUps: ['Can you opt *out* of virtual dispatch in Java on a method? (Yes—mark it `final`, `private`, or `static`).'],
  },
  {
    id: 'oops-q089',
    qNum: 89,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Intermediate',
    question: 'Can you override a superclass method and change its access modifier? What are the rules?',
    quickAnswer:
      'Yes, you can **increase** visibility (e.g., `protected` -> `public`, or package-private -> `protected`/`public`), but you can NEVER **reduce** visibility (e.g., `public` -> `protected` fails compilation).',
    detailedExplanation:
      'This rule preserves Liskov Substitution: if callers holding `Parent p` are promised `p.show()` is `public` (or `protected`), any `Child` object substituting for `Parent` MUST be at least as accessible. Widening visibility guarantees `Parent` contracts remain satisfied while giving `Child` callers broader access.',
    keyPoints: [
      'Allowed: widen visibility (`default` -> `protected` -> `public`).',
      'Forbidden: shrink visibility (`public` -> `protected`/`default`/`private` is a compile-time error).',
      '`public` parent method MUST stay `public` in subclass.',
      '`private` methods are not inherited, so changing them isn’t overriding.',
    ],
    codeSnippet: `class Parent { protected void show() {} }
class Child extends Parent {
    @Override
    public void show() {} // Valid: protected -> public (widened)
    // private void show() {} // Compile Error: cannot assign weaker access!
}`,
    commonMistake: 'Trying to override an `interface` method without writing `public`—since all interface methods are implicitly `public`, subclass implementations must declare `public`!',
    interviewTip: 'Remember the hierarchy: `private < default < protected < public`—overriding can only stay equal or move right!',
    followUps: ['Why do people often forget `public` when implementing an interface method?'],
  },
  {
    id: 'oops-q090',
    qNum: 90,
    stageId: 'stage4-polymorphism',
    subsection: 'Compile-Time & Runtime Polymorphism',
    difficulty: 'Beginner',
    question: 'Give a real-world analogy to explain polymorphism in Java.',
    quickAnswer:
      'A universal remote control: pressing the exact same "Power" button triggers completely different internal actions depending on which actual device (TV, AC, or Fan) receives the signal.',
    detailedExplanation:
      'The universal remote plays the role of the **superclass/interface reference** (`RemoteControl`), and the TV, AC, and Fan are **concrete subclass objects** (`TV`, `AC`, `Fan`). Pressing `powerButton()` sends one identical command, while dynamic method dispatch picks the specific device behavior at runtime (TV turns on screen, AC starts compressor, Fan spins blades).',
    keyPoints: [
      'Remote button interface (`Power`) = superclass/interface reference.',
      'TV / AC / Fan = actual Heap subclass objects.',
      'Different physical response to the same command = runtime polymorphism.',
    ],
    realWorldAnalogy: 'Universal Remote Control (or a USB-C port / "Draw" button in a design app handling Circle, Square, Triangle).',
    interviewTip: 'Map every piece of the analogy directly back to code terms (Reference vs Object vs Dynamic Dispatch).',
    followUps: ['How would you express the Remote Control analogy in Java interfaces?'],
  },
];
