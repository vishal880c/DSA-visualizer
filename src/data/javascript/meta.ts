import type { JsSandboxPreset, JsTrackId } from '../../types/javascript';

export const JS_TRACKS: Array<{
  id: JsTrackId;
  label: string;
  tagline: string;
}> = [
  {
    id: 'foundations',
    label: '01 · Core Foundations (PDF Ch 1–5)',
    tagline: 'Variables, TDZ, data types, coercion, operators, control flow & all JS loops.',
  },
  {
    id: 'functions-structures',
    label: '02 · Functions, Arrays & Objects (PDF Ch 6–8)',
    tagline: 'Closures, HOFs, IIFE, array transforms, destructuring, cloning & optional chaining.',
  },
  {
    id: 'objects-prototypes',
    label: '03 · Scope Deep Dive, this, Prototypes & OOP (Ch 9–12)',
    tagline: 'Strings, ES6+ operators, call/apply/bind, prototype chain, ES6 classes & private fields.',
  },
  {
    id: 'async-dom',
    label: '04 · Collections, Modules, Event Loop & Async (Ch 13–16)',
    tagline: 'Map/Set/WeakMap, ESM modules, Event Loop microtasks, Promises, async/await & fetch.',
  },
  {
    id: 'advanced-patterns',
    label: '05 · DOM, Browser APIs & Advanced Patterns (Ch 17–18)',
    tagline: 'Event delegation, Web Storage, debounce/throttle, Proxy, PubSub & memory safety.',
  },
];

export const JS_TRACK_LABEL_MAP: Record<JsTrackId, string> = JS_TRACKS.reduce(
  (acc, tr) => {
    acc[tr.id] = tr.label;
    return acc;
  },
  {} as Record<JsTrackId, string>,
);

export const JS_SANDBOX_PRESETS: JsSandboxPreset[] = [
  {
    id: 'preset-hoisting-tdz',
    label: 'Hoisting & TDZ Demo',
    track: 'foundations',
    code: `// Chapter 1: var vs let vs const + Hoisting & TDZ
console.log("var a before decl:", a); // undefined
var a = 10;

{
  var leaked = "I escape block scope!";
  let blockOnly = "I stay inside {}";
  const student = { name: "Riya" };
  student.name = "Priya"; // Mutating const object property is OK!
  console.log("Mutated const obj:", student);
  console.log("Inside block:", blockOnly);
}

console.log("Leaked var:", leaked);
// Try uncommenting below to trigger TDZ ReferenceError:
// console.log(tdzVar);
let tdzVar = 42;
console.log("After init:", tdzVar);`,
  },
  {
    id: 'preset-coercion-truthy',
    label: 'Type Coercion & Truthy/Falsy',
    track: 'foundations',
    code: `// Chapter 2: Coercion, typeof null bug, == vs ===
console.log("5 + 1 =", "5" + 1);
console.log("5 - 1 =", "5" - 1);
console.log("true + 1 =", true + 1);
console.log("null + 1 =", null + 1);
console.log("undefined + 1 =", undefined + 1);
console.log("typeof null =", typeof null);
console.log("typeof NaN =", typeof NaN);
console.log("5 == '5':", 5 == "5", "| 5 === '5':", 5 === "5");

const values = [false, 0, "", null, undefined, NaN, "0", "false", [], {}];
console.table(values.map(v => ({
  value: String(v),
  type: typeof v,
  truthy: Boolean(v)
})));`,
  },
  {
    id: 'preset-closures-hof',
    label: 'Closures, HOF & Currying',
    track: 'functions-structures',
    code: `// Chapter 6 & 10: Closures + Higher-Order Functions
function createCounter(start = 0) {
  let count = start;
  return {
    inc: () => ++count,
    dec: () => --count,
    value: () => count,
  };
}

const counter = createCounter(10);
console.log("inc:", counter.inc(), "inc:", counter.inc(), "dec:", counter.dec());

function applyDiscount(rate) {
  return (price) => +(price * (1 - rate)).toFixed(2);
}
const studentDiscount = applyDiscount(0.2);
console.log("Discounted prices:", [500, 1200, 2999].map(studentDiscount));`,
  },
  {
    id: 'preset-arrays-objects',
    label: 'Arrays Map/Filter/Reduce & Objects',
    track: 'functions-structures',
    code: `// Chapter 7 & 8: Numeric sort fix, reduce, destructuring & optional chaining
const nums = [10, 2, 3, 25];
console.log("Wrong lexical sort:", [...nums].sort());
console.log("Numeric sort:", [...nums].sort((a, b) => a - b));

const cart = [
  { item: "Keyboard", price: 1500, qty: 1 },
  { item: "Mouse", price: 700, qty: 2 },
  { item: "Monitor", price: 12000, qty: 1 },
];
const totalWithGst = cart
  .map(p => ({ ...p, lineTotal: p.price * p.qty * 1.18 }))
  .reduce((acc, p) => acc + p.lineTotal, 0);
console.log("Total with 18% GST:", totalWithGst.toFixed(2));

const user = { name: "Amit", address: { city: "Delhi" } };
console.log("City:", user?.address?.city);
console.log("Missing email:", user?.profile?.email ?? "No email set");`,
  },
  {
    id: 'preset-this-prototypes',
    label: 'Prototypes, Classes & Private Fields',
    track: 'objects-prototypes',
    code: `// Chapters 11 & 12: ES6 Classes, #private fields, call/bind
class BankAccount {
  #balance = 0;
  constructor(owner, initial = 0) {
    this.owner = owner;
    this.#balance = initial;
  }
  deposit(amount) {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.#balance += amount;
    return this;
  }
  get balance() {
    return this.#balance;
  }
}

const acct = new BankAccount("Harsh", 1000);
acct.deposit(500).deposit(250);
console.log(acct.owner, "balance:", acct.balance);

function introduce(role, city) {
  console.log(\`\${this.name} works as \${role} in \${city}\`);
}
introduce.call({ name: "Riya" }, "Frontend Engineer", "Bengaluru");`,
  },
  {
    id: 'preset-event-loop-async',
    label: 'Event Loop & Promises Order',
    track: 'async-dom',
    code: `// Chapter 15 & 16: Sync -> Microtasks (Promises) -> Macrotasks (setTimeout)
console.log("1. Script Start (Call Stack)");

setTimeout(() => console.log("5. setTimeout (Macrotask Queue)"), 0);

Promise.resolve()
  .then(() => console.log("3. Promise 1 (Microtask Queue)"))
  .then(() => console.log("4. Promise 2 (Chained Microtask)"));

console.log("2. Script End (Call Stack empties next)");`,
  },
];
