import type { OopsInterviewQuestion } from '../../../types/oopsInterview';

export const OOPS_PART1_QUESTIONS: OopsInterviewQuestion[] = [
  // =========================================================================
  // STAGE 1: OOP FUNDAMENTALS (Q1–Q30)
  // =========================================================================
  {
    id: 'oops-q001',
    qNum: 1,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What is a class in Java?',
    quickAnswer:
      'A class is a blueprint or template for creating objects. It defines the state (fields/variables) and behavior (methods) that objects instantiated from it will possess.',
    detailedExplanation:
      'In Java, a class is a compile-time logical construct—not a physical runtime entity taking heap space per object—that groups fields (state), methods (behavior), constructors (initialization), and initializer blocks into a single user-defined type. When the JVM loads a `.class` file, it stores class metadata (method bytecode, field descriptors, runtime constant pool) in the Method Area (Metaspace). Actual object instances are then stamped out on the Heap from that template.',
    keyPoints: [
      'Acts as a user-defined reference type and blueprint; does not consume object heap memory by itself.',
      'Encapsulates state (instance/static fields) and behavior (instance/static methods).',
      'Compiled into a `.class` bytecode file loaded once per classloader into Metaspace.',
    ],
    codeSnippet: `class Car {
    String brand;
    int speed;

    void drive() {
        System.out.println(brand + " is driving at " + speed + " km/h");
    }
}`,
    runnableCode: `class Car {
    String brand;
    int speed;

    void drive() {
        System.out.println(brand + " is driving at " + speed + " km/h");
    }
}

public class Main {
    public static void main(String[] args) {
        Car myCar = new Car();
        myCar.brand = "BMW";
        myCar.speed = 100;
        myCar.drive();
    }
}`,
    expectedOutput: 'BMW is driving at 100 km/h',
    realWorldAnalogy: 'Think of a class as a cookie cutter (or architectural house blueprint), while objects are the individual cookies (or built houses).',
    commonMistake: 'Confusing a class definition with an object in memory or thinking every class automatically creates an instance at startup.',
    interviewTip: 'Mention both aspects clearly: a class defines structure (state + behavior) and lives as metadata in Metaspace, whereas instances occupy Heap memory.',
    followUps: ['How does the JVM represent a loaded class?', 'Can a class exist inside another class?'],
  },
  {
    id: 'oops-q002',
    qNum: 2,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What is an object in Java?',
    quickAnswer:
      'An object is a real-world runtime instance of a class. It has its own state stored on the heap, identity (memory/hash reference), and behavior invoked through the class’s methods.',
    detailedExplanation:
      'When you instantiate a class with `new`, the JVM creates a distinct runtime entity on the Heap holding its own copy of all non-static instance variables alongside an object header (mark word + klass pointer back to its class metadata). Every object exhibits three fundamental properties: State (values stored in fields), Behavior (actions performed via methods), and Identity (unique object reference / memory location distinguished via `==`).',
    keyPoints: [
      'Three pillars of an object: State (data), Behavior (methods), and Identity (unique reference).',
      'Multiple objects of the same class share method bytecode in Metaspace but keep independent field values on the Heap.',
      'Accessed in Java through typed reference variables stored on the thread Stack.',
    ],
    codeSnippet: `Car myCar = new Car();
myCar.brand = "BMW";
myCar.speed = 100;
myCar.drive(); // BMW is driving at 100 km/h`,
    runnableCode: `class Car {
    String brand;
    int speed;

    void drive() {
        System.out.println(brand + " is driving at " + speed + " km/h");
    }
}

public class Main {
    public static void main(String[] args) {
        Car myCar = new Car();
        myCar.brand = "BMW";
        myCar.speed = 100;
        myCar.drive();
    }
}`,
    expectedOutput: 'BMW is driving at 100 km/h',
    commonMistake: 'Referring to the variable `myCar` itself as "the object" rather than understanding `myCar` is a reference pointing to the Heap object.',
    interviewTip: 'Briefly name the three OOP characteristics of an object—State, Behavior, and Identity—to give a textbook-complete answer.',
    followUps: ['What is stored in the reference variable vs the object itself?', 'How are unreferenced objects cleaned up?'],
  },
  {
    id: 'oops-q003',
    qNum: 3,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'How do you create an object in Java?',
    quickAnswer:
      'Objects are primarily created using the `new` keyword followed by a constructor call (`Car car1 = new Car();`), which allocates heap memory and initializes the object.',
    detailedExplanation:
      'The standard and most common way to create an object is `ClassName ref = new ClassName(args);`. Internally, `new` instructs the JVM to allocate heap space, zero-initialize fields, and invoke the matching constructor, returning a reference. Beyond `new`, Java also supports object creation via factory methods (e.g., `LocalDate.now()`), `Constructor.newInstance()` reflection, `Object.clone()`, and deserialization (`ObjectInputStream.readObject()`).',
    keyPoints: [
      'Declaration (`Car car1;`) only creates a reference variable; `new Car()` allocates the object and calls the constructor.',
      'Each `new` expression produces a separate independent object on the Heap.',
      'Other mechanisms exist under the hood: Reflection (`Constructor.newInstance()`), `clone()`, Deserialization, and Factory methods.',
    ],
    codeSnippet: `Car car1 = new Car(); // Object created
Car car2 = new Car(); // Another distinct object`,
    runnableCode: `class Car {
    String brand = "Default";
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car();
        Car car2 = new Car();
        System.out.println("Same reference? " + (car1 == car2));
    }
}`,
    expectedOutput: 'Same reference? false',
    commonMistake: 'Writing `Car car1;` and attempting `car1.drive()`, causing a compile-time error or `NullPointerException` if set to `null`.',
    interviewTip: 'Lead with `new ClassName()`, then add bonus depth by mentioning Reflection, `clone()`, and Deserialization if asked "Are there other ways?".',
    followUps: ['Which object creation ways bypass calling a constructor?', 'What is the difference between `Class.newInstance()` and `Constructor.newInstance()`?'],
  },
  {
    id: 'oops-q004',
    qNum: 4,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What is the difference between a class and an object?',
    quickAnswer:
      'A class is a logical blueprint defining structure and behavior, while an object is a concrete runtime instance created from that blueprint holding real values on the heap.',
    detailedExplanation:
      'A class is declared once in source code and compiled into bytecode describing fields, methods, and constructors. You can create zero, one, or millions of objects from a single class. Because a class is only metadata/template, it cannot perform actions on its own (except via `static` members), whereas an object holds concrete state on the Heap and executes instance methods using its own field values.',
    keyPoints: [
      'Class = logical template declared once; Object = physical runtime instance created as needed.',
      'Class metadata resides in Metaspace; Object instance data resides on the Heap.',
      'Example: `Car` is the class; `myCar` is an object instance of `Car`.',
    ],
    comparisonTable: {
      caption: 'Class vs Object',
      headers: ['Aspect', 'Class', 'Object'],
      rows: [
        ['Nature', 'Blueprint or template', 'Instance of a class'],
        ['Purpose', 'Defines state and behavior', 'Holds actual values for state'],
        ['Existence / Memory', 'Exists in code (loaded in Metaspace)', 'Exists in memory (Heap)'],
        ['Execution', "Can't perform instance action by itself", 'Can perform actions using methods'],
      ],
    },
    codeSnippet: `class Car { String model; }      // Class (blueprint)
Car myCar = new Car();          // Object (heap instance)`,
    interviewTip: 'Keep the 4-row comparison table crisp: Blueprint vs Instance, Code/Metaspace vs Heap, Template vs State values.',
    followUps: ['Where is a static field stored vs an instance field?', 'Can an abstract class still be called a blueprint?'],
  },
  {
    id: 'oops-q005',
    qNum: 5,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What is the purpose of the new keyword in Java?',
    quickAnswer:
      'The `new` keyword dynamically allocates memory for an object on the Heap, invokes the class constructor to initialize it, and returns the memory reference.',
    detailedExplanation:
      'At the JVM bytecode level, `new Car()` translates into a `new` bytecode instruction (which allocates uninitialized heap memory for `Car` and pushes its reference onto the operand stack), followed by `dup` and `invokespecial Car.<init>()` (which runs the constructor). Only after constructor initialization finishes is the resulting reference assigned to the left-hand variable `car`.',
    keyPoints: [
      'Allocates Heap memory sized for the object header plus all instance fields (including inherited ones).',
      'Zero-initializes fields (`0`, `false`, `null`) before constructor body runs.',
      'Invokes the matching constructor and returns a reference to the newly initialized object.',
    ],
    codeSnippet: `Car car = new Car(); // 'new' allocates heap memory and calls constructor`,
    runnableCode: `class Car {
    String brand;
    Car() {
        brand = "Initialized by Constructor";
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car();
        System.out.println(car.brand);
    }
}`,
    expectedOutput: 'Initialized by Constructor',
    commonMistake: 'Thinking `new` only invokes the constructor, forgetting that heap allocation and default zeroing happen before the constructor body executes.',
    interviewTip: 'Note that `new` works for arrays too (`new int[5]`), allocating contiguous heap storage for primitive or reference elements.',
    followUps: ['What happens if the Heap has no room during `new`?', 'Can String objects be created without `new`?'],
  },
  {
    id: 'oops-q006',
    qNum: 6,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Intermediate',
    question: 'What happens in memory when an object is created?',
    quickAnswer:
      'Memory is allocated on the Heap for instance variables, default values are assigned, the constructor runs to initialize fields, and the reference variable on the Stack points to that Heap address.',
    detailedExplanation:
      'Tracing `Car car = new Car();` step by step: (1) If `Car` is not loaded yet, the ClassLoader loads `Car.class` into Metaspace and executes any `static` initializers once. (2) JVM allocates a `Car` block on the Heap and assigns default zero values (`brand = null`, `speed = 0`). (3) Superclass (`Object`) and `Car` instance initializers and constructor execute. (4) The local reference variable `car` inside the active thread’s Stack frame receives the pointer referencing that Heap object.',
    keyPoints: [
      'Class loading + static blocks happen first (only once per classloader).',
      'Heap receives the object instance (`{brand: null, speed: 0}` initially, then constructor updates it).',
      'Stack frame holds local reference `car -> Heap Car@addr`.',
    ],
    codeSnippet: `// Stack: car  --->  Heap: Car object { brand: null, speed: 0 }
Car car = new Car();`,
    runnableCode: `class Car {
    String brand;
    int speed;
    Car() {
        System.out.println("Before init -> brand=" + brand + ", speed=" + speed);
        this.brand = "Honda";
        this.speed = 60;
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car();
        System.out.println("After init  -> brand=" + car.brand + ", speed=" + car.speed);
    }
}`,
    expectedOutput: 'Before init -> brand=null, speed=0\nAfter init  -> brand=Honda, speed=60',
    commonMistake: 'Claiming the object itself lives on the Stack; local references live on the Stack, while objects live on the Heap.',
    interviewTip: 'Walk through Stack -> Heap -> Constructor -> Static-once ordering—interviewers love seeing clear JVM memory literacy.',
    followUps: ['What is Escape Analysis / scalar replacement in JIT?', 'When does an object become eligible for garbage collection?'],
  },
  {
    id: 'oops-q007',
    qNum: 7,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'Can you have a class without any attributes or methods?',
    quickAnswer:
      'Yes. Java allows completely empty classes. Historically and structurally they are useful as marker classes/tags, placeholder types, or base stubs during design.',
    detailedExplanation:
      'Syntax-wise, `class Marker {}` is valid Java. The compiler automatically synthesizes a default no-arg constructor `Marker() {}` and extends `java.lang.Object`, giving it inherited methods like `toString()`, `equals()`, `hashCode()`, and `getClass()`. In Java architectures, empty marker interfaces (`Serializable`, `Cloneable`, `RandomAccess`) are far more common than empty marker classes because classes restrict single inheritance, while interfaces can tag any class.',
    keyPoints: [
      'Completely valid syntax; compiler generates a default no-arg constructor.',
      'Inherits `Object` methods (`equals`, `hashCode`, `toString`, `getClass`).',
      'Used as marker types or design placeholders, though marker interfaces are preferred in production.',
    ],
    codeSnippet: `class Marker {}`,
    runnableCode: `class Marker {}

public class Main {
    public static void main(String[] args) {
        Marker m = new Marker();
        System.out.println(m.getClass().getSimpleName());
    }
}`,
    expectedOutput: 'Marker',
    interviewTip: 'After saying "Yes", connect it to Java’s standard library marker interfaces like `Serializable` and `Cloneable` for extra depth.',
    followUps: ['What is a marker interface and how are annotations used instead today?'],
  },
  {
    id: 'oops-q008',
    qNum: 8,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What are instance variables and instance methods?',
    quickAnswer:
      'Instance variables store state unique to each object created from a class, while instance methods operate on that object’s state and can access instance variables directly.',
    detailedExplanation:
      'Instance variables are declared inside a class outside any method/constructor/block and without `static`. Every `new` object gets its own independent memory slot for each instance variable—changing `car1.color` never alters `car2.color`. Instance methods also omit `static`, receive an implicit `this` reference when invoked via an object (`car1.displayColor()`), and can directly read/modify that specific object’s instance fields as well as call other instance or static methods.',
    keyPoints: [
      'Instance variables: belong to each object on the Heap, default-initialized (`0`/`false`/`null`) automatically.',
      'Instance methods: lack `static`, bound to an object via `this`, can access both instance and static members.',
      'If `car1.color = "Red"` and `car2.color = "Blue"`, each object holds its own separate value.',
    ],
    codeSnippet: `class Car {
    String color; // instance variable
    int speed;    // instance variable

    void displayColor() { // instance method
        System.out.println("Car color is: " + color);
    }
}

// Each object has its own copy:
Car car1 = new Car(); car1.color = "Red";
Car car2 = new Car(); car2.color = "Blue";`,
    runnableCode: `class Car {
    String color;
    int speed;

    void displayColor() {
        System.out.println("Car color is: " + color);
    }
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car();
        Car car2 = new Car();
        car1.color = "Red";
        car2.color = "Blue";
        car1.displayColor();
        car2.displayColor();
    }
}`,
    expectedOutput: 'Car color is: Red\nCar color is: Blue',
    commonMistake: 'Confusing local variables (inside methods, must be explicitly initialized) with instance variables (inside class, get defaults).',
    interviewTip: 'Mention default initialization for instance variables versus mandatory manual initialization for local variables.',
    followUps: ['How does the JVM know which object’s `color` to print inside `displayColor()`?', 'Where do local variables live compared to instance variables?'],
  },
  {
    id: 'oops-q009',
    qNum: 9,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'What is a static variable and how is it different from an instance variable?',
    quickAnswer:
      'A static variable (class variable) belongs to the class itself rather than any individual object; a single copy is created when the class loads and shared across all instances.',
    detailedExplanation:
      'Declared with the `static` keyword inside a class (outside methods), a static variable exists independently of object creation—even if zero objects are instantiated, `Car.numberOfCars` already exists once the class is loaded into Metaspace. Modifying a static variable from anywhere updates the same shared slot visible to every object, making it ideal for shared constants (`static final`) or global counters.',
    keyPoints: [
      'Created once when the class loads and destroyed when the classloader unloads.',
      'Accessed cleanly via `ClassName.varName` (preferred over `obj.varName`).',
      'Instance variables create N copies for N objects; static variables always have exactly 1 shared copy.',
    ],
    comparisonTable: {
      caption: 'Instance Variable vs Static Variable',
      headers: ['Feature', 'Instance Variable', 'Static Variable'],
      rows: [
        ['Belongs to', 'Object (each object has its own copy)', 'Class (shared by all objects)'],
        ['Memory Allocation', 'Allocated when object is created (Heap)', 'Allocated only once when class is loaded (Class/Metaspace)'],
        ['Access', 'Through object reference', 'Through class name (or object)'],
        ['Purpose', 'Store object-specific data', 'Store class-level / shared data'],
      ],
    },
    codeSnippet: `class Car {
    static int numberOfCars; // shared by all Car objects
    String model;            // unique per Car object
}`,
    runnableCode: `class Car {
    static int numberOfCars = 0;
    String model;

    Car(String model) {
        this.model = model;
        numberOfCars++;
    }
}

public class Main {
    public static void main(String[] args) {
        Car c1 = new Car("BMW");
        Car c2 = new Car("Audi");
        System.out.println(c1.model + ", " + c2.model + " -> Total: " + Car.numberOfCars);
    }
}`,
    expectedOutput: 'BMW, Audi -> Total: 2',
    commonMistake: 'Using mutable non-final `static` fields carelessly in multi-threaded apps, creating race conditions.',
    interviewTip: 'Pair `static` with class-level memory (allocated once on class load) vs Heap per-object allocation.',
    followUps: ['Why is `public static void main` static?', 'Is a static variable thread-safe?'],
  },
  {
    id: 'oops-q010',
    qNum: 10,
    stageId: 'stage1-fundamentals',
    subsection: 'A. Class & Object Basics',
    difficulty: 'Beginner',
    question: 'Can static methods access instance variables? Why or why not?',
    quickAnswer:
      'No, not directly. Static methods belong to the class and can run before any object exists, whereas instance variables belong to specific objects on the heap and require an object reference.',
    detailedExplanation:
      'Every instance method implicitly receives a hidden `this` parameter pointing to the target object. A `static` method has no `this` reference at all because it is invoked on the class (`Demo.printX()`). Consequently, the compiler rejects direct access to non-static field `x` inside `printX()`, because it would be ambiguous which `Demo` instance’s `x` to read. To read an instance field inside a static method, you must pass or create an object reference explicitly.',
    keyPoints: [
      'Static methods execute without an implicit `this` pointer.',
      'Compile-time error: "non-static variable x cannot be referenced from a static context".',
      'Can still access an instance variable if given an explicit object reference (`obj.x`).',
    ],
    codeSnippet: `class Demo {
    int x = 10;
    static void printX() {
        // System.out.println(x); // Compile Error! No 'this' instance
        Demo d = new Demo();
        System.out.println(d.x);  // Valid via object reference
    }
}`,
    runnableCode: `class Demo {
    int x = 10;
    static void printX(Demo obj) {
        System.out.println("Via object reference: " + obj.x);
    }
}

public class Main {
    public static void main(String[] args) {
        Demo d = new Demo();
        Demo.printX(d);
    }
}`,
    expectedOutput: 'Via object reference: 10',
    commonMistake: 'Assuming static methods cannot access instance variables *at all*—they just cannot access them *directly* without an object reference.',
    interviewTip: 'Explain "no implicit `this` reference in static methods" as the exact compiler reason.',
    followUps: ['Can an instance method call a static method?', 'Why can `main()` not directly call a non-static helper method in the same class?'],
  },
  {
    id: 'oops-q011',
    qNum: 11,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'What is a constructor in Java?',
    quickAnswer:
      'A constructor is a special block of code invoked automatically when an object is created with `new` to initialize the object’s state. It has the exact same name as the class and no return type.',
    detailedExplanation:
      'A constructor establishes valid initial state for an object right after the JVM allocates Heap memory. Its syntax looks like a method without a return type (`not even void`), matching the class name case-for-case. At bytecode level it is compiled into a special method named `<init>`. Constructors can accept parameters, have any access modifier (`public`, `protected`, package-private, `private`), and throw exceptions.',
    keyPoints: [
      'Must match the class name exact-case.',
      'Has NO return type—not even `void` (adding `void` turns it into a normal method!).',
      'Called implicitly whenever `new` instantiates the class.',
    ],
    codeSnippet: `class Car {
    String brand;
    int speed;

    Car(String brand, int speed) { // constructor
        this.brand = brand;
        this.speed = speed;
    }
}
Car myCar = new Car("BMW", 120);`,
    runnableCode: `class Car {
    String brand;
    int speed;

    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }
}

public class Main {
    public static void main(String[] args) {
        Car myCar = new Car("BMW", 120);
        System.out.println(myCar.brand + " @ " + myCar.speed + " km/h");
    }
}`,
    expectedOutput: 'BMW @ 120 km/h',
    commonMistake: 'Accidentally writing `void Car()`—Java compiles that as a regular method rather than a constructor, causing surprises.',
    interviewTip: 'Always highlight that constructors are implicitly invoked when `new` is executed and have no return type (not even `void`).',
    followUps: ['What happens if you put `void` before a constructor name?', 'Can an abstract class have a constructor?'],
  },
  {
    id: 'oops-q012',
    qNum: 12,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'What is the difference between a constructor and a method?',
    quickAnswer:
      'A constructor has no return type, shares the exact class name, and runs automatically once upon `new` to initialize an object; a method has a return type, arbitrary name, and runs only when explicitly called.',
    detailedExplanation:
      'While both constructors and methods contain executable blocks of statements and accept parameter lists, their roles in Java’s type system are completely distinct. Constructors are never inherited by subclasses, cannot be `static`, `final`, `abstract`, or `synchronized`, and exist strictly to bring an object into a valid starting state. Methods define reusable behavior, participate in inheritance and polymorphism, and must declare a return type (or `void`).',
    keyPoints: [
      'Constructors cannot have a return type; methods must specify one (or `void`).',
      'Constructors run automatically on `new` (or `this()`/`super()`); methods are invoked explicitly.',
      'Constructors are not inherited and cannot be overridden; instance methods are inherited and overridable.',
    ],
    comparisonTable: {
      caption: 'Constructor vs Method',
      headers: ['Aspect', 'Constructor', 'Method'],
      rows: [
        ['Return Type', 'No return type (not even void)', 'Must have a return type (even void)'],
        ['Name', 'Must equal the Class name', 'Any valid identifier'],
        ['Invocation', 'Called automatically when object is created', 'Called explicitly via reference/class'],
        ['Purpose', 'Used to initialize object state', 'Used to perform operations / behavior'],
        ['Inheritance', 'Not inherited by subclasses', 'Inherited (unless private/static)'],
      ],
    },
    interviewTip: 'Include inheritance ("constructors are not inherited, methods are") as an extra point beyond the core 4 rows.',
    followUps: ['Can a constructor call a method?', 'Can a method call a constructor?'],
  },
  {
    id: 'oops-q013',
    qNum: 13,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'What are the types of constructors in Java?',
    quickAnswer:
      'Java constructors fall into three categories: (1) Default / No-Arg Constructor (takes no parameters), (2) Parameterized Constructor (accepts initial values), and (3) Copy Constructor (optional user-defined constructor copying state from another instance).',
    detailedExplanation:
      '1) **No-Arg / Default Constructor**: Either compiler-synthesized (if zero constructors are written) or explicitly written with `()`, initializing fields with defaults. 2) **Parameterized Constructor**: Accepts one or more parameters so callers can construct objects in distinct valid states immediately. 3) **Copy Constructor**: Unlike C++, Java does not auto-generate a copy constructor, so developers explicitly write `Car(Car other)` when deep/controlled duplication is preferred over `Object.clone()`.',
    keyPoints: [
      'No-Arg Constructor: zero parameters; compiler generates one only if no constructor is declared.',
      'Parameterized Constructor: initializes object with caller-supplied arguments.',
      'Copy Constructor: user-defined constructor taking an instance of the same class (`Car(Car c)`), preferred over `Cloneable`.',
    ],
    codeSnippet: `class Car {
    String color;
    Car() { color = "White"; }                 // 1. No-arg constructor
    Car(String c) { color = c; }               // 2. Parameterized constructor
    Car(Car other) { color = other.color; }    // 3. Copy constructor (user-defined)
}`,
    runnableCode: `class Car {
    String color;
    Car() { color = "White"; }
    Car(String c) { color = c; }
    Car(Car other) { color = other.color; }
}

public class Main {
    public static void main(String[] args) {
        Car c1 = new Car();
        Car c2 = new Car("Red");
        Car c3 = new Car(c2);
        System.out.println(c1.color + ", " + c2.color + ", " + c3.color);
    }
}`,
    expectedOutput: 'White, Red, Red',
    commonMistake: 'Saying Java automatically creates a built-in copy constructor like C++ does—it must be manually defined in Java.',
    interviewTip: 'Distinguish between the compiler-synthesized default constructor and an explicit user-written no-arg constructor.',
    followUps: ['Why is a copy constructor often safer than `Object.clone()`?'],
  },
  {
    id: 'oops-q014',
    qNum: 14,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'What is a default constructor? When is it created by the compiler?',
    quickAnswer:
      'A default constructor is a zero-argument constructor automatically inserted by `javac` ONLY when a class defines zero constructors of its own. Its body calls `super()` and leaves fields at type defaults.',
    detailedExplanation:
      'Every class in Java must have at least one constructor so the JVM knows how to initialize instances and chain up to `Object`. When you declare `class Car {}`, `javac` synthesizes a default constructor whose visibility matches the class (public if the class is public) and whose body consists solely of `super();`. The instant you declare *any* constructor—even a parameterized or private one—the compiler stops generating the default constructor.',
    keyPoints: [
      'Synthesized ONLY when zero constructors are explicitly declared.',
      'Access modifier mirrors the class visibility (`public class Car` -> `public Car()`).',
      'Calls `super()` automatically; instance variables keep type defaults (`0`, `false`, `null`).',
    ],
    codeSnippet: `class Car { }
// Compiler automatically generates:
// Car() { super(); }`,
    commonMistake: 'Adding a `Car(String brand)` constructor and expecting `new Car()` to still work automatically.',
    interviewTip: 'Always specify the exact rule: compiler generates it iff the class has *zero* explicit constructors.',
    followUps: ['Does the default constructor initialize `final` blank instance fields?'],
  },
  {
    id: 'oops-q015',
    qNum: 15,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Intermediate',
    question: 'Can a constructor be private? If yes, where is it useful?',
    quickAnswer:
      'Yes. Making a constructor `private` stops external code from using `new` directly. It is essential for the Singleton pattern, static utility classes (like `java.lang.Math`), and controlled static factory classes.',
    detailedExplanation:
      'Restricting constructor visibility to `private` enforces centralized control over object creation. In a **Singleton** (like `Runtime.getRuntime()`), a single instance is created internally and returned via `getInstance()`. In **utility classes** (like `Math` or `Collections`), a private constructor prevents meaningless instantiation (even throwing `AssertionError` inside to block reflection). In **immutable/factory classes** (like `LocalDate.of(...)` or `List.of(...)`), it hides internal subclass creation.',
    keyPoints: [
      'Singleton Pattern: prevents calling `new` outside the class so only one instance exists.',
      'Utility Classes: `Math`, `Arrays`, and `Collections` use private constructors so callers use static methods only.',
      'Static Factory Methods / Builders: allows caching instances or returning subtype implementations.',
    ],
    codeSnippet: `class Singleton {
    private static final Singleton instance = new Singleton();
    private Singleton() {} // private constructor

    public static Singleton getInstance() {
        return instance;
    }
}`,
    runnableCode: `class Singleton {
    private static final Singleton instance = new Singleton();
    private Singleton() {}

    public static Singleton getInstance() {
        return instance;
    }
}

public class Main {
    public static void main(String[] args) {
        Singleton s1 = Singleton.getInstance();
        Singleton s2 = Singleton.getInstance();
        System.out.println("Same Singleton instance? " + (s1 == s2));
    }
}`,
    expectedOutput: 'Same Singleton instance? true',
    commonMistake: 'Making a constructor private and forgetting that subclasses outside (or even inside unless nested) cannot extend that class because `super()` is inaccessible.',
    interviewTip: 'Mention a side effect: a class with only a private constructor cannot be subclassed externally!',
    followUps: ['How can reflection break a private constructor, and why are Enum Singletons immune?', 'Why does `java.lang.Math` have a private constructor?'],
  },
  {
    id: 'oops-q016',
    qNum: 16,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'Can a class have multiple constructors? How?',
    quickAnswer:
      'Yes, through constructor overloading: defining multiple constructors in the same class with different parameter counts, parameter types, or parameter order.',
    detailedExplanation:
      'A class commonly needs flexible ways to instantiate objects—e.g., empty defaults, just a brand, or full brand + speed. You define multiple constructors all bearing the exact class name as long as their parameter signatures differ. The compiler resolves which constructor to invoke at compile time based on the arguments passed to `new` or `this(...)`.',
    keyPoints: [
      'Signatures must differ in number, type, or order of parameters.',
      'All overloaded constructors share the class name and have no return type.',
      'Frequently combined with `this(...)` constructor chaining to eliminate duplicated validation/setup logic.',
    ],
    codeSnippet: `class Car {
    String brand;
    int speed;

    Car() {
        brand = "Unknown";
        speed = 0;
    }
    Car(String brand) {
        this.brand = brand;
        speed = 0;
    }
    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }
}`,
    runnableCode: `class Car {
    String brand;
    int speed;
    Car() { this("Unknown", 0); }
    Car(String brand) { this(brand, 0); }
    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }
}

public class Main {
    public static void main(String[] args) {
        Car a = new Car();
        Car b = new Car("BMW");
        Car c = new Car("Audi", 150);
        System.out.println(a.brand + ":" + a.speed + " | " + b.brand + ":" + b.speed + " | " + c.brand + ":" + c.speed);
    }
}`,
    expectedOutput: 'Unknown:0 | BMW:0 | Audi:150',
    interviewTip: 'Point out that chaining overloaded constructors into one canonical constructor via `this(...)` keeps validation in one place.',
    followUps: ['Can two constructors have identical parameter types in different parameter names?'],
  },
  {
    id: 'oops-q017',
    qNum: 17,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'Can constructors be overloaded?',
    quickAnswer:
      'Yes. Like methods, constructors can be overloaded by varying parameter lists so callers can construct objects in multiple ways.',
    detailedExplanation:
      'Constructor overloading is a classic form of compile-time polymorphism (static binding). Whether you invoke `new Car()`, `new Car("BMW")`, or `new Car("Audi", 150)`, `javac` selects the exact `<init>` descriptor based on the argument types known at compile time. Note that differing only in access modifiers or `throws` clauses does *not* overload a constructor—only the parameter list counts.',
    keyPoints: [
      'Allows constructing objects with optional or varying initialization inputs.',
      'Resolved strictly at compile time by parameter signature.',
      'Standard Java classes like `String`, `ArrayList`, and `Thread` heavily overload constructors.',
    ],
    codeSnippet: `Car c1 = new Car();
Car c2 = new Car("BMW");
Car c3 = new Car("Audi", 150);`,
    commonMistake: 'Trying to declare two single-String constructors (e.g., `Car(String brand)` and `Car(String color)`)—same signature causes a duplicate constructor compile error.',
    interviewTip: 'Give a real JDK example (`new ArrayList<>()`, `new ArrayList<>(capacity)`, `new ArrayList<>(collection)`).',
    followUps: ['What happens if overloaded constructors match a `null` argument ambiguously?'],
  },
  {
    id: 'oops-q018',
    qNum: 18,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'What happens if you define a parameterized constructor but not a default one?',
    quickAnswer:
      'The compiler does NOT generate a default no-arg constructor, so calling `new Car()` with no arguments fails with a compile-time error.',
    detailedExplanation:
      'The Java compiler follows a strict "hands-off once you define any constructor" rule. If you add `Car(String brand) {}` so callers must always supply a brand, `javac` omits `Car()` intentionally rather than silently allowing incomplete objects. Therefore, any `new Car()` call (or an implicit `super()` from a subclass `class ElectricCar extends Car {}`!) will fail compilation unless you explicitly declare `Car() {}` or invoke `super("...")`.',
    keyPoints: [
      'No compiler-generated no-arg constructor exists once any constructor is defined.',
      '`new Car()` results in `constructor Car in class Car cannot be applied to given types`.',
      'Also affects subclasses: any subclass constructor without explicit `super(arg)` will fail on its implicit `super()`.',
    ],
    codeSnippet: `class Car {
    Car(String brand) {}
}

// Car c = new Car(); // Compile-time Error!`,
    commonMistake: 'Forgetting that subclasses break too when a parent removes its no-arg constructor.',
    interviewTip: 'Mention the subclass `super()` pitfall—especially common in Frameworks (JPA/Jackson) that also require a no-arg constructor for reflection.',
    followUps: ['Why do frameworks like Hibernate/JPA and Jackson require a no-arg constructor?'],
  },
  {
    id: 'oops-q019',
    qNum: 19,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'Can a constructor call another constructor? How?',
    quickAnswer:
      'Yes, using `this(...)` inside the same class (or `super(...)` to invoke a parent constructor). In Java, `this(...)` MUST be the very first statement in the constructor body.',
    detailedExplanation:
      'Java supports intra-class constructor delegation via `this(arguments)`. Placing `this("Unknown", 0);` on line 1 delegates initialization to the matching overloaded constructor before executing the rest of the current constructor’s body. Why must `this(...)` be first? Because object state must be properly initialized bottom-to-top before any subsequent lines read fields or invoke methods on `this`. Note: recursive constructor calls (`A()` calling `A()`) are caught at compile time.',
    keyPoints: [
      '`this(...)` invokes an overloaded constructor within the same class.',
      'Must be the very first statement inside the constructor.',
      'Java forbids recursive cycles between constructors at compile time.',
    ],
    codeSnippet: `class Car {
    String brand;
    int speed;

    Car() {
        this("Unknown", 0); // must be first statement
    }
    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }
}`,
    runnableCode: `class Car {
    String brand;
    int speed;

    Car() {
        this("Unknown", 0);
        System.out.println("Default delegating constructor finished");
    }
    Car(String brand, int speed) {
        this.brand = brand;
        this.speed = speed;
    }
}

public class Main {
    public static void main(String[] args) {
        Car c = new Car();
        System.out.println(c.brand + " " + c.speed);
    }
}`,
    expectedOutput: 'Default delegating constructor finished\nUnknown 0',
    commonMistake: 'Writing `System.out.println(...)` or assigning a field *before* `this(...)`—which causes a compile error (`call to this must be first statement`).',
    interviewTip: 'Highlight that only ONE of `this()` or `super()` can appear as the first line—never both.',
    followUps: ['Can `this()` appear inside a normal method?'],
  },
  {
    id: 'oops-q020',
    qNum: 20,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Intermediate',
    question: 'What is constructor chaining?',
    quickAnswer:
      'Constructor chaining is the sequence of calling one constructor from another—either within the same class via `this(...)` or up the inheritance hierarchy via `super(...)`—to initialize an object completely without code duplication.',
    detailedExplanation:
      'Whenever an object of a subclass is instantiated, the JVM guarantees every ancestor down from `java.lang.Object` initializes its state first. Within the same class, lighter constructors delegate to a master constructor with `this(...)`. At the top of that chain, a constructor calls `super(...)` (implicitly inserted if omitted) to initialize parent fields before the child constructor body executes.',
    keyPoints: [
      'Same-class chaining uses `this(...)`; parent-class chaining uses `super(...)`.',
      'Parent class part of the object always completes initialization before child constructor body runs.',
      'Eliminates duplicated initialization logic across overloaded constructors and subclasses.',
    ],
    codeSnippet: `class Vehicle {
    Vehicle() { System.out.println("Vehicle created"); }
}

class Car extends Vehicle {
    Car() {
        super(); // parent constructor runs first
        System.out.println("Car created");
    }
}`,
    runnableCode: `class Vehicle {
    Vehicle() { System.out.println("Vehicle created"); }
}

class Car extends Vehicle {
    Car() {
        super();
        System.out.println("Car created");
    }
}

public class Main {
    public static void main(String[] args) {
        new Car();
    }
}`,
    expectedOutput: 'Vehicle created\nCar created',
    commonMistake: 'Forgetting that if you omit `super()` and `this()`, the compiler silently inserts `super()` as line 1.',
    interviewTip: 'Trace execution order explicitly: `Object` -> `GrandParent` -> `Parent` -> `Child`.',
    followUps: ['What happens during constructor chaining if a parent method called from parent constructor is overridden in the child?'],
  },
  {
    id: 'oops-q021',
    qNum: 21,
    stageId: 'stage1-fundamentals',
    subsection: 'B. Constructors & Initialization',
    difficulty: 'Beginner',
    question: 'Can we inherit constructors from the parent class?',
    quickAnswer:
      'No, constructors are never inherited in Java because each class is responsible for initializing its own state and constructors are tightly bound to their declaring class name.',
    detailedExplanation:
      'If constructors were inherited, a subclass `Dog` would have a constructor named `Animal(...)`, violating Java’s rule that constructor names must match their declaring class. Instead, a subclass defines its own constructors and invokes the parent’s constructor explicitly with `super(...)` (or relies on an implicit `super()` if the parent has a no-arg constructor).',
    keyPoints: [
      'Constructors are not members of a class in the inheritance sense and are never inherited.',
      'Subclass must declare its own constructors (or rely on compiler default no-arg constructor).',
      'Subclass constructors still invoke parent constructors via `super(...)`.',
    ],
    codeSnippet: `class Parent {
    Parent(String name) {}
}
class Child extends Parent {
    Child(String name) { super(name); } // must explicitly invoke super
}`,
    commonMistake: 'Thinking `class Child extends Parent {}` automatically gives `Child` a `new Child("abc")` constructor when `Parent` only defines `Parent(String)`.',
    interviewTip: 'Explain *why* conceptually: inheriting a constructor would mean calling `Parent()` to construct a `Child`, violating encapsulation of `Child`’s own new fields.',
    followUps: ['Why does compiler give an error on `class Child extends Parent {}` if `Parent` has only `Parent(int x)`?'],
  },
  {
    id: 'oops-q022',
    qNum: 22,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'What is this keyword in Java?',
    quickAnswer:
      '`this` is a reference variable pointing to the current object instance whose method or constructor is executing.',
    detailedExplanation:
      'Every instance method and constructor receives a hidden reference to the invoking object called `this`. It solves parameter shadowing (`this.name = name;`), invokes overloaded constructors (`this(...)`), passes the current instance as a parameter to external methods/listeners (`register(this)`), enables fluent builder chaining (`return this;`), and distinguishes outer vs inner class instances (`Outer.this`).',
    keyPoints: [
      'Disambiguates instance variables from shadowed local/parameter variables.',
      'Invokes overloaded constructors in the same class via `this(...)`.',
      'Can be passed as an argument (`doWork(this)`) or returned for method chaining (`return this;`).',
    ],
    codeSnippet: `class Person {
    String name;
    Person(String name) {
        this.name = name; // 'this.name' refers to instance variable
    }
    void printPerson() {
        System.out.println(this.name);
    }
}`,
    runnableCode: `class Person {
    String name;
    Person(String name) {
        this.name = name;
    }
    void printPerson() {
        System.out.println(this.name);
    }
}

public class Main {
    public static void main(String[] args) {
        Person p = new Person("Alice");
        p.printPerson();
    }
}`,
    expectedOutput: 'Alice',
    commonMistake: 'Writing `name = name;` inside a constructor—this reassigns the local parameter to itself and leaves `this.name` as `null`!',
    interviewTip: 'List at least 3 concrete uses of `this`: field disambiguation, `this()` chaining, and returning/passing current instance.',
    followUps: ['How do you access an outer class’s `this` from an inner class?'],
  },
  {
    id: 'oops-q023',
    qNum: 23,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'What is a static variable in Java?',
    quickAnswer:
      'A `static` variable belongs to the class itself rather than individual objects, is stored once in class memory (Metaspace/static heap mirror), and is shared across every instance.',
    detailedExplanation:
      'When a `Counter` class declares `static int count = 0;`, creating `c1` and `c2` increments the *same single variable*, resulting in `Counter.count == 2`. Static variables are initialized once at class-loading time (before any constructor or `main` touches the class) and live as long as the class stays loaded.',
    keyPoints: [
      'Belongs to the class, not any individual object.',
      'Shared single copy across all instances—perfect for constants and class-wide counters.',
      'Stored in class memory (Metaspace / Class mirror object), not per-instance on the object heap.',
    ],
    codeSnippet: `class Counter {
    static int count = 0;
    Counter() { count++; }
}
Counter c1 = new Counter();
Counter c2 = new Counter();
System.out.println(Counter.count); // 2`,
    runnableCode: `class Counter {
    static int count = 0;
    Counter() { count++; }
}

public class Main {
    public static void main(String[] args) {
        new Counter();
        new Counter();
        System.out.println("Total instances created: " + Counter.count);
    }
}`,
    expectedOutput: 'Total instances created: 2',
    interviewTip: 'Be ready to explain why `Counter.count` is 2 even across two separate `new Counter()` objects.',
    followUps: ['In a multithreaded application, what goes wrong with `count++` on a static variable?'],
  },
  {
    id: 'oops-q024',
    qNum: 24,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'What is a static method in Java?',
    quickAnswer:
      'A `static` method belongs to the class rather than any instance, can be invoked via `ClassName.method()` without creating an object, cannot use `this`/`super`, and can directly access only static members.',
    detailedExplanation:
      'Because a static method is bound to the class itself at compile time (early/static binding), it does not require an instantiated object to execute—which is precisely why `main` must be `static`. Static methods are ideal for stateless utility operations (like `Math.max()`, `Collections.sort()`, `Integer.parseInt()`). They cannot access instance variables/methods directly without an object reference, and cannot be overridden (redeclaring one in a subclass causes *method hiding*).',
    keyPoints: [
      'Called using `ClassName.method()` with no object creation needed.',
      'Can access static variables and call other static methods directly.',
      'Cannot use `this` or `super`, and cannot be overridden via dynamic polymorphism.',
    ],
    codeSnippet: `class Demo {
    static int x = 10;
    static void printX() {
        System.out.println(x);
    }
}
Demo.printX(); // 10`,
    runnableCode: `class Demo {
    static int x = 10;
    static void printX() {
        System.out.println(x);
    }
}

public class Main {
    public static void main(String[] args) {
        Demo.printX();
    }
}`,
    expectedOutput: '10',
    commonMistake: 'Trying to mark a `static` method `@Override` in a subclass—`javac` rejects `@Override` on static methods.',
    interviewTip: 'Mention `main()` and `Math.*` utilities as proof of why static methods exist without object state.',
    followUps: ['Why can a static method in an interface NOT be overridden?'],
  },
  {
    id: 'oops-q025',
    qNum: 25,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'Difference between instance variables and static variables?',
    quickAnswer:
      'Instance variables exist per object on the Heap and are accessed through an object reference; static variables exist once per class in class memory and are shared across all objects.',
    detailedExplanation:
      'Every time `new` runs, space for every instance variable is allocated afresh on the Heap and garbage-collected when that object dies. Static variables are initialized once when the ClassLoader links/initializes the class and persist until the class unloads. Accessing static variables via class name (`ClassName.x`) signals shared class-level state cleanly.',
    keyPoints: [
      'Cardinality: N copies for N objects vs 1 copy per class.',
      'Lifetime: Tied to object lifecycle vs tied to class lifecycle.',
      'Access syntax: `obj.field` vs `ClassName.field`.',
    ],
    comparisonTable: {
      caption: 'Instance Variable vs Static Variable',
      headers: ['Aspect', 'Instance Variable', 'Static Variable'],
      rows: [
        ['Ownership', 'Belongs to object', 'Belongs to class'],
        ['Copy Count', 'Unique per object', 'Shared single copy across all objects'],
        ['Storage', 'Stored on Heap inside object', 'Stored in Class/Method area'],
        ['Access', 'Accessed via object reference', 'Accessed via class name'],
      ],
    },
    interviewTip: 'Always pair Ownership + Storage + Copy Count cleanly.',
    followUps: ['Are static variables initialized before static blocks or in declaration order?'],
  },
  {
    id: 'oops-q026',
    qNum: 26,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'What are getters and setters? Why do we use them?',
    quickAnswer:
      'Getters and setters are public/protected methods used to safely read and update `private` fields, enforcing encapsulation, input validation, and access control.',
    detailedExplanation:
      'Instead of exposing raw fields (`public String name`), hiding fields with `private` and exposing `getName()` / `setName(...)` puts a gatekeeper in front of object state. Inside a setter, you can reject invalid/null values (`if (name != null && !name.isEmpty())`), log audits, trigger notifications, or enforce invariants. Later, you can refactor internal representation without breaking external callers.',
    keyPoints: [
      'Implement encapsulation by pairing `private` state with controlled accessor/mutator methods.',
      'Enable validation before mutating object fields (preventing corrupted/invalid state).',
      'Support read-only (getter only), write-only (setter only), or defensive copying for mutable objects.',
    ],
    codeSnippet: `class Person {
    private String name;

    public String getName() { return name; }
    public void setName(String name) {
        if (name != null && !name.isEmpty()) this.name = name;
    }
}`,
    runnableCode: `class Person {
    private String name;
    public String getName() { return name; }
    public void setName(String name) {
        if (name != null && !name.isEmpty()) this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Person p = new Person();
        p.setName("Bob");
        p.setName(""); // ignored due to validation
        System.out.println(p.getName());
    }
}`,
    expectedOutput: 'Bob',
    commonMistake: 'Writing getters/setters that directly return or store mutable objects like `Date` or `List` without defensive copying.',
    interviewTip: 'Highlight validation + future internal refactoring freedom as the two strongest reasons beyond "syntax convention".',
    followUps: ['What happens if a getter returns a mutable `List` directly?'],
  },
  {
    id: 'oops-q027',
    qNum: 27,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'Can a static method access instance variables?',
    quickAnswer:
      'No—not directly, because instance variables belong to object instances while static methods belong to the class. You must pass or construct an explicit object reference (`obj.x`) to access them.',
    detailedExplanation:
      'Without an object reference, the JVM has no way to know which object’s copy of an instance variable to read. Passing `Demo obj` into `static void printX(Demo obj)` resolves that ambiguity explicitly because `obj` holds a concrete Heap address pointing to a `Demo` object.',
    keyPoints: [
      'Direct access to `x` inside `static void printX()` fails compilation.',
      'Indirect access via an explicit object reference `obj.x` compiles and works properly.',
    ],
    codeSnippet: `class Demo {
    int x = 5;
    static void printX(Demo obj) {
        System.out.println(obj.x); // works via explicit reference
    }
}`,
    runnableCode: `class Demo {
    int x = 5;
    static void printX(Demo obj) {
        System.out.println(obj.x);
    }
}

public class Main {
    public static void main(String[] args) {
        Demo obj = new Demo();
        Demo.printX(obj);
    }
}`,
    expectedOutput: '5',
    interviewTip: 'Answer "Not directly, yes via an explicit object reference" and show the 2-line `printX(Demo obj)` snippet.',
    followUps: ['Can a static nested class access private instance fields of the outer class via an outer instance reference?'],
  },
  {
    id: 'oops-q028',
    qNum: 28,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'Can this be used in a static method?',
    quickAnswer:
      'No. `this` represents the current object instance, whereas static methods belong to the class and execute without any object context.',
    detailedExplanation:
      'In Java bytecode, instance methods receive local variable slot `0` reserved for `this`, whereas static methods start their parameter list directly at slot `0` with no `this` pointer passed by `invokestatic`. Using `this` or `super` anywhere inside a static method or `static {}` initializer block fails compilation immediately (`non-static variable this cannot be referenced from a static context`).',
    keyPoints: [
      '`this` and `super` are both illegal inside `static` methods and `static {}` blocks.',
      'Static methods execute via `invokestatic` without an instance receiver.',
    ],
    codeSnippet: `class Demo {
    static void test() {
        // System.out.println(this); // Compile-time Error!
    }
}`,
    commonMistake: 'Forgetting `super` is also prohibited in static methods for the exact same reason.',
    interviewTip: 'State clearly: static = class context (no `this`, no `super`), instance = object context.',
    followUps: ['How does `invokestatic` differ from `invokevirtual` in JVM bytecode?'],
  },
  {
    id: 'oops-q029',
    qNum: 29,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'What happens if you don’t use getters/setters and make variables public?',
    quickAnswer:
      'Encapsulation is broken: any external class can assign invalid states directly (e.g., negative salary or null values), bypassing validation and tightly coupling callers to internal field names/types.',
    detailedExplanation:
      'Exposing mutable `public` fields removes your class’s ability to defend its invariants. External classes can write `account.balance = -50000;` directly, and if you later decide to store `balanceCents` as a `long` instead of a `double`, every caller across the codebase breaks. Public fields are only acceptable for immutable compile-time constants (`public static final`).',
    keyPoints: [
      'Breaks data hiding and invariants—invalid values cannot be blocked.',
      'Creates tight coupling to internal representation, making refactoring expensive.',
      'Impedes debugging because field mutations can occur anywhere without breakpoints in a setter.',
    ],
    codeSnippet: `class Account {
    public double balance; // Dangerous: account.balance = -9999; compiles!
}`,
    interviewTip: 'Mention refactoring flexibility: with getters/setters you can change internal types/formulas without breaking callers.',
    followUps: ['When *is* a `public` field acceptable in Java?'],
  },
  {
    id: 'oops-q030',
    qNum: 30,
    stageId: 'stage1-fundamentals',
    subsection: 'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    difficulty: 'Beginner',
    question: 'Can static variables and methods be accessed via objects?',
    quickAnswer:
      'Yes, Java syntax allows `obj.staticVar` and `obj.staticMethod()`, but it is strongly discouraged because it misleads readers into thinking the member belongs to the object rather than the class.',
    detailedExplanation:
      'Even if you write `obj.count`—or astonishingly even `((Demo) null).printHello()`!—the compiler looks only at the *compile-time declared type* of `obj`, strips the reference at compile time, and emits access directly to `Demo.count` or `Demo.printHello()`. Because it ignores runtime polymorphism and still works on a `null` reference, IDEs emit warnings (`Static member accessed via instance reference`) and clean code always uses `Demo.count`.',
    keyPoints: [
      'Allowed by syntax, discouraged by convention and static analysis tools.',
      'Resolved via the *reference type* at compile time, NOT the runtime object.',
      'Works even on a `null` typed reference without throwing `NullPointerException`!',
    ],
    codeSnippet: `class Demo {
    static int count = 0;
}

Demo obj = new Demo();
System.out.println(obj.count);  // Compiles, but misleading
System.out.println(Demo.count); // Recommended`,
    runnableCode: `class Demo {
    static int count = 42;
}

public class Main {
    public static void main(String[] args) {
        Demo obj = null; // Even null reference works because compiler resolves via Demo type!
        System.out.println("Via null ref: " + obj.count);
        System.out.println("Via class   : " + Demo.count);
    }
}`,
    expectedOutput: 'Via null ref: 42\nVia class   : 42',
    commonMistake: 'Thinking `obj.staticMethod()` triggers runtime polymorphism if `obj` holds a subclass object (it causes method hiding instead).',
    interviewTip: 'Drop the classic interview nugget: `Demo d = null; System.out.println(d.count);` runs *without* throwing NullPointerException!',
    followUps: ['Why does `((Demo) null).staticMethod()` not throw `NullPointerException`?'],
  },

  // =========================================================================
  // STAGE 2: ENCAPSULATION (Q31–Q50)
  // =========================================================================
  {
    id: 'oops-q031',
    qNum: 31,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'What is encapsulation in Java?',
    quickAnswer:
      'Encapsulation is the OOP mechanism of bundling data (variables) and behavior (methods) together into a single class while restricting direct external access to internal state.',
    detailedExplanation:
      'Often described as "data hiding + controlled access", encapsulation uses a `class` as a protective capsule around fields (`private`) and exposes behavior (`public` methods, getters, setters) as the sole gateway. Rather than trusting callers to maintain invariants manually, the object safeguards its own integrity by validating inputs, computing derived state cleanly, and hiding internal representations.',
    keyPoints: [
      'Bundles state (fields) and behavior (methods) in one cohesive unit.',
      'Uses `private` visibility on internal fields to forbid unchecked direct mutation.',
      'Exposes public controlled methods (`setName`, `deposit`) that uphold class invariants.',
    ],
    codeSnippet: `class Person {
    private String name; // hidden state

    public void setName(String name) { this.name = name; } // controlled access
    public String getName() { return name; }
}`,
    runnableCode: `class Person {
    private String name;
    public void setName(String name) { this.name = name; }
    public String getName() { return name; }
}

public class Main {
    public static void main(String[] args) {
        Person p = new Person();
        p.setName("Ananya");
        System.out.println(p.getName());
    }
}`,
    expectedOutput: 'Ananya',
    realWorldAnalogy: 'A medical capsule hides its active powder inside a protective outer shell.',
    interviewTip: 'Define both halves cleanly: bundling state + behavior AND restricting direct field access.',
    followUps: ['Can a class be poorly encapsulated even if its fields are private?'],
  },
  {
    id: 'oops-q032',
    qNum: 32,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'Why is encapsulation important in OOP?',
    quickAnswer:
      'Encapsulation protects object state from accidental corruption, makes code easier to maintain and refactor without breaking callers, enables modular development, and prevents unintended side effects.',
    detailedExplanation:
      'In real-world enterprise codebases, hundreds of callers might interact with a domain entity like `Order` or `BankAccount`. Encapsulation draws a stable boundary around internal state so teams can add validation, change backing data structures, enforce security checks, or add thread-safety synchronization inside a class without touching any external callers.',
    keyPoints: [
      'Data Integrity: blocks invalid states (negative ages, empty IDs, overdrawn balances).',
      'Maintainability & Refactorability: internal implementation changes stay isolated to one file.',
      'Modularity & Team Collaboration: teams rely on stable method contracts rather than internal fields.',
    ],
    interviewTip: 'Anchor your answer around concrete software engineering benefits: validation, safe refactoring, and reduced coupling.',
    followUps: ['How does encapsulation relate to loose coupling?'],
  },
  {
    id: 'oops-q033',
    qNum: 33,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'How does encapsulation differ from abstraction?',
    quickAnswer:
      'Encapsulation hides internal data and implementation details at the object level using access modifiers and getters/setters; abstraction hides system complexity at the design/interface level, showing only *what* an object can do.',
    detailedExplanation:
      'Think of abstraction as the *external contract* (you interact with `Payment.pay(amount)` without caring how Stripe or UPI connects), while encapsulation is the *protective packaging* keeping `BankAccount.balance` `private` so outsiders cannot tamper with it directly. Abstraction focuses on hiding unnecessary design complexity ("What it does"), whereas encapsulation focuses on guarding internal data ("How data is protected and managed").',
    keyPoints: [
      'Encapsulation = data hiding & protective bundling (`private` fields + controlled methods).',
      'Abstraction = hiding complexity & implementation (`abstract` classes + `interface`s).',
      'They work together: interfaces provide abstraction, while implementing classes use encapsulation internally.',
    ],
    comparisonTable: {
      caption: 'Encapsulation vs Abstraction',
      headers: ['Dimension', 'Encapsulation', 'Abstraction'],
      rows: [
        ['Focus', 'How an object stores/protects its data', 'What essential behavior an object exposes'],
        ['Mechanism', 'Access modifiers (`private`) + getters/setters', '`abstract` classes and `interface`s'],
        ['Level', 'Implementation / object-state level', 'Design / architectural contract level'],
      ],
    },
    interviewTip: 'Remember the 1-liner: "Abstraction hides complexity (what), Encapsulation hides data (how it’s guarded)."',
    followUps: ['Can you achieve abstraction without encapsulation, or vice versa?'],
  },
  {
    id: 'oops-q034',
    qNum: 34,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'What is data hiding and how does Java achieve it?',
    quickAnswer:
      'Data hiding restricts outside classes from reading or modifying internal object state directly. Java achieves it by marking fields `private` and exposing controlled `public` methods (getters, setters, domain operations).',
    detailedExplanation:
      'Data hiding is the defensive backbone of encapsulation. For instance, in `BankAccount`, marking `private double balance` prevents callers from writing `acc.balance = 1_000_000;`. Instead, callers must go through `deposit(amount)` (which verifies `amount > 0`) and `getBalance()` (which could verify caller permissions or log access).',
    keyPoints: [
      'Prevents unauthorized or unvalidated direct access to an object’s internal variables.',
      'Achieved primarily with `private` fields combined with validated `public` methods.',
      'Domain methods like `deposit(amount)` are often even stronger encapsulation than raw setters.',
    ],
    codeSnippet: `class BankAccount {
    private double balance; // hidden state

    public double getBalance() { return balance; } // controlled read
    public void deposit(double amount) {
        if (amount > 0) balance += amount;        // validated write
    }
}`,
    runnableCode: `class BankAccount {
    private double balance;
    public double getBalance() { return balance; }
    public void deposit(double amount) {
        if (amount > 0) balance += amount;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount();
        acc.deposit(500);
        acc.deposit(-100); // blocked safely
        System.out.println("Balance: " + acc.getBalance());
    }
}`,
    expectedOutput: 'Balance: 500.0',
    interviewTip: 'Bonus insight: prefer behavioral methods like `deposit(amount)` over blind `setBalance(x)` because they express domain rules cleanly.',
    followUps: ['What are the four access modifiers in Java and their exact scopes?'],
  },
  {
    id: 'oops-q035',
    qNum: 35,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'What are the key features that enable encapsulation in Java?',
    quickAnswer:
      'Encapsulation in Java is enabled by (1) `private` fields to hide internal data, (2) controlled getters/setters or domain methods, (3) `final` for immutable state, and (4) Java’s 4 access modifiers (`private`, package-private, `protected`, `public`).',
    detailedExplanation:
      'Java provides explicit language-level visibility controls baked into bytecode verification. By declaring fields `private`, fields `final` when immutable, classes package-private when internal to a module, and only stable methods `public`, Java lets authors design tight, defensive APIs where invariants cannot be bypassed externally (except via explicit reflection).',
    keyPoints: [
      'Private variables: block direct external field read/write.',
      'Public/protected getters, setters, and domain methods: validate and govern state changes.',
      '`final` keyword: enforces write-once immutability on fields.',
      'Access modifiers (`private`, default, `protected`, `public`): fine-grained package and hierarchy visibility.',
    ],
    interviewTip: 'Mention Java 9+ modules (`module-info.java`) too for package-level encapsulation if interviewing for senior roles.',
    followUps: ['How does package-private (default) access differ from `protected`?'],
  },
  {
    id: 'oops-q036',
    qNum: 36,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Intermediate',
    question: 'Can encapsulation exist without access modifiers?',
    quickAnswer:
      'Not fully in Java. Without access modifiers, members default to package-private, meaning any other class in the same package can modify variables directly and bypass encapsulation.',
    detailedExplanation:
      'When you omit `private`, `protected`, or `public`, Java assigns package-private (default) visibility. While classes in *other* packages are blocked, sibling classes in the *same* package can directly mutate your object fields without calling validation methods. Therefore, true defensive encapsulation in Java relies on explicitly enforcing `private` fields.',
    keyPoints: [
      'Omitting a modifier yields package-private access—not private.',
      'Any class in the same package can freely modify unprotected fields.',
      'True strict encapsulation requires `private` (paired with controlled methods or defensive copies).',
    ],
    codeSnippet: `class Wallet {
    double cash; // package-private: any class in same package can set wallet.cash = -50!
}`,
    commonMistake: 'Assuming omitting a keyword makes a field `private` (unlike C++, where class members are private by default).',
    interviewTip: 'Contrast Java with C++/Python: C++ defaults to `private`, whereas Java defaults to package-private!',
    followUps: ['What is the most restrictive vs least restrictive access modifier in Java?'],
  },
  {
    id: 'oops-q037',
    qNum: 37,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Intermediate',
    question: 'Is encapsulation only about making variables private?',
    quickAnswer:
      'No. Making variables `private` is only half of encapsulation—it also requires controlling *how* state is read/mutated via validated methods, invariant checks, defensive copies, and immutability.',
    detailedExplanation:
      'If a class blindly generates raw public getters and setters for every single `private` field—including mutable collections like `List<Item>`—it behaves almost identically to public fields, because callers can mutate `obj.getItems().clear()`. True encapsulation protects invariants through domain methods (`addItem`, `withdraw`), validation, read-only views (`List.copyOf`), or immutable designs.',
    keyPoints: [
      'Private variables alone are data hiding; encapsulation combines hiding + behavioral control.',
      'Includes input validation, audit logging, and derived computations.',
      'Requires defensive copying or unmodifiable views when exposing mutable references like `Date`, arrays, or `List`.',
    ],
    interviewTip: 'Call out the "anemic getter/setter trap"—returning a mutable list directly violates true encapsulation even when the field is private.',
    followUps: ['How do you safely expose a `private List<String>` field from a getter?'],
  },
  {
    id: 'oops-q038',
    qNum: 38,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'How does encapsulation improve code maintainability and flexibility?',
    quickAnswer:
      'Encapsulation decouples internal representation from external callers, letting you alter formulas, caching, validation, or field types internally without rewriting code outside the class.',
    detailedExplanation:
      'Consider `Employee`: if callers use `emp.getSalary()`, you can later add a 10% bonus formula (`return salary * 1.1;`), store salary in cents (`long`), or load it from a cache—all without modifying a single caller line. Similarly, adding validation inside `setSalary()` protects every caller automatically.',
    keyPoints: [
      'Internal formulas, caching, or storage types can evolve without breaking external code.',
      'Validation rules live in one place rather than scattered across callers.',
      'Simplifies debugging since all state changes pass through predictable methods.',
    ],
    codeSnippet: `class Employee {
    private double salary;

    public void setSalary(double salary) {
        if (salary > 0) this.salary = salary;
    }
    public double getSalary() {
        return salary * 1.1; // internal logic can evolve without breaking callers
    }
}`,
    runnableCode: `class Employee {
    private double salary;
    public void setSalary(double salary) {
        if (salary > 0) this.salary = salary;
    }
    public double getSalary() {
        return salary * 1.1;
    }
}

public class Main {
    public static void main(String[] args) {
        Employee e = new Employee();
        e.setSalary(50000);
        System.out.println("Effective compensation: " + e.getSalary());
    }
}`,
    expectedOutput: 'Effective compensation: 55000.0',
    interviewTip: 'Walk through a concrete example like adding a bonus calculation inside `getSalary()` without changing any caller.',
    followUps: ['How does encapsulation relate to the Open-Closed Principle?'],
  },
  {
    id: 'oops-q039',
    qNum: 39,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'What will happen if we make instance variables public?',
    quickAnswer:
      'Any class can read or overwrite those variables directly without validation—causing invalid object states, broken invariants, tightly coupled code, and hard-to-trace bugs.',
    detailedExplanation:
      'Once an instance field is `public`, you surrender control over its lifecycle. External modules can set invalid states (`age = -5`, `status = null`), depend directly on that exact field name and primitive type (making refactoring impossible without touching every consumer), and introduce subtle multithreading or side-effect bugs.',
    keyPoints: [
      'Causes invalid states (no validation boundary).',
      'Breaks object integrity and class invariants.',
      'Leads to tightly coupled, fragile codebases.',
    ],
    interviewTip: 'Briefly contrast mutable `public` fields with `public static final` constants, which are safe because they cannot be reassigned.',
    followUps: ['Is a `public final List<String>` field safe or unsafe?'],
  },
  {
    id: 'oops-q040',
    qNum: 40,
    stageId: 'stage2-encapsulation',
    subsection: 'A. Core Concept',
    difficulty: 'Beginner',
    question: 'What are the disadvantages of not using encapsulation?',
    quickAnswer:
      'Skipping encapsulation increases the risk of corrupted/invalid data, makes refactoring and maintenance brittle, degrades modularity and reuse, and makes team collaboration error-prone.',
    detailedExplanation:
      'Without encapsulation, classes act as naked data bags ("spaghetti structs") where business rules end up duplicated across dozens of services. Debugging state corruption requires hunting every direct field assignment across the entire repository, unit testing becomes harder, and concurrent modifications become virtually impossible to synchronize.',
    keyPoints: [
      'Higher risk of invalid data and invariant violations across callers.',
      'Much harder to maintain, synchronize, debug, and refactor code.',
      'Poor modularity and reusability; components become tightly coupled.',
      'Error-prone team development when multiple developers directly mutate shared fields.',
    ],
    interviewTip: 'Frame disadvantages in terms of production cost: duplicated validation, fragile refactoring, and harder concurrency control.',
    followUps: ['Why do people still create `record` types or DTOs if encapsulation hides fields?'],
  },
  {
    id: 'oops-q041',
    qNum: 41,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'What are getters and setters in Java?',
    quickAnswer:
      'Getters are methods that retrieve values of private variables (`getX()` / `isX()`), and setters are methods that update private variables safely (`setX(val)`), providing controlled access.',
    detailedExplanation:
      'Following standard JavaBeans naming conventions, a getter starts with `get` (or `is` for primitive `boolean`) and takes no arguments, while a setter starts with `set`, returns `void`, and accepts the new value. Together they form the clean API boundary around private fields.',
    keyPoints: [
      'Getter: returns field value (can compute derived values or return defensive copies).',
      'Setter: mutates field value after enforcing validation rules.',
      'Follows JavaBeans convention (`getName`/`setName`, `isActive`/`setActive`), expected by Spring/Jackson/Hibernate.',
    ],
    interviewTip: 'Mention the `isProperty()` convention for primitive `boolean` fields.',
    followUps: ['What does Java’s `record` syntax generate instead of `getX()`?'],
  },
  {
    id: 'oops-q042',
    qNum: 42,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'Why do we use getters and setters instead of accessing variables directly?',
    quickAnswer:
      'We use getters and setters to validate inputs before mutating state, hide internal implementation behind an encapsulated contract, and allow internal refactoring without breaking callers.',
    detailedExplanation:
      'Direct field access locks callers into the exact storage layout forever. With getters and setters, you gain: (1) input validation (`salary > 0`), (2) lazy initialization or caching inside getters, (3) authorization/logging hooks, and (4) binary compatibility for future code changes.',
    keyPoints: [
      'Input validation before assigning state.',
      'Encapsulates data and hides storage details.',
      'Allows future internal changes without touching external callers.',
    ],
    interviewTip: 'Highlight that lazy loading or audit logging in getters is impossible with raw direct field access.',
    followUps: ['When might you replace setters with domain methods like `promote()` or `applyDiscount()`?'],
  },
  {
    id: 'oops-q043',
    qNum: 43,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'Can we have only a getter or only a setter in a class? Why?',
    quickAnswer:
      'Yes! Defining only a getter creates a read-only property (e.g., `userId`, `createdAt`), while defining only a setter creates a write-only property (e.g., setting a raw password hash without exposing it back).',
    detailedExplanation:
      'Fine-grained read/write asymmetry is one of the primary advantages of getters and setters over public fields. Read-only fields (`getter` only, initialized in constructor) guarantee clients cannot tamper with IDs or timestamps. Write-only fields (`setter` only) allow external components to supply sensitive secrets (`setPassword`) that are hashed internally and never leaked back via a getter.',
    keyPoints: [
      'Getter-only -> Read-only property (e.g., ID, balance, creation timestamp).',
      'Setter-only -> Write-only property (e.g., password input that is hashed immediately).',
      'Demonstrates asymmetric access control impossible with public fields.',
    ],
    codeSnippet: `class User {
    private final String id = "USR-101"; // read-only
    private String password;             // write-only

    public String getId() { return id; }
    public void setPassword(String pwd) { this.password = pwd; }
}`,
    runnableCode: `class User {
    private final String id = "USR-101";
    private String passwordHash;

    public String getId() { return id; }
    public void setPassword(String pwd) {
        this.passwordHash = "HASH(" + pwd.length() + ")";
    }
    public boolean verify(String candidate) {
        return ("HASH(" + candidate.length() + ")").equals(passwordHash);
    }
}

public class Main {
    public static void main(String[] args) {
        User u = new User();
        u.setPassword("secret");
        System.out.println("ID: " + u.getId() + ", verified: " + u.verify("secret"));
    }
}`,
    expectedOutput: 'ID: USR-101, verified: true',
    interviewTip: 'Use the exact real-world pair: `ID` for getter-only (read-only) and `password` for setter-only (write-only).',
    followUps: ['How does making a field `final` interact with having a setter?'],
  },
  {
    id: 'oops-q044',
    qNum: 44,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'Can you write a simple Java class that demonstrates encapsulation?',
    quickAnswer:
      'Yes—define `private` fields (`name`, `salary`) paired with `public` getters and setters that validate incoming data (e.g., rejecting `salary <= 0`).',
    detailedExplanation:
      'A clean demonstration hides fields with `private`, restricts invalid mutations via conditional checks inside `setSalary`, and keeps state coherent at all times.',
    keyPoints: [
      'Fields `name` and `salary` are strictly `private`.',
      '`setSalary` checks `salary > 0` before updating internal state.',
      'External code reads and mutates state exclusively through public methods.',
    ],
    codeSnippet: `class Employee {
    private String name;
    private double salary;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getSalary() { return salary; }
    public void setSalary(double salary) {
        if (salary > 0) this.salary = salary;
        else System.out.println("Invalid salary");
    }
}`,
    runnableCode: `class Employee {
    private String name;
    private double salary;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getSalary() { return salary; }
    public void setSalary(double salary) {
        if (salary > 0) this.salary = salary;
        else System.out.println("Invalid salary");
    }
}

public class Main {
    public static void main(String[] args) {
        Employee emp = new Employee();
        emp.setName("Rahul");
        emp.setSalary(-500);
        emp.setSalary(65000);
        System.out.println(emp.getName() + " earns " + emp.getSalary());
    }
}`,
    expectedOutput: 'Invalid salary\nRahul earns 65000.0',
    interviewTip: 'Write clean validation inside the setter—don’t write an empty class with bare `this.x = x` only.',
    followUps: ['In production code, what would you do instead of `System.out.println("Invalid salary")`?'],
  },
  {
    id: 'oops-q045',
    qNum: 45,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'How do access modifiers affect encapsulation?',
    quickAnswer:
      '`private` gives strongest encapsulation (class-only), `protected` exposes members to subclasses and same package, default (package-private) exposes to the whole package, and `public` exposes globally (breaking encapsulation if put on mutable fields).',
    detailedExplanation:
      'Access modifiers define the exact concentric rings of visibility in Java. Using the narrowest possible modifier (Principle of Least Privilege) maximizes encapsulation: `private` for fields, package-private or `protected` for internal helpers/hooks, and `public` strictly for intentional API methods.',
    keyPoints: [
      '`private`: visible only inside the declaring class (best for fields).',
      'Default (package-private): visible to all classes in the same package.',
      '`protected`: same package PLUS subclasses in any package.',
      '`public`: visible everywhere; avoid on mutable fields.',
    ],
    comparisonTable: {
      caption: 'Java Access Modifiers Scope',
      headers: ['Modifier', 'Same Class', 'Same Package', 'Subclass (Other Pkg)', 'World / Other Pkg'],
      rows: [
        ['private', 'Yes', 'No', 'No', 'No'],
        ['default (package)', 'Yes', 'Yes', 'No', 'No'],
        ['protected', 'Yes', 'Yes', 'Yes (via inheritance)', 'No'],
        ['public', 'Yes', 'Yes', 'Yes', 'Yes'],
      ],
    },
    interviewTip: 'Remember that `protected` is strictly *wider* than default/package-private—not narrower!',
    followUps: ['Can a top-level class be declared `private` or `protected`?'],
  },
  {
    id: 'oops-q046',
    qNum: 46,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'What is a POJO and how does it represent encapsulation?',
    quickAnswer:
      'POJO stands for Plain Old Java Object—a lightweight Java class holding private fields and public getters/setters without extending special framework classes or implementing framework interfaces.',
    detailedExplanation:
      'Coined to contrast simple domain objects with heavy EJB components, a POJO keeps pure Java semantics: hidden (`private`) fields exposed solely through controlled public getters/setters and simple constructors. Because it stays decoupled from any framework superclass, POJOs remain cleanly encapsulated, easily serializable, and trivial to unit-test.',
    keyPoints: [
      'POJO = Plain Old Java Object (no mandatory framework base classes/annotations).',
      'Encapsulates data via private fields + public getters/setters.',
      'Easy to test, reuse, and pass between UI, service, and persistence layers.',
    ],
    codeSnippet: `class Student {
    private String name;
    private int id;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
}`,
    interviewTip: 'Note the distinction: every JavaBean is a POJO with stricter rules (no-arg constructor, `Serializable`, getter/setter convention), whereas a POJO doesn’t require `Serializable`.',
    followUps: ['What is the difference between a POJO, a JavaBean, and a Java `record`?'],
  },
  {
    id: 'oops-q047',
    qNum: 47,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Intermediate',
    question: 'How does encapsulation support immutability? Give an example.',
    quickAnswer:
      'Encapsulation hides internal fields (`private final`) and omits setters while exposing only getters (plus defensive copies for mutable fields), ensuring an object’s state can never change after construction.',
    detailedExplanation:
      'Immutability (like `java.lang.String`, `Integer`, `LocalDate`) relies directly on encapsulation: without `private` fields, external callers could overwrite `person.name` even without a setter; without hiding mutable internals (`new Date(birthDate.getTime())`), callers could mutate fields through references. Combined with a `final` class so subclasses cannot override getters, encapsulation guarantees thread-safe immutability.',
    keyPoints: [
      '`private final` hides state and blocks reassignment.',
      'No setters prevents external mutation after constructor returns.',
      '`final class` prevents subclasses from overriding behavior to fake mutability.',
    ],
    codeSnippet: `final class Person {
    private final String name;

    Person(String name) { this.name = name; }

    public String getName() { return name; } // no setter -> immutable
}`,
    runnableCode: `final class Person {
    private final String name;
    Person(String name) { this.name = name; }
    public String getName() { return name; }
}

public class Main {
    public static void main(String[] args) {
        Person p = new Person("Meera");
        System.out.println(p.getName());
    }
}`,
    expectedOutput: 'Meera',
    interviewTip: 'Emphasize why immutable objects are automatically thread-safe without synchronization.',
    followUps: ['Why isn’t `private final List<String> tags` alone enough to make a class immutable?'],
  },
  {
    id: 'oops-q048',
    qNum: 48,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Intermediate',
    question: 'How can you make a class immutable using encapsulation?',
    quickAnswer:
      'Five steps: (1) mark class `final`, (2) make all fields `private final`, (3) initialize all fields via constructor (deep-copying mutable inputs), (4) provide NO setters, and (5) return clones/defensive copies of mutable fields from getters.',
    detailedExplanation:
      'If a class takes a `Date` or `ArrayList` in its constructor and assigns `this.items = items;`, the caller still holds a reference to `items` and can mutate the "immutable" object from outside! Deep-copying inside the constructor (`this.items = List.copyOf(items)`) and returning copies in getters completes true deep immutability.',
    keyPoints: [
      'Declare the class `final` (or keep constructors private with static factories) to stop overriding.',
      'Mark every field `private final`.',
      'Provide zero setter methods.',
      'Deep-copy mutable arguments passed into the constructor AND deep-copy mutable fields returned by getters.',
    ],
    codeSnippet: `final class ImmutableUser {
    private final String name;
    private final java.util.List<String> roles;

    public ImmutableUser(String name, java.util.List<String> roles) {
        this.name = name;
        this.roles = java.util.List.copyOf(roles); // defensive unmodifiable copy
    }
    public String getName() { return name; }
    public java.util.List<String> getRoles() { return roles; }
}`,
    commonMistake: 'Forgetting defensive copy inside the constructor or returning a mutable `Date`/array directly from the getter.',
    interviewTip: 'Remembering step 5 (defensive copy on both constructor input AND getter output) immediately sets senior answers apart.',
    followUps: ['How does Java 16 `record` help with shallow immutability, and what trap remains for `List` fields in a record?'],
  },
  {
    id: 'oops-q049',
    qNum: 49,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'How does encapsulation help in teams or large codebases?',
    quickAnswer:
      'Encapsulation restricts who can touch internal state, prevents unexpected side effects across modules, and lets independent teams evolve internal class logic safely behind stable method contracts.',
    detailedExplanation:
      'In multi-team engineering, one team owns the `BillingService` / `Invoice` module while other teams consume its public API. When `Invoice` encapsulates its calculations and tax storage behind clean methods, the owning team can optimize tax lookups, fix rounding, or swap data structures without needing coordinated edits across ten downstream repositories.',
    keyPoints: [
      'Limits surface area where object state can be mutated.',
      'Eliminates cascading bugs and unintended cross-module side effects.',
      'Allows parallel team work: stable public methods decouple internal refactoring from consumers.',
    ],
    interviewTip: 'Tie encapsulation to API stability and safe parallel team development.',
    followUps: ['How do unit tests benefit from encapsulated boundaries?'],
  },
  {
    id: 'oops-q050',
    qNum: 50,
    stageId: 'stage2-encapsulation',
    subsection: 'B. Practical Implementation',
    difficulty: 'Beginner',
    question: 'Give a real-world example representing encapsulation.',
    quickAnswer:
      'An ATM machine: you cannot directly reach inside the cash vault or modify the bank database; you must interact strictly through the controlled ATM screen/keypad interface (which checks PINs and withdrawal limits).',
    detailedExplanation:
      'Just like an ATM wraps physical cash (`private` vault state) and banking rules (`withdraw()`, `checkBalance()` public APIs), an encapsulated Java class exposes safe actions while enforcing validation (PIN check, daily limit, sufficient funds) before letting any transaction modify internal state.',
    keyPoints: [
      'Cash vault & internal bank ledger = `private` fields.',
      'PIN verification & limit validation = setter / domain validation logic.',
      'Screen buttons (`withdraw`, `balanceInquiry`) = `public` API methods.',
    ],
    realWorldAnalogy: 'ATM machine (or car dashboard/steering wheel): you interact with controlled interfaces while complex/sensitive internals remain guarded.',
    interviewTip: 'Explain *why* the ATM analogy shows encapsulation (state safety + validation), not just hiding.',
    followUps: ['Give another real-world example comparing encapsulation and abstraction on the same object (e.g., a Car).'],
  },
];
