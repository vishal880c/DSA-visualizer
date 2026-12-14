import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_BASICS: CppChapter[] = [
  {
    id: 'cpp-ch01-intro-pipeline',
    order: 1,
    track: 'cpp-basics',
    title: 'C++ Architecture, Compilation Pipeline & First Program',
    shortTitle: 'Intro & Compilation',
    estimatedMinutes: 14,
    definition:
      'C++ is a statically typed, compiled, multi-paradigm (procedural, object-oriented, generic) systems programming language designed for zero-overhead abstraction and direct hardware memory control.',
    overview:
      'Understand how human-readable .cpp source files transform through preprocessing, compilation, assembly, and linking into native machine binaries, alongside headers, namespaces, and fast I/O.',
    subtopics: [
      'C++ Compilation Pipeline',
      'Headers & #include Guards',
      'std Namespace & std::cout',
      'Fast Competitive I/O',
    ],
    sections: [
      {
        id: 'pipeline',
        title: 'From Source File to Native Machine Binary',
        definition:
          'Compilation in C++ is a 4-stage pipeline that translates source text into executable machine opcodes before the program runs.',
        summary:
          'Unlike interpreted languages, C++ performs type checking, template instantiation, and aggressive optimization (-O2) ahead of time.',
        paragraphs: [
          'Every C++ source file goes through four sequential stages: the Preprocessor expands #include and #define directives into a translation unit; the Compiler translates that unit into assembly code; the Assembler emits machine object code (.o); and the Linker resolves external symbols across object files and the C++ standard library to produce an executable.',
          'Because headers and source units are compiled separately, missing a function body causes a Linker error (undefined reference), whereas syntax or type mismatches trigger Compile-time errors.',
        ],
        flow: {
          title: '4-Stage C++ Build Pipeline',
          steps: [
            'main.cpp (Source)',
            'Preprocessor (#include, #define)',
            'Compiler (Assembly .s)',
            'Assembler (Object .o)',
            'Linker -> Executable Binary',
          ],
          caption: 'g++ -std=c++17 -O2 main.cpp -o main runs all four stages automatically.',
        },
        codeSnippets: [
          {
            title: 'Anatomy of a Modern C++17 Program',
            code: `#include <iostream>
using namespace std;

int main() {
    // Fast I/O setup (optional for large inputs)
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    cout << "Welcome to C++17 Mastery!\\n";
    return 0; // 0 indicates successful OS termination
}`,
            output: 'Welcome to C++17 Mastery!',
            notes: 'Prefer "\\n" over std::endl inside loops because endl forces a costly buffer flush.',
          },
        ],
        callout: {
          label: 'Interview Tip',
          text: 'Know the difference between #include <header> (searches system/standard paths) and #include "header.hpp" (searches local project directory first).',
        },
      },
      {
        id: 'namespaces',
        title: 'Namespaces, Header Files & Compile vs Runtime Errors',
        definition:
          'A namespace defines a declarative scope that prevents name collisions when combining large libraries.',
        summary:
          'Global symbols in large C++ codebases clash unless scoped inside namespaces like std:: or app::utils.',
        paragraphs: [
          'In small programs, writing using namespace std; saves typing. In production headers (.hpp), always qualify std::string or std::vector explicitly so you never pollute every translation unit that includes your header.',
        ],
        table: {
          caption: 'Build-Time vs Run-Time Diagnostics',
          headers: ['Stage', 'Failure Cause', 'Typical Diagnostic'],
          rows: [
            ['Preprocessor', 'Missing header file', 'fatal error: foo.h: No such file'],
            ['Compiler', 'Type mismatch / missing semicolon', 'error: invalid conversion'],
            ['Linker', 'Declared function lacks definition', 'undefined reference to symbol'],
            ['Runtime', 'Null pointer dereference / out-of-bounds', 'Segmentation fault (SIGSEGV)'],
          ],
        },
      },
    ],
    commonConfusions: [
      'Using endl in tight loops slows down output up to 10x because it flushes stdout on every line.',
      'Forgetting return 0 in non-main functions produces undefined behavior in C++ even if it compiles cleanly.',
    ],
    mindsetRule:
      'Think in terms of compilation units: headers declare contracts; .cpp files compile independently and link symbols together.',
    revisionBullets: [
      'Pipeline order: Preprocessor -> Compiler -> Assembler -> Linker.',
      'Prefer "\\n" over std::endl for performance.',
      'Never put using namespace std; inside shared .hpp header files.',
    ],
  },
  {
    id: 'cpp-ch02-types-operators',
    order: 2,
    track: 'cpp-basics',
    title: 'Variables, Data Types, Type Modifiers & Operators',
    shortTitle: 'Types & Operators',
    estimatedMinutes: 16,
    definition:
      'A data type specifies the exact byte width, bit representation, and valid set of operations the compiler allocates for a variable.',
    overview:
      'Master fundamental C++ types, signed vs unsigned overflow, fixed-width integers, const vs constexpr compile-time constants, auto deduction, and operator precedence.',
    subtopics: [
      'Fundamental Types & Byte Sizes',
      'Signed vs Unsigned & long long',
      'const, constexpr & auto',
      'Bitwise, Logical & Ternary Operators',
    ],
    sections: [
      {
        id: 'primitives',
        title: 'Fundamental Types & Fixed-Width Modifiers',
        definition:
          'Type modifiers (short, long, long long, signed, unsigned) alter storage range without changing basic category.',
        summary:
          'Choose int for everyday counting, long long (64-bit) when products can exceed 2.14 x 10^9, and double for floating-point math.',
        paragraphs: [
          'Standard 32-bit int holds roughly -2.14e9 to +2.14e9. Multiplying two 10^5 integers overflows int immediately—always cast or declare as long long (suffix LL) before multiplying.',
          'Unsigned types wrap around modulo 2^N silently when decremented below zero, making reverse for-loops with size_t dangerous when reaching i >= 0.',
        ],
        table: {
          caption: 'Common C++ Types on 64-bit Platforms (LP64 / LLP64)',
          headers: ['Type', 'Typical Size', 'Range / Precision', 'Best Use Case'],
          rows: [
            ['bool', '1 byte', 'true (1) or false (0)', 'Flags & boolean conditions'],
            ['char', '1 byte', '-128 to 127', 'ASCII characters / raw bytes'],
            ['int', '4 bytes', '-2.14e9 to +2.14e9', 'Standard indices & counters'],
            ['long long', '8 bytes', '-9.22e18 to +9.22e18', 'Large sums, products, DP totals'],
            ['double', '8 bytes', '~15 decimal digits', 'Geometry, averages, binary search on answer'],
          ],
        },
        codeSnippets: [
          {
            title: 'Overflow Guard, constexpr, auto & Bitwise Tricks',
            code: `#include <iostream>
using namespace std;

int main() {
    constexpr int MOD = 1'000'000'007; // Compile-time constant
    int a = 100000, b = 100000;

    // Safe 64-bit multiplication before modulo
    long long prod = (1LL * a * b) % MOD;
    auto flag = (prod > 0) ? "Positive" : "Zero";

    int x = 13; // binary 1101
    cout << "1LL*a*b % MOD = " << prod << " (" << flag << ")\\n";
    cout << "Is 13 odd? " << ((x & 1) ? "Yes" : "No") << "\\n";
    cout << "13 << 1 (multiply by 2): " << (x << 1) << "\\n";
    return 0;
}`,
            output: `1LL*a*b % MOD = 999999937 (Positive)
Is 13 odd? Yes
13 << 1 (multiply by 2): 26`,
          },
        ],
      },
      {
        id: 'casting',
        title: 'Type Conversion & C++ Named Casts',
        definition:
          'Type casting converts a value from one representation to another explicitly via static_cast<T>(expr) rather than unsafe C-style (T)expr casts.',
        summary:
          'Modern C++ separates safe compile-time conversions (static_cast) from runtime polymorphic checks (dynamic_cast) and raw bit reinterpretation (reinterpret_cast).',
        paragraphs: [
          'Integer division truncates fractional parts automatically: 7 / 2 yields 3, not 3.5. Using static_cast<double>(7) / 2 forces floating-point arithmetic cleanly.',
        ],
        callout: {
          label: 'Best Practice',
          text: 'Prefer braced initialization int count{5}; over int count = 5.5; because braces catch narrowing conversions at compile time.',
        },
      },
    ],
    commonConfusions: [
      'Signed integer overflow is Undefined Behavior (UB) in C++—do not rely on wraparound for signed ints.',
      'Confusing bitwise & / | with logical && / || alters both result and short-circuiting behavior.',
    ],
    mindsetRule:
      'Promote to 1LL before arithmetic happens; static_cast explicitly instead of trusting C-style casts.',
    revisionBullets: [
      'constexpr guarantees evaluation at compile time; const prevents mutation after initialization.',
      '1LL * a * b promotes the first operand to 64-bit before multiplication overflows.',
      'Bitwise parity check: (n & 1) == 1 checks odd numbers in O(1).',
    ],
  },
  {
    id: 'cpp-ch03-control-flow',
    order: 3,
    track: 'cpp-basics',
    title: 'Conditionals, Switch Fallthrough & Iteration Constructs',
    shortTitle: 'Control Flow & Loops',
    estimatedMinutes: 14,
    definition:
      'Control flow statements determine the dynamic execution path of instructions through branching (selection) and bounded or sentinel-driven repetition (iteration).',
    overview:
      'Learn decision branching with if/else, switch jump tables, entry-controlled vs exit-controlled loops, range-based loops, and loop invariants.',
    subtopics: [
      'if / else-if / switch-case',
      'for, while & do-while',
      'Range-Based for (const auto&)',
      'break, continue & Sentinel Loops',
    ],
    sections: [
      {
        id: 'branching',
        title: 'Branching & Switch Statement Mechanics',
        definition:
          'Selection evaluates boolean predicates or integral/enum selectors to jump directly to a matching execution block.',
        summary:
          'Always remember break inside switch cases to avoid accidental fallthrough, unless fallthrough is explicitly intended.',
        paragraphs: [
          'C++17 introduced if-with-initializer (if (auto it = mp.find(k); it != mp.end())), keeping lookup variables strictly scoped inside the branch block.',
          'When comparing multiple discrete integral or char cases, switch often compiles to a fast O(1) jump table.',
        ],
        codeSnippets: [
          {
            title: 'Range-Based Loop, Reference Binding & Switch',
            code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> scores = {82, 95, 67, 74};

    // Mutate in-place using auto&
    for (int& s : scores) s += 3;

    // Read-only traversal without copying using const auto&
    for (const int& s : scores) cout << s << " ";
    cout << "\\n";

    int gradeCode = 2;
    switch (gradeCode) {
        case 1: cout << "Tier A\\n"; break;
        case 2: cout << "Tier B\\n"; break;
        default: cout << "Unranked\\n";
    }
    return 0;
}`,
            output: `85 98 70 77 
Tier B`,
          },
        ],
      },
      {
        id: 'loops',
        title: 'Entry-Controlled vs Exit-Controlled Loops',
        definition:
          'for and while evaluate the continuation predicate before the body runs; do-while executes the body at least once before checking.',
        summary:
          'Choose for when bounds are known, while for pointer/convergence conditions, and do-while for interactive menu validation.',
        paragraphs: [
          'Using const auto& in range-based loops avoids expensive element copies when iterating over vectors of strings or objects.',
        ],
        table: {
          caption: 'Loop Selection Guide',
          headers: ['Construct', 'Condition Check', 'Min Executions', 'Primary Use Case'],
          rows: [
            ['for', 'Before iteration', '0', 'Index traversal, matrix rows/cols'],
            ['range-for', 'Iterator != end', '0', 'Clean read/mutate across STL containers'],
            ['while', 'Before iteration', '0', 'Linked list pointers, binary search low <= high'],
            ['do-while', 'After iteration', '1', 'At-least-once input prompt or retry cycle'],
          ],
        },
      },
    ],
    commonConfusions: [
      'Forgetting & in for (auto x : vec) makes a local copy so modifications never persist.',
      'Accidental assignment if (x = 5) compiles with a warning—keep -Wall enabled.',
    ],
    mindsetRule:
      'Default to const auto& when reading containers and auto& only when mutating elements in-place.',
    revisionBullets: [
      'Switch works on integral/enum types; each case needs break to stop fallthrough.',
      'do-while guarantees at least 1 execution before evaluating the condition.',
      'C++17 supports if (init; condition) to restrict temporary variable scope.',
    ],
  },
  {
    id: 'cpp-ch04-functions-recursion',
    order: 4,
    track: 'cpp-basics',
    title: 'Functions, Parameter Passing, Overloading & Recursion',
    shortTitle: 'Functions & Recursion',
    estimatedMinutes: 18,
    definition:
      'A function encapsulates a reusable parameterized computation with a clear signature, while recursion solves problems by invoking smaller self-similar subproblems down to a base case.',
    overview:
      'Understand stack frames, pass-by-value vs pass-by-reference vs const-reference, function overloading, inline hints, and recursion call-stack behavior.',
    subtopics: [
      'Declaration vs Definition (Prototypes)',
      'Pass by Value, Reference (&) & Pointer (*)',
      'Overloading & Default Arguments',
      'Recursion Call Stack & Base Cases',
    ],
    sections: [
      {
        id: 'passing',
        title: 'Pass by Value vs Pass by Reference vs Const Reference',
        definition:
          'Parameter passing dictates whether a function copies caller data, aliases caller memory directly via reference, or inspects caller memory safely via const reference.',
        summary:
          'Passing large vectors by value copies every element in O(N); passing by const vector<int>& takes O(1) time and zero copies.',
        paragraphs: [
          'Pass small primitives (int, double, bool) by value. Pass objects you intend to mutate by T& (reference). Pass large objects you only need to read by const T&.',
          'As highlighted in DSA interview prep, every recursive call pushes an activation record (containing arguments, local variables, and an implicit return address) onto the call stack.',
        ],
        table: {
          caption: 'Parameter Passing Modes in C++',
          headers: ['Signature', 'Copies Data?', 'Can Mutate Caller?', 'Best For'],
          rows: [
            ['void f(int x)', 'Yes (O(1) cheap)', 'No', 'Built-in primitives'],
            ['void f(vector<int>& v)', 'No', 'Yes', 'In-place sorting, swaps, graph DFS state'],
            ['void f(const string& s)', 'No', 'No (compile enforced)', 'Read-only strings, vectors, large structs'],
            ['void f(int* p)', 'Copies pointer only', 'Yes (if non-null)', 'Nullable optional outputs / C APIs'],
          ],
        },
        codeSnippets: [
          {
            title: 'Reference Swap, Overloading & Recursive Binary Power',
            code: `#include <iostream>
using namespace std;

void swapInts(int& a, int& b) {
    int tmp = a;
    a = b;
    b = tmp;
}

// Function Overloading (same name, distinct parameter list)
int area(int side) { return side * side; }
int area(int l, int w) { return l * w; }

// Recursive fast exponentiation: O(log exp)
long long fastPow(long long base, long long exp) {
    if (exp == 0) return 1; // Base case
    long long half = fastPow(base, exp / 2);
    if (exp % 2 == 0) return half * half;
    return base * half * half;
}

int main() {
    int x = 10, y = 25;
    swapInts(x, y);
    cout << "Swapped: x=" << x << ", y=" << y << "\\n";
    cout << "Square(5)=" << area(5) << ", Rect(4,7)=" << area(4, 7) << "\\n";
    cout << "2^10 = " << fastPow(2, 10) << "\\n";
    return 0;
}`,
            output: `Swapped: x=25, y=10
Square(5)=25, Rect(4,7)=28
2^10 = 1024`,
          },
        ],
      },
      {
        id: 'recursion-frames',
        title: 'Recursion Call Stack & Tail Considerations',
        definition:
          'Recursion relies on the runtime LIFO Stack storing each pending subproblem until the base condition unwinds results back up.',
        summary:
          'Every recursive function needs a reachable base case; otherwise stack frames exhaust stack memory and crash with Stack Overflow.',
        paragraphs: [
          'Because function calls behave Last-In, First-Out, recursive tree traversals and backtracking problems naturally mirror an explicit Stack.',
        ],
      },
    ],
    commonConfusions: [
      'Overloading cannot differ ONLY by return type—parameter types or count must differ.',
      'Returning a reference to a local stack variable creates a dangling reference immediately when the function exits.',
    ],
    mindsetRule:
      'Use const T& by default for structs/containers; never return a reference to a local stack variable.',
    revisionBullets: [
      'References (&) bind an alias without copying and cannot be null.',
      'Function overloading resolves statically at compile time (name mangling).',
      'Missing base case in recursion overflows the LIFO call stack.',
    ],
  },
  {
    id: 'cpp-ch05-arrays-strings',
    order: 5,
    track: 'cpp-basics',
    title: 'Arrays, Strings, string_view & Character Frequency Patterns',
    shortTitle: 'Arrays & Strings',
    estimatedMinutes: 16,
    definition:
      'An array stores a fixed-size contiguous sequence of homogeneous elements in memory, whereas std::string manages a dynamic null-terminated character buffer safely.',
    overview:
      'Learn C-style arrays vs std::array vs std::vector, mutable std::string APIs, zero-copy std::string_view, and palindrome/frequency patterns.',
    subtopics: [
      'C Arrays vs std::array',
      'std::string & getline Gotchas',
      'C++17 std::string_view Zero-Copy',
      'Frequency Counting & Two-Pointer Palindrome',
    ],
    sections: [
      {
        id: 'strings',
        title: 'Modern C++ Strings & Input Parsing',
        definition:
          'std::string owns a heap-allocated (with Small String Optimization) mutable sequence of char values supporting O(1) indexed access and amortized O(1) append.',
        summary:
          'Mixing cin >> x with getline(cin, line) skips input unless you clear the leftover newline using cin.ignore() or ws.',
        paragraphs: [
          'Unlike Java or JavaScript where strings are immutable, C++ std::string is mutable: s[0] = \'A\' and reverse(s.begin(), s.end()) modify memory directly in O(1) extra space.',
          'Use C++17 std::string_view for read-only string parameters so callers can pass either string literals or std::string objects with zero heap allocations.',
        ],
        codeSnippets: [
          {
            title: 'Mutable String Two-Pointer & Frequency Count',
            code: `#include <array>
#include <iostream>
#include <string>
#include <string_view>
using namespace std;

bool isPalindrome(string_view sv) {
    int l = 0, r = (int)sv.size() - 1;
    while (l < r) {
        if (sv[l++] != sv[r--]) return false;
    }
    return true;
}

int main() {
    string word = "racecar";
    cout << word << " palindrome? " << (isPalindrome(word) ? "Yes" : "No") << "\\n";

    array<int, 26> freq{};
    for (char c : word) freq[c - 'a']++;
    cout << "Count of 'r': " << freq['r' - 'a'] << "\\n";
    return 0;
}`,
            output: `racecar palindrome? Yes
Count of 'r': 2`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Calling getline(cin, s) right after cin >> n reads an empty string because >> leaves the trailing newline "\\n" in the buffer; call cin >> ws first.',
      'C-style char[] strings require +1 byte for the null terminator "\\0".',
    ],
    mindsetRule:
      'Strings in C++ are mutable buffers—modify in-place, read via string_view, and initialize frequency tables with array<int, 26>{}.',
    revisionBullets: [
      'std::string supports +=, substr(pos, len), find(), and in-place mutation.',
      'std::string_view avoids copying substrings or string literals.',
      'Always clear whitespace with cin >> ws before getline() after reading numbers.',
    ],
  },
  {
    id: 'cpp-ch06-pointers-references-memory',
    order: 6,
    track: 'cpp-basics',
    title: 'Pointers, Dynamic Memory, Smart Pointers, Structs & Enums',
    shortTitle: 'Pointers & Smart Memory',
    estimatedMinutes: 20,
    definition:
      'A pointer is a variable that stores the virtual memory address of another object, enabling dynamic heap allocation, linked structures, and indirect polymorphism.',
    overview:
      'Combine classic pointer foundations from DSA.PDF (pointer arithmetic, ** double pointers, void*, struct) with modern C++ smart pointers (unique_ptr, shared_ptr, weak_ptr).',
    subtopics: [
      'Address-Of (&), Dereference (*) & Pointer Arithmetic',
      'Double Pointers (**), void* & nullptr',
      'Heap Allocation vs Memory Leaks',
      'Smart Pointers (unique_ptr, shared_ptr, weak_ptr)',
      'struct, union & enum class',
    ],
    sections: [
      {
        id: 'pointers-core',
        title: 'Pointer Mechanics & Pointer Arithmetic (PDF Foundation)',
        definition:
          'If int a = 10 sits at address 1000, then int* p = &a holds 1000 and *p evaluates to 10.',
        summary:
          'Incrementing a pointer p++ advances by sizeof(*p) bytes—4 bytes for int*, 1 byte for char*, 8 bytes for double*.',
        paragraphs: [
          'Supported pointer arithmetic operations are increment (++), decrement (--), integer addition (+), integer subtraction (-), and pointer difference between two pointers in the same array.',
          'A void* (generic pointer) stores any memory address (useful for heterogeneous linked data) and must be cast before dereferencing. Always use nullptr instead of NULL (0) in C++ to avoid overload ambiguity.',
        ],
        table: {
          caption: 'Pointers vs References in C++',
          headers: ['Feature', 'Pointer (T*)', 'Reference (T&)'],
          rows: [
            ['Nullability', 'Can be nullptr', 'Cannot be null (must bind valid object)'],
            ['Reassignment', 'Can point to different targets over time', 'Permanently bound at initialization'],
            ['Syntax', 'Requires * to read, & to take address', 'Used transparently like the original variable'],
            ['Arithmetic', 'Supports p++, p + k', 'Not supported'],
          ],
        },
        codeSnippets: [
          {
            title: 'Pointers, Double Pointers, Structs & unique_ptr',
            code: `#include <iostream>
#include <memory>
using namespace std;

struct Employee { // User-defined composite record (PDF p.22)
    int id;
    float salary;
};

int main() {
    int a = 10;
    int* p = &a;
    int** pp = &p; // Pointer to pointer

    cout << "a=" << a << ", *p=" << *p << ", **pp=" << **pp << "\\n";

    Employee emp{101, 52000.5f};
    Employee* ePtr = &emp;
    cout << "Emp ID via arrow: " << ePtr->id << "\\n";

    // Modern RAII heap ownership: automatically freed!
    auto heapEmp = make_unique<Employee>(Employee{102, 68000.0f});
    cout << "Smart Emp salary: " << heapEmp->salary << "\\n";
    return 0;
}`,
            output: `a=10, *p=10, **pp=10
Emp ID via arrow: 101
Smart Emp salary: 68000`,
          },
        ],
      },
      {
        id: 'smart-pointers',
        title: 'Preventing Memory Leaks with RAII & Smart Pointers',
        definition:
          'A memory leak occurs when dynamically allocated heap memory loses all reachable pointers without being released back to the OS.',
        summary:
          'Prefer std::unique_ptr for exclusive ownership and std::shared_ptr / std::weak_ptr for shared graphs without manual delete calls.',
        paragraphs: [
          'Manual new / delete breaks easily when exceptions throw early or multiple code paths return. Wrapping resources in std::make_unique<T>() guarantees deterministic cleanup when leaving scope.',
          'In doubly linked lists or cyclic graphs using shared_ptr, make parent/back edges std::weak_ptr to prevent cyclic reference counts from leaking memory forever.',
        ],
        table: {
          caption: 'Modern C++ Memory & Composite Primitives',
          headers: ['Construct', 'Ownership / Semantics', 'Primary Role'],
          rows: [
            ['unique_ptr<T>', 'Sole owner, movable, zero runtime overhead', 'Default smart pointer for heap objects'],
            ['shared_ptr<T>', 'Reference-counted shared ownership', 'Shared caches & multi-owner resources'],
            ['weak_ptr<T>', 'Non-owning observer', 'Breaks shared_ptr cycles cleanly'],
            ['enum class Color', 'Strongly typed scoped enum', 'Prevents implicit int conversion bugs'],
          ],
        },
      },
    ],
    commonConfusions: [
      'Deleting a pointer leaves it pointing at stale memory (dangling pointer); reset raw pointers to nullptr after delete if ever using raw memory.',
      'Deleting an array allocated with new int[n] MUST use delete[] ptr, never plain delete ptr.',
    ],
    mindsetRule:
      'Default to stack allocation or STL containers; when heap allocation is needed, reach for make_unique before raw new/delete.',
    revisionBullets: [
      '& gets address; * dereferences address; -> combines dereference and struct member access.',
      'nullptr is type-safe std::nullptr_t unlike integer macro NULL.',
      'unique_ptr has single ownership; weak_ptr breaks shared_ptr reference cycles.',
    ],
  },
];
