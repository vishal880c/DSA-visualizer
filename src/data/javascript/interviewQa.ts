import type { JsInterviewQa } from '../../types/javascript';

export const JS_INTERVIEW_QA: JsInterviewQa[] = [
  {
    id: 'js-iq-01',
    track: 'foundations',
    category: 'Concept Deep Dive',
    difficulty: 'Beginner',
    question: 'Explain hoisting and the Temporal Dead Zone (TDZ) across `var`, `let`, and `const`.',
    answer:
      'All declarations are processed during the Execution Context Creation Phase (hoisting), but they differ in initialization. `var` is hoisted to function/global scope and initialized to `undefined` right away, so early reads return `undefined`. `let` and `const` are hoisted to their enclosing `{}` block scope WITHOUT initialization; the gap between entering the block and evaluating the declaration statement is the Temporal Dead Zone, where any access throws a `ReferenceError`.',
    keyTakeaway: 'var initializes to undefined; let/const enter the TDZ and throw ReferenceError if read early.',
  },
  {
    id: 'js-iq-02',
    track: 'foundations',
    category: 'Output Prediction',
    difficulty: 'Beginner',
    question: 'Predict the output of these coercion & equality expressions:',
    codeSnippet: `console.log("5" + 2);
console.log("5" - 2);
console.log(null == undefined);
console.log(null === undefined);
console.log(NaN === NaN);`,
    answer:
      'Outputs: `"52"`, `3`, `true`, `false`, `false`. `+` favors string concatenation when either operand is a string; `-` coerces both sides to numbers. Loose equality treats `null == undefined` as true, while strict `===` compares types too. `NaN` is never equal even to itself — check with `Number.isNaN(x)`.',
    keyTakeaway: 'Prefer `===` and `Number.isNaN(x)` everywhere so implicit coercion surprises cannot creep in.',
  },
  {
    id: 'js-iq-03',
    track: 'foundations',
    category: 'Concept Deep Dive',
    difficulty: 'Beginner',
    question: 'Why does `||` fail on values like `0` or `""` while `??` handles them safely?',
    answer:
      'Logical OR (`||`) falls back on ANY of the 7 falsy values (`false`, `0`, `""`, `null`, `undefined`, `NaN`, `0n`). If a user sets `discount = 0`, `discount || 10` incorrectly gives `10`. Nullish coalescing (`??`) only triggers when the left side is `null` or `undefined`, preserving `0`, `false`, and `""`.',
    keyTakeaway: 'Use `??` for default fallbacks on numbers, booleans, and empty strings.',
  },
  {
    id: 'js-iq-04',
    track: 'foundations',
    category: 'Debugging & Architecture',
    difficulty: 'Beginner',
    question: 'Why does `for...in` cause subtle bugs on arrays and when should you use `for...of` instead?',
    answer:
      '`for...in` iterates over enumerable string property keys—including inherited prototype properties if an array is extended—in non-guaranteed order for custom keys. `for...of` uses the built-in `[Symbol.iterator]` protocol to yield actual elements cleanly from Arrays, Strings, Maps, and Sets.',
    keyTakeaway: 'Use `for...of` for array values and `Object.entries(obj)` + `for...of` for plain objects.',
  },
  {
    id: 'js-iq-05',
    track: 'functions-structures',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'What is a Closure and how does JavaScript manage its memory?',
    answer:
      'A closure is formed when an inner function remembers and continues to access variables from its outer lexical environment even after the outer function has returned and popped off the Call Stack. The V8/JS engine allocates referenced outer variables on the heap rather than destroying them on return, freeing them via GC only once no closure retains a reference.',
    keyTakeaway: 'Closures power private counters, memoization, currying, and React hooks.',
  },
  {
    id: 'js-iq-06',
    track: 'functions-structures',
    category: 'Output Prediction',
    difficulty: 'Intermediate',
    question: 'What is the output of calling `sort()` vs `sort((a, b) => a - b)` on `[100, 20, 3]`?',
    codeSnippet: `const scores = [100, 20, 3];
console.log([...scores].sort());
console.log([...scores].sort((a, b) => a - b));`,
    answer:
      'First logs `[100, 20, 3]` because JS converts elements to strings (`"100" < "20" < "3"`). Second logs `[3, 20, 100]` using numeric subtraction. Also note `sort()` mutates the array in place—copy with `[...scores]` or use ES2023 `.toSorted()`.',
    keyTakeaway: 'Always clone before `.sort((a, b) => a - b)` on numbers.',
  },
  {
    id: 'js-iq-07',
    track: 'functions-structures',
    category: 'Debugging & Architecture',
    difficulty: 'Intermediate',
    question: 'Contrast shallow copy vs deep copy in JavaScript. When does `structuredClone()` help?',
    answer:
      'Object spread `{ ...obj }` and `Object.assign()` perform shallow copies: nested objects/arrays still share memory references with the original, causing accidental cross-mutation. `structuredClone(obj)` performs a true native deep clone supporting nested objects, Arrays, Maps, Sets, and Dates (though not functions or DOM nodes), avoiding `JSON.parse(JSON.stringify())` pitfalls.',
    keyTakeaway: 'Use `{ ...obj }` for flat state updates and `structuredClone()` for nested trees.',
  },
  {
    id: 'js-iq-08',
    track: 'functions-structures',
    category: 'Concept Deep Dive',
    difficulty: 'Beginner',
    question: 'Compare `map`, `filter`, `reduce`, and `forEach` in production code.',
    answer:
      '`map` returns a new 1-to-1 transformed array. `filter` returns a new subset matching a boolean predicate. `reduce` folds an array into any single value (sum, lookup map, grouped object). `forEach` executes side effects and returns `undefined`—and cannot break early.',
    keyTakeaway: 'Never mutate inside `map()`; use `for...of` when breaking early or running sequential `await`.',
  },
  {
    id: 'js-iq-09',
    track: 'objects-prototypes',
    category: 'Output Prediction',
    difficulty: 'Intermediate',
    question: 'Explain why `obj.greet` loses `this` when passed as a callback and how arrow vs `.bind()` differs:',
    codeSnippet: `const user = {
  name: "Kiran",
  greet() { console.log("Hi", this?.name); },
  greetArrow: () => console.log("Arrow", this?.name),
};
const fn = user.greet;
fn();
user.greetArrow();`,
    answer:
      'Calling `fn()` directly invokes default binding (`this` is `undefined` in strict/ESM mode), so it prints `Hi undefined`. Calling `user.greetArrow()` prints `Arrow undefined` because arrow functions capture `this` from the surrounding module/global scope, NOT from `user`. Fix `fn` using `user.greet.bind(user)`.',
    keyTakeaway: 'Never use arrow functions as object methods if they depend on dynamic `this`.',
  },
  {
    id: 'js-iq-10',
    track: 'objects-prototypes',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'How does the Prototype Chain work under the hood when reading `arr.map` or `user.toString`?',
    answer:
      'Every JS object has an internal `[[Prototype]]` link pointing to another object (or `null`). When reading a property, the engine checks the object’s own properties first; if absent, it traverses `[[Prototype]]` -> `Array.prototype` -> `Object.prototype` -> `null` until found. ES6 `class` methods live on `ClassName.prototype` so thousands of instances share one method definition.',
    keyTakeaway: 'JS inheritance is prototype delegation, not classical class copying.',
  },
  {
    id: 'js-iq-11',
    track: 'objects-prototypes',
    category: 'Output Prediction',
    difficulty: 'Advanced',
    question: 'Predict the output of the `for (var i...)` closure trap vs `let`:',
    codeSnippet: `for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log("var:", i), 0);
}
for (let j = 1; j <= 3; j++) {
  setTimeout(() => console.log("let:", j), 0);
}`,
    answer:
      'Prints `var: 4` three times, then `let: 1`, `let: 2`, `let: 3`. `var` shares one function-scoped binding across every iteration, which finishes at `4` before timers run. `let` allocates a fresh block lexical binding per iteration.',
    keyTakeaway: 'Block-scoped `let` naturally fixes classic loop closure captures.',
  },
  {
    id: 'js-iq-12',
    track: 'objects-prototypes',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'What are `#private` class fields vs `_underscore` conventions in modern JavaScript?',
    answer:
      'Prefixing `_balance` is purely a developer naming convention—external code can still read or overwrite `obj._balance`. True `#balance` private fields are enforced by the JS runtime itself; attempting `obj.#balance` outside the class throws a SyntaxError, ensuring strict encapsulation.',
    keyTakeaway: 'Use `#field` syntax with public getters/setters for true invariants.',
  },
  {
    id: 'js-iq-13',
    track: 'async-dom',
    category: 'Output Prediction',
    difficulty: 'Advanced',
    question: 'Trace the exact output of Call Stack + Microtask Queue + Macrotask Queue:',
    codeSnippet: `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve()
  .then(() => console.log("3"))
  .then(() => console.log("4"));
(async () => {
  console.log("5");
  await Promise.resolve();
  console.log("6");
})();
console.log("7");`,
    answer:
      'Output: `1`, `5`, `7`, `3`, `6`, `4`, `2`. Synchronous lines run first (`1`, `5` before `await`, then `7`). Once the stack clears, microtasks drain in FIFO order: Promise `.then` (`3`) queues its next `.then` (`4`) after the `await` resumption (`6`) that was already queued. Finally `setTimeout` macrotask prints `2`.',
    keyTakeaway: 'Everything after `await` inside an async function runs as a microtask continuation.',
  },
  {
    id: 'js-iq-14',
    track: 'async-dom',
    category: 'Debugging & Architecture',
    difficulty: 'Intermediate',
    question: 'Why does `fetch()` sometimes go into `.then()` even on 404 or 500 server errors?',
    answer:
      'The Fetch API resolves its Promise whenever the server returns ANY HTTP response—even 404 Not Found or 500 Internal Server Error. It rejects ONLY on network/DNS errors, offline states, CORS blocks, or manual `AbortController.abort()`. Always guard with `if (!res.ok) throw new Error("HTTP " + res.status)`.',
    keyTakeaway: 'Wrap `fetch` in a helper that checks `res.ok` before calling `res.json()`.',
  },
  {
    id: 'js-iq-15',
    track: 'async-dom',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'When should you choose `Map` / `Set` / `WeakMap` instead of plain objects or arrays?',
    answer:
      'Use `Set` for O(1) membership checks and deduplication (`new Set(arr)`). Use `Map` when keys aren’t strings, order & `.size` matter, or keys change frequently. Use `WeakMap` to attach private cache metadata to objects or DOM elements without blocking garbage collection once those objects disappear.',
    keyTakeaway: 'Choosing Map/Set turns quadratic O(n^2) array scans into O(1) lookups.',
  },
  {
    id: 'js-iq-16',
    track: 'async-dom',
    category: 'Debugging & Architecture',
    difficulty: 'Intermediate',
    question: 'Compare `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`.',
    answer:
      '`Promise.all` fails fast if any promise rejects (great for atomic multi-fetch). `Promise.allSettled` waits for every promise and returns `{ status, value | reason }` (great for dashboards/batch jobs). `Promise.race` takes the earliest settled result (ideal for request timeouts). `Promise.any` picks the first fulfilled promise, ignoring rejections unless all reject.',
    keyTakeaway: 'Never force sequential `await` inside a loop when requests are independent—batch with `Promise.all`.',
  },
  {
    id: 'js-iq-17',
    track: 'advanced-patterns',
    category: 'Debugging & Architecture',
    difficulty: 'Intermediate',
    question: 'How does Event Delegation work and how do you avoid missing nested icon clicks inside buttons?',
    answer:
      'Event Delegation attaches a single listener on a parent container, relying on DOM event bubbling. Inside the handler, call `const btn = event.target.closest("[data-action]")` instead of checking `event.target` directly—that catches clicks on nested `<svg>` or `<span>` elements inside the button cleanly.',
    keyTakeaway: 'Always pair delegated listeners with `.closest()` selector matching.',
  },
  {
    id: 'js-iq-18',
    track: 'advanced-patterns',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'What is the difference between `debounce` and `throttle` with concrete UI examples?',
    answer:
      '`debounce(fn, 300)` resets a timer on every invocation and fires ONLY after 300ms of silence—ideal for autocomplete search boxes or resize end calculations. `throttle(fn, 100)` guarantees `fn` runs at most once every 100ms during continuous activity—ideal for scroll progress bars or drag telemetry.',
    keyTakeaway: 'Debounce waits for a pause; throttle caps execution frequency.',
  },
  {
    id: 'js-iq-19',
    track: 'advanced-patterns',
    category: 'Debugging & Architecture',
    difficulty: 'Advanced',
    question: 'Name the top 4 JavaScript memory leaks in browser SPAs and how to prevent them.',
    answer:
      '1) Unremoved `window`/`document` event listeners when components unmount (fix via `AbortController` signal or `removeEventListener`). 2) Uncleared `setInterval` timers holding closures. 3) Detached DOM nodes still referenced by arrays/closures. 4) Unbounded global caches (fix with `WeakMap` or LRU size eviction).',
    keyTakeaway: 'Every `addEventListener`, `setInterval`, and `Observer` needs a deterministic cleanup path.',
  },
  {
    id: 'js-iq-20',
    track: 'advanced-patterns',
    category: 'Concept Deep Dive',
    difficulty: 'Advanced',
    question: 'Explain JavaScript `Proxy` + `Reflect` and why frameworks use it for reactivity.',
    answer:
      'A `Proxy(target, handler)` intercepts operations like property reads (`get`), writes (`set`), and deletions via handler traps. Pairing traps with `Reflect.get`/`Reflect.set` preserves proper receiver `this` forwarding and prototype behavior. Frameworks track which views read a reactive property inside `get`, then trigger targeted re-renders automatically inside `set`.',
    keyTakeaway: 'Proxy turns plain property reads/writes into observable reactive hooks without boilerplate setters.',
  },
  {
    id: 'js-iq-21',
    track: 'foundations',
    category: 'Debugging & Architecture',
    difficulty: 'Beginner',
    question: 'Why does `0.1 + 0.2 === 0.3` evaluate to `false` in JavaScript, and how should money be handled?',
    answer:
      'JS numbers use IEEE 754 64-bit binary floating point, where 0.1 and 0.2 have tiny repeating binary rounding errors (`0.30000000000000004`). For financial or currency math, compute in integer minor units (paise/cents) and format at display time with `Intl.NumberFormat`.',
    keyTakeaway: 'Store money in integer minor units (e.g., paise/cents), never raw floats.',
  },
  {
    id: 'js-iq-22',
    track: 'objects-prototypes',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'What happens step-by-step when you execute `new Person("Riya")`?',
    answer:
      '1) A fresh empty object `{}` is created. 2) Its `[[Prototype]]` is linked to `Person.prototype`. 3) `Person` is invoked with `this` bound to that new object. 4) Unless the constructor explicitly returns a different non-primitive object, `this` is returned automatically.',
    keyTakeaway: '`new` allocates the object, links its prototype, binds `this`, and returns the instance.',
  },
  {
    id: 'js-iq-23',
    track: 'async-dom',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'What are ES Modules (ESM) advantages including dynamic `import()` and tree-shaking?',
    answer:
      'Static top-level `import { add } from "./math.js"` lets bundlers like Vite/Rollup eliminate unused exports (tree-shaking) during production builds. Dynamic `import("./heavy.js")` returns a Promise so large modules load lazily only when a user navigates to them.',
    keyTakeaway: 'Static imports enable tree-shaking; dynamic `import()` enables route/feature code-splitting.',
  },
  {
    id: 'js-iq-24',
    track: 'advanced-patterns',
    category: 'Concept Deep Dive',
    difficulty: 'Intermediate',
    question: 'How do `document.createDocumentFragment()` and batched DOM writes avoid layout thrashing?',
    answer:
      'Alternating DOM reads (`offsetHeight`) and DOM writes forces synchronous layout reflow on every loop step. Building elements inside an off-screen `DocumentFragment` and appending once—or batching reads before writes—reduces layout & paint work to a single pass.',
    keyTakeaway: 'Read layout measurements together, then perform DOM mutations in a single batch.',
  },
];
