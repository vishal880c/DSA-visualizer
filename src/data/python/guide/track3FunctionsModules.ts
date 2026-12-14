import type { PythonGuideChapter } from '../../../types/pythonGuide';

export const PYTHON_GUIDE_TRACK3_CHAPTERS: PythonGuideChapter[] = [
  {
    id: 'pyg-ch10-functions',
    order: 10,
    track: 'functions-modules',
    title: 'Chapter 10: Functions & Parameters',
    shortTitle: 'Functions',
    estimatedMinutes: 16,
    overview:
      'Defining functions with def, parameters vs arguments, positional/default/keyword arguments, avoiding the mutable default trap, return & multiple tuple returns, *args vs **kwargs parameter ordering, and docstrings.',
    subtopics: [
      'def & Return Values',
      'Positional, Default & Keyword Args',
      'Mutable Default Argument Trap',
      '*args and **kwargs Order',
      'Docstrings & Naming Rules',
    ],
    sections: [
      {
        id: 'parameters-return',
        title: '10.1 Defining Functions, Parameters & Multiple Returns',
        summary: 'Functions package reusable logic; omitted return defaults to None.',
        paragraphs: [
          'A parameter is the variable name in the def signature; an argument is the actual value passed during a call. Returning multiple comma-separated values automatically packs them into a tuple for clean unpacking.',
        ],
        codeSnippets: [
          {
            title: 'Functions, Tuple Unpacking Returns & Docstrings',
            code: `def min_max_avg(numbers: list[float]) -> tuple[float, float, float]:
    """Return (min, max, average) for a non-empty list of numbers."""
    low = min(numbers)
    high = max(numbers)
    avg = sum(numbers) / len(numbers)
    return low, high, avg

lo, hi, mean = min_max_avg([12, 45, 19, 30])
print(f"Min={lo}, Max={hi}, Mean={mean:.2f}")
print("Docstring:", min_max_avg.__doc__)`,
            expectedOutput: `Min=12, Max=45, Mean=26.50
Docstring: Return (min, max, average) for a non-empty list of numbers.`,
          },
        ],
      },
      {
        id: 'mutable-default-args-kwargs',
        title: '10.2 Default Trap, *args & **kwargs Ordering',
        summary: 'Default arguments are evaluated ONCE at def time; always use None for mutable defaults.',
        paragraphs: [
          'Using a list or dict directly as a default argument (def add_item(x, items=[])) shares that SAME list across every function call. Always default to None and allocate inside the body.',
          'When combining parameter kinds in a signature, follow Python’s strict ordering rule: positional -> *args -> keyword/default -> **kwargs.',
        ],
        table: {
          caption: '*args vs **kwargs',
          headers: ['Syntax', 'Collects', 'Underlying Type', 'Example Call'],
          rows: [
            ['*args', 'Extra positional arguments', 'tuple', 'log(1, 2, 3) -> args=(1, 2, 3)'],
            ['**kwargs', 'Extra keyword arguments', 'dict', 'log(a=1, b=2) -> kwargs={"a": 1, "b": 2}'],
          ],
        },
        callout: {
          label: 'Mutable Default Argument Rule',
          text: 'Never write def append_task(task, todo=[]): Always write def append_task(task, todo=None): and set if todo is None: todo = [].',
        },
        codeSnippets: [
          {
            title: 'Safe Default Arguments & Full Parameter Ordering',
            code: `def add_task(task: str, todo: list[str] | None = None) -> list[str]:
    if todo is None:
        todo = []
    todo.append(task)
    return todo

print(add_task("Read Ch 10"))
print(add_task("Practice Loops"))

def build_report(title: str, *scores: int, passed: bool = True, **meta: str) -> None:
    print(f"{title} | scores={scores} | passed={passed} | meta={meta}")

build_report("Python Quiz", 92, 88, 95, passed=True, track="Core", level="Beginner")`,
            expectedOutput: `['Read Ch 10']
['Practice Loops']
Python Quiz | scores=(92, 88, 95) | passed=True | meta={'track': 'Core', 'level': 'Beginner'}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'A function without return (or bare return) automatically returns None.',
      'Never use mutable defaults like [] or {} in def signatures—default to None instead.',
      'Strict parameter order: standard positional -> *args -> default/keyword-only -> **kwargs.',
      'Use triple-quoted docstrings right below def; inspect them via fn.__doc__.',
    ],
  },
  {
    id: 'pyg-ch11-advanced-functions',
    order: 11,
    track: 'functions-modules',
    title: 'Chapter 11: Advanced Functions & Functional Tools',
    shortTitle: 'Advanced Functions',
    estimatedMinutes: 17,
    overview:
      'First-class functions, anonymous lambda expressions, map() vs filter() vs functools.reduce(), recursion & base-case design, nested functions, closures, type annotations (.__annotations__), and higher-order functions.',
    subtopics: [
      'First-Class & Higher-Order Functions',
      'lambda, map(), filter() & reduce()',
      'Recursion & Base Cases',
      'Nested Functions & Closures',
      'Type Hints & __annotations__',
    ],
    sections: [
      {
        id: 'lambda-map-filter-reduce',
        title: '11.1 First-Class Functions, lambda, map, filter & reduce',
        summary: 'Functions are objects you can pass around, store, and compose.',
        paragraphs: [
          'Because functions are first-class objects, you can assign them to variables, pass them as callbacks (e.g., key=lambda x: ... in sorted()), or return them from factory functions. lambda creates a single-expression anonymous function.',
        ],
        table: {
          caption: 'map() vs filter() vs reduce()',
          headers: ['Tool', 'Module', 'Role', 'Return Type'],
          rows: [
            ['map(fn, seq)', 'Built-in', 'Transforms every element', 'Lazy map iterator'],
            ['filter(pred, seq)', 'Built-in', 'Keeps items where pred(x) is truthy', 'Lazy filter iterator'],
            ['reduce(fn, seq)', 'functools', 'Combines pairs cumulatively into one value', 'Single reduced value'],
          ],
        },
        codeSnippets: [
          {
            title: 'lambda, map, filter & functools.reduce',
            code: `from functools import reduce

nums = [1, 2, 3, 4, 5, 6]
doubled = list(map(lambda x: x * 2, nums))
evens = list(filter(lambda x: x % 2 == 0, nums))
product = reduce(lambda a, b: a * b, nums)

print("Doubled:", doubled)
print("Evens:", evens)
print("Product (1..6):", product)

students = [("Zoe", 82), ("Alex", 95), ("Mia", 89)]
print("Sorted by score:", sorted(students, key=lambda s: s[1], reverse=True))`,
            expectedOutput: `Doubled: [2, 4, 6, 8, 10, 12]
Evens: [2, 4, 6]
Product (1..6): 720
Sorted by score: [('Alex', 95), ('Mia', 89), ('Zoe', 82)]`,
          },
        ],
      },
      {
        id: 'recursion-closures-annotations',
        title: '11.2 Recursion, Closures & Type Annotations',
        summary: 'Base cases prevent RecursionError; closures capture enclosing state cleanly.',
        paragraphs: [
          'Every recursive function needs a terminating base case and a smaller recursive step; without a base case, Python halts at sys.getrecursionlimit() (~1000 frames) with RecursionError.',
          'A closure occurs when an inner function remembers variables from its outer function even after the outer function has finished executing. Type hints document expected parameter/return types in fn.__annotations__ for editors and tools like mypy without blocking runtime.',
        ],
        codeSnippets: [
          {
            title: 'Recursive Factorial, Closure Factory & Type Annotations',
            code: `def factorial(n: int) -> int:
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def make_multiplier(factor: int):
    def multiply(value: int) -> int:
        return value * factor  # captured in closure
    return multiply

times3 = make_multiplier(3)
print("5! =", factorial(5))
print("times3(14) =", times3(14))
print("Annotations:", factorial.__annotations__)`,
            expectedOutput: `5! = 120
times3(14) = 42
Annotations: {'n': <class 'int'>, 'return': <class 'int'>}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'lambda creates single-expression inline functions, ideal for sorted(..., key=...) callbacks.',
      'map() and filter() return lazy iterators; reduce() lives in functools.',
      'Recursive functions must move toward a base case to avoid RecursionError.',
      'Closures retain enclosing scope bindings; type annotations populate fn.__annotations__.',
    ],
  },
  {
    id: 'pyg-ch12-scope-legb',
    order: 12,
    track: 'functions-modules',
    title: 'Chapter 12: Scope, Namespaces & LEGB Rule',
    shortTitle: 'Scope & LEGB',
    estimatedMinutes: 14,
    overview:
      'Local, Enclosing, Global, and Built-in scopes, the LEGB lookup chain, variable shadowing, modifying state with global and nonlocal, locals()/globals() inspection, and solving UnboundLocalError.',
    subtopics: [
      'LEGB Lookup Order',
      'Shadowing & Built-in Names',
      'global vs nonlocal Keywords',
      'locals() & globals() Dictionaries',
      'NameError vs UnboundLocalError',
    ],
    sections: [
      {
        id: 'legb-rule',
        title: '12.1 The LEGB Resolution Rule & Namespaces',
        summary: 'Python searches Local -> Enclosing -> Global -> Built-in in strict order.',
        paragraphs: [
          'A namespace is a mapping from names to objects (inspectable via locals() and globals()). When Python evaluates a name, it walks the four LEGB scopes from innermost to outermost and raises NameError if none match.',
        ],
        flow: {
          title: 'LEGB Lookup Chain',
          steps: [
            'L: Local (current function)',
            'E: Enclosing (outer function)',
            'G: Global (module top level)',
            'B: Built-in (len, print, int...)',
          ],
          caption: 'Never shadow built-in names like list = [1, 2] or sum = 0.',
        },
        table: {
          caption: 'Scope Summary & Keywords',
          headers: ['Scope', 'Where Defined', 'How to Rebind from Inner Scope'],
          rows: [
            ['Local (L)', 'Inside current def / lambda', 'Default assignment creates local'],
            ['Enclosing (E)', 'Outer def wrapping an inner def', 'Use nonlocal var'],
            ['Global (G)', 'Top level of a .py module', 'Use global var'],
            ['Built-in (B)', 'builtins module (len, range, str)', 'Do not overwrite built-ins'],
          ],
        },
      },
      {
        id: 'global-nonlocal-errors',
        title: '12.2 global, nonlocal & Fixing UnboundLocalError',
        summary: 'Assigning anywhere inside a function marks a name local unless declared global/nonlocal.',
        paragraphs: [
          'If a function reads count and later executes count += 1 without declaring global count (or nonlocal count), Python marks count as a local variable at compile time and throws UnboundLocalError when reading it before assignment.',
        ],
        codeSnippets: [
          {
            title: 'LEGB, nonlocal Counter & Global Rebinding',
            code: `total_calls = 0

def create_counter(start: int = 0):
    count = start

    def increment(step: int = 1) -> int:
        nonlocal count
        global total_calls
        count += step
        total_calls += 1
        return count

    return increment

c1 = create_counter(10)
print("c1 step 1:", c1())
print("c1 step 5:", c1(5))
print("Module total_calls:", total_calls)`,
            expectedOutput: `c1 step 1: 11
c1 step 5: 16
Module total_calls: 2`,
            notes: 'Reading a global/enclosing variable works automatically; rebinding it (= or +=) requires global or nonlocal.',
          },
        ],
      },
    ],
    revisionBullets: [
      'Python resolves names using L -> E -> G -> B (Local, Enclosing, Global, Built-in).',
      'Use global to rebind module-level variables; use nonlocal to rebind enclosing function variables.',
      'UnboundLocalError occurs when reading a variable inside a function that also assigns to it without global/nonlocal.',
      'Avoid naming variables after built-ins like list, dict, id, str, or sum.',
    ],
  },
  {
    id: 'pyg-ch13-modules-packages',
    order: 13,
    track: 'functions-modules',
    title: 'Chapter 13: Modules, Packages & Standard Library',
    shortTitle: 'Modules & Packages',
    estimatedMinutes: 15,
    overview:
      'Importing modules, aliases, from ... import, 10 essential standard library modules, sys.path & dir(), if __name__ == "__main__": guard, packages & __init__.py, absolute vs relative imports, circular imports, and pip/venv.',
    subtopics: [
      'import Styles & Aliases',
      'Standard Library Essentials',
      '__name__ == "__main__" Guard',
      'Packages, __init__.py & Imports',
      'Circular Import Prevention',
    ],
    sections: [
      {
        id: 'imports-stdlib',
        title: '13.1 Import Styles & Essential Standard Library',
        summary: 'Organize code across modules and leverage Python’s rich built-in batteries.',
        paragraphs: [
          'Any .py file is a module. You can import the whole module (import math), give it a concise alias (import datetime as dt), or pull specific names (from pathlib import Path). Avoid wildcard imports (from mod import *) because they pollute your namespace and hide where names came from.',
        ],
        table: {
          caption: '10 Essential Python Standard Library Modules',
          headers: ['Module', 'Primary Purpose', 'Key Symbol'],
          rows: [
            ['math', 'Trig, logs, sqrt, factorial, constants', 'math.sqrt(), math.pi'],
            ['random', 'Random sampling & shuffling', 'random.randint(), choice()'],
            ['datetime', 'Dates, times, timedeltas', 'datetime.now(), timedelta()'],
            ['os / pathlib', 'OS env vars & cross-platform paths', 'Path("data/file.txt")'],
            ['json', 'Serialize / deserialize JSON', 'json.dumps(), json.loads()'],
            ['csv', 'Read & write CSV tables', 'csv.DictReader, csv.writer'],
            ['collections', 'Counter, defaultdict, deque', 'Counter(iterable)'],
            ['itertools', 'Combinatoric & lazy iterators', 'chain(), islice(), product()'],
            ['re', 'Regular expressions', 're.findall(), re.sub()'],
            ['sys', 'Interpreter runtime & argv/path', 'sys.argv, sys.path'],
          ],
        },
        codeSnippets: [
          {
            title: 'Standard Library Introspection & __name__ Guard',
            code: `import math
from datetime import date
import random

random.seed(42)
print("Hypotenuse(3, 4):", math.hypot(3, 4))
print("Today ISO:", date.today().isoformat())
print("Deterministic sample:", random.sample(range(1, 20), 4))

def main() -> None:
    print("Running as entry script because __name__ ==", __name__)

if __name__ == "__main__":
    main()`,
            expectedOutput: `Hypotenuse(3, 4): 5.0
Today ISO: 2026-xx-xx
Deterministic sample: [4, 1, 9, 8]
Running as entry script because __name__ == __main__`,
          },
        ],
      },
      {
        id: 'packages-circular',
        title: '13.2 Packages, __init__.py & Circular Import Warnings',
        summary: 'Understand sys.path lookup, absolute vs relative imports, and avoiding import cycles.',
        paragraphs: [
          'A package is a directory of modules containing an __init__.py file that controls what gets exported when imported. Prefer clear absolute imports (from app.services.auth import verify) across packages, reserving relative imports (from .utils import helper) for tight intra-package files.',
          'Circular imports happen when module A imports B at the top level while B also imports A before definitions finish executing. Fix circular imports by extracting shared code into a third module or moving the secondary import inside a function.',
        ],
        table: {
          caption: 'Absolute vs Relative Imports',
          headers: ['Style', 'Syntax Example', 'Best Used When'],
          rows: [
            ['Absolute Import', 'from myapp.models.user import User', 'Default across project & recommended by PEP 8'],
            ['Relative Import', 'from .helpers import format_date', 'Inside sub-modules of the same package'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Avoid "from module import *"; prefer explicit imports or clear aliases.',
      'Guard executable code with "if __name__ == \'__main__\':" so importing the module does not run side effects.',
      'Modules are searched in current directory -> PYTHONPATH -> site-packages via sys.path.',
      'Break circular imports by moving shared helpers into a separate module.',
    ],
  },
];
