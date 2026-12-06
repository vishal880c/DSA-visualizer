import type {
  PythonInterviewCategoryId,
  PythonInterviewEntry,
} from '../../types/python';

export const PYTHON_INTERVIEW_CATEGORIES: Array<{
  id: PythonInterviewCategoryId;
  label: string;
}> = [
  { id: 'python-basics', label: 'Python Basics' },
  { id: 'data-types', label: 'Data Types' },
  { id: 'strings-collections', label: 'Strings & Collections' },
  { id: 'functions', label: 'Functions' },
  { id: 'oop', label: 'OOP' },
  { id: 'exception-handling', label: 'Exception Handling' },
  { id: 'file-handling', label: 'File Handling' },
  { id: 'decorators-generators', label: 'Decorators & Generators' },
  { id: 'multithreading', label: 'Multithreading' },
  { id: 'memory-management', label: 'Memory Management' },
  { id: 'django-flask', label: 'Django & Flask' },
  { id: 'fastapi', label: 'FastAPI' },
  { id: 'database-integration', label: 'Database Integration' },
];

export const PYTHON_INTERVIEW_BANK: PythonInterviewEntry[] = [
  // 1. Python Basics
  {
    id: 'pyi-basics-1',
    category: 'python-basics',
    difficulty: 'Easy',
    question: 'Is Python compiled or interpreted? Explain what actually happens under the hood.',
    answer:
      'CPython is both compiled and interpreted: source `.py` files are first compiled into platform-independent bytecode (`.pyc` inside `__pycache__`), and then the Python Virtual Machine (PVM) interprets that bytecode instruction by instruction.',
    codeSnippet: `import dis

def add(a, b):
    return a + b

print(add(3, 5))
dis.dis(add)`,
    followUpTip: 'Mention `.pyc` caching so reviewers know Python avoids re-parsing unchanged imported modules.',
  },
  {
    id: 'pyi-basics-2',
    category: 'python-basics',
    difficulty: 'Easy',
    question: 'What is `if __name__ == "__main__":` and why is it standard in Python scripts?',
    answer:
      'Every module sets `__name__`. When a script runs directly, `__name__` is `"__main__"`; when imported by another file, `__name__` is the module name. Guarding entry-point calls prevents test or CLI code from executing unexpectedly on import.',
    codeSnippet: `def greet(name):
    return f"Hello, {name}"

if __name__ == "__main__":
    print(greet("Vishal"))`,
    followUpTip: 'Point out that multiprocessing on Windows/macOS (`spawn`) fails with infinite recursion if worker spawning lacks this guard.',
  },
  {
    id: 'pyi-basics-3',
    category: 'python-basics',
    difficulty: 'Medium',
    question: 'Difference between `==` and `is` in Python?',
    answer:
      '`==` checks value equality by invoking `__eq__`. `is` checks object identity (`id(a) == id(b)`), meaning both names point to the exact same object in memory. Always use `is None` or `is not None` for singleton checks.',
    codeSnippet: `a = [1, 2, 3]
b = [1, 2, 3]
print("a == b:", a == b)
print("a is b:", a is b)
x = None
print("x is None:", x is None)`,
    followUpTip: 'Warn about CPython small-integer interning (`-5` to `256`), which makes `256 is 256` True as an implementation quirk—never rely on `is` for numbers.',
  },

  // 2. Data Types
  {
    id: 'pyi-dt-1',
    category: 'data-types',
    difficulty: 'Easy',
    question: 'What does "dynamically and strongly typed" mean for Python?',
    answer:
      'Dynamically typed means type checking happens at runtime and variables can be rebound to objects of different types. Strongly typed means Python refuses implicit unsafe mixing such as `"5" + 2`, raising `TypeError` instead of silently coercing.',
    codeSnippet: `val = 10
print(type(val).__name__)
val = "ten"
print(type(val).__name__)
try:
    print("5" + 2)
except TypeError as err:
    print("Caught:", err)`,
    followUpTip: 'Contrast with JavaScript (`"5" + 2 -> "52"`), which is dynamically and weakly typed.',
  },
  {
    id: 'pyi-dt-2',
    category: 'data-types',
    difficulty: 'Medium',
    question: 'Why does `0.1 + 0.2 == 0.3` evaluate to `False`, and how do you handle currency accurately?',
    answer:
      'Python `float` uses IEEE-754 binary64 floating point, where `0.1` and `0.2` have non-terminating binary expansions. Use `math.isclose()` for scientific comparisons and `decimal.Decimal` (passed as strings) for financial math.',
    codeSnippet: `import math
from decimal import Decimal

print("float ==:", 0.1 + 0.2 == 0.3)
print("isclose:", math.isclose(0.1 + 0.2, 0.3))
print("Decimal:", Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))`,
    followUpTip: 'Always initialize `Decimal("0.1")` from a string rather than a float like `Decimal(0.1)`.',
  },
  {
    id: 'pyi-dt-3',
    category: 'data-types',
    difficulty: 'Medium',
    question: 'How does Python `bool` relate to `int`, and why does `True + True == 2` work?',
    answer:
      '`bool` is a subclass of `int` (`issubclass(bool, int)` is `True`), where `True == 1` and `False == 0`. That makes idioms like `sum(x > 0 for x in nums)` work cleanly without extra casting.',
    codeSnippet: `nums = [-2, 4, 7, 0, 9]
positives = sum(x > 0 for x in nums)
print("issubclass:", issubclass(bool, int))
print("True + True:", True + True)
print("positives:", positives)`,
    followUpTip: 'Mention `isinstance(True, int)` is `True`, so check `bool` before `int` when dispatching by type.',
  },

  // 3. Strings & Collections
  {
    id: 'pyi-sc-1',
    category: 'strings-collections',
    difficulty: 'Easy',
    question: 'List vs Tuple vs Set vs Dictionary — how do you choose the right collection?',
    answer:
      '`list` is ordered and mutable for dynamic sequences; `tuple` is ordered and immutable (and hashable if elements are hashable); `set` stores unique hashable items with O(1) average lookup; `dict` maps hashable keys to values preserving insertion order since Python 3.7.',
    codeSnippet: `lst = [1, 2, 2]
tup = (1, 2)
st = {1, 2, 2}
mp = {"lang": "Python", "ver": 3}
print(lst, tup, st, mp)`,
    followUpTip: 'Highlight that a `tuple` is cheaper in memory than a `list` and can serve as a dictionary key or set element.',
  },
  {
    id: 'pyi-sc-2',
    category: 'strings-collections',
    difficulty: 'Medium',
    question: 'Why are strings immutable in Python, and why is `"".join(parts)` faster than `+=` in loops?',
    answer:
      'String immutability allows safe dictionary key hashing, thread safety, and literal caching. Concatenating in a loop with `+=` may allocate repeated intermediate copies (`O(n^2)` worst case), whereas `"".join()` calculates total length once and copies in `O(n)`.',
    codeSnippet: `words = ["Python", "makes", "strings", "clean"]
sentence = " ".join(words)
print(sentence)
print("Reversed slice:", sentence[::-1])`,
    followUpTip: 'Note that CPython optimizes simple local `s += x` cases, yet `join()` remains portable and guarantees linear time.',
  },
  {
    id: 'pyi-sc-3',
    category: 'strings-collections',
    difficulty: 'Hard',
    question: 'How does Python dictionary hashing handle key lookup and ordering?',
    answer:
      'Python `dict` uses a compact hash table (two arrays: dense `indices` and ordered `entries`) introduced in Python 3.6/3.7. Lookup hashes the key in O(1) average time, masks bits into `indices`, checks equality, and iterates `entries` sequentially for insertion order.',
    codeSnippet: `d = {"a": 1, "b": 2, "c": 3}
d.pop("b")
d["b"] = 20
print(list(d.items()))`,
    followUpTip: 'Remind interviewers that keys must be hashable (`__hash__` and `__eq__`), so lists and dicts cannot be keys directly.',
  },

  // 4. Functions
  {
    id: 'pyi-fn-1',
    category: 'functions',
    difficulty: 'Easy',
    question: 'What is the Mutable Default Argument trap and how do you fix it?',
    answer:
      'Default parameter values are evaluated ONCE when `def` executes, not on each function call. Using a mutable object like `items=[]` shares the same list across calls. Fix it by defaulting to `None` and creating a fresh list inside the function.',
    codeSnippet: `def append_safe(item, target=None):
    if target is None:
        target = []
    target.append(item)
    return target

print(append_safe("a"))
print(append_safe("b"))`,
    followUpTip: 'This is one of the top 5 screening questions in Python backend interviews.',
  },
  {
    id: 'pyi-fn-2',
    category: 'functions',
    difficulty: 'Medium',
    question: 'How do `*args` and `**kwargs` work, and what is the LEGB scope rule?',
    answer:
      '`*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dict. Python resolves variable names using **LEGB**: Local -> Enclosing (closure) -> Global (module) -> Built-in.',
    codeSnippet: `def log_event(level, *args, **kwargs):
    print(level, "args=", args, "meta=", kwargs)

log_event("INFO", "user_login", "ok", user="vishal", code=200)`,
    followUpTip: 'Mention `global` and `nonlocal` for rebinding outer names, while preferring return values over globals.',
  },
  {
    id: 'pyi-fn-3',
    category: 'functions',
    difficulty: 'Medium',
    question: 'What is the recursion depth limit in Python, and why does Python lack tail-call optimization?',
    answer:
      'By default `sys.getrecursionlimit()` is 1000 frames to prevent C stack overflow. Guido van Rossum intentionally omitted tail-call optimization to preserve readable stack tracebacks, so deep recursive algorithms should be converted to iterative loops or explicit stacks.',
    codeSnippet: `import sys
from functools import lru_cache

print("Default recursion limit:", sys.getrecursionlimit())

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print("fib(25):", fib(25))`,
    followUpTip: 'Mention `@functools.lru_cache` / `@cache` for memoizing overlapping subproblems cleanly.',
  },

  // 5. OOP
  {
    id: 'pyi-oop-1',
    category: 'oop',
    difficulty: 'Easy',
    question: 'Explain `@classmethod`, `@staticmethod`, and regular instance methods.',
    answer:
      'Instance methods receive `self` and operate on instance state. `@classmethod` receives `cls` and is commonly used for alternative constructors (factory methods). `@staticmethod` receives neither `self` nor `cls` and groups related utility helpers inside the class namespace.',
    codeSnippet: `class User:
    def __init__(self, name, role):
        self.name = name
        self.role = role

    @classmethod
    def from_csv(cls, row):
        name, role = row.split(",")
        return cls(name.strip(), role.strip())

    @staticmethod
    def is_valid_role(role):
        return role in {"admin", "student"}

u = User.from_csv("Asha, student")
print(u.name, u.role, User.is_valid_role(u.role))`,
    followUpTip: 'Highlight that `@classmethod` honors subclasses cleanly when used as a factory constructor.',
  },
  {
    id: 'pyi-oop-2',
    category: 'oop',
    difficulty: 'Medium',
    question: 'How does Python handle Multiple Inheritance and MRO (Method Resolution Order)?',
    answer:
      'Python computes a deterministic linear search order across inheritance graphs using the **C3 Linearization** algorithm. You inspect it via `ClassName.mro()`, and `super()` delegates to the next class in that linearized MRO chain—critical for avoiding duplicate calls in diamond inheritance.',
    codeSnippet: `class Base:
    def run(self):
        return ["Base"]

class A(Base):
    def run(self):
        return ["A"] + super().run()

class B(Base):
    def run(self):
        return ["B"] + super().run()

class C(A, B):
    def run(self):
        return ["C"] + super().run()

print("MRO:", [c.__name__ for c in C.mro()])
print("Order:", C().run())`,
    followUpTip: 'Explain why cooperative `super()` ensures `Base.run()` executes exactly once instead of twice.',
  },
  {
    id: 'pyi-oop-3',
    category: 'oop',
    difficulty: 'Medium',
    question: 'Difference between `__new__` and `__init__`, and `__str__` vs `__repr__`?',
    answer:
      '`__new__` allocates and returns the new instance before initialization (used for immutable subclasses or singletons); `__init__` configures attributes on the already created instance. `__repr__` targets unambiguous developer debugging, whereas `__str__` formats friendly display output.',
    codeSnippet: `class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __repr__(self):
        return f"Point(x={self.x}, y={self.y})"
    def __str__(self):
        return f"({self.x}, {self.y})"

p = Point(3, 4)
print("str:", str(p), "| repr:", repr(p))`,
    followUpTip: 'If you implement only one dunder string method, implement `__repr__`—`str()` falls back to `__repr__`.',
  },

  // 6. Exception Handling
  {
    id: 'pyi-exc-1',
    category: 'exception-handling',
    difficulty: 'Easy',
    question: 'What role do `else` and `finally` play in a Python `try / except` block?',
    answer:
      '`else` runs ONLY if the `try` block completed without raising an exception—keeping success logic out of overly broad `try` clauses. `finally` ALWAYS runs whether an exception occurred, was caught, or `return` was executed, ideal for cleanup.',
    codeSnippet: `def divide(a, b):
    try:
        res = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
    else:
        print("Success:", res)
    finally:
        print("Cleanup executed")

divide(10, 2)`,
    followUpTip: 'Using `else` avoids accidentally catching exceptions raised by post-success handling code.',
  },
  {
    id: 'pyi-exc-2',
    category: 'exception-handling',
    difficulty: 'Medium',
    question: 'How do you preserve exception context when re-raising or wrapping an error (`raise` vs `raise ... from ...`)?',
    answer:
      'Bare `raise` inside an `except` block re-raises the original exception with its exact traceback intact. `raise DomainError("...") from err` explicitly chains the lower-level cause in `__cause__` for clean root-cause diagnostics.',
    codeSnippet: `class ConfigError(Exception):
    pass

try:
    try:
        int("bad")
    except ValueError as err:
        raise ConfigError("Invalid port configuration") from err
except ConfigError as outer:
    print(outer, "| cause:", type(outer.__cause__).__name__)`,
    followUpTip: 'Mention `raise ... from None` when intentionally hiding sensitive internal implementation tracebacks.',
  },
  {
    id: 'pyi-exc-3',
    category: 'exception-handling',
    difficulty: 'Easy',
    question: 'Why is bare `except:` considered an anti-pattern?',
    answer:
      'Bare `except:` inherits from `BaseException`, meaning it silently swallows `KeyboardInterrupt`, `SystemExit`, and `MemoryError`, making programs unkillable and hiding genuine bugs. Catch specific exceptions or at minimum `except Exception as err:`.',
    codeSnippet: `try:
    int("abc")
except ValueError as err:
    print("Handled specific ValueError:", err)`,
    followUpTip: 'Note the hierarchy: `BaseException` -> `Exception` -> `ValueError`/`KeyError`/`OSError`.',
  },

  // 7. File Handling
  {
    id: 'pyi-file-1',
    category: 'file-handling',
    difficulty: 'Easy',
    question: 'Why should you open files with `with open(...)` instead of calling `open()` and `close()` manually?',
    answer:
      '`with open(...)` uses the context manager protocol (`__enter__` / `__exit__`), guaranteeing the OS file descriptor flushes and closes deterministically even if an exception interrupts processing mid-read.',
    codeSnippet: `import io

# Simulating context-managed buffered reading cleanly
buf = io.StringIO("line1\\nline2\\nline3")
with buf as f:
    lines = [line.strip() for line in f]
print(lines)`,
    followUpTip: 'Always pass `encoding="utf-8"` when reading text files so Windows CP1252 defaults do not corrupt Unicode.',
  },
  {
    id: 'pyi-file-2',
    category: 'file-handling',
    difficulty: 'Medium',
    question: 'How do you process a 10 GB log file in Python without running out of RAM?',
    answer:
      'Never call `.read()` or `.readlines()`, which load the entire file into memory. Iterate directly over the file object (`for line in f:`) or build a generator pipeline, which streams lazily one line buffer at a time in `O(1)` memory.',
    codeSnippet: `import io

stream = io.StringIO("ERROR disk full\\nINFO ok\\nERROR timeout\\n")
errors = (line.strip() for line in stream if line.startswith("ERROR"))
for err in errors:
    print("Alert:", err)`,
    followUpTip: 'Mention `json` vs `ijson` (streaming JSON) or `csv.DictReader` for huge structured datasets.',
  },
  {
    id: 'pyi-file-3',
    category: 'file-handling',
    difficulty: 'Medium',
    question: 'Difference between `json.load`/`json.loads` and `json.dump`/`json.dumps`?',
    answer:
      'Functions without `s` read from or write to file-like streams (`load`, `dump`). Functions ending in `s` ("string") deserialize from or serialize to Python `str` values (`loads`, `dumps`).',
    codeSnippet: `import json

payload = {"course": "Python", "modules": 30}
text = json.dumps(payload, indent=2)
restored = json.loads(text)
print(restored["modules"])`,
    followUpTip: 'Highlight `default=str` or custom encoders when serializing `datetime` or `Decimal` objects.',
  },

  // 8. Decorators & Generators
  {
    id: 'pyi-dg-1',
    category: 'decorators-generators',
    difficulty: 'Medium',
    question: 'What is a decorator and why should you apply `@functools.wraps(fn)`?',
    answer:
      'A decorator is a callable that accepts a function (or class), wraps it with extra cross-cutting behavior (auth, timing, caching, logging) via closures, and returns the wrapper. `@functools.wraps(fn)` copies `__name__`, `__doc__`, and type annotations so introspection and test runners keep working.',
    codeSnippet: `from functools import wraps

def trace(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"Calling {fn.__name__}")
        return fn(*args, **kwargs)
    return wrapper

@trace
def square(n):
    """Return n squared."""
    return n * n

print(square(6), "| name:", square.__name__)`,
    followUpTip: 'Be ready to write a parameterized decorator (3 nested levels: factory -> decorator -> wrapper).',
  },
  {
    id: 'pyi-dg-2',
    category: 'decorators-generators',
    difficulty: 'Medium',
    question: 'How does `yield` differ from `return`, and how do generators save memory?',
    answer:
      '`return` terminates a function and discards local state. `yield` suspends execution, saves local variables and the instruction pointer inside a generator frame, and resumes on the next `next()` call—producing sequences lazily one element at a time.',
    codeSnippet: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(5)))`,
    followUpTip: 'Explain list comprehension `[x*x for x in range(10**7)]` vs generator expression `(x*x for x in range(10**7))`.',
  },
  {
    id: 'pyi-dg-3',
    category: 'decorators-generators',
    difficulty: 'Hard',
    question: 'What does `yield from` achieve in nested generators?',
    answer:
      '`yield from subgen` cleanly delegates iteration directly to an inner iterable or sub-generator without writing manual `for item in subgen: yield item` loops, and also forwards `.send()` and `.throw()` signals transparently.',
    codeSnippet: `def chain_all(*iterables):
    for it in iterables:
        yield from it

print(list(chain_all([1, 2], (3, 4), range(5, 7))))`,
    followUpTip: 'Historically `yield from` also enabled pre-`async/await` coroutines before Python 3.5 introduced native `async def`.',
  },

  // 9. Multithreading
  {
    id: 'pyi-mt-1',
    category: 'multithreading',
    difficulty: 'Medium',
    question: 'What is the Global Interpreter Lock (GIL), and when is Python multithreading still useful?',
    answer:
      'In CPython, the GIL is a mutex allowing only one thread to execute Python bytecode at a time to protect reference-counting memory internals. Multithreading excels at **I/O-bound** workloads (HTTP calls, database queries, disk reads) because threads release the GIL while waiting on OS sockets, whereas **CPU-bound** work should use `multiprocessing` or C extensions.',
    codeSnippet: `from concurrent.futures import ThreadPoolExecutor

def task(x):
    return x * x

with ThreadPoolExecutor(max_workers=3) as pool:
    print(list(pool.map(task, [2, 4, 6])))`,
    followUpTip: 'Mention Python 3.13+ experimental free-threaded builds (`--disable-gil` / PEP 703) as modern context.',
  },
  {
    id: 'pyi-mt-2',
    category: 'multithreading',
    difficulty: 'Medium',
    question: 'Why does the GIL NOT make operations like `counter += 1` thread-safe?',
    answer:
      '`counter += 1` compiles to multiple bytecode instructions (`LOAD_GLOBAL`, `LOAD_CONST`, `BINARY_OP`, `STORE_GLOBAL`). The interpreter can switch threads between bytecode steps, causing lost updates. Always protect shared mutable state with `threading.Lock` or queues.',
    codeSnippet: `import threading

lock = threading.Lock()
count = 0

def bump():
    global count
    for _ in range(1000):
        with lock:
            count += 1

threads = [threading.Thread(target=bump) for _ in range(4)]
for t in threads: t.start()
for t in threads: t.join()
print("Safe count:", count)`,
    followUpTip: 'Remind them that `queue.Queue` is already internally synchronized for producer-consumer patterns.',
  },
  {
    id: 'pyi-mt-3',
    category: 'multithreading',
    difficulty: 'Hard',
    question: 'Compare `threading`, `multiprocessing`, and `asyncio` for concurrency architecture.',
    answer:
      '`threading` uses OS threads sharing memory (best for blocking I/O libraries); `asyncio` uses single-threaded cooperative event loops with thousands of lightweight coroutines (best for high-concurrency network servers); `multiprocessing` spawns isolated processes bypassing the GIL (best for CPU-heavy compute).',
    codeSnippet: `import asyncio

async def fetch(n):
    await asyncio.sleep(0.01)
    return n * 10

async def main():
    res = await asyncio.gather(fetch(1), fetch(2), fetch(3))
    print(res)

asyncio.run(main())`,
    followUpTip: 'Emphasize avoiding blocking calls like `time.sleep()` or `requests.get()` inside `async def` functions.',
  },

  // 10. Memory Management
  {
    id: 'pyi-mem-1',
    category: 'memory-management',
    difficulty: 'Medium',
    question: 'How does Python reclaim memory — reference counting plus cyclic garbage collection?',
    answer:
      'Every Python object maintains a `ob_refcnt` counter. When references drop to zero, CPython frees the object immediately. Because mutual reference cycles (`a.ref = b; b.ref = a`) never reach zero refcount, the `gc` module periodically runs a generational mark-and-sweep collector (generations 0, 1, 2) to break cycles.',
    codeSnippet: `import sys, gc

obj = [1, 2, 3]
print("Refcount (includes getrefcount arg):", sys.getrefcount(obj))
print("GC thresholds:", gc.get_threshold())`,
    followUpTip: 'Mention `weakref` when caches or observer registries need references that do not prevent garbage collection.',
  },
  {
    id: 'pyi-mem-2',
    category: 'memory-management',
    difficulty: 'Easy',
    question: 'Explain the difference between `copy.copy()` (shallow) and `copy.deepcopy()` (deep).',
    answer:
      'Shallow copy creates a new outer container whose elements point to the exact same nested objects as the original. `deepcopy()` recursively clones every nested mutable object so edits to inner lists/dicts remain completely isolated.',
    codeSnippet: `import copy

orig = [[1, 2], [3, 4]]
shallow = copy.copy(orig)
deep = copy.deepcopy(orig)

orig[0].append(99)
print("orig:", orig)
print("shallow:", shallow)
print("deep:", deep)`,
    followUpTip: 'Note that `lst[:]` and `list(lst)` perform shallow copies.',
  },
  {
    id: 'pyi-mem-3',
    category: 'memory-management',
    difficulty: 'Hard',
    question: 'What does `__slots__` do on a Python class, and when is it worth adding?',
    answer:
      'By default every Python instance allocates a dynamic `__dict__` hash table for attributes. Defining `__slots__ = ("x", "y")` replaces `__dict__` with fixed per-slot pointers in the instance struct—cutting RAM by 40–60% for millions of small objects and preventing accidental attribute typos.',
    codeSnippet: `class CompactPoint:
    __slots__ = ("x", "y")
    def __init__(self, x, y):
        self.x, self.y = x, y

p = CompactPoint(10, 20)
print(p.x, p.y, "has __dict__:", hasattr(p, "__dict__"))`,
    followUpTip: 'Also works cleanly with `@dataclass(slots=True)` in Python 3.10+.',
  },

  // 11. Django & Flask
  {
    id: 'pyi-df-1',
    category: 'django-flask',
    difficulty: 'Easy',
    question: 'How do Django and Flask differ in philosophy and typical project fit?',
    answer:
      'Django is a "batteries-included" full-stack framework (ORM, migrations, Admin UI, auth, CSRF protection, MVT architecture) suited for rapid structured web apps. Flask is a lightweight WSGI microframework giving minimal routing and Jinja2 templating so teams compose SQLAlchemy, auth, and extensions freely.',
    codeSnippet: `# Minimal Flask-style route signature pattern
routes = {}

def route(path):
    def decorator(fn):
        routes[path] = fn
        return fn
    return decorator

@route("/health")
def health():
    return {"status": "ok"}

print(routes["/health"]())`,
    followUpTip: 'Note both run synchronously over WSGI (Gunicorn/Waitress), though Django now supports async views over ASGI too.',
  },
  {
    id: 'pyi-df-2',
    category: 'django-flask',
    difficulty: 'Medium',
    question: 'What is the N+1 Query Problem in Django ORM and how do you solve it?',
    answer:
      'Fetching 100 `Order` rows and looping `order.customer.name` triggers 1 initial query plus 100 lazy queries for each customer. Fix foreign-key / one-to-one joins with `select_related("customer")` (SQL `JOIN`) and many-to-many / reverse relations with `prefetch_related("items")` (2 bulk queries joined in Python).',
    codeSnippet: `# Django ORM optimization pattern (conceptual reference):
# Slow (N+1 queries):
# orders = Order.objects.all()
# names = [o.customer.name for o in orders]
# Fast (1 SQL JOIN query):
# orders = Order.objects.select_related("customer").all()
print("Use select_related for FK/O2O and prefetch_related for M2M")`,
    followUpTip: 'Mention verifying query counts in tests using `django-debug-toolbar` or `assertNumQueries()`.',
  },
  {
    id: 'pyi-df-3',
    category: 'django-flask',
    difficulty: 'Medium',
    question: 'What are Flask Blueprints and Application Factory patterns?',
    answer:
      'Blueprints split routes, templates, and static handlers into modular features (`auth_bp`, `orders_bp`). An Application Factory (`create_app(config_name)`) constructs the Flask instance per test/env run instead of a global module singleton, preventing circular imports and easing unit tests.',
    codeSnippet: `def create_app(env="prod"):
    config = {"ENV": env, "DEBUG": env == "dev"}
    return {"app_ready": True, "config": config}

print(create_app("dev"))`,
    followUpTip: 'Explain Flask Application Context (`current_app`) vs Request Context (`request`, `g`).',
  },

  // 12. FastAPI
  {
    id: 'pyi-fa-1',
    category: 'fastapi',
    difficulty: 'Easy',
    question: 'Why has FastAPI become a go-to framework for modern Python APIs?',
    answer:
      'FastAPI combines Starlette (ASGI async networking) and Pydantic (type-hint-driven validation/serialization) to deliver high throughput, zero-boilerplate request parsing, dependency injection via `Depends()`, and automatic OpenAPI / Swagger UI documentation straight from Python types.',
    codeSnippet: `# FastAPI endpoint & Pydantic schema blueprint:
from dataclasses import dataclass

@dataclass
class ItemIn:
    name: str
    price: float

def create_item(item: ItemIn) -> dict:
    return {"created": item.name, "tax_price": round(item.price * 1.18, 2)}

print(create_item(ItemIn("Keyboard", 49.99)))`,
    followUpTip: 'Always specify response schemas (`response_model`) so sensitive fields like password hashes never leak.',
  },
  {
    id: 'pyi-fa-2',
    category: 'fastapi',
    difficulty: 'Hard',
    question: 'What happens in FastAPI if you declare `async def` and call a blocking synchronous DB driver inside it?',
    answer:
      'A blocking call inside an `async def` endpoint stalls the entire ASGI event loop thread so NO other concurrent request progresses. Use async drivers (`asyncpg`, `httpx.AsyncClient`), OR declare the route as normal `def` so FastAPI automatically offloads it to an external AnyIO thread pool.',
    codeSnippet: `import asyncio

async def non_blocking_io():
    await asyncio.sleep(0.01)
    return "event-loop stayed responsive"

print(asyncio.run(non_blocking_io()))`,
    followUpTip: 'Interviewers love candidates who know `async def` vs `def` dispatch semantics in FastAPI.',
  },
  {
    id: 'pyi-fa-3',
    category: 'fastapi',
    difficulty: 'Medium',
    question: 'How does Dependency Injection (`Depends`) improve FastAPI codebases?',
    answer:
      '`Depends()` lets endpoints declare shared requirements—DB sessions with `yield` cleanup, JWT current-user decoding, pagination params, or rate limiters—once and override them cleanly via `app.dependency_overrides` during pytest runs.',
    codeSnippet: `# Simulating FastAPI generator dependency lifecycle
def get_db_session():
    session = {"connected": True}
    try:
        yield session
    finally:
        session["connected"] = False

gen = get_db_session()
db = next(gen)
print("During request:", db)
try:
    next(gen)
except StopIteration:
    print("After teardown:", db)`,
    followUpTip: 'Highlight yield dependencies cleanly closing sessions even when HTTP exceptions are raised.',
  },

  // 13. Database Integration
  {
    id: 'pyi-db-1',
    category: 'database-integration',
    difficulty: 'Easy',
    question: 'Why must parameterized placeholders (`?` or `%s`) ALWAYS replace string interpolation in SQL queries?',
    answer:
      'F-strings or `%` formatting concatenate user strings directly into SQL syntax, opening critical SQL injection vulnerabilities (`\' OR \'1\'=\'1`). Parameterized queries transmit SQL text and bound values separately so database engines treat inputs strictly as data.',
    codeSnippet: `import sqlite3

with sqlite3.connect(":memory:") as conn:
    conn.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)")
    conn.execute("INSERT INTO users (name) VALUES (?)", ("Asha",))
    row = conn.execute("SELECT id, name FROM users WHERE name = ?", ("Asha",)).fetchone()
    print("Safe row:", row)`,
    followUpTip: 'Remember SQLite uses `?`, whereas `psycopg` / `mysql-connector` use `%s`.',
  },
  {
    id: 'pyi-db-2',
    category: 'database-integration',
    difficulty: 'Medium',
    question: 'How do transactions and `with conn:` behave in Python DB-API 2.0 (`sqlite3` / `psycopg`)?',
    answer:
      'In `sqlite3`, using `with conn:` starts a transaction block that commits automatically on normal exit and rolls back automatically if an exception occurs. Remember `with conn:` does NOT close the connection object itself—call `conn.close()` or `contextlib.closing()`.',
    codeSnippet: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE acct (id INT, bal INT)")
conn.execute("INSERT INTO acct VALUES (1, 100), (2, 50)")
conn.commit()

try:
    with conn:
        conn.execute("UPDATE acct SET bal = bal - 30 WHERE id = 1")
        raise RuntimeError("Simulated mid-transfer failure")
except RuntimeError:
    pass

print("Balances preserved:", conn.execute("SELECT * FROM acct").fetchall())
conn.close()`,
    followUpTip: 'That nuance ("`with sqlite3.connect()` commits/rolls back, does NOT close") often trips up experienced developers.',
  },
  {
    id: 'pyi-db-3',
    category: 'database-integration',
    difficulty: 'Medium',
    question: 'Connection pooling vs opening a fresh database connection per HTTP request — why does pooling matter?',
    answer:
      'Establishing TCP + TLS + authentication handshakes per API request costs tens of milliseconds and quickly exhausts database `max_connections`. Connection pools (e.g., SQLAlchemy `QueuePool` or `psycopg_pool`) keep warm connections ready for reuse and bound concurrency safely.',
    codeSnippet: `class SimplePool:
    def __init__(self, size):
        self._idle = [f"conn-{i}" for i in range(size)]
    def acquire(self):
        return self._idle.pop() if self._idle else None
    def release(self, c):
        self._idle.append(c)

pool = SimplePool(2)
c = pool.acquire()
print("Borrowed:", c)
pool.release(c)
print("Pool size after release:", len(pool._idle))`,
    followUpTip: 'Mention `pool_pre_ping=True` in SQLAlchemy to detect dropped idle connections gracefully.',
  },
];
