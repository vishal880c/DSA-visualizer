import type { PythonTopicNote } from '../../types/python';

export const BEGINNER_PYTHON_NOTES: PythonTopicNote[] = [
  {
    moduleId: 'py-intro',
    definition:
      'Python is a high-level, interpreted, dynamically typed, general-purpose programming language prized for clean English-like readability and rapid development across web backends, automation, data science, and AI.',
    introduction:
      'Created by Guido van Rossum at CWI (Netherlands) and first released in 1991, Python was named after the comedy troupe Monty Python’s Flying Circus. Its design philosophy—captured in PEP 20 ("The Zen of Python")—prioritizes clarity over clever tricks.',
    whyWeUseIt:
      'Python lets beginners solve real problems in 5 lines instead of 35 lines of boilerplate while still scaling cleanly to production APIs (Instagram, Dropbox), scientific pipelines, and AI workloads.',
    detailedExplanation: [
      'History of Python: Guido began designing Python in late 1989 as a successor to the ABC language. Python 2 (2000) introduced list comprehensions and garbage collection; Python 3 (2008) cleaned up string Unicode handling and division rules. Python 2 reached end-of-life in 2020; modern engineering strictly uses Python 3.10+.',
      'Features and Applications: Python is readable, multi-paradigm (procedural, OOP, functional), battery-included (huge standard library like os, json, math, sqlite3), cross-platform, and dynamically typed. Applications include Django/FastAPI backends, Pandas/NumPy data analysis, TensorFlow/PyTorch machine learning, DevOps automation scripts, and web scraping.',
      'Python Interpreter Architecture: When you run `python3 app.py`, CPython parses source text into an Abstract Syntax Tree (AST), compiles it into `.pyc` bytecode (cached in `__pycache__`), and executes that bytecode inside the Python Virtual Machine (PVM).',
      'Installation & IDE Setup: Install Python 3.11+ from python.org (check "Add Python to PATH" on Windows) or Homebrew/apt on macOS/Linux. Verify with `python3 --version` and `pip --version`. Use VS Code (with the official Python + Pylance extensions) or PyCharm Community Edition, always paired with a virtual environment (`python3 -m venv .venv`).',
    ],
    syntax: `# Save as hello.py and run: python3 hello.py
import sys

print("Python version:", sys.version.split()[0])
print("Interpreter executable ready!")`,
    stepByStepWorking: [
      '1. You write human-readable `.py` source code.',
      '2. Lexer and parser check syntax & indentation rules and build an AST.',
      '3. Compiler translates AST into platform-independent bytecode instructions (`.pyc`).',
      '4. Python Virtual Machine (PVM) pops and executes bytecode instructions frame by frame.',
      '5. Reference counting & cyclic garbage collector reclaim unused memory automatically.',
    ],
    practicalExamples: [
      {
        title: 'Inspect Active Python Environment',
        explanation: 'Use the built-in `sys` and `platform` modules to inspect the running Python interpreter.',
        code: `import sys
import platform

print("Python Version:", sys.version.split()[0])
print("OS Platform:", platform.system())
print("Architecture:", platform.machine())`,
        expectedOutput: `Python Version: 3.11.2
OS Platform: Linux
Architecture: x86_64`,
      },
      {
        title: 'Explore The Zen of Python Principles',
        explanation: 'Python includes its design philosophy directly inside the standard library.',
        code: `import math

radius = 4
area = math.pi * (radius ** 2)
print(f"Circle area for r={radius}: {area:.2f}")`,
        expectedOutput: `Circle area for r=4: 50.27`,
      },
    ],
    realWorldApplications: [
      'Backend APIs and microservices (FastAPI, Django, Flask).',
      'Machine Learning, LLMs, and Data Engineering (NumPy, Pandas, PyTorch).',
      'Cloud automation, CI/CD scripting, and infrastructure testing.',
      'Rapid algorithm prototyping and competitive programming.',
    ],
    completeProgram: {
      title: 'Welcome Environment Diagnostic Script',
      code: `import sys
from datetime import datetime

learner_name = "Python Student"
py_ver = ".".join(map(str, sys.version_info[:3]))

print("=== Python Environment Check ===")
print(f"Learner : {learner_name}")
print(f"Runtime : Python {py_ver}")
print(f"Year    : {datetime.now().year}")
print("Status  : Ready to learn!")`,
      expectedOutput: `=== Python Environment Check ===
Learner : Python Student
Runtime : Python 3.11.2
Year    : 2026
Status  : Ready to learn!`,
      explanation:
        'Imports standard-library modules (`sys`, `datetime`) without installing any external packages and formats a clean environment summary.',
    },
    advantages: [
      'Minimal boilerplate — express algorithms cleanly without verbose type ceremony.',
      'Massive ecosystem (PyPI) with 500,000+ ready-to-use libraries.',
      'Interactive REPL lets beginners test ideas in seconds.',
    ],
    disadvantages: [
      'Slower raw CPU execution speed than compiled C++/Rust/Java JIT for tight loops.',
      'Global Interpreter Lock (GIL) restricts CPU-bound threads in standard CPython.',
      'Runtime type mistakes appear at execution unless checked with Type Hints + mypy.',
    ],
    commonErrors: [
      'Running `python` instead of `python3` on macOS/Linux systems.',
      'Installing packages globally instead of activating a virtual environment (`venv`).',
      'Naming your script `random.py` or `json.py`, which shadows Python built-in modules.',
    ],
    bestPractices: [
      'Always target Python 3.10+ and isolate project dependencies with `python3 -m venv .venv`.',
      'Check installed version with `python3 --version` before debugging syntax differences.',
      'Never name scripts after standard library modules (`sys.py`, `math.py`, `test.py`).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Is Python compiled or interpreted?',
        answer:
          'CPython actually does both: it first compiles `.py` source files into intermediate bytecode (`.pyc`), and then the Python Virtual Machine (PVM) interprets that bytecode.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What is `__pycache__` and why does Python create it?',
        answer:
          '`__pycache__` caches compiled `.pyc` bytecode files tagged with the Python version so subsequent imports skip re-parsing unchanged source files and launch faster.',
      },
    ],
    revisionNotes: [
      'Created by Guido van Rossum (1991); modern codebase uses Python 3.x.',
      'Source (.py) -> Bytecode (.pyc) -> PVM (Python Virtual Machine).',
      'Avoid shadowing standard library filenames when naming scripts.',
    ],
  },
  {
    moduleId: 'py-fundamentals',
    definition:
      'Python Fundamentals defines the core structural rules of valid Python code: indentation-based blocks, comments, dynamic variables, reserved keywords, identifier naming, and constant conventions.',
    introduction:
      'Unlike C, Java, or JavaScript that wrap blocks in `{ }`, Python enforces visual structure directly into the grammar using whitespace indentation. Clean formatting is not optional—it is syntax.',
    whyWeUseIt:
      'Mastering naming rules, indentation consistency, and dynamic binding prevents 80% of early SyntaxError and IndentationError bugs.',
    detailedExplanation: [
      'Syntax & Indentation: Every code block under `if`, `for`, `def`, or `class` ends the header with a colon `:` and indents all body statements consistently (PEP 8 standard: 4 spaces per level, never mix tabs and spaces).',
      'Comments: Single-line notes start with `#`. Multi-line documentation strings (docstrings) wrapped in triple quotes `"""..."""` attach metadata to functions, classes, and modules (`__doc__`).',
      'Variables & Dynamic Binding: Variables need no type declaration (`score = 95`). A variable is simply a name label pointing to an object in memory, so reassigning `score = "A+"` binds the label to a new string object.',
      'Keywords & Identifiers: Python reserves ~35 keywords (`if`, `else`, `elif`, `def`, `class`, `return`, `import`, `True`, `False`, `None`, `lambda`, `async`, `await`). Identifiers must start with a letter or `_`, contain only letters/digits/`_`, and are case-sensitive (`age` != `Age`).',
      'Constants Convention: Python does not enforce read-only primitive constants at runtime, so developers use `ALL_CAPS_WITH_UNDERSCORES` (e.g., `MAX_RETRIES = 3`, `PI = 3.14159`)—or `typing.Final`—to signal unchangeable values.',
    ],
    syntax: `# Constants in UPPER_SNAKE_CASE (PEP 8)
MAX_ATTEMPTS = 3

def greet(user_name):
    """Return a clean greeting docstring."""
    message = f"Hello, {user_name}!"
    return message

print(greet("Aarav"))`,
    stepByStepWorking: [
      '1. Python reads statements line by line (newline ends a statement unless wrapped in `()`, `[]`, `{}`).',
      '2. When a line ends with `:`, the parser expects the next line to increase indentation.',
      '3. Assigning `x = 10` creates an `int(10)` object on the heap and binds label `x` in the current namespace.',
      '4. Decreasing indentation signals that the block has ended.',
    ],
    practicalExamples: [
      {
        title: 'Multiple Assignment & Swapping Without Temp',
        explanation: 'Python unpacks tuples smoothly, letting you assign or swap variables in one line.',
        code: `x, y = 10, 25
x, y = y, x
print("After swap:", x, y)`,
        expectedOutput: `After swap: 25 10`,
      },
      {
        title: 'Inspecting Keywords & Docstrings',
        explanation: 'Use the `keyword` module to list Python keywords and check if a name is valid.',
        code: `import keyword

print("Total keywords:", len(keyword.kwlist))
print("Is 'class' a keyword?", keyword.iskeyword("class"))
print("Is 'student_id' valid identifier?", "student_id".isidentifier())`,
        expectedOutput: `Total keywords: 35
Is 'class' a keyword? True
Is 'student_id' valid identifier? True`,
      },
    ],
    realWorldApplications: [
      'Writing readable PEP 8 compliant modules across large engineering teams.',
      'Tuple unpacking in coordinates, database rows, and API responses.',
      'Documenting public functions cleanly using standard Python docstrings.',
    ],
    completeProgram: {
      title: 'PEP 8 Fundamentals & Namespace Demo',
      code: `TAX_RATE = 0.18  # Constant convention

def calculate_invoice(item_name, price, quantity=1):
    """Compute final invoice total including tax."""
    subtotal = price * quantity
    total = subtotal * (1 + TAX_RATE)
    return total

item, unit_price, qty = "Mechanical Keyboard", 2500, 2
final_bill = calculate_invoice(item, unit_price, qty)
print(f"Item: {item} | Qty: {qty} | Final Bill: {final_bill:.2f}")`,
      expectedOutput: `Item: Mechanical Keyboard | Qty: 2 | Final Bill: 5900.00`,
      explanation:
        'Combines UPPER_SNAKE_CASE constant naming, snake_case variables, 4-space indentation, docstring, and multiple assignment.',
    },
    advantages: [
      'Enforced indentation makes every team’s Python code visually consistent.',
      'No semicolons or variable type boilerplate needed.',
      'One-line tuple swap `a, b = b, a` is crystal clear.',
    ],
    disadvantages: [
      'Accidentally mixing tabs and spaces triggers `TabError`.',
      'No compile-time `const` keyword prevents reassigning a constant accidentally without linters.',
    ],
    commonErrors: [
      '`IndentationError`: inconsistent spaces inside an `if` or `def` block.',
      'Using reserved keywords like `class = "10A"` or `def = 5` as variable names.',
      'Starting identifiers with numbers (`1st_score = 90` raises `SyntaxError`).',
    ],
    bestPractices: [
      'Configure your editor to insert 4 spaces per Tab automatically.',
      'Use `snake_case` for variables/functions, `PascalCase` for classes, and `UPPER_CASE` for constants.',
      'Write meaningful variable names (`total_marks` instead of `tm`).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Does Python enforce constants at runtime like Java `final`?',
        answer:
          'No. UPPER_CASE (like `PI = 3.14`) is a PEP 8 naming convention, though static type checkers honor `typing.Final`. At runtime Python still allows rebinding unless wrapped in a frozen dataclass or property.',
      },
      {
        difficulty: 'Intermediate',
        question: 'How does `a, b = b, a` work without overwriting `a`?',
        answer:
          'Python first evaluates the right-hand side into a temporary tuple `(b, a)` before unpacking and assigning the values back into `a` and `b`.',
      },
    ],
    revisionNotes: [
      'Use 4 spaces for indentation; never mix tabs and spaces.',
      'Identifiers: letters, digits, `_`; cannot start with digit or match keyword.',
      'Python variables are object references, not fixed memory boxes.',
    ],
  },
  {
    moduleId: 'py-data-types',
    definition:
      'Python Data Types classify what kind of value an object holds—such as arbitrary-precision integers (`int`), floating-point numbers (`float`), complex numbers (`complex`), Unicode text (`str`), booleans (`bool`), and null absence (`NoneType`).',
    introduction:
      'Because every value in Python is an object, even a simple `int` or `bool` carries methods and metadata. Python’s `int` automatically grows to any size without overflowing like 32-bit or 64-bit integers in Java or C++.',
    whyWeUseIt:
      'Knowing how Python stores numbers, truthy/falsy values, `None`, and explicit conversion prevents tricky string-concatenation crashes and floating-point surprises.',
    detailedExplanation: [
      'Numeric Types (`int`, `float`, `complex`): `int` holds whole numbers of unlimited precision (`10**50` works natively!). `float` uses IEEE 754 double precision (`3.14`, `1e-5`). `complex` adds imaginary unit `j` (`3 + 4j`) useful in signal processing and math.',
      'Text (`str`) & Boolean (`bool`): `str` stores immutable Unicode sequences. `bool` is actually a subclass of `int` where `True == 1` and `False == 0`!',
      '`NoneType` (`None`): Represents the absence of a value (like `null` in Java). There is only a single `None` object in Python, so always check it using `x is None`, never `x == None`.',
      'Type Checking (`type()` vs `isinstance()`): `type(x)` returns the exact class, while `isinstance(x, int)` also recognizes inheritance (note `isinstance(True, int)` is `True`!).',
      'Implicit vs Explicit Conversion: Adding `int + float` widens implicitly to `float`. Adding `int + str` raises `TypeError`—you must explicitly convert with `int("42")`, `float("3.5")`, `str(99)`, or `bool(val)`.',
    ],
    syntax: `age = 21                # int
gpa = 8.95              # float
z = 2 + 5j              # complex
name = "Priya"          # str
passed = True           # bool
middle_name = None      # NoneType

print(type(age), isinstance(gpa, float), middle_name is None)`,
    stepByStepWorking: [
      '1. Creating `x = 10` allocates a `PyLongObject` with reference count 1.',
      '2. `type(x)` inspects the `__class__` slot of that object.',
      '3. Truthiness check (`bool(v)`) treats `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `None`, `False` as Falsy; non-empty containers and non-zero numbers are Truthy.',
      '4. Explicit casting functions (`int()`, `float()`, `str()`) construct a brand-new object of the target type.',
    ],
    practicalExamples: [
      {
        title: 'Arbitrary-Precision Integers & Complex Math',
        explanation: 'Python handles huge integers natively without overflow.',
        code: `huge = 2 ** 100
z = 3 + 4j
print("2^100 digits:", len(str(huge)))
print("Complex magnitude:", abs(z))`,
        expectedOutput: `2^100 digits: 31
Complex magnitude: 5.0`,
      },
      {
        title: 'Safe Explicit Type Conversion & Truthiness',
        explanation: 'Convert user input strings before arithmetic and test truthy/falsy values.',
        code: `raw_price = "199.50"
qty = "3"
total = float(raw_price) * int(qty)

print("Total:", total)
print("bool(''), bool('0'):", bool(""), bool("0"))`,
        expectedOutput: `Total: 598.5
bool(''), bool('0'): False True`,
      },
    ],
    realWorldApplications: [
      'Cryptography and large-number factorial calculations using unbounded `int`.',
      'API payload validation checking `is None` vs `0` vs empty list `[]`.',
      'Parsing text fields from forms, CLI args, or CSV columns into numeric types.',
    ],
    completeProgram: {
      title: 'Type Inspector & Converter Utility',
      code: `samples = [42, 3.14, 1 + 2j, "Python", False, None]

for item in samples:
    print(f"Value: {repr(item):<10} | Type: {type(item).__name__:<9} | Truthy: {bool(item)}")

# Converting string scores cleanly
score_str = "88"
bonus = 7
print("Final score:", int(score_str) + bonus)`,
      expectedOutput: `Value: 42         | Type: int       | Truthy: True
Value: 3.14       | Type: float     | Truthy: True
Value: (1+2j)     | Type: complex   | Truthy: True
Value: 'Python'   | Type: str       | Truthy: True
Value: False      | Type: bool      | Truthy: False
Value: None       | Type: NoneType  | Truthy: False
Final score: 95`,
      explanation:
        'Iterates across all six core scalar data types displaying their class names, truthiness, and safe string-to-int conversion.',
    },
    advantages: [
      'Zero integer overflow bugs — `int` expands dynamically.',
      'Unified object model: every value works consistently with `type()` and `isinstance()`.',
      'Clean `is None` singleton check.',
    ],
    disadvantages: [
      'Dynamic typing hides accidental `"5" + 5` mistakes until that line runs.',
      'IEEE 754 `float` inaccuracy (`0.1 + 0.2 == 0.30000000000000004`) requires `decimal.Decimal` for currency.',
    ],
    commonErrors: [
      'Calling `int("3.14")` directly raises `ValueError`; convert via `int(float("3.14"))`.',
      'Expecting `bool("False")` to be `False` — any non-empty string, including `"False"` and `"0"`, is `True`!',
      'Using `0.1 + 0.2 == 0.3` for exact financial equality without `math.isclose()` or `Decimal`.',
    ],
    bestPractices: [
      'Use `isinstance(obj, TargetType)` instead of `type(obj) == TargetType` in production code.',
      'Always use `x is None` / `x is not None` instead of `== None`.',
      'Use `decimal.Decimal` when handling money or exact decimal fractions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why does `bool("False")` return `True` in Python?',
        answer:
          '`bool()` checks whether a string is non-empty, not what English word it spells. Because `"False"` has length 5, it is Truthy.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why is `True + True` equal to `2` in Python?',
        answer:
          '`bool` is a subclass of `int` (`issubclass(bool, int) == True`), where `True` has integer value `1` and `False` has integer value `0`.',
      },
    ],
    revisionNotes: [
      'Core scalar types: `int`, `float`, `complex`, `str`, `bool`, `NoneType`.',
      'Falsy values: `False`, `None`, `0`, `0.0`, `""`, `[]`, `()`, `{}`, `set()`.',
      'Prefer `isinstance()` and `is None`.',
    ],
  },
  {
    moduleId: 'py-operators',
    definition:
      'Python Operators are special symbols and keywords that perform arithmetic, comparison, logical, assignment, bitwise, membership, and object-identity operations on operands.',
    introduction:
      'Python makes subtle improvements over C-style languages: `/` always performs true floating-point division while `//` performs floor division, comparisons can be chained naturally (`10 <= x <= 20`), and `is` checks memory identity separately from `==` value equality.',
    whyWeUseIt:
      'Understanding floor division, short-circuit logic, `is` vs `==`, and operator precedence prevents classic bugs in binary search midpoints, password checks, and caching.',
    detailedExplanation: [
      'Arithmetic & Assignment: `+`, `-`, `*`, `/` (true division: `5 / 2 == 2.5`), `//` (floor division: `5 // 2 == 2`, `-5 // 2 == -3`), `%` (modulo), `**` (power: `2 ** 3 == 8`). Compound assignments (`+=`, `-=`, `*=`, `//=`) mutate or rebind concisely. Python 3.8+ also offers the walrus operator `:=` for inline assignment.',
      'Comparison & Chaining: `==`, `!=`, `<`, `<=`, `>`, `>=`. Python lets you chain `0 <= score <= 100` directly, which evaluates as `(0 <= score) and (score <= 100)` without re-evaluating `score`.',
      'Logical (`and`, `or`, `not`): Short-circuit operators return the *deciding operand* itself, not necessarily a `bool`! Example: `"" or "Guest"` returns `"Guest"`.',
      'Bitwise (`&`, `|`, `^`, `~`, `<<`, `>>`): Operate bit-by-bit on integers (`n & 1` checks odd/even; `x << 1` multiplies by 2).',
      'Membership (`in`, `not in`) & Identity (`is`, `is not`): `in` checks containment in strings, lists, tuples, sets (`O(1)` average in sets/dicts, `O(n)` in lists). `is` compares `id(a) == id(b)` (same object in memory), whereas `==` checks equal values.',
    ],
    syntax: `# Division, chained comparison, membership & identity
print(7 / 2, 7 // 2, 2 ** 4)      # 3.5 3 16
age = 22
print(18 <= age <= 30)            # True
print("py" in "python")           # True

a = [1, 2]
b = [1, 2]
print(a == b, a is b)             # True False`,
    stepByStepWorking: [
      '1. Expressions follow strict precedence: `()` -> `**` -> unary `+ - ~` -> `* / // %` -> `+ -` -> shifts `<< >>` -> `&` -> `^` -> `|` -> comparisons/`in`/`is` -> `not` -> `and` -> `or`.',
      '2. In `A and B`, Python evaluates `A`; if Falsy, returns `A` immediately without evaluating `B`.',
      '3. In `A == B`, Python calls `A.__eq__(B)`; in `A is B`, Python compares raw pointer addresses (`id(A) == id(B)`).',
    ],
    practicalExamples: [
      {
        title: 'True vs Floor Division & Short-Circuit Defaults',
        explanation: 'Use `//` for integer indices and `or` for clean fallback defaults.',
        code: `mid = (0 + 9) // 2
nickname = ""
display_name = nickname or "Anonymous"
print("Mid index:", mid, "| User:", display_name)`,
        expectedOutput: `Mid index: 4 | User: Anonymous`,
      },
      {
        title: 'Bitwise Tricks & Identity vs Equality',
        explanation: 'Check parity with `& 1` and observe why `==` differs from `is`.',
        code: `num = 13
print("Is odd?", bool(num & 1))

list1 = [10, 20]
list2 = [10, 20]
list3 = list1
print("Equal values:", list1 == list2)
print("Same object (list1 is list2):", list1 is list2)
print("Same object (list1 is list3):", list1 is list3)`,
        expectedOutput: `Is odd? True
Equal values: True
Same object (list1 is list2): False
Same object (list1 is list3): True`,
      },
    ],
    realWorldApplications: [
      'Binary search midpoint computation `(low + high) // 2` without integer overflow.',
      'Checking permission bitmasks (`READ | WRITE`) and hash-set membership (`user_id in allowed_ids`).',
      'Default configuration fallbacks (`port = env_port or 3000`).',
    ],
    completeProgram: {
      title: 'Access Gate & Bitmask Evaluator',
      code: `READ, WRITE, EXEC = 1, 2, 4
user_perms = READ | WRITE
allowed_roles = {"admin", "editor"}
role = "editor"
score = 84

can_edit = (role in allowed_roles) and bool(user_perms & WRITE)
in_range = 75 <= score <= 100

print(f"Permissions bitmask: {bin(user_perms)}")
print(f"Can edit: {can_edit} | Honor range: {in_range}")
print(f"Exact 5/2 vs floor 5//2: {5 / 2} vs {5 // 2}")`,
      expectedOutput: `Permissions bitmask: 0b11
Can edit: True | Honor range: True
Exact 5/2 vs floor 5//2: 2.5 vs 2`,
      explanation:
        'Demonstrates bitwise flags, `in` membership against a `set`, chained comparisons, and division operators.',
    },
    advantages: [
      'Chained comparisons (`a < b < c`) eliminate duplicated variables and bugs.',
      'Explicit `/` vs `//` separates float division from integer floor division cleanly.',
      '`in` provides readable English-like membership checks.',
    ],
    disadvantages: [
      'Using `is` instead of `==` on strings or large integers leads to subtle CPython interning bugs.',
      'Forgetting `-7 // 2 == -4` (floors toward negative infinity, unlike Java truncation `-3`).',
    ],
    commonErrors: [
      'Writing `a = 5` instead of `a == 5` inside `if` raises `SyntaxError`.',
      'Checking `if x is 1000:` — Python only caches small ints (-5..256); always use `==` for values and `is` only for `None` or object identity.',
      'Expecting `not` to bind tighter than `==` (`not x == 5` parses as `not (x == 5)`).',
    ],
    bestPractices: [
      'Use `==` for value equality; reserve `is` for `None` (`x is None`) or intentional reference checks.',
      'Use parentheses when mixing bitwise operators with arithmetic or comparisons.',
      'Take advantage of `a <= x <= b` chained comparisons for readability.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What is the difference between `is` and `==` in Python?',
        answer:
          '`==` checks value equality (whether two objects contain equal data via `__eq__`). `is` checks identity (whether two variables point to the exact same object in memory via `id()`).',
      },
      {
        difficulty: 'Intermediate',
        question: 'What does `-7 // 2` evaluate to in Python and why?',
        answer:
          '`-4`, because `//` is floor division (rounds toward negative infinity `-3.5 -> -4`), unlike Java/C `/` which truncates toward zero (`-3`).',
      },
    ],
    revisionNotes: [
      '`/` = float division, `//` = floor division, `**` = exponent.',
      '`in` checks membership; `is` checks memory identity; `==` checks equality.',
      '`and`/`or` short-circuit and return the actual operand value.',
    ],
  },
  {
    moduleId: 'py-io',
    definition:
      'Input and Output in Python uses `input()` to capture string input from standard input (`stdin`) and `print()` paired with f-strings (`f"..."`) to format and display structured output to standard output (`stdout`).',
    introduction:
      'Interactive scripts, competitive programming judges, and CLI utilities all rely on clean parsing of `stdin` and crisp formatting of `stdout`. Python’s f-strings (introduced in 3.6) are faster and easier to read than older `%` formatting or `.format()`.',
    whyWeUseIt:
      'Every coding platform (LeetCode, CodeChef, GFG) and real-world CLI script passes text via stdin/stdout—mastering `split()`, `map()`, `sep`, `end`, and f-string format specifiers saves time and prevents EOF/casting errors.',
    detailedExplanation: [
      '`input(prompt)`: Always returns a `str` (stripping the trailing newline). Convert explicitly when reading numbers: `n = int(input())`. For multiple numbers on one line, use `a, b = map(int, input().split())`.',
      '`print(*objects, sep=" ", end="\\n")`: Accepts any number of positional arguments separated by `sep` (default space) and terminated by `end` (default newline). Setting `end=" "` prints multiple items on the same line.',
      'Output Formatting (`format()` & `%`): Legacy `"{:.2f}".format(x)` and `f"{x:.2f}"` use the Format Specification Mini-Language (`<` left align, `>` right align, `^` center, `,` thousands separator, `.2f` decimals).',
      'f-strings (`f"..."`): Embed Python expressions directly inside `{expr}`! Python 3.8+ even supports `f"{var=}"` which prints both the variable name and value for instant debugging.',
    ],
    syntax: `# Reading multiple integers cleanly:
# n, k = map(int, input().split())

price = 1234.567
print("Item", "Price", sep=" -> ", end=" | ")
print(f"Formatted: ₹{price:,.2f}")`,
    stepByStepWorking: [
      '1. `input()` waits for a line on `stdin` and returns a `str` without the trailing `\\n`.',
      '2. `.split()` splits whitespace into tokens; `map(int, ...)` lazily converts each token to `int`.',
      '3. `f"...{expr:spec}..."` evaluates `expr` at runtime and formats it per `spec` before printing.',
      '4. `print()` converts each object using `str()`, joins with `sep`, appends `end`, and writes to `stdout`.',
    ],
    practicalExamples: [
      {
        title: 'Custom `sep`, `end`, and Table Alignment with f-strings',
        explanation: 'Format clean console tables and debug expressions with f-string specifiers.',
        code: `rows = [("Laptop", 65499.5), ("Mouse", 799.0), ("Monitor", 18450.75)]
print("2026", "04", "15", sep="-")
for name, cost in rows:
    print(f"{name:<10} | ₹{cost:>10,.2f}")`,
        expectedOutput: `2026-04-15
Laptop     | ₹ 65,499.50
Mouse      | ₹    799.00
Monitor    | ₹ 18,450.75`,
      },
      {
        title: 'Parsing Stdin Lines Safely',
        explanation: 'Split space-separated input tokens into integers (works in Playground with Stdin!).',
        code: `raw_line = "10 20 30 40"
nums = list(map(int, raw_line.split()))
total = sum(nums)
print(f"{nums=}, {total=}")`,
        expectedOutput: `nums=[10, 20, 30, 40], total=100`,
      },
    ],
    realWorldApplications: [
      'Competitive programming fast input parsing using `sys.stdin.read().split()`.',
      'Generating formatted financial reports, CLI progress logs, and invoice tables.',
      'Rapid print-debugging with `f"{x=}"`.',
    ],
    completeProgram: {
      title: 'Formatted Student Report Card Printer',
      code: `student = "Riya Sharma"
marks = [91, 86, 94]
avg = sum(marks) / len(marks)
percentage = avg / 100

print("STUDENT REPORT", "TERM 1", sep=" :: ")
print("-" * 34)
print(f"Name       : {student}")
print(f"Scores     : {marks}")
print(f"Average    : {avg:.2f}")
print(f"Percentile : {percentage:.1%}")`,
      expectedOutput: `STUDENT REPORT :: TERM 1
----------------------------------
Name       : Riya Sharma
Scores     : [91, 86, 94]
Average    : 90.33
Percentile : 90.3%`,
      explanation:
        'Demonstrates `sep` in `print()`, string repetition for dividers, decimal precision (`:.2f`), and automatic percentage scaling (`:.1%`).',
    },
    advantages: [
      'f-strings are fast, concise, and prevent parameter-order mismatches.',
      '`sep` and `end` parameters avoid manual string joining inside loops.',
      '`map(int, input().split())` parses competitive coding lines in one line.',
    ],
    disadvantages: [
      'Calling `input()` thousands of times in loops is slower than `sys.stdin.readline()`.',
      'Passing non-numeric text into `int(input())` crashes unless wrapped in `try/except ValueError`.',
    ],
    commonErrors: [
      'Forgetting `input()` returns `str`, causing `"5" + "3" == "53"` instead of `8`.',
      'Not stripping whitespace when validating user text input (`.strip()`).',
      'Calling `input()` inside an environment with empty stdin raises `EOFError`.',
    ],
    bestPractices: [
      'Always prefer f-strings over `+` concatenation or `%` formatting.',
      'Normalize user text inputs immediately with `.strip()`.',
      'In heavy competitive programming, use `sys.stdin.readline` for speed.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What type does Python `input()` always return?',
        answer:
          '`str`, even if the user types digits like `42`. You must cast with `int()` or `float()` to do math.',
      },
      {
        difficulty: 'Beginner',
        question: 'Why are f-strings preferred over `.format()`?',
        answer:
          'f-strings evaluate expressions inline where they are read, making code shorter, less bug-prone, and noticeably faster at runtime.',
      },
    ],
    revisionNotes: [
      '`input()` -> always `str`; `list(map(int, input().split()))` parses integers.',
      '`print(..., sep=" ", end="\\n")` controls separators and line endings.',
      'f-string helpers: `f"{val:.2f}"`, `f"{val:,}"`, `f"{val=}"`.',
    ],
  },
  {
    moduleId: 'py-conditionals',
    definition:
      'Conditional Statements (`if`, `elif`, `else`, nested conditions, and ternary expressions) allow a Python program to choose different execution branches based on boolean conditions.',
    introduction:
      'Every meaningful program makes decisions: approving logins, classifying grades, validating API inputs, or guarding edge cases. Python replaces verbose `else if` braces with crisp `elif` ladders.',
    whyWeUseIt:
      'Writing mutually exclusive branches with clear ordering prevents overlapping-condition bugs, and early guard clauses keep business logic flat instead of deeply nested.',
    detailedExplanation: [
      '`if` / `elif` / `else`: Python evaluates each condition top-to-bottom and executes ONLY the first block whose condition is Truthy, skipping the rest.',
      'Nested Conditions: Placing an `if` inside another `if` checks secondary requirements (e.g., first check `is_authenticated`, then check `has_admin_role`). Too much nesting ("arrow code") can be flattened using early `return` guard clauses or `and`.',
      'Conditional Expression (Ternary): `status = "Adult" if age >= 18 else "Minor"` chooses a value cleanly on one line.',
      'Structural Pattern Matching (`match / case`, Python 3.10+): Clean switch-case equivalent that matches values, tuples, types, and guards without fall-through bugs.',
    ],
    syntax: `score = 86

if score >= 90:
    grade = "A+"
elif score >= 80:
    grade = "A"
elif score >= 70:
    grade = "B"
else:
    grade = "C"

result = "Pass" if score >= 40 else "Fail"
print(grade, result)`,
    stepByStepWorking: [
      '1. Python evaluates the `if` condition expression to Truthy or Falsy.',
      '2. If True, executes its indented suite and jumps past the entire `elif/else` chain.',
      '3. If False, evaluates each `elif` in top-down order until one succeeds.',
      '4. If all conditions fail, executes the optional `else` fallback block.',
    ],
    practicalExamples: [
      {
        title: 'Nested Validation vs Guard Clause Pattern',
        explanation: 'Compare validating login credentials and permissions cleanly.',
        code: `is_active = True
role = "editor"

if is_active:
    if role == "admin":
        print("Full access granted")
    elif role == "editor":
        print("Edit access granted")
    else:
        print("Read-only access")
else:
    print("Account disabled")`,
        expectedOutput: `Edit access granted`,
      },
      {
        title: 'Python 3.10+ Structural `match / case`',
        explanation: 'Dispatch HTTP status codes or commands cleanly without long `elif` ladders.',
        code: `status_code = 404

match status_code:
    case 200 | 201:
        msg = "Success"
    case 404:
        msg = "Not Found"
    case code if 500 <= code < 600:
        msg = "Server Error"
    case _:
        msg = "Other Status"

print(msg)`,
        expectedOutput: `Not Found`,
      },
    ],
    realWorldApplications: [
      'Tax bracket calculation, shipping fee tiers, and e-commerce coupon rules.',
      'Role-based access checks (`if not user.is_verified: return 403`).',
      'API router state dispatching with `match / case`.',
    ],
    completeProgram: {
      title: 'Electricity Bill Tier Calculator',
      code: `units = 240
bill = 0

if units <= 100:
    bill = units * 3
elif units <= 200:
    bill = (100 * 3) + (units - 100) * 5
else:
    bill = (100 * 3) + (100 * 5) + (units - 200) * 8

tier = "High Usage" if units > 200 else "Standard Usage"
print(f"Units: {units} | Tier: {tier} | Bill: ₹{bill}")`,
      expectedOutput: `Units: 240 | Tier: High Usage | Bill: ₹1120`,
      explanation:
        'Applies progressive slab pricing via `if/elif/else` and labels the usage tier with a conditional expression.',
    },
    advantages: [
      'Reads nearly like plain English (`elif`, `and`, `or`, `not`).',
      'Top-down short-circuit prevents multiple slabs from firing.',
      'Built-in `match/case` avoids C/Java accidental missing-`break` fall-through.',
    ],
    disadvantages: [
      'Putting broader conditions before narrower ones (`>= 60` before `>= 90`) silently masks the higher branch.',
      'Deep nested `if` blocks hurt readability.',
    ],
    commonErrors: [
      'Forgetting the colon `:` at the end of `if condition:` or `else:`.',
      'Writing `if a == 1 or 2:` — Python evaluates `2` as Truthy, so it is ALWAYS True! Write `if a in (1, 2):`.',
      'Ordering `elif x > 50:` before `elif x > 90:` makes `x > 90` unreachable.',
    ],
    bestPractices: [
      'Write `if x in (1, 2, 3):` instead of repeated `x == 1 or x == 2 or x == 3`.',
      'Order threshold conditions from strictest/highest down (or lowest up consistently).',
      'Flatten deep nesting with early `return` guard clauses.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is `if role == "admin" or "owner":` a classic bug in Python?',
        answer:
          '`or` evaluates `role == "admin"` and then `"owner"` independently. Because `"owner"` is a non-empty string (Truthy), the `if` condition always succeeds. Always write `if role in ("admin", "owner"):`.',
      },
      {
        difficulty: 'Intermediate',
        question: 'How does Python `match/case` differ from `switch` in Java/C++?',
        answer:
          'Python `match/case` does NOT fall through between cases, supports destructuring sequences/objects/types, and works with `if` guards.',
      },
    ],
    revisionNotes: [
      '`if / elif / else` executes at most one branch.',
      'Never write `if x == "a" or "b":` — use `x in ("a", "b")`.',
      'Ternary expression: `value_if_true if cond else value_if_false`.',
    ],
  },
  {
    moduleId: 'py-loops',
    definition:
      'Loops (`for` and `while`, plus nested loops and control keywords `break`, `continue`, `pass`) repeat code blocks over iterables or while a condition remains true.',
    introduction:
      'Unlike Java/C index-only `for` loops, Python’s `for` loop is a "for-each" iterator over any sequence (lists, strings, `range()`, dicts, files). Pair it with `enumerate()` or `zip()` for index and multi-list iteration without off-by-one bugs.',
    whyWeUseIt:
      'Loops automate repetitive processing over datasets, retry loops, search algorithms, matrix traversals, and simulations.',
    detailedExplanation: [
      '`for` Loop & `range()`: `range(stop)`, `range(start, stop)`, `range(start, stop, step)` generates lazy integer sequences (`stop` is exclusive!).',
      '`while` Loop: Repeats while condition stays Truthy—ideal when the number of iterations isn’t known upfront (e.g., waiting for convergence or valid user input).',
      'Nested Loops: An inner loop completes all its iterations for every single tick of the outer loop (`O(n * m)` time—essential for 2D matrices and patterns).',
      'Loop Controls (`break`, `continue`, `pass`) & `else`: `break` exits the loop immediately; `continue` skips to the next iteration; `pass` is a do-nothing placeholder keeping empty blocks valid. Uniquely, Python `for/while` supports an `else:` clause that runs ONLY if the loop finished normally without hitting `break`!',
    ],
    syntax: `for i in range(1, 6):
    if i == 3:
        continue       # skip 3
    if i == 5:
        break          # stop at 5
    print(i, end=" ")
# Output: 1 2 4`,
    stepByStepWorking: [
      '1. `for x in iterable` calls `iter(iterable)` once, then repeatedly fetches `next()`.',
      '2. Inside the body, `continue` jumps back to fetch the next item.',
      '3. `break` aborts the loop immediately, bypassing any attached `loop-else`.',
      '4. If `StopIteration` (or `while` becoming False) occurs without `break`, the optional `else:` block executes.',
    ],
    practicalExamples: [
      {
        title: '`enumerate()`, `zip()`, and Prime Check with `for ... else`',
        explanation: 'Avoid manual index counters with `enumerate` and detect early exits cleanly with `for/else`.',
        code: `names = ["Ada", "Grace", "Linus"]
for idx, name in enumerate(names, start=1):
    print(f"#{idx}: {name}")

num = 29
for d in range(2, int(num ** 0.5) + 1):
    if num % d == 0:
        print(num, "is composite")
        break
else:
    print(num, "is prime")`,
        expectedOutput: `#1: Ada
#2: Grace
#3: Linus
29 is prime`,
      },
      {
        title: 'Digit Sum Using `while` Loop & `pass` Placeholder',
        explanation: 'Extract digits dynamically using `% 10` and `// 10`.',
        code: `n = 4829
digit_sum = 0
while n > 0:
    digit_sum += n % 10
    n //= 10

def todo_feature():
    pass  # valid empty stub

print("Sum of digits:", digit_sum)`,
        expectedOutput: `Sum of digits: 23`,
      },
    ],
    realWorldApplications: [
      'Batch processing records, pagination loops, and retrying network requests.',
      'Scanning 2D grids/images and running BFS/DFS graph algorithms.',
      'Finding first match in search pipelines via `for/else`.',
    ],
    completeProgram: {
      title: 'Multiplication Grid & Early Exit Search',
      code: `grid_size = 4
print("4x4 Multiplication Matrix:")
for r in range(1, grid_size + 1):
    row_vals = []
    for c in range(1, grid_size + 1):
        row_vals.append(f"{r * c:>2}")
    print(" ".join(row_vals))

nums = [12, 19, 25, 34]
target = 25
for idx, val in enumerate(nums):
    if val == target:
        print(f"Found {target} at index {idx}")
        break
else:
    print("Target not found")`,
      expectedOutput: `4x4 Multiplication Matrix:
 1  2  3  4
 2  4  6  8
 3  6  9 12
 4  8 12 16
Found 25 at index 2`,
      explanation:
        'Uses nested `for` loops to build an aligned 4x4 grid and demonstrates `enumerate` + `for/else` search.',
    },
    advantages: [
      'Clean iteration directly over elements—no C-style `for(i=0; i<n; i++)` boilerplate.',
      '`range()` uses `O(1)` memory regardless of size.',
      '`enumerate()` and `zip()` keep loops bug-free.',
    ],
    disadvantages: [
      'Mutating a list while looping over it skips items—iterate over a slice copy `items[:]` or comprehension instead.',
      '`while True:` loops hang forever if a `break`/condition update is missed.',
    ],
    commonErrors: [
      'Expecting `range(1, 5)` to include `5` (`stop` is exclusive -> `1, 2, 3, 4`).',
      'Modifying a list (`nums.remove(x)`) during `for x in nums:`.',
      'Misreading `for/else` as "runs if loop had 0 items" — it actually runs whenever `break` did NOT execute!',
    ],
    bestPractices: [
      'Use `enumerate(seq)` when you need both index and value.',
      'Use `zip(seq1, seq2)` to walk parallel lists simultaneously.',
      'Prefer `for` over `while` whenever iteration bounds are known.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'When does the `else` block of a `for` or `while` loop execute?',
        answer:
          'It executes ONLY when the loop terminates naturally (exhausted the iterable or `while` became False) without encountering a `break` statement.',
      },
      {
        difficulty: 'Beginner',
        question: 'Contrast `continue`, `break`, and `pass`.',
        answer:
          '`break` exits the loop completely; `continue` skips the remainder of the current iteration and jumps to the next step; `pass` is a syntactic no-op placeholder.',
      },
    ],
    revisionNotes: [
      '`range(a, b)` yields `a` through `b - 1`.',
      'Use `enumerate()` for `(index, item)`, `zip()` for parallel sequences.',
      '`break` skips `loop-else`; `continue` moves to next iteration; `pass` does nothing.',
    ],
  },
  {
    moduleId: 'py-patterns',
    definition:
      'Pattern Programming uses nested loops and Python string multiplication (`"*" * k`) to print geometric star, number, pyramid, and diamond shapes to the console.',
    introduction:
      'Service-based and product-based coding rounds love pattern questions because they verify whether you can map row number `i` mathematically to leading spaces and printed symbols.',
    whyWeUseIt:
      'Solving pattern problems sharpens nested-loop reasoning, off-by-one precision, and formula derivation (`2 * i - 1` stars, `n - i` spaces)—skills that transfer directly to 2D matrix traversal and dynamic programming tables.',
    detailedExplanation: [
      'Core Formula Framework: For a pattern of height `n` with 1-indexed row `i = 1..n`: identify (1) leading spaces per row, (2) symbols/numbers per row, and (3) how numbers change across columns `j`.',
      'Star Patterns: Left-aligned triangle uses `i` stars (`"*" * i`); inverted triangle uses `n - i + 1` stars; hollow rectangle prints `*` only on borders (`i in (1, n)` or `j in (1, m)`).',
      'Number Patterns: Either print row number `i`, column number `j`, running Floyd counter (`1`, `2 3`, `4 5 6`), or palindromic mirror (`1 2 3 2 1`).',
      'Pyramid & Diamond Patterns: A centered pyramid prints `(n - i)` leading spaces followed by `(2 * i - 1)` stars. A diamond mirrors an upward pyramid (`1..n`) followed by a downward inverted pyramid (`n-1..1`).',
    ],
    syntax: `n = 4
for i in range(1, n + 1):
    spaces = " " * (n - i)
    stars = "*" * (2 * i - 1)
    print(spaces + stars)`,
    stepByStepWorking: [
      '1. Fix height `n` and loop outer row `i` from `1` to `n`.',
      '2. Compute leading space count (`n - i`) to center odd-width rows.',
      '3. Compute symbol count (`2 * i - 1` for pyramids) or run inner column loop `j`.',
      '4. For symmetric diamonds, run the reverse outer loop `range(n - 1, 0, -1)` without duplicating the middle widest row.',
    ],
    practicalExamples: [
      {
        title: 'Right Triangle & Palindromic Number Pyramid',
        explanation: 'Combine nested loops cleanly to generate both star and palindromic number shapes.',
        code: `n = 4
for i in range(1, n + 1):
    print(" " * (n - i), end="")
    for j in range(1, i + 1):
        print(j, end="")
    for j in range(i - 1, 0, -1):
        print(j, end="")
    print()`,
        expectedOutput: `   1
  121
 12321
1234321`,
      },
      {
        title: 'Centered Diamond Star Pattern',
        explanation: 'Upper half grows `1, 3, 5, 7` stars; lower half shrinks `5, 3, 1`.',
        code: `n = 4
for i in range(1, n + 1):
    print(" " * (n - i) + "*" * (2 * i - 1))
for i in range(n - 1, 0, -1):
    print(" " * (n - i) + "*" * (2 * i - 1))`,
        expectedOutput: `   *
  ***
 *****
*******
 *****
  ***
   *`,
      },
    ],
    realWorldApplications: [
      'Building mental intuition for 2D grid indices `(r, c)` and matrix diagonals.',
      'Acing TCS NQT, Infosys, and Wipro placement coding warm-ups.',
      'Generating ASCII bar charts and CLI tables.',
    ],
    completeProgram: {
      title: 'All-in-One Pattern Showcase (Floyd + Hollow Pyramid)',
      code: `n = 4

print("1. Floyd Number Triangle:")
counter = 1
for i in range(1, n + 1):
    row = []
    for _ in range(i):
        row.append(str(counter))
        counter += 1
    print(" ".join(row))

print("\\n2. Hollow Pyramid:")
for i in range(1, n + 1):
    spaces = " " * (n - i)
    if i == 1:
        print(spaces + "*")
    elif i == n:
        print("*" * (2 * n - 1))
    else:
        inner_spaces = " " * (2 * i - 3)
        print(spaces + "*" + inner_spaces + "*")`,
      expectedOutput: `1. Floyd Number Triangle:
1
2 3
4 5 6
7 8 9 10

2. Hollow Pyramid:
   *
  * *
 *   *
*******`,
      explanation:
        'Implements Floyd’s continuous counter triangle and a hollow star pyramid using boundary conditions and string multiplication.',
    },
    advantages: [
      'Python’s string repetition `"*" * k` makes star patterns dramatically cleaner than C/Java.',
      'Teaches exact loop invariant derivations before tackling DSA matrices.',
    ],
    disadvantages: [
      'Using `str * k` hides inner loop complexity (`O(n^2)` total printed characters still applies).',
    ],
    commonErrors: [
      'Printing the middle widest diamond row twice by starting the bottom loop at `n` instead of `n - 1`.',
      'Forgetting `end=""` inside inner loops or forgetting `print()` at row end.',
      'Off-by-one mistakes on `range(1, n)` vs `range(1, n + 1)`.',
    ],
    bestPractices: [
      'Test formulas (`spaces = n - i`, `stars = 2*i - 1`) on `i = 1, 2, n` on paper before coding.',
      'Join tokens with `" ".join(...)` to avoid trailing spaces at row ends.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What is the time complexity of printing an `n`-row pyramid pattern?',
        answer:
          '`O(n^2)`, because row `i` prints `O(i)` characters and summing `1 + 3 + ... + (2n - 1) = n^2` characters total.',
      },
      {
        difficulty: 'Intermediate',
        question: 'How do you print Pascal’s Triangle row cleanly without storing the full 2D grid?',
        answer:
          'Start each row with `val = 1` and update iteratively via `val = val * (i - j) // (j + 1)` using integer floor division.',
      },
    ],
    revisionNotes: [
      'Pyramid spaces: `n - i`, stars: `2 * i - 1`.',
      'Diamond: loop `1..n` then `n-1..1`.',
      'Always verify edge rows (`i = 1` and `i = n`).',
    ],
  },
  {
    moduleId: 'py-strings',
    definition:
      'A Python `str` is an immutable sequence of Unicode characters supporting zero-based positive and negative indexing, powerful slicing `[start:stop:step]`, and rich built-in text methods.',
    introduction:
      'Strings power everything from parsing logs and validating forms to DNA sequence search and interview coding problems. Because Python strings are immutable, every transformation returns a brand-new string.',
    whyWeUseIt:
      'Slicing (`s[::-1]`) and `"".join()` let you reverse, parse, normalize, and rebuild text in one readable line while avoiding quadratic `O(n^2)` loop concatenation.',
    detailedExplanation: [
      'Indexing & Slicing: Forward indices start at `0`; negative indices count backward from `-1` (last char). Slicing `s[start:stop:step]` extracts substrings in `O(k)` time (`s[::-1]` reverses a string cleanly!).',
      'Immutability: You cannot assign `s[0] = "H"` (`TypeError: str object does not support item assignment`). Instead create a new string (`"H" + s[1:]`).',
      'Essential String Methods: Case (`lower()`, `upper()`, `title()`), whitespace (`strip()`, `lstrip()`), search (`find()`, `count()`, `startswith()`, `endswith()`), transform (`replace()`, `split()`, `join()`), and checks (`isalpha()`, `isdigit()`, `isalnum()`).',
      'String Operations & Performance: `+` joins a couple of strings, `*` repeats strings, and `in` checks substrings. Inside loops over many pieces, collect parts in a `list` and merge once with `"".join(parts)` for `O(n)` performance!',
    ],
    syntax: `s = "  Python Mastery  "
clean = s.strip().lower()
print(clean[0], clean[-1], clean[::-1][:7])   # p y yretsam
words = clean.split()
print("-".join(words))                       # python-mastery`,
    stepByStepWorking: [
      '1. Creating `"abc"` stores UTF-8/Unicode code points contiguously inside an immutable `str` object.',
      '2. `s[a:b]` never mutates `s`; out-of-range slice bounds clamp safely without crashing.',
      '3. `sep.join(iterable)` pre-computes total byte length once, allocating a single final string in `O(n)` time.',
    ],
    practicalExamples: [
      {
        title: 'Palindrome Check & Word Reversal with Slicing',
        explanation: 'Filter alphanumeric characters and check palindromes concisely.',
        code: `phrase = "A man, a plan, a canal: Panama"
cleaned = "".join(ch.lower() for ch in phrase if ch.isalnum())
print("Cleaned:", cleaned)
print("Is palindrome?", cleaned == cleaned[::-1])`,
        expectedOutput: `Cleaned: amanaplanacanalpanama
Is palindrome? True`,
      },
      {
        title: 'Character Frequency & Substring Operations',
        explanation: 'Split, replace, search, and count substrings cleanly.',
        code: `log = "ERROR:404:User Not Found"
level, code, msg = log.split(":", maxsplit=2)
print(f"Level={level}, Code={code}, StartsWithERR={log.startswith('ERROR')}")
print("Replaced:", msg.replace("Not Found", "Missing"))`,
        expectedOutput: `Level=ERROR, Code=404, StartsWithERR=True
Replaced: User Missing`,
      },
    ],
    realWorldApplications: [
      'Sanitizing user inputs, emails, and URL slugs.',
      'Parsing server logs, CSV lines, and NLP text tokens.',
      'Solving sliding-window, anagram, and palindrome interview problems.',
    ],
    completeProgram: {
      title: 'Slug Generator & Anagram Checker',
      code: `def make_slug(title):
    words = title.strip().lower().split()
    return "-".join(words)

def are_anagrams(a, b):
    clean_a = sorted(a.replace(" ", "").lower())
    clean_b = sorted(b.replace(" ", "").lower())
    return clean_a == clean_b

headline = "  Learn Python Strings Fast  "
print("Slug:", make_slug(headline))
print("Anagram ('Listen', 'Silent'):", are_anagrams("Listen", "Silent"))`,
      expectedOutput: `Slug: learn-python-strings-fast
Anagram ('Listen', 'Silent'): True`,
      explanation:
        'Builds clean URL slugs using `.strip().lower().split()` + `"-".join()` and compares sorted normalized letters for anagrams.',
    },
    advantages: [
      'Negative indexing (`s[-1]`) and slicing (`s[2:5]`, `s[::-1]`) are extraordinarily ergonomic.',
      'Full Unicode support out of the box (emojis, Hindi, accented text).',
      'String interning and hash caching make strings fast dictionary keys.',
    ],
    disadvantages: [
      'Repeated `res += ch` inside huge loops can degrade performance compared to `"".join(list_of_chars)`.',
    ],
    commonErrors: [
      'Trying `s[0] = "X"` — strings are immutable.',
      'Calling `s.upper()` without storing the return value (`s.upper()` returns a new string; it does NOT mutate `s`).',
      'Using `s.index("z")` when substring might be absent (`ValueError`) instead of `s.find("z")` (returns `-1`).',
    ],
    bestPractices: [
      'Use `"".join(chunks)` instead of `+=` inside loops.',
      'Remember string methods NEVER modify strings in place—always assign the result.',
      'Use `find()` or `in` before slicing to avoid missing-substring exceptions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is `"".join(parts)` faster than `s += part` in a loop?',
        answer:
          'Because `str` is immutable, `s += part` repeatedly allocates and copies growing strings (`O(n^2)` worst case). `join()` calculates the final length in a single pass and copies once in `O(n)`.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What does `s[-3::-1]` produce for `s = "PYTHON"`?',
        answer:
          'Index `-3` is `"H"`; stepping by `-1` goes backward to index `0`, producing `"HTYP"`.',
      },
    ],
    revisionNotes: [
      'Strings are immutable Unicode sequences.',
      'Slice format: `s[start:stop:step]`; `s[::-1]` reverses.',
      'Always capture method return values (`s = s.strip()`).',
    ],
  },
  {
    moduleId: 'py-collections',
    definition:
      'Python Collections provide four built-in container data structures—Lists (`list`), Tuples (`tuple`), Sets (`set`), and Dictionaries (`dict`)—alongside nested structures and one-line Comprehensions.',
    introduction:
      'Choosing the right collection is the single highest-leverage skill in Python: lists preserve order and allow duplicates, tuples represent fixed immutable records, sets give `O(1)` uniqueness & set math, and dicts power fast key-value hash maps.',
    whyWeUseIt:
      'Switching an `O(n)` list membership scan (`x in my_list`) to an `O(1)` set lookup (`x in my_set`) routinely makes algorithms 1,000x faster on large inputs.',
    detailedExplanation: [
      'Lists (`[1, 2, 3]`): Mutable, ordered dynamic arrays. Methods: `append()`, `extend()`, `insert()`, `pop()`, `remove()`, `sort()` (in-place Timsort) vs `sorted()` (returns new list). Beware `list_a = list_b` creates an alias; copy with `list_b.copy()` or `list_b[:]`.',
      'Tuples (`(1, 2)`): Ordered & immutable sequences (`x = (5,)` requires trailing comma for single-element tuple!). Faster and hashable (so tuples can be dict keys/set items if elements are hashable). Supports unpacking `lat, lon = point`.',
      'Sets (`{1, 2, 3}`): Unordered (since 3.7 dicts preserve insertion order, sets remain unordered), duplicate-free hash tables supporting `|` (union), `&` (intersection), `-` (difference), `^` (symmetric difference). Note: `{}` creates an empty `dict`, use `set()` for an empty set!',
      'Dictionaries (`{"a": 1}`): Insertion-ordered key-value hash maps (`O(1)` average lookup/insert/delete). Safe lookup with `d.get(key, default)`, iterate via `d.items()`, and merge with `d1 | d2` (Python 3.9+).',
      'Nested Collections & Comprehensions: Store lists of dicts or 2D grids (`[[0]*cols for _ in range(rows)]` — never `[[0]*cols]*rows`!). Build transformed collections cleanly with `[x*x for x in nums if x > 0]`, `{k: v*2 for k, v in d.items()}`, and `{x.lower() for x in tags}`.',
    ],
    syntax: `nums = [4, 1, 3, 2, 2]
unique_squares = {x * x for x in nums}
scores = {"alice": 92, "bob": 85}
passed = {k: v for k, v in scores.items() if v >= 80}
point = (10, 20)
print(unique_squares, passed, point)`,
    stepByStepWorking: [
      '1. `list` allocates an over-allocated array of object pointers (`append()` is `O(1)` amortized).',
      '2. `set` and `dict` compute `hash(key)` to jump straight to the slot in `O(1)` average time.',
      '3. Comprehensions execute inside an internal C-level loop, making them both shorter and faster than manual `.append()` loops.',
    ],
    practicalExamples: [
      {
        title: 'Word Frequency Counter & Set Operations',
        explanation: 'Combine dictionaries `.get()` with set intersection/difference.',
        code: `words = ["python", "java", "python", "dsa", "python", "java"]
freq = {}
for w in words:
    freq[w] = freq.get(w, 0) + 1

backend = {"python", "java", "go"}
data_eng = {"python", "scala", "sql"}
print("Frequencies:", freq)
print("Shared skills:", sorted(backend & data_eng))`,
        expectedOutput: `Frequencies: {'python': 3, 'java': 2, 'dsa': 1}
Shared skills: ['python']`,
      },
      {
        title: 'List, Dict & Safe 2D Matrix Comprehensions',
        explanation: 'Create independent rows cleanly and filter nested dictionaries.',
        code: `matrix = [[r * 3 + c + 1 for c in range(3)] for r in range(2)]
even_doubles = [x * 2 for x in range(1, 8) if x % 2 == 0]
print("Matrix:", matrix)
print("Even doubles:", even_doubles)`,
        expectedOutput: `Matrix: [[1, 2, 3], [4, 5, 6]]
Even doubles: [4, 8, 12]`,
      },
    ],
    realWorldApplications: [
      'Deduplicating user IDs (`set`), caching lookup tables (`dict`), and JSON API payloads (nested `dict`/`list`).',
      'Two-Sum (`dict` complement map) and sliding-window frequency tracking.',
      '2D game boards and dynamic programming tables built via list comprehensions.',
    ],
    completeProgram: {
      title: 'Student Gradebook Analytics Using All 4 Collections',
      code: `students = [
    {"name": "Ananya", "scores": (88, 92, 95)},
    {"name": "Rohan", "scores": (72, 78, 70)},
    {"name": "Meera", "scores": (95, 91, 98)},
]

averages = {s["name"]: round(sum(s["scores"]) / len(s["scores"]), 1) for s in students}
top_students = [name for name, avg in averages.items() if avg >= 90]
all_tags = {"python", "oop", "dsa"} | {"python", "sql"}

print("Averages:", averages)
print("Top (>=90):", top_students)
print("Combined tags:", sorted(all_tags))`,
      expectedOutput: `Averages: {'Ananya': 91.7, 'Rohan': 73.3, 'Meera': 94.7}
Top (>=90): ['Ananya', 'Meera']
Combined tags: ['dsa', 'oop', 'python', 'sql']`,
      explanation:
        'Unites lists of dicts, immutable score tuples, dict/list comprehensions, and set union into one cohesive analytics pipeline.',
    },
    advantages: [
      '`dict` preserves insertion order (guaranteed since Python 3.7) while keeping `O(1)` lookups.',
      'Comprehensions replace verbose map/filter loops concisely.',
      'Tuple unpacking and rich set operators simplify data transformation.',
    ],
    disadvantages: [
      'Lists cannot be hashed into sets/dicts because they are mutable.',
      'Accidental reference aliasing (`b = a`) or `[[0]*3]*3` shares nested row objects.',
    ],
    commonErrors: [
      'Writing `s = {}` expecting an empty set (it creates a `dict`; always use `set()`).',
      'Creating a 2D grid with `grid = [[0] * 3] * 3` — modifying `grid[0][0] = 9` mutates all 3 rows!',
      'Using `list.append(x)` inside `x = my_list.sort()` — both mutate in place and return `None`!',
    ],
    bestPractices: [
      'Always initialize empty sets with `set()` and 2D arrays with `[[0] * m for _ in range(n)]`.',
      'Use `dict.get(k, default)` instead of `d[k]` when a key might be missing.',
      'Use `set` when checking membership repeatedly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Compare `list`, `tuple`, `set`, and `dict` in one sentence each.',
        answer:
          '`list` is an ordered mutable sequence; `tuple` is an ordered immutable sequence; `set` is an unordered collection of unique hashable items; `dict` maps unique hashable keys to values in insertion order.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why is `[[0] * 3] * 3` dangerous in Python?',
        answer:
          'It creates 3 references pointing to the exact same inner list object in memory, so editing one row mutates all rows.',
      },
    ],
    revisionNotes: [
      '`list` `[]` mutable; `tuple` `()` immutable; `set()` unique `O(1)`; `dict` `{}` key->val.',
      'In-place mutators (`append`, `sort`, `reverse`) return `None`; `sorted()` returns a new list.',
      'Never share mutable rows with `[[0]*n]*m` — use list comprehension.',
    ],
  },
];
