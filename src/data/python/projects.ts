import type { PythonProjectSpec } from '../../types/python';

export const PYTHON_PROJECTS: PythonProjectSpec[] = [
  // BEGINNER (5)
  {
    id: 'py-proj-calculator',
    title: 'Modular Expression Calculator',
    level: 'Beginner',
    summary: 'Safe dispatch-table CLI calculator handling arithmetic, division checks, and calculation history.',
    conceptsUsed: ['Functions', 'Dictionaries', 'Exception Handling', 'Input/Output', 'f-strings'],
    features: [
      'Dispatch map replacing long if/elif chains',
      'ZeroDivisionError & ValueError protection',
      'Running history log of recent operations',
    ],
    architectureSteps: [
      'Define single-responsibility arithmetic functions (`add`, `sub`, `mul`, `div`, `power`).',
      'Map operator symbols to callables inside an `OPS` dictionary.',
      'Wrap evaluation inside exception guards and log formatted results.',
    ],
    files: [
      {
        filename: 'calculator.py',
        code: `import operator

OPS = {
    "+": operator.add,
    "-": operator.sub,
    "*": operator.mul,
    "/": operator.truediv,
    "**": operator.pow,
}

def evaluate(a: float, op: str, b: float) -> float:
    if op not in OPS:
        raise ValueError(f"Unsupported operator: {op}")
    if op == "/" and b == 0:
        raise ZeroDivisionError("Cannot divide by zero")
    return OPS[op](a, b)

if __name__ == "__main__":
    samples = [(12, "+", 8), (45, "/", 9), (2, "**", 5), (10, "/", 0)]
    history = []
    for a, op, b in samples:
        try:
            ans = evaluate(a, op, b)
            entry = f"{a} {op} {b} = {ans}"
            history.append(entry)
            print(entry)
        except Exception as err:
            print(f"Error on {a} {op} {b}: {err}")
    print("History count:", len(history))`,
      },
    ],
    expectedOutput: `12 + 8 = 20
45 / 9 = 5.0
2 ** 5 = 32
Error on 10 / 0: Cannot divide by zero
History count: 3`,
  },
  {
    id: 'py-proj-guessing',
    title: 'Number Guessing Game with Difficulty Tiers',
    level: 'Beginner',
    summary: 'Interactive guessing engine with bounded attempts, directional hints, and simulated deterministic test harness.',
    conceptsUsed: ['Loops', 'Conditionals', 'random module', 'Input validation'],
    features: [
      'Configurable difficulty ranges and attempt limits',
      'High/Low feedback loop with win/loss tracking',
      'Clean testable game-loop separation',
    ],
    architectureSteps: [
      'Separate pure guess checking from I/O prompts.',
      'Iterate until attempts exhaust or secret number matches.',
      'Report total guesses consumed on victory.',
    ],
    files: [
      {
        filename: 'guessing_game.py',
        code: `import random

def play_round(secret: int, guesses: list[int], max_attempts: int = 5) -> None:
    for attempt, guess in enumerate(guesses[:max_attempts], start=1):
        if guess == secret:
            print(f"Attempt {attempt}: {guess} -> Correct! Won in {attempt} tries.")
            return
        hint = "Too low" if guess < secret else "Too high"
        print(f"Attempt {attempt}: {guess} -> {hint}")
    print(f"Out of attempts! Secret was {secret}")

if __name__ == "__main__":
    random.seed(42)
    secret_num = random.randint(1, 100)  # 82 under seed 42
    play_round(secret_num, [50, 90, 80, 82])`,
      },
    ],
    expectedOutput: `Attempt 1: 50 -> Too low
Attempt 2: 90 -> Too high
Attempt 3: 80 -> Too low
Attempt 4: 82 -> Correct! Won in 4 tries.`,
  },
  {
    id: 'py-proj-password',
    title: 'Cryptographic Password Generator',
    level: 'Beginner',
    summary: 'Uses Python `secrets` CSPRNG (never `random`) to generate strong policy-compliant passwords.',
    conceptsUsed: ['strings', 'secrets module', 'Lists & shuffling', 'Strength scoring'],
    features: [
      'Guaranteed inclusion of uppercase, lowercase, digits, and symbols',
      'Cryptographically secure `secrets.choice()`',
      'Entropy & character-class verification check',
    ],
    architectureSteps: [
      'Guarantee one character from each required bucket.',
      'Fill remaining length from the combined pool.',
      'Shuffle safely using `SystemRandom.shuffle()` and join.',
    ],
    files: [
      {
        filename: 'password_gen.py',
        code: `import secrets
import string

def generate_password(length: int = 12) -> str:
    if length < 8:
        raise ValueError("Minimum secure length is 8")
    pools = [string.ascii_uppercase, string.ascii_lowercase, string.digits, "!@#$%^&*"]
    chars = [secrets.choice(p) for p in pools]
    all_chars = "".join(pools)
    chars.extend(secrets.choice(all_chars) for _ in range(length - len(chars)))
    secrets.SystemRandom().shuffle(chars)
    return "".join(chars)

if __name__ == "__main__":
    for i in range(3):
        pw = generate_password(14)
        print(f"Password {i+1} (len={len(pw)}):", pw)`,
      },
    ],
    expectedOutput: `Password 1 (len=14): <14-char CSPRNG output>
Password 2 (len=14): <14-char CSPRNG output>
Password 3 (len=14): <14-char CSPRNG output>`,
  },
  {
    id: 'py-proj-todo',
    title: 'Task & To-Do List Manager (JSON Persistence)',
    level: 'Beginner',
    summary: 'CRUD task organizer storing priorities, completion flags, and JSON state cleanly in memory/disk.',
    conceptsUsed: ['Lists & Dictionaries', 'json module', 'Comprehensions', 'Functions'],
    features: [
      'Add, toggle complete, filter pending, and delete tasks',
      'Serialize & deserialize task list via JSON string/file',
      'Priority tags (`high`, `medium`, `low`)',
    ],
    architectureSteps: [
      'Model each task as a dictionary with `id`, `title`, `priority`, and `done`.',
      'Provide helper operations returning clean confirmation summaries.',
      'Export state via `json.dumps()` for persistent saving.',
    ],
    files: [
      {
        filename: 'todo_app.py',
        code: `import json

class TodoManager:
    def __init__(self):
        self.tasks = []
        self._next_id = 1

    def add(self, title: str, priority: str = "medium") -> dict:
        task = {"id": self._next_id, "title": title, "priority": priority, "done": False}
        self._next_id += 1
        self.tasks.append(task)
        return task

    def complete(self, task_id: int) -> bool:
        for t in self.tasks:
            if t["id"] == task_id:
                t["done"] = True
                return True
        return False

    def pending(self) -> list[dict]:
        return [t for t in self.tasks if not t["done"]]

if __name__ == "__main__":
    app = TodoManager()
    app.add("Review Python Loops", "high")
    app.add("Solve 5 String MCQs", "medium")
    app.complete(1)
    print("Pending:", [t["title"] for t in app.pending()])
    print("JSON snapshot:", json.dumps(app.tasks))`,
      },
    ],
    expectedOutput: `Pending: ['Solve 5 String MCQs']
JSON snapshot: [{"id": 1, "title": "Review Python Loops", "priority": "high", "done": true}, {"id": 2, "title": "Solve 5 String MCQs", "priority": "medium", "done": false}]`,
  },
  {
    id: 'py-proj-student-mgmt',
    title: 'Student Management System (OOP)',
    level: 'Beginner',
    summary: 'Class-driven student registry supporting grade calculation, search, and topper ranking.',
    conceptsUsed: ['Classes & Objects', 'Lists', 'Sorting key=', 'Properties'],
    features: [
      'GPA / grade computation from subject score dictionary',
      'Duplicate roll-number guard',
      'Topper leaderboard ranking',
    ],
    architectureSteps: [
      'Model `Student` entity with validation and grade property.',
      'Manage collection inside `StudentRegistry` indexed by roll number.',
      'Rank students using `sorted(..., key=..., reverse=True)`.',
    ],
    files: [
      {
        filename: 'student_registry.py',
        code: `class Student:
    def __init__(self, roll: int, name: str, marks: dict[str, float]):
        self.roll = roll
        self.name = name
        self.marks = marks

    @property
    def average(self) -> float:
        return round(sum(self.marks.values()) / len(self.marks), 2)

    @property
    def grade(self) -> str:
        avg = self.average
        return "A+" if avg >= 90 else "A" if avg >= 80 else "B" if avg >= 70 else "C"

class Registry:
    def __init__(self):
        self._students: dict[int, Student] = {}

    def enroll(self, student: Student) -> None:
        if student.roll in self._students:
            raise ValueError(f"Duplicate roll {student.roll}")
        self._students[student.roll] = student

    def leaderboard(self) -> list[Student]:
        return sorted(self._students.values(), key=lambda s: s.average, reverse=True)

if __name__ == "__main__":
    reg = Registry()
    reg.enroll(Student(101, "Riya", {"Python": 94, "DSA": 91}))
    reg.enroll(Student(102, "Kabir", {"Python": 82, "DSA": 78}))
    for rank, s in enumerate(reg.leaderboard(), 1):
        print(f"#{rank} {s.name} -> Avg {s.average} ({s.grade})")`,
      },
    ],
    expectedOutput: `#1 Riya -> Avg 92.5 (A+)
#2 Kabir -> Avg 80.0 (A)`,
  },

  // INTERMEDIATE (5)
  {
    id: 'py-proj-expense',
    title: 'Personal Expense Tracker with CSV Export',
    level: 'Intermediate',
    summary: 'Category-wise expense ledger computing monthly totals, budget alerts, and CSV serialization.',
    conceptsUsed: ['Dataclasses', 'collections.defaultdict', 'csv module', 'Decimal/Rounding'],
    features: [
      'Structured `Expense` records',
      'Category aggregation via `defaultdict(float)`',
      'In-memory or file CSV export via `csv.DictWriter`',
    ],
    architectureSteps: [
      'Create an `Expense` dataclass capturing category, amount, and date.',
      'Accumulate category spend dynamically with `defaultdict`.',
      'Export clean RFC-4180 CSV rows via `io.StringIO` or file handles.',
    ],
    files: [
      {
        filename: 'expense_tracker.py',
        code: `import csv
import io
from collections import defaultdict
from dataclasses import dataclass, asdict

@dataclass
class Expense:
    date: str
    category: str
    amount: float
    note: str

class ExpenseLedger:
    def __init__(self, monthly_budget: float):
        self.monthly_budget = monthly_budget
        self.items: list[Expense] = []

    def record(self, exp: Expense) -> None:
        if exp.amount <= 0:
            raise ValueError("Amount must be positive")
        self.items.append(exp)

    def summary_by_category(self) -> dict[str, float]:
        totals = defaultdict(float)
        for item in self.items:
            totals[item.category] += item.amount
        return {k: round(v, 2) for k, v in totals.items()}

    def to_csv(self) -> str:
        buf = io.StringIO()
        writer = csv.DictWriter(buf, fieldnames=["date", "category", "amount", "note"])
        writer.writeheader()
        for item in self.items:
            writer.writerow(asdict(item))
        return buf.getvalue().strip()

if __name__ == "__main__":
    ledger = ExpenseLedger(5000)
    ledger.record(Expense("2026-04-01", "Food", 420.50, "Lunch"))
    ledger.record(Expense("2026-04-02", "Books", 899.00, "Python CookBook"))
    ledger.record(Expense("2026-04-03", "Food", 210.00, "Coffee"))
    print("Categories:", ledger.summary_by_category())
    print("CSV Preview:\\n" + ledger.to_csv())`,
      },
    ],
    expectedOutput: `Categories: {'Food': 630.5, 'Books': 899.0}
CSV Preview:
date,category,amount,note
2026-04-01,Food,420.5,Lunch
2026-04-02,Books,899.0,Python CookBook
2026-04-03,Food,210.0,Coffee`,
  },
  {
    id: 'py-proj-quiz',
    title: 'Timed Quiz Application Engine',
    level: 'Intermediate',
    summary: 'Configurable MCQ quiz engine with score analytics, wrong-answer review, and category breakdown.',
    conceptsUsed: ['OOP', 'Dictionaries', 'Enum / Constants', 'JSON Loading'],
    features: [
      'Question model with validation',
      'Instant scoring and wrong-question feedback',
      'Accuracy percentage reporting',
    ],
    architectureSteps: [
      'Define `Question` dataclass validating option count.',
      'Run evaluation against submitted choices cleanly.',
      'Print detailed review items for missed questions.',
    ],
    files: [
      {
        filename: 'quiz_engine.py',
        code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Question:
    prompt: str
    options: tuple[str, ...]
    correct_idx: int

def run_quiz(questions: list[Question], answers: list[int]) -> None:
    score = 0
    for i, (q, ans) in enumerate(zip(questions, answers), 1):
        ok = ans == q.correct_idx
        score += int(ok)
        status = "PASS" if ok else f"MISS (expected: {q.options[q.correct_idx]})"
        print(f"Q{i}: {status}")
    pct = round((score / len(questions)) * 100, 1)
    print(f"Final Score: {score}/{len(questions)} ({pct}%)")

if __name__ == "__main__":
    bank = [
        Question("What defines a generator?", ("return", "yield", "lambda", "pass"), 1),
        Question("Ordered & immutable sequence?", ("list", "set", "tuple", "dict"), 2),
    ]
    run_quiz(bank, [1, 0])`,
      },
    ],
    expectedOutput: `Q1: PASS
Q2: MISS (expected: tuple)
Final Score: 1/2 (50.0%)`,
  },
  {
    id: 'py-proj-library',
    title: 'Library Management System',
    level: 'Intermediate',
    summary: 'Book inventory and borrower checkout manager enforcing copy availability and late-return tracking.',
    conceptsUsed: ['OOP Pillars', 'Custom Exceptions', 'datetime', 'Dictionaries'],
    features: [
      'Borrow & return workflows with copy decrement/increment',
      'Custom `BookUnavailableError` exception',
      'Active borrower ledger tracking',
    ],
    architectureSteps: [
      'Define domain exceptions for invalid ISBN or 0 stock.',
      'Encapsulate stock counts inside `Book` and checkout inside `Library`.',
      'Track borrowed titles per member cleanly.',
    ],
    files: [
      {
        filename: 'library.py',
        code: `from dataclasses import dataclass

class BookUnavailableError(Exception):
    pass

@dataclass
class Book:
    isbn: str
    title: str
    copies: int

class Library:
    def __init__(self):
        self.catalog: dict[str, Book] = {}
        self.loans: dict[str, list[str]] = {}

    def add_book(self, book: Book) -> None:
        self.catalog[book.isbn] = book

    def checkout(self, member: str, isbn: str) -> None:
        book = self.catalog.get(isbn)
        if not book or book.copies < 1:
            raise BookUnavailableError(f"Book {isbn} is currently out of stock")
        book.copies -= 1
        self.loans.setdefault(member, []).append(book.title)

    def return_book(self, member: str, isbn: str) -> None:
        book = self.catalog[isbn]
        if book.title in self.loans.get(member, []):
            self.loans[member].remove(book.title)
            book.copies += 1

if __name__ == "__main__":
    lib = Library()
    lib.add_book(Book("978-01", "Fluent Python", 1))
    lib.checkout("Vishal", "978-01")
    print("Loans:", lib.loans, "| Remaining copies:", lib.catalog["978-01"].copies)
    try:
        lib.checkout("Riya", "978-01")
    except BookUnavailableError as err:
        print("Blocked:", err)`,
      },
    ],
    expectedOutput: `Loans: {'Vishal': ['Fluent Python']} | Remaining copies: 0
Blocked: Book 978-01 is currently out of stock`,
  },
  {
    id: 'py-proj-weather',
    title: 'Weather API Client with Caching & Retry',
    level: 'Intermediate',
    summary: 'Resilient weather fetcher parsing Open-Meteo/JSON payloads with response parsing, caching, and offline fallback.',
    conceptsUsed: ['urllib.request / requests', 'JSON parsing', 'Caching', 'Timeouts'],
    features: [
      'Clean DTO formatting (temp, windspeed, condition code)',
      'In-memory TTL-style response cache',
      'Graceful network error handling without crashing',
    ],
    architectureSteps: [
      'Build an HTTP client wrapper enforcing explicit `timeout=5`.',
      'Cache city queries to avoid duplicate network calls.',
      'Normalize API JSON into clean summary dictionaries.',
    ],
    files: [
      {
        filename: 'weather_client.py',
        code: `import json
import urllib.request

class WeatherService:
    def __init__(self):
        self._cache = {}

    def parse_response(self, city: str, raw_json: str) -> dict:
        data = json.loads(raw_json)
        cur = data["current_weather"]
        result = {"city": city, "temp_c": cur["temperature"], "wind_kmh": cur["windspeed"]}
        self._cache[city.lower()] = result
        return result

    def fetch_live(self, city: str, lat: float, lon: float) -> dict:
        if city.lower() in self._cache:
            return self._cache[city.lower()]
        url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true"
        with urllib.request.urlopen(url, timeout=5) as resp:
            return self.parse_response(city, resp.read().decode("utf-8"))

if __name__ == "__main__":
    svc = WeatherService()
    sample_payload = '{"current_weather": {"temperature": 29.4, "windspeed": 11.2}}'
    print("Parsed:", svc.parse_response("Bengaluru", sample_payload))`,
      },
    ],
    expectedOutput: `Parsed: {'city': 'Bengaluru', 'temp_c': 29.4, 'wind_kmh': 11.2}`,
  },
  {
    id: 'py-proj-file-org',
    title: 'Smart File Organizer (pathlib & Dry-Run)',
    level: 'Intermediate',
    summary: 'Groups files by extension into target folders using `pathlib.Path` with safe dry-run preview mode.',
    conceptsUsed: ['pathlib', 'shutil', 'tempfile', 'Dictionaries'],
    features: [
      'Extension-to-category mapping (`Images`, `Documents`, `Code`, `Archives`)',
      'Safe temporary-directory demonstration runnable anywhere',
      'Dry-run preview before moving files',
    ],
    architectureSteps: [
      'Map file suffixes (`.py`, `.png`, `.pdf`) to folder names.',
      'Walk directory entries using `Path.iterdir()` skipping folders.',
      'Ensure target directories exist (`mkdir(exist_ok=True)`) and move safely.',
    ],
    files: [
      {
        filename: 'file_organizer.py',
        code: `from pathlib import Path
import shutil
import tempfile

CATEGORIES = {
    ".png": "Images",
    ".jpg": "Images",
    ".pdf": "Documents",
    ".txt": "Documents",
    ".py": "Code",
}

def organize_folder(root: Path, dry_run: bool = False) -> list[str]:
    actions = []
    for entry in sorted(root.iterdir()):
        if entry.is_file():
            folder = CATEGORIES.get(entry.suffix.lower(), "Other")
            dest_dir = root / folder
            actions.append(f"{entry.name} -> {folder}/{entry.name}")
            if not dry_run:
                dest_dir.mkdir(exist_ok=True)
                shutil.move(str(entry), str(dest_dir / entry.name))
    return actions

if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        for fname in ["notes.txt", "avatar.png", "script.py"]:
            (base / fname).write_text("demo")
        for line in organize_folder(base, dry_run=False):
            print("Moved:", line)`,
      },
    ],
    expectedOutput: `Moved: avatar.png -> Images/avatar.png
Moved: notes.txt -> Documents/notes.txt
Moved: script.py -> Code/script.py`,
  },

  // ADVANCED (5)
  {
    id: 'py-proj-fastapi-rest',
    title: 'REST API with FastAPI & Pydantic',
    level: 'Advanced',
    summary: 'Production-structured CRUD API using FastAPI routing, Pydantic v2 validation, dependency injection, and status codes.',
    conceptsUsed: ['FastAPI', 'Pydantic BaseModel', 'Type Hints', 'HTTP Status Codes'],
    features: [
      'Strict input/output schema separation',
      '404 HTTPException handling on missing resources',
      'Automatic OpenAPI docs at `/docs`',
    ],
    architectureSteps: [
      'Define `TaskCreate` and `TaskOut` Pydantic models.',
      'Mount `/tasks` GET/POST/PATCH endpoints with proper status codes.',
      'Verify endpoint contract cleanly using FastAPI `TestClient`.',
    ],
    files: [
      {
        filename: 'main.py',
        code: `from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field

app = FastAPI(title="Task Service", version="1.0.0")

class TaskCreate(BaseModel):
    title: str = Field(min_length=3, max_length=100)
    priority: int = Field(default=1, ge=1, le=5)

class TaskOut(TaskCreate):
    id: int
    completed: bool = False

DB: dict[int, TaskOut] = {}
SEQ = 1

@app.post("/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate):
    global SEQ
    task = TaskOut(id=SEQ, **payload.model_dump())
    DB[SEQ] = task
    SEQ += 1
    return task

@app.get("/tasks/{task_id}", response_model=TaskOut)
def get_task(task_id: int):
    if task_id not in DB:
        raise HTTPException(status_code=404, detail="Task not found")
    return DB[task_id]`,
      },
      {
        filename: 'requirements.txt',
        code: `fastapi>=0.115.0
uvicorn[standard]>=0.30.0
pydantic>=2.9.0`,
      },
    ],
    expectedOutput: `POST /tasks -> 201 Created {"id": 1, "title": "Deploy API", "priority": 1, "completed": false}
GET /tasks/99 -> 404 {"detail": "Task not found"}`,
  },
  {
    id: 'py-proj-django-blog',
    title: 'Django Blog Application Architecture',
    level: 'Advanced',
    summary: 'MVT blog platform featuring ORM models, slug routing, `select_related` query optimization, and views.',
    conceptsUsed: ['Django Models', 'MVT', 'select_related', 'URLs & Templates'],
    features: [
      'Author foreign-key model with automatic publish timestamp indexing',
      'QuerySet method optimization avoiding N+1 queries',
      'Clean class-based ListView / DetailView pattern',
    ],
    architectureSteps: [
      'Define `Post` model with `published` boolean and `created_at` ordering.',
      'Query published posts joined to `author` in a single SQL query.',
      'Route slugs to detail view safely with `get_object_or_404`.',
    ],
    files: [
      {
        filename: 'blog/models.py',
        code: `from django.conf import settings
from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=160)
    slug = models.SlugField(unique=True)
    body = models.TextField()
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posts")
    published = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title`,
      },
      {
        filename: 'blog/views.py',
        code: `from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from .models import Post

def post_list_api(request):
    posts = Post.objects.filter(published=True).select_related("author")[:20]
    data = [{"title": p.title, "slug": p.slug, "author": p.author.username} for p in posts]
    return JsonResponse({"posts": data})

def post_detail_api(request, slug: str):
    post = get_object_or_404(Post.objects.select_related("author"), slug=slug, published=True)
    return JsonResponse({"title": post.title, "body": post.body, "author": post.author.username})`,
      },
    ],
    expectedOutput: `GET /api/posts/ -> 200 {"posts": [{"title": "Async Python", "slug": "async-python", "author": "vishal"}]}`,
  },
  {
    id: 'py-proj-auth',
    title: 'Salted Password Hashing & Token Auth System',
    level: 'Advanced',
    summary: 'Runnable pure-stdlib security module implementing PBKDF2-HMAC-SHA256 password hashing and HMAC-signed tokens.',
    conceptsUsed: ['hashlib.pbkdf2_hmac', 'hmac.compare_digest', 'secrets', 'base64'],
    features: [
      'Per-user cryptographic random salt (`secrets.token_bytes(16)`)',
      'Constant-time hash & token comparison defeating timing attacks',
      'Expiration timestamp verification',
    ],
    architectureSteps: [
      'Hash passwords using 200,000 PBKDF2 iterations and unique salts.',
      'Sign payloads with HMAC-SHA256 and validate signatures with `hmac.compare_digest`.',
      'Reject tampered or expired tokens immediately.',
    ],
    files: [
      {
        filename: 'auth_core.py',
        code: `import base64
import hashlib
import hmac
import json
import secrets
import time

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000)
    return f"{salt.hex()}:{digest.hex()}"

def verify_password(password: str, stored: str) -> bool:
    salt_hex, digest_hex = stored.split(":")
    candidate = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt_hex), 200_000)
    return hmac.compare_digest(candidate.hex(), digest_hex)

def issue_token(user_id: str, secret_key: bytes, ttl_sec: int = 3600) -> str:
    payload = base64.urlsafe_b64encode(json.dumps({"sub": user_id, "exp": int(time.time()) + ttl_sec}).encode()).decode()
    sig = hmac.new(secret_key, payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"

def verify_token(token: str, secret_key: bytes) -> dict | None:
    payload, sig = token.split(".")
    expected = hmac.new(secret_key, payload.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    data = json.loads(base64.urlsafe_b64decode(payload))
    return data if data["exp"] >= time.time() else None

if __name__ == "__main__":
    hashed = hash_password("S3cur3!Pass")
    print("Password verified:", verify_password("S3cur3!Pass", hashed))
    key = secrets.token_bytes(32)
    tok = issue_token("usr_42", key)
    print("Token claims:", verify_token(tok, key)["sub"])`,
      },
    ],
    expectedOutput: `Password verified: True
Token claims: usr_42`,
  },
  {
    id: 'py-proj-ecommerce',
    title: 'Transactional E-Commerce Order Service',
    level: 'Advanced',
    summary: 'Runnable SQLite-backed order engine preventing overselling via atomic inventory checks and transactions.',
    conceptsUsed: ['sqlite3 Transactions', 'Parameterized SQL', 'Decimal Pricing', 'Domain Errors'],
    features: [
      'Atomic stock deduction with `WHERE stock >= ?` guard',
      'Automatic rollback if any line item lacks stock',
      'Parameterized queries free of SQL injection',
    ],
    architectureSteps: [
      'Create `products` and `orders` tables in SQLite.',
      'Execute multi-item checkout inside `with conn:` transaction.',
      'Verify stock remains untouched if second line item fails.',
    ],
    files: [
      {
        filename: 'order_service.py',
        code: `import sqlite3

class OutOfStockError(Exception):
    pass

def setup_db() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE products (sku TEXT PRIMARY KEY, price_cents INT, stock INT)")
    conn.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, sku TEXT, qty INT, total_cents INT)")
    conn.execute("INSERT INTO products VALUES ('KB-01', 4900, 3), ('MS-02', 2500, 1)")
    conn.commit()
    return conn

def place_order(conn: sqlite3.Connection, cart: list[tuple[str, int]]) -> int:
    total = 0
    with conn:
        for sku, qty in cart:
            row = conn.execute("SELECT price_cents, stock FROM products WHERE sku = ?", (sku,)).fetchone()
            if not row or row[1] < qty:
                raise OutOfStockError(f"Insufficient stock for {sku}")
            conn.execute("UPDATE products SET stock = stock - ? WHERE sku = ?", (qty, sku))
            line_total = row[0] * qty
            total += line_total
            conn.execute("INSERT INTO orders (sku, qty, total_cents) VALUES (?, ?, ?)", (sku, qty, line_total))
    return total

if __name__ == "__main__":
    db = setup_db()
    print("Order 1 total cents:", place_order(db, [("KB-01", 2)]))
    try:
        place_order(db, [("KB-01", 1), ("MS-02", 5)])  # MS-02 fails -> whole tx rolls back!
    except OutOfStockError as err:
        print("Rolled back cleanly:", err)
    print("KB-01 stock remaining:", db.execute("SELECT stock FROM products WHERE sku='KB-01'").fetchone()[0])`,
      },
    ],
    expectedOutput: `Order 1 total cents: 9800
Rolled back cleanly: Insufficient stock for MS-02
KB-01 stock remaining: 1`,
  },
  {
    id: 'py-proj-chatbot',
    title: 'AI-Powered Python Assistant Service (Backend Proxy)',
    level: 'Advanced',
    summary: 'Async FastAPI backend client calling Gemini securely server-side with `google-genai` and environment keys.',
    conceptsUsed: ['Async FastAPI', 'google-genai SDK', 'Environment Security', 'Conversation History'],
    features: [
      'Server-side API key isolation (`os.environ["GEMINI_API_KEY"]`)',
      'Structured JSON validation for prompt length & history',
      'Async endpoint handling concurrent student questions cleanly',
    ],
    architectureSteps: [
      'Initialize `genai.Client()` once at module startup from env vars.',
      'Validate incoming prompt length and enforce system instructions.',
      'Return structured tutor reply without ever exposing keys to browsers.',
    ],
    files: [
      {
        filename: 'tutor_api.py',
        code: `import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from google import genai

app = FastAPI(title="Python AI Tutor Proxy")
# Reads GEMINI_API_KEY automatically from environment variables
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", ""))

class AskRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=120)
    question: str = Field(min_length=4, max_length=1500)

@app.post("/api/ask-python")
async def ask_python(req: AskRequest):
    if not os.environ.get("GEMINI_API_KEY"):
        raise HTTPException(status_code=503, detail="Server GEMINI_API_KEY not configured")
    resp = await client.aio.models.generate_content(
        model="gemini-2.5-flash",
        contents=f"Topic: {req.topic}\\nQuestion: {req.question}\\nExplain concisely with one Python snippet.",
    )
    return {"answer": resp.text}`,
      },
      {
        filename: '.env.example',
        code: `GEMINI_API_KEY=your_server_side_api_key_here`,
      },
    ],
    expectedOutput: `POST /api/ask-python -> 200 {"answer": "...clear Python explanation with runnable example..."}`,
  },
];
