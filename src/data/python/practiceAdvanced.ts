import type { PythonPracticeProblem } from '../../types/python';

export const ADVANCED_PYTHON_PROBLEMS: PythonPracticeProblem[] = [
  // Module 20: py-advanced-python
  {
    id: 'py-adv-p1',
    moduleId: 'py-advanced-python',
    tier: 'beginner',
    title: 'Callable Counter Class (`__call__`)',
    problemStatement: 'Implement a `Multiplier` class whose instances can be called directly like functions (`double(7)`).',
    solutionCode: `class Multiplier:
    def __init__(self, factor):
        self.factor = factor

    def __call__(self, value):
        return value * self.factor

triple = Multiplier(3)
print("callable?", callable(triple), "| result:", triple(9))`,
    explanation: 'Defining `__call__` lets stateful instances behave seamlessly like functions.',
    expectedOutput: `callable? True | result: 27`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-adv-p2',
    moduleId: 'py-advanced-python',
    tier: 'intermediate',
    title: 'Timed Block Context Manager (`@contextmanager`)',
    problemStatement: 'Write a context manager tracking elapsed milliseconds of a code block.',
    solutionCode: `import time
from contextlib import contextmanager

@contextmanager
def measure(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        ms = (time.perf_counter() - start) * 1000
        print(f"{label} finished (>=0 ms: {ms >= 0})")

with measure("SumLoop"):
    total = sum(range(10000))`,
    explanation: 'Uses `try / yield / finally` so elapsed metrics print even if an exception fires.',
    expectedOutput: `SumLoop finished (>=0 ms: True)`,
    timeComplexity: 'O(1) wrapper',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-adv-p3',
    moduleId: 'py-advanced-python',
    tier: 'advanced',
    title: 'Auto-Register Plugins via `__init_subclass__`',
    problemStatement: 'Automatically register every subclass of `Exporter` into a lookup registry dictionary.',
    solutionCode: `class Exporter:
    registry = {}

    def __init_subclass__(cls, fmt=None, **kwargs):
        super().__init_subclass__(**kwargs)
        if fmt:
            Exporter.registry[fmt] = cls

class JsonExporter(Exporter, fmt="json"):
    pass

class CsvExporter(Exporter, fmt="csv"):
    pass

print("Registered formats:", sorted(Exporter.registry.keys()))`,
    explanation: '`__init_subclass__` eliminates metaclass boilerplate for clean plugin auto-registration.',
    expectedOutput: `Registered formats: ['csv', 'json']`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(plugins)',
  },

  // Module 21: py-concurrency
  {
    id: 'py-conc-p1',
    moduleId: 'py-concurrency',
    tier: 'beginner',
    title: 'Parallel Map with `ThreadPoolExecutor`',
    problemStatement: 'Square `[2, 4, 6, 8]` concurrently using a thread pool of 2 workers.',
    solutionCode: `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor(max_workers=2) as pool:
    res = list(pool.map(lambda x: x * x, [2, 4, 6, 8]))
print("Results:", res)`,
    explanation: '`pool.map` preserves input ordering across parallel worker threads cleanly.',
    expectedOutput: `Results: [4, 16, 36, 64]`,
    timeComplexity: 'O(n / workers)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-conc-p2',
    moduleId: 'py-concurrency',
    tier: 'intermediate',
    title: 'Producer-Consumer Pipeline with `queue.Queue`',
    problemStatement: 'Pass work items safely from a producer thread to a consumer thread using `queue.Queue`.',
    solutionCode: `import queue
import threading

q = queue.Queue()
results = []

def producer():
    for x in [10, 20, 30]:
        q.put(x)
    q.put(None)  # sentinel

def consumer():
    while True:
        item = q.get()
        if item is None:
            break
        results.append(item * 2)
        q.task_done()

t1 = threading.Thread(target=producer)
t2 = threading.Thread(target=consumer)
t1.start(); t2.start()
t1.join(); t2.join()
print("Consumed:", results)`,
    explanation: '`queue.Queue` handles locking and blocking synchronization internally without manual mutexes.',
    expectedOutput: `Consumed: [20, 40, 60]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-conc-p3',
    moduleId: 'py-concurrency',
    tier: 'advanced',
    title: 'Avoid Deadlock via Consistent Lock Ordering',
    problemStatement: 'Transfer money safely between two Account objects by always acquiring locks in ascending `id` order.',
    solutionCode: `import threading

class Account:
    def __init__(self, aid, bal):
        self.id = aid
        self.bal = bal
        self.lock = threading.Lock()

def safe_transfer(a1, a2, amt):
    first, second = (a1, a2) if a1.id < a2.id else (a2, a1)
    with first.lock:
        with second.lock:
            if a1.bal >= amt:
                a1.bal -= amt
                a2.bal += amt

acc1, acc2 = Account(1, 500), Account(2, 300)
safe_transfer(acc2, acc1, 100)
print(f"Balances: A1={acc1.bal}, A2={acc2.bal}")`,
    explanation: 'Canonical lock ordering prevents AB/BA circular wait deadlocks completely.',
    expectedOutput: `Balances: A1=600, A2=200`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 22: py-async
  {
    id: 'py-async-p1',
    moduleId: 'py-async',
    tier: 'beginner',
    title: 'Run Coroutines Concurrently with `asyncio.gather`',
    problemStatement: 'Await two async tasks returning `"A"` and `"B"` concurrently.',
    solutionCode: `import asyncio

async def job(name):
    await asyncio.sleep(0.01)
    return name

async def main():
    out = await asyncio.gather(job("A"), job("B"))
    print(out)

asyncio.run(main())`,
    explanation: '`asyncio.gather` executes awaitables concurrently on one event loop and returns ordered list.',
    expectedOutput: `['A', 'B']`,
    timeComplexity: 'O(max delay)',
    spaceComplexity: 'O(tasks)',
  },
  {
    id: 'py-async-p2',
    moduleId: 'py-async',
    tier: 'intermediate',
    title: 'Timeout Protection via `asyncio.wait_for`',
    problemStatement: 'Abort a slow coroutine gracefully after `0.02` seconds catching `asyncio.TimeoutError`.',
    solutionCode: `import asyncio

async def slow_op():
    await asyncio.sleep(0.5)
    return "Finished"

async def main():
    try:
        await asyncio.wait_for(slow_op(), timeout=0.02)
    except asyncio.TimeoutError:
        print("Safely timed out slow task!")

asyncio.run(main())`,
    explanation: '`asyncio.wait_for` cancels slow coroutines cleanly once timeout expires.',
    expectedOutput: `Safely timed out slow task!`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-async-p3',
    moduleId: 'py-async',
    tier: 'advanced',
    title: 'Async Producer-Consumer via `asyncio.Queue`',
    problemStatement: 'Coordinate async workers consuming jobs from `asyncio.Queue`.',
    solutionCode: `import asyncio

async def main():
    q = asyncio.Queue()
    for i in (1, 2, 3):
        await q.put(i)
    seen = []
    while not q.empty():
        val = await q.get()
        seen.append(val * 10)
        q.task_done()
    print("Processed:", seen)

asyncio.run(main())`,
    explanation: 'Decouples async producers and consumers cleanly without OS thread locks.',
    expectedOutput: `Processed: [10, 20, 30]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },

  // Module 23: py-memory
  {
    id: 'py-mem-p1',
    moduleId: 'py-memory',
    tier: 'beginner',
    title: 'Clone Nested Config Without Mutating Source',
    problemStatement: 'Deep-copy `{"db": {"hosts": ["h1"]}}` and append `"h2"` safely to the clone.',
    solutionCode: `import copy

base = {"db": {"hosts": ["h1"]}}
clone = copy.deepcopy(base)
clone["db"]["hosts"].append("h2")
print("Base :", base["db"]["hosts"])
print("Clone:", clone["db"]["hosts"])`,
    explanation: '`deepcopy` recursively copies nested dicts and lists so edits remain isolated.',
    expectedOutput: `Base : ['h1']
Clone: ['h1', 'h2']`,
    timeComplexity: 'O(n nodes)',
    spaceComplexity: 'O(n nodes)',
  },
  {
    id: 'py-mem-p2',
    moduleId: 'py-memory',
    tier: 'intermediate',
    title: 'Detect & Collect Reference Cycle via `gc`',
    problemStatement: 'Create a self-referencing node cycle, break external references, and verify `gc.collect()` reclaims it.',
    solutionCode: `import gc

class Node:
    def __init__(self):
        self.ref = None

a, b = Node(), Node()
a.ref = b
b.ref = a
del a, b
collected = gc.collect()
print("Cyclic GC ran cleanly (>0 objects or 0 if already swept):", collected >= 0)`,
    explanation: 'Cyclic GC detects unreachable reference cycles that plain reference counting cannot reclaim.',
    expectedOutput: `Cyclic GC ran cleanly (>0 objects or 0 if already swept): True`,
    timeComplexity: 'O(tracked objects)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-mem-p3',
    moduleId: 'py-memory',
    tier: 'advanced',
    title: 'Break Strong Cache Leaks Using `weakref`',
    problemStatement: 'Store an object inside `weakref.WeakValueDictionary` and observe automatic eviction on `del`.',
    solutionCode: `import weakref

class Blob:
    pass

cache = weakref.WeakValueDictionary()
obj = Blob()
cache["b1"] = obj
print("Alive before del:", "b1" in cache)
del obj
print("Alive after del :", "b1" in cache)`,
    explanation: 'Weak references do not increment refcount, letting unused cached objects be freed automatically.',
    expectedOutput: `Alive before del: True
Alive after del : False`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 24: py-database
  {
    id: 'py-db-p1',
    moduleId: 'py-database',
    tier: 'beginner',
    title: 'SQLite Parameterized Insert & Query',
    problemStatement: 'Create an in-memory `products` table, insert two rows cleanly, and query items >= 500.',
    solutionCode: `import sqlite3

with sqlite3.connect(":memory:") as conn:
    conn.execute("CREATE TABLE products (name TEXT, price INT)")
    conn.executemany("INSERT INTO products VALUES (?, ?)", [("Pen", 50), ("Bag", 899)])
    rows = conn.execute("SELECT name, price FROM products WHERE price >= ?", (500,)).fetchall()
    print(rows)`,
    explanation: 'Uses `?` placeholders cleanly to prevent SQL injection.',
    expectedOutput: `[('Bag', 899)]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-db-p2',
    moduleId: 'py-database',
    tier: 'intermediate',
    title: 'Update & Delete with Affected Row Count',
    problemStatement: 'Update prices in SQLite and verify `cur.rowcount`.',
    solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE items (id INT, qty INT)")
conn.executemany("INSERT INTO items VALUES (?, ?)", [(1, 0), (2, 5)])
cur = conn.execute("DELETE FROM items WHERE qty = ?", (0,))
print("Deleted rows:", cur.rowcount)
conn.close()`,
    explanation: '`cursor.rowcount` reports exact affected row count cleanly after `UPDATE` or `DELETE`.',
    expectedOutput: `Deleted rows: 1`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-db-p3',
    moduleId: 'py-database',
    tier: 'advanced',
    title: 'Atomic Balance Transfer with Rollback Safety',
    problemStatement: 'Reject overdraft transfer via `CHECK(balance >= 0)` leaving source and target accounts untouched.',
    solutionCode: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE wallet (uid TEXT, balance INT CHECK(balance >= 0))")
conn.executemany("INSERT INTO wallet VALUES (?, ?)", [("u1", 200), ("u2", 50)])
conn.commit()

try:
    with conn:
        conn.execute("UPDATE wallet SET balance = balance + 300 WHERE uid = 'u2'")
        conn.execute("UPDATE wallet SET balance = balance - 300 WHERE uid = 'u1'")
except sqlite3.IntegrityError:
    print("Rollback preserved:", conn.execute("SELECT * FROM wallet").fetchall())
conn.close()`,
    explanation: 'SQLite rolls back the earlier `+300` automatically when the second statement fails constraint.',
    expectedOutput: `Rollback preserved: [('u1', 200), ('u2', 50)]`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 25: py-api-dev
  {
    id: 'py-api-p1',
    moduleId: 'py-api-dev',
    tier: 'beginner',
    title: 'Build Safe Query URL with `urllib.parse`',
    problemStatement: 'Encode search term `"python & rest"` and `limit=10` onto base URL.',
    solutionCode: `from urllib.parse import urlencode

qs = urlencode({"q": "python & rest", "limit": 10})
print(f"https://api.dev/search?{qs}")`,
    explanation: 'Properly percent-encodes special characters like `&` and spaces in query strings.',
    expectedOutput: `https://api.dev/search?q=python+%26+rest&limit=10`,
    timeComplexity: 'O(len)',
    spaceComplexity: 'O(len)',
  },
  {
    id: 'py-api-p2',
    moduleId: 'py-api-dev',
    tier: 'intermediate',
    title: 'REST Status Code Classifier Helper',
    problemStatement: 'Categorize HTTP statuses `[200, 201, 404, 429, 503]` into Success, Retryable, or ClientError.',
    solutionCode: `def classify(code):
    if 200 <= code < 300:
        return "Success"
    if code in (429, 502, 503, 504):
        return "Retryable"
    return "ClientError" if 400 <= code < 500 else "ServerError"

print({c: classify(c) for c in (200, 404, 429, 503)})`,
    explanation: 'Separates idempotent transient status codes (`429`/`503`) from non-retryable `4xx` bugs.',
    expectedOutput: `{200: 'Success', 404: 'ClientError', 429: 'Retryable', 503: 'Retryable'}`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-api-p3',
    moduleId: 'py-api-dev',
    tier: 'advanced',
    title: 'Cursor Pagination Harvester Simulation',
    problemStatement: 'Iterate paginated API pages until `next_cursor` becomes `None`.',
    solutionCode: `PAGES = {
    None: {"items": [1, 2], "next": "p2"},
    "p2": {"items": [3, 4], "next": None},
}

all_items, cursor = [], None
while True:
    page = PAGES[cursor]
    all_items.extend(page["items"])
    cursor = page["next"]
    if cursor is None:
        break
print("Harvested:", all_items)`,
    explanation: 'Standard cursor-based pagination loop fetching pages cleanly without missing items.',
    expectedOutput: `Harvested: [1, 2, 3, 4]`,
    timeComplexity: 'O(total items)',
    spaceComplexity: 'O(total items)',
  },

  // Module 26: py-testing
  {
    id: 'py-test-p1',
    moduleId: 'py-testing',
    tier: 'beginner',
    title: 'Unit Test Edge Cases with `unittest`',
    problemStatement: 'Test a `clamp(val, lo, hi)` helper across lower, middle, and upper bounds.',
    solutionCode: `import unittest

def clamp(v, lo, hi):
    return max(lo, min(v, hi))

class TestClamp(unittest.TestCase):
    def test_bounds(self):
        self.assertEqual(clamp(-5, 0, 10), 0)
        self.assertEqual(clamp(5, 0, 10), 5)
        self.assertEqual(clamp(99, 0, 10), 10)

res = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(TestClamp))
print("Passed:", res.wasSuccessful())`,
    explanation: 'Verifies boundary conditions cleanly using `unittest.TestCase`.',
    expectedOutput: `Passed: True`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-test-p2',
    moduleId: 'py-testing',
    tier: 'intermediate',
    title: 'Verify Exception Message via `assertRaisesRegex`',
    problemStatement: 'Assert that `withdraw(100, 200)` raises `ValueError` containing `"insufficient"`.',
    solutionCode: `import unittest

def withdraw(bal, amt):
    if amt > bal:
        raise ValueError("insufficient funds")
    return bal - amt

class TestBank(unittest.TestCase):
    def test_overdraft(self):
        with self.assertRaisesRegex(ValueError, "insufficient"):
            withdraw(100, 200)

res = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(TestBank))
print("Verified:", res.wasSuccessful())`,
    explanation: '`assertRaisesRegex` verifies both exception class and error message content.',
    expectedOutput: `Verified: True`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-test-p3',
    moduleId: 'py-testing',
    tier: 'advanced',
    title: 'Mock External Clock Dependency with `patch`',
    problemStatement: 'Patch a `get_hour` dependency in greeting logic so morning vs evening tests are deterministic.',
    solutionCode: `import unittest
from unittest.mock import patch

def get_hour():
    return 12

def greeting():
    return "Good morning" if get_hour() < 12 else "Good afternoon"

class TestGreet(unittest.TestCase):
    def test_morning(self):
        with patch("__main__.get_hour", return_value=8):
            self.assertEqual(greeting(), "Good morning")

res = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(TestGreet))
print("Mock test OK:", res.wasSuccessful())`,
    explanation: 'Deterministically controls time-dependent tests using `unittest.mock.patch`.',
    expectedOutput: `Mock test OK: True`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 27: py-type-hints
  {
    id: 'py-type-p1',
    moduleId: 'py-type-hints',
    tier: 'beginner',
    title: 'Annotate Function Parameters, Lists & Optional Returns',
    problemStatement: 'Write a fully type-hinted `find_user(users: dict[int, str], uid: int) -> str | None`.',
    solutionCode: `def find_user(users: dict[int, str], uid: int) -> str | None:
    return users.get(uid)

print(find_user({1: "Asha"}, 1), find_user({1: "Asha"}, 2))`,
    explanation: 'Uses Python 3.10+ `str | None` and built-in `dict[int, str]` generics.',
    expectedOutput: `Asha None`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-type-p2',
    moduleId: 'py-type-hints',
    tier: 'intermediate',
    title: 'Define Typed Configuration Dictionary with `TypedDict`',
    problemStatement: 'Use `typing.TypedDict` to give key-level static types to a JSON payload dict.',
    solutionCode: `from typing import TypedDict

class UserPayload(TypedDict):
    id: int
    name: str
    verified: bool

u: UserPayload = {"id": 7, "name": "Dev", "verified": True}
print(u["name"], u["verified"])`,
    explanation: '`TypedDict` documents exact expected keys and value types on plain Python dicts.',
    expectedOutput: `Dev True`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-type-p3',
    moduleId: 'py-type-hints',
    tier: 'advanced',
    title: 'Generic Stack with `TypeVar` and `Generic`',
    problemStatement: 'Build a typed `Stack[T]` preserving item types across `push` and `pop`.',
    solutionCode: `from typing import Generic, TypeVar

T = TypeVar("T")

class Stack(Generic[T]):
    def __init__(self) -> None:
        self._data: list[T] = []

    def push(self, item: T) -> None:
        self._data.append(item)

    def pop(self) -> T:
        return self._data.pop()

s = Stack[int]()
s.push(42)
print("Popped:", s.pop())`,
    explanation: 'Type checkers infer `s.pop()` returns `int` specifically when instantiated as `Stack[int]()`.',
    expectedOutput: `Popped: 42`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(n)',
  },

  // Module 28: py-backend
  {
    id: 'py-back-p1',
    moduleId: 'py-backend',
    tier: 'beginner',
    title: 'Simple Path-Param Router Extractor',
    problemStatement: 'Match `"/users/42"` against template `"/users/{id}"` returning `{"id": "42"}`.',
    solutionCode: `def match_route(template, path):
    t_parts = template.strip("/").split("/")
    p_parts = path.strip("/").split("/")
    if len(t_parts) != len(p_parts):
        return None
    params = {}
    for t, p in zip(t_parts, p_parts):
        if t.startswith("{") and t.endswith("}"):
            params[t[1:-1]] = p
        elif t != p:
            return None
    return params

print(match_route("/users/{id}", "/users/42"))`,
    explanation: 'Mirrors how Flask/FastAPI extract dynamic URL path parameters cleanly.',
    expectedOutput: `{'id': '42'}`,
    timeComplexity: 'O(segments)',
    spaceComplexity: 'O(segments)',
  },
  {
    id: 'py-back-p2',
    moduleId: 'py-backend',
    tier: 'intermediate',
    title: 'Signed API Token Generator with HMAC-SHA256',
    problemStatement: 'Sign and verify an auth payload cleanly using `hmac` and constant-time `compare_digest`.',
    solutionCode: `import hashlib, hmac

SECRET = b"demo-signing-secret"

def sign(payload: str) -> str:
    return hmac.new(SECRET, payload.encode(), hashlib.sha256).hexdigest()

def verify(payload: str, sig: str) -> bool:
    return hmac.compare_digest(sign(payload), sig)

tok = sign("user=101")
print("Valid?", verify("user=101", tok), "| Tampered?", verify("user=999", tok))`,
    explanation: 'Uses `hmac.compare_digest` to prevent timing side-channel signature attacks.',
    expectedOutput: `Valid? True | Tampered? False`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-back-p3',
    moduleId: 'py-backend',
    tier: 'advanced',
    title: 'Sliding-Window Rate Limiter Service',
    problemStatement: 'Allow max 3 requests per user within 60 seconds and block the 4th.',
    solutionCode: `class RateLimiter:
    def __init__(self, limit=3, window=60):
        self.limit = limit
        self.window = window
        self.hits = {}

    def allow(self, uid, now):
        times = [t for t in self.hits.get(uid, []) if now - t < self.window]
        if len(times) >= self.limit:
            self.hits[uid] = times
            return False
        times.append(now)
        self.hits[uid] = times
        return True

rl = RateLimiter(3, 60)
print([rl.allow("u1", ts) for ts in (10, 20, 30, 40)])`,
    explanation: 'Prunes expired timestamps on each check to protect backend endpoints cleanly.',
    expectedOutput: `[True, True, True, False]`,
    timeComplexity: 'O(limit)',
    spaceComplexity: 'O(users * limit)',
  },

  // Module 29: py-data-analysis
  {
    id: 'py-data-p1',
    moduleId: 'py-data-analysis',
    tier: 'beginner',
    title: 'Min-Max Feature Normalization',
    problemStatement: 'Scale `[10, 20, 30, 50]` linearly into `[0.0, 1.0]`.',
    solutionCode: `vals = [10, 20, 30, 50]
lo, hi = min(vals), max(vals)
scaled = [round((v - lo) / (hi - lo), 2) for v in vals]
print("Normalized:", scaled)`,
    explanation: 'Applies `(x - min) / (max - min)` scaling cleanly prior to ML training.',
    expectedOutput: `Normalized: [0.0, 0.25, 0.5, 1.0]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-data-p2',
    moduleId: 'py-data-analysis',
    tier: 'intermediate',
    title: 'Compute 3-Day Moving Average',
    problemStatement: 'Compute rolling 3-day averages over `[10, 20, 30, 40, 50]`.',
    solutionCode: `series = [10, 20, 30, 40, 50]
k = 3
rolling = [round(sum(series[i:i + k]) / k, 1) for i in range(len(series) - k + 1)]
print("3-day MA:", rolling)`,
    explanation: 'Sliding window slices compute Pandas-equivalent `.rolling(3).mean()` cleanly.',
    expectedOutput: `3-day MA: [20.0, 30.0, 40.0]`,
    timeComplexity: 'O(n * k)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-data-p3',
    moduleId: 'py-data-analysis',
    tier: 'advanced',
    title: 'Detect Outliers Using Z-Score (> 2 Std Devs)',
    problemStatement: 'Flag anomalies in `[10, 12, 11, 13, 12, 95]` using mean and standard deviation.',
    solutionCode: `import statistics

data = [10, 12, 11, 13, 12, 95]
mu = statistics.mean(data)
sd = statistics.stdev(data)
outliers = [x for x in data if abs(x - mu) / sd > 2.0]
print("Outliers:", outliers)`,
    explanation: 'Computes Z-score `(x - mean) / stdev` to isolate statistical spikes automatically.',
    expectedOutput: `Outliers: [95]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },

  // Module 30: py-deployment
  {
    id: 'py-dep-p1',
    moduleId: 'py-deployment',
    tier: 'beginner',
    title: 'Parse `requirements.txt` Package Names & Pins',
    problemStatement: 'Extract package name and pinned version from `"fastapi==0.115.0\\nuvicorn==0.32.0"`.',
    solutionCode: `reqs = "fastapi==0.115.0\\n# comment\\nuvicorn==0.32.0"
parsed = dict(line.split("==") for line in reqs.splitlines() if "==" in line)
print(parsed)`,
    explanation: 'Ignores comments and splits pinned `==` specifications cleanly.',
    expectedOutput: `{'fastapi': '0.115.0', 'uvicorn': '0.32.0'}`,
    timeComplexity: 'O(n lines)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-dep-p2',
    moduleId: 'py-deployment',
    tier: 'intermediate',
    title: 'Validate Production Environment Variables',
    problemStatement: 'Ensure required keys `{"PORT", "DATABASE_URL"}` are present and non-empty.',
    solutionCode: `def check_env(env, required):
    missing = [k for k in sorted(required) if not str(env.get(k, "")).strip()]
    return {"ok": len(missing) == 0, "missing": missing}

print(check_env({"PORT": "8000", "DATABASE_URL": ""}, {"PORT", "DATABASE_URL"}))`,
    explanation: 'Fails fast at container boot if critical configuration secrets are unset.',
    expectedOutput: `{'ok': False, 'missing': ['DATABASE_URL']}`,
    timeComplexity: 'O(k keys)',
    spaceComplexity: 'O(k)',
  },
  {
    id: 'py-dep-p3',
    moduleId: 'py-deployment',
    tier: 'advanced',
    title: 'Compare Semantic Versions Safely',
    problemStatement: 'Sort release tags `["1.10.0", "1.2.0", "2.0.1", "1.9.5"]` numerically instead of lexicographically.',
    solutionCode: `tags = ["1.10.0", "1.2.0", "2.0.1", "1.9.5"]
ordered = sorted(tags, key=lambda v: tuple(map(int, v.split("."))))
print("Sorted semver:", ordered)`,
    explanation: 'Converts `"1.10.0"` -> `(1, 10, 0)` so `"1.10.0"` sorts AFTER `"1.9.5"` rather than `"1.2.0"`.',
    expectedOutput: `Sorted semver: ['1.2.0', '1.9.5', '1.10.0', '2.0.1']`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
  },
];
