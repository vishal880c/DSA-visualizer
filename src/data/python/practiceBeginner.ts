import type { PythonPracticeProblem } from '../../types/python';

export const BEGINNER_PYTHON_PROBLEMS: PythonPracticeProblem[] = [
  // Module 1: py-intro
  {
    id: 'py-intro-p1',
    moduleId: 'py-intro',
    tier: 'beginner',
    title: 'Print Python Runtime Banner',
    problemStatement: 'Print Python major.minor version along with the host OS platform cleanly.',
    solutionCode: `import sys
import platform

ver = f"{sys.version_info.major}.{sys.version_info.minor}"
print(f"Python {ver} running on {platform.system()}")`,
    explanation: 'Uses `sys.version_info` and `platform.system()` from Python’s built-in standard library.',
    expectedOutput: `Python 3.11 running on Linux`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-intro-p2',
    moduleId: 'py-intro',
    tier: 'beginner',
    title: 'Circle Circumference & Area Utility',
    problemStatement: 'Given radius r = 7, compute area and circumference rounded to 2 decimals using `math.pi`.',
    solutionCode: `import math

r = 7
area = round(math.pi * r * r, 2)
circ = round(2 * math.pi * r, 2)
print(f"Area={area}, Circumference={circ}")`,
    explanation: 'Imports `math.pi` and formats precision cleanly with `round()`.',
    expectedOutput: `Area=153.94, Circumference=43.98`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-intro-p3',
    moduleId: 'py-intro',
    tier: 'intermediate',
    title: 'Inspect Bytecode Instructions with `dis`',
    problemStatement: 'Use Python’s built-in `dis` module to inspect bytecode generated for a simple add function.',
    solutionCode: `import dis

def add(a, b):
    return a + b

ops = [inst.opname for inst in dis.get_instructions(add)]
print("Bytecode ops:", ops)`,
    explanation: 'Demonstrates CPython compilation to PVM bytecode instructions via `dis.get_instructions`.',
    expectedOutput: `Bytecode ops: ['RESUME', 'LOAD_FAST', 'LOAD_FAST', 'BINARY_OP', 'RETURN_VALUE']`,
    timeComplexity: 'O(k) instructions',
    spaceComplexity: 'O(k)',
  },
  {
    id: 'py-intro-p4',
    moduleId: 'py-intro',
    tier: 'advanced',
    title: 'Benchmark List Sum vs Generator Expression',
    problemStatement: 'Use `timeit` to compare execution time of summing squares via list comprehension vs generator.',
    solutionCode: `import timeit

t_list = timeit.timeit("sum([x*x for x in range(200)])", number=500)
t_gen = timeit.timeit("sum(x*x for x in range(200))", number=500)
print(f"Benchmark completed: both > 0 ({t_list > 0 and t_gen > 0})")`,
    explanation: 'Standard-library `timeit` benchmarks snippets accurately by disabling GC interference and looping.',
    expectedOutput: `Benchmark completed: both > 0 (True)`,
    timeComplexity: 'O(N * runs)',
    spaceComplexity: 'O(1) for generator',
  },

  // Module 2: py-fundamentals
  {
    id: 'py-fund-p1',
    moduleId: 'py-fundamentals',
    tier: 'beginner',
    title: 'Swap Two Variables Without Temporary Storage',
    problemStatement: 'Swap `a = 15` and `b = 42` in a single Pythonic statement.',
    solutionCode: `a, b = 15, 42
a, b = b, a
print(f"a={a}, b={b}")`,
    explanation: 'Tuple packing on the RHS and unpacking on the LHS swaps cleanly without a temporary variable.',
    expectedOutput: `a=42, b=15`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-fund-p2',
    moduleId: 'py-fundamentals',
    tier: 'beginner',
    title: 'Validate PEP 8 Identifier & Keyword Rules',
    problemStatement: 'Check which strings from `["user_age", "2fast", "for", "totalSum"]` are valid non-keyword identifiers.',
    solutionCode: `import keyword

candidates = ["user_age", "2fast", "for", "totalSum"]
valid = [c for c in candidates if c.isidentifier() and not keyword.iskeyword(c)]
print("Valid identifiers:", valid)`,
    explanation: 'Combines `str.isidentifier()` with `keyword.iskeyword()` to filter valid Python variable names.',
    expectedOutput: `Valid identifiers: ['user_age', 'totalSum']`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-fund-p3',
    moduleId: 'py-fundamentals',
    tier: 'intermediate',
    title: 'Unpack First, Middle, and Last Elements',
    problemStatement: 'Given `[10, 20, 30, 40, 50]`, use starred tuple unpacking to extract head, middle list, and tail.',
    solutionCode: `scores = [10, 20, 30, 40, 50]
first, *middle, last = scores
print("First:", first, "| Middle:", middle, "| Last:", last)`,
    explanation: 'Extended iterable unpacking (`*middle`) captures variable-length middle elements into a list.',
    expectedOutput: `First: 10 | Middle: [20, 30, 40] | Last: 50`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-fund-p4',
    moduleId: 'py-fundamentals',
    tier: 'advanced',
    title: 'Enforce Read-Only Constants Container',
    problemStatement: 'Use `dataclasses.dataclass(frozen=True)` to prevent accidental mutation of application constants.',
    solutionCode: `from dataclasses import dataclass

@dataclass(frozen=True)
class AppConfig:
    MAX_RETRIES: int = 3
    APP_NAME: str = "NeonHub"

cfg = AppConfig()
print(cfg.APP_NAME, cfg.MAX_RETRIES)`,
    explanation: 'Frozen dataclasses raise `FrozenInstanceError` if any code attempts to reassign attributes at runtime.',
    expectedOutput: `NeonHub 3`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 3: py-data-types
  {
    id: 'py-dt-p1',
    moduleId: 'py-data-types',
    tier: 'beginner',
    title: 'Parse Numeric String & Round Currency',
    problemStatement: 'Convert `"499.75"` and `"3"` into numeric types and print total.',
    solutionCode: `price = float("499.75")
qty = int("3")
print(f"Total: {price * qty:.2f}")`,
    explanation: 'Explicitly casts `str` inputs to `float` and `int` before multiplication.',
    expectedOutput: `Total: 1499.25`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-dt-p2',
    moduleId: 'py-data-types',
    tier: 'beginner',
    title: 'Filter Truthy Values from Mixed List',
    problemStatement: 'Remove all Falsy elements (`None`, `0`, `""`, `False`, `[]`) from a mixed list.',
    solutionCode: `raw = [0, "Python", "", None, 42, False, [], "DSA"]
truthy = [item for item in raw if item]
print(truthy)`,
    explanation: 'In Python comprehensions, `if item` filters strictly using each object’s `bool(item)` truth value.',
    expectedOutput: `['Python', 42, 'DSA']`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-dt-p3',
    moduleId: 'py-data-types',
    tier: 'intermediate',
    title: 'Exact Decimal Financial Total',
    problemStatement: 'Compute `0.1 + 0.2` accurately using `decimal.Decimal` without binary float drift.',
    solutionCode: `from decimal import Decimal

total = Decimal("0.1") + Decimal("0.2")
print("Exact Decimal:", total, "| Equals 0.3?", total == Decimal("0.3"))`,
    explanation: 'Constructing `Decimal` from strings avoids IEEE-754 binary representation error.',
    expectedOutput: `Exact Decimal: 0.3 | Equals 0.3? True`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-dt-p4',
    moduleId: 'py-data-types',
    tier: 'advanced',
    title: 'Count Digit Sum of `2 ** 200`',
    problemStatement: 'Leverage Python arbitrary-precision integers to sum every digit of `2 ** 200`.',
    solutionCode: `val = 2 ** 200
digit_sum = sum(int(ch) for ch in str(val))
print("Digits:", len(str(val)), "| Digit sum:", digit_sum)`,
    explanation: '`int` scales seamlessly to hundreds of digits without overflow.',
    expectedOutput: `Digits: 61 | Digit sum: 256`,
    timeComplexity: 'O(d)',
    spaceComplexity: 'O(d)',
  },

  // Module 4: py-operators
  {
    id: 'py-op-p1',
    moduleId: 'py-operators',
    tier: 'beginner',
    title: 'Check Even/Odd with Bitwise AND',
    problemStatement: 'Classify numbers `[4, 7, 12, 19]` as Even or Odd using `& 1`.',
    solutionCode: `nums = [4, 7, 12, 19]
res = [f"{n}:{'Odd' if n & 1 else 'Even'}" for n in nums]
print(", ".join(res))`,
    explanation: 'Least significant bit (`n & 1`) is `1` for odd integers and `0` for even integers.',
    expectedOutput: `4:Even, 7:Odd, 12:Even, 19:Odd`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-op-p2',
    moduleId: 'py-operators',
    tier: 'beginner',
    title: 'Range Membership via Chained Comparison',
    problemStatement: 'Check whether temperatures `[18, 25, 37]` fall within comfortable `[20, 28]` Celsius.',
    solutionCode: `temps = [18, 25, 37]
print([20 <= t <= 28 for t in temps])`,
    explanation: 'Chained comparisons `20 <= t <= 28` evaluate cleanly without repeating `t`.',
    expectedOutput: `[False, True, False]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-op-p3',
    moduleId: 'py-operators',
    tier: 'intermediate',
    title: 'Find Single Non-Duplicate Element Using XOR',
    problemStatement: 'Every number appears twice except one in `[4, 1, 2, 1, 2]`. Find the unique number in `O(1)` space.',
    solutionCode: `nums = [4, 1, 2, 1, 2]
unique = 0
for n in nums:
    unique ^= n
print("Unique number:", unique)`,
    explanation: '`x ^ x == 0` and `x ^ 0 == x`, so paired elements cancel out leaving the single unique integer.',
    expectedOutput: `Unique number: 4`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-op-p4',
    moduleId: 'py-operators',
    tier: 'advanced',
    title: 'Power-of-Two Bitwise Check & Count Set Bits',
    problemStatement: 'Check if `16` and `18` are powers of two using `n > 0 and (n & (n - 1)) == 0`.',
    solutionCode: `for x in (16, 18):
    is_pow2 = x > 0 and (x & (x - 1)) == 0
    print(f"{x}: pow2={is_pow2}, bits={x.bit_count()}")`,
    explanation: '`n & (n - 1)` clears the lowest set bit; only powers of two become zero.',
    expectedOutput: `16: pow2=True, bits=1
18: pow2=False, bits=2`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 5: py-io
  {
    id: 'py-io-p1',
    moduleId: 'py-io',
    tier: 'beginner',
    title: 'Format Receipt Table with f-strings',
    problemStatement: 'Print left-aligned product names and right-aligned currency prices.',
    solutionCode: `items = [("Coffee", 140), ("Sandwich", 220)]
for name, price in items:
    print(f"{name:<10} : ₹{price:>5.2f}")`,
    explanation: 'Format specifiers `<10` and `>5.2f` align text columns without manual padding loops.',
    expectedOutput: `Coffee     : ₹140.00
Sandwich   : ₹220.00`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-io-p2',
    moduleId: 'py-io',
    tier: 'beginner',
    title: 'Parse Space-Separated Integer Line',
    problemStatement: 'Parse `"12 45 78 15"` into integers and print count and average.',
    solutionCode: `line = "12 45 78 15"
nums = list(map(int, line.split()))
print(f"Count={len(nums)}, Avg={sum(nums)/len(nums):.1f}")`,
    explanation: '`split()` tokenizes whitespace and `map(int, ...)` converts tokens cleanly.',
    expectedOutput: `Count=4, Avg=37.5`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-io-p3',
    moduleId: 'py-io',
    tier: 'intermediate',
    title: 'Progress Bar Formatter with `end` & `sep`',
    problemStatement: 'Render formatted step markers joined with ` -> ` on a single line.',
    solutionCode: `steps = ["Fetch", "Parse", "Validate", "Save"]
print(*steps, sep=" -> ", end=" [DONE]\\n")`,
    explanation: 'Starred `*steps` unpacks the list into `print()` arguments formatted via `sep` and `end`.',
    expectedOutput: `Fetch -> Parse -> Validate -> Save [DONE]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-io-p4',
    moduleId: 'py-io',
    tier: 'advanced',
    title: 'Capture & Redirect `stdout` Dynamically',
    problemStatement: 'Use `contextlib.redirect_stdout` to capture printed text into an in-memory buffer.',
    solutionCode: `import io
from contextlib import redirect_stdout

buf = io.StringIO()
with redirect_stdout(buf):
    print("Captured log line 1")
    print("Captured log line 2")

print("Line count captured:", len(buf.getvalue().strip().splitlines()))`,
    explanation: 'Redirects `sys.stdout` cleanly inside a `with` block—commonly used in CLI testing.',
    expectedOutput: `Line count captured: 2`,
    timeComplexity: 'O(k)',
    spaceComplexity: 'O(k)',
  },

  // Module 6: py-conditionals
  {
    id: 'py-cond-p1',
    moduleId: 'py-conditionals',
    tier: 'beginner',
    title: 'Leap Year Checker',
    problemStatement: 'Determine whether years `[1900, 2000, 2024, 2026]` are leap years.',
    solutionCode: `for yr in (1900, 2000, 2024, 2026):
    is_leap = (yr % 400 == 0) or (yr % 4 == 0 and yr % 100 != 0)
    print(f"{yr}: {is_leap}")`,
    explanation: 'Applies Gregorian calendar leap rules (divisible by 400 OR divisible by 4 and not 100).',
    expectedOutput: `1900: False
2000: True
2024: True
2026: False`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-cond-p2',
    moduleId: 'py-conditionals',
    tier: 'beginner',
    title: 'Triangle Validity & Type Classifier',
    problemStatement: 'Classify triangle sides `(3, 4, 5)` and `(5, 5, 5)` as Equilateral, Isosceles, Scalene, or Invalid.',
    solutionCode: `def classify_triangle(a, b, c):
    if a + b <= c or b + c <= a or a + c <= b:
        return "Invalid"
    if a == b == c:
        return "Equilateral"
    elif a == b or b == c or a == c:
        return "Isosceles"
    return "Scalene"

print(classify_triangle(3, 4, 5), classify_triangle(5, 5, 5))`,
    explanation: 'Checks triangle inequality first as a guard clause before classifying side equality.',
    expectedOutput: `Scalene Equilateral`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-cond-p3',
    moduleId: 'py-conditionals',
    tier: 'intermediate',
    title: 'Tiered Tax Slab Calculator',
    problemStatement: 'Calculate progressive tax on income `850000` (0% up to 3L, 5% next 4L, 10% above 7L).',
    solutionCode: `income = 850000
if income <= 300000:
    tax = 0
elif income <= 700000:
    tax = (income - 300000) * 0.05
else:
    tax = 400000 * 0.05 + (income - 700000) * 0.10

print(f"Tax: {int(tax)}")`,
    explanation: 'Applies marginal bracket taxation incrementally cleanly via `if/elif/else`.',
    expectedOutput: `Tax: 35000`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-cond-p4',
    moduleId: 'py-conditionals',
    tier: 'advanced',
    title: 'Command Interpreter with `match / case` Guards',
    problemStatement: 'Parse action tuples like `("move", 10)` and `("deposit", -5)` using structural pattern matching.',
    solutionCode: `def handle(cmd):
    match cmd:
        case ("deposit", amt) if amt > 0:
            return f"Deposited {amt}"
        case ("deposit", _):
            return "Rejected negative deposit"
        case ("move", steps):
            return f"Moved {steps} steps"
        case _:
            return "Unknown command"

print(handle(("deposit", -5)))
print(handle(("move", 10)))`,
    explanation: 'Matches tuple shapes while enforcing runtime value conditions via `if` guards.',
    expectedOutput: `Rejected negative deposit
Moved 10 steps`,
    timeComplexity: 'O(1)',
    spaceComplexity: 'O(1)',
  },

  // Module 7: py-loops
  {
    id: 'py-loop-p1',
    moduleId: 'py-loops',
    tier: 'beginner',
    title: 'Reverse an Integer Mathematically',
    problemStatement: 'Reverse integer `12345` using a `while` loop without converting to `str`.',
    solutionCode: `n = 12345
rev = 0
while n > 0:
    rev = rev * 10 + (n % 10)
    n //= 10
print("Reversed:", rev)`,
    explanation: 'Extracts least-significant digits with `% 10` and shifts `rev` left via `* 10`.',
    expectedOutput: `Reversed: 54321`,
    timeComplexity: 'O(log10 n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-loop-p2',
    moduleId: 'py-loops',
    tier: 'beginner',
    title: 'Check Armstrong Number',
    problemStatement: 'Verify whether `153` equals the sum of its digits raised to the power of its digit count.',
    solutionCode: `num = 153
digits = [int(d) for d in str(num)]
k = len(digits)
is_armstrong = sum(d ** k for d in digits) == num
print(f"{num} is Armstrong? {is_armstrong}")`,
    explanation: '1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153.',
    expectedOutput: `153 is Armstrong? True`,
    timeComplexity: 'O(d)',
    spaceComplexity: 'O(d)',
  },
  {
    id: 'py-loop-p3',
    moduleId: 'py-loops',
    tier: 'intermediate',
    title: 'Primes Up to N Using Loop-Else',
    problemStatement: 'Print all prime numbers between 2 and 25 cleanly using `for ... else`.',
    solutionCode: `primes = []
for n in range(2, 26):
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            break
    else:
        primes.append(n)
print("Primes:", primes)`,
    explanation: 'Inner `else:` executes only when no divisor `d` triggered `break`, confirming `n` is prime.',
    expectedOutput: `Primes: [2, 3, 5, 7, 11, 13, 17, 19, 23]`,
    timeComplexity: 'O(N * sqrt(N))',
    spaceComplexity: 'O(N)',
  },
  {
    id: 'py-loop-p4',
    moduleId: 'py-loops',
    tier: 'advanced',
    title: 'Collatz Sequence Step Counter',
    problemStatement: 'Count steps required for `n = 27` to reach `1` under Collatz rules (`n // 2` if even, `3*n + 1` if odd).',
    solutionCode: `n, steps = 27, 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print("Steps from 27 to 1:", steps)`,
    explanation: 'Runs an unbounded convergence `while` loop tracking step transitions until `n == 1`.',
    expectedOutput: `Steps from 27 to 1: 111`,
    timeComplexity: 'Unbounded (bounded per input)',
    spaceComplexity: 'O(1)',
  },

  // Module 8: py-patterns
  {
    id: 'py-pat-p1',
    moduleId: 'py-patterns',
    tier: 'beginner',
    title: 'Inverted Right-Angled Star Triangle',
    problemStatement: 'Print a 4-row inverted triangle decreasing from 4 stars to 1 star.',
    solutionCode: `for i in range(4, 0, -1):
    print("*" * i)`,
    explanation: 'Steps downward from `4` to `1` multiplying `"*"` per row.',
    expectedOutput: `****
***
**
*`,
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-pat-p2',
    moduleId: 'py-patterns',
    tier: 'beginner',
    title: 'Continuous Alphabet Triangle',
    problemStatement: 'Print 4 rows of increasing letters `A`, `B C`, `D E F`, `G H I J` using `chr()`.',
    solutionCode: `ch = ord("A")
for r in range(1, 5):
    row = []
    for _ in range(r):
        row.append(chr(ch))
        ch += 1
    print(" ".join(row))`,
    explanation: 'Tracks an incrementing ASCII code point converted via `chr()`.',
    expectedOutput: `A
B C
D E F
G H I J`,
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-pat-p3',
    moduleId: 'py-patterns',
    tier: 'intermediate',
    title: 'Hollow Diamond Border Pattern',
    problemStatement: 'Print a hollow diamond of radius `n = 4` using exact symmetry spacing.',
    solutionCode: `n = 4
rows = list(range(1, n + 1)) + list(range(n - 1, 0, -1))
for i in rows:
    lead = " " * (n - i)
    if i == 1:
        print(lead + "*")
    else:
        print(lead + "*" + " " * (2 * i - 3) + "*")`,
    explanation: 'Reuses the row index sequence `[1..n, n-1..1]` to print symmetric outer stars cleanly.',
    expectedOutput: `   *
  * *
 *   *
*     *
 *   *
  * *
   *`,
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-pat-p4',
    moduleId: 'py-patterns',
    tier: 'advanced',
    title: 'Pascal Triangle Up to 5 Rows in O(1) Extra Space',
    problemStatement: 'Compute each Pascal triangle row iteratively using binomial recurrence.',
    solutionCode: `n = 5
for i in range(n):
    val = 1
    row = []
    for j in range(i + 1):
        row.append(str(val))
        val = val * (i - j) // (j + 1)
    print(" ".join(row))`,
    explanation: 'Updates `C(i, j+1) = C(i, j) * (i - j) // (j + 1)` without building a 2D DP matrix.',
    expectedOutput: `1
1 1
1 2 1
1 3 3 1
1 4 6 4 1`,
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n) output row',
  },

  // Module 9: py-strings
  {
    id: 'py-str-p1',
    moduleId: 'py-strings',
    tier: 'beginner',
    title: 'Count Vowels & Consonants',
    problemStatement: 'Count alphabetic vowels and consonants in `"Python Mastery 2026"`.',
    solutionCode: `text = "Python Mastery 2026"
vowels = set("aeiou")
v = sum(1 for ch in text.lower() if ch in vowels)
c = sum(1 for ch in text.lower() if ch.isalpha() and ch not in vowels)
print(f"Vowels={v}, Consonants={c}")`,
    explanation: 'Checks `ch.isalpha()` before testing membership against an `O(1)` vowel set.',
    expectedOutput: `Vowels=4, Consonants=9`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
  },
  {
    id: 'py-str-p2',
    moduleId: 'py-strings',
    tier: 'beginner',
    title: 'Reverse Word Order Without Reversing Characters',
    problemStatement: 'Turn `"  hello   world from python  "` into `"python from world hello"`.',
    solutionCode: `s = "  hello   world from python  "
print(" ".join(s.split()[::-1]))`,
    explanation: '`.split()` with no arguments collapses extra whitespace, then `[::-1]` reverses word order.',
    expectedOutput: `python from world hello`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-str-p3',
    moduleId: 'py-strings',
    tier: 'intermediate',
    title: 'Run-Length String Compression',
    problemStatement: 'Compress `"aaabbcdddd"` into `"a3b2c1d4"`.',
    solutionCode: `s = "aaabbcdddd"
out = []
count = 1
for i in range(1, len(s) + 1):
    if i < len(s) and s[i] == s[i - 1]:
        count += 1
    else:
        out.append(f"{s[i - 1]}{count}")
        count = 1
print("".join(out))`,
    explanation: 'Scans once in `O(n)`, buffering chunks in a list and joining once at the end.',
    expectedOutput: `a3b2c1d4`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-str-p4',
    moduleId: 'py-strings',
    tier: 'advanced',
    title: 'Longest Substring Without Repeating Characters',
    problemStatement: 'Find the length of the longest substring with unique characters in `"abcabcbb"`.',
    solutionCode: `def length_of_longest_unique(s):
    seen = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        best = max(best, right - left + 1)
    return best

print("Longest unique length:", length_of_longest_unique("abcabcbb"))`,
    explanation: 'Sliding window tracks last seen index per character to jump `left` forward in `O(1)` per step.',
    expectedOutput: `Longest unique length: 3`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
  },

  // Module 10: py-collections
  {
    id: 'py-col-p1',
    moduleId: 'py-collections',
    tier: 'beginner',
    title: 'Deduplicate List While Preserving Order',
    problemStatement: 'Remove duplicates from `[3, 1, 2, 3, 4, 1, 5]` while keeping original order.',
    solutionCode: `nums = [3, 1, 2, 3, 4, 1, 5]
unique = list(dict.fromkeys(nums))
print("Order-preserved unique:", unique)`,
    explanation: 'Since Python 3.7, `dict.fromkeys()` preserves insertion order cleanly in `O(n)` time.',
    expectedOutput: `Order-preserved unique: [3, 1, 2, 4, 5]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-col-p2',
    moduleId: 'py-collections',
    tier: 'beginner',
    title: 'Invert a Bijective Dictionary',
    problemStatement: 'Swap keys and values of `{"a": 1, "b": 2, "c": 3}` using a dict comprehension.',
    solutionCode: `orig = {"a": 1, "b": 2, "c": 3}
inverted = {v: k for k, v in orig.items()}
print(inverted)`,
    explanation: 'Dictionary comprehension flips `(k, v)` pairs cleanly in one pass.',
    expectedOutput: `{1: 'a', 2: 'b', 3: 'c'}`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-col-p3',
    moduleId: 'py-collections',
    tier: 'intermediate',
    title: 'Two-Sum Hash Map Lookup',
    problemStatement: 'Find indices of two numbers in `[2, 7, 11, 15]` summing to `9` in `O(n)` time.',
    solutionCode: `def two_sum(nums, target):
    seen = {}
    for i, val in enumerate(nums):
        need = target - val
        if need in seen:
            return [seen[need], i]
        seen[val] = i
    return []

print("Indices:", two_sum([2, 7, 11, 15], 9))`,
    explanation: 'Stores visited values->indices in a dict for `O(1)` average complement lookup.',
    expectedOutput: `Indices: [0, 1]`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
  },
  {
    id: 'py-col-p4',
    moduleId: 'py-collections',
    tier: 'advanced',
    title: 'Group Anagrams Using Canonical Tuple Keys',
    problemStatement: 'Group `["eat", "tea", "tan", "ate", "nat", "bat"]` into anagram buckets.',
    solutionCode: `from collections import defaultdict

words = ["eat", "tea", "tan", "ate", "nat", "bat"]
groups = defaultdict(list)
for w in words:
    groups["".join(sorted(w))].append(w)
print(list(groups.values()))`,
    explanation: 'Sorted word strings form hashable dict keys grouping identical letter multisets cleanly.',
    expectedOutput: `[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`,
    timeComplexity: 'O(n * k log k)',
    spaceComplexity: 'O(n * k)',
  },
];
