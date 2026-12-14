import type { JsChapter } from '../../types/javascript';

export const JS_CHAPTERS_13_TO_18: JsChapter[] = [
  {
    id: 'js-ch13-collections-iterators',
    order: 13,
    track: 'async-dom',
    title: 'Modern Collections (Map, Set, WeakMap, WeakSet), Symbols & Generators',
    shortTitle: 'Map, Set, Symbols & Generators',
    estimatedMinutes: 15,
    overview:
      'Beyond plain Objects and Arrays, modern JavaScript provides Map (any key type + insertion order), Set (O(1) unique values), memory-safe WeakMap/WeakSet, Symbols, and lazy Generators (function* / yield).',
    subtopics: [
      'Map vs Plain Object',
      'Set Deduplication & Set Operations',
      'WeakMap & WeakSet Garbage Collection',
      'Symbols & Symbol.iterator',
      'Generators (function* & yield)',
    ],
    sections: [
      {
        id: 'map-set-weak',
        title: '01. Map, Set & Weak Collections',
        summary: 'Pick specialized collections for frequency maps, unique sets, and object metadata.',
        paragraphs: [
          '`Map` allows ANY key type (objects, functions, numbers), preserves exact insertion order, tracks `.size` in O(1), and has zero prototype-key collisions (like `"toString"` or `"constructor"`).',
          '`Set` stores unique values using SameValueZero equality (`NaN` matches `NaN` in a Set!). Converting `[...new Set(arr)]` deduplicates arrays in one clean line.',
          '`WeakMap` and `WeakSet` hold weak references to Object keys — if no other reference exists to a key object, the Garbage Collector frees it automatically without memory leaks.',
        ],
        table: {
          caption: 'Map vs Object Quick Comparison',
          headers: ['Aspect', 'Plain Object {}', 'Map'],
          rows: [
            ['Key Types', 'Strings & Symbols only', 'Any value (Objects, Functions, Numbers, Strings)'],
            ['Size Check', 'Object.keys(obj).length — O(n)', 'map.size — O(1)'],
            ['Prototype Collisions', 'Has Object.prototype keys unless Object.create(null)', '100% clean key space'],
            ['JSON Serialization', 'Native JSON.stringify(obj)', 'Convert via Object.fromEntries(map)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Frequency Map, Array Deduplication & Lazy Generator',
            language: 'javascript',
            code: `// 1. Deduplicate with Set
const tags = ["js", "dom", "js", "async", "dom"];
const uniqueTags = [...new Set(tags)]; // ["js", "dom", "async"]

// 2. Frequency counting with Map
const freq = new Map();
for (const word of tags) freq.set(word, (freq.get(word) ?? 0) + 1);
console.log(uniqueTags, Object.fromEntries(freq));

// 3. Generator yielding values lazily on demand
function* idSequence(start = 1) {
  let id = start;
  while (true) yield id++;
}
const gen = idSequence(100);
console.log(gen.next().value, gen.next().value); // 100, 101`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Trying to use `map["key"] = val` on a Map — bracket syntax writes properties onto the wrapper object instead of `.set("key", val)`!',
      'Using `Set` for objects expecting structural deduplication: `{a:1}` and `{a:1}` are two distinct object references in memory.',
    ],
    mindsetRule:
      'Use `Map` for dynamic dictionaries/caches, `Set` for membership/uniqueness checks, `WeakMap` for private object metadata, and generators when producing huge or infinite streams lazily.',
    revisionBullets: [
      '`[...new Set(arr)]` deduplicates primitive arrays cleanly in O(n).',
      '`Map` supports arbitrary keys and O(1) `.size` without prototype collisions.',
      '`WeakMap`/`WeakSet` allow garbage collection when key objects go out of scope.',
    ],
  },

  {
    id: 'js-ch14-errors-modules',
    order: 14,
    track: 'async-dom',
    title: 'Error Handling (try/catch/finally, Custom Errors) & ES Modules',
    shortTitle: 'Error Handling & Modules',
    estimatedMinutes: 14,
    overview:
      'Production applications fail gracefully: learn how synchronous & async error propagation works, how to build typed custom Error subclasses, and how ES Modules (`import`/`export`) structure scalable multi-file codebases.',
    subtopics: [
      'try / catch / finally Flow',
      'throw & Built-In Error Types',
      'Custom Error Subclasses',
      'Named vs Default ES Module Exports',
      'Dynamic import() & CommonJS vs ESM',
    ],
    sections: [
      {
        id: 'error-handling-patterns',
        title: '01. Graceful Error Handling & Custom Error Classes',
        summary: 'Throw meaningful Error objects and clean up resources in finally.',
        paragraphs: [
          'Always throw `new Error(...)` (or subclasses like `ValidationError`), never plain strings — Error objects capture stack traces (`err.stack`) and error names (`err.name`).',
          'Code inside `finally` ALWAYS executes whether `try` succeeded, `catch` handled an error, or a branch executed `return` — making it ideal for closing files, clearing loading spinners, or releasing locks.',
        ],
        codeSnippets: [
          {
            title: 'Custom Error Class + try/catch/finally',
            language: 'javascript',
            code: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function parseUserJson(raw) {
  try {
    const data = JSON.parse(raw);
    if (!data.email) throw new ValidationError("email", "Email is required");
    return data;
  } catch (err) {
    if (err instanceof ValidationError) {
      console.warn(\`Field error [\${err.field}]: \${err.message}\`);
    } else {
      console.error("Invalid JSON payload:", err.message);
    }
    return null;
  } finally {
    console.log("Cleanup finished");
  }
}
parseUserJson('{"name":"Riya"}');`,
          },
          {
            title: 'ES Modules: Named vs Default Exports & Dynamic Import',
            language: 'javascript',
            code: `// math.js — Named & Default exports
export const PI = 3.14159;
export function add(a, b) { return a + b; }
export default function multiply(a, b) { return a * b; }

// app.js — Static & Lazy imports
// import multiply, { PI, add as sum } from "./math.js";
// const chartModule = await import("./heavyChart.js"); // Code splitting!`,
          },
        ],
      },
    ],
    commonConfusions: [
      '`try / catch` does NOT catch errors thrown inside async `setTimeout` callbacks unless the `try/catch` is INSIDE the callback or uses `async/await` with Promises!',
      'Using `return` inside both `try` and `finally` causes `finally`’s return value to silently override `try`’s return — avoid returning inside `finally`.',
    ],
    mindsetRule:
      'Fail loudly with descriptive Error subclasses at module boundaries, catch only errors you can meaningfully recover from, and organize code with static ES Module imports + dynamic `import()` for heavy features.',
    revisionBullets: [
      '`try/catch` catches synchronous errors and awaited Promise rejections.',
      '`finally` runs unconditionally — use it for cleanup, not returning values.',
      'Named exports enforce exact names (`{ fn }`); Default exports allow any local alias.',
    ],
  },

  {
    id: 'js-ch15-async-event-loop',
    order: 15,
    track: 'async-dom',
    title: 'Asynchronous JavaScript: Event Loop, Microtasks & Promises Deep Dive',
    shortTitle: 'Event Loop & Promises',
    estimatedMinutes: 20,
    overview:
      'JavaScript runs on a single main thread, yet powers non-blocking UIs and servers via the Event Loop. Understand Call Stack, Web APIs, Microtask Queue vs Macrotask Queue, and every Promise combinator (`all`, `allSettled`, `race`, `any`).',
    subtopics: [
      'Single Thread, Call Stack & Web APIs',
      'Microtask Queue vs Macrotask Queue',
      'Promise Lifecycle (Pending / Fulfilled / Rejected)',
      '.then / .catch / .finally Chaining',
      'Promise.all, allSettled, race & any',
    ],
    sections: [
      {
        id: 'event-loop-architecture',
        title: '01. How the Event Loop Schedules Sync, Microtasks & Macrotasks',
        summary: 'Predict async console execution order with 100% accuracy.',
        paragraphs: [
          'All synchronous JS runs to completion on the Call Stack first. Async operations like `fetch`, `setTimeout`, or DOM timers are handed off to browser/Node APIs.',
          'When complete, Promise callbacks (`.then/.catch/.finally`, `queueMicrotask`) enter the **Microtask Queue**, while timers (`setTimeout`, `setInterval`) and I/O enter the **Macrotask Queue**. Crucially, the Event Loop drains the ENTIRE Microtask Queue before taking even ONE Macrotask!',
        ],
        flow: {
          title: 'Event Loop Tick Priority Order',
          steps: [
            '1. Drain Synchronous Call Stack completely',
            '2. Drain ALL queued Microtasks (Promises, queueMicrotask) — including new ones spawned mid-drain!',
            '3. Optional Browser Paint / Render Frame',
            '4. Run ONE Macrotask (setTimeout / UI Event) -> repeat from Step 2',
          ],
        },
        codeSnippets: [
          {
            title: 'Classic Event Loop Ordering Puzzle',
            language: 'javascript',
            code: `console.log("1. Sync start");
setTimeout(() => console.log("4. Macrotask (setTimeout 0)"), 0);
Promise.resolve().then(() => console.log("3. Microtask (Promise.then)"));
console.log("2. Sync end");
// Output order: 1 -> 2 -> 3 -> 4`,
          },
        ],
      },
      {
        id: 'promises-and-combinators',
        title: '02. Promise States & All 4 Combinators Compared',
        summary: 'Coordinate multiple concurrent async operations safely.',
        paragraphs: [
          'A Promise wraps an eventual result and transitions once from `pending` to either `fulfilled` (value) or `rejected` (reason).',
          'Choosing the right combinator avoids silent partial failures or unwanted short-circuiting.',
        ],
        table: {
          caption: 'Promise Combinators Cheat Sheet',
          headers: ['Combinator', 'Resolves When', 'Rejects When'],
          rows: [
            ['Promise.all([...])', 'ALL promises fulfill (returns array)', 'ANY promise rejects immediately (fail-fast)'],
            ['Promise.allSettled([...])', 'ALL finish (returns {status, value/reason}[])', 'Never rejects (always reports full status)'],
            ['Promise.race([...])', 'FIRST promise settles (fulfill or reject)', 'If fastest settled promise rejected'],
            ['Promise.any([...])', 'FIRST promise fulfills', 'Only if EVERY promise rejects (AggregateError)'],
          ],
        },
      },
    ],
    commonConfusions: [
      '`setTimeout(fn, 0)` does NOT run immediately — it waits for the Call Stack AND all Microtasks to clear first.',
      'Forgetting `return` inside `.then(res => ...)` passes `undefined` to the next `.then` in the chain.',
      'Using `Promise.all` for independent widgets where one failure crashes the entire batch — use `Promise.allSettled` when partial results are useful.',
    ],
    mindsetRule:
      'Synchronously drain the stack, flush every Microtask, then execute one Macrotask at a time. Choose `Promise.all` for all-or-nothing batches and `Promise.allSettled` for resilient multi-fetches.',
    revisionBullets: [
      'Priority order: Synchronous Stack -> All Microtasks (Promises) -> Next Macrotask (setTimeout).',
      '`.finally()` runs on both resolve and reject without consuming the resolved value.',
      '`Promise.all` fails fast; `Promise.allSettled` reports every outcome.',
    ],
  },

  {
    id: 'js-ch16-async-await-fetch',
    order: 16,
    track: 'async-dom',
    title: 'Async/Await, Fetch API, Timeouts (AbortController) & Resilience',
    shortTitle: 'Async/Await & Fetch API',
    estimatedMinutes: 17,
    overview:
      'Write clean, linear asynchronous code with async/await while avoiding performance-killing sequential waterfalls, silent HTTP 404/500 fetch bugs, and dangling uncancelled network requests.',
    subtopics: [
      'async Functions & await Semantics',
      'Parallel vs Sequential Waterfalls',
      'fetch() + res.ok HTTP Error Trap',
      'AbortController Timeouts & Cancellation',
      'Retries & Backoff Patterns',
    ],
    sections: [
      {
        id: 'async-await-waterfalls-fetch',
        title: '01. Avoiding Sequential Waterfalls & Handling HTTP Errors in fetch()',
        summary: 'Parallelize independent requests and explicitly validate response status.',
        paragraphs: [
          'An `async` function ALWAYS returns a Promise. Inside it, `await` pauses only that async function (not the browser thread!) until the awaited Promise settles.',
          'Crucial Gotcha: `fetch()` ONLY rejects on network failure (offline/DNS error) — HTTP 404 or 500 still resolves! Always check `if (!res.ok) throw new Error(...)` before calling `await res.json()`.',
        ],
        codeSnippets: [
          {
            title: 'Sequential Trap vs Parallel Promise.all + AbortController Timeout',
            language: 'javascript',
            code: `// SLOW (sequential waterfall: t1 + t2):
// const user = await fetchJson("/api/user");
// const posts = await fetchJson("/api/posts");

// FAST (parallel: max(t1, t2)) + timeout cancellation
async function fetchWithTimeout(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(\`HTTP \${res.status} \${res.statusText}\`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function loadDashboard() {
  const [user, posts] = await Promise.all([
    fetchWithTimeout("/api/user"),
    fetchWithTimeout("/api/posts"),
  ]);
  return { user, posts };
}`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Writing `await a(); await b();` when `b` does not depend on `a`, doubling latency.',
      'Assuming `fetch()` throws automatically on HTTP 404/500 responses — you must check `res.ok`!',
      'Using `array.forEach(async item => ...)` — `forEach` ignores returned Promises! Use `for..of` (sequential) or `Promise.all(arr.map(async ...))` (parallel).',
    ],
    mindsetRule:
      'Use `async/await` with `try/catch` for readable async flows, fire independent requests concurrently via `Promise.all`, always verify `res.ok`, and guard external calls with `AbortController` timeouts.',
    revisionBullets: [
      '`async` functions always wrap return values in a Promise.',
      'Never use `async` callbacks inside `.forEach()`; use `Promise.all(arr.map(...))` or `for..of`.',
      'Always check `if (!res.ok)` after `fetch()` and cancel stale requests with `AbortController`.',
    ],
  },

  {
    id: 'js-ch17-dom-events-browser',
    order: 17,
    track: 'advanced-patterns',
    title: 'DOM Manipulation, Event Delegation, Storage & Browser Observer APIs',
    shortTitle: 'DOM, Events & Browser APIs',
    estimatedMinutes: 17,
    overview:
      'Connect JavaScript to live web pages safely: select and batch-update DOM nodes without XSS vulnerabilities, scale click handlers cleanly via Event Delegation, persist client state in localStorage, and lazy-load via IntersectionObserver.',
    subtopics: [
      'DOM Querying & Safe Updates (textContent vs innerHTML)',
      'classList, Attributes & DocumentFragment',
      'Event Capturing, Target & Bubbling',
      'Event Delegation Pattern',
      'localStorage, sessionStorage & Observers',
    ],
    sections: [
      {
        id: 'dom-safety-and-delegation',
        title: '01. Safe DOM Manipulation & Event Delegation',
        summary: 'Prevent XSS bugs and replace 100 individual listeners with 1 delegated listener.',
        paragraphs: [
          'Assign untrusted text strictly to `el.textContent`, NEVER `el.innerHTML` (which executes injected `<script>`/`onerror` XSS payloads). Use `document.createDocumentFragment()` when appending dozens of nodes to minimize layout reflows.',
          'When a user clicks a `<button>` inside a `<ul>`, the event travels down during Capturing, hits Target, then bubbles up through every ancestor. Attaching ONE click listener on the parent `<ul>` and inspecting `e.target.closest("button")` automatically supports dynamically added items with near-zero memory cost.',
        ],
        codeSnippets: [
          {
            title: 'Event Delegation + Safe Node Creation + LocalStorage JSON',
            language: 'javascript',
            code: `// Safe DOM item builder
function createTodoItem(id, label) {
  const li = document.createElement("li");
  li.dataset.id = String(id);
  const btn = document.createElement("button");
  btn.className = "delete-btn";
  btn.textContent = label; // XSS-safe!
  li.appendChild(btn);
  return li;
}

// Single delegated listener handles 10 or 10,000 rows:
// listEl.addEventListener("click", (e) => {
//   const btn = e.target.closest(".delete-btn");
//   if (!btn) return;
//   const rowId = btn.closest("li")?.dataset.id;
//   console.log("Delete row:", rowId);
// });

// Safe JSON storage wrapper
const saveState = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const loadState = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback; }
  catch { return fallback; }
};`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Attaching listeners to `e.target` directly instead of `e.target.closest(selector)` breaks when clicking an icon SVG nested inside a button.',
      'Storing objects directly in `localStorage.setItem("user", obj)` coerces them to `"[object Object]"` unless serialized with `JSON.stringify`.',
      'Reading layout properties like `offsetHeight` inside a write loop causes forced layout thrashing.',
    ],
    mindsetRule:
      'Use `textContent` for text, Event Delegation with `.closest()` for dynamic lists, and wrap `localStorage` reads in `try/catch` + `JSON.parse`.',
    revisionBullets: [
      '`textContent` prevents HTML/XSS injection; avoid `innerHTML` for user data.',
      'Events propagate: Capture (root -> target) -> Target -> Bubble (target -> root).',
      'Event delegation uses `parent.addEventListener` + `e.target.closest(selector)`.',
    ],
  },

  {
    id: 'js-ch18-advanced-patterns',
    order: 18,
    track: 'advanced-patterns',
    title: 'Advanced Architecture: Functional Pipelines, PubSub, Proxy, Memory & Performance',
    shortTitle: 'Advanced JS & Architecture',
    estimatedMinutes: 19,
    overview:
      'Bring your JavaScript to senior engineering readiness: compose pure functional pipelines, implement an EventEmitter/PubSub bus, intercept property reads/writes with ES6 Proxy + Reflect, and eliminate subtle memory leaks.',
    subtopics: [
      'Pure Functions & pipe / compose',
      'EventEmitter / PubSub Architecture',
      'Proxy & Reflect Reactivity',
      'Throttle Implementation',
      'Garbage Collection, Memory Leaks & Web Workers',
    ],
    sections: [
      {
        id: 'fp-pubsub-proxy-memory',
        title: '01. Functional Pipe, EventEmitter, Proxy Reactivity & Memory Safety',
        summary: 'Patterns powering reactive frameworks, state stores, and smooth 60fps UIs.',
        paragraphs: [
          'Pure functions always return the same output for identical inputs and mutate nothing externally — enabling predictable pipelines via `pipe(...fns)`.',
          'A PubSub / EventEmitter decouples publishers from subscribers cleanly. `Proxy` wraps an object to intercept `get` and `set` operations — the core mechanism behind Vue 3 reactivity and validation wrappers.',
          'Common JavaScript memory leaks come from (1) forgotten `setInterval` or global `window` listeners never removed, (2) detached DOM elements still referenced in closures, and (3) unbounded caches (fix with LRU or `WeakMap`). Offload heavy CPU parsing/math off the main thread using `new Worker(...)`.',
        ],
        codeSnippets: [
          {
            title: 'pipe(), Mini EventEmitter & Reactive Proxy Store',
            language: 'javascript',
            code: `// 1. Functional left-to-right composition
const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const slugify = pipe(
  s => s.trim(),
  s => s.toLowerCase(),
  s => s.replaceAll(" ", "-")
);
console.log(slugify("  Learn JavaScript Fast  ")); // "learn-javascript-fast"

// 2. PubSub EventEmitter
class EventBus {
  #listeners = new Map();
  on(event, fn) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(fn);
    return () => this.#listeners.get(event)?.delete(fn); // unsubscribe fn!
  }
  emit(event, payload) {
    this.#listeners.get(event)?.forEach(fn => fn(payload));
  }
}

// 3. Proxy reactivity trap
function reactive(target, onChange) {
  return new Proxy(target, {
    set(obj, prop, value) {
      const prev = obj[prop];
      const ok = Reflect.set(obj, prop, value);
      if (ok && prev !== value) onChange(prop, value, prev);
      return ok;
    }
  });
}
const state = reactive({ count: 0 }, (k, v) => console.log(\`[State] \${k} => \${v}\`));
state.count = 1;`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Returning `undefined` from a Proxy `set` trap instead of boolean `true` (`Reflect.set(...)`) throws a `TypeError` in strict mode!',
      'Using `setInterval` inside UI components without storing and calling `clearInterval` on unmount.',
    ],
    mindsetRule:
      'Keep domain transformations pure and composable, always return cleanup/unsubscribe handles from event listeners and timers, and leverage Proxy/Reflect or Web Workers only where complexity pays off.',
    revisionBullets: [
      '`pipe(...fns)` composes pure transforms cleanly left-to-right.',
      'Proxy traps (`get`/`set`) power validation and reactive UI state tracking.',
      'Prevent memory leaks by clearing timers, unsubscribing listeners, and bounding caches.',
    ],
  },
];
