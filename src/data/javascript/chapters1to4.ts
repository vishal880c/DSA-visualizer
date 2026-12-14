import type { JsChapter } from '../../types/javascript';

export const JS_CHAPTERS_1_TO_4: JsChapter[] = [
  {
    id: 'js-ch01-variables-declarations',
    order: 1,
    track: 'foundations',
    title: 'Variables & Declarations (var, let, const, Scope, Hoisting & TDZ)',
    shortTitle: 'Variables & Declarations',
    estimatedMinutes: 14,
    pdfSourceNote: 'PDF Pages 1–4 · Chapter 1: Variables & Declarations',
    overview:
      'Variables are named containers that hold data in memory — from simple primitives like numbers and strings to complex arrays and objects. Mastering var, let, const, lexical block scope, hoisting, and the Temporal Dead Zone (TDZ) eliminates an entire class of subtle JavaScript bugs.',
    subtopics: [
      'var vs let vs const',
      'Block Scope vs Function Scope',
      'Const Reference Mutability',
      'Hoisting & Creation Phase',
      'Temporal Dead Zone (TDZ)',
    ],
    sections: [
      {
        id: 'what-are-variables',
        title: '01. What Are Variables & Keyword Comparison',
        summary: 'Named containers in memory created with var, let, or const.',
        paragraphs: [
          'Think of a variable as a box with a label on it. You put a value inside the box, and later read or update what is stored there.',
          'JavaScript provides three declaration keywords: var (legacy ES5 function-scoped), let (modern block-scoped, reassignable), and const (modern block-scoped constant binding).',
        ],
        table: {
          caption: 'Line-by-Line Comparison: var vs let vs const',
          headers: ['Feature', 'var (Legacy)', 'let (Modern)', 'const (Default Choice)'],
          rows: [
            ['Scope', 'Function scope (ignores {} blocks)', 'Block scope ({})', 'Block scope ({})'],
            ['Redeclaration in same scope', 'Allowed (risky overwrites)', 'SyntaxError (blocked)', 'SyntaxError (blocked)'],
            ['Reassignment', 'Allowed', 'Allowed', 'TypeError (binding is locked)'],
            ['Must initialize on declare?', 'No (defaults to undefined)', 'No (defaults to undefined)', 'Yes (SyntaxError if omitted)'],
            ['Hoisting behavior', 'Hoisted & initialized to undefined', 'Hoisted in TDZ (ReferenceError)', 'Hoisted in TDZ (ReferenceError)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Declaring, Reassigning & Redeclaring',
            language: 'javascript',
            code: `// 1. var — old and risky (allows silent redeclaration)
var score = 10;
var score = 20; // OK, silently overwrites

// 2. let — modern and safe (reassign OK, redeclare blocked)
let age = 25;
age = 30;       // OK
// let age = 40; // SyntaxError: Identifier 'age' has already been declared

// 3. const — binding cannot be reassigned
const PI = 3.14;
// PI = 3.14159; // TypeError: Assignment to constant variable`,
          },
          {
            title: 'const Reference Binding vs Internal Mutation',
            language: 'javascript',
            code: `// const protects the VARIABLE BINDING, not the contents inside objects/arrays
const student = { name: "Riya" };
student.name = "Priya"; // OK! Mutating property inside the same object
// student = {};        // TypeError! Reassigning the binding fails

const tags = ["js"];
tags.push("es6");       // OK! Array contents can change
console.log(student, tags);`,
            output: '{ name: "Priya" } ["js", "es6"]',
          },
        ],
      },
      {
        id: 'scope-and-hoisting',
        title: '02. Block vs Function Scope, Hoisting & Temporal Dead Zone (TDZ)',
        summary: 'How JS engines prepare declarations before running code line-by-line.',
        paragraphs: [
          'Block Scope applies to everything wrapped in curly braces {} such as if blocks, for loops, or standalone blocks. Function Scope confines declarations inside a function body. Because var ignores block scope, variables declared inside if/for blocks leak outward.',
          'Before executing code, the JavaScript engine runs a memory creation pass (hoisting). All declarations are registered at the top of their enclosing scope. var bindings initialize immediately to undefined, whereas let and const stay uninitialized inside the Temporal Dead Zone (TDZ) until execution reaches their declaration line.',
        ],
        flow: {
          title: 'Two-Phase Execution & Hoisting Lifecycle',
          steps: [
            '1. Memory Creation Phase: register var -> undefined; register let/const -> uninitialized (TDZ)',
            '2. Execution Phase Starts: early read of var returns undefined; early read of let/const throws ReferenceError',
            '3. Declaration Line Reached: TDZ ends and assigned value is stored',
          ],
        },
        codeSnippets: [
          {
            title: 'Block Scope Leak with var vs Safety with let/const',
            language: 'javascript',
            code: `{
  var x = 5;
  let y = 10;
  const z = 15;
}
console.log(x); // 5 (var leaked out of the {} block!)
// console.log(y); // ReferenceError: y is not defined
// console.log(z); // ReferenceError: z is not defined`,
          },
          {
            title: 'Hoisting & Temporal Dead Zone (TDZ) Demo',
            language: 'javascript',
            code: `console.log(a); // undefined (hoisted var)
var a = 10;

// console.log(b); // ReferenceError: Cannot access 'b' before initialization (TDZ!)
let b = 20;`,
            notes: 'TDZ is the span from the start of the block until the let/const line is evaluated.',
          },
        ],
        callout: {
          label: 'JS Reality Check',
          text: 'const does NOT make an object deeply immutable — use Object.freeze(obj) if you need shallow property immutability.',
        },
      },
    ],
    commonConfusions: [
      'Thinking const freezes objects or arrays — const only prevents reassigning the variable identifier.',
      'Assuming let/const are not hoisted — they ARE hoisted, which is why accessing an outer variable of the same name fails inside the inner TDZ.',
      'Using var inside for loops, which leaks the loop counter globally or across async callbacks.',
    ],
    mindsetRule:
      'Use const by default for every binding. Switch to let only when you explicitly intend to reassign the variable. Avoid var completely in modern JavaScript.',
    revisionBullets: [
      'var = function-scoped, redeclarable, hoisted as undefined.',
      'let = block-scoped {}, reassignable, TDZ throws ReferenceError before init.',
      'const = block-scoped {}, fixed binding (object/array contents remain mutable).',
    ],
  },

  {
    id: 'js-ch02-data-types-system',
    order: 2,
    track: 'foundations',
    title: 'Data Types, typeof, Coercion, NaN & Truthy/Falsy System',
    shortTitle: 'Data Types & Type System',
    estimatedMinutes: 16,
    pdfSourceNote: 'PDF Pages 5–9 · Chapter 2: Data Types + Type System',
    overview:
      'Every JavaScript value belongs to either one of 7 Primitive types (stored directly by value) or Reference types (objects, arrays, and functions stored by reference). Understanding implicit type coercion, == vs ===, NaN quirks, and truthy/falsy rules prevents runtime surprises.',
    subtopics: [
      '7 Primitive Types vs Reference Types',
      'typeof Operator & null Bug',
      'Implicit Type Coercion',
      'Loose == vs Strict ===',
      'NaN Quirks & Truthy/Falsy',
    ],
    sections: [
      {
        id: 'primitive-vs-reference',
        title: '01. Primitive Data Types vs Reference Types',
        summary: 'Direct stack/value copies vs heap references.',
        paragraphs: [
          'JavaScript has 7 Primitive data types: String, Number, Boolean, Undefined, Null, Symbol, and BigInt. Primitives are immutable and copied directly by value.',
          'Reference types (Object, Array, Function) live on the heap; variables hold memory references pointing to the underlying object, so copying a reference shares mutations.',
        ],
        table: {
          caption: 'All 7 Primitives + Reference Types & typeof Results',
          headers: ['Type', 'Category', 'Example', 'typeof Result'],
          rows: [
            ['String', 'Primitive', '"hello", \'Sheryians\'', '"string"'],
            ['Number', 'Primitive', '3, -99, 3.14, NaN, Infinity', '"number"'],
            ['Boolean', 'Primitive', 'true, false', '"boolean"'],
            ['Undefined', 'Primitive', 'let x; (never assigned)', '"undefined"'],
            ['Null', 'Primitive', 'let x = null; (intentional empty)', '"object" (historic JS bug!)'],
            ['Symbol', 'Primitive', 'Symbol("id") (unique identifier)', '"symbol"'],
            ['BigInt', 'Primitive', '12345678901234567890n', '"bigint"'],
            ['Object / Array', 'Reference', '{ name: "Harsh" }, [10, 20]', '"object" (use Array.isArray)'],
            ['Function', 'Reference', 'function greet() {}', '"function"'],
          ],
        },
        codeSnippets: [
          {
            title: 'Primitive Copy vs Reference Copy',
            language: 'javascript',
            code: `// Primitives copy by value
let a = 10;
let b = a;
b = 99;
console.log(a, b); // 10 99

// Objects/Arrays copy by reference
let obj1 = { name: "Harsh" };
let obj2 = obj1;
obj2.name = "Amit";
console.log(obj1.name); // "Amit" (both point to same object!)`,
          },
          {
            title: 'typeof Checks & Detecting Arrays / Null Safely',
            language: 'javascript',
            code: `console.log(typeof "Sheryians");   // "string"
console.log(typeof 99);            // "number"
console.log(typeof true);          // "boolean"
console.log(typeof undefined);     // "undefined"
console.log(typeof null);          // "object" <-- famous 1995 bug!
console.log(typeof []);            // "object" -> check with Array.isArray([])
console.log(typeof {});            // "object"
console.log(typeof function(){});  // "function"
console.log(typeof 123n);          // "bigint"`,
          },
        ],
      },
      {
        id: 'coercion-equality-truthy',
        title: '02. Type Coercion, Loose vs Strict Equality, NaN & Truthy/Falsy',
        summary: 'Predict automatic conversions before JavaScript surprises you.',
        paragraphs: [
          'The + operator favors string concatenation whenever either operand is a string ("5" + 1 -> "51"). Arithmetic operators -, *, /, % coerce operands to numbers ("5" - 1 -> 4, true + 1 -> 2, null + 1 -> 1, undefined + 1 -> NaN).',
          'Loose equality (==) runs complex coercion rules before comparing (5 == "5" is true, null == undefined is true). Strict equality (===) checks value AND type with zero coercion — always prefer ===.',
          'Even though NaN means "Not a Number", typeof NaN is "number" because failed numeric math like 0 / 0 or parseInt("abc") returns the IEEE-754 NaN numeric sentinel. Crucially, NaN === NaN is false — use Number.isNaN(x).',
        ],
        codeSnippets: [
          {
            title: 'Coercion, Equality & NaN',
            language: 'javascript',
            code: `console.log("5" + 1);      // "51" (string concat)
console.log("5" - 1);      // 4    (numeric subtraction)
console.log(true + 1);     // 2    (true -> 1)
console.log(null + 1);     // 1    (null -> 0)
console.log(undefined + 1);// NaN  (undefined -> NaN)

console.log(5 == "5");     // true  (coerced)
console.log(5 === "5");    // false (strict type + value)
console.log(typeof NaN);   // "number"
console.log(Number.isNaN(parseInt("abc"))); // true`,
          },
          {
            title: 'The 6 Falsy Values (Everything Else Is Truthy!)',
            language: 'javascript',
            code: `// Falsy list: false, 0 (-0, 0n), "", null, undefined, NaN
// Beware! These look empty/false but are TRUTHY: "0", "false", [], {}, function(){}
if ("0") {
  console.log("Runs! Non-empty string '0' is truthy");
}
console.log(Boolean(0));         // false
console.log(Boolean("0"));       // true
console.log(Boolean([]));        // true
console.log(Boolean(undefined)); // false`,
          },
        ],
      },
    ],
    commonConfusions: [
      'typeof null === "object" is a permanent backwards-compatibility bug; test `val === null` explicitly.',
      'undefined means declared but unassigned; null means intentionally cleared to empty.',
      '"5" + 1 produces "51", whereas "5" - 1 produces 4.',
      'Checking `x === NaN` always fails (`false`); always use `Number.isNaN(x)`.',
    ],
    mindsetRule:
      'Always know the exact runtime types entering an expression, normalize user inputs explicitly with Number()/String()/Boolean(), and default strictly to === and !==.',
    revisionBullets: [
      '7 Primitives: String, Number, Boolean, Undefined, Null, Symbol, BigInt.',
      '6 Falsy values: false, 0, "", null, undefined, NaN ("0", [], {} are truthy!).',
      'Always use === over == and Array.isArray() instead of typeof for arrays.',
    ],
  },

  {
    id: 'js-ch03-operators',
    order: 3,
    track: 'foundations',
    title: 'Operators (Arithmetic, Comparison, Logical, Unary & Ternary)',
    shortTitle: 'Operators',
    estimatedMinutes: 12,
    pdfSourceNote: 'PDF Pages 9–14 · Chapter 3: Operators',
    overview:
      'Operators are the verbs of JavaScript code — performing math, assignments, strict comparisons, boolean logic, single-operand transformations, and concise conditional expressions.',
    subtopics: [
      'Arithmetic & Assignment',
      'Comparison & Logical Short-Circuit',
      'Unary (+, -, ++, --, !!)',
      'Ternary Operator & Nullish Coalescing',
    ],
    sections: [
      {
        id: 'arithmetic-assignment-comparison',
        title: '01. Arithmetic, Assignment, Comparison & Logical Operators',
        summary: 'Standard math, shorthand updates, strict comparisons, and boolean combinators.',
        paragraphs: [
          'Arithmetic operators cover addition (+), subtraction (-), multiplication (*), division (/), remainder modulus (%), and exponentiation (**).',
          'Comparison operators evaluate to booleans, while Logical operators (&&, ||, !) combine conditions and return the last evaluated truthy/falsy operand via short-circuiting.',
        ],
        table: {
          caption: 'Core JavaScript Operator Groups',
          headers: ['Category', 'Operators', 'Example'],
          rows: [
            ['Arithmetic', '+, -, *, /, %, **', '10 % 3 -> 1, 2 ** 3 -> 8'],
            ['Assignment', '=, +=, -=, *=, /=, %=', 'score += 2 (score = score + 2)'],
            ['Comparison', '==, ===, !=, !==, >, <, >=, <=', '5 === "5" -> false'],
            ['Logical', '&& (AND), || (OR), ! (NOT)', 'age >= 18 && hasID'],
            ['Unary', '+x, -x, ++i, i++, --, typeof, !!x', '+"42" -> 42, !!"hi" -> true'],
            ['Ternary', 'cond ? a : b', 'score > 50 ? "Pass" : "Fail"'],
          ],
        },
        codeSnippets: [
          {
            title: 'Unary +, Pre/Post Increment & !! Boolean Conversion',
            language: 'javascript',
            code: `let str = "42";
let num = +str;          // 42 (unary + converts string to number)
console.log(!!"Sheryians"); // true (double negation -> boolean)

let i = 5;
console.log(i++); // prints 5 (post-increment returns old value, then i=6)
console.log(++i); // prints 7 (pre-increment updates first, then returns)`,
          },
          {
            title: 'Ternary Shorthand & Nullish Coalescing (??)',
            language: 'javascript',
            code: `let score = 80;
let grade = score > 50 ? "Pass" : "Fail";

// Bonus modern operator: ?? only falls back on null/undefined (keeps 0 or "")
let itemsInCart = 0;
console.log(itemsInCart || 5); // 5 (bug if 0 is valid!)
console.log(itemsInCart ?? 5); // 0 (correct!)`,
          },
        ],
      },
    ],
    commonConfusions: [
      '"5" + 1 concatenates to "51", while "5" - 1 subtracts to 4.',
      'Pre-increment (++i) returns the updated value immediately, whereas post-increment (i++) returns the original value.',
      'Nesting multiple ternary operators harms readability — switch to if/else or early return for multi-branch logic.',
    ],
    mindsetRule:
      'Use === instead of ==, reach for unary + and !! deliberately for clarity, and reserve ternary expressions strictly for clean single-line choices.',
    revisionBullets: [
      'Exponentiation uses ** (e.g. 2 ** 3 = 8); remainder uses %.',
      '!!value coerces any value to strict true/false boolean.',
      'Prefer === and !== over loose == and !=.',
    ],
  },

  {
    id: 'js-ch04-control-flow',
    order: 4,
    track: 'foundations',
    title: 'Control Flow (if / else if / else, switch-case & Early Return)',
    shortTitle: 'Control Flow',
    estimatedMinutes: 12,
    pdfSourceNote: 'PDF Pages 14–18 · Chapter 4: Control Flow',
    overview:
      'If operators are the verbs of your program, control flow is the traffic signal deciding which code branches execute, when they execute, and when a function exits early.',
    subtopics: [
      'if / else if / else Chains',
      'switch-case & break Fall-through',
      'Early Return Pattern (Guard Clauses)',
      'Order of Conditions',
    ],
    sections: [
      {
        id: 'branching-and-early-return',
        title: '01. Conditionals, switch-case & Early Return Pattern',
        summary: 'Direct execution paths cleanly without deep pyramid nesting.',
        paragraphs: [
          'An if / else if / else chain evaluates top-down and executes ONLY the first branch whose condition is truthy — condition ordering matters.',
          'switch-case checks one expression against multiple strict (===) cases. Always include break after each case (unless intentional fall-through is desired) and a default fallback.',
          'The Early Return pattern checks error or edge conditions right at the top of a function and returns immediately, keeping the main happy path flat and readable.',
        ],
        codeSnippets: [
          {
            title: 'if / else if / else vs switch-case',
            language: 'javascript',
            code: `let marks = 78;
if (marks >= 90) {
  console.log("A");
} else if (marks >= 75) {
  console.log("B");
} else {
  console.log("C");
}

let fruit = "apple";
switch (fruit) {
  case "banana":
    console.log("Yellow");
    break;
  case "apple":
    console.log("Red");
    break;
  default:
    console.log("Unknown");
}`,
          },
          {
            title: 'Early Return Pattern (Flat & Bug-Free)',
            language: 'javascript',
            code: `function checkAge(age) {
  if (typeof age !== "number" || age < 0) return "Invalid age";
  if (age < 18) return "Denied";
  return "Allowed";
}`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Forgetting break inside switch-case causes execution to fall through into subsequent cases!',
      'Putting broader conditions (like marks >= 50) above stricter ones (marks >= 90) prevents higher grades from ever running.',
      'Nesting 4 levels of if/else instead of guarding with early return.',
    ],
    mindsetRule:
      'Control flow is conditional storytelling: write flat branches, handle failure cases first via early returns, and always guard switch blocks with break + default.',
    revisionBullets: [
      'if / else if evaluates top-down and stops on the first truthy match.',
      'switch uses strict === matching; always remember break and default.',
      'Early return eliminates deep nesting inside functions.',
    ],
  },
];
