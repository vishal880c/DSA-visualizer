import type { PythonPracticeProblem } from '../../types/python';

export const INTERMEDIATE_PYTHON_PROBLEMS: PythonPracticeProblem[] = [
  // Module 11: py-functions
  {
    id: 'py-fn-p1',
    moduleId: 'py-functions',
    tier: 'beginner',
    title: 'Sum Arbitrary Arguments with `*args`',
    problemStatement: 'Write `sum_above(threshold, *nums)` returning the sum of numbers strictly greater than `threshold`.',
    solutionCode: `def sum_above(threshold, *nums):
    return sum(n for n in nums if n > threshold)

print(sum_above(10, 5, 12, 20, 8, 15))`,
    explanation: 'Captures any count of positional arguments in `*nums` tuple and filters cleanly.',
    expectedOutput: `47`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-fn-p2',
    moduleId: 'py-functions',
    tier: 'intermediate',
    title: 'Flatten Arbitrarily Nested Lists Recursively',
    problemStatement: 'Flatten `[1, [2, [3, 4], 5], [6]]` into `[1, 2, 3, 4, 5, 6]`.',
    solutionCode: `def flatten(items):
    out = []
    for item in items:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out

print(flatten([1, [2, [3, 4], 5], [6]]))`,
    explanation: 'Recursively extends results whenever an element is a `list`, stopping at scalar leaves.',
    expectedOutput: `[1, 2, 3, 4, 5, 6]`,
    timeComplexity: 'O(n total items)',
    spaceComplexity: 'O(d depth + n)',
  },
  {
    id: 'py-fn-p3',
    moduleId: 'py-functions',
    tier: 'advanced',
    title: 'Compute Power `x^n` via Binary Exponentiation',
    problemStatement: 'Compute `2^10` recursively in `O(log n)` time using divide-and-conquer.',
    solutionCode: `def fast_pow(base, exp):
    if exp == 0:
        return 1
    half = fast_pow(base, exp // 2)
    return half * half if exp % 2 == 0 else half * half * base

print("2^10 =", fast_pow(2, 10))`,
    explanation: 'Halves the exponent at every recursive call rather than multiplying `n` times.',
    expectedOutput: `2^10 = 1024`,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(log n)',
  },

  // Module 12: py-advanced-functions
  {
    id: 'py-afn-p1',
    moduleId: 'py-advanced-functions',
    tier: 'beginner',
    title: 'Sort Tuples by Second Key Using `lambda`',
    problemStatement: 'Sort `[("Math", 88), ("DSA", 96), ("OS", 91)]` in descending score order.',
    solutionCode: `grades = [("Math", 88), ("DSA", 96), ("OS", 91)]
ranked = sorted(grades, key=lambda item: item[1], reverse=True)
print(ranked)`,
    explanation: '`key=lambda item: item[1]` tells Timsort to compare scores cleanly without mutating original list.',
    expectedOutput: `[('DSA', 96), ('OS', 91), ('Math', 88)]`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-afn-p2',
    moduleId: 'py-advanced-functions',
    tier: 'intermediate',
    title: 'Build a Retry Decorator with Max Attempts',
    problemStatement: 'Write `@retry(times=3)` that retries a flaky function until it succeeds or exhausts attempts.',
    solutionCode: `from functools import wraps

def retry(times=3):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ValueError:
                    if attempt == times:
                        raise
        return wrapper
    return decorator

state = {"tries": 0}

@retry(times=3)
def flaky():
    state["tries"] += 1
    if state["tries"] < 2:
        raise ValueError("Transient glitch")
    return "Success!"

print(flaky(), "after", state["tries"], "attempts")`,
    explanation: 'Three-level parameterized decorator wrapping transient errors cleanly.',
    expectedOutput: `Success! after 2 attempts`,
    timeComplexity: 'O(attempts)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-afn-p3',
    moduleId: 'py-advanced-functions',
    tier: 'advanced',
    title: 'Custom Memoize Closure Decorator',
    problemStatement: 'Implement a `@memoize` decorator caching function outputs by argument tuple.',
    solutionCode: `from functools import wraps

def memoize(fn):
    cache = {}
    @wraps(fn)
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    return wrapper

@memoize
def climb_stairs(n):
    return n if n <= 2 else climb_stairs(n - 1) + climb_stairs(n - 2)

print("Ways for n=10:", climb_stairs(10))`,
    explanation: 'Closure captures a private `cache` dict turning `O(2^n)` recursion into `O(n)`.',
    expectedOutput: `Ways for n=10: 89`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },

  // Module 13: py-modules-packages
  {
    id: 'py-mod-p1',
    moduleId: 'py-modules-packages',
    tier: 'beginner',
    title: 'Top-K Frequent Words with `collections.Counter`',
    problemStatement: 'Find the top 2 most common tags in `["api", "py", "sql", "py", "api", "py"]`.',
    solutionCode: `from collections import Counter

tags = ["api", "py", "sql", "py", "api", "py"]
print(Counter(tags).most_common(2))`,
    explanation: '`Counter.most_common(k)` uses a heap or sort internally to return top frequencies cleanly.',
    expectedOutput: `[('py', 3), ('api', 2)]`,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(u unique tags)',
  },
  {
    id: 'py-mod-p2',
    moduleId: 'py-modules-packages',
    tier: 'intermediate',
    title: 'Running Prefix Totals Using `itertools.accumulate`',
    problemStatement: 'Compute prefix sums of `[3, 1, 4, 2]` using `itertools.accumulate`.',
    solutionCode: `from itertools import accumulate

nums = [3, 1, 4, 2]
print("Prefix sums:", list(accumulate(nums)))`,
    explanation: 'Standard-library `itertools.accumulate` computes cumulative totals lazily in `O(n)`.',
    expectedOutput: `Prefix sums: [3, 4, 8, 10]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-mod-p3',
    moduleId: 'py-modules-packages',
    tier: 'advanced',
    title: 'Build OS-Safe Nested Paths with `pathlib.PurePosixPath`',
    problemStatement: 'Extract stem, suffix, and parent folder from `"src/services/user_sync.py"` using `pathlib`.',
    solutionCode: `from pathlib import PurePosixPath

p = PurePosixPath("src/services/user_sync.py")
print(f"Parent={p.parent} | Stem={p.stem} | Suffix={p.suffix}")`,
    explanation: '`pathlib` eliminates brittle manual string splitting on `/` or `\\`.',
    expectedOutput: `Parent=src/services | Stem=user_sync | Suffix=.py`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 14: py-exceptions
  {
    id: 'py-exc-p1',
    moduleId: 'py-exceptions',
    tier: 'beginner',
    title: 'Safe Integer List Parser',
    problemStatement: 'Convert `["10", "bad", "25", "3.5", "40"]` keeping only valid integers and skipping invalid tokens.',
    solutionCode: `tokens = ["10", "bad", "25", "3.5", "40"]
parsed = []
for tok in tokens:
    try:
        parsed.append(int(tok))
    except ValueError:
        continue
print("Valid ints:", parsed)`,
    explanation: 'Catches `ValueError` specifically without hiding unrelated bugs.',
    expectedOutput: `Valid ints: [10, 25, 40]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-exc-p2',
    moduleId: 'py-exceptions',
    tier: 'intermediate',
    title: 'Custom Age Validation Exception',
    problemStatement: 'Raise `InvalidAgeError` for ages outside `0..120` and catch it with helpful context.',
    solutionCode: `class InvalidAgeError(Exception):
    pass

def register_age(age):
    if not (0 <= age <= 120):
        raise InvalidAgeError(f"Age {age} out of valid range")
    return f"Age {age} accepted"

for val in (22, -3):
    try:
        print(register_age(val))
    except InvalidAgeError as err:
        print("Error:", err)`,
    explanation: 'Custom exceptions make validation failures self-explanatory to callers.',
    expectedOutput: `Age 22 accepted
Error: Age -3 out of valid range`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-exc-p3',
    moduleId: 'py-exceptions',
    tier: 'advanced',
    title: 'Exception Chaining with `raise ... from`',
    problemStatement: 'Wrap a low-level `KeyError` into a domain `ConfigMissingError` preserving original cause.',
    solutionCode: `class ConfigMissingError(Exception):
    pass

def get_port(cfg):
    try:
        return int(cfg["PORT"])
    except KeyError as exc:
        raise ConfigMissingError("PORT setting missing") from exc

try:
    get_port({})
except ConfigMissingError as err:
    print(err, "| Cause:", type(err.__cause__).__name__)`,
    explanation: '`raise X from Y` preserves `__cause__` for clean root-cause debugging.',
    expectedOutput: `PORT setting missing | Cause: KeyError`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 15: py-file-handling
  {
    id: 'py-file-p1',
    moduleId: 'py-file-handling',
    tier: 'beginner',
    title: 'Count Lines & Words from Text Stream',
    problemStatement: 'Count lines and total words in a multi-line file buffer using a `with` block.',
    solutionCode: `import io

text = "Python is expressive\\nFiles need context managers\\nClean exit!"
with io.StringIO(text) as f:
    lines = f.readlines()

words = sum(len(line.split()) for line in lines)
print(f"Lines={len(lines)}, Words={words}")`,
    explanation: 'Reads lines cleanly inside a `with` context manager and totals tokenized words.',
    expectedOutput: `Lines=3, Words=9`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-file-p2',
    moduleId: 'py-file-handling',
    tier: 'intermediate',
    title: 'Filter Active Users from JSON Array',
    problemStatement: 'Parse a JSON array of user objects and return active usernames sorted alphabetically.',
    solutionCode: `import json

raw = '[{"name":"Zara","active":true},{"name":"Bob","active":false},{"name":"Aman","active":true}]'
users = json.loads(raw)
active = sorted(u["name"] for u in users if u["active"])
print("Active:", active)`,
    explanation: 'Deserializes JSON with `json.loads` and extracts filtered sorted usernames.',
    expectedOutput: `Active: ['Aman', 'Zara']`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-file-p3',
    moduleId: 'py-file-handling',
    tier: 'advanced',
    title: 'Compute Category Sums from CSV Data',
    problemStatement: 'Aggregate total expenses per category from CSV rows using `csv.DictReader`.',
    solutionCode: `import csv, io
from collections import defaultdict

csv_txt = "category,amount\\nFood,250\\nTravel,600\\nFood,150"
totals = defaultdict(int)
with io.StringIO(csv_txt) as f:
    for row in csv.DictReader(f):
        totals[row["category"]] += int(row["amount"])

print(dict(totals))`,
    explanation: 'Streams CSV rows incrementally without loading unnecessary extra arrays.',
    expectedOutput: `{'Food': 400, 'Travel': 600}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(categories)',
  },

  // Module 16: py-oop
  {
    id: 'py-oop-p1',
    moduleId: 'py-oop',
    tier: 'beginner',
    title: 'Rectangle Area & Perimeter Class',
    problemStatement: 'Build a `Rectangle` class with `area()` and `perimeter()` methods.',
    solutionCode: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

r = Rectangle(5, 3)
print(f"Area={r.area()}, Perimeter={r.perimeter()}")`,
    explanation: 'Encapsulates dimensions in `self` and computes geometry cleanly via instance methods.',
    expectedOutput: `Area=15, Perimeter=16`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-oop-p2',
    moduleId: 'py-oop',
    tier: 'intermediate',
    title: 'Shopping Cart with Independent Instance State',
    problemStatement: 'Create a `Cart` class ensuring two carts never accidentally share the same item list.',
    solutionCode: `class Cart:
    def __init__(self, owner):
        self.owner = owner
        self.items = []

    def add(self, name, price):
        self.items.append((name, price))

    def total(self):
        return sum(p for _, p in self.items)

c1, c2 = Cart("Asha"), Cart("Dev")
c1.add("Mouse", 799)
c2.add("Book", 399)
print(c1.owner, c1.total(), "|", c2.owner, c2.total())`,
    explanation: 'Initializing `self.items = []` inside `__init__` guarantees isolated list instances.',
    expectedOutput: `Asha 799 | Dev 399`,
    timeComplexity: 'O(n items)',
    spaceComplexity: 'O(n items)',
  },
  {
    id: 'py-oop-p3',
    moduleId: 'py-oop',
    tier: 'advanced',
    title: 'LRU Cache Capacity Tracking Class',
    problemStatement: 'Build a clean `LRUCache(capacity)` supporting `O(1)` `get` and `put` via `OrderedDict`.',
    solutionCode: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.cache = OrderedDict()

    def get(self, key):
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key, val):
        self.cache[key] = val
        self.cache.move_to_end(key)
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)

lru = LRUCache(2)
lru.put(1, 10); lru.put(2, 20); lru.get(1); lru.put(3, 30)
print("get(2):", lru.get(2), "| get(1):", lru.get(1), "| get(3):", lru.get(3))`,
    explanation: '`OrderedDict.move_to_end()` + `popitem(last=False)` achieves true `O(1)` LRU eviction.',
    expectedOutput: `get(2): -1 | get(1): 10 | get(3): 30`,
    timeComplexity: 'O(1) per op',
    spaceComplexity: 'O(capacity)',
  },

  // Module 17: py-oop-principles
  {
    id: 'py-oop2-p1',
    moduleId: 'py-oop-principles',
    tier: 'beginner',
    title: 'Shape Polymorphism Overriding `area()`',
    problemStatement: 'Create subclasses `Circle` and `Square` overriding `area()` cleanly.',
    solutionCode: `import math

class Shape:
    def area(self):
        raise NotImplementedError

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return round(math.pi * self.r * self.r, 2)

class Square(Shape):
    def __init__(self, s):
        self.s = s
    def area(self):
        return self.s * self.s

print([s.area() for s in (Circle(3), Square(4))])`,
    explanation: 'Calls `.area()` polymorphically across heterogeneous shape objects.',
    expectedOutput: `[28.27, 16]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-oop2-p2',
    moduleId: 'py-oop-principles',
    tier: 'intermediate',
    title: 'Encapsulated Temperature Converter with `@property`',
    problemStatement: 'Store Celsius safely (rejecting < -273.15) while exposing dynamic `fahrenheit` property.',
    solutionCode: `class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("Below absolute zero!")
        self._c = value

    @property
    def fahrenheit(self):
        return round(self._c * 9 / 5 + 32, 1)

t = Temperature(25)
print(t.celsius, "C =", t.fahrenheit, "F")`,
    explanation: 'Validates assignment in setter and computes Fahrenheit on demand without redundant stored state.',
    expectedOutput: `25 C = 77.0 F`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-oop2-p3',
    moduleId: 'py-oop-principles',
    tier: 'advanced',
    title: 'Abstract Repository Pattern Using `abc.ABC`',
    problemStatement: 'Define an abstract `Storage` contract and implement `MemoryStorage` adhering strictly to it.',
    solutionCode: `from abc import ABC, abstractmethod

class Storage(ABC):
    @abstractmethod
    def save(self, key, val): pass
    @abstractmethod
    def load(self, key): pass

class MemoryStorage(Storage):
    def __init__(self):
        self._db = {}
    def save(self, key, val):
        self._db[key] = val
    def load(self, key):
        return self._db.get(key)

store = MemoryStorage()
store.save("token", "abc-123")
print("Loaded:", store.load("token"))`,
    explanation: '`abc.ABC` prevents incomplete subclasses from being instantiated without required methods.',
    expectedOutput: `Loaded: abc-123`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(n)',
  },

  // Module 18: py-iterators-generators
  {
    id: 'py-gen-p1',
    moduleId: 'py-iterators-generators',
    tier: 'beginner',
    title: 'Even Number Generator Function',
    problemStatement: 'Write a generator `even_upto(n)` yielding even numbers from `0` up to `n`.',
    solutionCode: `def even_upto(n):
    for i in range(0, n + 1, 2):
        yield i

print(list(even_upto(10)))`,
    explanation: 'Yields even integers lazily one at a time in `O(1)` memory.',
    expectedOutput: `[0, 2, 4, 6, 8, 10]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) streaming',
  },
  {
    id: 'py-gen-p2',
    moduleId: 'py-iterators-generators',
    tier: 'intermediate',
    title: 'Chunked Batch Generator',
    problemStatement: 'Write `chunked(seq, size)` yielding fixed-size batches from `[1, 2, 3, 4, 5, 6, 7]` in chunks of 3.',
    solutionCode: `def chunked(seq, size):
    for i in range(0, len(seq), size):
        yield seq[i:i + size]

print(list(chunked([1, 2, 3, 4, 5, 6, 7], 3)))`,
    explanation: 'Slices consecutive chunks lazily, handy for paginated DB inserts or API batches.',
    expectedOutput: `[[1, 2, 3], [4, 5, 6], [7]]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(size)',
  },
  {
    id: 'py-gen-p3',
    moduleId: 'py-iterators-generators',
    tier: 'advanced',
    title: 'Recursive Generator with `yield from`',
    problemStatement: 'Stream leaves of nested tuples/lists lazily using `yield from`.',
    solutionCode: `def iter_leaves(tree):
    for node in tree:
        if isinstance(node, (list, tuple)):
            yield from iter_leaves(node)
        else:
            yield node

print(list(iter_leaves([1, (2, [3, 4]), 5])))`,
    explanation: '`yield from` delegates sub-generator iteration cleanly without nested `for` loops.',
    expectedOutput: `[1, 2, 3, 4, 5]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(depth)',
  },

  // Module 19: py-regex
  {
    id: 'py-re-p1',
    moduleId: 'py-regex',
    tier: 'beginner',
    title: 'Extract All Hashtags from Post Text',
    problemStatement: 'Extract hashtags cleanly from `"Learning #Python and #FastAPI in #2026!"`.',
    solutionCode: `import re

post = "Learning #Python and #FastAPI in #2026!"
tags = re.findall(r"#(\\w+)", post)
print("Hashtags:", tags)`,
    explanation: 'Capture group `(\\w+)` extracts tag text without the `#` symbol cleanly.',
    expectedOutput: `Hashtags: ['Python', 'FastAPI', '2026']`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k matches)',
  },
  {
    id: 'py-re-p2',
    moduleId: 'py-regex',
    tier: 'intermediate',
    title: 'Validate Strong Password Pattern',
    problemStatement: 'Check password rules: >=8 chars, >=1 uppercase, >=1 lowercase, >=1 digit using lookaheads.',
    solutionCode: `import re

STRONG_PW = re.compile(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$")
for pw in ("weak123", "Python99", "OnlyLowercase9"):
    print(f"{pw:<15} -> {bool(STRONG_PW.fullmatch(pw))}")`,
    explanation: 'Positive lookaheads `(?=...)` verify multiple independent constraints anywhere in the string.',
    expectedOutput: `weak123         -> False
Python99        -> True
OnlyLowercase9  -> True`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-re-p3',
    moduleId: 'py-regex',
    tier: 'advanced',
    title: 'Convert camelCase to snake_case via `re.sub`',
    problemStatement: 'Convert `"getUserProfileById"` to `"get_user_profile_by_id"`.',
    solutionCode: `import re

def camel_to_snake(name):
    s1 = re.sub(r"(.)([A-Z][a-z]+)", r"\\1_\\2", name)
    return re.sub(r"([a-z0-9])([A-Z])", r"\\1_\\2", s1).lower()

print(camel_to_snake("getUserProfileById"))`,
    explanation: 'Inserts underscores cleanly between lowercase/digit transitions into uppercase boundaries.',
    expectedOutput: `get_user_profile_by_id`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
];
