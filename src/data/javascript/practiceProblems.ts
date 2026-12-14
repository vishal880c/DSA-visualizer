import type { JsPracticePrompt } from '../../types/javascript';

export const JS_PRACTICE_PROBLEMS: JsPracticePrompt[] = [
  // =========================================================================
  // CHAPTER 1 — Variables & Declarations (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p01-const-let-intro',
    chapterId: 'js-ch01-variables-declarations',
    chapterOrder: 1,
    chapterTitle: 'Variables & Declarations',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Declare Identity with const & Mutable Age with let',
    prompt:
      'Declare your name and city using const, and your age using let. Print them, then reassign age to next year and log the update.',
    hint: 'Use const for values whose reference should never be reassigned, and let for values that change over time.',
    starterCode: `// Declare name, city with const and age with let
`,
    solutionCode: `const name = "Harsh";
const city = "Bhopal";
let age = 22;

console.log(name, city, age);
age = age + 1;
console.log("Next year age:", age);`,
    expectedOutput: `Harsh Bhopal 22
Next year age: 23`,
  },
  {
    id: 'js-p02-var-hoisting-predict',
    chapterId: 'js-ch01-variables-declarations',
    chapterOrder: 1,
    chapterTitle: 'Variables & Declarations',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Observe var Hoisting & Re-declaration vs let TDZ',
    prompt:
      'Predict and test what happens when logging a var variable before initialization vs accessing a let variable inside its Temporal Dead Zone (using try/catch so execution continues).',
    hint: 'var hoists with undefined; let hoists into the TDZ and throws ReferenceError before its declaration line executes.',
    starterCode: `console.log("count before var:", count);
var count = 42;
console.log("count after var:", count);

try {
  console.log(tdzLet);
} catch (err) {
  console.log("TDZ caught:", err.name);
}
let tdzLet = "Initialized";
console.log("After init:", tdzLet);`,
    solutionCode: `console.log("count before var:", count);
var count = 42;
console.log("count after var:", count);

try {
  console.log(tdzLet);
} catch (err) {
  console.log("TDZ caught:", err.name);
}
let tdzLet = "Initialized";
console.log("After init:", tdzLet);`,
    expectedOutput: `count before var: undefined
count after var: 42
TDZ caught: ReferenceError
After init: Initialized`,
  },
  {
    id: 'js-p03-const-object-array-mutation',
    chapterId: 'js-ch01-variables-declarations',
    chapterOrder: 1,
    chapterTitle: 'Variables & Declarations',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Mutate a const Object & const Array Safely',
    prompt:
      'Create a const object `student` and a const array `skills`. Mutate a property on `student` and push a new item into `skills`. Verify that mutating contents works without reassigning the binding.',
    hint: 'const protects the binding (memory pointer), not the internal properties or elements.',
    starterCode: `const student = { name: "Riya", track: "JS" };
const skills = ["HTML", "CSS"];

// Mutate property and push a new skill below
`,
    solutionCode: `const student = { name: "Riya", track: "JS" };
const skills = ["HTML", "CSS"];

student.track = "Fullstack JS";
skills.push("JavaScript");

console.log(student);
console.log(skills);`,
    expectedOutput: `{ name: 'Riya', track: 'Fullstack JS' }
[ 'HTML', 'CSS', 'JavaScript' ]`,
  },

  // =========================================================================
  // CHAPTER 2 — Data Types & Type System (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p04-coercion-predictions',
    chapterId: 'js-ch02-data-types-system',
    chapterOrder: 2,
    chapterTitle: 'Data Types & Type System',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Predict Coercion, typeof & == vs ===',
    prompt:
      'Log the results of `null + 1`, `"5" + 3`, `"5" - 3`, `true + false`, `typeof []`, `typeof null`, `typeof 123n`, and compare `5 == "5"` vs `5 === "5"`.',
    hint: '`+` with a string triggers string concatenation; `-` converts strings to numbers; `typeof null` is a historical quirk returning "object".',
    starterCode: `console.log("null + 1:", null + 1);
console.log('"5" + 3:', "5" + 3);
console.log('"5" - 3:', "5" - 3);
console.log("true + false:", true + false);
console.log("typeof []:", typeof []);
console.log("typeof null:", typeof null);
console.log("typeof 123n:", typeof 123n);
console.log("5 == '5':", 5 == "5", "| 5 === '5':", 5 === "5");`,
    solutionCode: `console.log("null + 1:", null + 1);
console.log('"5" + 3:', "5" + 3);
console.log('"5" - 3:', "5" - 3);
console.log("true + false:", true + false);
console.log("typeof []:", typeof []);
console.log("typeof null:", typeof null);
console.log("typeof 123n:", typeof 123n);
console.log("5 == '5':", 5 == "5", "| 5 === '5':", 5 === "5");`,
    expectedOutput: `null + 1: 1
"5" + 3: 53
"5" - 3: 2
true + false: 1
typeof []: object
typeof null: object
typeof 123n: bigint
5 == '5': true | 5 === '5': false`,
  },
  {
    id: 'js-p05-is-empty-helper',
    chapterId: 'js-ch02-data-types-system',
    chapterOrder: 2,
    chapterTitle: 'Data Types & Type System',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Write isEmpty(value) & Check Truthy/Falsy',
    prompt:
      'Write a function `isEmpty(value)` that returns true ONLY for `null`, `undefined`, or `""` (empty string) — NOT for `0` or `false`. Also test `Boolean()` on `0`, `"0"`, `[]`, `undefined`.',
    hint: 'Use strict equality checks (`value === null || value === undefined || value === ""`) so 0 is preserved as valid data.',
    starterCode: `function isEmpty(value) {
  // return true for null, undefined, or ""
}

console.log(isEmpty(null), isEmpty(undefined), isEmpty(""), isEmpty(0), isEmpty(false));
console.log([0, "0", [], undefined].map(Boolean));`,
    solutionCode: `function isEmpty(value) {
  return value === null || value === undefined || value === "";
}

console.log(isEmpty(null), isEmpty(undefined), isEmpty(""), isEmpty(0), isEmpty(false));
console.log([0, "0", [], undefined].map(Boolean));`,
    expectedOutput: `true true true false false
[ false, true, true, false ]`,
  },

  // =========================================================================
  // CHAPTER 3 — Operators (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p06-unary-ternary-operators',
    chapterId: 'js-ch03-operators',
    chapterOrder: 3,
    chapterTitle: 'Operators',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Unary Plus, Coercion & Ternary Adult Check',
    prompt:
      'Convert `"42"` to a number using unary `+`, check `!!"Sheryians"`, and write a ternary check returning `"Adult"` if age >= 18 else `"Minor"`.',
    hint: 'Unary `+"42"` yields numeric `42`. Double negation `!!value` casts any value to boolean.',
    starterCode: `const raw = "42";
const num = +raw;
console.log(num, typeof num);
console.log('!!"Sheryians":', !!"Sheryians");

const age = 19;
const status = age >= 18 ? "Adult" : "Minor";
console.log("Status:", status);`,
    solutionCode: `const raw = "42";
const num = +raw;
console.log(num, typeof num);
console.log('!!"Sheryians":', !!"Sheryians");

const age = 19;
const status = age >= 18 ? "Adult" : "Minor";
console.log("Status:", status);`,
    expectedOutput: `42 number
!!"Sheryians": true
Status: Adult`,
  },
  {
    id: 'js-p07-calculator-grade-range',
    chapterId: 'js-ch03-operators',
    chapterOrder: 3,
    chapterTitle: 'Operators',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Calculator Switch & Score Grade Classifier',
    prompt:
      'Build `calc(a, b, op)` supporting `+`, `-`, `*`, `/` (returning "Divide by zero" when b === 0) and a score labeler returning "Excellent" (>=90), "Good" (>=75), "Average" (>=50), or "Fail".',
    hint: 'Always handle division by zero and include a default branch in switch.',
    starterCode: `function calc(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Divide by zero" : a / b;
    default: return "Unsupported operator";
  }
}

function classifyScore(score) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 50) return "Average";
  return "Fail";
}

console.log(calc(12, 4, "*"), calc(10, 0, "/"));
console.log(classifyScore(94), classifyScore(68), classifyScore(41));`,
    solutionCode: `function calc(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Divide by zero" : a / b;
    default: return "Unsupported operator";
  }
}

function classifyScore(score) {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 50) return "Average";
  return "Fail";
}

console.log(calc(12, 4, "*"), calc(10, 0, "/"));
console.log(classifyScore(94), classifyScore(68), classifyScore(41));`,
    expectedOutput: `48 Divide by zero
Excellent Average Fail`,
  },

  // =========================================================================
  // CHAPTER 4 — Control Flow (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p08-grade-rps-control-flow',
    chapterId: 'js-ch04-control-flow',
    chapterOrder: 4,
    chapterTitle: 'Control Flow',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Rock-Paper-Scissors & Auth Role Guard',
    prompt:
      'Write `rpsWinner(p1, p2)` returning "Draw", "Player 1 wins", or "Player 2 wins", plus `authMessage(isLoggedIn, isAdmin)` using early returns.',
    hint: 'Guard invalid/draw cases first to keep control flow flat and readable.',
    starterCode: `function rpsWinner(p1, p2) {
  if (p1 === p2) return "Draw";
  const wins = { rock: "scissors", paper: "rock", scissors: "paper" };
  return wins[p1] === p2 ? "Player 1 wins" : "Player 2 wins";
}

function authMessage(isLoggedIn, isAdmin) {
  if (!isLoggedIn) return "Please log in first";
  if (isAdmin) return "Welcome back, Admin";
  return "Welcome back, Member";
}

console.log(rpsWinner("rock", "scissors"), rpsWinner("paper", "scissors"));
console.log(authMessage(true, true), "|", authMessage(false, false));`,
    solutionCode: `function rpsWinner(p1, p2) {
  if (p1 === p2) return "Draw";
  const wins = { rock: "scissors", paper: "rock", scissors: "paper" };
  return wins[p1] === p2 ? "Player 1 wins" : "Player 2 wins";
}

function authMessage(isLoggedIn, isAdmin) {
  if (!isLoggedIn) return "Please log in first";
  if (isAdmin) return "Welcome back, Admin";
  return "Welcome back, Member";
}

console.log(rpsWinner("rock", "scissors"), rpsWinner("paper", "scissors"));
console.log(authMessage(true, true), "|", authMessage(false, false));`,
    expectedOutput: `Player 1 wins Player 2 wins
Welcome back, Admin | Please log in first`,
  },
  {
    id: 'js-p09-weather-age-bracket',
    chapterId: 'js-ch04-control-flow',
    chapterOrder: 4,
    chapterTitle: 'Control Flow',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Weather Switch & Age Bracket Classifier',
    prompt:
      'Implement a `weatherAdvice(weather)` switch statement ("sunny", "rainy", "cold") and an `ageBracket(age)` returning "Kid", "Teen", "Adult", or "Senior".',
    hint: 'Check age ranges top-down or bottom-up cleanly with early return guards.',
    starterCode: `function weatherAdvice(weather) {
  switch (weather) {
    case "sunny": return "Wear sunglasses";
    case "rainy": return "Carry an umbrella";
    case "cold": return "Wear a jacket";
    default: return "Check local forecast";
  }
}

function ageBracket(age) {
  if (age < 13) return "Kid";
  if (age < 20) return "Teen";
  if (age < 60) return "Adult";
  return "Senior";
}

console.log(weatherAdvice("rainy"));
console.log([8, 16, 28, 65].map(ageBracket));`,
    solutionCode: `function weatherAdvice(weather) {
  switch (weather) {
    case "sunny": return "Wear sunglasses";
    case "rainy": return "Carry an umbrella";
    case "cold": return "Wear a jacket";
    default: return "Check local forecast";
  }
}

function ageBracket(age) {
  if (age < 13) return "Kid";
  if (age < 20) return "Teen";
  if (age < 60) return "Adult";
  return "Senior";
}

console.log(weatherAdvice("rainy"));
console.log([8, 16, 28, 65].map(ageBracket));`,
    expectedOutput: `Carry an umbrella
[ 'Kid', 'Teen', 'Adult', 'Senior' ]`,
  },

  // =========================================================================
  // CHAPTER 5 — Loops (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p10-loop-reverse-sum',
    chapterId: 'js-ch05-loops',
    chapterOrder: 5,
    chapterTitle: 'Loops',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Evens 1–20, String Reversal & Array Sum',
    prompt:
      'Collect even numbers from 1 to 20, reverse the string `"Sheryians"` using a loop, and sum `[12, 8, 25, 15]` using `for-of`.',
    hint: 'Iterate backwards (`i = str.length - 1; i >= 0; i--`) to reverse without array helpers.',
    starterCode: `const evens = [];
for (let i = 2; i <= 20; i += 2) evens.push(i);

const word = "Sheryians";
let reversed = "";
for (let i = word.length - 1; i >= 0; i--) {
  reversed += word[i];
}

let total = 0;
for (const n of [12, 8, 25, 15]) total += n;

console.log("Evens:", evens.join(", "));
console.log("Reversed:", reversed);
console.log("Total:", total);`,
    solutionCode: `const evens = [];
for (let i = 2; i <= 20; i += 2) evens.push(i);

const word = "Sheryians";
let reversed = "";
for (let i = word.length - 1; i >= 0; i--) {
  reversed += word[i];
}

let total = 0;
for (const n of [12, 8, 25, 15]) total += n;

console.log("Evens:", evens.join(", "));
console.log("Reversed:", reversed);
console.log("Total:", total);`,
    expectedOutput: `Evens: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20
Reversed: snaiyrehS
Total: 60`,
  },
  {
    id: 'js-p11-for-in-continue-pattern',
    chapterId: 'js-ch05-loops',
    chapterOrder: 5,
    chapterTitle: 'Loops',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Object for-in, continue Filter & Star Pattern',
    prompt:
      'Use `for-in` to print keys & values of `{ course: "JS", level: "Pro", year: 2026 }`, skip number 3 with `continue`, and print a 4-row `*` triangle.',
    hint: 'Use `for (const key in obj)` for objects, and repeat/nested loops for the star pattern.',
    starterCode: `const meta = { course: "JS", level: "Pro", year: 2026 };
for (const key in meta) {
  console.log(key + ":", meta[key]);
}

const filtered = [];
for (let i = 1; i <= 5; i++) {
  if (i === 3) continue;
  filtered.push(i);
}
console.log("Skipped 3:", filtered);

for (let row = 1; row <= 4; row++) {
  console.log("*".repeat(row));
}`,
    solutionCode: `const meta = { course: "JS", level: "Pro", year: 2026 };
for (const key in meta) {
  console.log(key + ":", meta[key]);
}

const filtered = [];
for (let i = 1; i <= 5; i++) {
  if (i === 3) continue;
  filtered.push(i);
}
console.log("Skipped 3:", filtered);

for (let row = 1; row <= 4; row++) {
  console.log("*".repeat(row));
}`,
    expectedOutput: `course: JS
level: Pro
year: 2026
Skipped 3: [ 1, 2, 4, 5 ]
*
**
***
****`,
  },

  // =========================================================================
  // CHAPTER 6 — Functions (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p12-bmi-rest-pure',
    chapterId: 'js-ch06-functions',
    chapterOrder: 6,
    chapterTitle: 'Functions',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'BMI Calculator, Rest Sum & Pure Tax Function',
    prompt:
      'Write `calcBmi(weightKg, heightM)` returning rounded BMI, `sumAll(...nums)` using rest parameters, and a pure `withTax(price, rate = 0.18)` function.',
    hint: 'Pure functions depend solely on their inputs and never mutate external variables.',
    starterCode: `function calcBmi(weightKg, heightM) {
  return +(weightKg / (heightM ** 2)).toFixed(1);
}

const sumAll = (...nums) => nums.reduce((acc, n) => acc + n, 0);

const withTax = (price, rate = 0.18) => +(price * (1 + rate)).toFixed(2);

console.log("BMI:", calcBmi(70, 1.75));
console.log("Sum:", sumAll(5, 10, 15, 20));
console.log("With GST:", withTax(1000));`,
    solutionCode: `function calcBmi(weightKg, heightM) {
  return +(weightKg / (heightM ** 2)).toFixed(1);
}

const sumAll = (...nums) => nums.reduce((acc, n) => acc + n, 0);

const withTax = (price, rate = 0.18) => +(price * (1 + rate)).toFixed(2);

console.log("BMI:", calcBmi(70, 1.75));
console.log("Sum:", sumAll(5, 10, 15, 20));
console.log("With GST:", withTax(1000));`,
    expectedOutput: `BMI: 22.9
Sum: 50
With GST: 1180`,
  },
  {
    id: 'js-p13-closure-hof-iife',
    chapterId: 'js-ch06-functions',
    chapterOrder: 6,
    chapterTitle: 'Functions',
    source: 'PDF Practice Zone',
    difficulty: 'Intermediate',
    title: 'Closure Counter, Discount HOF & IIFE Banner',
    prompt:
      'Create an IIFE welcome log, a closure `makeCounter()`, a higher-order discount factory `makeDiscounter(pct)`, and a `transformList(arr, fn)` that applies `toUpperCase`.',
    hint: 'Return an inner arrow function from `makeDiscounter` that captures `pct` via lexical closure.',
    starterCode: `(function (brand) {
  console.log("Initialized module:", brand);
})("JS Full Course");

function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log("Counts:", next(), next(), next());

const makeDiscounter = (pct) => (price) => +(price * (1 - pct / 100)).toFixed(2);
const twentyOff = makeDiscounter(20);
console.log("20% off 1500:", twentyOff(1500));

const transformList = (arr, fn) => arr.map(fn);
console.log(transformList(["harsh", "riya"], (s) => s.toUpperCase()));`,
    solutionCode: `(function (brand) {
  console.log("Initialized module:", brand);
})("JS Full Course");

function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
console.log("Counts:", next(), next(), next());

const makeDiscounter = (pct) => (price) => +(price * (1 - pct / 100)).toFixed(2);
const twentyOff = makeDiscounter(20);
console.log("20% off 1500:", twentyOff(1500));

const transformList = (arr, fn) => arr.map(fn);
console.log(transformList(["harsh", "riya"], (s) => s.toUpperCase()));`,
    expectedOutput: `Initialized module: JS Full Course
Counts: 1 2 3
20% off 1500: 1200
[ 'HARSH', 'RIYA' ]`,
  },

  // =========================================================================
  // CHAPTER 7 — Arrays (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p14-array-map-filter-reduce',
    chapterId: 'js-ch07-arrays',
    chapterOrder: 7,
    chapterTitle: 'Arrays',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'GST Map, Payroll Reduce & First Grade A Finder',
    prompt:
      'Filter evens from `[1,2,3,4,5,6]`, add 18% GST to `[100, 250, 500]`, reduce salaries `[32000, 48000, 55000]`, and `.find()` the first student with grade `"A"`.',
    hint: 'Chain immutable array methods without mutating the original input arrays.',
    starterCode: `const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0);
const withGst = [100, 250, 500].map((p) => +(p * 1.18).toFixed(2));
const payroll = [32000, 48000, 55000].reduce((sum, s) => sum + s, 0);

const students = [
  { name: "Kabir", grade: "B" },
  { name: "Ananya", grade: "A" },
  { name: "Meera", grade: "A" },
];
const topStudent = students.find((s) => s.grade === "A");

console.log("Evens:", evens);
console.log("With GST:", withGst);
console.log("Payroll:", payroll);
console.log("First Grade A:", topStudent.name);`,
    solutionCode: `const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0);
const withGst = [100, 250, 500].map((p) => +(p * 1.18).toFixed(2));
const payroll = [32000, 48000, 55000].reduce((sum, s) => sum + s, 0);

const students = [
  { name: "Kabir", grade: "B" },
  { name: "Ananya", grade: "A" },
  { name: "Meera", grade: "A" },
];
const topStudent = students.find((s) => s.grade === "A");

console.log("Evens:", evens);
console.log("With GST:", withGst);
console.log("Payroll:", payroll);
console.log("First Grade A:", topStudent.name);`,
    expectedOutput: `Evens: [ 2, 4, 6 ]
With GST: [ 118, 295, 590 ]
Payroll: 135000
First Grade A: Ananya`,
  },
  {
    id: 'js-p15-array-sort-destructure-spread',
    chapterId: 'js-ch07-arrays',
    chapterOrder: 7,
    chapterTitle: 'Arrays',
    source: 'PDF Practice Zone',
    difficulty: 'Intermediate',
    title: 'Numeric Sort, Destructuring, some() & Immutable Spread',
    prompt:
      'Sort `[42, 9, 100, 17]` numerically without mutating the source, destructure the first two elements, check `.some()` for any score < 35, and append `"React"` via spread.',
    hint: 'Copy with `[...arr]` before calling `.sort((a, b) => a - b)` because `.sort()` mutates in place.',
    starterCode: `const ages = [42, 9, 100, 17];
const sortedAges = [...ages].sort((a, b) => a - b);
const [youngest, second] = sortedAges;

const marks = [78, 84, 29, 91];
const hasFailed = marks.some((m) => m < 35);

const stack = ["HTML", "CSS", "JS"];
const nextStack = [...stack, "React"];

console.log("Sorted:", sortedAges, "| First two:", youngest, second);
console.log("Any failed:", hasFailed);
console.log("Extended stack:", nextStack);`,
    solutionCode: `const ages = [42, 9, 100, 17];
const sortedAges = [...ages].sort((a, b) => a - b);
const [youngest, second] = sortedAges;

const marks = [78, 84, 29, 91];
const hasFailed = marks.some((m) => m < 35);

const stack = ["HTML", "CSS", "JS"];
const nextStack = [...stack, "React"];

console.log("Sorted:", sortedAges, "| First two:", youngest, second);
console.log("Any failed:", hasFailed);
console.log("Extended stack:", nextStack);`,
    expectedOutput: `Sorted: [ 9, 17, 42, 100 ] | First two: 9 17
Any failed: true
Extended stack: [ 'HTML', 'CSS', 'JS', 'React' ]`,
  },

  // =========================================================================
  // CHAPTER 8 — Objects (PDF Practice Zone)
  // =========================================================================
  {
    id: 'js-p16-object-access-destructure',
    chapterId: 'js-ch08-objects',
    chapterOrder: 8,
    chapterTitle: 'Objects',
    source: 'PDF Practice Zone',
    difficulty: 'Beginner',
    title: 'Book Object, Bracket Access, Entries & Computed Key',
    prompt:
      'Create a `book` object (`title`, `author`, `price`), read a dynamic property with bracket notation, list `Object.entries()`, and build an object using a computed key `[fieldName]`.',
    hint: 'Use `obj[dynamicKey]` whenever the property name comes from a variable.',
    starterCode: `const book = { title: "You Don't Know JS", author: "Kyle Simpson", price: 699 };
const prop = "author";
console.log("Dynamic read:", book[prop]);

for (const [k, v] of Object.entries(book)) {
  console.log(k, "=>", v);
}

const fieldName = "rating";
const extended = { ...book, [fieldName]: 4.9 };
console.log("Extended:", extended);`,
    solutionCode: `const book = { title: "You Don't Know JS", author: "Kyle Simpson", price: 699 };
const prop = "author";
console.log("Dynamic read:", book[prop]);

for (const [k, v] of Object.entries(book)) {
  console.log(k, "=>", v);
}

const fieldName = "rating";
const extended = { ...book, [fieldName]: 4.9 };
console.log("Extended:", extended);`,
    expectedOutput: `Dynamic read: Kyle Simpson
title => You Don't Know JS
author => Kyle Simpson
price => 699
Extended: { title: "You Don't Know JS", author: 'Kyle Simpson', price: 699, rating: 4.9 }`,
  },
  {
    id: 'js-p17-object-deep-clone-chaining',
    chapterId: 'js-ch08-objects',
    chapterOrder: 8,
    chapterTitle: 'Objects',
    source: 'PDF Practice Zone',
    difficulty: 'Intermediate',
    title: 'Deep Copy Nested Objects vs Shallow Spread & Optional Chaining',
    prompt:
      'Clone a nested `user` object safely with `structuredClone()` so mutating the clone’s nested city leaves the original untouched. Safely read a missing `user?.profile?.github ?? "Not linked"`.',
    hint: 'Spread `{ ...obj }` only copies top-level keys; nested objects share references unless deep cloned.',
    starterCode: `const user = {
  name: "Dev",
  address: { city: "Pune", pin: 411001 },
};

const deepCopy = structuredClone(user);
deepCopy.address.city = "Bengaluru";

console.log("Original city:", user.address.city);
console.log("Clone city:", deepCopy.address.city);
console.log("GitHub:", user?.profile?.github ?? "Not linked");`,
    solutionCode: `const user = {
  name: "Dev",
  address: { city: "Pune", pin: 411001 },
};

const deepCopy = structuredClone(user);
deepCopy.address.city = "Bengaluru";

console.log("Original city:", user.address.city);
console.log("Clone city:", deepCopy.address.city);
console.log("GitHub:", user?.profile?.github ?? "Not linked");`,
    expectedOutput: `Original city: Pune
Clone city: Bengaluru
GitHub: Not linked`,
  },

  // =========================================================================
  // CHAPTERS 9–18 — Extended Mastery Exercises
  // =========================================================================
  {
    id: 'js-p18-strings-regex-date',
    chapterId: 'js-ch09-strings-es6-utils',
    chapterOrder: 9,
    chapterTitle: 'Strings, Math, Date, RegExp & ES6+ Syntax',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Slug Generator & Email Regex Validator',
    prompt:
      'Write `slugify(title)` converting `"  JavaScript Full Course 2026! "` into `"javascript-full-course-2026"` and `isValidEmail(str)` using a RegExp test.',
    hint: 'Trim, lowercase, replace non-alphanumeric runs with "-", and trim leading/trailing hyphens.',
    starterCode: `function slugify(title) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const isValidEmail = (email) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);

console.log(slugify("  JavaScript Full Course 2026! "));
console.log(isValidEmail("dev@sheryians.com"), isValidEmail("bad-email"));`,
    solutionCode: `function slugify(title) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const isValidEmail = (email) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);

console.log(slugify("  JavaScript Full Course 2026! "));
console.log(isValidEmail("dev@sheryians.com"), isValidEmail("bad-email"));`,
    expectedOutput: `javascript-full-course-2026
true false`,
  },
  {
    id: 'js-p19-memoize-curry',
    chapterId: 'js-ch10-scope-closures-deep',
    chapterOrder: 10,
    chapterTitle: 'Execution Context, Scope Chain & Closures Deep Dive',
    source: 'Extended Mastery',
    difficulty: 'Advanced',
    title: 'Implement Generic memoize(fn) Using Closures & Map',
    prompt:
      'Build `memoize(fn)` that caches results by `JSON.stringify(args)` inside a closed-over `Map`, returning cached outputs without recomputing.',
    hint: 'Close over `const cache = new Map()`. On cache hit return `cache.get(key)`, else compute and set.',
    starterCode: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return { cached: true, value: cache.get(key) };
    const value = fn(...args);
    cache.set(key, value);
    return { cached: false, value };
  };
}

const slowSquare = memoize((n) => n * n);
console.log(slowSquare(12));
console.log(slowSquare(12));`,
    solutionCode: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return { cached: true, value: cache.get(key) };
    const value = fn(...args);
    cache.set(key, value);
    return { cached: false, value };
  };
}

const slowSquare = memoize((n) => n * n);
console.log(slowSquare(12));
console.log(slowSquare(12));`,
    expectedOutput: `{ cached: false, value: 144 }
{ cached: true, value: 144 }`,
  },
  {
    id: 'js-p20-bind-prototype-chain',
    chapterId: 'js-ch11-this-prototypes',
    chapterOrder: 11,
    chapterTitle: 'The this Keyword, call/apply/bind & Prototypes',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Fix Lost this with .bind() & Prototype Inheritance',
    prompt:
      'Prevent lost `this` when detaching a method via `.bind(user)`, and create a child object linked to a prototype via `Object.create()`.',
    hint: 'Assigning `const fn = obj.greet` loses implicit binding unless bound with `.bind(obj)`.',
    starterCode: `const trainer = {
  name: "Aarav",
  greet(topic) {
    return \`\${this.name} teaches \${topic}\`;
  },
};

const detached = trainer.greet.bind(trainer);
console.log(detached("Prototypes"));

const baseConfig = { env: "production", describe() { return \`env=\${this.env}\`; } };
const apiConfig = Object.create(baseConfig);
apiConfig.port = 8080;
console.log(apiConfig.describe(), "| port:", apiConfig.port);`,
    solutionCode: `const trainer = {
  name: "Aarav",
  greet(topic) {
    return \`\${this.name} teaches \${topic}\`;
  },
};

const detached = trainer.greet.bind(trainer);
console.log(detached("Prototypes"));

const baseConfig = { env: "production", describe() { return \`env=\${this.env}\`; } };
const apiConfig = Object.create(baseConfig);
apiConfig.port = 8080;
console.log(apiConfig.describe(), "| port:", apiConfig.port);`,
    expectedOutput: `Aarav teaches Prototypes
env=production | port: 8080`,
  },
  {
    id: 'js-p21-es6-class-private-field',
    chapterId: 'js-ch12-oop-classes',
    chapterOrder: 12,
    chapterTitle: 'Modern OOP, ES6 Classes & Private Fields',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Encapsulated Wallet Class with #balance & Inheritance',
    prompt:
      'Implement a `Wallet` class using a true `#balance` private field, getter `balance`, chainable `deposit(amt)` and `withdraw(amt)`, plus a `RewardWallet` subclass adding cashback.',
    hint: 'Call `super(initial)` in the subclass constructor and validate amounts before updating `#balance`.',
    starterCode: `class Wallet {
  #balance = 0;
  constructor(initial = 0) {
    this.#balance = initial;
  }
  deposit(amt) {
    if (amt > 0) this.#balance += amt;
    return this;
  }
  withdraw(amt) {
    if (amt > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amt;
    return this;
  }
  get balance() {
    return this.#balance;
  }
}

class RewardWallet extends Wallet {
  spendWithCashback(amt) {
    this.withdraw(amt);
    this.deposit(Math.floor(amt * 0.05));
    return this;
  }
}

const w = new RewardWallet(1000);
w.spendWithCashback(400);
console.log("Final balance:", w.balance);`,
    solutionCode: `class Wallet {
  #balance = 0;
  constructor(initial = 0) {
    this.#balance = initial;
  }
  deposit(amt) {
    if (amt > 0) this.#balance += amt;
    return this;
  }
  withdraw(amt) {
    if (amt > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amt;
    return this;
  }
  get balance() {
    return this.#balance;
  }
}

class RewardWallet extends Wallet {
  spendWithCashback(amt) {
    this.withdraw(amt);
    this.deposit(Math.floor(amt * 0.05));
    return this;
  }
}

const w = new RewardWallet(1000);
w.spendWithCashback(400);
console.log("Final balance:", w.balance);`,
    expectedOutput: `Final balance: 620`,
  },
  {
    id: 'js-p22-map-set-generator',
    chapterId: 'js-ch13-collections-iterators',
    chapterOrder: 13,
    chapterTitle: 'Map, Set, WeakMap, Symbols, Iterators & Generators',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Word Frequency with Map, Set Dedupe & Range Generator',
    prompt:
      'Deduplicate `[1, 2, 2, 3, 1]` with `Set`, count word frequencies in `["js", "dom", "js", "async"]` using `Map`, and write `function* range(start, end)`.',
    hint: 'Use `yield` inside `function* range` and consume it with spread `[...range(1, 5)]`.',
    starterCode: `const unique = [...new Set([1, 2, 2, 3, 1])];

const freq = new Map();
for (const tag of ["js", "dom", "js", "async"]) {
  freq.set(tag, (freq.get(tag) ?? 0) + 1);
}

function* range(start, end) {
  for (let i = start; i <= end; i++) yield i;
}

console.log("Unique:", unique);
console.log("Freq:", Object.fromEntries(freq));
console.log("Range:", [...range(1, 5)]);`,
    solutionCode: `const unique = [...new Set([1, 2, 2, 3, 1])];

const freq = new Map();
for (const tag of ["js", "dom", "js", "async"]) {
  freq.set(tag, (freq.get(tag) ?? 0) + 1);
}

function* range(start, end) {
  for (let i = start; i <= end; i++) yield i;
}

console.log("Unique:", unique);
console.log("Freq:", Object.fromEntries(freq));
console.log("Range:", [...range(1, 5)]);`,
    expectedOutput: `Unique: [ 1, 2, 3 ]
Freq: { js: 2, dom: 1, async: 1 }
Range: [ 1, 2, 3, 4, 5 ]`,
  },
  {
    id: 'js-p23-custom-validation-error',
    chapterId: 'js-ch14-errors-modules',
    chapterOrder: 14,
    chapterTitle: 'Error Handling, Debugging & ES Modules',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Custom ValidationError Class & Safe Input Guard',
    prompt:
      'Subclass `Error` to create `ValidationError` storing a `field` name, throw it on invalid age, and inspect `err instanceof ValidationError` inside `catch`.',
    hint: 'Call `super(message)` and set `this.name = "ValidationError"` in the constructor.',
    starterCode: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function registerAge(age) {
  if (typeof age !== "number" || age < 13) {
    throw new ValidationError("age", "Minimum age is 13");
  }
  return "Registered";
}

try {
  registerAge(10);
} catch (err) {
  console.log(err instanceof ValidationError, err.field, err.message);
}`,
    solutionCode: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function registerAge(age) {
  if (typeof age !== "number" || age < 13) {
    throw new ValidationError("age", "Minimum age is 13");
  }
  return "Registered";
}

try {
  registerAge(10);
} catch (err) {
  console.log(err instanceof ValidationError, err.field, err.message);
}`,
    expectedOutput: `true age Minimum age is 13`,
  },
  {
    id: 'js-p24-event-loop-allsettled',
    chapterId: 'js-ch15-async-event-loop',
    chapterOrder: 15,
    chapterTitle: 'Asynchronous JS, Event Loop & Promises',
    source: 'Extended Mastery',
    difficulty: 'Advanced',
    title: 'Promise.allSettled Resilience & Microtask Ordering',
    prompt:
      'Run three simulated API tasks where one rejects using `Promise.allSettled()`, then log fulfilled values and rejected reasons without crashing.',
    hint: '`Promise.allSettled()` never short-circuits; each entry has `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.',
    starterCode: `const tasks = [
  Promise.resolve("User Profile"),
  Promise.reject(new Error("Notifications timeout")),
  Promise.resolve("Course Progress"),
];

const results = await Promise.allSettled(tasks);
for (const r of results) {
  if (r.status === "fulfilled") console.log("OK:", r.value);
  else console.log("WARN:", r.reason.message);
}`,
    solutionCode: `const tasks = [
  Promise.resolve("User Profile"),
  Promise.reject(new Error("Notifications timeout")),
  Promise.resolve("Course Progress"),
];

const results = await Promise.allSettled(tasks);
for (const r of results) {
  if (r.status === "fulfilled") console.log("OK:", r.value);
  else console.log("WARN:", r.reason.message);
}`,
    expectedOutput: `OK: User Profile
WARN: Notifications timeout
OK: Course Progress`,
  },
  {
    id: 'js-p25-async-await-retry-timeout',
    chapterId: 'js-ch16-async-await-fetch',
    chapterOrder: 16,
    chapterTitle: 'async/await, Fetch API & Network Patterns',
    source: 'Extended Mastery',
    difficulty: 'Advanced',
    title: 'Parallel Async Batch & Retry Helper',
    prompt:
      'Write `withRetry(fn, maxAttempts)` that retries a flaky async task until it succeeds or exhausts attempts, and verify it succeeds on attempt 3.',
    hint: 'Loop `for (let attempt = 1; attempt <= maxAttempts; attempt++)` around `await fn()`, catching errors until the final attempt.',
    starterCode: `async function withRetry(fn, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const data = await withRetry(async (attempt) => {
  if (attempt < 3) throw new Error("Temporary 503");
  return \`Success on attempt \${attempt}\`;
}, 3);

console.log(data);`,
    solutionCode: `async function withRetry(fn, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const data = await withRetry(async (attempt) => {
  if (attempt < 3) throw new Error("Temporary 503");
  return \`Success on attempt \${attempt}\`;
}, 3);

console.log(data);`,
    expectedOutput: `Success on attempt 3`,
  },
  {
    id: 'js-p26-event-delegation-sim',
    chapterId: 'js-ch17-dom-events-browser',
    chapterOrder: 17,
    chapterTitle: 'DOM Manipulation, Events & Browser APIs',
    source: 'Extended Mastery',
    difficulty: 'Intermediate',
    title: 'Event Delegation Dispatcher Pattern',
    prompt:
      'Simulate a delegated click dispatcher that reads `target.dataset.action` and `target.dataset.id` cleanly without binding per-item listeners.',
    hint: 'Check `const btn = event.target.closest("[data-action]")` so clicks on nested icons inside buttons still match.',
    starterCode: `function createDelegatedRouter(handlers) {
  return function onContainerClick(targetEl) {
    if (!targetEl?.dataset?.action) return "Ignored non-action click";
    const handler = handlers[targetEl.dataset.action];
    return handler ? handler(targetEl.dataset.id) : "Unknown action";
  };
}

const handleClick = createDelegatedRouter({
  delete: (id) => \`Deleted card #\${id}\`,
  bookmark: (id) => \`Bookmarked card #\${id}\`,
});

console.log(handleClick({ dataset: { action: "bookmark", id: "ch17" } }));
console.log(handleClick({ dataset: {} }));`,
    solutionCode: `function createDelegatedRouter(handlers) {
  return function onContainerClick(targetEl) {
    if (!targetEl?.dataset?.action) return "Ignored non-action click";
    const handler = handlers[targetEl.dataset.action];
    return handler ? handler(targetEl.dataset.id) : "Unknown action";
  };
}

const handleClick = createDelegatedRouter({
  delete: (id) => \`Deleted card #\${id}\`,
  bookmark: (id) => \`Bookmarked card #\${id}\`,
});

console.log(handleClick({ dataset: { action: "bookmark", id: "ch17" } }));
console.log(handleClick({ dataset: {} }));`,
    expectedOutput: `Bookmarked card #ch17
Ignored non-action click`,
  },
  {
    id: 'js-p27-pipe-proxy-reactive',
    chapterId: 'js-ch18-advanced-patterns',
    chapterOrder: 18,
    chapterTitle: 'Functional Composition, Patterns & Memory Safety',
    source: 'Extended Mastery',
    difficulty: 'Advanced',
    title: 'Functional pipe() & Reactive Proxy Store',
    prompt:
      'Implement `pipe(...fns)` for left-to-right data transformation, and wrap a state object in a `Proxy` that logs state mutations cleanly.',
    hint: '`pipe` uses `fns.reduce((val, fn) => fn(val), initialValue)`. A `Proxy` `set` trap must return `true`.',
    starterCode: `const pipe = (...fns) => (input) => fns.reduce((acc, fn) => fn(acc), input);

const normalize = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\\s+/g, "_")
);
console.log("Normalized:", normalize("  JS Mastery Track  "));

function observeState(initial, onChange) {
  return new Proxy(initial, {
    set(target, prop, value) {
      target[prop] = value;
      onChange(prop, value);
      return true;
    },
  });
}

const store = observeState({ chapter: 1 }, (k, v) => console.log(\`Updated \${k} -> \${v}\`));
store.chapter = 18;`,
    solutionCode: `const pipe = (...fns) => (input) => fns.reduce((acc, fn) => fn(acc), input);

const normalize = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replace(/\\s+/g, "_")
);
console.log("Normalized:", normalize("  JS Mastery Track  "));

function observeState(initial, onChange) {
  return new Proxy(initial, {
    set(target, prop, value) {
      target[prop] = value;
      onChange(prop, value);
      return true;
    },
  });
}

const store = observeState({ chapter: 1 }, (k, v) => console.log(\`Updated \${k} -> \${v}\`));
store.chapter = 18;`,
    expectedOutput: `Normalized: js_mastery_track
Updated chapter -> 18`,
  },
];
