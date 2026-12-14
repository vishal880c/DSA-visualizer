import type { PythonGuideChapter } from '../../../types/pythonGuide';

export const PYTHON_GUIDE_TRACK5_CHAPTERS: PythonGuideChapter[] = [
  {
    id: 'pyg-ch17-advanced-python',
    order: 17,
    track: 'advanced-async',
    title: 'Chapter 17: Decorators, Generators, Context Managers & Regex',
    shortTitle: 'Decorators & Regex',
    estimatedMinutes: 25,
    overview:
      'Function & parameterized decorators with @functools.wraps, stacking order, class decorators, @lru_cache, Generators (yield vs return, yield from, one-shot exhaustion, itertools), custom context managers (class vs @contextmanager), and Regular Expressions (re module, metacharacters, character classes, capturing groups).',
    subtopics: [
      'Decorators & @functools.wraps',
      'Generators, yield & itertools',
      'Context Managers (__enter__ / __exit__)',
      'Regular Expressions (re Module)',
    ],
    sections: [
      {
        id: 'decorators',
        title: '17.1 Decorators & @functools.wraps',
        summary: 'Wrap functions cleanly to add logging, auth checks, caching, or timing without editing source code.',
        paragraphs: [
          'A decorator takes a function and returns an enhanced wrapper accepting (*args, **kwargs). Always apply @functools.wraps(func) on the inner wrapper so __name__ and __doc__ are preserved. When stacking multiple decorators, they apply bottom-to-top.',
        ],
        codeSnippets: [
          {
            title: 'Parameterized Decorator, @wraps & @lru_cache',
            code: `import functools

def repeat(times: int):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def notify(msg: str) -> str:
    """Send a quick alert."""
    print("Alert:", msg)
    return msg

notify("Build Passed")
print("Preserved name & doc:", notify.__name__, "|", notify.__doc__)

@functools.lru_cache(maxsize=64)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print("fib(35) instant:", fib(35))`,
            expectedOutput: `Alert: Build Passed
Alert: Build Passed
Alert: Build Passed
Preserved name & doc: notify | Send a quick alert.
fib(35) instant: 9227465`,
          },
        ],
      },
      {
        id: 'generators-itertools',
        title: '17.2 Generators, yield, yield from & itertools',
        summary: 'Produce streams lazily one item at a time in O(1) memory.',
        paragraphs: [
          'Unlike return (which destroys the frame), yield pauses execution and saves local state until the next next() call. Beware generator exhaustion: a generator can only be iterated once! Use (x for x in seq) for compact generator expressions and itertools (islice, chain, groupby, product) for lazy pipelines.',
        ],
        table: {
          caption: 'Useful itertools Building Blocks',
          headers: ['Function', 'Purpose', 'Example'],
          rows: [
            ['chain(a, b)', 'Concatenate iterables lazily', 'chain([1, 2], [3]) -> 1, 2, 3'],
            ['islice(it, stop)', 'Slice an iterator without list()', 'islice(gen, 5)'],
            ['count(start, step)', 'Infinite arithmetic stream', 'count(10, 2)'],
            ['cycle(seq)', 'Infinite round-robin repetition', 'cycle(["A", "B"])'],
            ['accumulate(seq)', 'Running sums / prefixes', 'accumulate([1, 2, 3]) -> 1, 3, 6'],
            ['product(a, b)', 'Cartesian product pairs', 'product([0, 1], repeat=2)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Generator Function, yield from & Lazy Memory',
            code: `from itertools import islice

def countdown(n: int):
    while n > 0:
        yield n
        n -= 1

def combined_stream():
    yield from countdown(3)
    yield "GO!"

print("Stream:", list(combined_stream()))

# Lazy squares of first million numbers (tiny memory!)
lazy_sq = (x * x for x in range(1_000_000))
print("First 5 squares:", list(islice(lazy_sq, 5)))`,
            expectedOutput: `Stream: [3, 2, 1, 'GO!']
First 5 squares: [0, 1, 4, 9, 16]`,
          },
        ],
      },
      {
        id: 'context-managers-regex',
        title: '17.3 Context Managers & Regular Expressions (re)',
        summary: 'Guarantee setup/teardown via with, and match/extract text patterns via raw regex strings.',
        paragraphs: [
          'Context managers guarantee cleanup in __exit__(exc_type, exc_val, exc_tb) or after yield inside @contextlib.contextmanager—even when an exception happens inside the with block.',
          'Regular expressions use r"..." raw strings with re.search() (anywhere), re.match() (start only), re.fullmatch() (entire string), re.findall() (all matches), and re.sub() (replace). Prefer non-capturing (?:...) when grouping without capturing.',
        ],
        table: {
          caption: 'Key Regex Character Classes & Quantifiers',
          headers: ['Token', 'Matches', 'Token', 'Matches'],
          rows: [
            ['\\d / \\D', 'Digit [0-9] / Non-digit', '^ / $', 'Start / End of string'],
            ['\\w / \\W', 'Word char / Non-word char', '* / + / ?', '0+ / 1+ / 0 or 1'],
            ['\\s / \\S', 'Whitespace / Non-whitespace', '{m,n}', 'Between m and n repeats'],
            ['\\b', 'Word boundary', '(?:...)', 'Non-capturing group'],
          ],
        },
        codeSnippets: [
          {
            title: '@contextmanager + Compiled Regex Extraction',
            code: `from contextlib import contextmanager
import re

@contextmanager
def managed_step(label: str):
    print(f"[START] {label}")
    try:
        yield label
    finally:
        print(f"[END]   {label}")

with managed_step("Log Parser"):
    log = "User alice_99 logged in from 192.168.1.10; backup id=404"
    email_or_ip = re.compile(r"(\\d+\\.\\d+\\.\\d+\\.\\d+)")
    ips = email_or_ip.findall(log)
    digits = re.findall(r"\\b\\d+\\b", log)
    masked = re.sub(r"\\d", "#", "Pin: 9482")
    print("IPs:", ips, "| Whole numbers:", digits, "| Masked:", masked)`,
            expectedOutput: `[START] Log Parser
IPs: ['192.168.1.10'] | Whole numbers: ['192', '168', '1', '10', '404'] | Masked: Pin: ####
[END]   Log Parser`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Always decorate wrappers with @functools.wraps(func) to retain metadata.',
      'yield makes a function a lazy generator; remember generators exhaust after one pass.',
      'Context managers guarantee teardown via __exit__ or try/finally inside @contextmanager.',
      'Always write regex patterns as raw strings r"..." and prefer re.compile() for reused patterns.',
    ],
  },
  {
    id: 'pyg-ch18-concurrency-async',
    order: 18,
    track: 'advanced-async',
    title: 'Chapter 18: Concurrent & Asynchronous Programming',
    shortTitle: 'Concurrency & Async',
    estimatedMinutes: 22,
    overview:
      'Concurrency vs Parallelism, I/O-bound vs CPU-bound decision matrix, threading (Thread, Lock, RLock, Semaphore, Event, Condition), multiprocessing (Pool, Process, Queue, Pipe), concurrent.futures (ThreadPoolExecutor & ProcessPoolExecutor), and asyncio (Event Loop, async/await, create_task, gather, async with).',
    subtopics: [
      'Concurrency vs Parallelism',
      'I/O-Bound vs CPU-Bound Matrix',
      'threading & Locks',
      'multiprocessing & IPC',
      'concurrent.futures Executors',
      'asyncio Coroutines & gather',
    ],
    sections: [
      {
        id: 'concurrency-vs-parallelism',
        title: '18.1 Concurrency vs Parallelism & Tool Selection',
        summary: 'Pick asyncio or threading for I/O waits; pick multiprocessing for true multi-core CPU math.',
        paragraphs: [
          'Concurrency is managing multiple overlapping tasks (like interleaving network waits on one core), while Parallelism is running computations literally simultaneously across multiple CPU cores.',
          'Because CPython has the Global Interpreter Lock (GIL), only one thread executes Python bytecode per process at a time—making threading ideal for I/O-bound workloads (HTTP, DB, disk) while multiprocessing bypasses the GIL with separate OS processes for CPU-bound crunching.',
        ],
        table: {
          caption: 'asyncio vs threading vs multiprocessing Comparison',
          headers: ['Dimension', 'asyncio', 'threading', 'multiprocessing'],
          rows: [
            ['Best For', 'High-concurrency I/O (APIs, sockets)', 'Blocking I/O libs (DB drivers, files)', 'CPU-bound heavy computation'],
            ['Execution Model', 'Single-thread cooperative event loop', 'OS threads sharing process memory (GIL)', 'Multiple OS processes & memory spaces'],
            ['Memory Overhead', 'Very low (thousands of coroutines)', 'Moderate (thread stacks)', 'High (separate Python interpreter per core)'],
            ['Sync Primitives', 'await, asyncio.Lock, Task', 'Lock, RLock, Semaphore, Event', 'Queue, Pipe, Value, Array, Pool'],
          ],
        },
      },
      {
        id: 'threading-futures',
        title: '18.2 Threading Locks & concurrent.futures',
        summary: 'Protect shared state with "with lock:" and run clean pools via ThreadPoolExecutor.',
        paragraphs: [
          'Without synchronization, concurrent threads reading and incrementing a shared variable cause race conditions. Wrapping critical sections with threading.Lock (or RLock for re-entrant calls, Semaphore to cap concurrent slots, Event/Condition for signaling) keeps shared mutations safe.',
          'In modern code, concurrent.futures.ThreadPoolExecutor and ProcessPoolExecutor offer the cleanest high-level Future interface with submit() and map().',
        ],
        codeSnippets: [
          {
            title: 'Thread-Safe Lock + ThreadPoolExecutor Futures',
            code: `import threading
from concurrent.futures import ThreadPoolExecutor

counter = 0
lock = threading.Lock()

def worker(steps: int) -> int:
    global counter
    for _ in range(steps):
        with lock:
            counter += 1
    return steps

with ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(worker, [1000, 1000, 1000]))

print("Worker chunks:", results, "| Exact locked total:", counter)`,
            expectedOutput: `Worker chunks: [1000, 1000, 1000] | Exact locked total: 3000`,
          },
        ],
      },
      {
        id: 'asyncio-coroutines',
        title: '18.3 Asyncio: Coroutines, create_task & gather',
        summary: 'Schedule non-blocking tasks cooperatively with async def, await, create_task(), and gather().',
        paragraphs: [
          'Calling an async def function returns a coroutine object—it does not run until awaited or scheduled on the event loop via asyncio.run() or asyncio.create_task(). To run multiple I/O tasks concurrently, schedule them with asyncio.gather() or TaskGroup (3.11+).',
          'Never call blocking functions like time.sleep() or synchronous requests.get() inside an async def coroutine, because blocking the single thread freezes the entire event loop! Use await asyncio.sleep() or async libraries (httpx, aiohttp).',
        ],
        callout: {
          label: 'Event Loop Golden Rule',
          text: 'Never run blocking time.sleep() or heavy synchronous CPU loops directly on the asyncio event loop; use await asyncio.sleep() or offload blocking calls with asyncio.to_thread().',
        },
        codeSnippets: [
          {
            title: 'Concurrent Async Tasks with gather() & async with',
            code: `import asyncio

class AsyncTimer:
    async def __aenter__(self):
        self.start = asyncio.get_running_loop().time()
        return self
    async def __aexit__(self, exc_type, exc, tb):
        elapsed = asyncio.get_running_loop().time() - self.start
        print(f"Batch finished in {elapsed:.3f}s")

async def fetch_service(name: str, delay: float) -> str:
    await asyncio.sleep(delay)
    return f"{name}:OK"

async def main() -> None:
    async with AsyncTimer():
        t1 = asyncio.create_task(fetch_service("Auth", 0.05))
        t2 = asyncio.create_task(fetch_service("Billing", 0.05))
        t3 = asyncio.create_task(fetch_service("Search", 0.05))
        results = await asyncio.gather(t1, t2, t3)
        print("Concurrent results:", results)

asyncio.run(main())`,
            expectedOutput: `Concurrent results: ['Auth:OK', 'Billing:OK', 'Search:OK']
Batch finished in 0.05xs`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Concurrency interleaves tasks (I/O overlap); Parallelism runs across multiple CPU cores simultaneously.',
      'Use asyncio or ThreadPoolExecutor for I/O-bound work; use ProcessPoolExecutor / multiprocessing for CPU-bound work (bypasses GIL).',
      'Always use "with lock:" (Lock/RLock) around shared state mutated across threads.',
      'Use await asyncio.gather(...) or asyncio.create_task(...) to run coroutines concurrently without blocking the event loop.',
    ],
  },
];
