import type { PythonTopicNote } from '../../types/python';

export const INTERMEDIATE_PYTHON_NOTES: PythonTopicNote[] = [
  {
    moduleId: 'py-functions',
    definition:
      'Functions (`def`) encapsulate reusable blocks of logic that accept positional, keyword, default, or variadic (`*args`, `**kwargs`) arguments, evaluate within LEGB scope rules, and return values via `return`.',
    introduction:
      'Breaking large scripts into small, focused functions turns tangled spaghetti code into readable, testable building blocks. Python’s flexible calling conventions let one function serve simple callers and customizable advanced callers cleanly.',
    whyWeUseIt:
      'Functions eliminate duplicated logic, isolate bugs, simplify unit testing, and enable divide-and-conquer recursion.',
    detailedExplanation: [
      'Function Definition & `return`: Declared with `def name(params):`. Omitting `return` returns `None` implicitly. Returning multiple values `return a, b` packs them into a tuple.',
      'Positional, Keyword & Default Arguments: Positional args match by order (`power(2, 3)`); keyword args match by name (`power(exp=3, base=2)`). Default values (`def log(msg, level="INFO"):`) are evaluated ONCE at function-definition time—so NEVER use a mutable default like `def add(item, bucket=[]):`! Use `bucket=None` instead.',
      '`*args` & `**kwargs`: `*args` captures extra positional arguments into a `tuple`; `**kwargs` captures extra keyword arguments into a `dict`. Order in signature: `(pos, *args, kw_only, **kwargs)`.',
      'Scope (LEGB Rule): Python resolves names in order: Local -> Enclosing (outer function) -> Global (module) -> Built-in (`len`, `print`). Use `global` or `nonlocal` sparingly when rebinding outer variables.',
      'Recursion: A function calling itself toward a clear base case (`factorial`, DFS, binary search). Python defaults to a recursion limit of ~1,000 stack frames (`RecursionError`).',
    ],
    syntax: `def summarize(title, *scores, currency="INR", **meta):
    avg = sum(scores) / len(scores) if scores else 0
    return f"{title}: avg={avg:.1f} ({meta.get('term', 'N/A')})"

print(summarize("Math", 90, 80, 95, term="Finals"))`,
    stepByStepWorking: [
      '1. Calling a function pushes a new local stack frame onto the call stack.',
      '2. Positional args bind left-to-right; remaining positional args pack into `*args`; named args bind to matching params or `**kwargs`.',
      '3. Variable reads walk the LEGB hierarchy until found.',
      '4. Executing `return value` pops the frame and passes the object reference back to the caller.',
    ],
    practicalExamples: [
      {
        title: 'Safe Default Argument Pattern vs Mutable Default Trap',
        explanation: 'Always initialize optional list/dict defaults as `None` inside the parameter list.',
        code: `def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

print(add_tag("python"))
print(add_tag("dsa"))`,
        expectedOutput: `['python']
['dsa']`,
      },
      {
        title: 'Recursive Binary Search & Factorial',
        explanation: 'Always define an explicit base case so recursion terminates cleanly.',
        code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("5! =", factorial(5))`,
        expectedOutput: `5! = 120`,
      },
    ],
    realWorldApplications: [
      'Wrapper utilities forwarding dynamic options via `*args, **kwargs` (e.g., logging, Flask/FastAPI adapters).',
      'Recursive tree/directory traversal and JSON normalization.',
      'Modular business rules in enterprise billing engines.',
    ],
    completeProgram: {
      title: 'Flexible Order Invoice Builder with `*args`, `**kwargs`, and Recursion',
      code: `def build_order(customer, *items, discount_pct=0, **details):
    subtotal = sum(price for _, price in items)
    final_total = subtotal * (1 - discount_pct / 100)
    note = details.get("note", "Standard delivery")
    return f"{customer} | Items={len(items)} | Total={final_total:.2f} | {note}"

def fib_memo(n, cache=None):
    if cache is None:
        cache = {}
    if n <= 1:
        return n
    if n not in cache:
        cache[n] = fib_memo(n - 1, cache) + fib_memo(n - 2, cache)
    return cache[n]

print(build_order("Kiran", ("Book", 400), ("Pen", 100), discount_pct=10, note="Express"))
print("fib(10):", fib_memo(10))`,
      expectedOutput: `Kiran | Items=2 | Total=450.00 | Express
fib(10): 55`,
      explanation:
        'Combines variadic `*items`, default `discount_pct`, keyword `**details`, and memoized recursion avoiding mutable default bugs.',
    },
    advantages: [
      'Keyword arguments make call sites self-documenting.',
      '`*args` and `**kwargs` allow clean extensible wrappers.',
      'Tuple return values replace awkward output-parameter pointers.',
    ],
    disadvantages: [
      'Mutable default arguments (`def f(x=[]):`) cause baffling shared-state bugs across calls.',
      'Python lacks tail-call optimization, so deep recursion hits `RecursionError`.',
    ],
    commonErrors: [
      'Mutable default argument `def append_to(val, lst=[]):` retaining old items across calls.',
      'Placing positional args AFTER keyword args (`f(a=1, 2)` raises `SyntaxError`).',
      'Assigning a global variable inside a function without `global` triggers `UnboundLocalError`.',
    ],
    bestPractices: [
      'Keep each function focused on a single clear responsibility.',
      'Never use mutable defaults (`[]`, `{}`)—use `None` + `if param is None:`.',
      'Document non-obvious parameters and return types with docstrings.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Why are mutable default arguments like `def f(x=[]):` dangerous in Python?',
        answer:
          'Default values are evaluated ONCE when `def` executes, not on each function call. Every call without `x` mutates and shares that same single list object.',
      },
      {
        difficulty: 'Beginner',
        question: 'Explain Python’s LEGB scope resolution order.',
        answer:
          'Local (inside current function) -> Enclosing (outer nested functions) -> Global (module level) -> Built-in (`len`, `sum`, etc.).',
      },
    ],
    revisionNotes: [
      'Parameter order: `(pos, *args, kw=default, **kwargs)`.',
      'Use `param=None` instead of mutable default `[]` or `{}`.',
      'LEGB: Local -> Enclosing -> Global -> Built-in.',
    ],
  },
  {
    moduleId: 'py-advanced-functions',
    definition:
      'Advanced Functions treat Python functions as first-class objects—supporting anonymous `lambda` expressions, higher-order functions (`map`, `filter`, `functools.reduce`), stateful closures, and `@decorator` wrappers.',
    introduction:
      'In Python, functions can be assigned to variables, passed as arguments, returned from other functions, and wrapped dynamically without changing their source code. Decorators are the backbone of `@app.get` in FastAPI, `@login_required` in Django, and `@staticmethod`.',
    whyWeUseIt:
      'Higher-order helpers simplify custom sorting keys (`sorted(users, key=lambda u: u["score"])`), while decorators extract cross-cutting concerns like logging, timing, caching, and auth cleanly.',
    detailedExplanation: [
      'Lambda Functions: Anonymous single-expression functions: `lambda x, y: x + y`. Ideal for short `key=` callbacks in `sorted()`, `min()`, `max()`, `map()`, and `filter()`.',
      'Higher-Order Functions & `map` / `filter` / `reduce`: `map(fn, it)` transforms elements lazily; `filter(pred, it)` selects matching elements; `functools.reduce(fn, it)` folds items cumulatively (though list comprehensions and `sum()` are often even clearer!).',
      'Closures: An inner function remembers variables from its enclosing function’s scope even after the outer function finishes returning (held in `__closure__` cells).',
      'Decorators (`@wrapper`): Syntactic sugar for `fn = wrapper(fn)`. Always decorate the inner `wrapper` with `@functools.wraps(fn)` so the original `__name__` and `__doc__` are preserved.',
    ],
    syntax: `from functools import wraps, reduce

def log_call(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"Calling {fn.__name__}")
        return fn(*args, **kwargs)
    return wrapper

@log_call
def multiply(a, b):
    return a * b

print(multiply(4, 5))`,
    stepByStepWorking: [
      '1. Python sees `@log_call` above `def multiply(...)`, creates `multiply`, passes it to `log_call(multiply)`, and rebinds `multiply` to the returned `wrapper`.',
      '2. `wrapper` closes over the original `fn` reference (Closure).',
      '3. Calling `multiply(4, 5)` actually executes `wrapper(4, 5)`, runs pre-logic, invokes original `fn`, and returns the result.',
    ],
    practicalExamples: [
      {
        title: '`lambda`, `map`, `filter`, and `reduce` Pipeline',
        explanation: 'Sort custom records and process numbers functionally.',
        code: `from functools import reduce

nums = [1, 2, 3, 4, 5, 6]
evens_sq = list(map(lambda x: x * x, filter(lambda x: x % 2 == 0, nums)))
product = reduce(lambda a, b: a * b, [1, 2, 3, 4])
print("Even squares:", evens_sq, "| Product:", product)`,
        expectedOutput: `Even squares: [4, 16, 36] | Product: 24`,
      },
      {
        title: 'Closure Counter Factory',
        explanation: 'Use `nonlocal` inside a nested closure to preserve private state.',
        code: `def make_counter(start=0):
    count = start
    def step():
        nonlocal count
        count += 1
        return count
    return step

c = make_counter(10)
print(c(), c(), c())`,
        expectedOutput: `11 12 13`,
      },
    ],
    realWorldApplications: [
      'FastAPI/Flask URL route registration (`@app.get("/users")`).',
      '`@functools.lru_cache` memoization for expensive API or DP computations.',
      'Auth & rate-limiting middleware decorators.',
    ],
    completeProgram: {
      title: 'Execution Timer Decorator & Student Leaderboard Sort',
      code: `from functools import wraps

def audit_tag(tag):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            print(f"[{tag}] -> {fn.__name__}")
            return fn(*args, **kwargs)
        return wrapper
    return decorator

@audit_tag("RANKER")
def top_performers(students):
    return sorted(students, key=lambda s: (-s["score"], s["name"]))

data = [
    {"name": "Zara", "score": 92},
    {"name": "Aman", "score": 95},
    {"name": "Dev", "score": 92},
]
for rank, st in enumerate(top_performers(data), 1):
    print(f"#{rank} {st['name']} ({st['score']})")`,
      expectedOutput: `[RANKER] -> top_performers
#1 Aman (95)
#2 Dev (92)
#3 Zara (92)`,
      explanation:
        'Builds a parameterized decorator `@audit_tag("RANKER")` preserving metadata with `@wraps` and sorts multi-key tuples via `lambda`.',
    },
    advantages: [
      'Separates cross-cutting logic (timing, auth, retries) from core algorithms cleanly.',
      'First-class functions make callbacks and strategy patterns effortless.',
    ],
    disadvantages: [
      'Complex multi-statement logic crammed into `lambda` hurts readability (`def` is cleaner).',
      'Forgetting `@functools.wraps` breaks introspection tools and debugging.',
    ],
    commonErrors: [
      'Modifying an enclosing immutable integer in a closure without `nonlocal` (`UnboundLocalError`).',
      'Forgetting `*args, **kwargs` inside a decorator’s inner wrapper.',
      'Binding loop variable `i` lazily inside lambdas inside a `for` loop (`lambda i=i: ...` fixes late binding).',
    ],
    bestPractices: [
      'Always apply `@functools.wraps(func)` inside every decorator.',
      'Prefer list comprehensions over `map(lambda ...)` when simpler to read.',
      'Keep lambdas strictly short and one-line.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What is a closure in Python and how do decorators rely on it?',
        answer:
          'A closure is an inner function that retains access to variables from its enclosing scope even after the outer function has returned. A decorator wraps an original function inside such a closure so it can run extra code before/after calling the captured function.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why should you always put `@functools.wraps(func)` on decorator wrappers?',
        answer:
          'It copies `__name__`, `__doc__`, and type metadata from the wrapped function onto the wrapper so logging, FastAPI/Flask routing, and debuggers inspect the real function properly.',
      },
    ],
    revisionNotes: [
      '`lambda args: expr` — single expression only.',
      'Closure captures enclosing vars; use `nonlocal` to mutate.',
      'Decorators wrap functions: always use `@functools.wraps(fn)`.',
    ],
  },
  {
    moduleId: 'py-modules-packages',
    definition:
      'Modules are individual `.py` files containing reusable Python code; Packages are directories grouping related modules cleanly (with `__init__.py` or namespace layout), and `pip` installs third-party packages from PyPI.',
    introduction:
      'No production app lives in a single file. Organizing code into focused modules (`auth.py`, `models.py`, `utils.py`) and leveraging Python’s standard library keeps projects clean and maintainable.',
    whyWeUseIt:
      'Modular imports prevent namespace collisions, encourage code reuse, allow testing individual units, and give access to 500,000+ vetted PyPI libraries via `pip`.',
    detailedExplanation: [
      'Built-in Standard Library Modules: Python ships "batteries included"—`math`, `random`, `datetime`, `os`, `pathlib`, `json`, `collections`, `itertools`, `functools` need zero `pip install`.',
      'Custom Modules & `__name__ == "__main__"`: Any `.py` file can be imported (`import my_utils`). Guard script-only test code inside `if __name__ == "__main__":` so importing the module does NOT accidentally execute its main runner!',
      'Import Styles: `import math` (clean namespace), `import numpy as np` (alias), `from math import sqrt, ceil` (selective import). Avoid `from module import *` because it pollutes namespaces and hides where names came from.',
      'Packages & `__init__.py`: A folder like `ecommerce/payments/stripe.py` imported as `from ecommerce.payments import stripe`.',
      '`pip` & Virtual Environments: `python3 -m venv .venv`, activate it, then `pip install requests`, `pip freeze > requirements.txt`, and `pip install -r requirements.txt` for reproducible setups.',
    ],
    syntax: `from math import sqrt as square_root
from collections import Counter

counts = Counter(["a", "b", "a"])
print(square_root(49), dict(counts))

if __name__ == "__main__":
    print("Executed directly as main script")`,
    stepByStepWorking: [
      '1. On `import mod`, Python first checks `sys.modules` cache (modules execute only once!).',
      '2. If not cached, searches built-ins and `sys.path` (current directory, venv site-packages).',
      '3. Compiles/loads module object, executes top-level statements, caches in `sys.modules`, and binds names.',
    ],
    practicalExamples: [
      {
        title: 'Using `collections.Counter`, `math`, and `random` Together',
        explanation: 'Leverage standard library batteries cleanly with selective imports.',
        code: `import random
from collections import Counter
from datetime import date

random.seed(7)
rolls = [random.randint(1, 6) for _ in range(10)]
print("Date:", date.today().year, "| Frequency:", dict(Counter(rolls)))`,
        expectedOutput: `Date: 2026 | Frequency: {3: 2, 2: 2, 4: 1, 1: 3, 6: 2}`,
      },
      {
        title: 'Module Guard & `sys.modules` Caching Behavior',
        explanation: 'Inspect how `__name__` changes when a file is run directly vs imported.',
        code: `import json

print("Current module __name__:", __name__)
print("Imported module name:", json.__name__)`,
        expectedOutput: `Current module __name__: __main__
Imported module name: json`,
      },
    ],
    realWorldApplications: [
      'Structuring FastAPI/Django backends into `routers/`, `services/`, `schemas/`, `models/`.',
      'Pinning exact dependency versions in `requirements.txt` or `pyproject.toml`.',
      'Writing reusable CLI tools that also expose clean Python APIs via `__name__ == "__main__"`.',
    ],
    completeProgram: {
      title: 'Standard Library Analytics Mini-Module',
      code: `import statistics
from collections import defaultdict

def group_and_summarize(records):
    grouped = defaultdict(list)
    for dept, salary in records:
        grouped[dept].append(salary)
    return {
        dept: round(statistics.mean(vals), 2)
        for dept, vals in grouped.items()
    }

if __name__ == "__main__":
    payroll = [("Eng", 95000), ("Eng", 105000), ("Design", 82000), ("Design", 88000)]
    print("Department Averages:", group_and_summarize(payroll))`,
      expectedOutput: `Department Averages: {'Eng': 100000, 'Design': 85000}`,
      explanation:
        'Uses `statistics.mean` and `collections.defaultdict` guarded by `if __name__ == "__main__":`—safe to run or import cleanly.',
    },
    advantages: [
      'Rich standard library eliminates reinventing math, JSON, paths, or stats utilities.',
      '`sys.modules` caching prevents re-executing module initialization.',
      'Virtual environments prevent version conflicts across projects.',
    ],
    disadvantages: [
      'Circular imports (`a.py` imports `b.py` and `b.py` imports `a.py` at top level) raise `ImportError`.',
    ],
    commonErrors: [
      'Circular imports caused by top-level cross-imports (fix by reorganizing shared code or importing inside a function).',
      'Shadowing built-ins by naming a local file `json.py` or `requests.py`.',
      'Using wildcard `from module import *` leading to silent function overwrites.',
    ],
    bestPractices: [
      'Always wrap runnable top-level script demos inside `if __name__ == "__main__":`.',
      'Group imports per PEP 8: 1) standard library, 2) third-party (`pip`), 3) local app modules.',
      'Use `python3 -m pip install ...` inside an active virtual environment.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What does `if __name__ == "__main__":` do?',
        answer:
          'When a file is run directly (`python3 app.py`), Python sets `__name__ = "__main__"`. When another module imports it, `__name__` equals the module’s name, preventing test/runner code from auto-executing on import.',
      },
      {
        difficulty: 'Intermediate',
        question: 'How do you fix a circular import error in Python?',
        answer:
          'Extract shared types/functions into a third common module, or defer one import inside the function/method that uses it instead of module top level.',
      },
    ],
    revisionNotes: [
      '`__name__ == "__main__"` runs only on direct script execution.',
      'Modules are cached in `sys.modules` on first import.',
      'Avoid `from x import *`; isolate deps using `venv` + `pip`.',
    ],
  },
  {
    moduleId: 'py-exceptions',
    definition:
      'Exception Handling (`try`, `except`, `else`, `finally`, `raise`, and custom `Exception` subclasses) catches and recovers gracefully from runtime errors instead of crashing the program.',
    introduction:
      'Network timeouts, missing files, invalid user inputs, and division by zero are normal in real software. Python favors EAFP ("Easier to Ask for Forgiveness than Permission") using clean `try/except` blocks over cluttered pre-checks.',
    whyWeUseIt:
      'Proper exception handling guarantees resources are closed safely (`finally`), transforms raw tracebacks into friendly error messages, and enforces domain validation rules with custom exceptions.',
    detailedExplanation: [
      '`try / except`: Wrap risky code in `try:` and handle specific exception classes (`ValueError`, `ZeroDivisionError`, `KeyError`) in `except SomeError as e:`. NEVER write a bare `except:` because it swallows `KeyboardInterrupt` and hides bugs!',
      '`else` & `finally`: `else:` runs ONLY if the `try` block raised NO exception (keeping `try` minimal!). `finally:` ALWAYS executes whether an error occurred, succeeded, or even returned—ideal for cleanup.',
      '`raise`: Explicitly triggers an exception when preconditions fail (`if amount <= 0: raise ValueError("Amount must be positive")`). Re-raise inside an `except` block using bare `raise` to preserve the original stack trace.',
      'Custom Exceptions: Subclass `Exception` (e.g., `class InsufficientBalanceError(Exception):`) to model clean business-domain errors in APIs and libraries.',
    ],
    syntax: `class InsufficientFundsError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFundsError(f"Need {amount}, only have {balance}")
    return balance - amount

try:
    new_bal = withdraw(500, 800)
except InsufficientFundsError as err:
    print("Blocked:", err)
else:
    print("New balance:", new_bal)
finally:
    print("Transaction audit complete.")`,
    stepByStepWorking: [
      '1. Execution enters `try:`; if an exception occurs, remaining lines in `try:` are skipped immediately.',
      '2. Python checks `except` clauses top-to-bottom matching `isinstance(err, TargetClass)`.',
      '3. If matched, executes that `except` block; if no error occurred at all, executes `else:`.',
      '4. Before exiting the construct, `finally:` runs unconditionally.',
    ],
    practicalExamples: [
      {
        title: 'Catching Multiple Specific Exceptions Cleanly',
        explanation: 'Handle parsing and arithmetic errors separately without masking unexpected bugs.',
        code: `def safe_divide(a_str, b_str):
    try:
        num = int(a_str)
        den = int(b_str)
        res = num / den
    except ValueError:
        return "Invalid integer input"
    except ZeroDivisionError:
        return "Cannot divide by zero"
    else:
        return f"Result = {res:.2f}"

print(safe_divide("10", "2"))
print(safe_divide("10", "0"))
print(safe_divide("abc", "2"))`,
        expectedOutput: `Result = 5.00
Cannot divide by zero
Invalid integer input`,
      },
      {
        title: 'Custom Validation Exception with Context',
        explanation: 'Create expressive domain exceptions carrying structured metadata.',
        code: `class ValidationError(Exception):
    def __init__(self, field, message):
        super().__init__(f"{field}: {message}")
        self.field = field

try:
    age = -4
    if age < 0:
        raise ValidationError("age", "cannot be negative")
except ValidationError as e:
    print("Error ->", e)`,
        expectedOutput: `Error -> age: cannot be negative`,
      },
    ],
    realWorldApplications: [
      'FastAPI / Django API error handlers returning clean HTTP 400/404/422 JSON responses.',
      'Database transaction rollback inside `except:` and connection cleanup in `finally:`.',
      'Retrying flaky third-party HTTP calls on `TimeoutError`.',
    ],
    completeProgram: {
      title: 'Robust Bank Withdrawal & Batch Parser',
      code: `class DomainError(Exception):
    pass

def process_transfers(balance, requests):
    for amt in requests:
        try:
            val = float(amt)
            if val <= 0:
                raise DomainError("Transfer must be > 0")
            if val > balance:
                raise DomainError("Insufficient balance")
            balance -= val
        except (ValueError, DomainError) as exc:
            print(f"Skipped {amt!r}: {exc}")
        else:
            print(f"Transferred {val:.2f} | Remaining: {balance:.2f}")
    return balance

final_balance = process_transfers(1000.0, ["250", "-50", "abc", "900"])
print("Final:", final_balance)`,
      expectedOutput: `Transferred 250.00 | Remaining: 750.00
Skipped '-50': Transfer must be > 0
Skipped 'abc': could not convert string to float: 'abc'
Skipped '900': Insufficient balance
Final: 750.0`,
      explanation:
        'Demonstrates catching built-in `ValueError` alongside a custom `DomainError`, using `else:` strictly for success logging.',
    },
    advantages: [
      'Separates happy-path logic from error handling cleanly.',
      'Guarantees cleanup via `finally` even on early return or crash.',
      'Custom exceptions make stack traces and API responses immediately clear.',
    ],
    disadvantages: [
      'Overly broad `except Exception:` silently hides typos or programming bugs if not logged.',
    ],
    commonErrors: [
      'Writing bare `except:` instead of `except SpecificError:`.',
      'Putting `except Exception:` BEFORE `except ValueError:` (the general handler catches first, making `ValueError` unreachable!).',
      'Swallowing errors silently with `except Exception: pass`.',
    ],
    bestPractices: [
      'Catch the most specific exception classes first (`ValueError`, `KeyError`).',
      'Keep the `try` block as small as possible and put post-success code in `else:`.',
      'Subclass `Exception` (never `BaseException`) for custom exceptions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Explain the roles of `try`, `except`, `else`, and `finally`.',
        answer:
          '`try` runs risky code; `except` handles matching raised errors; `else` runs only if `try` succeeded with zero exceptions; `finally` always executes no matter what.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why should custom exceptions inherit from `Exception` rather than `BaseException`?',
        answer:
          '`BaseException` is the parent of system-exiting signals like `KeyboardInterrupt` and `SystemExit`. Inheriting from `Exception` prevents accidentally catching Ctrl+C.',
      },
    ],
    revisionNotes: [
      'Order: `try` -> `except` (specific first) -> `else` (no error) -> `finally` (always).',
      'Use `raise` to trigger errors; subclass `Exception` for custom domain errors.',
      'Never swallow errors with bare `except: pass`.',
    ],
  },
  {
    moduleId: 'py-file-handling',
    definition:
      'File Handling in Python reads and writes text, binary, JSON, and CSV files using `open()`, file access modes (`"r"`, `"w"`, `"a"`, `"x"`, `"b"`), and resource-safe `with` context managers.',
    introduction:
      'Real software persists state beyond RAM—saving logs, exporting CSV spreadsheets, reading configuration JSON, or loading ML datasets. Python’s `with open(...)` guarantees files flush and close automatically even when exceptions occur.',
    whyWeUseIt:
      'Using `with open(..., encoding="utf-8")` alongside built-in `json` and `csv` modules avoids file-descriptor leaks, Windows encoding bugs, and fragile manual CSV comma-splitting.',
    detailedExplanation: [
      'File Modes & `open()`: `"r"` read (default), `"w"` write (creates or TRUNCATES existing content!), `"a"` append, `"x"` exclusive create (fails if exists), plus `"b"` for binary (`"rb"`/`"wb"`) and `"+"` for read+write.',
      'Why `with` Statement: `with open(path, "r", encoding="utf-8") as f:` acts as a context manager calling `f.__exit__()` automatically to close the OS file handle—even if an exception occurs mid-read.',
      'Reading & Writing Methods: `read()` (entire content), `readline()` (one line), iterating `for line in f:` (`O(1)` memory for multi-GB files!), `write(text)` and `writelines(lines)`.',
      'JSON Files (`json` module): `json.dump(obj, f, indent=2)` / `json.dumps(obj)` serialize Python dicts/lists to JSON; `json.load(f)` / `json.loads(s)` parse JSON back safely.',
      'CSV Files (`csv` module): `csv.DictReader(f)` and `csv.DictWriter(f, fieldnames=...)` handle quoted commas, headers, and newlines reliably (always pass `newline=""` when opening CSV files).',
    ],
    syntax: `import json, io

# Context manager file write/read pattern:
# with open("data.json", "w", encoding="utf-8") as f:
#     json.dump({"course": "Python", "modules": 30}, f, indent=2)

buf = io.StringIO('{"course": "Python", "level": "All"}')
loaded = json.load(buf)
print(loaded["course"], loaded["level"])`,
    stepByStepWorking: [
      '1. `with open(...) as f:` opens an OS file handle and binds it to `f`.',
      '2. Buffered reader/writer decodes/encodes UTF-8 text lines incrementally.',
      '3. When execution leaves the indented `with` block (normally or via exception), Python invokes `f.close()` automatically.',
    ],
    practicalExamples: [
      {
        title: 'JSON Serialization & Deserialization Round-Trip',
        explanation: 'Convert Python dictionaries/lists to formatted JSON strings and back.',
        code: `import json

config = {"app": "LearningHub", "modules": 30, "tags": ["python", "dsa"]}
json_text = json.dumps(config, indent=2)
restored = json.loads(json_text)

print(json_text)
print("Restored module count:", restored["modules"])`,
        expectedOutput: `{
  "app": "LearningHub",
  "modules": 30,
  "tags": [
    "python",
    "dsa"
  ]
}
Restored module count: 30`,
      },
      {
        title: 'Parsing CSV Records Safely with `csv.DictReader`',
        explanation: 'Handle headers and quoted commas cleanly using the standard `csv` module.',
        code: `import csv
import io

csv_data = 'name,role,score\\nAsha,"Backend, Python",94\\nVikram,ML,89'
reader = csv.DictReader(io.StringIO(csv_data))
for row in reader:
    print(f"{row['name']} -> {row['role']} ({row['score']})")`,
        expectedOutput: `Asha -> Backend, Python (94)
Vikram -> ML (89)`,
      },
    ],
    realWorldApplications: [
      'Loading configuration files (`config.json`) and saving application reports.',
      'Importing/exporting user spreadsheets and ML datasets via CSV.',
      'Streaming multi-gigabyte server logs line-by-line with `for line in f:` in constant memory.',
    ],
    completeProgram: {
      title: 'In-Memory File, CSV & JSON Pipeline',
      code: `import csv
import io
import json

# Simulate writing & reading CSV -> aggregating -> JSON output cleanly
csv_buffer = io.StringIO()
writer = csv.DictWriter(csv_buffer, fieldnames=["student", "score"])
writer.writeheader()
writer.writerow({"student": "Neha", "score": 92})
writer.writerow({"student": "Kabir", "score": 85})

csv_buffer.seek(0)
records = [{"student": r["student"], "score": int(r["score"])} for r in csv.DictReader(csv_buffer)]
summary = {"count": len(records), "avg": sum(r["score"] for r in records) / len(records), "records": records}

print(json.dumps(summary, indent=2))`,
      expectedOutput: `{
  "count": 2,
  "avg": 88.5,
  "records": [
    {
      "student": "Neha",
      "score": 92
    },
    {
      "student": "Kabir",
      "score": 85
    }
  ]
}`,
      explanation:
        'Demonstrates `csv.DictWriter` -> `seek(0)` -> `csv.DictReader` -> `json.dumps` conversion cleanly in standard Python without external files.',
    },
    advantages: [
      '`with` context managers guarantee leak-free closing.',
      'Line iteration `for line in f:` streams huge files in `O(1)` RAM.',
      'Built-in `json` and `csv` handle escaping and quoting automatically.',
    ],
    disadvantages: [
      'Opening an existing file with `"w"` immediately erases its contents.',
      'JSON does not support Python `set`, `tuple` (becomes JSON array), or custom classes directly without `default=`.',
    ],
    commonErrors: [
      'Forgetting `encoding="utf-8"` on Windows causing `UnicodeDecodeError`.',
      'Reading a file twice without calling `f.seek(0)` (second `read()` returns `""`).',
      'Parsing CSV with `line.split(",")` which breaks when fields contain commas inside quotes.',
    ],
    bestPractices: [
      'Always use `with open(..., encoding="utf-8") as f:`.',
      'Use `pathlib.Path` for OS-independent file paths.',
      'Use `"a"` or check existence before `"w"` when preserving existing logs.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is `with open(...)` strongly preferred over calling `f = open(...)` and `f.close()` manually?',
        answer:
          'Because `with` runs `f.__exit__()` automatically when leaving the block, ensuring the file descriptor closes even if an exception is thrown halfway through reading or writing.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What is the difference between `json.dump()` and `json.dumps()`?',
        answer:
          '`dump()` serializes JSON directly into a file-like stream object, whereas `dumps()` ("dump string") returns a JSON-formatted `str`.',
      },
    ],
    revisionNotes: [
      'Modes: `"r"` read, `"w"` overwrite, `"a"` append, `"x"` create-only, `"b"` binary.',
      'Always use `with open(..., encoding="utf-8") as f:`.',
      'Use `json.load/dump` for files and `json.loads/dumps` for strings.',
    ],
  },
  {
    moduleId: 'py-oop',
    definition:
      'Object-Oriented Programming (OOP) models software using `class` blueprints and `object` instances—organizing state in instance/class attributes and behavior in instance methods (`self`), class methods (`@classmethod`), and static methods (`@staticmethod`).',
    introduction:
      'As systems grow, loose functions and global dictionaries become hard to track. Classes bundle related data (`balance`, `owner`) and validated operations (`deposit`, `withdraw`) into cohesive units.',
    whyWeUseIt:
      'OOP models real-world entities cleanly, protects invariants in constructors (`__init__`), and powers Django models, Pydantic schemas, SQLAlchemy tables, and PyTorch neural networks.',
    detailedExplanation: [
      'Classes, Objects & `__init__`: `class BankAccount:` defines the blueprint; `acc = BankAccount("Riya", 500)` instantiates an object. `__new__` allocates the object and `__init__(self, ...)` initializes its attributes.',
      '`self` Parameter: Python passes the instance automatically as the first argument to instance methods (`acc.deposit(100)` executes `BankAccount.deposit(acc, 100)`).',
      'Instance vs Class Variables: Instance variables (`self.name`) belong uniquely to each object. Class variables (`interest_rate = 0.05` defined on the class body) are shared across all instances—accessing/rebinding via `self.interest_rate = ...` creates an instance shadow attribute instead of updating the class attribute!',
      'Instance, Class (`@classmethod`), & Static (`@staticmethod`) Methods: Instance methods receive `self`; `@classmethod` receives `cls` (great for alternative constructors like `User.from_dict(d)`); `@staticmethod` receives neither `self` nor `cls` (utility helper namespaced inside the class).',
    ],
    syntax: `class Student:
    school = "Tech Academy"  # class variable

    def __init__(self, name, score):
        self.name = name     # instance variable
        self.score = score

    @classmethod
    def from_string(cls, text):
        name, score = text.split("-")
        return cls(name, int(score))

    @staticmethod
    def is_passing(score):
        return score >= 40`,
    stepByStepWorking: [
      '1. Calling `Student("Asha", 90)` allocates a new instance and runs `__init__(instance, "Asha", 90)`.',
      '2. Attribute lookup `obj.attr` checks `obj.__dict__` first, then `type(obj).__dict__` (class variables), then parent classes.',
      '3. Calling `Student.from_string("Asha-90")` binds `cls` to `Student`, allowing subclasses to return instances of themselves cleanly.',
    ],
    practicalExamples: [
      {
        title: 'Class Variable Counter & `@classmethod` Factory',
        explanation: 'Track total instances created via a class attribute and add an alternate constructor.',
        code: `class Product:
    tax_rate = 0.18
    total_created = 0

    def __init__(self, name, price):
        self.name = name
        self.price = price
        Product.total_created += 1

    def final_price(self):
        return round(self.price * (1 + Product.tax_rate), 2)

    @classmethod
    def from_tuple(cls, pair):
        return cls(pair[0], pair[1])

p1 = Product("Mouse", 500)
p2 = Product.from_tuple(("Keyboard", 1500))
print(p1.final_price(), p2.final_price(), "Count:", Product.total_created)`,
        expectedOutput: `590.0 1770.0 Count: 2`,
      },
      {
        title: '`@staticmethod` Validation Helper',
        explanation: 'Group stateless validation rules neatly inside the domain class.',
        code: `class UserAccount:
    def __init__(self, username):
        if not UserAccount.valid_username(username):
            raise ValueError("Username too short")
        self.username = username

    @staticmethod
    def valid_username(name):
        return isinstance(name, str) and len(name.strip()) >= 3

u = UserAccount("vikram")
print("Created:", u.username, "| Valid 'ab'?", UserAccount.valid_username("ab"))`,
        expectedOutput: `Created: vikram | Valid 'ab'? False`,
      },
    ],
    realWorldApplications: [
      'Database ORM models (Django ORM, SQLAlchemy) using class attributes as columns and `@classmethod` queries.',
      '`from_json()` / `from_csv()` alternate constructors on domain classes.',
      'Encapsulating game entities, shopping carts, and API service clients.',
    ],
    completeProgram: {
      title: 'BankAccount Class with Instance, Class & Static Methods',
      code: `class BankAccount:
    bank_name = "Neon National Bank"

    def __init__(self, owner, balance=0.0):
        self.owner = owner
        self.balance = float(balance)

    def deposit(self, amount):
        if not BankAccount.is_positive(amount):
            raise ValueError("Deposit must be positive")
        self.balance += amount

    @classmethod
    def open_bonus_account(cls, owner):
        return cls(owner, balance=500.0)

    @staticmethod
    def is_positive(value):
        return value > 0

acc = BankAccount.open_bonus_account("Divya")
acc.deposit(250)
print(f"{acc.owner} @ {acc.bank_name}: Balance = {acc.balance:.2f}")`,
      expectedOutput: `Divya @ Neon National Bank: Balance = 750.00`,
      explanation:
        'Unites class variable `bank_name`, instance state `self.balance`, factory `@classmethod`, and `@staticmethod` validator.',
    },
    advantages: [
      'Bundles state + validation together instead of passing raw dicts everywhere.',
      '`@classmethod` factories support clean inheritance.',
      '`__repr__` / `__str__` make debugging objects effortless.',
    ],
    disadvantages: [
      'Using a mutable class variable (like `items = []` on the class body) shares that list accidentally across every instance!',
    ],
    commonErrors: [
      'Forgetting `self` as the first parameter of an instance method (`TypeError: takes 0 positional arguments but 1 was given`).',
      'Declaring a mutable list `tags = []` as a class variable instead of `self.tags = []` inside `__init__`.',
      'Trying to return a value from `__init__` (must return `None`).',
    ],
    bestPractices: [
      'Initialize all per-instance attributes—especially mutable lists/dicts—inside `__init__` on `self`.',
      'Use `@classmethod` for alternate constructors (`from_dict`, `from_json`).',
      'Always implement `__repr__` for helpful debugging logs.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Compare instance methods, `@classmethod`, and `@staticmethod`.',
        answer:
          'Instance methods take `self` and operate on a specific object instance. `@classmethod` takes `cls` and receives the class (useful for factory constructors). `@staticmethod` takes neither `self` nor `cls` and acts like a plain namespaced utility.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What happens if you define `items = []` on the class body instead of inside `__init__`?',
        answer:
          'Every instance shares that single class-level list object, so `obj1.items.append(1)` silently appears inside `obj2.items` too!',
      },
    ],
    revisionNotes: [
      '`__init__(self, ...)` initializes instances; `self` refers to current object.',
      'Mutable attributes belong on `self` inside `__init__`, never on class body.',
      '`@classmethod` uses `cls`; `@staticmethod` uses neither `self` nor `cls`.',
    ],
  },
  {
    moduleId: 'py-oop-principles',
    definition:
      'The Four OOP Pillars in Python—Encapsulation, Inheritance, Polymorphism, and Abstraction—enable extensible, modular object hierarchies backed by method overriding, duck typing, multiple inheritance, and C3 MRO resolution.',
    introduction:
      'Python implements OOP pragmatically: encapsulation uses `_protected` / `__private` conventions & `@property`, polymorphism embraces duck typing, abstraction uses `abc.ABC`, and multiple inheritance is resolved deterministically by MRO.',
    whyWeUseIt:
      'Clean OOP hierarchies let payment processors, notification senders, and ML estimators swap implementations seamlessly without modifying caller code.',
    detailedExplanation: [
      'Encapsulation: Protect internal state using single-underscore `_attr` ("internal convention") or double-underscore `__attr` (name-mangling `_ClassName__attr`) paired with `@property` getters/setters for validation.',
      'Inheritance & Method Overriding: `class Dog(Animal):` inherits attributes and methods; override methods by redefining them and call `super().method()` to extend parent behavior.',
      'Polymorphism & Overloading Alternatives: Python follows Duck Typing ("if it walks like a duck and quacks like a duck..."). Because Python functions overwrite same-named definitions rather than overloading by signature, use default arguments, `*args`, or `@functools.singledispatch` for overloading behavior.',
      'Abstraction (`abc.ABC`): Subclass `ABC` and decorate required methods with `@abstractmethod`—Python blocks instantiating abstract base classes until subclasses implement every abstract method.',
      'Multiple Inheritance & MRO (Method Resolution Order): `class D(B, C):` inherits from multiple parents. Python resolves method lookup left-to-right depth-first via the C3 Linearization algorithm (`D.__mro__` or `D.mro()`), ensuring `super()` visits every shared ancestor once cleanly.',
    ],
    syntax: `from abc import ABC, abstractmethod

class PaymentGateway(ABC):
    @abstractmethod
    def pay(self, amount: float) -> str:
        pass

class UpiGateway(PaymentGateway):
    def pay(self, amount: float) -> str:
        return f"Paid ₹{amount:.2f} via UPI"`,
    stepByStepWorking: [
      '1. Attempting `PaymentGateway()` raises `TypeError` because abstract method `pay` has no concrete implementation.',
      '2. Calling `super().method()` inside a hierarchy walks the next class in `type(self).__mro__`, NOT blindly calling a hardcoded parent!',
      '3. Polymorphic callers invoke `.pay(100)` without checking `isinstance()`, relying on the shared interface.',
    ],
    practicalExamples: [
      {
        title: 'Encapsulation with `@property` + Method Overriding',
        explanation: 'Validate mutations transparently via `@property` without changing caller syntax.',
        code: `class Employee:
    def __init__(self, name, salary):
        self.name = name
        self._salary = salary

    @property
    def salary(self):
        return self._salary

    @salary.setter
    def salary(self, value):
        if value < 0:
            raise ValueError("Salary cannot be negative")
        self._salary = value

emp = Employee("Meera", 75000)
emp.salary = 82000
print(emp.name, emp.salary)`,
        expectedOutput: `Meera 82000`,
      },
      {
        title: 'Multiple Inheritance Diamond & MRO Inspection',
        explanation: 'Observe how `super()` cooperates cleanly across a diamond hierarchy via C3 MRO.',
        code: `class A:
    def trace(self):
        return ["A"]

class B(A):
    def trace(self):
        return ["B"] + super().trace()

class C(A):
    def trace(self):
        return ["C"] + super().trace()

class D(B, C):
    def trace(self):
        return ["D"] + super().trace()

print("MRO:", [cls.__name__ for cls in D.__mro__[:4]])
print("Call order:", " -> ".join(D().trace()))`,
        expectedOutput: `MRO: ['D', 'B', 'C', 'A']
Call order: D -> B -> C -> A`,
      },
    ],
    realWorldApplications: [
      'Django Class-Based Views using multiple inheritance mixins (`LoginRequiredMixin, ListView`).',
      'Plugin/driver architectures enforced via `abc.ABC` contracts.',
      'Polymorphic exporters (`CsvExporter`, `JsonExporter`, `PdfExporter`) sharing `.export(data)`.',
    ],
    completeProgram: {
      title: 'Polymorphic Notification Engine with ABC & Mixin MRO',
      code: `from abc import ABC, abstractmethod

class Notifier(ABC):
    @abstractmethod
    def send(self, recipient, msg):
        pass

class TimestampMixin:
    def format_msg(self, msg):
        return f"[2026-UTC] {msg}"

class EmailNotifier(TimestampMixin, Notifier):
    def send(self, recipient, msg):
        return f"EMAIL -> {recipient}: {self.format_msg(msg)}"

class SmsNotifier(TimestampMixin, Notifier):
    def send(self, recipient, msg):
        return f"SMS   -> {recipient}: {self.format_msg(msg)}"

channels = [EmailNotifier(), SmsNotifier()]
for ch in channels:
    print(ch.send("arjun@dev.io", "Build passed!"))`,
      expectedOutput: `EMAIL -> arjun@dev.io: [2026-UTC] Build passed!
SMS   -> arjun@dev.io: [2026-UTC] Build passed!`,
      explanation:
        'Combines `abc.ABC` abstraction, multiple inheritance via `TimestampMixin`, method overriding, and polymorphic dispatch.',
    },
    advantages: [
      '`@property` adds validation later without breaking callers using `obj.attr`.',
      'C3 MRO makes multiple inheritance safe when all classes use `super()`.',
      'Duck typing avoids rigid boilerplate when mocking in tests.',
    ],
    disadvantages: [
      'Deep inheritance trees create tight coupling—prefer Composition ("has-a") when classes don’t share a strict "is-a" hierarchy.',
    ],
    commonErrors: [
      'Calling `Parent.method(self)` directly instead of `super().method()` breaks cooperative multiple inheritance (calls base twice!).',
      'Trying to define two `def add(...)` methods expecting Java-style overloading—the second silently overwrites the first.',
      'Expecting `__secret` to be truly unhackable security (it only name-mangles to `_Class__secret`).',
    ],
    bestPractices: [
      'Prefer composition (`engine = Engine()`) over deep multi-level inheritance.',
      'Always use `super()` in overridden methods (`__init__`, etc.).',
      'Use `abc.ABC` + `@abstractmethod` to document required interfaces clearly.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What is MRO in Python and which algorithm computes it?',
        answer:
          'Method Resolution Order (MRO) is the deterministic sequence of classes Python searches when resolving an attribute or `super()` call in inheritance, computed using the C3 Linearization algorithm (`ClassName.__mro__`).',
      },
      {
        difficulty: 'Intermediate',
        question: 'Does Python support method overloading like Java? How do you achieve it?',
        answer:
          'Not natively by parameter signature—redefining a method replaces the previous one. Instead use default arguments, `*args`/`**kwargs`, or `@functools.singledispatch`.',
      },
    ],
    revisionNotes: [
      'Encapsulation: `_protected`, `__mangled`, `@property`.',
      'Abstraction: `abc.ABC` + `@abstractmethod`.',
      'Polymorphism: Duck typing + overriding; MRO uses C3 linearization.',
    ],
  },
  {
    moduleId: 'py-iterators-generators',
    definition:
      'Iterators implement the iterator protocol (`__iter__` and `__next__`), while Generators (`yield` functions and `(x for x in ...)` expressions) create lazy, memory-efficient iterators automatically without boilerplate.',
    introduction:
      'Loading 10 million log rows into a `list` consumes gigabytes of RAM upfront. Python’s iteration protocol computes ONE element on demand at a time—meaning streaming gigabytes or even infinite sequences uses constant `O(1)` memory.',
    whyWeUseIt:
      'Generators keep memory flat on huge datasets, compose cleanly into data pipelines, and pause/resume execution state effortlessly.',
    detailedExplanation: [
      'Iterable vs Iterator: An *Iterable* (`list`, `str`, `dict`, `range`) implements `__iter__()` returning an *Iterator*. An *Iterator* implements both `__iter__()` (returns `self`) and `__next__()` (returns next item or raises `StopIteration`).',
      'Manual Protocol (`iter()` & `next()`): `for x in obj:` calls `it = iter(obj)` and loops `next(it)` until `StopIteration` is caught internally.',
      'Generator Functions (`yield`): Any function containing `yield` returns a generator object instead of running immediately! Each `next()` resumes from right after the previous `yield`, preserving local variables until returning/exiting raises `StopIteration`.',
      'Generator Expressions (`(x*x for x in range(1000))`): Identical syntax to list comprehensions with parentheses `()` instead of `[]`—computes lazily in `O(1)` space and can be passed directly into `sum(...)` or `any(...)`.',
    ],
    syntax: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

gen = countdown(3)
print(next(gen), next(gen), list(gen))  # 3 2 [1]

total = sum(x * x for x in range(1, 5)) # generator expression
print("Sum of squares:", total)`,
    stepByStepWorking: [
      '1. Calling `gen = countdown(3)` creates a suspended stack frame without running line 1 yet.',
      '2. First `next(gen)` runs until `yield n`, returns `3`, and freezes the frame state (`n = 3`).',
      '3. Next `next(gen)` resumes right after `yield n`, decrements `n -= 1`, and yields `2`.',
      '4. Once the loop ends, Python automatically raises `StopIteration`.',
    ],
    practicalExamples: [
      {
        title: 'Custom Class Iterator (`__iter__` + `__next__`)',
        explanation: 'Implement the iterator protocol manually to see how `for` loops work under the hood.',
        code: `class StepRange:
    def __init__(self, start, end, step=1):
        self.curr = start
        self.end = end
        self.step = step

    def __iter__(self):
        return self

    def __next__(self):
        if self.curr >= self.end:
            raise StopIteration
        val = self.curr
        self.curr += self.step
        return val

print(list(StepRange(2, 11, 3)))`,
        expectedOutput: `[2, 5, 8]`,
      },
      {
        title: 'Infinite Fibonacci Generator with `yield`',
        explanation: 'Generate unbounded streams lazily and stop whenever the consumer chooses.',
        code: `def fib_stream():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

stream = fib_stream()
first_seven = [next(stream) for _ in range(7)]
print("Fibonacci:", first_seven)`,
        expectedOutput: `Fibonacci: [0, 1, 1, 2, 3, 5, 8]`,
      },
    ],
    realWorldApplications: [
      'Streaming large CSV/log/database cursors (`yield row`) in `O(1)` memory.',
      'PyTorch/TensorFlow data loaders yielding mini-batches lazily during training.',
      'Paginated REST API crawlers yielding items across pages automatically.',
    ],
    completeProgram: {
      title: 'Lazy Log-Filter Generator Pipeline',
      code: `def log_source():
    lines = [
        "INFO Server started",
        "ERROR Timeout on DB",
        "INFO Healthcheck OK",
        "ERROR Disk threshold 90%",
    ]
    for line in lines:
        yield line

def errors_only(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line.replace("ERROR ", "")

pipeline = (f"[ALERT] {msg.upper()}" for msg in errors_only(log_source()))
for alert in pipeline:
    print(alert)`,
      expectedOutput: `[ALERT] TIMEOUT ON DB
[ALERT] DISK THRESHOLD 90%`,
      explanation:
        'Chains a generator function source, a filtering generator, and a generator expression—processing every line lazily one item at a time.',
    },
    advantages: [
      'Dramatically smaller RAM usage than constructing intermediate lists.',
      'Supports infinite sequences and composable streaming pipelines.',
      '`yield` eliminates verbose `__iter__` / `__next__` class boilerplate.',
    ],
    disadvantages: [
      'Generators are single-pass (exhausted after one full loop) and cannot be indexed (`gen[0]`) or measured with `len(gen)`.',
    ],
    commonErrors: [
      'Looping over the same generator variable twice and getting empty output on the second loop!',
      'Using `list_comp = [x for x in huge]` when `sum(x for x in huge)` didn’t need a list in RAM.',
      'Forgetting `yield from sub_gen()` when delegating nested generators.',
    ],
    bestPractices: [
      'Pass generator expressions directly to `sum()`, `any()`, `all()`, `min()`, `max()` without outer brackets.',
      'Use `itertools.islice()` to slice generators cleanly without materializing them.',
      'Use `yield from` to delegate cleanly to sub-generators.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'What is the difference between `return` and `yield` in a Python function?',
        answer:
          '`return` terminates the function permanently and sends back one value. `yield` pauses the function, yields a value to the caller, preserves all local state, and resumes from that exact point on the next `next()` call.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Every iterator is an iterable, but is every iterable an iterator?',
        answer:
          'No! A `list` is an iterable (`iter(lst)` returns a `list_iterator`), NOT an iterator itself (`next([1, 2])` raises `TypeError`). An iterator implements both `__iter__` and `__next__`.',
      },
    ],
    revisionNotes: [
      'Iterator protocol = `__iter__()` + `__next__()` (raises `StopIteration`).',
      'Generators (`yield` or `(x for x in ...)`) compute lazily in `O(1)` memory.',
      'Generators are single-use unless recreated.',
    ],
  },
  {
    moduleId: 'py-regex',
    definition:
      'Regular Expressions (`re` module) provide a declarative pattern language for searching, validating, extracting capture groups, splitting, and substituting structured text patterns.',
    introduction:
      'When plain `str.find()` isn’t enough—like validating email/phone formats, extracting dates from unstructured text, or redacting secrets in logs—the built-in `re` module solves complex parsing in a single compiled pattern.',
    whyWeUseIt:
      'Regex replaces dozens of brittle nested string loops with concise, battle-tested pattern matching and group extraction.',
    detailedExplanation: [
      'Always Use Raw Strings (`r"..."`): Prefix regex patterns with `r"..."` (`r"\\d+"`) so Python does not interpret `\\n` or `\\b` before the regex engine sees them!',
      'Key `re` Functions: `re.match()` checks ONLY the start of the string (`fullmatch()` checks the entire string—best for validation!); `re.search()` finds the FIRST match anywhere; `re.findall()` returns ALL non-overlapping matches as a list; `re.sub(pat, repl, text)` replaces matches.',
      'Core Tokens & Quantifiers: `\\d` digit, `\\w` word char, `\\s` whitespace, `.` any char except newline, `^` start, `$` end, `+` (1+), `*` (0+), `?` (0 or 1, or non-greedy quantifier `+?`), `{m,n}` repeat range, `[a-z]` char class, `(...)` capture group.',
      'Compiled Patterns (`re.compile`): Pre-compile patterns reused inside loops or request handlers (`EMAIL_RE = re.compile(...)`) for cleaner flags (`re.IGNORECASE`) and speed.',
    ],
    syntax: `import re

pattern = re.compile(r"(\\d{4})-(\\d{2})-(\\d{2})")
m = pattern.search("Released on 2026-04-15 in Python")
if m:
    print("Full:", m.group(0), "| Year:", m.group(1), "| Month:", m.group(2))`,
    stepByStepWorking: [
      '1. `re.compile(r"...")` parses regex tokens into an internal NFA state-machine bytecode.',
      '2. `search()` scans left-to-right until the earliest position where the pattern succeeds, returning a `Match` object or `None`.',
      '3. Capture groups `(...)` store matched substrings accessible via `m.group(1)`, `m.groups()`, or named `(?P<name>...)`.',
    ],
    practicalExamples: [
      {
        title: '`re.match` vs `re.search` vs `re.fullmatch` & `re.findall`',
        explanation: 'Compare prefix matching, anywhere search, strict validation, and bulk extraction.',
        code: `import re

text = "Order #104 costs ₹450 and Order #209 costs ₹1299."
print("search:", re.search(r"#(\\d+)", text).group(1))
print("findall:", re.findall(r"#(\\d+)", text))
print("fullmatch '9876543210':", bool(re.fullmatch(r"\\d{10}", "9876543210")))`,
        expectedOutput: `search: 104
findall: ['104', '209']
fullmatch '9876543210': True`,
      },
      {
        title: 'Sanitizing & Masking Sensitive Data with `re.sub`',
        explanation: 'Mask phone digits cleanly using capture groups or callbacks.',
        code: `import re

log = "Call 9876543210 or 9123456789 for support"
masked = re.sub(r"\\b\\d{6}(\\d{4})\\b", r"******\\1", log)
print(masked)`,
        expectedOutput: `Call ******3210 or ******6789 for support`,
      },
    ],
    realWorldApplications: [
      'Form/API validation (SKUs, postal codes, usernames, semantic versions).',
      'Redacting credit cards, tokens, and PII in server audit logs.',
      'Extracting structured metrics from raw HTML, Markdown, or CLI output.',
    ],
    completeProgram: {
      title: 'Log Parser & Email Domain Extractor',
      code: `import re

LINE_RE = re.compile(r"^(INFO|WARN|ERROR)\\s+\\[(\\d{4}-\\d{2}-\\d{2})\\]\\s+user=([\\w.+-]+@[\\w.-]+\\.\\w+)$")
logs = [
    "INFO [2026-04-12] user=asha.dev@example.com",
    "ERROR [2026-04-13] user=invalid-email",
    "WARN [2026-04-14] user=rahul99@company.org",
]

for entry in logs:
    match = LINE_RE.fullmatch(entry)
    if match:
        level, day, email = match.groups()
        print(f"VALID   -> level={level}, date={day}, email={email}")
    else:
        print(f"INVALID -> {entry}")`,
      expectedOutput: `VALID   -> level=INFO, date=2026-04-12, email=asha.dev@example.com
INVALID -> ERROR [2026-04-13] user=invalid-email
VALID   -> level=WARN, date=2026-04-14, email=rahul99@company.org`,
      explanation:
        'Pre-compiles a strict regex with named structure groups to validate and unpack formatted server log records cleanly.',
    },
    advantages: [
      'Expresses complex validation rules in compact, standardized notation.',
      'Named groups `(?P<year>\\d{4})` make extractions self-documenting.',
    ],
    disadvantages: [
      'Greedy catastrophic backtracking (`(a+)+`) on malicious inputs can cause ReDoS slowdowns—avoid ambiguous nested quantifiers!',
      'Using regex where `json.loads()` or an HTML parser fits better creates fragile code.',
    ],
    commonErrors: [
      'Forgetting the `r` raw string prefix (`"\\b"` gets interpreted as ASCII backspace instead of word boundary!).',
      'Using `re.match()` thinking it validates the whole string (`re.match(r"\\d+", "123abc")` MATCHES `"123"`! Use `re.fullmatch()`!).',
      'Always check `if m is not None:` before calling `m.group(...)` (`AttributeError: NoneType`).',
    ],
    bestPractices: [
      'Always use raw strings `r"..."` for every regex pattern.',
      'Use `re.fullmatch()` for input validation instead of `re.match()`.',
      'Pre-compile frequently used patterns with `re.compile()`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Compare `re.match()`, `re.search()`, and `re.fullmatch()`.',
        answer:
          '`match()` only checks at index 0; `search()` scans for the first match anywhere; `fullmatch()` requires the entire string from start to end to match the pattern.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What is greedy vs lazy matching (`.*` vs `.*?`)?',
        answer:
          'Greedy `.*` matches as many characters as possible before backtracking; lazy `.*?` matches as few characters as possible (`"<.*?>"` matches just `"<b>"` inside `"<b>hi</b>"`).',
      },
    ],
    revisionNotes: [
      'Always prefix patterns with raw string `r"..."`.',
      '`re.fullmatch()` validates entire strings; `re.findall()` extracts all matches.',
      'Tokens: `\\d` digit, `\\w` word, `\\s` space, `\\b` word boundary, `+?` lazy.',
    ],
  },
];
