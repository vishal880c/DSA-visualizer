import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_OOPS: CppChapter[] = [
  {
    id: 'cpp-ch07-classes-objects',
    order: 7,
    track: 'cpp-oops',
    title: 'Classes, Objects, Access Specifiers, this, static & friend',
    shortTitle: 'Classes & Objects',
    estimatedMinutes: 18,
    definition:
      'A class is a user-defined blueprint bundling state (data members) and behavior (member functions), while an object is a concrete runtime instance allocated in memory according to that blueprint.',
    overview:
      'Build rock-solid OOP foundations: class vs struct defaults, public/private/protected visibility, how member functions receive the hidden this pointer, static shared state, and controlled friend access.',
    subtopics: [
      'Class vs Object & Memory Footprint',
      'Access Specifiers (public, private, protected)',
      'The Implicit this Pointer',
      'static Data/Methods & friend Functions',
    ],
    sections: [
      {
        id: 'blueprint',
        title: 'Classes vs Objects & Access Control',
        definition:
          'Access specifiers enforce compile-time visibility boundaries so internal invariants cannot be silently corrupted from external code.',
        summary:
          'Only data members occupy per-object bytes (plus vptr if virtual); member functions live once in the text segment and receive an implicit this pointer.',
        paragraphs: [
          'In C++, class members default to private while struct members default to public—the ONLY language difference between struct and class.',
          'An empty class still takes 1 byte in memory (sizeof(Empty) == 1) so distinct objects possess distinct memory addresses.',
        ],
        table: {
          caption: 'C++ Access Specifiers Matrix',
          headers: ['Specifier', 'Same Class', 'Derived Class', 'External Caller'],
          rows: [
            ['private (class default)', 'Yes', 'No', 'No'],
            ['protected', 'Yes', 'Yes', 'No'],
            ['public (struct default)', 'Yes', 'Yes', 'Yes'],
          ],
        },
        codeSnippets: [
          {
            title: 'BankAccount with this Pointer, static Counter & friend Inspector',
            code: `#include <iostream>
#include <string>
using namespace std;

class BankAccount {
private:
    string owner;
    double balance;
    static int totalAccounts; // Shared across all instances

public:
    BankAccount(string owner, double balance) {
        this->owner = owner;     // 'this' disambiguates shadowed param
        this->balance = balance;
        totalAccounts++;
    }

    BankAccount& deposit(double amount) {
        if (amount > 0) this->balance += amount;
        return *this; // Enables fluent method chaining
    }

    static int getTotalAccounts() { return totalAccounts; }

    friend void auditAccount(const BankAccount& acc);
};

int BankAccount::totalAccounts = 0;

void auditAccount(const BankAccount& acc) {
    // friend can read private members directly
    cout << "[Audit] " << acc.owner << " -> $" << acc.balance << "\\n";
}

int main() {
    BankAccount a1("Ananya", 1000.0);
    a1.deposit(250.0).deposit(500.0);
    auditAccount(a1);
    cout << "Active accounts: " << BankAccount::getTotalAccounts() << "\\n";
    return 0;
}`,
            output: `[Audit] Ananya -> $1750
Active accounts: 1`,
          },
        ],
      },
      {
        id: 'static-friend',
        title: 'static Members & friend Declarations',
        definition:
          'static class members belong to the class itself rather than any single instance; a friend function/class is granted explicit access to private and protected members.',
        summary:
          'static member functions have no this pointer because they are called without an object instance.',
        paragraphs: [
          'Use friend sparingly—principally for symmetric operator overloading (like operator<<) or tightly coupled iterator classes where exposing public setters would break encapsulation.',
        ],
        callout: {
          label: 'OOP Interview Classic',
          text: 'Friendship in C++ is NOT inherited, NOT transitive (A friends B, B friends C does not grant C access to A), and NOT mutual.',
        },
      },
    ],
    commonConfusions: [
      'Calling non-static members inside a static function fails because static functions have no this pointer.',
      'Forgetting the trailing semicolon }; after a class definition triggers confusing errors on the next declaration.',
    ],
    mindsetRule:
      'Keep invariants private, use public const methods for reads, return *this for fluent mutators, and keep static data shared intentionally.',
    revisionBullets: [
      'class defaults to private; struct defaults to public.',
      'sizeof(EmptyClass) is 1 byte so array elements have unique addresses.',
      'friend breaks neither inheritance privacy rules nor transitivity—it grants explicit one-way access.',
    ],
  },
  {
    id: 'cpp-ch08-constructors-raii',
    order: 8,
    track: 'cpp-oops',
    title: 'Constructors, Destructors, Deep Copy, Move Semantics & Rule of 5',
    shortTitle: 'Constructors & RAII',
    estimatedMinutes: 20,
    definition:
      'A constructor initializes a newly allocated object into a valid state, while a destructor (~Class) deterministically releases every resource acquired during the object lifetime (RAII).',
    overview:
      'Deep-dive into initialization lists, default vs parameterized vs copy vs move constructors, shallow-copy double-free traps, and modern Rule of 3 / Rule of 5 / Rule of 0 design.',
    subtopics: [
      'Default, Parameterized & Member Initializer Lists',
      'Copy Constructor: Shallow vs Deep Copy',
      'Destructors (~Class) & RAII Pattern',
      'Move Constructor (&&) & Rule of 3 / 5 / 0',
    ],
    sections: [
      {
        id: 'constructors-types',
        title: 'Member Initializer Lists & Explicit Constructors',
        definition:
          'A member initializer list (: x(val)) constructs fields directly in-place before the constructor body executes, avoiding default construction followed by assignment.',
        summary:
          'const members, reference members, and base classes lacking default constructors MUST be initialized in the member initializer list.',
        paragraphs: [
          'Mark single-argument constructors with explicit so the compiler does not silently perform unintended implicit conversions from int or char* into your class type.',
        ],
      },
      {
        id: 'deep-copy-rule5',
        title: 'Shallow Copy Trap, Deep Copy & Rule of 3 / 5 / 0',
        definition:
          'The compiler-generated copy constructor performs a member-wise shallow copy—copying raw pointer addresses rather than duplicating the heap buffer they point to.',
        summary:
          'If two objects point to the same raw heap buffer, the second destructor to run causes a double-free crash; write a Deep Copy or apply Rule of 0 with std::vector / smart pointers.',
        paragraphs: [
          'Rule of 3: If a class manually manages a resource (raw pointer, file handle, mutex), and needs any of Destructor, Copy Constructor, or Copy Assignment Operator, it usually needs all three.',
          'Rule of 5 (C++11+): Add Move Constructor and Move Assignment Operator using rvalue references (T&&) marked noexcept so containers transfer ownership in O(1) without copying memory.',
          'Rule of 0: Prefer owning RAII members like std::vector or std::unique_ptr so the compiler-generated defaults do the exact right thing with zero boilerplate.',
        ],
        codeSnippets: [
          {
            title: 'Deep Copy & Move Constructor Demonstrated',
            code: `#include <iostream>
#include <utility>
using namespace std;

class Buffer {
    int* data;
    int size;
public:
    explicit Buffer(int n) : data(new int[n]{}), size(n) {}

    // 1. Copy Constructor (Deep Copy)
    Buffer(const Buffer& other) : data(new int[other.size]), size(other.size) {
        for (int i = 0; i < size; ++i) data[i] = other.data[i];
    }

    // 2. Move Constructor (Steal pointer in O(1))
    Buffer(Buffer&& other) noexcept : data(other.data), size(other.size) {
        other.data = nullptr;
        other.size = 0;
    }

    // 3. Destructor
    ~Buffer() { delete[] data; }

    void set(int idx, int v) { data[idx] = v; }
    int get(int idx) const { return data[idx]; }
};

int main() {
    Buffer a(3);
    a.set(0, 42);
    Buffer b = a;      // Invokes deep copy
    b.set(0, 99);
    cout << "a[0]=" << a.get(0) << ", b[0]=" << b.get(0) << "\\n";

    Buffer c = std::move(a); // Invokes O(1) move constructor
    cout << "Moved c[0]=" << c.get(0) << "\\n";
    return 0;
}`,
            output: `a[0]=42, b[0]=99
Moved c[0]=42`,
          },
        ],
      },
    ],
    commonConfusions: [
      'A copy constructor MUST take const T& (by reference); taking T by value triggers infinite recursive copy calls.',
      'Member initialization order follows the order declared inside the class, NOT the order written after the colon.',
    ],
    mindsetRule:
      'Follow Rule of 0 first with STL/smart pointers; when writing low-level resource owners, enforce deep copy or move-only ownership explicitly.',
    revisionBullets: [
      'Initializer lists initialize const/reference members before the body runs.',
      'Shallow copy duplicates pointer addresses -> double free; deep copy allocates fresh heap storage.',
      'Destructors run automatically in reverse construction order (LIFO) when stack scope exits (RAII).',
    ],
  },
  {
    id: 'cpp-ch09-encapsulation-abstraction',
    order: 9,
    track: 'cpp-oops',
    title: 'Encapsulation & Abstraction (Abstract Classes & Pure Virtuals)',
    shortTitle: 'Encapsulation & Abstraction',
    estimatedMinutes: 17,
    definition:
      'Encapsulation binds data and methods into a single unit while hiding internal representation via private visibility; Abstraction exposes only essential behavioral contracts while hiding implementation complexity.',
    overview:
      'Separate the first two OOP pillars cleanly with real-world domain examples, invariant-enforcing setters, pure virtual functions (= 0), and C++ interface design.',
    subtopics: [
      'Encapsulation vs Abstraction Compared',
      'Enforcing Invariants in Class APIs',
      'Pure Virtual Functions (= 0) & Abstract Classes',
      'C++ Interface Idioms',
    ],
    sections: [
      {
        id: 'comparison',
        title: 'Encapsulation vs Abstraction in Depth',
        definition:
          'Encapsulation is HOW data safety is achieved (private fields + controlled methods); Abstraction is WHAT capabilities callers rely on without knowing internal mechanics.',
        summary:
          'Think of a car: the sealed engine casing protecting oil pressure and pistons is Encapsulation; the steering wheel + brake pedal contract is Abstraction.',
        paragraphs: [
          'In C++, encapsulation is enforced using private/protected access specifiers and getter/setter validation rules (e.g., rejecting negative temperatures below absolute zero).',
          'Abstraction is achieved using abstract classes (classes containing at least one pure virtual function virtual void pay() = 0;) and clean header interfaces.',
        ],
        table: {
          caption: 'Encapsulation vs Abstraction',
          headers: ['Dimension', 'Encapsulation', 'Abstraction'],
          rows: [
            ['Primary Goal', 'Protect state invariants & bundle code/data', 'Hide implementation complexity behind a contract'],
            ['C++ Mechanism', 'private / protected members + methods', 'Abstract classes (= 0), public headers'],
            ['Focus Level', 'Implementation & data safety', 'Design & caller interface'],
            ['Instantiation', 'Usually concrete instantiable classes', 'Abstract classes cannot be instantiated directly'],
          ],
        },
        codeSnippets: [
          {
            title: 'Abstract Payment Interface + Encapsulated Wallet',
            code: `#include <iostream>
#include <memory>
#include <string>
using namespace std;

// Abstraction: defines pure contract (= 0)
class PaymentGateway {
public:
    virtual bool process(double amount) = 0; // Pure virtual -> Abstract class
    virtual string provider() const = 0;
    virtual ~PaymentGateway() = default;
};

class UpiGateway : public PaymentGateway {
    double dailyLimit = 50000.0; // Encapsulated internal state
public:
    bool process(double amount) override {
        if (amount <= 0 || amount > dailyLimit) return false;
        dailyLimit -= amount;
        return true;
    }
    string provider() const override { return "UPI Instant"; }
};

int main() {
    // PaymentGateway g; // Compile Error: cannot instantiate abstract class
    unique_ptr<PaymentGateway> gw = make_unique<UpiGateway>();
    cout << gw->provider() << " charge $1200: "
         << (gw->process(1200) ? "Approved" : "Declined") << "\\n";
    return 0;
}`,
            output: `UPI Instant charge $1200: Approved`,
          },
        ],
      },
    ],
    commonConfusions: [
      'A subclass deriving from an abstract class REMAINS abstract unless it overrides EVERY pure virtual function.',
      'Adding blind getters and setters for every private field breaks true encapsulation—expose domain actions instead.',
    ],
    mindsetRule:
      'Program to an abstract interface pointer/reference; validate invariants before mutating encapsulated state.',
    revisionBullets: [
      'virtual fn() = 0 makes a class abstract—pointers/references work, direct objects cannot be created.',
      'Encapsulation = data hiding + validation; Abstraction = contract without implementation detail.',
      'Always provide a virtual ~Interface() = default destructor on abstract base classes.',
    ],
  },
  {
    id: 'cpp-ch10-inheritance-diamond',
    order: 10,
    track: 'cpp-oops',
    title: 'Inheritance Modes, All 5 Types & Solving the Diamond Problem',
    shortTitle: 'Inheritance & Diamond',
    estimatedMinutes: 20,
    definition:
      'Inheritance derives a new class (child/derived) from one or more existing classes (parent/base), modeling an "is-a" relationship for code reuse and subtype polymorphism.',
    overview:
      'Cover public/protected/private inheritance, all 5 inheritance topologies, constructor/destructor ordering, object slicing, and virtual base classes solving the Diamond Problem.',
    subtopics: [
      'Visibility Modes (public, protected, private)',
      'Single, Multilevel, Multiple, Hierarchical & Hybrid',
      'Constructor / Destructor Execution Order',
      'Object Slicing & Virtual Inheritance (Diamond Fix)',
    ],
    sections: [
      {
        id: 'modes-types',
        title: 'Inheritance Topologies & Constructor Order',
        definition:
          'When a derived object is constructed, base constructors always run top-down (Base -> Derived), while destructors unwind bottom-up (~Derived -> ~Base).',
        summary:
          'C++ supports Single, Multilevel, Multiple (unique compared to Java classes), Hierarchical, and Hybrid inheritance.',
        paragraphs: [
          'Public inheritance preserves public as public and protected as protected ("is-a"). Private inheritance turns everything inherited private ("implemented-in-terms-of").',
          'Beware of Object Slicing: assigning a Derived object to a Base parameter by VALUE slices off derived fields. Always pass polymorphic hierarchies by reference (Base&) or pointer (Base*).',
        ],
        table: {
          caption: 'How Inheritance Mode Caps Base Member Visibility',
          headers: ['Base Member', 'public Inheritance', 'protected Inheritance', 'private Inheritance'],
          rows: [
            ['public', 'public', 'protected', 'private'],
            ['protected', 'protected', 'protected', 'private'],
            ['private', 'Inaccessible', 'Inaccessible', 'Inaccessible'],
          ],
        },
      },
      {
        id: 'diamond-problem',
        title: 'The Diamond Problem & Virtual Base Classes',
        definition:
          'In Hybrid/Multiple inheritance where classes B and C both inherit from A, and D inherits from both B and C, D normally receives two duplicate copies of A—creating ambiguity.',
        summary:
          'Inheriting A with the virtual keyword in B and C merges A into a single shared subobject inside D.',
        paragraphs: [
          'Without virtual inheritance, calling d.id causes "request for member id is ambiguous". Marking class B : virtual public A and class C : virtual public A guarantees exactly one A exists inside D.',
        ],
        flow: {
          title: 'Diamond Topology Fixed via virtual Base',
          steps: [
            'Device (Shared Base)',
            'Scanner : virtual Device & Printer : virtual Device',
            'AllInOne : public Scanner, public Printer',
            'Single Device subobject inside AllInOne',
          ],
        },
        codeSnippets: [
          {
            title: 'Solving the Diamond Problem with virtual Inheritance',
            code: `#include <iostream>
using namespace std;

class Device {
public:
    int id;
    explicit Device(int deviceId = 0) : id(deviceId) {}
};

class Scanner : virtual public Device {};
class Printer : virtual public Device {};

class AllInOne : public Scanner, public Printer {
public:
    // Most-derived class initializes the virtual base directly
    explicit AllInOne(int deviceId) : Device(deviceId) {}
};

int main() {
    AllInOne machine(707);
    cout << "Unique Device ID (no ambiguity!): " << machine.id << "\\n";
    return 0;
}`,
            output: 'Unique Device ID (no ambiguity!): 707',
          },
        ],
      },
    ],
    commonConfusions: [
      'Private base members exist in memory inside derived objects, even though derived methods cannot access them directly.',
      'Prefer Composition ("has-a") over Inheritance ("is-a") whenever you only want helper functionality without subtype behavior.',
    ],
    mindsetRule:
      'Construct Base-to-Derived, destruct Derived-to-Base; pass Base& to stop object slicing; use virtual inheritance for diamond hierarchies.',
    revisionBullets: [
      'Public inheritance preserves public/protected; private inheritance makes inherited members private.',
      'Object slicing occurs when passing Derived by value into a Base parameter.',
      'virtual public Base prevents duplicate Base subobjects in diamond inheritance.',
    ],
  },
  {
    id: 'cpp-ch11-polymorphism-templates',
    order: 11,
    track: 'cpp-oops',
    title: 'Polymorphism (vtable/vptr), Operator Overloading, Templates & Exceptions',
    shortTitle: 'Polymorphism & Templates',
    estimatedMinutes: 22,
    definition:
      'Polymorphism ("many forms") lets a single interface trigger behavior tailored to static types (compile-time) or actual dynamic object types via virtual tables (runtime).',
    overview:
      'Complete OOP mastery: Function & Operator overloading, virtual dispatch internals (vtable & vptr), override/final, virtual destructors, Generic Templates, and Exception handling.',
    subtopics: [
      'Compile-Time: Function & Operator Overloading',
      'Runtime: virtual, vtable, vptr & override',
      'Virtual Destructor Necessity',
      'Function/Class Templates & Exception Handling',
    ],
    sections: [
      {
        id: 'poly-internals',
        title: 'Compile-Time vs Runtime Polymorphism & vtable/vptr Mechanics',
        definition:
          'Every class defining or inheriting at least one virtual function gets a compiler-generated vtable (virtual function pointer array), and each instance embeds a hidden vptr pointing to its runtime class vtable.',
        summary:
          'Non-virtual functions resolve statically using the pointer type; virtual functions dereference vptr -> vtable at runtime in O(1) to invoke the true derived implementation.',
        paragraphs: [
          'Always annotate overriding methods with override (compile error if signature mismatches) and mark leaf methods/classes final when further overriding should be blocked.',
          'CRITICAL: Whenever a base class has virtual methods and may be deleted through a Base* pointer, declare virtual ~Base() = default;—otherwise deleting a Derived object via Base* leaks the Derived half of the object.',
        ],
        table: {
          caption: 'Compile-Time vs Runtime Polymorphism',
          headers: ['Feature', 'Compile-Time (Static)', 'Runtime (Dynamic)'],
          rows: [
            ['Mechanisms', 'Function/Operator Overloading, Templates', 'virtual functions + Base* / Base&'],
            ['Binding Time', 'Compile / Link time', 'Execution time via vptr -> vtable'],
            ['Overhead', 'Zero runtime lookup (often inlined)', 'One pointer indirection + sizeof(vptr)'],
            ['Keywords', 'template, operator+', 'virtual, override, final'],
          ],
        },
        codeSnippets: [
          {
            title: 'Operator Overloading, Runtime Virtual Dispatch & Class Template',
            code: `#include <iostream>
#include <stdexcept>
using namespace std;

// Operator Overloading (Compile-time polymorphism)
struct Vec2 {
    int x, y;
    Vec2 operator+(const Vec2& rhs) const { return {x + rhs.x, y + rhs.y}; }
};

// Generic Template Box with Exception safety
template <typename T>
class SafeBox {
    T value;
public:
    explicit SafeBox(T v) : value(v) {}
    T divideBy(T divisor) const {
        if (divisor == 0) throw invalid_argument("Division by zero!");
        return value / divisor;
    }
};

int main() {
    Vec2 a{2, 3}, b{5, 7};
    Vec2 c = a + b;
    cout << "Vec2 sum = (" << c.x << ", " << c.y << ")\\n";

    SafeBox<int> box(20);
    try {
        cout << "20 / 4 = " << box.divideBy(4) << "\\n";
        cout << box.divideBy(0) << "\\n";
    } catch (const exception& ex) {
        cout << "Caught exception: " << ex.what() << "\\n";
    }
    return 0;
}`,
            output: `Vec2 sum = (7, 10)
20 / 4 = 5
Caught exception: Division by zero!`,
          },
        ],
      },
      {
        id: 'templates-exceptions',
        title: 'Templates & Zero-Overhead Generic Code',
        definition:
          'Templates parameterize types at compile time, generating concrete type-safe specializations without runtime boxing.',
        summary:
          'Both STL containers (vector<T>) and PDF DSA programs (LinkedList<T>) rely on C++ templates.',
        paragraphs: [
          'Catch exceptions by const reference (catch (const std::exception& e)) to prevent object slicing on derived exception classes.',
          'Operators that CANNOT be overloaded in C++: scope resolution (::), member access (.), member pointer (.*), ternary (?:), and sizeof.',
        ],
      },
    ],
    commonConfusions: [
      'Calling a virtual function inside a Constructor or Destructor does NOT dispatch to derived classes—because the derived portion is not built yet or already destroyed!',
      'Non-virtual destructor in a polymorphic base causes Undefined Behavior upon delete basePtr.',
    ],
    mindsetRule:
      'Use override on every overridden method, mark base destructors virtual, and catch exceptions by const&.',
    revisionBullets: [
      'vptr sits in each polymorphic object and points to its class vtable of function pointers.',
      '5 non-overloadable operators: ::, ., .*, ?:, sizeof.',
      'Templates instantiate separate machine code per used type T at compile time.',
    ],
  },
];
