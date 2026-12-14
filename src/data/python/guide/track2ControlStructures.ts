import type { PythonGuideChapter } from '../../../types/pythonGuide';

export const PYTHON_GUIDE_TRACK2_CHAPTERS: PythonGuideChapter[] = [
  {
    id: 'pyg-ch06-strings',
    order: 6,
    track: 'control-structures',
    title: 'Chapter 6: String Operations & Formatting',
    shortTitle: 'Strings',
    estimatedMinutes: 18,
    overview:
      'String indexing, positive/negative slicing [start:end:step], core methods, f-strings vs format() vs %, escape sequences, raw strings r"", repetition *, and complete 21-method quick reference.',
    subtopics: [
      'Indexing & Negative Slicing',
      'String Immutability',
      'f-Strings & Format Specifiers',
      'Escape Characters & Raw Strings',
      '21-Method Quick Reference',
    ],
    sections: [
      {
        id: 'indexing-slicing',
        title: '6.1 Indexing, Slicing & Immutability',
        summary: 'Strings are immutable Unicode sequences supporting negative indices and stride steps.',
        paragraphs: [
          'Index 0 refers to the first character and -1 refers to the last character. Slicing text[start:stop:step] includes start, excludes stop, and supports negative steps such as text[::-1] to reverse a string without modifying the original.',
        ],
        asciiDiagram: `String:   P   y   t   h   o   n
+Index:   0   1   2   3   4   5
-Index:  -6  -5  -4  -3  -2  -1`,
        codeSnippets: [
          {
            title: 'String Slicing & Immutability',
            code: `word = "Python Programming"
print("First / Last:", word[0], word[-1])
print("Slice [0:6]:", word[0:6])
print("Every 2nd char:", word[::2])
print("Reversed:", word[::-1])

# Strings cannot be mutated in place; build a new one instead
fixed = "J" + word[1:]
print("New string:", fixed)`,
            expectedOutput: `First / Last: P g
Slice [0:6]: Python
Every 2nd char: Pto rgamn
Reversed: gnimmargorP nohtyP
New string: Jython Programming`,
          },
        ],
      },
      {
        id: 'methods-formatting',
        title: '6.2 Essential Methods, f-Strings & Formatting',
        summary: 'Clean, search, split, join, and format strings cleanly with modern f-strings.',
        paragraphs: [
          'Always remember that string methods return a NEW string and never alter the original variable. Use ", ".join(items) instead of repeated + concatenation in loops (which is O(n^2)).',
          'Notice the subtle difference between find() and index(): find() returns -1 when missing, while index() raises ValueError.',
        ],
        codeSnippets: [
          {
            title: 'Cleaning, Splitting, Joining & f-String Formatters',
            code: `raw = "   python,java,rust   "
clean = raw.strip()
langs = clean.split(",")
print("Split:", langs)
print("Joined:", " | ".join(lang.title() for lang in langs))

pi = 3.1415926
users = 1250000
print(f"Pi: {pi:.2f} | Users: {users:,} | Padded: {42:05d}")
print("find('go'):", clean.find("go"))`,
            expectedOutput: `Split: ['python', 'java', 'rust']
Joined: Python | Java | Rust
Pi: 3.14 | Users: 1,250,000 | Padded: 00042
find('go'): -1`,
          },
        ],
        table: {
          caption: '21 Essential String Methods Reference',
          headers: ['Method', 'Purpose', 'Example Output'],
          rows: [
            ['lower() / upper()', 'Convert case', '"Hi".lower() -> "hi"'],
            ['title() / capitalize()', 'Title case / first char capital', '"hi py".title() -> "Hi Py"'],
            ['strip() / lstrip() / rstrip()', 'Trim whitespace or given chars', '" hi ".strip() -> "hi"'],
            ['replace(old, new)', 'Substitute substrings', '"a-b".replace("-", "_") -> "a_b"'],
            ['split(sep) / rsplit()', 'Break string into list', '"a,b".split(",") -> ["a","b"]'],
            ['sep.join(iterable)', 'Combine strings efficiently', '"-".join(["a","b"]) -> "a-b"'],
            ['find(sub) / index(sub)', 'First index (-1 vs ValueError)', '"cat".find("x") -> -1'],
            ['count(sub)', 'Non-overlapping occurrence count', '"banana".count("na") -> 2'],
            ['startswith() / endswith()', 'Prefix / suffix boolean check', '"app.py".endswith(".py") -> True'],
            ['isalpha() / isdigit() / isalnum()', 'Character class predicates', '"123".isdigit() -> True'],
            ['zfill(width)', 'Pad numeric string with leading zeros', '"42".zfill(5) -> "00042"'],
          ],
        },
      },
      {
        id: 'escapes-raw',
        title: '6.3 Escape Characters & Raw Strings',
        summary: 'Use r"..." raw strings for regex patterns and Windows paths.',
        table: {
          caption: 'Common Python Escape Sequences',
          headers: ['Escape', 'Meaning', 'Escape', 'Meaning'],
          rows: [
            ['\\n', 'Newline', '\\\\', 'Literal backslash \\'],
            ['\\t', 'Horizontal tab', '\\"', 'Literal double quote'],
            ['\\r', 'Carriage return', "\\'", 'Literal single quote'],
            ['\\b', 'Backspace', '\\xHH', 'Hex ASCII byte'],
          ],
        },
        paragraphs: [
          'Prefixing a string with r (e.g., r"C:\\new\\test") tells Python not to interpret \\n or \\t as escape sequences. Raw strings are essential for regular expressions.',
        ],
        codeSnippets: [
          {
            title: 'Raw Strings & String Multiplication',
            code: `print("Line 1\\nLine 2\\tTabbed")
print(r"Raw path: C:\\users\\new_folder\\test.txt")
print("Banner: " + "=" * 20)`,
            expectedOutput: `Line 1
Line 2\tTabbed
Raw path: C:\\users\\new_folder\\test.txt
Banner: ====================`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Strings are immutable; methods like .upper() and .replace() always return new strings.',
      'Reverse any string cleanly with s[::-1].',
      'Prefer f"{val:.2f}" formatting and sep.join(list) for performance and readability.',
      'find() returns -1 when absent; index() raises ValueError.',
    ],
  },
  {
    id: 'pyg-ch07-control-flow',
    order: 7,
    track: 'control-structures',
    title: 'Chapter 7: Control Flow & Decision Making',
    shortTitle: 'Control Flow',
    estimatedMinutes: 14,
    overview:
      'if, if-else, elif ladders, nested conditionals with guard clauses, single-line ternary expressions, structural pattern matching with match-case (Python 3.10+), and Truthy/Falsy evaluation.',
    subtopics: [
      'if / elif / else Ladders',
      'Nested Conditions & Guard Clauses',
      'Ternary Expressions',
      'match-case Structural Matching',
      'Truthy & Falsy Rules',
    ],
    sections: [
      {
        id: 'if-elif-ternary',
        title: '7.1 if, elif, else, Nested Checks & Ternary',
        summary: 'Route execution cleanly; prefer elif chains or early returns over deep nesting.',
        paragraphs: [
          'In an if-elif-else chain, Python tests conditions top-to-bottom and executes ONLY the first branch whose condition is truthy. For compact value assignment, Python provides the ternary expression: value_if_true if condition else value_if_false.',
        ],
        flow: {
          title: 'Decision Branch Evaluation',
          steps: [
            'Check if condition',
            'True -> run if block & exit',
            'False -> test elif(s) in order',
            'All False -> run else block',
          ],
        },
        codeSnippets: [
          {
            title: 'Grading Ladder, Guard Check & Ternary Operator',
            code: `marks = 86

if marks >= 90:
    grade = "A+"
elif marks >= 80:
    grade = "A"
elif marks >= 70:
    grade = "B"
else:
    grade = "C"

status = "Passed" if marks >= 40 else "Retry"
print(f"Marks: {marks} | Grade: {grade} | Status: {status}")`,
            expectedOutput: `Marks: 86 | Grade: A | Status: Passed`,
          },
        ],
      },
      {
        id: 'match-case-truthy',
        title: '7.2 match-case (Python 3.10+) & Truthy/Falsy Values',
        summary: 'Clean pattern dispatch with wildcard _ fallback and truthiness rules.',
        paragraphs: [
          'match-case behaves like a modern switch statement that never falls through between cases and supports OR patterns (|), sequence/dict destructuring, and the wildcard case _ default.',
          'Every Python object has a boolean truth value. The only falsy built-in values are False, None, numeric zeros (0, 0.0, 0j), and empty containers ("", [], (), {}, set()). Everything else is truthy.',
        ],
        table: {
          caption: 'Falsy vs Truthy Values',
          headers: ['Falsy Values (Evaluate to False)', 'Truthy Values (Evaluate to True)'],
          rows: [
            ['False, None', 'True, any custom object by default'],
            ['0, 0.0, 0j', 'Any non-zero number (1, -5, 0.01)'],
            ['"" (empty string)', 'Any non-empty string ("0", "False", " ")'],
            ['[], (), {}, set()', 'Non-empty collections ([0], (None,))'],
          ],
        },
        codeSnippets: [
          {
            title: 'match-case Routing & Idiomatic Truthiness',
            code: `def http_message(code: int) -> str:
    match code:
        case 200 | 201:
            return "Success"
        case 400 | 404:
            return "Client Error"
        case 500:
            return "Server Error"
        case _:
            return f"Status {code}"

print(http_message(201), "|", http_message(404), "|", http_message(302))

cart = []
if not cart:
    print("Cart is currently empty (idiomatic Python check!)")`,
            expectedOutput: `Success | Client Error | Status 302
Cart is currently empty (idiomatic Python check!)`,
          },
        ],
      },
    ],
    revisionBullets: [
      'elif stops at the first matching branch; order range checks from highest to lowest (or narrowest to widest).',
      'Use "a if cond else b" for simple inline conditional values.',
      'match-case (3.10+) supports "|" multi-patterns and "_" default wildcard without break.',
      'Check empty lists/strings Pythonically using "if not items:" rather than "if len(items) == 0:".',
    ],
  },
  {
    id: 'pyg-ch08-loops',
    order: 8,
    track: 'control-structures',
    title: 'Chapter 8: Loops, Iteration & Protocols',
    shortTitle: 'Loops & Iterators',
    estimatedMinutes: 18,
    overview:
      'for vs while loops, break/continue/pass control keywords, loop else clauses, nested pattern loops, range() steps, enumerate(), zip(), custom iter()/next() iterator protocol, and StopIteration.',
    subtopics: [
      'for vs while Loops',
      'break, continue & pass',
      'Loop else Clauses',
      'range(), enumerate() & zip()',
      'Iterator Protocol (iter / next)',
    ],
    sections: [
      {
        id: 'for-while-control',
        title: '8.1 for, while, break, continue, pass & Loop else',
        summary: 'Understand iteration control and Python’s unique loop else clause.',
        paragraphs: [
          'Use a for loop when iterating over a known sequence or count; use a while loop when repeating until a dynamic condition becomes false (always ensure the loop variable advances to prevent infinite loops).',
          'A loop’s else block runs ONLY if the loop completes naturally without hitting a break statement—ideal for search loops ("not found").',
        ],
        table: {
          caption: 'break vs continue vs pass',
          headers: ['Keyword', 'Action', 'Common Use Case'],
          rows: [
            ['break', 'Exits the innermost loop immediately', 'Stop searching once target is found'],
            ['continue', 'Skips remainder of current iteration; moves to next', 'Skip invalid/empty items in a batch'],
            ['pass', 'Does nothing (null placeholder statement)', 'Empty function/class/if body while sketching'],
          ],
        },
        codeSnippets: [
          {
            title: 'break, continue & Search Loop with else',
            code: `nums = [4, 7, 12, 19, 25]
target = 12

for n in nums:
    if n % 2 != 0:
        continue
    if n == target:
        print(f"Found target {n}!")
        break
else:
    print("Target not found")`,
            expectedOutput: `Found target 12!`,
          },
        ],
      },
      {
        id: 'range-enumerate-zip',
        title: '8.2 range(), enumerate() & zip()',
        summary: 'Pythonic looping helpers that eliminate manual index counters.',
        paragraphs: [
          'range(start, stop, step) generates lazy integers without storing a giant list in RAM. enumerate(iterable, start=1) yields (index, item) pairs cleanly. zip(a, b) pairs elements from multiple sequences in parallel (stopping at the shortest sequence unless strict=True in 3.10+).',
        ],
        codeSnippets: [
          {
            title: 'range(), enumerate(), zip() & Nested Star Grid',
            code: `# Countdown with negative step
print("Countdown:", list(range(5, 0, -1)))

names = ["Ava", "Liam", "Mia"]
scores = [94, 88, 97]

for rank, (name, score) in enumerate(zip(names, scores), start=1):
    print(f"#{rank} {name}: {score}")

# Right-angled star triangle
for row in range(1, 5):
    print("* " * row)`,
            expectedOutput: `Countdown: [5, 4, 3, 2, 1]
#1 Ava: 94
#2 Liam: 88
#3 Mia: 97
* 
* * 
* * * 
* * * * `,
          },
        ],
      },
      {
        id: 'iterator-protocol',
        title: '8.3 Under the Hood: Iterator Protocol (iter & next)',
        summary: 'Every for loop calls iter() once and next() repeatedly until StopIteration.',
        paragraphs: [
          'An Iterable (like a list or str) implements __iter__() to return an Iterator. An Iterator implements both __iter__() and __next__(), remembering its cursor position and raising StopIteration when exhausted.',
        ],
        codeSnippets: [
          {
            title: 'Stepping Manually with iter() and next()',
            code: `colors = ["red", "green", "blue"]
it = iter(colors)

print(next(it))
print(next(it))
print(next(it))
print("Fallback when exhausted:", next(it, "DONE"))`,
            expectedOutput: `red
green
blue
Fallback when exhausted: DONE`,
          },
        ],
      },
    ],
    revisionBullets: [
      'for loops iterate over iterables directly; use enumerate() when you need indices.',
      'zip() pairs items from multiple iterables until the shortest one ends.',
      'A loop else block runs only if the loop did NOT terminate via break.',
      'Every for loop uses iter(obj) and next(it) behind the scenes until StopIteration.',
    ],
  },
  {
    id: 'pyg-ch09-data-structures',
    order: 9,
    track: 'control-structures',
    title: 'Chapter 9: Core Data Structures & collections',
    shortTitle: 'Data Structures',
    estimatedMinutes: 25,
    overview:
      'Complete mastery of Lists (CRUD, comprehensions, sort vs sorted, shallow vs deepcopy), Tuples (packing/unpacking, immutability), Dictionaries (hashing, get, merging |, comprehensions), Sets (math operations, frozenset), and the collections module.',
    subtopics: [
      'Lists & Shallow vs Deep Copy',
      'Tuples & Starred Unpacking',
      'Dictionaries & | Merging',
      'Sets, Math Ops & frozenset',
      'collections (Counter, deque, defaultdict)',
    ],
    sections: [
      {
        id: 'lists',
        title: '9.1 Lists: Dynamic Mutable Arrays',
        summary: 'Ordered, indexed, mutable sequences with comprehensions and sort vs sorted.',
        paragraphs: [
          'Lists hold arbitrary ordered items. Beware two classic traps: (1) list.sort() mutates the list in place and returns None, whereas sorted(list) returns a new sorted list; (2) copy()/[:] creates a shallow copy—nested lists inside it are still shared unless you use copy.deepcopy().',
        ],
        codeSnippets: [
          {
            title: 'List Comprehensions, sort vs sorted & deepcopy',
            code: `import copy

nums = [5, 2, 9, 1, 7]
new_sorted = sorted(nums, reverse=True)
print("Original:", nums, "| sorted():", new_sorted)

squares = [n * n for n in nums if n % 2 == 1]
print("Odd squares:", squares)

# Shallow vs Deep Copy on nested 2D list
matrix = [[1, 2], [3, 4]]
shallow = matrix.copy()
deep = copy.deepcopy(matrix)
matrix[0][0] = 99
print("shallow affected:", shallow)
print("deep untouched:", deep)`,
            expectedOutput: `Original: [5, 2, 9, 1, 7] | sorted(): [9, 7, 5, 2, 1]
Odd squares: [25, 81, 1, 49]
shallow affected: [[99, 2], [3, 4]]
deep untouched: [[1, 2], [3, 4]]`,
          },
        ],
      },
      {
        id: 'tuples',
        title: '9.2 Tuples & Starred Unpacking',
        summary: 'Immutable ordered sequences ideal for fixed records, single-item (x,), and dict keys.',
        paragraphs: [
          'A single-element tuple MUST include a trailing comma: (42,)—otherwise (42) is just the integer 42. Tuples cannot be reassigned, making them faster and hashable (when all inner items are immutable), though a mutable list stored inside a tuple can still be mutated.',
        ],
        table: {
          caption: 'Tuple vs List Comparison',
          headers: ['Feature', 'List [ ... ]', 'Tuple ( ... )'],
          rows: [
            ['Mutability', 'Mutable (append, pop, sort)', 'Immutable (fixed length & slots)'],
            ['Memory & Speed', 'Slightly larger & slower', 'More compact & faster creation'],
            ['Dict Key / Set Item?', 'No (unhashable)', 'Yes (if elements are hashable)'],
            ['Primary Use', 'Homogeneous dynamic collections', 'Heterogeneous records & multi-returns'],
          ],
        },
        codeSnippets: [
          {
            title: 'Single-Item Comma, Starred Unpacking & namedtuple',
            code: `from collections import namedtuple

not_tuple = (42)
real_tuple = (42,)
print("Types:", type(not_tuple).__name__, type(real_tuple).__name__)

first, *middle, last = (10, 20, 30, 40, 50)
print("Unpacked:", first, middle, last)

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(f"Point({p.x}, {p.y})")`,
            expectedOutput: `Types: int tuple
Unpacked: 10 [20, 30, 40] 50
Point(3, 4)`,
          },
        ],
      },
      {
        id: 'dictionaries',
        title: '9.3 Dictionaries: Key-Value Hash Maps',
        summary: 'O(1) average lookup, insertion-ordered (3.7+), safe .get(), and Python 3.9+ | merge.',
        paragraphs: [
          'Dictionary keys must be immutable/hashable (str, int, tuple). Direct indexing d[key] raises KeyError if missing, whereas d.get(key, default) returns default cleanly. Python 3.9+ adds d1 | d2 to merge dictionaries into a new dict without mutating inputs.',
        ],
        codeSnippets: [
          {
            title: 'Safe Lookup, Merging (|), Iteration & Comprehension',
            code: `user = {"name": "Elena", "role": "Backend"}
print("Role:", user.get("role"), "| Dept:", user.get("dept", "Engineering"))

defaults = {"theme": "dark", "retries": 3}
custom = {"retries": 5, "timeout": 10}
merged = defaults | custom
print("Merged:", merged)

prices = {"apple": 2.0, "banana": 1.2, "mango": 3.5}
discounted = {k: round(v * 0.9, 2) for k, v in prices.items() if v >= 2.0}
print("Discounted:", discounted)`,
            expectedOutput: `Role: Backend | Dept: Engineering
Merged: {'theme': 'dark', 'retries': 5, 'timeout': 10}
Discounted: {'apple': 1.8, 'mango': 3.15}`,
          },
        ],
      },
      {
        id: 'sets-collections',
        title: '9.4 Sets, frozenset & the collections Module',
        summary: 'Deduplicate in O(1), perform set algebra, and use Counter, defaultdict & deque.',
        paragraphs: [
          'Sets store unique hashable items. Empty set MUST be written set() because {} creates an empty dict! remove() raises KeyError if absent while discard() safely ignores missing elements. For read-only hashable sets, use frozenset().',
          'The collections module gives specialized structures: Counter tallies frequencies, defaultdict supplies missing keys automatically, and deque provides O(1) appends and pops from both left and right ends.',
        ],
        codeSnippets: [
          {
            title: 'Set Algebra + Counter, defaultdict & deque',
            code: `from collections import Counter, defaultdict, deque

a = {1, 2, 3, 4}
b = {3, 4, 5, 6}
print("Union:", a | b, "| Intersection:", a & b, "| Diff:", a - b, "| SymDiff:", a ^ b)

counts = Counter("mississippi")
print("Top 2 chars:", counts.most_common(2))

groups = defaultdict(list)
for word in ["ant", "apple", "bat", "ball"]:
    groups[word[0]].append(word)
print("Grouped:", dict(groups))

dq = deque([2, 3])
dq.appendleft(1)
dq.append(4)
dq.popleft()
print("Deque:", list(dq))`,
            expectedOutput: `Union: {1, 2, 3, 4, 5, 6} | Intersection: {3, 4} | Diff: {1, 2} | SymDiff: {1, 2, 5, 6}
Top 2 chars: [('i', 4), ('s', 4)]
Grouped: {'a': ['ant', 'apple'], 'b': ['bat', 'ball']}
Deque: [2, 3, 4]`,
          },
        ],
      },
    ],
    revisionBullets: [
      'list.sort() returns None (in-place); sorted(seq) returns a new sorted list.',
      'Single-item tuple requires a comma: (5,). Empty set requires set(), not {}.',
      'Use dict.get(key, default) to prevent KeyError and d1 | d2 to merge dicts non-destructively.',
      'Use collections.Counter for counts, defaultdict for grouping, and deque for O(1) queues.',
    ],
  },
];
