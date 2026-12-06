import type { PythonTopicNote } from '../../types/python';

export const ADVANCED_PYTHON_NOTES: PythonTopicNote[] = [
  {
    moduleId: 'py-advanced-python',
    definition:
      'Advanced Python unlocks Python’s internal object protocol ("Data Model")—covering custom context managers (`__enter__`/`__exit__`, `@contextmanager`), dunder/magic methods, `@property`, descriptors (`__get__`/`__set__`), and metaclasses (`type`).',
    introduction:
      'Have you wondered how `with open(...)` cleans up, how `len(obj)` works on custom classes, or how Django ORM fields validate types automatically? Every piece runs on Python’s clean special-method protocols.',
    whyWeUseIt:
      'Understanding magic methods, context managers, and descriptors turns Python from a scripting tool into a framework-building language.',
    detailedExplanation: [
      'Context Managers: Any object implementing `__enter__()` and `__exit__(exc_type, exc_val, exc_tb)` works with `with`. Even simpler: write a generator decorated with `@contextlib.contextmanager` using `try / yield / finally`.',
      'Magic (Dunder) Methods: `__repr__` (developer string), `__str__` (user string), `__len__`, `__eq__`, `__lt__`, `__add__`, `__getitem__`, `__call__` integrate your classes seamlessly with built-ins (`len()`, `+`, `[]`, `()`).',
      'Properties & Descriptors: `@property` wraps attribute get/set/delete on one class. Descriptors (`__get__`, `__set__`, `__set_name__`) extract reusable attribute validation logic across *many* classes (this is how `@property`, `@classmethod`, and ORM fields actually work internally!).',
      'Metaclasses (`type`): Classes themselves are objects instantiated by a metaclass (default `type`). Subclassing `type` (`__new__` / `__init__`) intercepts class creation to auto-register plugins or enforce coding contracts (though `__init_subclass__` handles 90% of use cases simpler!).',
    ],
    syntax: `from contextlib import contextmanager

@contextmanager
def managed_step(label):
    print(f"Start: {label}")
    try:
        yield label
    finally:
        print(f"Cleanup: {label}")

with managed_step("DB Transaction") as name:
    print("Running inside", name)`,
    stepByStepWorking: [
      '1. `with` executes `__enter__()` (or code up to `yield` in `@contextmanager`) and binds the result to `as name`.',
      '2. Body runs; if an exception occurs or finishes normally, Python guarantees `__exit__` (or `finally:`) runs.',
      '3. When accessing `obj.x` where `x` is a descriptor on the class, Python invokes `descriptor.__get__(obj, type(obj))` automatically.',
    ],
    practicalExamples: [
      {
        title: 'Dunder Magic Methods Vector Class',
        explanation: 'Enable `+`, `len()`, indexing, and clean `repr()` on a custom class.',
        code: `class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector2D(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        return (self.x, self.y) == (other.x, other.y)

    def __repr__(self):
        return f"Vector2D({self.x}, {self.y})"

v = Vector2D(2, 3) + Vector2D(4, 1)
print(v, "| Equal (6,4)?", v == Vector2D(6, 4))`,
        expectedOutput: `Vector2D(6, 4) | Equal (6,4)? True`,
      },
      {
        title: 'Reusable Positive-Number Descriptor & Class Registry (`__init_subclass__`)',
        explanation: 'Enforce positive numeric attributes cleanly across models using the Descriptor protocol.',
        code: `class PositiveNumber:
    def __set_name__(self, owner, name):
        self.private_name = "_" + name

    def __get__(self, obj, objtype=None):
        return getattr(obj, self.private_name)

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError(f"{self.private_name[1:]} must be > 0")
        setattr(obj, self.private_name, value)

class OrderItem:
    price = PositiveNumber()
    qty = PositiveNumber()

    def __init__(self, price, qty):
        self.price = price
        self.qty = qty

item = OrderItem(199, 2)
print("Total:", item.price * item.qty)`,
        expectedOutput: `Total: 398`,
      },
    ],
    realWorldApplications: [
      'SQLAlchemy, Django ORM, and Pydantic field descriptors.',
      'Database locks, temporary files, and HTTP sessions implemented as context managers.',
      'Operator overloading in NumPy arrays and PyTorch tensors.',
    ],
    completeProgram: {
      title: 'Metaclass Contract Enforcer & Context Guard',
      code: `from contextlib import contextmanager

class EnforceDocsMeta(type):
    def __new__(mcs, name, bases, namespace):
        if bases and "run" not in namespace:
            raise TypeError(f"{name} must implement run()")
        return super().__new__(mcs, name, bases, namespace)

class BaseJob(metaclass=EnforceDocsMeta):
    pass

class EmailJob(BaseJob):
    def run(self):
        return "Dispatched weekly digest!"

@contextmanager
def job_runner(job_name):
    print(f"[OPEN] {job_name}")
    try:
        yield
    finally:
        print(f"[CLOSE] {job_name}")

with job_runner("Digest"):
    print(EmailJob().run())`,
      expectedOutput: `[OPEN] Digest
Dispatched weekly digest!
[CLOSE] Digest`,
      explanation:
        'Combines a custom `type` metaclass enforcing method contracts at class-creation time with a `@contextmanager` execution block.',
    },
    advantages: [
      'Makes custom types behave as naturally as Python built-ins.',
      'Descriptors eliminate duplicated getter/setter validation across dozens of fields.',
    ],
    disadvantages: [
      'Custom metaclasses add cognitive complexity—use `__init_subclass__` or class decorators unless metaclass control is genuinely required.',
    ],
    commonErrors: [
      'Returning `True` from `__exit__` unintentionally swallows exceptions!',
      'Using `@dataclass(eq=True)` or custom `__eq__` without `__hash__` makes objects unhashable (`TypeError` in sets/dicts).',
    ],
    bestPractices: [
      'Prefer `@contextlib.contextmanager` for straightforward cleanup wrappers.',
      'Prefer `__init_subclass__` or class decorators before reaching for metaclasses.',
      'Return `NotImplemented` (do not raise `TypeError`) from `__add__`/`__eq__` when given an unsupported type.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Advanced',
        question: 'How does a Python Descriptor work and how is it used in `@property`?',
        answer:
          'A descriptor is any class defining `__get__`, `__set__`, or `__delete__`. When attached as a class attribute, Python intercepts dot-access (`obj.attr`) and invokes the descriptor methods—which is exactly how `@property`, `staticmethod`, and `classmethod` are implemented.',
      },
      {
        difficulty: 'Advanced',
        question: 'When should you use a metaclass vs `__init_subclass__`?',
        answer:
          'Use `__init_subclass__` when registering subclasses or validating class attributes after creation. Reach for a custom metaclass (`class Meta(type)`) only when you must intercept the namespace dictionary *before* the class object is created.',
      },
    ],
    revisionNotes: [
      'Context manager: `__enter__`/`__exit__` or `@contextmanager`.',
      'Descriptor methods: `__set_name__`, `__get__`, `__set__`.',
      'Metaclass = class of a class (inherits from `type`).',
    ],
  },
  {
    moduleId: 'py-concurrency',
    definition:
      'Multithreading (`threading`) runs concurrent threads sharing one memory space (best for I/O-bound tasks), while Multiprocessing (`multiprocessing`) spawns separate Python interpreter processes bypassing the Global Interpreter Lock (best for CPU-bound tasks).',
    introduction:
      'Understanding Python’s GIL (Global Interpreter Lock) is the difference between a fast concurrent system and a mysteriously slow multi-threaded CPU loop.',
    whyWeUseIt:
      'Picking `ThreadPoolExecutor` for network/file waiting and `ProcessPoolExecutor` for heavy math utilizes all system resources effectively without race conditions.',
    detailedExplanation: [
      'Threads vs Processes: Threads share heap memory cleanly (lightweight startup, requires `threading.Lock` to guard shared writes against race conditions). Processes each get an independent memory space and their own GIL (true multi-core CPU parallelism, communicates via Queues/Pipes/IPC).',
      'The GIL (Global Interpreter Lock): In standard CPython, a mutex ensures only ONE thread executes Python bytecode at any instant per process—preventing race conditions inside CPython’s reference counting. Crucially, the GIL is RELEASED during network sockets, file I/O, `time.sleep()`, and C-extensions like NumPy!',
      'Synchronization & Locks: `with lock:` ensures atomic updates to shared counters (`x += 1` is NOT atomic in bytecode!).',
      '`concurrent.futures` Pools: `ThreadPoolExecutor` and `ProcessPoolExecutor` replace manual thread creation/joining with clean high-level `.submit()` futures and `.map()`.',
    ],
    syntax: `from concurrent.futures import ThreadPoolExecutor
import threading

lock = threading.Lock()
shared = {"done": 0}

def task(item):
    with lock:
        shared["done"] += 1
    return item * 2

with ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(task, [1, 2, 3, 4]))
print(results, shared)`,
    stepByStepWorking: [
      '1. `ThreadPoolExecutor` spawns worker threads inside the current process; `ProcessPoolExecutor` forks/spawns OS worker processes.',
      '2. During I/O waits, a thread releases the GIL so another thread progresses immediately.',
      '3. `with lock:` guarantees mutual exclusion around critical sections.',
    ],
    practicalExamples: [
      {
        title: 'Preventing Race Conditions with `threading.Lock`',
        explanation: 'Protect shared state mutations cleanly using `with lock:`.',
        code: `import threading

lock = threading.Lock()
counter = 0

def bump(n):
    global counter
    for _ in range(n):
        with lock:
            counter += 1

threads = [threading.Thread(target=bump, args=(1000,)) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()

print("Thread-safe counter:", counter)`,
        expectedOutput: `Thread-safe counter: 4000`,
      },
      {
        title: 'Concurrent Futures with `ThreadPoolExecutor`',
        explanation: 'Fan out parallel jobs and collect results cleanly via `pool.map`.',
        code: `from concurrent.futures import ThreadPoolExecutor

def fetch_mock(site_id):
    return f"Payload-{site_id}"

with ThreadPoolExecutor(max_workers=3) as ex:
    outputs = list(ex.map(fetch_mock, [101, 102, 103]))
print(outputs)`,
        expectedOutput: `['Payload-101', 'Payload-102', 'Payload-103']`,
      },
    ],
    realWorldApplications: [
      'Downloading 50 web pages/API endpoints concurrently (`ThreadPoolExecutor`).',
      'Video transcoding, image resizing, and heavy numeric computation (`ProcessPoolExecutor`).',
      'Worker queues synchronizing shared caches with locks.',
    ],
    completeProgram: {
      title: 'ThreadPoolExecutor Producer-Consumer Benchmark Demo',
      code: `import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def process_job(job):
    job_id, delay = job
    time.sleep(delay)
    return f"Job#{job_id} done"

jobs = [(1, 0.02), (2, 0.01), (3, 0.02)]
with ThreadPoolExecutor(max_workers=3) as executor:
    futures = [executor.submit(process_job, j) for j in jobs]
    completed = sorted(f.result() for f in as_completed(futures))

print("Completed:", completed)`,
      expectedOutput: `Completed: ['Job#1 done', 'Job#2 done', 'Job#3 done']`,
      explanation:
        'Submits multiple simulated I/O jobs concurrently via `ThreadPoolExecutor` and harvests results safely as each finishes via `as_completed()`.',
    },
    advantages: [
      '`concurrent.futures` provides a unified API for both threads and processes.',
      'Context-managed `with lock:` guarantees locks are always released even on errors.',
    ],
    disadvantages: [
      'Threads cannot speed up pure-Python CPU math in CPython due to the GIL.',
      'Processes must pickle arguments/results across process boundaries (`if __name__ == "__main__":` required on Windows/macOS spawn).',
    ],
    commonErrors: [
      'Using `multiprocessing` without `if __name__ == "__main__":` causes infinite recursive process spawning!',
      'Acquiring two locks in opposite orders across threads causes a Deadlock.',
      'Running CPU-heavy loops on `ThreadPoolExecutor` expecting 8x speedup.',
    ],
    bestPractices: [
      'Rule of thumb: I/O-bound -> `asyncio` or `ThreadPoolExecutor`; CPU-bound -> `ProcessPoolExecutor` or NumPy.',
      'Prefer `queue.Queue` for thread communication rather than complex manual locking.',
      'Always wrap `ProcessPoolExecutor` entry points inside `if __name__ == "__main__":`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What is the Python GIL and when should you choose Multithreading vs Multiprocessing?',
        answer:
          'The Global Interpreter Lock (GIL) allows only one thread to execute Python bytecode at a time per process. Use multithreading (or asyncio) for I/O-bound tasks (network, DB, disk where the GIL is released), and multiprocessing for CPU-bound tasks (parallel computation across CPU cores).',
      },
      {
        difficulty: 'Advanced',
        question: 'Why isn’t `counter += 1` thread-safe in Python even with the GIL?',
        answer:
          '`counter += 1` compiles into multiple bytecode steps (LOAD, ADD, STORE), and the OS/CPython can switch threads between LOAD and STORE, causing lost updates without a `Lock`.',
      },
    ],
    revisionNotes: [
      'I/O-bound -> `threading` / `asyncio` (GIL released during wait).',
      'CPU-bound -> `multiprocessing` / `ProcessPoolExecutor`.',
      'Guard shared writes with `with lock:` and always guard multiprocessing with `if __name__ == "__main__":`.',
    ],
  },
  {
    moduleId: 'py-async',
    definition:
      'Asynchronous Programming (`async` / `await` and `asyncio`) achieves massive I/O concurrency on a single thread using cooperative coroutines, Tasks, an Event Loop, and async context managers.',
    introduction:
      'FastAPI, modern Discord bots, and high-throughput web scrapers handle 10,000+ simultaneous sockets on ONE OS thread because `await` voluntarily yields control to the `asyncio` event loop while waiting on I/O.',
    whyWeUseIt:
      'Asyncio eliminates OS thread-switching overhead and mutex race conditions for network-heavy microservices, WebSockets, and concurrent API fan-out.',
    detailedExplanation: [
      'Coroutines (`async def`) & `await`: Calling an `async def` function returns a coroutine object—it does NOT run until awaited (`await coro()`) or scheduled on the event loop.',
      'Event Loop & `asyncio.run()`: The central scheduler tracks ready coroutines and I/O sockets, switching tasks whenever one pauses at `await`.',
      'Concurrent Tasks (`asyncio.create_task`, `asyncio.gather`): Calling `await a(); await b()` sequentially runs them one after another! Wrap them in `asyncio.gather(a(), b())` or `asyncio.create_task()` to run concurrently.',
      'Async Context Managers (`async with`) & Async Iterators (`async for`): Use `__aenter__` / `__aexit__` when opening/closing async DB pools or `aiohttp`/`httpx` HTTP clients without blocking the loop.',
    ],
    syntax: `import asyncio

async def fetch_user(uid):
    await asyncio.sleep(0.01)
    return f"User-{uid}"

async def main():
    users = await asyncio.gather(fetch_user(1), fetch_user(2))
    print(users)

asyncio.run(main())`,
    stepByStepWorking: [
      '1. `asyncio.run(main())` boots a fresh event loop and schedules `main()`.',
      '2. `asyncio.gather(...)` wraps coroutines into concurrent `Task`s.',
      '3. When Task 1 hits `await asyncio.sleep(...)`, it yields immediately so Task 2 starts on the same single thread.',
      '4. Once all awaited tasks resume and finish, `gather` returns results in input order.',
    ],
    practicalExamples: [
      {
        title: 'Concurrent `asyncio.gather` vs Sequential `await`',
        explanation: 'Run independent async operations concurrently in parallel wall-clock time.',
        code: `import asyncio

async def api_call(name, delay):
    await asyncio.sleep(delay)
    return f"{name}:ok"

async def main():
    res = await asyncio.gather(
        api_call("Profile", 0.02),
        api_call("Orders", 0.01),
        api_call("Alerts", 0.02),
    )
    print("Gathered:", res)

asyncio.run(main())`,
        expectedOutput: `Gathered: ['Profile:ok', 'Orders:ok', 'Alerts:ok']`,
      },
      {
        title: 'Async Context Manager (`__aenter__` / `__aexit__`)',
        explanation: 'Manage async connections safely using `async with`.',
        code: `import asyncio

class AsyncSession:
    async def __aenter__(self):
        await asyncio.sleep(0.005)
        print("Session opened")
        return self

    async def query(self):
        return {"status": "healthy"}

    async def __aexit__(self, exc_type, exc, tb):
        await asyncio.sleep(0.005)
        print("Session closed")

async def main():
    async with AsyncSession() as sess:
        print(await sess.query())

asyncio.run(main())`,
        expectedOutput: `Session opened
{'status': 'healthy'}
Session closed`,
      },
    ],
    realWorldApplications: [
      'High-concurrency FastAPI endpoints calling Postgres + Redis + Gemini simultaneously.',
      'WebSocket chat servers and streaming LLM backends.',
      'Async web crawlers fetching thousands of URLs with `aiohttp` + `asyncio.Semaphore`.',
    ],
    completeProgram: {
      title: 'Rate-Limited Async Task Fan-Out with `asyncio.Semaphore`',
      code: `import asyncio

async def download_item(sem, item_id):
    async with sem:
        await asyncio.sleep(0.01)
        return f"item-{item_id}"

async def main():
    sem = asyncio.Semaphore(2)  # max 2 concurrent tasks
    tasks = [asyncio.create_task(download_item(sem, i)) for i in range(1, 5)]
    results = await asyncio.gather(*tasks)
    print("Downloaded:", results)

asyncio.run(main())`,
      expectedOutput: `Downloaded: ['item-1', 'item-2', 'item-3', 'item-4']`,
      explanation:
        'Schedules 4 concurrent async tasks throttled safely to at most 2 in-flight simultaneously using `asyncio.Semaphore`.',
    },
    advantages: [
      'Handles thousands of concurrent I/O operations using tiny RAM compared to OS threads.',
      'Explicit `await` checkpoints prevent surprise race conditions between yield points.',
    ],
    disadvantages: [
      'Calling a blocking sync function (`time.sleep(5)` or `requests.get()`) inside `async def` freezes the entire event loop!',
    ],
    commonErrors: [
      'Calling `coro()` without `await` prints `RuntimeWarning: coroutine was never awaited`.',
      'Using blocking `time.sleep()` or `requests.get()` inside an `async def` handler instead of `asyncio.sleep()` / `httpx.AsyncClient` / `asyncio.to_thread()`.',
      'Running `await a(); await b()` sequentially when you meant `await asyncio.gather(a(), b())`.',
    ],
    bestPractices: [
      'Never block the event loop—offload unavoidable sync CPU/disk functions with `await asyncio.to_thread(fn)`.',
      'Use `asyncio.Semaphore` to cap concurrent downstream API calls.',
      'Handle cancellation (`asyncio.CancelledError`) and timeouts (`asyncio.wait_for(..., timeout=...)`).',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'What happens if you call `time.sleep(5)` inside an `async def` FastAPI route?',
        answer:
          '`time.sleep(5)` blocks the entire event-loop thread, freezing ALL other concurrent requests for 5 seconds! Use `await asyncio.sleep(5)` or offload sync calls via `asyncio.to_thread()`.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Contrast `asyncio.gather()` vs creating a `Task` with `create_task()`.',
        answer:
          '`create_task(coro)` immediately schedules a coroutine onto the event loop to run concurrently in the background. `gather(*coros)` runs multiple awaitables concurrently and collects all their return values in order.',
      },
    ],
    revisionNotes: [
      '`async def` creates a coroutine; `await` pauses until ready.',
      '`asyncio.gather()` runs coroutines concurrently.',
      'Never call blocking I/O on the event loop; use `asyncio.to_thread()` if needed.',
    ],
  },
  {
    moduleId: 'py-memory',
    definition:
      'Python Memory Management combines deterministic Reference Counting (`sys.getrefcount`) with a Generational Cyclic Garbage Collector (`gc`), private heap allocation (`pymalloc`), and distinct Shallow vs Deep copying semantics (`copy`).',
    introduction:
      'Knowing how objects are allocated, shared by reference, copied, and freed prevents hidden memory leaks from reference cycles and accidental mutations of nested dicts/lists.',
    whyWeUseIt:
      'Diagnosing cyclic leaks, preventing nested mutation bugs (`copy.deepcopy`), and understanding `is` interning makes your Python systems predictable under load.',
    detailedExplanation: [
      'Reference Counting: Every CPython object tracks `ob_refcnt` (number of variables/containers pointing to it). Whenever `refcnt` drops to `0`, memory is freed *immediately* (`__del__`).',
      'Cyclic Garbage Collector (`gc` module): Reference counting alone cannot free two objects pointing to each other (`a.next = b; b.next = a` both have refcount >= 1!). Python’s generational GC (Gen 0, Gen 1, Gen 2) periodically scans container objects to detect and reclaim unreachable cycles.',
      'Memory Allocation (`pymalloc` & Interning): Python manages objects on a private heap using size-classed arenas/pools. Small ints (`-5`..`256`) and identifier-like strings may be interned/reused.',
      'Shallow Copy vs Deep Copy: Assignment `b = a` only copies the reference pointer. `copy.copy(a)` (or `a[:]`) duplicates only the top-level container while still sharing inner nested lists/dicts! `copy.deepcopy(a)` recursively duplicates every nested object independently.',
    ],
    syntax: `import copy, sys

original = [[1, 2], [3, 4]]
shallow = copy.copy(original)
deep = copy.deepcopy(original)

shallow[0][0] = 99   # mutates original[0][0] too!
deep[1][0] = 777     # isolated!
print("Original:", original)
print("Deep    :", deep)`,
    stepByStepWorking: [
      '1. Creating `x = [1, 2]` sets `refcount = 1`; assigning `y = x` increments `refcount = 2`.',
      '2. `del x` decrements `refcount` back to `1`; only deleting `y` drops it to `0`, freeing memory immediately.',
      '3. `copy.copy()` allocates a new outer list pointing to the same inner objects; `copy.deepcopy()` clones inner containers recursively with a memo dict to handle cycles.',
    ],
    practicalExamples: [
      {
        title: 'Observing Reference Counting & Weak Cycles',
        explanation: 'Inspect live reference counts using `sys.getrefcount` (note the call itself adds +1 temporary ref!).',
        code: `import sys

payload = [10, 20, 30]
print("Refcount with payload:", sys.getrefcount(payload) - 1)
alias = payload
print("Refcount after alias :", sys.getrefcount(payload) - 1)
del alias
print("Refcount after del   :", sys.getrefcount(payload) - 1)`,
        expectedOutput: `Refcount with payload: 1
Refcount after alias : 2
Refcount after del   : 1`,
      },
      {
        title: 'Shallow Copy vs Deep Copy on Nested Configs',
        explanation: 'Protect nested config dictionaries before per-request customization.',
        code: `import copy

base_cfg = {"env": "prod", "ports": [80, 443]}
shallow_cfg = base_cfg.copy()
deep_cfg = copy.deepcopy(base_cfg)

shallow_cfg["ports"].append(8080)
print("base_cfg after shallow append:", base_cfg["ports"])
deep_cfg["ports"].append(9000)
print("base_cfg after deep append   :", base_cfg["ports"])`,
        expectedOutput: `base_cfg after shallow append: [80, 443, 8080]
base_cfg after deep append   : [80, 443, 8080]`,
      },
    ],
    realWorldApplications: [
      'Cloning nested API request/response templates safely with `copy.deepcopy()`.',
      'Preventing memory leaks in caches or observer trees with `weakref`.',
      'Using `__slots__` on classes with millions of instances to skip per-object `__dict__` RAM overhead.',
    ],
    completeProgram: {
      title: 'Memory Optimization with `__slots__` & Deep Copy Isolation',
      code: `import copy
import gc

class CompactPoint:
    __slots__ = ("x", "y")  # disables per-instance __dict__
    def __init__(self, x, y):
        self.x = x
        self.y = y

pt = CompactPoint(3, 7)
template = {"layers": [{"units": 64}, {"units": 32}]}
cloned = copy.deepcopy(template)
cloned["layers"][0]["units"] = 128

print(f"Point: ({pt.x}, {pt.y}) | has __dict__? {hasattr(pt, '__dict__')}")
print("Template units:", template["layers"][0]["units"])
print("Cloned units  :", cloned["layers"][0]["units"])
print("GC thresholds :", gc.get_threshold())`,
      expectedOutput: `Point: (3, 7) | has __dict__? False
Template units: 64
Cloned units  : 128
GC thresholds : (700, 10, 10)`,
      explanation:
        'Shows how `__slots__` eliminates per-instance dictionaries to save RAM, demonstrates `deepcopy` isolation, and queries GC generation thresholds.',
    },
    advantages: [
      'Reference counting frees 95%+ of objects deterministically with zero GC pause.',
      '`__slots__` cuts per-instance memory dramatically for data-heavy models.',
    ],
    disadvantages: [
      '`copy.deepcopy` is noticeably slower on huge object graphs than shallow copying.',
    ],
    commonErrors: [
      'Assuming `new_dict = old_dict.copy()` isolates nested lists inside `old_dict`.',
      'Forgetting `sys.getrefcount(x)` includes 1 extra temporary reference from the argument itself.',
      'Holding strong global references to temporary objects expecting GC to collect them.',
    ],
    bestPractices: [
      'Use `copy.deepcopy()` when copying nested mutable structures (`dict` of `list`s).',
      'Consider `__slots__` for small classes instantiated millions of times.',
      'Use `weakref` for caches or parent back-references to break cycles naturally.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'If Python uses Reference Counting, why does it still need a Garbage Collector (`gc`)?',
        answer:
          'Reference counting cannot reclaim reference cycles (e.g., `nodeA.next = nodeB` and `nodeB.next = nodeA`), because both objects stay at refcount >= 1 even when unreachable. The generational GC detects and frees cyclic islands.',
      },
      {
        difficulty: 'Beginner',
        question: 'Differentiate shallow copy vs deep copy.',
        answer:
          'A shallow copy creates a new outer container holding references to the same inner objects. A deep copy recursively clones all nested objects so mutations never leak between copies.',
      },
    ],
    revisionNotes: [
      'Memory cleanup = Reference Counting (immediate) + Generational GC (cycles).',
      '`copy.copy()` = 1 level; `copy.deepcopy()` = recursive full clone.',
      '`__slots__` saves RAM by omitting `__dict__`.',
    ],
  },
  {
    moduleId: 'py-database',
    definition:
      'Database Programming in Python connects applications to relational engines—SQLite (built-in `sqlite3`), MySQL, and PostgreSQL (`psycopg`)—using DB-API 2.0 connections, parameterized cursors, CRUD queries, and ACID transactions.',
    introduction:
      'Every durable app saves users, orders, and logs inside a database. Python includes a zero-install production SQL engine (`sqlite3`) directly in its standard library, and every SQL driver follows the same PEP 249 DB-API pattern.',
    whyWeUseIt:
      'Parameterized queries stop SQL Injection dead in its tracks, while ACID transactions guarantee multi-step financial writes either fully commit or cleanly roll back.',
    detailedExplanation: [
      'SQLite (`sqlite3`) vs MySQL (`mysql-connector-python` / `PyMySQL`) vs PostgreSQL (`psycopg` / `asyncpg`): `sqlite3` ships in Python’s stdlib using `:memory:` or a single file—ideal for local tools, tests, and prototypes. MySQL and PostgreSQL scale to concurrent multi-user web apps.',
      'Parameterized Queries (NEVER f-strings in SQL!): Always pass placeholders (`?` in sqlite3, `%s` in psycopg/MySQL) with a parameter tuple: `cur.execute("SELECT * FROM users WHERE id = ?", (uid,))` so user input can never alter SQL syntax!',
      'CRUD Operations: `CREATE TABLE`, `INSERT`, `SELECT` (`fetchone()` / `fetchall()`), `UPDATE`, `DELETE`.',
      'Transactions (`commit` / `rollback`): `with conn:` in `sqlite3` automatically calls `conn.commit()` on clean exit or `conn.rollback()` if an exception occurs—ensuring atomic transfers.',
    ],
    syntax: `import sqlite3

with sqlite3.connect(":memory:") as conn:
    cur = conn.cursor()
    cur.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)")
    cur.execute("INSERT INTO users (name) VALUES (?)", ("Aarav",))
    rows = cur.execute("SELECT id, name FROM users").fetchall()
    print(rows)`,
    stepByStepWorking: [
      '1. `sqlite3.connect(...)` opens a DB-API connection session.',
      '2. `cur.execute(sql, params)` binds parameters safely at the driver/engine level without string interpolation.',
      '3. On `with conn:` completion, changes commit atomically; on any raised exception, all writes in the transaction roll back cleanly.',
    ],
    practicalExamples: [
      {
        title: 'Complete In-Memory SQLite CRUD & Atomic Transaction',
        explanation: 'Run real SQL CRUD queries in-memory safely using parameterized `?` placeholders.',
        code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.row_factory = sqlite3.Row

with conn:
    conn.execute("CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, enrolled INTEGER)")
    conn.executemany(
        "INSERT INTO courses (title, enrolled) VALUES (?, ?)",
        [("Python Basics", 120), ("FastAPI", 85)],
    )
    conn.execute("UPDATE courses SET enrolled = enrolled + 10 WHERE title = ?", ("FastAPI",))

rows = conn.execute("SELECT title, enrolled FROM courses ORDER BY enrolled DESC").fetchall()
print([dict(r) for r in rows])
conn.close()`,
        expectedOutput: `[{'title': 'Python Basics', 'enrolled': 120}, {'title': 'FastAPI', 'enrolled': 95}]`,
      },
      {
        title: 'Transaction Rollback on Failure',
        explanation: 'Ensure failed mid-way transfers never leave half-updated balances.',
        code: `import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE accounts (name TEXT, bal INT CHECK (bal >= 0))")
conn.execute("INSERT INTO accounts VALUES ('Alice', 100), ('Bob', 50)")
conn.commit()

try:
    with conn:
        conn.execute("UPDATE accounts SET bal = bal + 200 WHERE name = 'Bob'")
        conn.execute("UPDATE accounts SET bal = bal - 200 WHERE name = 'Alice'")  # fails CHECK!
except sqlite3.IntegrityError:
    print("Transaction rolled back automatically!")

print(conn.execute("SELECT name, bal FROM accounts").fetchall())
conn.close()`,
        expectedOutput: `Transaction rolled back automatically!
[('Alice', 100), ('Bob', 50)]`,
      },
    ],
    realWorldApplications: [
      'Transactional e-commerce checkout and banking ledger updates.',
      'Fast local analytics caches using SQLite + WAL mode.',
      'PostgreSQL connections via `psycopg` or SQLAlchemy ORM in Django/FastAPI.',
    ],
    completeProgram: {
      title: 'SQLite Task Repository Mini-Service',
      code: `import sqlite3

class TaskRepo:
    def __init__(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.row_factory = sqlite3.Row
        with self.conn:
            self.conn.execute(
                "CREATE TABLE tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INT DEFAULT 0)"
            )

    def add(self, title):
        with self.conn:
            cur = self.conn.execute("INSERT INTO tasks (title) VALUES (?)", (title,))
            return cur.lastrowid

    def mark_done(self, task_id):
        with self.conn:
            self.conn.execute("UPDATE tasks SET done = 1 WHERE id = ?", (task_id,))

    def list_all(self):
        return [dict(r) for r in self.conn.execute("SELECT * FROM tasks").fetchall()]

repo = TaskRepo()
t1 = repo.add("Learn SQLite")
repo.add("Build REST API")
repo.mark_done(t1)
print(repo.list_all())`,
      expectedOutput: `[{'id': 1, 'title': 'Learn SQLite', 'done': 1}, {'id': 2, 'title': 'Build REST API', 'done': 0}]`,
      explanation:
        'Encapsulates SQLite table initialization, parameterized CRUD writes, `row_factory` dict conversion, and context-managed transactions.',
    },
    advantages: [
      '`sqlite3` works immediately out of the box with zero external database installation.',
      'Unified DB-API 2.0 conventions translate seamlessly to Postgres and MySQL.',
    ],
    disadvantages: [
      'Raw SQL strings without ORMs/validation require careful maintenance on complex joins.',
    ],
    commonErrors: [
      'CRITICAL SECURITY BUG: Building SQL with f-strings (`f"... WHERE name = \'{user}\'"`) — exposes SQL Injection! Always use `?` or `%s` parameters.',
      'Forgetting single-element tuple trailing comma: `(val,)` instead of `(val)`.',
      'Forgetting `conn.commit()` (or `with conn:`) causing inserts to vanish when the program exits.',
    ],
    bestPractices: [
      'ALWAYS parameterize SQL values—never interpolate user strings.',
      'Use `with conn:` for clean atomic commit/rollback transactions.',
      'Close cursors/connections (`contextlib.closing` or explicit `.close()`), or use a connection pool in web servers.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'How do you prevent SQL Injection in Python database queries?',
        answer:
          'Never format or concatenate user variables into SQL strings. Pass SQL placeholders (`?` in sqlite3, `%s` in psycopg/MySQL) with a parameter tuple so the database engine treats inputs strictly as values, never executable SQL.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What does `with sqlite3.connect(...) as conn:` do vs `conn.close()`?',
        answer:
          '`with conn:` manages the *transaction* (commits on success, rolls back on exception), NOT closing the connection! Always still call `conn.close()` when finished.',
      },
    ],
    revisionNotes: [
      'Parameterize ALWAYS: `cur.execute("... WHERE id = ?", (uid,))`.',
      'Remember trailing comma on 1-tuple `(uid,)`.',
      '`with conn:` commits/rolls back transactions; call `conn.close()` to release handle.',
    ],
  },
  {
    moduleId: 'py-api-dev',
    definition:
      'API Development & Integration covers HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), REST principles, status codes, JSON payloads, timeouts/retries, and consuming external APIs using `urllib.request` or the popular `requests`/`httpx` libraries.',
    introduction:
      'Modern applications talk constantly over HTTP/JSON—whether calling weather services, payment gateways, or LLM endpoints. Designing clean REST endpoints and resilient HTTP clients is a core backend skill.',
    whyWeUseIt:
      'Proper status codes, timeouts, JSON schemas, and idempotent retries prevent cascading outages when external APIs slow down or return errors.',
    detailedExplanation: [
      'HTTP Methods & REST Semantics: `GET` (safe, idempotent read), `POST` (create resource/action), `PUT` (full idempotent replace), `PATCH` (partial update), `DELETE` (remove). Status codes: `2xx` Success (`200`, `201`), `4xx` Client Error (`400`, `401`, `403`, `404`, `429`), `5xx` Server Error (`500`, `502`, `503`).',
      'JSON Serialization: `json` converts REST payloads between Python dicts and UTF-8 JSON strings. Set `Content-Type: application/json` and `Accept: application/json` headers.',
      '`requests` / `httpx` vs Built-in `urllib`: In real apps `requests.get(url, params=..., headers=..., timeout=5)` + `resp.raise_for_status()` parses JSON cleanly via `resp.json()`. In zero-dependency scripts, standard library `urllib.request` + `json.loads()` works everywhere!',
      'Resilient API Integration: Always set an explicit `timeout=5` (so hung servers don’t freeze workers forever), check HTTP status with `.raise_for_status()`, reuse `requests.Session()` for connection pooling, and never hardcode Bearer tokens.',
    ],
    syntax: `# Using popular requests library (install: pip install requests)
# resp = requests.get("https://api.example.com/items", params={"limit": 5}, timeout=5)
# resp.raise_for_status()
# data = resp.json()

import json, urllib.parse
query = urllib.parse.urlencode({"page": 1, "sort": "desc"})
payload = json.dumps({"title": "Python API", "active": True})
print("Query:", query, "| Body:", payload)`,
    stepByStepWorking: [
      '1. Build safe query strings with `params={}` / `urllib.parse.urlencode()` and JSON body with `json=payload`.',
      '2. Send HTTP request with explicit `timeout` and Bearer/API headers.',
      '3. Inspect status code (`200-299`), parse JSON response, and handle `429`/`5xx` gracefully.',
    ],
    practicalExamples: [
      {
        title: 'REST Request/Response Payload Router Simulation',
        explanation: 'Build a clean JSON REST dispatcher handling GET, POST, PATCH, and 404 status codes.',
        code: `import json

db = {1: {"id": 1, "name": "Keyboard", "stock": 10}}

def handle_request(method, path, body=None):
    if method == "GET" and path == "/items":
        return 200, json.dumps(list(db.values()))
    if method == "POST" and path == "/items" and body:
        new_id = max(db.keys(), default=0) + 1
        db[new_id] = {"id": new_id, **body}
        return 201, json.dumps(db[new_id])
    return 404, json.dumps({"error": "Not found"})

print(handle_request("POST", "/items", {"name": "Monitor", "stock": 4}))
print(handle_request("GET", "/items"))`,
        expectedOutput: `(201, '{"id": 2, "name": "Monitor", "stock": 4}')
(200, '[{"id": 1, "name": "Keyboard", "stock": 10}, {"id": 2, "name": "Monitor", "stock": 4}]')`,
      },
      {
        title: 'Query Encoding & Exponential Backoff Calculation',
        explanation: 'Safely encode URL query parameters and compute retry delays on rate limits.',
        code: `import urllib.parse

params = urllib.parse.urlencode({"q": "python & fast api", "page": 2})
backoff_delays = [0.5 * (2 ** attempt) for attempt in range(4)]
print("Encoded query:", params)
print("Retry delays (sec):", backoff_delays)`,
        expectedOutput: `Encoded query: q=python+%26+fast+api&page=2
Retry delays (sec): [0.5, 1.0, 2.0, 4.0]`,
      },
    ],
    realWorldApplications: [
      'Integrating payment webhooks (Stripe/Razorpay), weather APIs, and GitHub REST APIs.',
      'Building microservice-to-microservice communication with `httpx.AsyncClient` and `requests.Session()`.',
    ],
    completeProgram: {
      title: 'Standard-Library HTTP Client Builder & JSON Validator',
      code: `import json
import urllib.parse
import urllib.request

def build_api_request(base_url, endpoint, params=None, payload=None, token=None):
    url = f"{base_url.rstrip('/')}/{endpoint.lstrip('/')}"
    if params:
        url = f"{url}?{urllib.parse.urlencode(params)}"
    headers = {"Accept": "application/json"}
    data = None
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(payload).encode("utf-8")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method="POST" if data else "GET")
    return req

req = build_api_request(
    "https://api.example.com",
    "/v1/orders",
    params={"currency": "INR"},
    payload={"item": "Course", "qty": 1},
)
print("Method:", req.get_method())
print("URL   :", req.full_url)
print("Headers:", dict(req.header_items()))`,
      expectedOutput: `Method: POST
URL   : https://api.example.com/v1/orders?currency=INR
Headers: {'Accept': 'application/json', 'Content-type': 'application/json'}`,
      explanation:
        'Constructs an exact standard-library HTTP Request with safe URL query encoding, JSON UTF-8 body, and proper content-type headers.',
    },
    advantages: [
      'JSON maps almost 1-to-1 with Python dicts and lists.',
      '`requests` / `httpx` make auth headers, timeouts, and retries intuitive.',
    ],
    disadvantages: [
      'Omitting `timeout=` on HTTP requests can hang server workers indefinitely.',
    ],
    commonErrors: [
      'Calling `requests.get(url)` without `timeout=5`!',
      'Using `data=dict` instead of `json=dict` when sending JSON body (sends form-encoded instead of JSON!).',
      'Checking `resp.json()` blindly before calling `resp.raise_for_status()` on a 500 HTML error page.',
    ],
    bestPractices: [
      'ALWAYS pass `timeout=(connect_s, read_s)` on every HTTP call.',
      'Use `requests.Session()` (or `httpx.Client`) to reuse TCP/TLS connections.',
      'Validate incoming JSON schemas and never expose API keys in client code.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Difference between `PUT` and `PATCH` in REST APIs?',
        answer:
          '`PUT` replaces the entire target resource representation idempotently, whereas `PATCH` applies a partial update to only the specified fields.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why is `timeout` mandatory in production `requests.get()` calls?',
        answer:
          'Without `timeout`, `requests` waits indefinitely for a stalled TCP socket, exhausting threads or worker processes under third-party outages.',
      },
    ],
    revisionNotes: [
      'GET read, POST create, PUT replace, PATCH partial update, DELETE remove.',
      'Always set `timeout`, call `raise_for_status()`, and pass `json=payload`.',
      'Status codes: 200 OK, 201 Created, 400 Bad Request, 401/403 Auth, 404 Not Found, 429 Rate Limit.',
    ],
  },
  {
    moduleId: 'py-testing',
    definition:
      'Testing and Debugging ensures code reliability through built-in `unittest` assertions, `pytest` fixtures & parametrization, test doubles (`unittest.mock`), interactive debugging (`breakpoint()`/`pdb`), and structured `logging`.',
    introduction:
      'Professional engineers never verify code only by eyeballing `print()` once. Automated test suites catch regressions before deploys, while Python’s `logging` module captures severity-leveled diagnostics cleanly.',
    whyWeUseIt:
      'Unit tests give you fearless refactoring speed, mocking isolates slow networks/DBs cleanly, and structured logging diagnoses production failures fast.',
    detailedExplanation: [
      '`unittest` (Built-in) vs `pytest`: `unittest` subclasses `unittest.TestCase` with `self.assertEqual` / `self.assertRaises`. `pytest` uses plain `assert` statements, `@pytest.fixture` dependency injection, and `@pytest.mark.parametrize` to test dozens of cases cleanly.',
      'Mocking (`unittest.mock`): Replace live APIs, emails, or `datetime` with `Mock` / `MagicMock` / `patch()` so unit tests run deterministically in milliseconds.',
      'Debugging (`pdb` & `breakpoint()`): Inserting `breakpoint()` pauses execution in Python’s interactive debugger (`n` next, `s` step into, `c` continue, `p var` inspect).',
      '`logging` vs `print()`: `logging` provides severity levels (`DEBUG < INFO < WARNING < ERROR < CRITICAL`), timestamps, and configurable file/stream outputs without deleting print statements.',
    ],
    syntax: `import unittest
from unittest.mock import patch

def greet_price(fetch_fn):
    return fetch_fn() * 2

class TestPricing(unittest.TestCase):
    def test_doubles_price(self):
        self.assertEqual(greet_price(lambda: 25), 50)`,
    stepByStepWorking: [
      '1. Test runner discovers `test_*.py` / `Test*` functions and executes each in isolation.',
      '2. `unittest.mock.patch` temporarily swaps a real function/object with a controllable `Mock`, recording calls (`assert_called_once_with`) and restoring the original on exit.',
      '3. `logging` filters messages below the configured threshold (default `WARNING`) cleanly.',
    ],
    practicalExamples: [
      {
        title: 'Running Real `unittest` & `MagicMock` In-Script',
        explanation: 'Execute a self-contained `unittest.TestSuite` and verify `assertRaises` + mocking.',
        code: `import unittest
from unittest.mock import MagicMock

def divide(a, b):
    if b == 0:
        raise ValueError("zero divisor")
    return a / b

class MathTests(unittest.TestCase):
    def test_valid(self):
        self.assertEqual(divide(10, 2), 5.0)

    def test_zero_raises(self):
        with self.assertRaises(ValueError):
            divide(10, 0)

    def test_mock_gateway(self):
        gateway = MagicMock(return_value={"ok": True})
        self.assertTrue(gateway("tx_1")["ok"])
        gateway.assert_called_once_with("tx_1")

res = unittest.TextTestRunner(verbosity=0).run(unittest.defaultTestLoader.loadTestsFromTestCase(MathTests))
print(f"Tests run={res.testsRun}, Passed={res.wasSuccessful()}")`,
        expectedOutput: `Tests run=3, Passed=True`,
      },
      {
        title: 'Configured Structured `logging` Output',
        explanation: 'Emit formatted timestamped logs at `INFO` and `WARNING` levels.',
        code: `import io, logging

stream = io.StringIO()
logger = logging.getLogger("app_demo")
logger.setLevel(logging.INFO)
handler = logging.StreamHandler(stream)
handler.setFormatter(logging.Formatter("%(levelname)s | %(message)s"))
logger.handlers = [handler]

logger.debug("Hidden debug")
logger.info("Service booted")
logger.warning("Cache miss on key=user_42")
print(stream.getvalue().strip())`,
        expectedOutput: `INFO | Service booted
WARNING | Cache miss on key=user_42`,
      },
    ],
    realWorldApplications: [
      'CI/CD GitHub Actions pipelines running `pytest` on every pull request.',
      'Mocking payment APIs and Gemini calls during offline automated testing.',
      'Observability logs shipped from FastAPI/Django containers to Cloud Logging.',
    ],
    completeProgram: {
      title: 'TDD Shopping Cart Test Suite with Mocking',
      code: `import unittest
from unittest.mock import MagicMock

class CheckoutService:
    def __init__(self, tax_api):
        self.tax_api = tax_api

    def total(self, subtotal):
        if subtotal < 0:
            raise ValueError("Negative subtotal")
        rate = self.tax_api.get_rate()
        return round(subtotal * (1 + rate), 2)

class CheckoutTests(unittest.TestCase):
    def test_total_with_tax(self):
        mock_tax = MagicMock()
        mock_tax.get_rate.return_value = 0.18
        svc = CheckoutService(mock_tax)
        self.assertEqual(svc.total(100), 118.0)

    def test_negative_rejected(self):
        svc = CheckoutService(MagicMock())
        with self.assertRaises(ValueError):
            svc.total(-10)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(CheckoutTests)
result = unittest.TextTestRunner(verbosity=0).run(suite)
print(f"Run={result.testsRun}, Failures={len(result.failures)}, OK={result.wasSuccessful()}")`,
      expectedOutput: `Run=2, Failures=0, OK=True`,
      explanation:
        'Tests `CheckoutService` business logic cleanly in isolation using a `MagicMock` tax provider and `assertRaises` boundary testing.',
    },
    advantages: [
      '`pytest` requires zero class boilerplate and scales via clean reusable fixtures.',
      'Mocking makes slow network dependencies fast and deterministic.',
    ],
    disadvantages: [
      'Over-mocking internal implementation details produces brittle tests that pass while real integration fails.',
    ],
    commonErrors: [
      'Using `@patch("module_a.func")` instead of patching *where it is imported/looked up* (`@patch("my_service.func")`).',
      'Leaving `breakpoint()` inside committed production code.',
      'Logging sensitive passwords or API tokens in `INFO`/`ERROR` logs.',
    ],
    bestPractices: [
      'Follow Arrange-Act-Assert in every unit test.',
      'Use `logging` instead of `print()` in libraries and backend services.',
      'Test edge cases: empty inputs, boundary zeros, and raised exceptions.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Intermediate',
        question: 'Why do we use `unittest.mock.patch` at the *import target* rather than where the function was defined?',
        answer:
          'When `service.py` executes `from api import fetch`, `service.py` holds its own local reference `service.fetch`. Patching `api.fetch` would not replace `service.fetch`, so you patch `"service.fetch"`.',
      },
      {
        difficulty: 'Beginner',
        question: 'List Python’s 5 standard logging levels in ascending severity.',
        answer: '`DEBUG` < `INFO` < `WARNING` < `ERROR` < `CRITICAL`.',
      },
    ],
    revisionNotes: [
      '`unittest` (stdlib) & `pytest` (industry standard).',
      'Mock where looked up (`patch("consumer.dep")`), not where defined.',
      'Use `logging` levels instead of `print()` for real services.',
    ],
  },
  {
    moduleId: 'py-type-hints',
    definition:
      'Type Hints (PEP 484) add optional static type annotations (`name: str`, `-> int`, `Optional`, `Union`, `TypeVar` Generics, and `Protocol` structural subtyping) checked by IDEs, `mypy`, and runtime libraries like Pydantic & FastAPI.',
    introduction:
      'Python remains dynamically typed at runtime, so annotations don’t slow execution—yet they unlock catch-bugs-before-running static checks (`mypy`/`pyright`), crystal-clear autocomplete, and automatic API request validation in FastAPI!',
    whyWeUseIt:
      'Large Python codebases rely on type hints so teams refactor confidently without breaking callers expecting `list[str]` instead of `str | None`.',
    detailedExplanation: [
      'Basic Annotations & Built-in Generics: Annotate variables, params, and return types (`def add(a: int, b: int) -> int:`). Python 3.9+ lets you write `list[int]`, `dict[str, float]` directly without importing `List`/`Dict` from `typing`!',
      '`Optional` & `Union` (or `|` syntax): `Optional[str]` means `str | None` (Python 3.10+ supports clean `str | None` and `int | str` directly).',
      'Generics (`TypeVar`, `Generic`): Write type-safe reusable containers/functions (`T = TypeVar("T")`; `def first(items: list[T]) -> T | None:`) that preserve exact item types through callers.',
      'Protocols (Structural Duck Typing): Subclass `typing.Protocol` to define interfaces checked statically *without* forcing classes to inherit from a base class (`class Serializable(Protocol): def to_json(self) -> str: ...`).',
    ],
    syntax: `from typing import Protocol, TypeVar

T = TypeVar("T")

def first_or_none(items: list[T]) -> T | None:
    return items[0] if items else None

class Renderable(Protocol):
    def render(self) -> str: ...`,
    stepByStepWorking: [
      '1. Python stores annotations in `__annotations__` metadata without altering runtime casting.',
      '2. Static type checkers (`mypy`, `pyright`, VS Code Pylance) verify assignments, `None` guards, and generic constraints offline.',
      '3. Frameworks like FastAPI & Pydantic inspect `__annotations__` at startup to validate incoming JSON automatically.',
    ],
    practicalExamples: [
      {
        title: 'Built-in Generics, `Optional`/`|`, and `TypeVar`',
        explanation: 'Combine modern 3.10+ union syntax with generic helper functions.',
        code: `from typing import TypeVar

T = TypeVar("T")

def pick_first(items: list[T], default: T) -> T:
    return items[0] if items else default

def format_user(name: str, badge: str | None = None) -> str:
    return f"{name} [{badge}]" if badge else name

print(pick_first([10, 20], 0))
print(format_user("Nikhil", "PRO"))
print("Annotations:", format_user.__annotations__)`,
        expectedOutput: `10
Nikhil [PRO]
Annotations: {'name': <class 'str'>, 'badge': str | None, 'return': <class 'str'>}`,
      },
      {
        title: 'Structural Typing with `typing.Protocol`',
        explanation: 'Accept any object matching a method signature without inheritance coupling.',
        code: `from typing import Protocol

class HasArea(Protocol):
    def area(self) -> float: ...

class Square:
    def __init__(self, side: float):
        self.side = side
    def area(self) -> float:
        return self.side * self.side

def print_area(shape: HasArea) -> None:
    print(f"Area: {shape.area():.2f}")

print_area(Square(4.5))`,
        expectedOutput: `Area: 20.25`,
      },
    ],
    realWorldApplications: [
      'FastAPI route schemas & automatic OpenAPI documentation powered by type hints.',
      'Enterprise Python monorepos enforcing strict `mypy` CI checks.',
      'Static duck typing in library APIs using `Protocol`.',
    ],
    completeProgram: {
      title: 'Type-Safe Generic Repository with `Protocol` & `TypeVar`',
      code: `from typing import Generic, Protocol, TypeVar

class Identifiable(Protocol):
    id: int

T = TypeVar("T", bound=Identifiable)

class InMemoryStore(Generic[T]):
    def __init__(self) -> None:
        self._items: dict[int, T] = {}

    def save(self, entity: T) -> None:
        self._items[entity.id] = entity

    def find(self, entity_id: int) -> T | None:
        return self._items.get(entity_id)

class CourseRecord:
    def __init__(self, id: int, title: str) -> None:
        self.id = id
        self.title = title

store = InMemoryStore[CourseRecord]()
store.save(CourseRecord(101, "Python Type Hints"))
found = store.find(101)
print(found.title if found else "Missing")`,
      expectedOutput: `Python Type Hints`,
      explanation:
        'Builds a type-safe generic repository (`Generic[T]`) constrained to a structural `Identifiable` Protocol.',
    },
    advantages: [
      'Catches `NoneType` and mismatched type bugs before code ever ships.',
      'Supercharges IDE autocomplete and inline docs.',
    ],
    disadvantages: [
      'Annotations are NOT enforced at runtime by plain Python unless paired with Pydantic/FastAPI or `mypy`.',
    ],
    commonErrors: [
      'Expecting `def f(x: int):` to throw a `TypeError` automatically if called with `"hello"`—plain Python ignores type hints at runtime!',
      'Using `Optional[int]` without narrowing `if x is not None:` before math.',
    ],
    bestPractices: [
      'Use `list[T]`, `dict[K, V]`, `T | None` on Python 3.10+.',
      'Prefer `Protocol` over `ABC` when decoupling library interfaces.',
      'Run `mypy` or `pyright` in CI on typed packages.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Do Python type hints enforce types at runtime?',
        answer:
          'No—CPython stores them in `__annotations__` and ignores them during execution. They are enforced statically by tools like `mypy`/`pyright`, or explicitly at runtime by validation libraries like Pydantic.',
      },
      {
        difficulty: 'Intermediate',
        question: 'How does `typing.Protocol` differ from `abc.ABC`?',
        answer:
          '`ABC` uses nominal subtyping (classes must explicitly inherit from the base class). `Protocol` uses structural subtyping (static duck typing)—any class implementing the expected methods satisfies the Protocol without inheriting from it.',
      },
    ],
    revisionNotes: [
      'Python 3.10+: `list[int]`, `dict[str, int]`, `str | None`.',
      '`TypeVar` + `Generic` preserve types; `Protocol` provides static duck typing.',
      'Static type hints don’t block runtime calls without Pydantic/`mypy`.',
    ],
  },
  {
    moduleId: 'py-backend',
    definition:
      'Python Backend Development powers web servers and REST/GraphQL APIs using three major frameworks—Flask (minimal WSGI micro-framework), Django (batteries-included MVT monolith framework), and FastAPI (high-speed async ASGI API framework with automatic Pydantic validation).',
    introduction:
      'From startups shipping ML APIs to giants like Instagram and Spotify, Python dominates backend engineering by matching framework size to project scope.',
    whyWeUseIt:
      'Choosing wisely between Flask, Django, and FastAPI saves months of engineering—using FastAPI for typed async APIs, Django for admin-heavy full-stack systems, and Flask for lightweight custom services.',
    detailedExplanation: [
      'Flask (WSGI Micro-framework): Simple, unopinionated core (`@app.route("/hello")`), huge extension library. Great for small REST services and prototypes.',
      'Django (Batteries-Included MVT): Ships ORM, auto-generated Admin panel, Auth, CSRF protection, migrations, and templating out of the box—unbeatable for content/e-commerce platforms.',
      'FastAPI (ASGI Async + Pydantic): Built on Starlette & Pydantic. Uses Python type hints to validate JSON bodies, serialize responses, run `async def` natively, and auto-generate Swagger/OpenAPI docs!',
      'Routing, Middleware & Auth: Routes map HTTP verb + path (`/users/{id}`) to handlers; Middleware intercepts every request/response globally (CORS, request timing, JWT verification); Auth typically uses JWT Bearer tokens (stateless APIs) or signed HttpOnly session cookies (Django web apps).',
    ],
    syntax: `# FastAPI clean typed route pattern:
# from fastapi import FastAPI, Depends
# app = FastAPI()
#
# @app.get("/items/{item_id}")
# async def read_item(item_id: int, q: str | None = None):
#     return {"item_id": item_id, "q": q}

# Standard-library WSGI/route registry illustration:
routes = {}
def route(path):
    def reg(fn):
        routes[path] = fn
        return fn
    return reg`,
    stepByStepWorking: [
      '1. Client sends HTTP request -> ASGI/WSGI server (Uvicorn/Gunicorn) passes it through Middleware.',
      '2. Router matches path & method (`/users/42`, `GET`), parsing path/query params and validating JSON schema.',
      '3. Auth dependency verifies JWT/session -> handler queries DB -> returns JSON + HTTP status.',
    ],
    practicalExamples: [
      {
        title: 'Mini Decorator Router + Middleware Pipeline (Framework Internals)',
        explanation: 'See how Flask/FastAPI decorators and middleware chains work under the hood in pure Python.',
        code: `ROUTES = {}

def get(path):
    def decorator(fn):
        ROUTES[("GET", path)] = fn
        return fn
    return decorator

@get("/health")
def health():
    return {"status": "ok", "framework": "mini-asgi"}

def dispatch(method, path):
    handler = ROUTES.get((method, path))
    if not handler:
        return 404, {"error": "Route not found"}
    return 200, handler()

print(dispatch("GET", "/health"))
print(dispatch("GET", "/missing"))`,
        expectedOutput: `(200, {'status': 'ok', 'framework': 'mini-asgi'})
(404, {'error': 'Route not found'})`,
      },
      {
        title: 'Token Auth Guard & Middleware Simulation',
        explanation: 'Enforce bearer-token authentication cleanly across protected backend endpoints.',
        code: `VALID_TOKENS = {"tok_admin": "admin", "tok_user": "learner"}

def require_auth(headers, handler):
    auth = headers.get("Authorization", "")
    token = auth.removeprefix("Bearer ").strip()
    role = VALID_TOKENS.get(token)
    if not role:
        return 401, {"error": "Unauthorized"}
    return handler(role)

print(require_auth({"Authorization": "Bearer tok_admin"}, lambda r: (200, {"role": r})))
print(require_auth({}, lambda r: (200, {"role": r})))`,
        expectedOutput: `(200, {'role': 'admin'})
(401, {'error': 'Unauthorized'})`,
      },
    ],
    realWorldApplications: [
      'FastAPI ML inference microservices serving LLMs and vector search.',
      'Django powering large marketplaces, SaaS dashboards, and internal admin portals.',
      'Flask webhooks, microservices, and lightweight internal REST APIs.',
    ],
    completeProgram: {
      title: 'End-to-End Mini REST Micro-Framework (Routing + Middleware + Validation)',
      code: `class MiniApp:
    def __init__(self):
        self.routes = {}
        self.middlewares = []

    def middleware(self, fn):
        self.middlewares.append(fn)
        return fn

    def route(self, method, path):
        def decorator(fn):
            self.routes[(method, path)] = fn
            return fn
        return decorator

    def handle(self, req):
        def core(r):
            fn = self.routes.get((r["method"], r["path"]))
            return fn(r) if fn else (404, {"error": "Not found"})
        call = core
        for mw in reversed(self.middlewares):
            prev = call
            call = lambda r, m=mw, nxt=prev: m(r, nxt)
        return call(req)

app = MiniApp()

@app.middleware
def auth_mw(req, call_next):
    if req.get("protected") and req.get("token") != "secret":
        return 403, {"error": "Forbidden"}
    return call_next(req)

@app.route("POST", "/courses")
def create_course(req):
    return 201, {"created": req["body"]["name"]}

print(app.handle({"method": "POST", "path": "/courses", "protected": True, "token": "bad"}))
print(app.handle({"method": "POST", "path": "/courses", "protected": True, "token": "secret", "body": {"name": "Python Pro"}}))`,
      expectedOutput: `(403, {'error': 'Forbidden'})
(201, {'created': 'Python Pro'})`,
      explanation:
        'Demonstrates decorator-based HTTP routing, ordered middleware wrapping, and protected endpoint dispatching cleanly in pure Python.',
    },
    advantages: [
      'FastAPI delivers near-Node/Go async I/O throughput with automatic OpenAPI docs.',
      'Django provides battle-tested security (ORM, CSRF, password hashing) by default.',
    ],
    disadvantages: [
      'WSGI servers (Flask/Django sync) need multiple worker processes for concurrency compared to ASGI async.',
    ],
    commonErrors: [
      'Running Flask’s built-in `app.run()` dev server in production instead of Gunicorn / Uvicorn.',
      'Writing `async def` FastAPI routes that call synchronous SQLAlchemy/requests without `asyncio.to_thread` (freezes the event loop!).',
      'Forgetting CORS headers or trusting unverified JWT payloads (`decode(..., verify_signature=False)`).',
    ],
    bestPractices: [
      'Use Gunicorn + Uvicorn workers (`uvicorn main:app`) for ASGI/FastAPI production deploys.',
      'Keep business logic in service modules separate from HTTP route handlers.',
      'Validate every input payload via Pydantic models or Django Forms/Serializers.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Compare Flask, Django, and FastAPI—when would you pick each?',
        answer:
          'Pick Django for full-stack apps needing Admin, Auth, ORM, and migrations out of the box; Flask for minimal sync microservices; FastAPI for high-concurrency typed async REST APIs with automatic OpenAPI docs.',
      },
      {
        difficulty: 'Intermediate',
        question: 'What is the difference between WSGI and ASGI?',
        answer:
          'WSGI (Flask, traditional Django) is synchronous—one request occupies a worker thread until finished. ASGI (FastAPI, Starlette, async Django) supports async/await concurrency, WebSockets, and HTTP/2.',
      },
    ],
    revisionNotes: [
      'Flask (micro WSGI), Django (full MVT + ORM/Admin), FastAPI (async ASGI + Pydantic).',
      'Middleware wraps every request/response (CORS, logging, auth).',
      'Run production with Uvicorn/Gunicorn, never dev server.',
    ],
  },
  {
    moduleId: 'py-data-analysis',
    definition:
      'Data Analysis Fundamentals uses NumPy (`ndarray` vectorized C-speed arrays) and Pandas (`Series` & `DataFrame` tabular structures) for loading CSV/JSON datasets, cleaning missing/duplicate records, filtering, and aggregating insights.',
    introduction:
      'Looping over 1 million numbers in plain Python takes noticeable time; NumPy stores typed contiguous arrays executing vectorized operations in C, while Pandas builds spreadsheet-like labeled DataFrames directly on top of NumPy.',
    whyWeUseIt:
      'Real-world datasets are messy (missing `NaN`s, duplicates, inconsistent types). Vectorized NumPy/Pandas cleaning transforms raw CSV chaos into clean analytics & ML features in seconds.',
    detailedExplanation: [
      'NumPy (`import numpy as np`): N-dimensional homogeneous arrays (`np.array`, `np.zeros`, `np.arange`), vectorized math (`arr * 2 + 1` applies to all elements without Python `for` loops!), broadcasting, boolean masking (`arr[arr > 50]`), and aggregations (`mean`, `std`, `sum`).',
      'Pandas (`import pandas as pd`): `Series` (1D labeled column) and `DataFrame` (2D labeled table). Load files via `pd.read_csv("sales.csv")` and inspect with `.head()`, `.info()`, `.describe()`.',
      'Data Cleaning: Handle missing values (`df.isna().sum()`, `df.dropna()`, `df.fillna(value)`), remove duplicates (`df.drop_duplicates()`), normalize string columns (`df["city"].str.strip().str.title()`), and cast types (`pd.to_numeric`).',
      'Grouping & Analysis: Filter rows (`df[df["revenue"] > 1000]`) and aggregate (`df.groupby("category")["revenue"].agg(["sum", "mean", "count"])`).',
    ],
    syntax: `# NumPy + Pandas pattern (install: pip install numpy pandas)
# import numpy as np
# import pandas as pd
# df = pd.read_csv("sales.csv")
# df["amount"] = df["amount"].fillna(df["amount"].median())
# summary = df.groupby("region")["amount"].sum()

# Vectorized-style math & table cleaning in pure Python:
raw_scores = [88, None, 92, 88, 76, None]
valid = [x for x in raw_scores if x is not None]
mean_val = round(sum(valid) / len(valid), 1)
cleaned = [mean_val if x is None else x for x in raw_scores]
print("Cleaned:", cleaned)`,
    stepByStepWorking: [
      '1. Inspect schema and missing counts (`df.info()`, `df.isna().sum()`).',
      '2. Clean types, trim whitespace, drop duplicates, and impute or drop `NaN` values.',
      '3. Filter with vectorized boolean masks and group/aggregate cleanly.',
    ],
    practicalExamples: [
      {
        title: 'Data Cleaning Pipeline (Imputing Missing Values & Deduplication)',
        explanation: 'Mirror exact Pandas `dropna`/`fillna`/`drop_duplicates` workflows cleanly.',
        code: `raw_rows = [
    {"city": " delhi ", "sales": 1200},
    {"city": "Mumbai", "sales": None},
    {"city": "Delhi", "sales": 1200},  # duplicate after normalization!
    {"city": "Pune", "sales": 900},
]

seen = set()
clean = []
valid_sales = [r["sales"] for r in raw_rows if r["sales"] is not None]
avg_sales = sum(valid_sales) / len(valid_sales)

for r in raw_rows:
    city = r["city"].strip().title()
    val = avg_sales if r["sales"] is None else r["sales"]
    key = (city, val)
    if key not in seen:
        seen.add(key)
        clean.append({"city": city, "sales": val})

print("Cleaned rows:", clean)`,
        expectedOutput: `Cleaned rows: [{'city': 'Delhi', 'sales': 1200}, {'city': 'Mumbai', 'sales': 1050.0}, {'city': 'Pune', 'sales': 900}]`,
      },
      {
        title: 'Group-By Revenue Aggregation Using `collections.defaultdict`',
        explanation: 'Perform SQL/Pandas-style `groupby().sum()` aggregation cleanly.',
        code: `from collections import defaultdict

orders = [("North", 450), ("South", 300), ("North", 550), ("West", 200)]
totals = defaultdict(int)
for region, amt in orders:
    totals[region] += amt

print("Regional Revenue:", dict(totals))`,
        expectedOutput: `Regional Revenue: {'North': 1000, 'South': 300, 'West': 200}`,
      },
    ],
    realWorldApplications: [
      'Exploratory Data Analysis (EDA) on CSV sales, telemetry, and customer churn datasets.',
      'Feature engineering before training Scikit-Learn or PyTorch models.',
      'Automated financial ETL cleaning pipelines.',
    ],
    completeProgram: {
      title: 'CSV Dataset Analyzer & Cleaner',
      code: `import csv
import io
import statistics
from collections import defaultdict

RAW_CSV = """product,category,price
Laptop,Tech,65000
Mouse,Tech,
Desk,Furniture,12000
Laptop,Tech,65000
Chair,Furniture,8500"""

rows = list(csv.DictReader(io.StringIO(RAW_CSV)))
prices = [float(r["price"]) for r in rows if r["price"]]
median_price = statistics.median(prices)

deduped = {}
for r in rows:
    p = float(r["price"]) if r["price"] else median_price
    deduped[(r["product"], r["category"])] = p

cat_totals = defaultdict(float)
for (_, cat), price in deduped.items():
    cat_totals[cat] += price

print("Median fill value:", median_price)
print("Unique products  :", len(deduped))
print("Category totals  :", dict(cat_totals))`,
      expectedOutput: `Median fill value: 12000.0
Unique products  : 4
Category totals  : {'Tech': 77000.0, 'Furniture': 20500.0}`,
      explanation:
        'Implements an end-to-end CSV cleaning workflow: computing median imputation, deduplicating records, and grouping totals by category.',
    },
    advantages: [
      'NumPy vectorization runs 10x–100x faster than Python loops on large arrays.',
      'Pandas DataFrames express joins, pivots, rolling averages, and CSV export in 1 line.',
    ],
    disadvantages: [
      'Using `.iterrows()` loops over a million-row DataFrame loses vectorization benefits.',
    ],
    commonErrors: [
      'Pandas `SettingWithCopyWarning`: filtering `sub = df[...]` then mutating `sub["col"] = ...` — use `df.loc[mask, "col"] = ...` or `.copy()`.',
      'Using Python `and`/`or` between Pandas boolean Series instead of `&`, `|` with parentheses `(df["a"] > 1) & (df["b"] < 5)`.',
    ],
    bestPractices: [
      'Avoid row-by-row `.iterrows()`; prefer vectorized operations or `.loc`.',
      'Inspect `.isna().sum()` and `.dtypes` immediately after `pd.read_csv()`.',
      'Always copy subsets (`df_sub = df[...].copy()`) before transforming.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why is a NumPy array dramatically faster than a Python list for numerical math?',
        answer:
          'A Python `list` holds pointers to scattered heap-allocated Python objects and requires dynamic type checking per element. A NumPy `ndarray` stores homogeneous C primitive values contiguously in memory and runs vectorized C/SIMD instructions.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Contrast `.loc` vs `.iloc` in Pandas.',
        answer:
          '`.loc` selects rows/columns by explicit *labels* (and inclusive end slices `loc[0:2]`). `.iloc` selects strictly by zero-based *integer position* (and exclusive end slices `iloc[0:2]`).',
      },
    ],
    revisionNotes: [
      'NumPy: vectorized arrays, broadcasting, boolean masks.',
      'Pandas: `read_csv()`, `isna()`, `fillna()`, `drop_duplicates()`, `groupby()`.',
      'Use `df.loc[mask, col]` and `&`/`|` instead of `and`/`or`.',
    ],
  },
  {
    moduleId: 'py-deployment',
    definition:
      'Deployment and Professional Tools turns local Python scripts into reproducible production software using virtual environments (`venv`), pinned dependency manifests (`requirements.txt` / `pyproject.toml`), Git/GitHub workflows, Docker containers, and cloud hosting.',
    introduction:
      '"It works on my machine!" happens when dependencies, OS packages, or Python versions drift between laptops and servers. Virtual environments + Git + Docker eliminate environment drift completely.',
    whyWeUseIt:
      'Professional Python teams rely on clean virtual environments, locked dependencies, atomic Git commits, and slim Docker images for reliable zero-downtime cloud deployments.',
    detailedExplanation: [
      'Virtual Environments (`venv`): Isolate each project’s packages (`python3 -m venv .venv`, activate with `source .venv/bin/activate` or `.venv\\Scripts\\activate`) so Project A’s Django 4 doesn’t clash with Project B’s Django 5.',
      '`requirements.txt` & `pyproject.toml`: Freeze tested versions (`pip freeze > requirements.txt`) or separate direct dependencies cleanly in `pyproject.toml` so CI/Docker installs identical libraries (`pip install -r requirements.txt`).',
      'Git & GitHub: Always include `.gitignore` (ignoring `.venv/`, `__pycache__/`, `.env`, `*.pyc`!). Use feature branches (`git checkout -b feat/api`), clear commits, and GitHub Actions CI (`pytest` + `ruff`/`flake8`).',
      'Docker Fundamentals: A `Dockerfile` starting from `FROM python:3.11-slim` copies `requirements.txt` BEFORE copying app code (maximizing Docker layer caching!), runs `pip install --no-cache-dir -r requirements.txt`, runs as a non-root user, and boots with `CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`.',
      'Production Deployment Checklist: Read secrets strictly from environment variables (`os.environ`), bind `0.0.0.0`, disable `debug=True`, add healthcheck endpoints (`/health`), and use multi-worker process managers (Gunicorn/Uvicorn).',
    ],
    syntax: `# Dockerfile (Production Best Practice)
# FROM python:3.11-slim
# WORKDIR /app
# COPY requirements.txt .
# RUN pip install --no-cache-dir -r requirements.txt
# COPY . .
# CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

import os
port = int(os.environ.get("PORT", "8000"))
env_mode = os.environ.get("APP_ENV", "production")
print(f"Boot config -> env={env_mode}, port={port}")`,
    stepByStepWorking: [
      '1. Isolate deps locally in `.venv` and exclude `.venv` + `.env` + `__pycache__` in `.gitignore`.',
      '2. Copy `requirements.txt` first in `Dockerfile` so Docker reuses cached dependency layers when only `.py` files change.',
      '3. Run automated tests (`pytest`) in CI before building/pushing the container.',
      '4. Start container injecting secrets via cloud Secret Manager / environment variables.',
    ],
    practicalExamples: [
      {
        title: 'Environment Configuration Loader & Secret Guard',
        explanation: 'Load runtime settings cleanly with safe defaults and validate required keys.',
        code: `import os

def load_runtime_config(env):
    debug = env.get("DEBUG", "false").lower() == "true"
    port = int(env.get("PORT", "3000"))
    if debug and env.get("APP_ENV") == "production":
        raise RuntimeError("DEBUG must never be enabled in production!")
    return {"port": port, "debug": debug, "env": env.get("APP_ENV", "dev")}

print(load_runtime_config({"APP_ENV": "production", "PORT": "8000"}))`,
        expectedOutput: `{'port': 8000, 'debug': False, 'env': 'production'}`,
      },
      {
        title: 'Generating a Clean `requirements.txt` & `.gitignore` Spec',
        explanation: 'Inspect standard project scaffolding artifacts.',
        code: `gitignore_entries = [".venv/", "__pycache__/", "*.pyc", ".env", "dist/"]
reqs = ["fastapi==0.115.0", "uvicorn[standard]==0.32.0", "pytest==8.3.3"]
print(".gitignore:", ", ".join(gitignore_entries))
print("requirements.txt:", " | ".join(reqs))`,
        expectedOutput: `.gitignore: .venv/, __pycache__/, *.pyc, .env, dist/
requirements.txt: fastapi==0.115.0 | uvicorn[standard]==0.32.0 | pytest==8.3.3`,
      },
    ],
    realWorldApplications: [
      'Shipping containerized FastAPI/Django APIs to Cloud Run, AWS ECS, Railway, or Render.',
      'Automated GitHub Actions CI running lint + unit tests + Docker build on pull requests.',
    ],
    completeProgram: {
      title: 'Pre-Deployment Health & Manifest Verifier',
      code: `def verify_release(config, files):
    issues = []
    if ".env" in files:
        issues.append("CRITICAL: .env file must not be committed to repo")
    if "requirements.txt" not in files and "pyproject.toml" not in files:
        issues.append("Missing dependency manifest")
    if config.get("debug"):
        issues.append("Disable debug mode before deploy")
    return {"ready": len(issues) == 0, "issues": issues}

print("Check 1:", verify_release({"debug": False}, ["main.py", "requirements.txt", "Dockerfile"]))
print("Check 2:", verify_release({"debug": True}, ["main.py", ".env"]))`,
      expectedOutput: `Check 1: {'ready': True, 'issues': []}
Check 2: {'ready': False, 'issues': ['CRITICAL: .env file must not be committed to repo', 'Missing dependency manifest', 'Disable debug mode before deploy']}`,
      explanation:
        'Validates common production deployment hygiene checks: no committed `.env` secrets, valid dependency manifests, and disabled debug mode.',
    },
    advantages: [
      'Docker containers behave identically across laptop, CI, and cloud.',
      '`venv` + pinned manifests eliminate "works on my machine" failures.',
    ],
    disadvantages: [
      'Unoptimized `FROM python:3.11` images exceed 1GB—use `-slim` bases and `.dockerignore`.',
    ],
    commonErrors: [
      'Committing `.env` secrets, `venv/`, or `__pycache__/` to GitHub.',
      'Binding app to `127.0.0.1` inside Docker instead of `0.0.0.0` (makes container unreachable externally!).',
      'Copying `.` before `requirements.txt` in `Dockerfile`, busting the slow `pip install` cache on every code edit.',
    ],
    bestPractices: [
      'Always maintain `.gitignore` and `.dockerignore`.',
      'Copy `requirements.txt` and `pip install` *before* `COPY . .` in your `Dockerfile`.',
      'Bind containers to `0.0.0.0`, use `python:3.11-slim`, and load secrets from `os.environ`.',
    ],
    interviewQuestions: [
      {
        difficulty: 'Beginner',
        question: 'Why should `.venv/` and `.env` NEVER be committed to Git?',
        answer:
          '`.venv/` is massive and OS/architecture-specific (anyone can recreate it from `requirements.txt`), while `.env` contains private API keys and database credentials that would be leaked in Git history.',
      },
      {
        difficulty: 'Intermediate',
        question: 'Why do Dockerfiles copy `requirements.txt` and run `pip install` BEFORE copying source files?',
        answer:
          'Docker caches image layers sequentially. Copying `requirements.txt` first lets Docker reuse the cached `pip install` layer whenever application `.py` files change, making rebuilds dramatically faster.',
      },
    ],
    revisionNotes: [
      '`python3 -m venv .venv` + `pip freeze > requirements.txt`.',
      '`.gitignore`: `.venv/`, `__pycache__/`, `.env`.',
      'Docker: `python:3.11-slim`, copy `requirements.txt` first, bind `0.0.0.0`.',
    ],
  },
];
