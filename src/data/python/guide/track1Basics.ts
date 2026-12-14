import type { PythonGuideChapter } from '../../../types/pythonGuide';

export const PYTHON_GUIDE_TRACK1_CHAPTERS: PythonGuideChapter[] = [
  {
    id: 'pyg-ch01-intro',
    order: 1,
    track: 'basics-operators',
    title: 'Chapter 1: Introduction to Python',
    shortTitle: 'Intro to Python',
    estimatedMinutes: 10,
    overview:
      'Origins of Python, why developers choose it across web, AI, automation, and data domains, core language traits, Python 2 vs Python 3, how CPython executes source files via bytecode, and compiler vs interpreter fundamentals.',
    subtopics: [
      'History & Philosophy',
      'Core Language Features',
      'Python 3 Standard',
      'Bytecode & PVM Execution',
      'Compiler vs Interpreter',
    ],
    sections: [
      {
        id: 'what-is-python',
        title: '1.1 What Is Python & Brief History',
        summary: 'High-level, readable, general-purpose language created by Guido van Rossum.',
        paragraphs: [
          'Python is a high-level, interpreted, dynamically typed programming language designed to emphasize readability and concise expression. Guido van Rossum started working on Python in late 1989 at CWI in the Netherlands and released the first public version (0.9.0) in February 1991.',
          'The name comes from the British comedy group Monty Python, not the reptile. Python borrows clean syntax ideas from ABC, Modula-3, and C while supporting procedural, object-oriented, and functional programming styles.',
        ],
        bullets: [
          'Web Backend: Django, Flask, FastAPI serving REST APIs and microservices.',
          'Data Science & AI/ML: NumPy, Pandas, PyTorch, scikit-learn, LangChain.',
          'Automation & DevOps: CLI utilities, file batching, CI/CD scripting, web scraping.',
          'Desktop & Education: Clean pseudo-code-like syntax lowers the barrier to building real systems.',
        ],
        table: {
          caption: 'Key Characteristics of Python',
          headers: ['Feature', 'Meaning', 'Practical Benefit'],
          rows: [
            ['Readable Syntax', 'Uses English-like keywords & indentation instead of { }', 'Faster onboarding & fewer syntax bugs'],
            ['Interpreted', 'Runs statement-by-statement via CPython VM', 'No slow manual compile step during development'],
            ['Dynamically Typed', 'Types bind to objects at runtime, not variable declarations', 'Concise code with rapid prototyping'],
            ['Cross-Platform', 'Same .py file runs on Windows, macOS, and Linux', 'Write once, deploy anywhere with Python 3'],
            ['Batteries Included', 'Large standard library (json, os, pathlib, math, re, asyncio)', 'Solve common problems without extra installs'],
          ],
        },
      },
      {
        id: 'python-versions',
        title: '1.2 Why Python 3 Only & Version Evolution',
        summary: 'Python 2 reached End-of-Life in January 2020; all modern code uses Python 3.',
        paragraphs: [
          'Python 3 introduced breaking improvements such as print() as a function, UTF-8 strings by default, true integer division (/ gives float, // gives floor int), and cleaner iterator semantics. Always install and write Python 3 (3.10+ for match-case and modern typing).',
        ],
        table: {
          caption: 'Python 2 vs Python 3 Key Differences',
          headers: ['Aspect', 'Python 2 (Legacy EOL)', 'Python 3 (Current Standard)'],
          rows: [
            ['print', 'print "Hello" (statement)', 'print("Hello") (function)'],
            ['Division (5 / 2)', '2 (integer truncation)', '2.5 (true float); use 5 // 2 for 2'],
            ['Text Strings', 'ASCII bytes by default', 'Unicode UTF-8 text by default'],
            ['User Input', 'raw_input() for text', 'input() always returns str'],
          ],
        },
      },
      {
        id: 'execution-model',
        title: '1.3 How Python Runs Code & Compiler vs Interpreter',
        summary: 'Source (.py) -> Bytecode (.pyc) -> Python Virtual Machine (PVM).',
        paragraphs: [
          'Although Python is called an interpreted language, CPython actually performs a fast hidden compilation step: it compiles your .py file into platform-independent bytecode (.pyc cached in __pycache__) and then executes that bytecode inside the Python Virtual Machine (PVM).',
        ],
        flow: {
          title: 'CPython Execution Pipeline',
          steps: [
            'Source Code (app.py)',
            'Lexer & Parser (AST)',
            'Bytecode Compiler (.pyc)',
            'Python Virtual Machine (PVM)',
            'Program Output',
          ],
          caption: 'Bytecode compilation happens automatically at runtime when needed.',
        },
        secondaryTable: {
          caption: 'Compiler vs Interpreter Comparison',
          headers: ['Dimension', 'Compiler (C / C++)', 'Interpreter / VM (Python)'],
          rows: [
            ['Translation', 'Translates entire program to machine code beforehand', 'Translates & executes bytecode line-by-line at runtime'],
            ['Error Reporting', 'Reports all syntax/type errors before execution', 'Stops immediately at the first runtime error encountered'],
            ['Execution Speed', 'Faster native CPU execution', 'Slightly slower per-op, much faster developer iteration'],
            ['Memory Footprint', 'Lean compiled binary', 'Includes interpreter/VM runtime'],
          ],
        },
        codeSnippets: [
          {
            title: 'Inspect Python Version & Bytecode',
            code: `import sys
import dis

def greet(name: str) -> str:
    return f"Hello, {name}!"

print("Python Version:", sys.version.split()[0])
print(greet("Python"))
print("\\n--- Bytecode Instructions ---")
dis.dis(greet)`,
            expectedOutput: `Python Version: 3.12.x
Hello, Python!

--- Bytecode Instructions ---
  ... LOAD_FAST / FORMAT_VALUE / RETURN_VALUE`,
            notes: 'The built-in dis module reveals the exact PVM bytecode instructions generated for any function.',
          },
        ],
      },
    ],
    revisionBullets: [
      'Python is high-level, dynamically typed, cross-platform, and uses indentation to mark blocks.',
      'Always build in Python 3; Python 2 is deprecated.',
      'CPython compiles .py source into .pyc bytecode, then executes it on the Python Virtual Machine.',
      'In Python 3, / always returns a float, whereas // performs floor division.',
    ],
  },
  {
    id: 'pyg-ch02-setup',
    order: 2,
    track: 'basics-operators',
    title: 'Chapter 2: Environment Setup',
    shortTitle: 'Environment Setup',
    estimatedMinutes: 10,
    overview:
      'Installing Python 3 on Windows/macOS/Linux, verifying PATH, configuring VS Code, essential CLI commands, REPL interactive testing, running .py files, virtual environments (venv), pip, and requirements.txt.',
    subtopics: [
      'OS Installation & PATH',
      'VS Code & Terminal Commands',
      'Interactive REPL Mode',
      'Script Naming & Running',
      'venv & pip Dependencies',
    ],
    sections: [
      {
        id: 'install-verify',
        title: '2.1 Installing Python & Verifying Your Version',
        summary: 'Ensure Python 3 is accessible on your terminal PATH.',
        paragraphs: [
          'Download Python 3 from python.org. On Windows, always check "Add Python to PATH" in the installer so python and pip work directly in PowerShell or Command Prompt. On macOS and Linux, use Homebrew or apt if python3 is outdated.',
        ],
        table: {
          caption: 'Platform Verification & Essential Terminal Commands',
          headers: ['Task', 'Windows (CMD / PowerShell)', 'macOS / Linux (Bash / Zsh)'],
          rows: [
            ['Check Python version', 'python --version', 'python3 --version'],
            ['Run a script file', 'python main.py', 'python3 main.py'],
            ['Check current directory', 'cd', 'pwd'],
            ['List files', 'dir', 'ls -la'],
            ['Create virtual env', 'python -m venv .venv', 'python3 -m venv .venv'],
            ['Activate virtual env', '.venv\\Scripts\\activate', 'source .venv/bin/activate'],
            ['Deactivate virtual env', 'deactivate', 'deactivate'],
          ],
        },
      },
      {
        id: 'repl-and-scripts',
        title: '2.2 Interactive REPL vs Writing .py Files',
        summary: 'Use the REPL for quick experiments and .py files for reusable programs.',
        paragraphs: [
          'Running python (or python3) with no filename opens the Read-Eval-Print Loop (REPL), marked by the >>> prompt. Type exit() or press Ctrl+Z (Windows) / Ctrl+D (macOS/Linux) to leave. For real programs, create files ending in .py using lowercase snake_case names (avoid naming your file math.py or json.py, which shadows standard library modules!).',
        ],
        callout: {
          label: 'File Naming Pitfall',
          text: 'Never name a script after a standard module (e.g., random.py, requests.py, string.py). Importing that module inside your project will load your own file instead of the library!',
        },
        codeSnippets: [
          {
            title: 'Inspect Environment & Standard Library Paths',
            code: `import os
import sys

print("Executable:", sys.executable)
print("Platform:", sys.platform)
print("Current Working Dir:", os.getcwd())
print("First 3 search paths:", sys.path[:3])`,
            expectedOutput: `Executable: /usr/bin/python3
Platform: linux
Current Working Dir: ...
First 3 search paths: [...]`,
          },
        ],
      },
      {
        id: 'venv-pip',
        title: '2.3 Virtual Environments (venv) & pip Packages',
        summary: 'Isolate project dependencies cleanly using venv and requirements.txt.',
        paragraphs: [
          'Installing packages globally causes version conflicts across projects. Creating a per-project venv isolates its site-packages directory cleanly. Export dependencies with pip freeze > requirements.txt and reinstall anywhere with pip install -r requirements.txt.',
        ],
        flow: {
          title: 'Standard Project Setup Workflow',
          steps: [
            'Create folder & cd in',
            'python3 -m venv .venv',
            'Activate .venv',
            'pip install packages',
            'pip freeze > requirements.txt',
          ],
        },
      },
    ],
    revisionBullets: [
      'Always enable "Add Python to PATH" on Windows installers.',
      'Use >>> REPL for one-line checks; save reusable scripts as lowercase snake_case .py files.',
      'Never shadow built-in modules with filenames like email.py, math.py, or json.py.',
      'Use python3 -m venv .venv and requirements.txt to keep every project isolated and reproducible.',
    ],
  },
  {
    id: 'pyg-ch03-syntax',
    order: 3,
    track: 'basics-operators',
    title: 'Chapter 3: Python Syntax Basics',
    shortTitle: 'Syntax Basics',
    estimatedMinutes: 15,
    overview:
      'Indentation rules, comments, variables, multiple assignment, PEP 8 naming conventions, reserved keywords, print() options (sep, end, f-strings), input() type conversion, and common syntax pitfalls.',
    subtopics: [
      'Indentation & Blocks',
      'Comments & Docstrings',
      'Variables & PEP 8 Naming',
      'Reserved Keywords',
      'print() & input() Casting',
      'Common Syntax Errors',
    ],
    sections: [
      {
        id: 'indentation-comments',
        title: '3.1 Indentation Rules & Comments',
        summary: 'Whitespace defines block structure; 4 spaces per level is the PEP 8 standard.',
        paragraphs: [
          'Instead of curly braces {}, Python uses consistent leading spaces (4 spaces per indentation level) after a colon (:) to define blocks inside if, for, while, def, and class. Mixing tabs and spaces triggers TabError.',
          'Single-line comments begin with #. Triple-quoted strings ("""...""") immediately inside a module, class, or function serve as docstrings accessible via __doc__.',
        ],
        codeSnippets: [
          {
            title: 'Indentation, Variables & Multiple Assignment',
            code: `# Single-line comment: Variables bind values dynamically
course = "Python Full Course"
version = 3.12

# Multiple assignment & tuple unpacking
x, y, z = 10, 20, 30
a = b = c = 0

if version >= 3.10:
    # 4 spaces inside this block
    print(f"{course} on Python {version}")
    print("Swapping variables cleanly:", x, y)
    x, y = y, x
    print("After swap:", x, y)`,
            expectedOutput: `Python Full Course on Python 3.12
Swapping variables cleanly: 10 20
After swap: 20 10`,
          },
        ],
      },
      {
        id: 'naming-keywords',
        title: '3.2 Naming Rules, Conventions & Reserved Keywords',
        summary: 'Use snake_case for variables/functions, UPPER_SNAKE_CASE for constants, PascalCase for classes.',
        paragraphs: [
          'Identifiers may contain letters, digits, and underscores (_), cannot start with a digit, are case-sensitive (age != Age), and must not match Python reserved keywords such as if, class, def, return, True, None, or lambda.',
        ],
        table: {
          caption: 'PEP 8 Naming Conventions',
          headers: ['Construct', 'Convention', 'Example'],
          rows: [
            ['Variables & Functions', 'snake_case', 'total_marks, calculate_tax()'],
            ['Constants (by convention)', 'UPPER_SNAKE_CASE', 'MAX_RETRIES, PI'],
            ['Classes', 'PascalCase (CapWords)', 'BankAccount, StudentRecord'],
            ['Internal / Private Hint', 'Leading underscore', '_cache, __secret_pin'],
          ],
        },
        codeSnippets: [
          {
            title: 'Inspect All Python Reserved Keywords',
            code: `import keyword

print("Total keywords:", len(keyword.kwlist))
print("First 12 keywords:", keyword.kwlist[:12])
print("Is 'async' a keyword?", keyword.iskeyword("async"))
print("Is 'user_name' a keyword?", keyword.iskeyword("user_name"))`,
            expectedOutput: `Total keywords: 35
First 12 keywords: ['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def']
Is 'async' a keyword? True
Is 'user_name' a keyword? False`,
          },
        ],
      },
      {
        id: 'print-input',
        title: '3.3 print() Formatting & input() Casting',
        summary: 'Master sep, end, f-strings, and remember input() always returns str.',
        paragraphs: [
          'print() accepts multiple values separated by sep (default " ") and ends with end (default "\\n"). When reading user input via input(), Python always returns a str—wrap with int() or float() before doing arithmetic.',
        ],
        codeSnippets: [
          {
            title: 'print() with sep, end, and Safe Input Parsing',
            code: `# sep and end customization
print("2026", "12", "10", sep="-")
print("Loading", end=" -> ")
print("Ready!")

# Simulating input() parsing safely
raw_age = "21"
raw_gpa = "8.75"
age = int(raw_age)
gpa = float(raw_gpa)
print(f"Age next year: {age + 1}, GPA rounded: {gpa:.1f}")`,
            expectedOutput: `2026-12-10
Loading -> Ready!
Age next year: 22, GPA rounded: 8.8`,
          },
        ],
        table: {
          caption: 'Common Beginner Syntax Pitfalls',
          headers: ['Pitfall', 'Broken Code', 'Correct Fix'],
          rows: [
            ['Missing colon', 'if x > 5', 'if x > 5:'],
            ['Assignment instead of ==', 'if x = 5:', 'if x == 5:'],
            ['Unclosed quotes / parens', 'print("Hi)', 'print("Hi")'],
            ['Bad indentation', 'def f():\\nprint(1)', 'def f():\\n    print(1)'],
            ['Adding str + int from input()', 'input("Age: ") + 1', 'int(input("Age: ")) + 1'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Always indent blocks with 4 spaces consistently; never mix tabs and spaces.',
      'Python identifiers are case-sensitive and cannot start with digits or equal keywords.',
      'Use x, y = y, x to swap variables without a temporary variable.',
      'input() always returns a string (str); cast explicitly with int() or float() for math.',
    ],
  },
  {
    id: 'pyg-ch04-data-types',
    order: 4,
    track: 'basics-operators',
    title: 'Chapter 4: Data Types & Mutability',
    shortTitle: 'Data Types',
    estimatedMinutes: 16,
    overview:
      'Built-in core types (int, float, complex, str, bool, NoneType), checking types with type() and isinstance(), explicit casting rules, floating-point precision, and Mutable vs Immutable object memory behavior.',
    subtopics: [
      'int, float, complex',
      'str, bool & NoneType',
      'Type Conversion Rules',
      'Mutable vs Immutable Objects',
      'id() & Memory References',
    ],
    sections: [
      {
        id: 'primitive-types',
        title: '4.1 Numeric, String, Boolean & None Types',
        summary: 'Everything in Python is an object with a runtime type.',
        paragraphs: [
          'Python integers (int) have arbitrary precision—no 32-bit or 64-bit overflow! Floating-point numbers (float) follow IEEE-754 double precision, so 0.1 + 0.2 evaluates to 0.30000000000000004 (use round() or decimal.Decimal for exact currency math). Complex numbers use j for the imaginary unit (3 + 4j).',
          'bool is a subclass of int (True == 1, False == 0). None represents the intentional absence of a value and has type NoneType; always check it using "x is None", never "x == None".',
        ],
        table: {
          caption: 'Core Built-In Data Types Summary',
          headers: ['Type', 'Example', 'Mutable?', 'Key Trait'],
          rows: [
            ['int', '42, -99, 1_000_000', 'Immutable', 'Unlimited precision whole numbers'],
            ['float', '3.14, 1.5e-3', 'Immutable', 'IEEE-754 decimal approximations'],
            ['complex', '2 + 5j', 'Immutable', 'Has .real and .imag float parts'],
            ['str', '"Python", \'A\'', 'Immutable', 'Unicode sequence supporting slicing'],
            ['bool', 'True, False', 'Immutable', 'Subclass of int (1 and 0)'],
            ['NoneType', 'None', 'Immutable', 'Singleton null / empty marker'],
          ],
        },
        codeSnippets: [
          {
            title: 'Inspecting Types, Complex Parts & Float Precision',
            code: `big_int = 10 ** 30
z = 3 + 4j
price_sum = 0.1 + 0.2
nothing = None

print("Big int:", big_int, type(big_int).__name__)
print("Complex real/imag:", z.real, z.imag, "abs:", abs(z))
print("0.1 + 0.2 raw:", price_sum, "| rounded:", round(price_sum, 2))
print("nothing is None?", nothing is None)
print("isinstance(True, int)?", isinstance(True, int))`,
            expectedOutput: `Big int: 1000000000000000000000000000000 int
Complex real/imag: 3.0 4.0 abs: 5.0
0.1 + 0.2 raw: 0.30000000000000004 | rounded: 0.3
nothing is None? True
isinstance(True, int)? True`,
          },
        ],
      },
      {
        id: 'type-casting',
        title: '4.2 Type Conversion (Explicit Casting)',
        summary: 'Convert safely between int, float, str, bool, and complex.',
        paragraphs: [
          'Python avoids silent string-to-number coercion ("5" + 2 raises TypeError). Use explicit constructors: int(), float(), str(), bool(), complex(). Remember int("3.9") raises ValueError—convert via int(float("3.9")) instead.',
        ],
        codeSnippets: [
          {
            title: 'Safe Conversions & Truthy Boolean Casting',
            code: `print(int(7.9))            # truncates toward zero -> 7
print(int(float("7.9")))   # string float -> int -> 7
print(float("42"))         # -> 42.0
print(str(2026) + " OK")   # -> 2026 OK

# bool() returns False only for empty/zero/None values
samples = [0, 0.0, "", [], {}, None, 1, "False", [0]]
print([(repr(v), bool(v)) for v in samples])`,
            expectedOutput: `7
7
42.0
2026 OK
[('0', False), ('0.0', False), ("''", False), ('[]', False), ('{}', False), ('None', False), ('1', True), ("'False'", True), ('[0]', True)]`,
            notes: 'Notice bool("False") is True because it is a non-empty string!',
          },
        ],
      },
      {
        id: 'mutability',
        title: '4.3 Mutable vs Immutable Objects',
        summary: 'Immutable objects create new objects on change; mutable objects modify in place.',
        paragraphs: [
          'Every object lives at a memory address returned by id(). Changing an immutable variable (like x = x + 1 on an int or s + "!" on a str) rebinds the variable name to a brand-new object. Mutating a mutable object (like list.append() or dict[k] = v) updates the existing object in place while keeping the same id().',
        ],
        codeSnippets: [
          {
            title: 'Demonstrating id() with Immutable vs Mutable Objects',
            code: `# Immutable int & str: rebinding creates a new id()
num = 10
before_int = id(num)
num += 5
print("int id changed?", before_int != id(num))

# Mutable list: appending preserves id()
items = [1, 2]
alias = items
before_list = id(items)
items.append(3)
print("list id same?", before_list == id(items))
print("alias sees change too:", alias)`,
            expectedOutput: `int id changed? True
list id same? True
alias sees change too: [1, 2, 3]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'int has arbitrary precision; float uses IEEE-754 binary approximations.',
      'Always test None with "is None" / "is not None".',
      'bool("False") evaluates to True because any non-empty string is truthy.',
      'Immutable types: int, float, complex, str, bool, tuple, frozenset, bytes. Mutable types: list, dict, set.',
    ],
  },
  {
    id: 'pyg-ch05-operators',
    order: 5,
    track: 'basics-operators',
    title: 'Chapter 5: Operators & Precedence',
    shortTitle: 'Operators',
    estimatedMinutes: 15,
    overview:
      'Arithmetic (/ vs //, %, **), Comparison (chained comparisons), Logical short-circuiting & truth tables, Assignment, Membership (in), Identity (is vs ==), Bitwise (&, |, ^, ~, <<, >>), and the full 13-level Precedence table.',
    subtopics: [
      'Arithmetic (/ vs //, **, %)',
      'Chained Comparisons & Logical',
      'Membership (in) & Identity (is vs ==)',
      'Bitwise Operators & ~x Formula',
      'Operator Precedence Table',
    ],
    sections: [
      {
        id: 'arithmetic-logical',
        title: '5.1 Arithmetic, Comparison & Logical Operators',
        summary: 'Division rules, chained comparisons like 10 < x < 20, and short-circuit logic.',
        paragraphs: [
          'Python separates true division (/) which returns float from floor division (//) which rounds down toward negative infinity (-7 // 2 == -4). Exponentiation uses ** (right-associative: 2 ** 3 ** 2 == 512).',
          'Logical and / or short-circuit: and returns the first falsy operand (or last operand if all truthy), while or returns the first truthy operand (or last if all falsy). Comparison operators support mathematical chaining: 10 <= score <= 100.',
        ],
        table: {
          caption: 'Logical Truth Table & Short-Circuit Values',
          headers: ['A', 'B', 'A and B', 'A or B', 'not A'],
          rows: [
            ['True', 'True', 'True', 'True', 'False'],
            ['True', 'False', 'False', 'True', 'False'],
            ['False', 'True', 'False', 'True', 'True'],
            ['False', 'False', 'False', 'False', 'True'],
          ],
        },
        codeSnippets: [
          {
            title: 'Arithmetic, Floor Division & Short-Circuit Logic',
            code: `print("7 / 2 =", 7 / 2, "| 7 // 2 =", 7 // 2, "| -7 // 2 =", -7 // 2)
print("2 ** 3 ** 2 =", 2 ** 3 ** 2)

score = 85
print("In [0, 100]?", 0 <= score <= 100)

name = "" or "Guest User"
print("Fallback name:", name)`,
            expectedOutput: `7 / 2 = 3.5 | 7 // 2 = 3 | -7 // 2 = -4
2 ** 3 ** 2 = 512
In [0, 100]? True
Fallback name: Guest User`,
          },
        ],
      },
      {
        id: 'identity-membership-bitwise',
        title: '5.2 Identity (is vs ==), Membership (in) & Bitwise',
        summary: 'Know when to check equality (==) vs object identity (is), plus binary bit operations.',
        paragraphs: [
          '== checks whether two objects have equal values; is checks whether both variables point to the exact same object in memory (id(a) == id(b)). Always use == for numbers/strings and use "is" strictly for None or identity checks.',
          'Bitwise operators manipulate integers bit-by-bit: & (AND), | (OR), ^ (XOR), ~ (NOT, where ~x == -(x + 1)), << (left shift = multiply by 2^n), >> (right shift = floor divide by 2^n).',
        ],
        codeSnippets: [
          {
            title: 'is vs ==, Membership in, and Bitwise Operators',
            code: `a = [1, 2, 3]
b = [1, 2, 3]
c = a
print("a == b:", a == b, "| a is b:", a is b, "| a is c:", a is c)

text = "Python"
print("'Py' in text:", "Py" in text, "| 'Java' not in text:", "Java" not in text)

x, y = 10, 4  # 1010 and 0100
print("10 & 4 =", x & y)
print("10 | 4 =", x | y)
print("10 ^ 4 =", x ^ y)
print("~10 =", ~x)
print("4 << 2 =", y << 2, "| 16 >> 2 =", 16 >> 2)`,
            expectedOutput: `a == b: True | a is b: False | a is c: True
'Py' in text: True | 'Java' not in text: True
10 & 4 = 0
10 | 4 = 14
10 ^ 4 = 14
~10 = -11
4 << 2 = 16 | 16 >> 2 = 4`,
          },
        ],
      },
      {
        id: 'precedence',
        title: '5.3 Complete Operator Precedence (Highest to Lowest)',
        summary: 'Parentheses () always win; ** binds tighter than unary - (-2 ** 2 == -4).',
        table: {
          caption: 'Python Operator Precedence Order',
          headers: ['Rank', 'Operators', 'Description'],
          rows: [
            ['1 (Highest)', '()', 'Parentheses / Grouping'],
            ['2', '**', 'Exponentiation (Right-to-Left)'],
            ['3', '+x, -x, ~x', 'Unary plus, minus, bitwise NOT'],
            ['4', '*, /, //, %', 'Multiply, divide, floor div, modulo'],
            ['5', '+, -', 'Addition and subtraction'],
            ['6', '<<, >>', 'Bitwise left & right shifts'],
            ['7', '&', 'Bitwise AND'],
            ['8', '^', 'Bitwise XOR'],
            ['9', '|', 'Bitwise OR'],
            ['10', '==, !=, >, >=, <, <=, is, in', 'Comparisons, identity, membership'],
            ['11', 'not', 'Logical NOT'],
            ['12', 'and', 'Logical AND'],
            ['13 (Lowest)', 'or', 'Logical OR'],
          ],
        },
        paragraphs: [
          'Because ** has higher precedence than unary -, -2 ** 2 evaluates as -(2 ** 2) = -4. Write (-2) ** 2 when squaring a negative number.',
        ],
      },
    ],
    revisionBullets: [
      '/ returns float; // rounds down toward negative infinity (-7 // 2 == -4).',
      '** is right-associative and binds tighter than unary minus: -2 ** 2 == -4.',
      'Use == for value comparison and is only for None/singleton identity.',
      'Bitwise ~x always equals -(x + 1); left shift << multiplies by powers of 2.',
    ],
  },
];
