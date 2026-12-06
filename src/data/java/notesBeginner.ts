import type { JavaTopicNote } from '../../types/java';

export const BEGINNER_JAVA_NOTES: JavaTopicNote[] = [
  {
    moduleId: 'java-intro',
    simpleDefinition:
      'Java is a high-level, class-based, object-oriented programming language designed around the philosophy of "Write Once, Run Anywhere" (WORA) using platform-independent bytecode executed by the Java Virtual Machine (JVM).',
    detailedExplanation: [
      'History of Java: Created in 1991 at Sun Microsystems by James Gosling and the Green Team (originally called Oak for embedded devices, renamed Java in 1995 and acquired by Oracle in 2010). Today Java powers enterprise backends, Android ecosystems, financial systems, and cloud microservices.',
      'Features of Java: Simple syntax (inspired by C++ without raw pointers or manual free), Object-Oriented, Platform Independent (bytecode .class runs anywhere a JVM exists), Robust (strong type checking, garbage collection, exception handling), Secure (bytecode verifier and no direct memory arithmetic), Portable, and Multithreaded.',
      'Applications of Java: Enterprise backend services (Spring Boot microservices), Android apps, distributed big-data engines (Apache Kafka, Hadoop, Spark), banking payment gateways, scientific tools, and trading platforms.',
      'Java Architecture & JDK, JRE, JVM: You write source code in .java files. The compiler (javac) compiles source into .class bytecode. The JVM (Java Virtual Machine) loads, verifies, interprets, and JIT-compiles that bytecode into native machine instructions for Windows, macOS, or Linux. JRE (Java Runtime Environment) = JVM + core libraries to run Java apps. JDK (Java Development Kit) = JRE + compiler (javac), debugger (jdb), and developer tools to build Java apps.',
      'Java Installation & Setup: Install an LTS JDK (Java 17 or Java 21 from Eclipse Temurin / Oracle / OpenJDK), configure JAVA_HOME and add %JAVA_HOME%/bin (or $JAVA_HOME/bin) to PATH, verify with java -version and javac -version, and choose IntelliJ IDEA, VS Code, or Eclipse.',
    ],
    whyWeUseIt:
      'Java gives beginners strong compile-time safety with automatic memory management while scaling to massive enterprise cloud systems trusted by banks, fintechs, and Big Tech.',
    syntax: `public class Main {
    public static void main(String[] args) {
        System.out.println("Java Version Check Passed!");
    }
}`,
    workingMechanism: [
      '1. Write Hello.java using a text editor or IDE.',
      '2. Run javac Hello.java — the Java Compiler checks syntax & types and emits portable Hello.class bytecode.',
      '3. Run java Hello — the JVM ClassLoader loads Hello.class into memory.',
      '4. Bytecode Verifier validates stack safety and memory access rules.',
      '5. Execution Engine combines an Interpreter and JIT (Just-In-Time) compiler to execute fast native CPU instructions.',
    ],
    stepByStepExample: {
      scenario: 'Compiling and running a portable Java program across operating systems',
      steps: [
        'Write Main.java on Linux or Windows with a single public class Main.',
        'Compile once using javac Main.java -> generates Main.class (platform-neutral bytecode).',
        'Copy only Main.class onto another OS (macOS, Windows, Linux cloud server) that has a JVM.',
        'Run java Main -> JVM translates bytecode to the host CPU architecture on the fly.',
      ],
    },
    realWorldApplications: [
      'Banking ledger engines and high-throughput UPI/card transaction processors.',
      'Cloud microservices running Spring Boot on Kubernetes clusters.',
      'Apache Kafka brokers and Elasticsearch distributed search clusters.',
      'Android platform core APIs and enterprise billing suites.',
    ],
    codeExamples: [
      {
        title: 'Inspect Runtime Environment & System Properties',
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Java Runtime Version: " + System.getProperty("java.version"));
        System.out.println("OS Name: " + System.getProperty("os.name"));
        System.out.println("Write Once, Run Anywhere!");
    }
}`,
        expectedOutput: `Java Runtime Version: 21.0.x\nOS Name: Linux\nWrite Once, Run Anywhere!`,
        explanation:
          'Uses System.getProperty() from java.lang (auto-imported) to inspect the active JVM runtime details.',
      },
    ],
    commonMistakes: [
      'Confusing JVM (executes bytecode), JRE (JVM + standard libraries), and JDK (JRE + javac compiler/tools).',
      'Saying "the JVM is platform-independent" — bytecode is platform-independent, while the JVM implementation itself is OS-specific.',
      'Forgetting to set PATH/JAVA_HOME or saving file with a name different from the public class name.',
    ],
    advantages: [
      'Platform independence via .class bytecode.',
      'Automatic garbage collection prevents memory leaks.',
      'Rich standard API, massive ecosystem, and backward compatibility.',
    ],
    disadvantages: [
      'More verbose than Python for quick small scripts.',
      'Higher JVM startup memory footprint compared to C/Rust.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What is the difference between JDK, JRE, and JVM?',
        answer:
          'JVM executes Java bytecode. JRE bundles the JVM plus standard class libraries needed to run programs. JDK includes the JRE plus development tools like javac, jar, and debugger.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why does Java achieve WORA (Write Once, Run Anywhere)?',
        answer:
          'javac compiles .java source into standardized bytecode (.class) rather than CPU-specific machine code. Any OS with a compliant JVM executes that same bytecode.',
      },
    ],
    revisionNotes: [
      'Source (.java) -> javac -> Bytecode (.class) -> JVM -> Native CPU code.',
      'JDK = JRE + Dev Tools; JRE = JVM + Core Libraries.',
      'Bytecode is platform-independent; JVM is platform-dependent.',
    ],
  },
  {
    moduleId: 'java-basics',
    simpleDefinition:
      'Java Basics covers the anatomy of a Java class, entry-point main() method, reserved keywords, identifiers, primitive vs reference data types, variables, constants, and type conversion rules.',
    detailedExplanation: [
      'Program Structure & main(): Every executable Java program lives inside a class. The JVM begins execution at public static void main(String[] args) — public lets JVM access it, static lets JVM call it without creating an object, void means it returns nothing, and String[] args captures CLI arguments.',
      'System.out.println() & Comments: System.out is a PrintStream printing lines cleanly. Comments document intent without affecting compilation: // single-line, /* multi-line */, and /** Javadoc */.',
      'Identifiers, Keywords & Constants: Identifiers name variables/classes/methods (letters, digits, $, _, cannot start with digit, case-sensitive). Java reserves ~50+ keywords like class, int, static, return. Use final (e.g., final double PI = 3.14159;) for unchangeable constants.',
      'Data Types: 8 primitive types hold raw values directly: byte (1B), short (2B), int (4B), long (8B), float (4B), double (8B), char (2B Unicode), and boolean (1-bit logical). Non-primitive/reference types (String, arrays, objects) store memory references.',
      'Type Conversion vs Type Casting: Widening conversion happens automatically from smaller to larger types (int -> long -> double) with zero data loss. Narrowing casting must be explicitly requested using (targetType) value (e.g., int x = (int) 9.87; yields 9, truncating decimals).',
    ],
    whyWeUseIt:
      'Understanding primitive sizes, widening/narrowing rules, and final constants prevents silent numeric overflow, precision loss, and compilation bugs early in every project.',
    syntax: `public class Main {
    static final int MAX_USERS = 100; // constant

    public static void main(String[] args) {
        int count = 42;                 // primitive int
        double exact = count;           // widening conversion
        int roundedDown = (int) 99.95;  // explicit narrowing cast
        System.out.println(exact + " / " + roundedDown);
    }
}`,
    workingMechanism: [
      'Local primitive variables are stored directly on the active thread stack frame.',
      'Reference variables store a pointer on the stack pointing to an object allocated on the Heap.',
      'Widening follows byte -> short -> int -> long -> float -> double automatically.',
      'Arithmetic on byte/short/char automatically promotes operands to int before evaluation.',
    ],
    stepByStepExample: {
      scenario: 'Evaluating widening vs explicit narrowing cast in billing tax calculation',
      steps: [
        'Declare int basePrice = 250 and final double TAX_RATE = 0.18.',
        'basePrice * TAX_RATE widens basePrice to double -> 45.0.',
        'Total exact bill = 295.0 (double).',
        'To get integer rupees only: int wholeBill = (int) 295.95 -> truncates fractional part to 295.',
      ],
    },
    realWorldApplications: [
      'Selecting long (64-bit) instead of int for database primary IDs or Epoch milliseconds.',
      'Using BigDecimal or scaled integer cents/paise for financial balances instead of binary float.',
      'Configuring app-wide immutable configuration thresholds with static final constants.',
    ],
    codeExamples: [
      {
        title: 'Primitives, Constants & Type Casting Demo',
        code: `public class Main {
    static final double TAX = 0.18;

    public static void main(String[] args) {
        byte small = 120;
        long worldPop = 8_100_000_000L; // suffix L required for long literal
        float rate = 4.5f;              // suffix f required for float literal
        char grade = 'A';
        boolean active = true;

        int autoWidened = small;
        int truncated = (int) 19.99;

        System.out.println("Widened: " + autoWidened + ", Truncated: " + truncated);
        System.out.println("Pop: " + worldPop + ", Grade: " + grade + ", Active: " + active);
        System.out.println("Tax Factor: " + (rate * TAX));
    }
}`,
        expectedOutput: `Widened: 120, Truncated: 19\nPop: 8100000000, Grade: A, Active: true\nTax Factor: 0.81`,
        explanation:
          'Demonstrates underscores in numeric literals, L/f suffixes, widening from byte to int, and explicit truncation via (int).',
      },
    ],
    commonMistakes: [
      'Forgetting the f suffix on float literals (float f = 3.5; fails because 3.5 defaults to double).',
      'Forgetting L on large long literals (long x = 3000000000; fails int literal bounds).',
      'Writing int b = 10; byte c = b; without an explicit (byte) cast.',
      'Assuming boolean can be cast to/from int like C/C++ (forbidden in Java).',
    ],
    advantages: [
      'Strong static typing catches type mismatches at compile time.',
      'Fixed cross-platform primitive byte sizes (int is always 32-bit everywhere).',
    ],
    disadvantages: [
      'Verbose entry boilerplate for small single-file snippets (relaxed in modern Java 21+ preview/compact scripts).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is the main() method declared static in Java?',
        answer:
          'So the JVM can invoke main() directly on the class at startup without needing to instantiate an object first.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What happens if you do byte a = 50; a = a * 2;?',
        answer:
          'It causes a compile-time error: "possible lossy conversion from int to byte", because binary arithmetic promotes byte operands to int.',
      },
    ],
    revisionNotes: [
      '8 Primitives: byte(1), short(2), int(4), long(8), float(4), double(8), char(2), boolean.',
      'Widening is automatic; narrowing needs explicit (type) cast.',
      'byte/short/char promote to int inside expressions.',
    ],
  },
  {
    moduleId: 'java-operators',
    simpleDefinition:
      'Operators are special symbols that perform arithmetic, comparison, logical decision-making, assignment, unary mutation, bit manipulation, or conditional selection on variables and values.',
    detailedExplanation: [
      'Arithmetic & Assignment: +, -, *, /, % (remainder). Integer division (7 / 2) truncates toward zero yielding 3. Compound assignments (+=, -=, *=, /=, %=) perform an implicit cast back to the left-hand variable type.',
      'Relational & Logical: ==, !=, >, <, >=, <= always return boolean. && (AND) and || (OR) use short-circuit evaluation — if the left side decides the outcome, the right side is skipped completely (preventing NullPointerException or divide-by-zero!).',
      'Unary Operators: ++x (pre-increment: update then use), x++ (post-increment: use then update), --x, x--, unary -, and logical !.',
      'Bitwise & Shift Operators: & (AND), | (OR), ^ (XOR), ~ (bitwise NOT), << (left shift multiplies by 2^k), >> (arithmetic signed right shift), >>> (unsigned zero-fill right shift). Essential for bitmask DSA problems.',
      'Ternary & Precedence: cond ? exprIfTrue : exprIfFalse provides compact conditional expressions. Postfix/Unary > Multiplicative (*, /, %) > Additive (+, -) > Shifts > Relational > Bitwise > Logical (&& then ||) > Ternary > Assignment.',
    ],
    whyWeUseIt:
      'Mastering short-circuit evaluation, pre/post increment, and operator precedence eliminates sneaky interview-output bugs and unlocks O(1) bitwise optimizations.',
    syntax: `int x = 5;
int y = ++x + 10;              // x becomes 6, y = 16
String tag = (y % 2 == 0) ? "Even" : "Odd";
boolean safe = (str != null && str.length() > 0);`,
    workingMechanism: [
      'Unary ++/-- mutates the variable directly in its stack slot or field.',
      '&& skips evaluating its RHS whenever LHS is false; || skips RHS whenever LHS is true.',
      'Bitwise & and | evaluate BOTH sides even on booleans (no short-circuit!).',
      'Right-associative operators (=, +=, ?:) evaluate right to left.',
    ],
    stepByStepExample: {
      scenario: 'Tracing tricky increment & short-circuit expressions common in placement tests',
      steps: [
        'Start with int a = 5, b = 10.',
        'Evaluate boolean ok = (a > 10) && (++b > 5).',
        'Since (a > 10) is false, && short-circuits immediately — ++b NEVER executes!',
        'Therefore ok is false, a remains 5, and b remains 10.',
      ],
    },
    realWorldApplications: [
      'Bitmask permission flags (READ | WRITE, check with (perms & READ) != 0).',
      'Null-guard chains using obj != null && obj.isValid().',
      'Parity checks ((n & 1) == 0) and binary search midpoint mid = lo + ((hi - lo) >>> 1).',
    ],
    codeExamples: [
      {
        title: 'Operators, Short-Circuit & Bitwise Shifts',
        code: `public class Main {
    public static void main(String[] args) {
        int a = 5, b = 10;
        boolean skipped = (a > 10) && (++b > 5);
        System.out.println("skipped=" + skipped + ", b=" + b);

        int n = 12; // 1100 in binary
        System.out.println("12 << 1 = " + (n << 1)); // 24
        System.out.println("12 >> 2 = " + (n >> 2)); // 3
        System.out.println("Odd check 7: " + ((7 & 1) == 1 ? "Odd" : "Even"));
    }
}`,
        expectedOutput: `skipped=false, b=10\n12 << 1 = 24\n12 >> 2 = 3\nOdd check 7: Odd`,
        explanation:
          'Shows short-circuiting preventing ++b from running, bitwise shifts doubling/halving by powers of 2, and the ternary operator.',
      },
    ],
    commonMistakes: [
      'Using = (assignment) instead of == (equality) inside boolean conditions.',
      'Expecting & or | on booleans to short-circuit — they always evaluate both sides.',
      'Confusing integer division 5 / 2 (gives 2) with floating-point 5 / 2.0 (gives 2.5).',
    ],
    advantages: [
      'Short-circuit logical checks enable safe inline null guards.',
      'Bitwise operators manipulate hardware flags in single CPU cycles.',
    ],
    disadvantages: [
      'Chained side-effect expressions like x++ + ++x hurt code readability.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What is the difference between >> and >>> in Java?',
        answer:
          '>> is arithmetic signed right shift (preserves sign bit on negative numbers). >>> is unsigned right shift (always fills leading bits with 0).',
      },
      {
        difficulty: 'Intermediate',
        question: 'Does compound assignment like byte b = 10; b += 5; compile?',
        answer:
          'Yes! Unlike b = b + 5 (which fails without cast), compound += automatically inserts an implicit narrowing cast: (byte)(b + 5).',
      },
    ],
    revisionNotes: [
      '&& and || short-circuit; & and | evaluate both operands.',
      'int / int drops fractional remainder; use double operand for decimals.',
      'Ternary operator is right-associative; parentheses clarify precedence.',
    ],
  },
  {
    moduleId: 'java-io',
    simpleDefinition:
      'Java handles console Input and Output via standard streams (System.in and System.out), offering Scanner for convenient token parsing and BufferedReader for high-speed bulk text reading.',
    detailedExplanation: [
      'System.out Output: System.out.print() writes text without a newline, println() appends a newline, and printf() formats decimals/strings/padding just like C printf (e.g., System.out.printf("Price: %.2f%n", price);).',
      'Scanner Class (java.util.Scanner): Wraps System.in to parse primitives directly via nextInt(), nextDouble(), next() (whitespace token), and nextLine() (full line up to Enter). Easy to learn and ideal for interactive console programs.',
      'BufferedReader (java.io.BufferedReader): Reads large character streams via an internal 8KB buffer with readLine(). Much faster than Scanner in competitive programming or parsing large files, though requires manual Integer.parseInt() and throws IOException.',
      'Scanner Pitfall: Calling nextInt() followed immediately by nextLine() reads the leftover newline character as an empty string! Fix it by consuming the trailing newline with sc.nextLine() or parsing lines via Integer.parseInt(sc.nextLine()).',
    ],
    whyWeUseIt:
      'Choosing Scanner for clean interactive forms and BufferedReader for tight competitive-programming time limits ensures fast, bug-free console I/O.',
    syntax: `import java.util.Scanner;
Scanner sc = new Scanner(System.in);
int age = Integer.parseInt(sc.nextLine().trim());
String name = sc.nextLine();
System.out.printf("Hello %s, age %d%n", name, age);`,
    workingMechanism: [
      'System.in is a raw byte stream (InputStream) connected to keyboard / standard input.',
      'Scanner tokenizes bytes with regex delimiters; BufferedReader decodes bytes via InputStreamReader into buffered character chunks.',
      'System.out flushes formatted UTF text to standard output.',
    ],
    stepByStepExample: {
      scenario: 'Avoiding the classic Scanner nextInt() + nextLine() leftover newline bug',
      steps: [
        'User enters "21<Enter>" for nextInt(), then types "Riya Sharma".',
        'nextInt() reads only "21" and leaves "\\n" sitting in the input buffer.',
        'If nextLine() is called right away, it reads that leftover "\\n" and returns "".',
        'Solution: consume the leftover newline with sc.nextLine(), OR read everything with nextLine() + Integer.parseInt().',
      ],
    },
    realWorldApplications: [
      'Reading structured CLI inputs, competitive coding test cases (CodeChef/Codeforces), and CSV streams.',
      'Printing aligned tabular invoices and debug reports with System.out.printf().',
    ],
    codeExamples: [
      {
        title: 'Formatted Output & Input Parsing Pattern',
        code: `import java.io.BufferedReader;
import java.io.StringReader;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        String simulatedInput = "101\\nAarav Mehta\\n94.658\\n";
        Scanner sc = new Scanner(simulatedInput);

        int id = Integer.parseInt(sc.nextLine());
        String fullName = sc.nextLine();
        double score = Double.parseDouble(sc.nextLine());

        System.out.printf("ID: %04d | Name: %-12s | Score: %.2f%%%n", id, fullName, score);

        BufferedReader br = new BufferedReader(new StringReader("FastLine1\\nFastLine2"));
        System.out.println("Buffered Read: " + br.readLine());
    }
}`,
        expectedOutput: `ID: 0101 | Name: Aarav Mehta  | Score: 94.66%\nBuffered Read: FastLine1`,
        explanation:
          'Demonstrates safe line-based parsing avoiding leftover-newline bugs, formatted printf alignment, and BufferedReader usage.',
      },
    ],
    commonMistakes: [
      'Calling sc.nextLine() immediately after sc.nextInt() without clearing the pending newline.',
      'Closing Scanner(System.in) inside a helper method and failing later when trying to read System.in again (closing closes underlying System.in!).',
      'Using BufferedReader without handling IOException.',
    ],
    advantages: [
      'Scanner provides rich typed token methods out of the box.',
      'BufferedReader minimizes syscalls for large I/O workloads.',
    ],
    disadvantages: [
      'Scanner uses regex parsing internally, making it ~4–10x slower on 10^5+ lines.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'When should you prefer BufferedReader over Scanner?',
        answer:
          'Prefer BufferedReader when reading large files or 10^5+ integers in time-critical environments because it buffers raw text with no regex overhead.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why does sc.nextLine() sometimes appear skipped after sc.nextInt()?',
        answer:
          'nextInt() leaves the Enter newline character in the input stream, so nextLine() consumes that empty remainder immediately.',
      },
    ],
    revisionNotes: [
      'Prefer Integer.parseInt(sc.nextLine()) when mixing numbers and full-line strings.',
      'printf("%n") prints portable OS-appropriate line separators.',
      'BufferedReader is faster and synchronized; Scanner is simpler for casual parsing.',
    ],
  },
  {
    moduleId: 'java-conditionals',
    simpleDefinition:
      'Conditional statements evaluate boolean expressions at runtime to steer program execution down mutually exclusive decision branches.',
    detailedExplanation: [
      'if, if-else, else-if Ladder: Executes code blocks conditionally when a boolean expression evaluates to true. Java strictly requires boolean expressions inside if(...) — integers like if (1) do not compile.',
      'Nested if: Places an inner if inside an outer branch for hierarchical checks (e.g., verifying user login AND role permission). Keep nesting shallow via early returns to maintain clean readability.',
      'switch Statement: Compares a single expression (byte, short, char, int, String, or enum) cleanly against constant case labels. Classic switch falls through unless terminated by break; modern Java (14+) also supports arrow syntax case "A" -> ... with no fall-through.',
    ],
    whyWeUseIt:
      'Every real program branches on business rules—tax brackets, authentication checks, menu selection, and edge-case validation.',
    syntax: `if (score >= 90) {
    grade = "A";
} else if (score >= 75) {
    grade = "B";
} else {
    grade = "C";
}

switch (day) {
    case 1: System.out.println("Monday"); break;
    default: System.out.println("Weekday");
}`,
    workingMechanism: [
      'if/else-if chains evaluate conditions top-to-bottom and enter ONLY the first matching branch.',
      'switch compiles small dense integer cases into fast O(1) tableswitch / lookupswitch bytecode instructions.',
      'Without break in classic switch, control cascades down into subsequent case bodies.',
    ],
    stepByStepExample: {
      scenario: 'Classifying a tiered electricity billing slab without overlapping edge bugs',
      steps: [
        'Given units = 180.',
        'Check top boundary first or exclusive ranges: if (units <= 100) cost = units * 3.',
        'else if (units <= 250) -> true for 180 -> cost = 100*3 + (80)*5 = 700.',
        'Remaining else branch is skipped.',
      ],
    },
    realWorldApplications: [
      'HTTP status code routers, role-based permissions, and state-machine transitions.',
      'ATM withdrawal validation (PIN match, daily limit, sufficient balance).',
    ],
    codeExamples: [
      {
        title: 'Else-If Ladder & Classic + Modern Arrow Switch',
        code: `public class Main {
    public static void main(String[] args) {
        int marks = 84;
        if (marks >= 90) {
            System.out.println("Grade: A+");
        } else if (marks >= 80) {
            System.out.println("Grade: A");
        } else {
            System.out.println("Grade: B or lower");
        }

        String role = "ADMIN";
        String access = switch (role) {
            case "ADMIN" -> "Full Read/Write Access";
            case "EDITOR" -> "Edit Access";
            default -> "Read-Only Access";
        };
        System.out.println(access);
    }
}`,
        expectedOutput: `Grade: A\nFull Read/Write Access`,
        explanation:
          'Demonstrates an ordered else-if ladder plus Java switch expression returning a string without fall-through risks.',
      },
    ],
    commonMistakes: [
      'Forgetting break in traditional switch statements causing accidental fall-through bugs.',
      'Using == to compare String values inside if instead of .equals().',
      'Passing long, float, or double into switch (unsupported in Java switch).',
    ],
    advantages: [
      'Clear branching semantics verified strictly with boolean types.',
      'switch gives O(1) jump-table dispatch for discrete constants.',
    ],
    disadvantages: [
      'Deeply nested if blocks quickly reduce maintainability if not refactored.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Which data types are allowed inside a Java switch statement?',
        answer:
          'byte, short, char, int (plus their wrapper classes), String (since Java 7), and enum types. float, double, boolean, and long are not supported.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why must null checks precede calling role.equals("ADMIN") in conditionals?',
        answer:
          'Calling .equals on a null String throws NullPointerException. Prefer "ADMIN".equals(role) or check role != null first.',
      },
    ],
    revisionNotes: [
      'if conditions must evaluate strictly to boolean.',
      'Always compare Strings with .equals(), never ==.',
      'Classic switch falls through without break; arrow case -> does not.',
    ],
  },
  {
    moduleId: 'java-loops',
    simpleDefinition:
      'Loops repeatedly execute a block of statements until a termination condition becomes false, powering iteration, accumulation, and multi-dimensional processing.',
    detailedExplanation: [
      'for Loop: Best when iteration count is known beforehand — bundles initialization, condition, and update in one compact header (for (int i = 0; i < n; i++)). Also offers the enhanced for-each loop (for (int x : arr)).',
      'while Loop: Entry-controlled loop that checks its condition BEFORE each pass — runs 0 or more times. Ideal when stopping depends on dynamic events (reading lines until EOF or binary search convergence).',
      'do-while Loop: Exit-controlled loop checking its condition AFTER running the body — guaranteed to execute at least ONCE (great for menu prompts). Notice the trailing semicolon after while(cond);.',
      'Nested Loops & Jump Statements: Loops inside loops traverse 2D grids or pairs. break exits the innermost enclosing loop immediately; continue skips remaining lines of the current iteration and advances to the next step; return exits the entire enclosing method immediately.',
    ],
    whyWeUseIt:
      'Loops eliminate manual code repetition and form the engine behind array processing, digit math, searching, and sorting.',
    syntax: `for (int i = 1; i <= 5; i++) {
    if (i == 3) continue; // skip 3
    if (i == 5) break;    // stop at 5
    System.out.print(i + " ");
}`,
    workingMechanism: [
      'Entry-controlled loops (for, while) test condition before body entry.',
      'For-loop order: init (once) -> check cond -> run body -> update step -> repeat check cond.',
      'do-while executes body first, then checks condition.',
    ],
    stepByStepExample: {
      scenario: 'Reversing an integer digit-by-digit using a while loop',
      steps: [
        'Start with n = 1234, rev = 0.',
        'Iter 1: rev = 0*10 + 4 = 4; n = 123.',
        'Iter 2: rev = 4*10 + 3 = 43; n = 12.',
        'Iter 3 & 4: rev becomes 432, then 4321; n becomes 0 -> loop exits.',
      ],
    },
    realWorldApplications: [
      'Batch database processing, retry loops with backoff, pagination sweeps, and game ticks.',
    ],
    codeExamples: [
      {
        title: 'for, while, do-while, break & continue Together',
        code: `public class Main {
    public static void main(String[] args) {
        int n = 1234, rev = 0;
        while (n > 0) {
            rev = rev * 10 + (n % 10);
            n /= 10;
        }
        System.out.println("Reversed: " + rev);

        for (int i = 1; i <= 6; i++) {
            if (i % 2 == 0) continue; // print odds only
            System.out.print(i + " ");
        }
        System.out.println();

        int tries = 0;
        do {
            tries++;
        } while (tries < 1);
        System.out.println("Do-while ran " + tries + " time(s)");
    }
}`,
        expectedOutput: `Reversed: 4321\n1 3 5 \nDo-while ran 1 time(s)`,
        explanation:
          'Reverses digits cleanly with while, filters even steps using continue in a for loop, and confirms guaranteed first pass with do-while.',
      },
    ],
    commonMistakes: [
      'Off-by-one loop bounds (<= vs <) leading to ArrayIndexOutOfBoundsException.',
      'Forgetting to update the loop variable inside a while loop causing an infinite loop.',
      'Placing an accidental semicolon right after while(cond); creating an empty body.',
    ],
    advantages: [
      'Clean iteration control without goto spaghetti code.',
      'Labeled break/continue available when exiting nested matrices cleanly.',
    ],
    disadvantages: [
      'Deeply nested loops increase time complexity rapidly (O(n^2), O(n^3)).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'When does a do-while loop differ from a while loop?',
        answer:
          'When the condition is initially false: while runs 0 times, whereas do-while always runs its body at least once.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What is the difference between break and return inside a loop?',
        answer:
          'break exits only the innermost enclosing loop and continues running code after the loop; return exits the entire current method immediately.',
      },
    ],
    revisionNotes: [
      'for = fixed count; while = condition-driven; do-while = run at least once.',
      'continue jumps to next iteration; break terminates the loop.',
    ],
  },
  {
    moduleId: 'java-patterns',
    simpleDefinition:
      'Pattern programming trains nested loop mastery by mapping row indices (i) and column counts (j) mathematically to render geometric shapes of stars, numbers, pyramids, and diamonds.',
    detailedExplanation: [
      'The 4-Rule Pattern Blueprint: (1) Outer loop counts total rows (i from 1 to n). (2) Identify how leading spaces depend on i. (3) Identify how printed symbols/numbers in row i relate to i and n. (4) Emit println() after every inner loop finishes.',
      'Right Triangles & Number Triangles: Left-aligned triangle prints i items on row i; inverted prints (n - i + 1) items; Floyd’s Triangle maintains an incrementing running counter across rows.',
      'Pyramids & Diamonds: Center-aligned pyramid prints (n - i) leading spaces followed by (2*i - 1) stars per row. A symmetric Diamond runs two halves (1..n upward, then n-1..1 downward) OR computes horizontal distance |row - n| from center.',
    ],
    whyWeUseIt:
      'Pattern coding builds crystal-clear intuition for 2D row/column index relationships essential later in matrix algorithms and dynamic programming tables.',
    syntax: `// Pyramid of height n
for (int i = 1; i <= n; i++) {
    for (int s = 1; s <= n - i; s++) System.out.print(" ");
    for (int k = 1; k <= 2 * i - 1; k++) System.out.print("*");
    System.out.println();
}`,
    workingMechanism: [
      'Outer loop moves top-to-bottom row by row.',
      'First inner loop offsets cursor rightward with exact leading spaces.',
      'Second inner loop renders stars/numbers horizontally, followed by System.out.println() newline.',
    ],
    stepByStepExample: {
      scenario: 'Deriving formulas for a Diamond pattern with n = 3 upper half height',
      steps: [
        'Top half i = 1..3: spaces = (n - i) -> 2, 1, 0; stars = (2*i - 1) -> 1, 3, 5.',
        'Bottom half i = 2..1 (mirror excluding middle row so center is not duplicated).',
        'At i = 2: spaces = 1, stars = 3; at i = 1: spaces = 2, stars = 1.',
      ],
    },
    realWorldApplications: [
      'ASCII console dashboards, CLI progress rendering, game grid maps, and DP table visualization.',
    ],
    codeExamples: [
      {
        title: 'Diamond Star Pattern + Pascal/Number Triangle',
        code: `public class Main {
    public static void main(String[] args) {
        int n = 4;
        // Diamond Upper Half
        for (int i = 1; i <= n; i++) {
            for (int s = 1; s <= n - i; s++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
        // Diamond Lower Half
        for (int i = n - 1; i >= 1; i--) {
            for (int s = 1; s <= n - i; s++) System.out.print(" ");
            for (int j = 1; j <= 2 * i - 1; j++) System.out.print("*");
            System.out.println();
        }
    }
}`,
        expectedOutput: `   *\n  ***\n *****\n*******\n *****\n  ***\n   *`,
        explanation:
          'Uses symmetry formula (n - i) spaces and (2 * i - 1) stars for both ascending and descending halves.',
      },
    ],
    commonMistakes: [
      'Using System.out.println() inside the inner column loop instead of at the end of each row.',
      'Printing center row twice when stitching upper and lower halves of a diamond.',
    ],
    advantages: [
      'Solidifies loop boundary algebra quickly.',
    ],
    disadvantages: [
      'Naive String + "*" inside loops allocates many temporary Strings; prefer direct print or StringBuilder.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'How do you print a hollow square of size N using nested loops?',
        answer:
          'Loop i = 0..N-1 and j = 0..N-1; print "*" whenever i == 0 || i == N-1 || j == 0 || j == N-1, otherwise print " ".',
      },
    ],
    revisionNotes: [
      'Always derive Space(i) and Count(i) formulas on paper before writing code.',
      'Print column symbols with print(), end rows with println().',
    ],
  },
  {
    moduleId: 'java-arrays',
    simpleDefinition:
      'A Java array is a fixed-size, contiguous object storing multiple elements of the same data type accessed via zero-based indices in O(1) time.',
    detailedExplanation: [
      '1D Array Declaration & Initialization: int[] a = new int[5]; defaults to zeros; inline literal int[] a = {10, 20, 30}; allocates exact length. a.length (a field, not a method) returns total capacity.',
      'Traversal, Insertion & Deletion: Traverse via index for-loop or enhanced for-each. Since raw array capacity is fixed, inserting at index pos requires shifting [pos..size-1] right in O(n); deleting shifts elements left in O(n).',
      'Searching & Sorting: Linear Search scans sequentially in O(n). Binary Search requires a sorted array and runs in O(log n) via Arrays.binarySearch(). Arrays.sort(arr) uses Dual-Pivot Quicksort for primitives and TimSort for objects.',
      '2D & Jagged Multidimensional Arrays: int[][] grid = new int[3][4]; allocates an array of row array references! Java even supports jagged arrays where each row has a different column length.',
    ],
    whyWeUseIt:
      'Arrays give unbeatable CPU cache locality and O(1) index access, making them the fastest backing storage for buffers, lookup tables, and sorting.',
    syntax: `int[] nums = {5, 1, 4, 2, 8};
java.util.Arrays.sort(nums);
int idx = java.util.Arrays.binarySearch(nums, 4);
int[][] mat = { {1, 2}, {3, 4} };`,
    workingMechanism: [
      'Arrays are objects stored on the Heap even when holding primitive elements.',
      'Address of element i = baseAddress + i * elementSize -> constant-time O(1) random lookup.',
      'Out-of-bounds access immediately throws ArrayIndexOutOfBoundsException for memory safety.',
    ],
    stepByStepExample: {
      scenario: 'Binary search and 2D matrix traversal on integer arrays',
      steps: [
        'Sort nums = [5, 1, 4, 2, 8] -> [1, 2, 4, 5, 8].',
        'Call Arrays.binarySearch(nums, 4) -> returns index 2 in O(log n).',
        'Loop rows r = 0..mat.length-1 and cols c = 0..mat[r].length-1 to sum matrix entries.',
      ],
    },
    realWorldApplications: [
      'Image pixel grids (int[][] RGB buffers), frequency lookup tables (int[26]), and backing storage of ArrayList.',
    ],
    codeExamples: [
      {
        title: '1D Sort/BinarySearch & 2D Matrix Row Sums',
        code: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] scores = {42, 15, 89, 23, 67};
        Arrays.sort(scores);
        System.out.println("Sorted: " + Arrays.toString(scores));
        System.out.println("Index of 42: " + Arrays.binarySearch(scores, 42));

        int[][] matrix = { {1, 2, 3}, {4, 5, 6} };
        for (int r = 0; r < matrix.length; r++) {
            int rowSum = 0;
            for (int c = 0; c < matrix[r].length; c++) rowSum += matrix[r][c];
            System.out.println("Row " + r + " sum = " + rowSum);
        }
    }
}`,
        expectedOutput: `Sorted: [15, 23, 42, 67, 89]\nIndex of 42: 2\nRow 0 sum = 6\nRow 1 sum = 15`,
        explanation:
          'Uses java.util.Arrays helpers alongside explicit 2D row/col nested traversal.',
      },
    ],
    commonMistakes: [
      'Writing arr.length() with parentheses — length is a property on arrays, whereas String uses .length().',
      'Printing System.out.println(arr) directly (prints object hash like [I@15db9742) instead of Arrays.toString(arr).',
    ],
    advantages: [
      'O(1) direct random indexing with minimal memory overhead.',
      'Hardware cache friendly contiguous layout.',
    ],
    disadvantages: [
      'Fixed size once created (use ArrayList when dynamic resizing is required).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Difference between arr.length and str.length()?',
        answer:
          'length is a final instance variable on arrays; length() is a method on the String class.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Are Java 2D arrays always stored as one single contiguous rectangle in memory?',
        answer:
          'No — a 2D array in Java is an array of references to separate 1D row objects, which allows jagged rows of different lengths.',
      },
    ],
    revisionNotes: [
      'Arrays have fixed size; use Arrays.toString / Arrays.deepToString to print.',
      'Arrays are zero-indexed; indices run 0 to length - 1.',
    ],
  },
  {
    moduleId: 'java-strings',
    simpleDefinition:
      'String in Java represents an immutable sequence of UTF-16 characters backed by the String Constant Pool, while StringBuilder and StringBuffer offer mutable high-speed string editing.',
    detailedExplanation: [
      'String Creation & String Pool: String s1 = "Java"; places the literal in the special String Pool inside the Heap so identical literals share one object. new String("Java") forces a brand-new Heap object outside the pool.',
      'String Immutability: Once created, a String object’s characters can NEVER change. Calling s.toUpperCase() or s + "!" creates a new String object. Immutability enables pool sharing, thread safety, and safe HashMap keys.',
      'String Comparison (== vs .equals): == checks whether two references point to the same memory address; .equals() compares actual character contents. Always use .equals() or .equalsIgnoreCase() for value comparison.',
      'StringBuilder vs StringBuffer: Repeated concatenation inside loops with + creates O(n^2) garbage objects. StringBuilder (non-synchronized, fastest) mutates an internal char buffer in O(1) amortized append; StringBuffer is synchronized/thread-safe for shared multi-thread use.',
      'Essential Methods: length(), charAt(i), substring(start, end), indexOf(), contains(), split(), trim(), replace(), toCharArray().',
    ],
    whyWeUseIt:
      'Knowing String Pool vs Heap equality and switching to StringBuilder inside loops eliminates classic OutOfMemory/TLE pitfalls and Java interview traps.',
    syntax: `String a = "Hello";
String b = new String("Hello");
boolean sameRef = (a == b);       // false
boolean sameVal = a.equals(b);    // true
StringBuilder sb = new StringBuilder(a).append(" Java");`,
    workingMechanism: [
      'String literals are interned into the JVM String Pool to deduplicate repeated strings.',
      'StringBuilder expands a mutable byte[] array internally on append() and emits one final String via .toString().',
    ],
    stepByStepExample: {
      scenario: 'Comparing String equality and reversing a string efficiently via StringBuilder',
      steps: [
        'Literal "Code" == "Code" returns true (same String Pool entry).',
        'new String("Code") allocates a separate Heap instance -> == returns false, .equals() returns true.',
        'new StringBuilder("Neon").reverse().toString() reverses in O(n) time without creating n intermediate objects.',
      ],
    },
    realWorldApplications: [
      'SQL query builders, JSON serializers, HTML generators, URL parsers, and password hashing sanitization.',
    ],
    codeExamples: [
      {
        title: 'String Pool vs Heap + StringBuilder Reversal',
        code: `public class Main {
    public static void main(String[] args) {
        String s1 = "Java";
        String s2 = "Java";
        String s3 = new String("Java");

        System.out.println("Pool == : " + (s1 == s2));
        System.out.println("Heap == : " + (s1 == s3));
        System.out.println(".equals : " + s1.equals(s3));

        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 4; i++) sb.append(i).append("-");
        sb.deleteCharAt(sb.length() - 1);
        System.out.println("Built: " + sb.toString());
    }
}`,
        expectedOutput: `Pool == : true\nHeap == : false\n.equals : true\nBuilt: 1-2-3-4`,
        explanation:
          'Verifies reference identity vs logical equality and builds a hyphenated string cleanly using mutable StringBuilder.',
      },
    ],
    commonMistakes: [
      'Comparing user-input strings with == instead of .equals().',
      'Concatenating Strings with += inside a loop of 100,000 iterations instead of StringBuilder.',
      'Calling sb.toString() without checking if String is null before invoking .length().',
    ],
    advantages: [
      'Immutable Strings cache their hashCode once and are inherently thread-safe.',
      'StringBuilder provides O(1) amortized appends.',
    ],
    disadvantages: [
      'Frequent edits on plain String objects waste heap allocations and GC cycles.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is String immutable in Java?',
        answer:
          'Security (URLs, file paths, DB strings cannot mutate after validation), String Pool sharing, thread safety, and reliable cached hash codes for HashMap keys.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Compare String, StringBuilder, and StringBuffer.',
        answer:
          'String is immutable. StringBuilder is mutable and fast (unsynchronized). StringBuffer is mutable and thread-safe (synchronized methods).',
      },
    ],
    revisionNotes: [
      'Use .equals() for String content comparison; == compares references.',
      'Use StringBuilder in single-threaded loops; StringBuffer if shared across threads.',
    ],
  },
  {
    moduleId: 'java-methods',
    simpleDefinition:
      'Methods are reusable named blocks of behavior inside a class that accept typed parameters, execute logic cleanly, and optionally return a computed value.',
    detailedExplanation: [
      'Method Anatomy: [modifiers] returnType methodName(paramType paramName) { ... }. void indicates no value is returned. Calling a static method uses ClassName.method(); instance methods require an object.',
      'Parameters, Arguments & Pass-by-Value: Java is ALWAYS pass-by-value! For primitives, a copy of the number is passed; for objects, a copy of the memory reference is passed (so modifying object fields persists, but reassigning the parameter variable does not change the caller’s reference).',
      'Method Overloading: Defining multiple methods in the same class sharing the same name but differing in number or type of parameters (compile-time polymorphism). Changing ONLY the return type does NOT overload and fails to compile.',
      'Recursion & Varargs: Recursion solves smaller subproblems calling the same method with a clear base case to prevent StackOverflowError. Varargs (int... nums) treats 0 or more trailing arguments as an array and must be the last parameter in the signature.',
    ],
    whyWeUseIt:
      'Well-factored methods eliminate code duplication, isolate bugs, enable overloaded utility APIs, and express divide-and-conquer recursion cleanly.',
    syntax: `public static int sum(int a, int b) { return a + b; }
public static double sum(double a, double b) { return a + b; } // overloaded
public static int sumAll(int... nums) { ... }                 // varargs`,
    workingMechanism: [
      'Every method invocation pushes a new Stack Frame storing its parameters and local variables.',
      'When return executes (or closing brace on void), the frame pops off the JVM Call Stack.',
      'Overload resolution occurs statically at compile time based on argument types.',
    ],
    stepByStepExample: {
      scenario: 'Tracing recursive factorial(4) on the JVM call stack',
      steps: [
        'factorial(4) calls factorial(3) and waits.',
        'factorial(3) calls factorial(2) -> calls factorial(1) -> hits base case returning 1.',
        'Frames unwind multiplying upward: 2*1=2 -> 3*2=6 -> 4*6=24.',
      ],
    },
    realWorldApplications: [
      'Modular service layers, overloaded constructor/builder helpers, and tree/graph DFS traversal.',
    ],
    codeExamples: [
      {
        title: 'Method Overloading, Varargs & Recursion',
        code: `public class Main {
    static int add(int a, int b) { return a + b; }
    static double add(double a, double b) { return a + b; }

    static int addAll(int... vals) {
        int s = 0;
        for (int v : vals) s += v;
        return s;
    }

    static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        System.out.println("Int sum: " + add(4, 6));
        System.out.println("Double sum: " + add(2.5, 3.5));
        System.out.println("Varargs: " + addAll(1, 2, 3, 4, 5));
        System.out.println("5! = " + factorial(5));
    }
}`,
        expectedOutput: `Int sum: 10\nDouble sum: 6.0\nVarargs: 15\n5! = 120`,
        explanation:
          'Demonstrates compile-time overload resolution, variable-arity int... nums, and recursive factorial with a base case.',
      },
    ],
    commonMistakes: [
      'Attempting to overload methods by changing only return type without changing parameter list.',
      'Writing recursion without a reachable base case -> triggers StackOverflowError.',
      'Putting parameters AFTER a varargs parameter (compile error — varargs must come last).',
    ],
    advantages: [
      'Reusability, clear separation of concerns, and flexible overloaded APIs.',
    ],
    disadvantages: [
      'Deep recursion (>~10,000 frames) risks StackOverflowError compared to iterative loops.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Is Java pass-by-value or pass-by-reference?',
        answer:
          'Strictly pass-by-value. Even when passing objects, the value copied into the method parameter is the object’s reference address.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Can you overload the main() method in Java?',
        answer:
          'Yes, you can write other methods named main with different parameter lists, but the JVM exclusively starts execution at public static void main(String[] args).',
      },
    ],
    revisionNotes: [
      'Overloading = same name + different parameter signature.',
      'Varargs (T... x) must be the final parameter in a method.',
      'Always include a base case before recursive calls.',
    ],
  },
];
