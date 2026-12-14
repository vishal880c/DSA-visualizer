import type { JsChapter } from '../../types/javascript';

export const JS_CHAPTERS_5_TO_8: JsChapter[] = [
  {
    id: 'js-ch05-loops',
    order: 5,
    track: 'foundations',
    title: 'Loops (for, while, do-while, for-of, forEach, for-in, break/continue)',
    shortTitle: 'Loops & Iteration',
    estimatedMinutes: 14,
    pdfSourceNote: 'PDF Pages 18–22 · Chapter 5: Loops',
    overview:
      'Loops are the repetition backbone of JavaScript. Choosing the right loop — counter for, conditional while/do-while, iterable for-of, array forEach, or object-key for-in — makes data processing clean and predictable.',
    subtopics: [
      'for, while & do-while Loops',
      'break & continue Control',
      'for-of on Iterables',
      'forEach Limitations',
      'for-in on Object Keys',
    ],
    sections: [
      {
        id: 'classic-loops',
        title: '01. Classic Loops: for, while, do-while, break & continue',
        summary: 'Index counters, condition-driven repeats, and iteration jumps.',
        paragraphs: [
          'Use for when you know the start, condition, and step ahead of time. Use while when repetitions depend on an unknown dynamic condition (such as retrying input). Use do-while when the body MUST run at least once even if the condition starts false.',
          'break exits the enclosing loop immediately, whereas continue skips the remainder of the current iteration and advances to the next pass.',
        ],
        codeSnippets: [
          {
            title: 'for, while, do-while & continue',
            language: 'javascript',
            code: `for (let i = 0; i < 5; i++) {
  if (i === 3) continue; // Skips 3
  console.log("for:", i);
}

let n = 0;
while (n < 3) {
  console.log("while:", n++);
}

let x = 10;
do {
  console.log("Runs at least once even though x >= 5:", x);
} while (x < 5);`,
          },
        ],
      },
      {
        id: 'collection-loops',
        title: '02. Collection Loops: for-of, forEach & for-in',
        summary: 'Pick the right loop for Arrays, Strings, and Objects.',
        paragraphs: [
          'for-of iterates directly over values of any iterable (Arrays, Strings, Sets, Maps) and fully supports break and continue.',
          'Array.prototype.forEach() accepts a clean callback, but CANNOT break early or return from an enclosing function — `return` inside a forEach callback only skips the current element (like continue).',
          'for-in iterates enumerable property KEYS on an object (plus inherited enumerable keys on its prototype chain unless filtered with Object.hasOwn). Never use for-in on arrays when order or prototype keys matter.',
        ],
        table: {
          caption: 'Quick Guide: Which Loop Should You Pick?',
          headers: ['Loop Construct', 'Best Use Case', 'Supports break / continue?'],
          rows: [
            ['for (let i = 0; ...)', 'Index math, reverse scans, custom step sizes', 'Yes'],
            ['while / do-while', 'Unknown iteration count / prompt until valid', 'Yes'],
            ['for (const item of iter)', 'Values in Arrays, Strings, Sets, Maps', 'Yes'],
            ['arr.forEach(fn)', 'Simple side-effects on every array item', 'No (use for-of or some/find to stop early)'],
            ['for (const key in obj)', 'Enumerable keys on Objects', 'Yes (avoid on Arrays!)'],
          ],
        },
        codeSnippets: [
          {
            title: 'for-of, forEach & for-in Side by Side',
            language: 'javascript',
            code: `for (let char of "Sheryians") {
  if (char === "y") continue;
  process?.stdout?.write?.(char);
}

let nums = [10, 20, 30];
nums.forEach((num, index) => console.log(index, num));

let user = { name: "Harsh", age: 26 };
for (let key in user) {
  if (Object.hasOwn(user, key)) {
    console.log(key, "=>", user[key]);
  }
}`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Using for-in on arrays iterates string indices ("0", "1") and risks unexpected inherited keys.',
      'Trying to break or early-return a function from inside arr.forEach() does not exit the loop.',
      'Forgetting the increment step inside a while loop triggers an infinite browser freeze.',
    ],
    mindsetRule:
      'Use for for indices, for-of for iterable values, for-in (or Object.entries) for objects, and while when termination depends on changing runtime state.',
    revisionBullets: [
      'break terminates the loop; continue skips to the next iteration.',
      'do-while executes at least once before checking the condition.',
      'for-of = iterable values (break works); forEach = callback (no break); for-in = object keys.',
    ],
  },

  {
    id: 'js-ch06-functions',
    order: 6,
    track: 'functions-structures',
    title: 'Functions (Expressions, Arrow, Rest/Spread, HOF, Closures & IIFE)',
    shortTitle: 'Functions & Closures',
    estimatedMinutes: 18,
    pdfSourceNote: 'PDF Pages 22–28 · Chapter 6: Functions',
    overview:
      'Functions are reusable logic blocks — like a vending machine where inputs (arguments) enter, hidden logic runs, and a value returns. Because functions in JavaScript are First-Class values, they unlock Higher-Order Functions, Closures, and IIFEs.',
    subtopics: [
      'Declarations vs Expressions vs Arrow',
      'Parameters, Arguments & return',
      'Default, Rest & Spread (...)',
      'First-Class & Higher-Order Functions',
      'Closures, Lexical Scope & IIFE',
    ],
    sections: [
      {
        id: 'declarations-expressions-arrows',
        title: '01. Function Forms, Parameters & Return Values',
        summary: 'Three syntaxes to define functions and how hoisting treats each one.',
        paragraphs: [
          'Parameters are placeholder names inside the function definition (`name`); arguments are the real values passed at call time (`"Harsh"`).',
          'A `return` statement hands a value back to the caller and immediately stops executing the rest of the function. Without `return`, a function implicitly returns `undefined` (a common confusion when someone only writes `console.log`).',
          'Function Declarations are hoisted completely (can be called before their definition line). Function Expressions and Arrow Functions stored in const/let variables are NOT callable before initialization.',
        ],
        codeSnippets: [
          {
            title: 'Declaration vs Expression vs Arrow + Hoisting',
            language: 'javascript',
            code: `// 1. Function Declaration (hoisted!)
hello(); // Works! "Hi"
function hello() {
  console.log("Hi");
}

// 2. Function Expression (NOT hoisted)
// greet(); // Error if called here
const greet = function (name = "Guest") {
  return "Hello " + name;
};

// 3. Arrow Function (concise; inherits lexical this, has NO arguments object)
const sum = (a, b) => a + b;
console.log(greet("Harsh"), sum(5, 10));`,
          },
          {
            title: 'Default Parameters, Rest (...nums) & Spread (...nums)',
            language: 'javascript',
            code: `function multiply(a = 1, b = 1) {
  return a * b;
}
function total(...nums) { // Rest gathers arguments into an Array
  return nums.reduce((acc, val) => acc + val, 0);
}
let arr = [1, 2, 3];
console.log(multiply(5));       // 5 (b defaults to 1)
console.log(total(...arr));     // 6 (Spread unpacks array into args)`,
          },
        ],
      },
      {
        id: 'first-class-hof-closures-iife',
        title: '02. First-Class, Higher-Order Functions, Closures & IIFE',
        summary: 'Functions as values that remember their birthplace environment.',
        paragraphs: [
          'First-Class Functions mean JavaScript treats functions just like numbers or strings: assign them to variables, pass them as callbacks, and return them from other functions.',
          'A Higher-Order Function (HOF) takes another function as an argument or returns a new function (e.g., `createMultiplier(x)` or `arr.map()`).',
          'A Closure happens when an inner function remembers variables from its outer lexical scope even AFTER the outer function has finished executing.',
          'An IIFE (Immediately Invoked Function Expression) executes right where it is defined to create an instant private scope.',
        ],
        codeSnippets: [
          {
            title: 'First-Class, HOF & Closures',
            language: 'javascript',
            code: `// First-Class: passing function as argument
function shout(msg) { return msg.toUpperCase(); }
function processMessage(fn) { console.log(fn("hello")); }
processMessage(shout); // "HELLO"

// HOF + Closure: counter remembers count even after outer() finishes!
function outer() {
  let count = 0;
  return function () {
    count++;
    console.log("count:", count);
  };
}
const counter = outer();
counter(); // 1
counter(); // 2`,
          },
          {
            title: 'IIFE (Immediately Invoked Function Expression)',
            language: 'javascript',
            code: `(function () {
  const secretToken = "local-only";
  console.log("IIFE runs immediately with private scope:", secretToken);
})();`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Arrow functions do NOT have their own `this` or `arguments` object — never use arrow syntax for object methods expecting dynamic `this`.',
      'Confusing `console.log(x)` (prints to console, function still returns `undefined`) with `return x`.',
      'Closures hold a live reference to outer variables, not a frozen snapshot — loops using `var i` share the final value of `i` unless using `let`.',
    ],
    mindsetRule:
      'Functions are both your reusable logic units and private memory capsules (via closures). Keep functions pure where possible so your code stays DRY and testable.',
    revisionBullets: [
      'Declarations are hoisted; Function Expressions & Arrow functions are not.',
      'Rest (`...args` in params) packs values into an array; Spread (`...arr` in calls) unpacks them.',
      'Closures allow inner functions to access outer variables long after outer() returns.',
    ],
  },

  {
    id: 'js-ch07-arrays',
    order: 7,
    track: 'functions-structures',
    title: 'Arrays (Modifiers, Extractors, map/filter/reduce, Sort & Spread)',
    shortTitle: 'Arrays & Array Methods',
    estimatedMinutes: 16,
    pdfSourceNote: 'PDF Pages 28–32 · Chapter 7: Arrays',
    overview:
      'An Array stores ordered collections indexed from 0. Mastering mutating vs non-mutating methods, the numeric sort comparator trap, and functional pipelines (map, filter, reduce, find, some, every) powers UI rendering and data processing.',
    subtopics: [
      'Creating & Indexing (0-based)',
      'Modifiers vs Non-Mutating Extractors',
      'Lexical sort() Trap & Numeric Comparator',
      'map, filter, reduce, forEach, find, some, every',
      'Array Destructuring & Spread',
    ],
    sections: [
      {
        id: 'modifiers-vs-extractors',
        title: '01. Modifiers (Mutating) vs Extractors (Immutable)',
        summary: 'Know which methods alter the original array in place and which return a fresh copy.',
        paragraphs: [
          'Methods like `push`, `pop`, `shift`, `unshift`, `splice`, `reverse`, and `sort` mutate the original array directly. `slice`, `concat`, `map`, and `filter` leave the original untouched and return a new array.',
          'Warning: `arr.sort()` without arguments converts items to strings and sorts alphabetically ("10" comes before "2"!). Always pass `(a, b) => a - b` for ascending numeric sort.',
        ],
        table: {
          caption: 'Essential Array Methods Cheat Sheet',
          headers: ['Method', 'Mutates Original?', 'Behavior'],
          rows: [
            ['push(x) / pop()', 'Yes', 'Add or remove element at END in O(1)'],
            ['unshift(x) / shift()', 'Yes', 'Add or remove element at START in O(n)'],
            ['splice(start, delCount, ...items)', 'Yes', 'Remove/insert elements in middle'],
            ['reverse() / sort(cmp)', 'Yes', 'Reverses or sorts in place (pass (a,b)=>a-b for numbers!)'],
            ['slice(start, end)', 'No', 'Returns shallow copy from start up to end - 1'],
            ['map(fn) / filter(fn)', 'No', 'Transforms items / keeps items passing predicate'],
            ['reduce(fn, init)', 'No', 'Folds array into a single accumulated value'],
            ['find(fn) / some(fn) / every(fn)', 'No', 'First match / at least one / all satisfy check'],
          ],
        },
        codeSnippets: [
          {
            title: 'Modifiers, slice vs splice, and the Numeric Sort Fix',
            language: 'javascript',
            code: `let arr = [1, 2, 3, 4];
arr.push(5);        // [1, 2, 3, 4, 5]
arr.pop();          // [1, 2, 3, 4]
arr.unshift(0);     // [0, 1, 2, 3, 4]
arr.shift();        // [1, 2, 3, 4]

let copy = arr.slice(1, 3); // [2, 3] (arr unchanged!)
arr.splice(1, 2);           // removes 2 items starting at index 1 -> [1, 4]

console.log([10, 2, 3].sort());                // [10, 2, 3] WRONG!
console.log([10, 2, 3].sort((a, b) => a - b)); // [2, 3, 10] CORRECT!`,
          },
        ],
      },
      {
        id: 'iteration-destructuring',
        title: '02. Functional Iteration Methods, Destructuring & Spread',
        summary: 'Declarative data pipelines without mutating state.',
        paragraphs: [
          'Prefer `map`, `filter`, and `reduce` whenever deriving new transformed data (especially in React/UI state). Keep `forEach` strictly for side effects since it always returns `undefined`.',
          'Array destructuring unpacks positional items in one line, while spread (`[...nums, 99]`) clones and extends arrays cleanly without mutation.',
        ],
        codeSnippets: [
          {
            title: 'map, filter, reduce, find, some, every & Destructuring',
            language: 'javascript',
            code: `let prices = [100, 200, 300];
let taxed = prices.map(p => p * 1.18);

let nums = [1, 2, 3, 4];
let even = nums.filter(n => n % 2 === 0);
let total = nums.reduce((acc, val) => acc + val, 0);

console.log(nums.find(n => n > 2));  // 3 (first match)
console.log(nums.some(n => n > 3));  // true
console.log(nums.every(n => n > 0)); // true

let [first, second, ...rest] = ["a", "b", "c", "d"];
let newArr = [...nums, 99];
console.log(first, second, rest, newArr);`,
          },
        ],
      },
    ],
    commonConfusions: [
      '`splice` mutates the original array; `slice` extracts a clean copy without mutating.',
      '`forEach` returns `undefined`; `map` returns a new transformed array.',
      'Calling `.sort()` on numbers without `(a, b) => a - b` sorts strings lexicographically ("10" < "2").',
    ],
    mindsetRule:
      'Think of arrays as structured streams: transform with map, narrow with filter, aggregate with reduce, and copy with spread (`[...arr]`) before calling mutating methods like sort or reverse.',
    revisionBullets: [
      'Mutating: push, pop, shift, unshift, splice, reverse, sort.',
      'Immutable: slice, map, filter, reduce, find, some, every.',
      'Always use `arr.sort((a, b) => a - b)` or modern `arr.toSorted((a, b) => a - b)` for numbers.',
    ],
  },

  {
    id: 'js-ch08-objects',
    order: 8,
    track: 'functions-structures',
    title: 'Objects (Key-Value, Destructuring, Cloning, Optional Chaining & Computed Keys)',
    shortTitle: 'Objects & Deep State',
    estimatedMinutes: 16,
    pdfSourceNote: 'PDF Pages 32–36 · Chapter 8: Objects',
    overview:
      'Objects represent structured real-world entities as key-value pairs. Learn dot vs bracket notation, nested destructuring, Object.keys/values/entries iteration, shallow vs deep cloning traps, optional chaining (?.), and dynamic computed keys.',
    subtopics: [
      'Dot vs Bracket Notation',
      'Nested Access & Destructuring',
      'for-in vs Object.keys/values/entries',
      'Shallow Copy vs Deep Copy',
      'Optional Chaining (?.) & Computed Keys',
    ],
    sections: [
      {
        id: 'dot-bracket-destructuring',
        title: '01. Access Patterns, Nested Objects & Destructuring',
        summary: 'Read and extract nested records cleanly.',
        paragraphs: [
          'Object keys are stored as strings (or Symbols). Use dot notation (`student.course`) when you know the valid identifier key upfront, and bracket notation (`student["full name"]` or `student[dynamicKey]`) for keys with spaces, hyphens, or variable names.',
          'Object destructuring pulls properties directly into local variables (`let { name, age } = student`), and supports nested extraction (`let { address: { city } } = user`), renaming, and default values.',
        ],
        codeSnippets: [
          {
            title: 'Dot vs Bracket Notation & Nested Destructuring',
            language: 'javascript',
            code: `let student = { name: "Ravi", age: 21, isEnrolled: true };
student["full name"] = "Ravi Kumar";
student.course = "JavaScript";

let user = {
  name: "Amit",
  address: { city: "Delhi", pincode: 110001 }
};
const { name, age } = student;
const { address: { city } } = user;
console.log(name, age, city); // Ravi 21 Delhi`,
          },
        ],
      },
      {
        id: 'looping-cloning-chaining',
        title: '02. Looping, Shallow vs Deep Copying, ?. & Computed Properties',
        summary: 'Inspect keys safely, clone without aliasing bugs, and avoid undefined crashes.',
        paragraphs: [
          '`Object.keys(obj)`, `Object.values(obj)`, and `Object.entries(obj)` convert an object’s own enumerable properties into arrays you can cleanly loop over or transform with map/filter.',
          'Spread (`{ ...student }`) and `Object.assign({}, student)` perform ONLY a SHALLOW copy (top level only — nested objects are still shared by reference!). For plain JSON-safe data, `JSON.parse(JSON.stringify(obj))` deep clones, though it drops functions, Dates, and `undefined` — modern JS provides `structuredClone(obj)` for true deep cloning.',
          'Optional chaining (`user?.profile?.email`) safely short-circuits to `undefined` instead of crashing with `TypeError: Cannot read properties of undefined`. Computed properties (`{ [key]: 89 }`) let variables serve dynamically as key names.',
        ],
        codeSnippets: [
          {
            title: 'Iteration, Shallow vs Deep Copy, Optional Chaining & Computed Keys',
            language: 'javascript',
            code: `let student = { name: "Ravi", age: 21, scores: { js: 95 } };

console.log(Object.keys(student));    // ["name", "age", "scores"]
console.log(Object.entries(student)); // [["name","Ravi"], ["age",21], ...]

// Shallow copy vs Deep copy
let shallow = { ...student };
let deep = typeof structuredClone === "function"
  ? structuredClone(student)
  : JSON.parse(JSON.stringify(student));

// Optional Chaining & Computed Properties
console.log(student?.profile?.email); // undefined (no crash!)
let key = "marks";
let report = { [key]: 89 };          // { marks: 89 }
delete student.age;                  // removes property`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Spread `{ ...obj }` is a SHALLOW copy — nested objects inside still share the same reference!',
      '`JSON.parse(JSON.stringify(obj))` silently strips methods/functions, `undefined` properties, Maps, and Sets; prefer `structuredClone(obj)` when available.',
      '`for-in` includes inherited enumerable prototype properties unless guarded with `Object.hasOwn(obj, key)`.',
    ],
    mindsetRule:
      'Model structured state with objects, destructure only what you need, access uncertain paths safely with `?.` + `??`, and clone deeply whenever mutating nested state.',
    revisionBullets: [
      'Bracket notation `obj[expr]` handles spaces, numbers, and dynamic variables.',
      '`{...obj}` / `Object.assign` = shallow copy; `structuredClone` = true deep copy.',
      'Optional chaining `?.` avoids nested null/undefined crashes; `[key]` creates computed keys.',
    ],
  },
];
