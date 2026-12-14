import type { PythonGuideChapter } from '../../../types/pythonGuide';

export const PYTHON_GUIDE_TRACK4_CHAPTERS: PythonGuideChapter[] = [
  {
    id: 'pyg-ch14-oop',
    order: 14,
    track: 'oop-files',
    title: 'Chapter 14: Object-Oriented Programming & Dunders',
    shortTitle: 'OOP & Dunders',
    estimatedMinutes: 26,
    overview:
      'Classes, objects, self, __init__ vs __new__, instance vs class attributes, encapsulation (_protected / __private name mangling / @property), all 5 inheritance types + MRO & super(), polymorphism/duck typing, abstraction, composition vs inheritance, isinstance/issubclass, and 15+ dunder operator methods.',
    subtopics: [
      'Classes, self, __init__ vs __new__',
      'Instance vs Class Variables',
      'Encapsulation & Name Mangling',
      'Inheritance, Diamond Problem & MRO',
      'Polymorphism & Composition',
      'Dunder Methods & Overloading',
    ],
    sections: [
      {
        id: 'classes-init-attributes',
        title: '14.1 Classes, self, __init__ vs __new__ & Attributes',
        summary: '__new__ creates the raw instance; __init__ initializes attributes on self.',
        paragraphs: [
          'When you call ClassName(...), Python invokes __new__(cls) first to allocate the object and then calls __init__(self, ...) to populate its instance attributes. Class variables live on the class and are shared across all instances; instance variables live on self.__dict__ and belong to each object individually.',
        ],
        codeSnippets: [
          {
            title: 'Class vs Instance Attributes & Method Dispatch',
            code: `class BankAccount:
    bank_name = "National Ledger"  # shared class attribute

    def __init__(self, owner: str, balance: float = 0.0) -> None:
        self.owner = owner          # unique instance attribute
        self.balance = balance

    def deposit(self, amount: float) -> float:
        self.balance += amount
        return self.balance

acc1 = BankAccount("Elena", 500)
acc2 = BankAccount("Marcus", 1200)
acc1.deposit(250)
print(acc1.owner, acc1.balance, "|", acc2.owner, acc2.balance)
print("Shared bank:", BankAccount.bank_name, acc1.bank_name)`,
            expectedOutput: `Elena 750 | Marcus 1200
Shared bank: National Ledger National Ledger`,
          },
        ],
      },
      {
        id: 'encapsulation-inheritance-mro',
        title: '14.2 Encapsulation, Inheritance, MRO & Polymorphism',
        summary: 'Understand _protected, __mangled, C3 Method Resolution Order, super(), and Duck Typing.',
        paragraphs: [
          'Python signals encapsulation by convention: _balance means internal/protected, while __pin triggers name mangling to _ClassName__pin to avoid accidental subclass collisions.',
          'Python supports Single, Multilevel, Hierarchical, Multiple, and Hybrid inheritance. In diamond multiple inheritance, Python computes a deterministic C3 Linearization Method Resolution Order (inspectable via Class.mro()), ensuring every class runs cleanly once when super() is used cooperatively.',
          'Prefer Composition ("has-a", e.g., Car holds an Engine) over deep Inheritance ("is-a") whenever you want flexible swappable components.',
        ],
        asciiDiagram: `Diamond Inheritance & MRO:
      A
     / \\
    B   C
     \\ /
      D
D.mro() -> [D, B, C, A, object]`,
        codeSnippets: [
          {
            title: 'Name Mangling, Diamond MRO & Duck-Typed Polymorphism',
            code: `class A:
    def who(self) -> str:
        return "A"

class B(A):
    def who(self) -> str:
        return "B -> " + super().who()

class C(A):
    def who(self) -> str:
        return "C -> " + super().who()

class D(B, C):
    pass

d = D()
print("MRO order:", [cls.__name__ for cls in D.mro()])
print("super() chain:", d.who())
print("isinstance(d, A):", isinstance(d, A), "| issubclass(D, C):", issubclass(D, C))

# Duck typing: same interface, no shared parent needed
class Dog:
    def speak(self): return "Woof!"
class Robot:
    def speak(self): return "Beep!"

for speaker in [Dog(), Robot()]:
    print(speaker.speak())`,
            expectedOutput: `MRO order: ['D', 'B', 'C', 'A', 'object']
super() chain: B -> C -> A
isinstance(d, A): True | issubclass(D, C): True
Woof!
Beep!`,
          },
        ],
      },
      {
        id: 'dunder-methods',
        title: '14.3 Special (Dunder) Methods & Operator Overloading',
        summary: 'Customize print(), len(), +, ==, [], iteration, and "in" on your own classes.',
        paragraphs: [
          'Double-underscore ("dunder") methods let your custom classes integrate seamlessly with built-in Python syntax such as len(), str(), indexing [], arithmetic +, and equality ==.',
        ],
        table: {
          caption: 'Essential Python Dunder Methods',
          headers: ['Dunder Method', 'Triggered By', 'Purpose'],
          rows: [
            ['__str__ / __repr__', 'str(x), print(x) / repr(x)', 'User-friendly text vs unambiguous debug repr'],
            ['__len__ / __bool__', 'len(x) / bool(x), if x:', 'Container size & truthiness'],
            ['__getitem__ / __contains__', 'x[i] / item in x', 'Indexing/slicing & membership test'],
            ['__add__ / __radd__ / __iadd__', 'a + b / 5 + b / a += b', 'Operator overloading & in-place add'],
            ['__eq__, __lt__, __le__, ...', 'a == b, a < b', 'Comparison & sorting support'],
            ['__call__', 'obj()', 'Makes an instance callable like a function'],
            ['__iter__ / __next__', 'for item in obj:', 'Custom iteration protocol'],
            ['__enter__ / __exit__', 'with obj as x:', 'Context manager setup & cleanup'],
          ],
        },
        codeSnippets: [
          {
            title: 'Custom Vector Class with Dunder Operators',
            code: `class Vector:
    def __init__(self, x: float, y: float) -> None:
        self.x = x
        self.y = y

    def __repr__(self) -> str:
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other: "Vector") -> "Vector":
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Vector):
            return NotImplemented
        return self.x == other.x and self.y == other.y

    def __len__(self) -> int:
        return 2

v1 = Vector(2, 3)
v2 = Vector(4, -1)
v3 = v1 + v2
print("v1 + v2 =", v3)
print("Equal to Vector(6, 2)?", v3 == Vector(6, 2), "| len:", len(v3))`,
            expectedOutput: `v1 + v2 = Vector(6, 2)
Equal to Vector(6, 2)? True | len: 2`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Instance variables belong to self; class variables are shared across all instances.',
      'Use __name only when subclass name collision matters; _name is the standard protected signal.',
      'In multiple inheritance, super() walks D.mro() (C3 linearization) so base classes execute once.',
      'Implement __repr__, __eq__, __add__, __len__, and __getitem__ to make custom classes feel native.',
    ],
  },
  {
    id: 'pyg-ch15-advanced-oop',
    order: 15,
    track: 'oop-files',
    title: 'Chapter 15: Advanced OOP, ABCs & @dataclass',
    shortTitle: 'Advanced OOP',
    estimatedMinutes: 18,
    overview:
      'Instance vs @classmethod (alternate constructors) vs @staticmethod, managed @property getters/setters, Abstract Base Classes (ABC & @abstractmethod), Mixins, Metaclasses, and @dataclass with field(default_factory=...) & frozen=True.',
    subtopics: [
      '@classmethod & @staticmethod',
      '@property Validation & Read-Only',
      'ABC & @abstractmethod',
      'Mixins & Metaclasses',
      '@dataclass & frozen=True',
    ],
    sections: [
      {
        id: 'methods-property',
        title: '15.1 Instance vs Class vs Static Methods & @property',
        summary: 'Choose the right method binding and expose validated attributes cleanly via @property.',
        paragraphs: [
          'Methods inside a class can bind to the instance (self), the class itself (cls via @classmethod for alternate constructors), or neither (@staticmethod for standalone utilities). Use @property and @setter to add validation without breaking clean attribute syntax.',
        ],
        table: {
          caption: 'Method Types in Python Classes',
          headers: ['Decorator', 'First Arg', 'Can Access Instance?', 'Can Access Class?', 'Typical Use'],
          rows: [
            ['(none)', 'self', 'Yes', 'Yes', 'Standard object behavior'],
            ['@classmethod', 'cls', 'No', 'Yes', 'Alternate constructors (from_string, from_dict)'],
            ['@staticmethod', '(none)', 'No', 'No', 'Pure utility grouped in class namespace'],
          ],
        },
        codeSnippets: [
          {
            title: '@classmethod Factory, @staticmethod & @property Validation',
            code: `class Product:
    tax_rate = 0.18

    def __init__(self, name: str, price: float) -> None:
        self.name = name
        self.price = price  # invokes @price.setter!

    @property
    def price(self) -> float:
        return self._price

    @price.setter
    def price(self, value: float) -> None:
        if value < 0:
            raise ValueError("Price cannot be negative")
        self._price = float(value)

    @property
    def price_with_tax(self) -> float:
        return round(self._price * (1 + self.tax_rate), 2)

    @classmethod
    def from_csv_row(cls, row: str) -> "Product":
        name, raw_price = row.split(",")
        return cls(name.strip(), float(raw_price))

    @staticmethod
    def is_valid_sku(sku: str) -> bool:
        return len(sku) >= 4 and sku.isalnum()

item = Product.from_csv_row("Mechanical Keyboard, 120")
print(item.name, "-> with tax:", item.price_with_tax)
print("Valid SKU 'KB99'?", Product.is_valid_sku("KB99"))`,
            expectedOutput: `Mechanical Keyboard -> with tax: 141.6
Valid SKU 'KB99'? True`,
          },
        ],
      },
      {
        id: 'abc-mixins-dataclass',
        title: '15.2 Abstract Base Classes (ABC), Mixins, Metaclasses & @dataclass',
        summary: 'Enforce contracts with ABC, compose behaviors with Mixins, and eliminate boilerplate with @dataclass.',
        paragraphs: [
          'An Abstract Base Class inheriting from abc.ABC with @abstractmethod cannot be instantiated until subclasses implement every abstract method. Mixins are small, focused classes (e.g., TimestampMixin, JsonMixin) added via multiple inheritance that supply reusable helper methods without standing alone.',
          'Just as classes are blueprints for objects, Metaclasses (inheriting from type) are blueprints for classes—used by ORMs and frameworks to validate or register classes at definition time. For everyday data models, @dataclass auto-generates __init__, __repr__, and __eq__. Use field(default_factory=list) for mutable fields and frozen=True for immutable hashable records.',
        ],
        codeSnippets: [
          {
            title: 'ABC Contract + Frozen & Mutable-Field @dataclass',
            code: `from abc import ABC, abstractmethod
from dataclasses import dataclass, field

class PaymentGateway(ABC):
    @abstractmethod
    def pay(self, amount: float) -> str:
        pass

class CardGateway(PaymentGateway):
    def pay(self, amount: float) -> str:
        return f"Charged \${amount:.2f} to card"

@dataclass(frozen=True)
class Point2D:
    x: int
    y: int

@dataclass
class Order:
    order_id: str
    items: list[str] = field(default_factory=list)

gw = CardGateway()
print(gw.pay(49.50))
o1 = Order("ORD-101")
o1.items.append("Laptop Stand")
print(o1, "| Immutable Point:", Point2D(3, 4))`,
            expectedOutput: `Charged $49.50 to card
Order(order_id='ORD-101', items=['Laptop Stand']) | Immutable Point: Point2D(x=3, y=4)`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Use @classmethod (cls) for alternate constructors like from_json() or from_string().',
      'Use @property + @prop.setter to validate attribute assignments without breaking callers.',
      'ABC + @abstractmethod enforces required methods before instantiation.',
      'In @dataclass, always use field(default_factory=list) for mutable defaults and frozen=True for immutable models.',
    ],
  },
  {
    id: 'pyg-ch16-files-errors',
    order: 16,
    track: 'oop-files',
    title: 'Chapter 16: File Handling, Exceptions & Data Formats',
    shortTitle: 'Files & Exceptions',
    estimatedMinutes: 22,
    overview:
      'open() & context manager "with", file modes (r, w, a, x, b, +), read/readline/readlines/seek/tell, pathlib.Path & UTF-8 encoding, complete try-except-else-finally exception handling, raise & custom exceptions, hierarchy table, and CSV / JSON / XML processing.',
    subtopics: [
      'with open() & File Modes',
      'pathlib.Path & UTF-8',
      'try / except / else / finally',
      'Custom Exceptions & Hierarchy',
      'CSV, JSON & XML Formats',
    ],
    sections: [
      {
        id: 'file-handling',
        title: '16.1 File Handling, File Modes & pathlib.Path',
        summary: 'Always open files with "with open(..., encoding=\'utf-8\')" so handles close automatically.',
        paragraphs: [
          'Prefer pathlib.Path combined with "with open(..., encoding=\'utf-8\')" so file descriptors close automatically even when exceptions occur, and always use "rb"/"wb" binary modes for images or archives.',
        ],
        table: {
          caption: 'Python File Modes Reference',
          headers: ['Mode', 'Action', 'If File Exists', 'If Missing'],
          rows: [
            ['"r"', 'Read text (default)', 'Opens at start', 'FileNotFoundError'],
            ['"w"', 'Write text', 'Truncates / overwrites!', 'Creates new file'],
            ['"a"', 'Append text', 'Writes at end', 'Creates new file'],
            ['"x"', 'Exclusive create', 'FileExistsError', 'Creates new file'],
            ['"b" / "+"', 'Binary ("rb"/"wb") / Read+Write ("r+")', 'Modifiers combined with above', 'Same as base mode'],
          ],
        },
        codeSnippets: [
          {
            title: 'pathlib + with open() Roundtrip in Temp Directory',
            code: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as tmp:
    file_path = Path(tmp) / "notes.txt"
    file_path.write_text("Line 1: Python File I/O\\nLine 2: UTF-8 Safe\\n", encoding="utf-8")

    with file_path.open("r", encoding="utf-8") as f:
        print("Read lines:")
        for line_no, line in enumerate(f, start=1):
            print(f"  {line_no}: {line.strip()}")`,
            expectedOutput: `Read lines:
  1: Line 1: Python File I/O
  2: Line 2: UTF-8 Safe`,
          },
        ],
      },
      {
        id: 'exceptions',
        title: '16.2 Exceptions: try-except-else-finally & Custom Errors',
        summary: 'Handle specific exceptions cleanly; never swallow errors with a bare except:.',
        paragraphs: [
          'Catch specific exception classes (ValueError, KeyError, FileNotFoundError), inspect details via "as err", put happy-path follow-ups inside else:, and reserve finally: for cleanup. Subclass Exception to express domain errors.',
        ],
        flow: {
          title: 'Full try-except-else-finally Flow',
          steps: [
            'try: risky code',
            'Error? -> matching except runs',
            'No error? -> else runs',
            'Always -> finally cleans up',
          ],
        },
        table: {
          caption: 'Common Built-In Exceptions',
          headers: ['Exception', 'Typical Cause'],
          rows: [
            ['ValueError', 'Right type, invalid value (e.g. int("abc"))'],
            ['TypeError', 'Incompatible types (e.g. "age: " + 21)'],
            ['KeyError / IndexError', 'Missing dict key / out-of-bounds sequence index'],
            ['FileNotFoundError', 'Reading a non-existent file path'],
            ['ZeroDivisionError', 'Dividing or modulo by 0'],
            ['AttributeError', 'Accessing an undefined method/attribute'],
          ],
        },
        codeSnippets: [
          {
            title: 'Custom Exception + try / except / else / finally',
            code: `class InsufficientBalanceError(Exception):
    pass

def withdraw(balance: float, amount: float) -> float:
    if amount > balance:
        raise InsufficientBalanceError(f"Short by \${amount - balance:.2f}")
    return balance - amount

for amt in [40.0, 200.0]:
    try:
        remaining = withdraw(100.0, amt)
    except InsufficientBalanceError as err:
        print("Transaction declined:", err)
    else:
        print(f"Withdrawal OK -> Remaining: \${remaining:.2f}")
    finally:
        print("--- Audit step completed ---")`,
            expectedOutput: `Withdrawal OK -> Remaining: $60.00
--- Audit step completed ---
Transaction declined: Short by $100.00
--- Audit step completed ---`,
          },
        ],
      },
      {
        id: 'csv-json-xml',
        title: '16.3 Structured Formats: CSV, JSON & XML',
        summary: 'Parse and emit tabular CSV, API JSON, and XML cleanly using standard library modules.',
        paragraphs: [
          'Python’s standard library ships csv, json, and xml.etree.ElementTree out of the box—use json.loads/dumps for strings and json.load/dump for files.',
        ],
        table: {
          caption: 'Python <-> JSON Type Mapping',
          headers: ['Python Type', 'JSON Type'],
          rows: [
            ['dict', 'object {}'],
            ['list, tuple', 'array []'],
            ['str', 'string ""'],
            ['int, float', 'number'],
            ['True / False', 'true / false'],
            ['None', 'null'],
          ],
        },
        codeSnippets: [
          {
            title: 'In-Memory CSV, JSON & XML Parsing Demo',
            code: `import csv
import io
import json
import xml.etree.ElementTree as ET

# 1. JSON serialize & parse
payload = {"course": "Python", "chapters": 18, "published": True, "prereq": None}
raw_json = json.dumps(payload, indent=2)
print("JSON back to dict:", json.loads(raw_json)["chapters"])

# 2. CSV DictReader over in-memory text stream
csv_stream = io.StringIO("name,score\\nAva,95\\nLiam,89\\n")
rows = list(csv.DictReader(csv_stream))
print("CSV rows:", rows)

# 3. XML parsing
root = ET.fromstring("<course><module>Files</module><module>JSON</module></course>")
print("XML tags:", [child.text for child in root.findall("module")])`,
            expectedOutput: `JSON back to dict: 18
CSV rows: [{'name': 'Ava', 'score': '95'}, {'name': 'Liam', 'score': '89'}]
XML tags: ['Files', 'JSON']`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Always use "with open(..., encoding=\'utf-8\')" so files close even when exceptions occur.',
      'Prefer pathlib.Path over manual string path concatenation across OSes.',
      'else runs ONLY if try succeeded; finally ALWAYS runs (for cleanup/closing resources).',
      'Never use bare "except:"; catch specific exceptions (ValueError, KeyError, FileNotFoundError).',
    ],
  },
];
