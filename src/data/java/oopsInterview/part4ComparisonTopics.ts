import type { OopsInterviewQuestion } from '../../../types/oopsInterview';

export const OOPS_PART4_QUESTIONS: OopsInterviewQuestion[] = [
  // =========================================================================
  // STAGE 8: COMPARISON-BASED TOPICS (Q131–Q140)
  // =========================================================================
  {
    id: 'oops-q131',
    qNum: 131,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Method Overloading and Method Overriding',
    quickAnswer:
      'Method Overloading defines multiple methods with the same name and **different parameters** (resolved at compile time, no inheritance needed), whereas Method Overriding redefines an inherited method with the **same name and parameters** in a subclass (resolved at runtime).',
    detailedExplanation:
      'Overloading gives callers convenient signature variants on the same class (or subclass) with zero inheritance requirement—return type can differ freely once parameter lists differ. Overriding customizes parent behavior for runtime polymorphism across an inheritance chain, enforcing strict compatibility: identical parameters, same or covariant return type, equal or wider access visibility, and no broader checked exceptions.',
    keyPoints: [
      'Binding time: Compile-time (Overloading) vs Runtime (Overriding).',
      'Parameters: Must differ (Overloading) vs Must be identical (Overriding).',
      'Return type: Can differ freely (Overloading) vs Same or covariant subtype (Overriding).',
      'Inheritance: Optional (Overloading) vs Mandatory (Overriding).',
    ],
    comparisonTable: {
      caption: 'Method Overloading vs Method Overriding',
      headers: ['Aspect', 'Overloading', 'Overriding'],
      rows: [
        ['Binding Time', 'Compile-time (early binding)', 'Runtime (dynamic dispatch)'],
        ['Parameters', 'Must differ (count, type, or order)', 'Must be identical'],
        ['Return Type', 'Can differ freely', 'Must be same or covariant subtype'],
        ['Inheritance', 'Not required', 'Requires inheritance'],
        ['Visibility & Checked Exceptions', 'Unrestricted', 'Cannot narrow visibility or throw broader checked exceptions'],
      ],
    },
    interviewTip: 'Be ready for the classic follow-up: "Can we overload by changing ONLY return type?" -> Answer: No, `javac` rejects it as ambiguous at call sites.',
    followUps: ['Why does changing only the return type NOT count as method overloading?'],
  },
  {
    id: 'oops-q132',
    qNum: 132,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Compile-time Polymorphism and Runtime Polymorphism',
    quickAnswer:
      'Compile-time (Static) Polymorphism resolves method calls during compilation via **method overloading** (`MathOperation.add`), whereas Runtime (Dynamic) Polymorphism resolves overridden method calls on the JVM at execution time via **method overriding** (`Animal obj = new Dog(); obj.sound();`).',
    detailedExplanation:
      'Compile-time polymorphism uses Early/Static Binding decided by `javac`, executes slightly faster with zero vtable indirection, and requires no inheritance, though call targets are fixed at compile time. Runtime polymorphism uses Late/Dynamic Binding decided by the JVM based on the actual heap object type, requires a parent-child (or interface-implementer) relationship, and unlocks extensible flexible architectures.',
    keyPoints: [
      'Compile-time: Method Overloading, Static/Early Binding, decided by `javac`, faster, inheritance not required.',
      'Runtime: Method Overriding, Dynamic/Late Binding, decided by JVM, slightly more flexible, requires Parent-Child or Interface relationship.',
    ],
    comparisonTable: {
      caption: 'Compile-time Polymorphism vs Runtime Polymorphism',
      headers: ['Basis', 'Compile-time Polymorphism', 'Runtime Polymorphism'],
      rows: [
        ['Definition', 'Method call resolved at compile time', 'Method call resolved at runtime'],
        ['Achieved By', 'Method Overloading', 'Method Overriding'],
        ['Binding Type', 'Static Binding / Early Binding', 'Dynamic Binding / Late Binding'],
        ['Decision Made By', 'Compiler (`javac`)', 'JVM (Java Virtual Machine)'],
        ['Speed', 'Faster (direct call)', 'Slight dispatch overhead (vtable lookup)'],
        ['Inheritance Required', 'Not required', 'Required (Parent-Child / Interface)'],
        ['Example', '`void show(int a)`, `void show(double b)`', '`Animal -> Dog` overriding `sound()`'],
        ['Flexibility', 'Less flexible (fixed at compile time)', 'More flexible (decided dynamically at runtime)'],
      ],
    },
    codeSnippet: `// 1. Compile-time Polymorphism
class MathOperation {
    void add(int a, int b) { System.out.println(a + b); }
    void add(int a, int b, int c) { System.out.println(a + b + c); }
}

// 2. Runtime Polymorphism
class Animal { void sound() { System.out.println("Animal makes sound"); } }
class Dog extends Animal { @Override void sound() { System.out.println("Dog barks"); } }`,
    runnableCode: `class MathOperation {
    void add(int a, int b) { System.out.println("2-arg: " + (a + b)); }
    void add(int a, int b, int c) { System.out.println("3-arg: " + (a + b + c)); }
}

class Animal { void sound() { System.out.println("Animal makes sound"); } }
class Dog extends Animal { @Override void sound() { System.out.println("Dog barks"); } }

public class Main {
    public static void main(String[] args) {
        MathOperation m = new MathOperation();
        m.add(5, 10);
        m.add(5, 10, 15);

        Animal obj = new Dog(); // Upcasting
        obj.sound();
    }
}`,
    expectedOutput: '2-arg: 15\n3-arg: 30\nDog barks',
    interviewTip: 'Pair `MathOperation` (compile-time) and `Animal obj = new Dog()` (runtime) concisely to anchor all 8 table rows.',
    followUps: ['How does JIT compiler optimize runtime polymorphism in hot loops?'],
  },
  {
    id: 'oops-q133',
    qNum: 133,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Intermediate',
    question: 'Difference between Static Binding and Dynamic Binding',
    quickAnswer:
      'Static (early) binding resolves the method target at compile time—used for `static`, `private`, `final`, and overloaded methods—whereas Dynamic (late) binding defers target selection to the JVM at runtime for overridden instance methods.',
    detailedExplanation:
      'Because `static`, `private`, and `final` methods can never be overridden in a subclass, the compiler knows with 100% certainty which method body will run and binds it statically (`invokestatic` / `invokespecial`). Overridden non-final instance methods require reading the runtime object’s class (`invokevirtual` / `invokeinterface`), making them dynamically bound and polymorphic.',
    keyPoints: [
      'Static Binding: Resolved by compiler (`static`, `final`, `private`, overloaded calls); does NOT enable runtime polymorphism.',
      'Dynamic Binding: Resolved by JVM at runtime (overridden instance methods); powers runtime polymorphism.',
    ],
    comparisonTable: {
      caption: 'Static Binding vs Dynamic Binding',
      headers: ['Aspect', 'Static Binding', 'Dynamic Binding'],
      rows: [
        ['Resolved By', 'Compiler (`javac`) at compile time', 'JVM at runtime'],
        ['Applies To', '`static`, `final`, `private` methods & overloaded calls', 'Overridden instance methods'],
        ['Runtime Polymorphism', 'No', 'Yes'],
      ],
    },
    interviewTip: 'Many candidates forget to include `private` and `final` alongside `static` under Static Binding—listing all three shines!',
    followUps: ['Are overloaded methods resolved using static binding even on an inheritance hierarchy? (Yes!).'],
  },
  {
    id: 'oops-q134',
    qNum: 134,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Constructor Overloading and Method Overloading',
    quickAnswer:
      'Both use multiple signatures with differing parameter lists under one name, but **Constructor Overloading** initializes objects during `new` with no return type, whereas **Method Overloading** executes operations when explicitly called and requires a return type.',
    detailedExplanation:
      'In both cases, `javac` uses parameter count/types/order for compile-time selection. However, constructors share the exact class name, omit return types completely, cannot be inherited, and chain via `this(...)` / `super(...)`, while overloaded methods carry arbitrary descriptive names, require return types, can be inherited, and participate normally in class/subclass APIs.',
    keyPoints: [
      'Purpose: initialize new objects (Constructors) vs perform actions/computations (Methods).',
      'Return type: none allowed (Constructors) vs mandatory return type or `void` (Methods).',
      'Invocation: triggered automatically via `new` or `this(...)` vs invoked explicitly on object/class.',
    ],
    comparisonTable: {
      caption: 'Constructor Overloading vs Method Overloading',
      headers: ['Aspect', 'Constructor Overloading', 'Method Overloading'],
      rows: [
        ['Purpose', 'Initialize objects in varied ways', 'Perform operations with varied inputs'],
        ['Return Type', 'None (not even `void`)', 'Must declare a return type (or `void`)'],
        ['Name', 'Must match Class name', 'Any valid method identifier'],
        ['Invocation', 'Called via `new` keyword or `this(...)`', 'Directly invoked on object or class'],
      ],
    },
    interviewTip: 'Remember that return type alone cannot distinguish either overloaded constructors (no return type) or overloaded methods.',
    followUps: ['Can a static factory method replace multiple overloaded constructors cleanly?'],
  },
  {
    id: 'oops-q135',
    qNum: 135,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Constructor and Method Overriding (and why constructors can’t be overridden)',
    quickAnswer:
      'Methods are inherited by subclasses and can therefore be overridden at runtime; constructors are NOT inherited (each class owns its own constructors invoked via `super(...)`), so **constructors can NEVER be overridden**.',
    detailedExplanation:
      'Overriding requires a subclass to inherit a parent signature and replace its body for runtime dispatch. Because constructors are named after their declaring class and aren’t inherited, a subclass writing `Parent()` inside `class Child` is treated by `javac` as a broken method missing a return type—not a constructor override! Subclasses define their own constructors and delegate up with `super(...)`.',
    keyPoints: [
      'Constructors: NOT inherited, NOT overridable, used strictly for object construction.',
      'Methods: Inherited (unless private/static), overridable (unless final/static/private), define runtime behavior.',
    ],
    comparisonTable: {
      caption: 'Constructor vs Method Overriding',
      headers: ['Aspect', 'Constructor', 'Method'],
      rows: [
        ['Inherited by Subclass?', 'No', 'Yes (non-private instance methods)'],
        ['Overridable?', 'No', 'Yes (unless `final`, `static`, `private`)'],
        ['Purpose', 'Object creation & initialization', 'Behavior definition & polymorphic dispatch'],
      ],
    },
    interviewTip: 'State the direct causal chain: "Not inherited -> cannot be overridden."',
    followUps: ['What happens if you accidentally write `void Parent()` inside `Child`? (It compiles as a normal method named `Parent`!).'],
  },
  {
    id: 'oops-q136',
    qNum: 136,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Intermediate',
    question: 'Difference between Instance Method and Static Method (in the context of polymorphism)',
    quickAnswer:
      'Instance methods belong to objects, use dynamic binding, and **support runtime polymorphism** via overriding; static methods belong to the class, use static compile-time binding, and **do NOT support polymorphism** (redeclaration causes method hiding).',
    detailedExplanation:
      'When `Parent ref = new Child()` calls an instance method `ref.instanceFn()`, JVM dynamic dispatch runs `Child.instanceFn()`. When the same reference calls a static method `ref.staticFn()`, the compiler resolves it statically by reference type `Parent` and executes `Parent.staticFn()`. Always invoke static methods via class name (`Child.staticFn()`) to make static binding obvious.',
    keyPoints: [
      'Instance Method: Object-bound, Dynamic Binding, Polymorphic overriding supported.',
      'Static Method: Class-bound, Static Binding, NO runtime polymorphism (method hiding instead).',
    ],
    comparisonTable: {
      caption: 'Instance Method vs Static Method (Polymorphism)',
      headers: ['Aspect', 'Instance Method', 'Static Method'],
      rows: [
        ['Belongs To', 'Object instance', 'Class'],
        ['Runtime Polymorphism', 'Supported (Method Overriding)', 'Not supported (Method Hiding)'],
        ['Binding', 'Dynamic (Runtime via actual object)', 'Static (Compile-time via reference/class type)'],
      ],
    },
    interviewTip: 'Summarize cleanly: "Instance methods follow the object; static methods follow the reference type."',
    followUps: ['Can you call a static method inside an instance method? (Yes!).'],
  },
  {
    id: 'oops-q137',
    qNum: 137,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Intermediate',
    question: 'Difference between Superclass Reference and Subclass Reference Behavior in Runtime Polymorphism',
    quickAnswer:
      'A superclass reference (`Parent p = new Child()`) can access ONLY members declared on `Parent` while executing `Child`’s overridden methods dynamically at runtime; a subclass reference (`Child c = new Child()`) exposes ALL inherited `Parent` plus `Child`-specific members.',
    detailedExplanation:
      'Compile-time visibility ALWAYS follows the **reference variable’s declared type**, whereas runtime method body selection follows the **Heap object type**. Thus `Parent p = new Child()` unlocks polymorphic flexibility (loose coupling, passing `Child` where `Parent` is expected), yet requires downcasting `((Child) p)` (or Java 16+ `if (p instanceof Child c)`) if you ever need subclass-only methods.',
    keyPoints: [
      'Superclass reference (`Parent p = new Child()`): accesses `Parent` API contract only; overridden methods dispatch to `Child` at runtime.',
      'Subclass reference (`Child c = new Child()`): accesses all `Parent` + `Child` members directly, but locks caller tightly to `Child`.',
    ],
    comparisonTable: {
      caption: 'Superclass Reference vs Subclass Reference Behavior',
      headers: ['Aspect', 'Superclass Reference (`Parent p = new Child()`)', 'Subclass Reference (`Child c = new Child()`)'],
      rows: [
        ['Compile-Time Access', 'Only superclass-declared members', 'All superclass + subclass members'],
        ['Overridden Method Execution', 'Depends on actual runtime object (`Child.show()`)', 'Executes `Child` method directly'],
        ['Design Coupling', 'Loosely coupled / polymorphic', 'Tightly coupled to concrete subclass'],
      ],
    },
    codeSnippet: `Parent p = new Child();
p.show(); // Executes Child's overridden show()
// p.childOnlyMethod(); // Compile Error: not declared on Parent!`,
    runnableCode: `class Parent {
    void show() { System.out.println("Parent show"); }
}
class Child extends Parent {
    @Override void show() { System.out.println("Child show"); }
    void childOnly() { System.out.println("Child extra feature"); }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.show();
        if (p instanceof Child c) {
            c.childOnly();
        }
    }
}`,
    expectedOutput: 'Child show\nChild extra feature',
    interviewTip: 'Mention Java 16+ Pattern Matching `if (p instanceof Child c)` as the safe modern way to access subclass-only features!',
    followUps: ['What happens at runtime if you blindly downcast `Parent p = new Parent()` to `(Child) p`? (`ClassCastException`).'],
  },
  {
    id: 'oops-q138',
    qNum: 138,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Abstract Class and Interface',
    quickAnswer:
      'An Abstract Class provides partial or full abstraction with instance fields, constructors, and single inheritance (`extends`); an Interface provides a behavioral contract with multiple inheritance (`implements`), no constructors, and `public static final` constants alongside abstract, `default`, `static`, and `private` methods.',
    detailedExplanation:
      'Choose an **Abstract Class** when sharing state, constructors, or non-public (`protected`) template logic across closely related classes (`IS-A`). Choose an **Interface** when defining cross-cutting capabilities (`Comparable`, `AutoCloseable`, `PaymentGateway`) or supporting multiple inheritance cleanly.',
    keyPoints: [
      'Methods: Abstract + concrete (Abstract Class) vs Abstract + `default`/`static`/`private` (Interface).',
      'Constructors: Allowed in Abstract Class vs Disallowed in Interface.',
      'Multiple Inheritance: Not supported for classes vs Fully supported for interfaces.',
      'State: Instance mutable fields allowed vs Constants (`public static final`) only.',
    ],
    comparisonTable: {
      caption: 'Abstract Class vs Interface',
      headers: ['Aspect', 'Abstract Class', 'Interface'],
      rows: [
        ['Methods', 'Abstract + Concrete (any visibility)', 'Abstract (+ `default`, `static`, `private` in Java 8/9+)'],
        ['Constructors', 'Allowed', 'Not allowed'],
        ['Instance Variables', 'Allowed (mutable or final)', 'Not allowed (`public static final` constants only)'],
        ['Multiple Inheritance', 'Not supported (`extends` only 1 class)', 'Supported (`implements` N interfaces)'],
      ],
    },
    interviewTip: 'Pair this comparison directly with the Java 8/9 evolution note so interviewers see up-to-date Java knowledge.',
    followUps: ['Can you convert an abstract class with no fields and no constructors into an interface with `default` methods?'],
  },
  {
    id: 'oops-q139',
    qNum: 139,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Beginner',
    question: 'Difference between Final Class and Abstract Class',
    quickAnswer:
      'A **`final` class** represents a complete, sealed implementation that CANNOT be subclassed (`String`, `Math`), whereas an **`abstract` class** represents an incomplete blueprint that MUST be extended by subclasses (`AbstractList`, `HttpServlet`).',
    detailedExplanation:
      'The two keywords express opposing design intents: `final` locks down inheritance to guarantee immutability, security, or static dispatch optimization; `abstract` prevents direct instantiation (`new`) and exists exclusively to serve as a superclass for concrete implementations. That is why combining `abstract final` on one class is a compile error.',
    keyPoints: [
      '`final` class: Inheritance disallowed; instantiable directly; restricts modification/subclassing.',
      '`abstract` class: Inheritance required for instantiation; enforces subclass contracts.',
    ],
    comparisonTable: {
      caption: 'Final Class vs Abstract Class',
      headers: ['Aspect', 'Final Class', 'Abstract Class'],
      rows: [
        ['Inheritance', 'Not allowed (`extends` fails)', 'Required (must be subclassed to instantiate concretely)'],
        ['Instantiation', 'Can be instantiated (unless private constructor)', 'Cannot be instantiated directly'],
        ['Design Purpose', 'Lock down complete behavior / immutability (`String`)', 'Share base code & enforce abstract contracts (`Vehicle`)'],
      ],
    },
    interviewTip: 'Compare real JDK examples side by side: `final class String` vs `abstract class Number` / `AbstractList`.',
    followUps: ['Where does Java 17 `sealed class` sit between `final` and open `abstract` classes?'],
  },
  {
    id: 'oops-q140',
    qNum: 140,
    stageId: 'stage8-comparisons',
    subsection: 'Side-by-Side Interview Comparisons',
    difficulty: 'Intermediate',
    question: 'Difference between Interface Inheritance and Class Inheritance',
    quickAnswer:
      '**Interface Inheritance (`implements` / interface `extends`)** supports multiple inheritance and defines pure behavioral contracts (no instance state/constructors), whereas **Class Inheritance (`extends`)** is strictly single inheritance and passes down concrete fields, state, and behavior.',
    detailedExplanation:
      'Prefer **Interface Inheritance** for defining flexible capabilities, loose coupling, and polymorphism across unrelated classes (`List`, `Comparable`, `Payment`). Use **Class Inheritance** sparingly only when subclasses truly share state (`private`/`protected` fields) and an authentic `IS-A` hierarchical identity.',
    keyPoints: [
      'Multiple Inheritance: Allowed with interfaces vs Disallowed with classes.',
      'Members inherited: Method contracts (`abstract`, `default`) + constants vs Methods + instance/static fields + concrete state.',
      'Coupling: Loose behavioral coupling (Interfaces) vs Tight structural inheritance coupling (Classes).',
    ],
    comparisonTable: {
      caption: 'Interface Inheritance vs Class Inheritance',
      headers: ['Aspect', 'Interface Inheritance', 'Class Inheritance'],
      rows: [
        ['Multiple Inheritance', 'Allowed (`implements A, B` / `interface C extends A, B`)', 'Not allowed (single `extends` only)'],
        ['Members', 'Behavioral methods (`abstract` / `default`) + `public static final` constants', 'Methods + mutable instance variables + state'],
        ['Constructors', 'No constructors', 'Chains superclass constructors via `super()`'],
        ['Coupling', 'Loosely coupled capability contracts ("can-do")', 'Tightly coupled hierarchical state sharing ("is-a")'],
      ],
    },
    interviewTip: 'Close strongly: "Use class inheritance for shared *state/IS-A* hierarchies, and interface inheritance for polymorphic *contracts/can-do* capabilities."',
    followUps: ['How does the Interface Segregation Principle guide how big an interface should be?'],
  },
];
