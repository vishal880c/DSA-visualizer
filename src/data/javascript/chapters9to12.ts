import type { JsChapter } from '../../types/javascript';

export const JS_CHAPTERS_9_TO_12: JsChapter[] = [
  {
    id: 'js-ch09-strings-es6-utils',
    order: 9,
    track: 'objects-prototypes',
    title: 'Strings, Template Literals, RegExp, Math/Date & Modern ES6+ Utilities',
    shortTitle: 'Strings, RegExp & ES6+',
    estimatedMinutes: 15,
    overview:
      'Beyond basic string literals, production JavaScript relies on template literals, immutable string transforms, regular expressions, accurate Intl/Date formatting, and modern ES2020–2024 operators like ?? and logical assignment.',
    subtopics: [
      'String Immutability & Methods',
      'Template Literals & Tagged Strings',
      'RegExp Essentials & Capturing Groups',
      'Math, Date & Intl Formatting',
      'Nullish Coalescing (??) & Logical Assignment',
    ],
    sections: [
      {
        id: 'strings-templates-regex',
        title: '01. Immutable Strings, Template Literals & Essential Methods',
        summary: 'Manipulate, parse, and validate text without mutating existing strings.',
        paragraphs: [
          'Strings in JavaScript are immutable UTF-16 character sequences — every method (`toUpperCase`, `trim`, `replaceAll`, `slice`) returns a brand-new string.',
          'Template literals (backticks) support multi-line text, arbitrary JS expression interpolation (`${expr}`), and custom tag functions.',
        ],
        table: {
          caption: 'High-Frequency String & Math Utilities',
          headers: ['API / Method', 'Purpose', 'Example'],
          rows: [
            ['s.trim() / trimStart()', 'Strip leading/trailing whitespace', '"  hi ".trim() -> "hi"'],
            ['s.slice(start, end)', 'Extract substring (supports negative indices)', '"JavaScript".slice(-6) -> "Script"'],
            ['s.split(sep) / arr.join(sep)', 'Tokenize string <-> join array', '"a,b,c".split(",") -> ["a","b","c"]'],
            ['s.includes() / startsWith()', 'Readable boolean substring checks', '"app.ts".endsWith(".ts") -> true'],
            ['s.replaceAll(a, b)', 'Replace every match without /g regex', '"1-2-3".replaceAll("-", "/")'],
            ['s.padStart(len, ch)', 'Zero-pad IDs or clock digits', '"7".padStart(3, "0") -> "007"'],
          ],
        },
        codeSnippets: [
          {
            title: 'Template Literals, RegExp Validation & Modern ES Operators',
            language: 'javascript',
            code: `const user = "Riya";
const price = 1499.5;
const label = \`Customer: \${user} | Amount: ₹\${price.toFixed(2)}\`;

// RegExp test & match
const emailRegex = /^[\\w.-]+@[\\w.-]+\\.[a-z]{2,}$/i;
console.log(label, "| valid email:", emailRegex.test("riya@example.com"));

// Intl formatting (clean locale currency/dates)
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
console.log(inr.format(price)); // ₹1,499.50

// Nullish assignment (??=): only sets default if null or undefined
const config = { retries: 0 };
config.retries ??= 3;  // stays 0!
config.timeout ??= 5000; // becomes 5000
console.log(config);`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Calling `s.replace("a", "b")` only replaces the FIRST match; use `replaceAll` or a `/g` regex.',
      'Confusing `slice(-3)` (slices last 3 chars) with `substring(-3)` (clamps negatives to 0).',
      '`Math.round()` returns an integer; `num.toFixed(2)` returns a STRING — wrap in `Number(...)` if continuing math.',
    ],
    mindsetRule:
      'Use template literals over string concatenation, `replaceAll` for clean substitutions, `Intl` for currency/date display, and `??` instead of `||` whenever `0` or `""` are valid values.',
    revisionBullets: [
      'Strings are immutable; methods always return a new string.',
      'Use `padStart`, `trim`, `slice`, `split`, and `replaceAll` for parsing.',
      '`??` only triggers on `null` and `undefined`, preserving `0`, `false`, and `""`.',
    ],
  },

  {
    id: 'js-ch10-scope-closures-deep',
    order: 10,
    track: 'objects-prototypes',
    title: 'Execution Context, Call Stack, Scope Chain & Advanced Closure Patterns',
    shortTitle: 'Execution Context & Deep Closures',
    estimatedMinutes: 18,
    overview:
      'Go beneath syntax to see how the JS engine creates Execution Contexts, unwinds the Call Stack, resolves identifiers along the Lexical Scope Chain, and unlocks practical closure patterns like memoization, currying, debounce, and throttle.',
    subtopics: [
      'Global & Function Execution Contexts',
      'Call Stack & Stack Overflow',
      'Lexical Scope Chain Resolution',
      'var vs let Loop Closure Trap',
      'Memoization, Currying, Debounce & Throttle',
    ],
    sections: [
      {
        id: 'execution-context-call-stack',
        title: '01. Execution Context Lifecycle & Lexical Scope Chain',
        summary: 'How JavaScript finds variables and tracks active function calls.',
        paragraphs: [
          'Every time a script or function executes, JavaScript pushes an Execution Context onto the Call Stack. Each context runs in two phases: (1) Creation Phase (allocate Lexical Environment, hoist declarations, bind `this`) and (2) Execution Phase (assign values and run lines).',
          'Lexical scoping means scope hierarchy is locked where a function is WRITTEN in source code — not where it is called. When resolving a variable, JS checks the local scope first, then climbs outer parent references up to Global Scope.',
        ],
        flow: {
          title: 'Scope Chain Lookup Flow',
          steps: [
            'Check Local Function Environment',
            'Not found? Follow [[OuterEnv]] lexical parent reference',
            'Repeat upward to Module / Global Scope',
            'Still missing? Throw ReferenceError',
          ],
        },
        codeSnippets: [
          {
            title: 'The Classic Loop Closure Trap (var vs let)',
            language: 'javascript',
            code: `// BUG with var: all 3 callbacks share ONE function-scoped i (= 3)
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var i:", i), 10); // prints 3, 3, 3
}

// FIX with let: each iteration creates a fresh block-scoped binding j!
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let j:", j), 20); // prints 0, 1, 2
}`,
          },
        ],
      },
      {
        id: 'production-closure-patterns',
        title: '02. Production Closure Recipes: Memoization, Currying & Debounce',
        summary: 'Real engineering utilities built directly from closures.',
        paragraphs: [
          'Memoization stores computed results inside a private closure `Map` so repeat calls with identical inputs return instantly in O(1).',
          'Currying transforms `fn(a, b, c)` into chained single-argument calls `fn(a)(b)(c)`, letting you specialize reusable validators or loggers.',
          'Debouncing delays running a heavy handler (like search autocomplete API calls) until the user stops triggering events for `delay` ms — keeping the timer ID safely encapsulated in a closure.',
        ],
        codeSnippets: [
          {
            title: 'Memoize & Debounce Implemented with Closures',
            language: 'javascript',
            code: `function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

function debounce(fn, delayMs = 300) {
  let timerId = null;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delayMs);
  };
}

const fastSquare = memoize(n => n * n);
console.log(fastSquare(12), fastSquare(12));`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Thinking closures copy primitive variable values — they close over the live binding itself.',
      'Confusing dynamic `this` binding (determined at call site) with lexical scope (determined at definition site).',
    ],
    mindsetRule:
      'Whenever a helper needs private persistent state across calls — cache maps, timers, rate limiters, or counters — wrap that state in an outer function closure.',
    revisionBullets: [
      'Lexical scope depends on where code is written, never where it is invoked.',
      'Use `let` inside loops so async callbacks capture per-iteration bindings.',
      'Memoization, currying, debounce, and throttle all rely on persistent closure state.',
    ],
  },

  {
    id: 'js-ch11-this-prototypes',
    order: 11,
    track: 'objects-prototypes',
    title: 'this Keyword (4 Rules), call/apply/bind, Prototypes & Property Descriptors',
    shortTitle: 'this, Bind & Prototypes',
    estimatedMinutes: 18,
    overview:
      'Demystify JavaScript’s most interviewed mechanism: how `this` binds dynamically across 4 priority rules (and why Arrow functions skip all 4), plus how Prototype chains power object inheritance under the hood.',
    subtopics: [
      '4 Priority Rules of this',
      'call, apply & bind',
      'Arrow Function Lexical this',
      '[[Prototype]], __proto__ & .prototype',
      'Object.create, Freeze & Descriptors',
    ],
    sections: [
      {
        id: 'four-rules-of-this',
        title: '01. The 4 Rules of `this` + Explicit Binding (call, apply, bind)',
        summary: 'Predict `this` instantly by inspecting HOW a function is called.',
        paragraphs: [
          'For normal functions (`function`), `this` is decided at call time in strict priority order: (1) `new` constructor binding creates a fresh object as `this`; (2) Explicit binding via `.call(ctx, a, b)`, `.apply(ctx, [a, b])`, or `.bind(ctx)` locks `this`; (3) Implicit binding `obj.method()` sets `this` to `obj`; (4) Standalone call `fn()` gives `undefined` in strict mode / ES modules (or `window`/`globalThis` in sloppy mode).',
          'Arrow functions do NOT have their own `this` — they capture `this` lexically from the enclosing scope.',
        ],
        table: {
          caption: 'call vs apply vs bind Comparison',
          headers: ['Method', 'Arguments Shape', 'Invokes Immediately?', 'Returns'],
          rows: [
            ['fn.call(ctx, a, b)', 'Comma-separated args', 'Yes', 'Function return value'],
            ['fn.apply(ctx, [a, b])', 'Single Array of args', 'Yes', 'Function return value'],
            ['fn.bind(ctx, a)', 'Preset optional args', 'No', 'New permanently-bound function'],
          ],
        },
        codeSnippets: [
          {
            title: 'Losing `this` on Detach & Fixing with bind / Arrow',
            language: 'javascript',
            code: `const user = {
  name: "Harsh",
  greet() {
    console.log("Hi, I am", this?.name);
  }
};

user.greet(); // "Hi, I am Harsh" (Implicit binding)

const detached = user.greet;
detached();   // "Hi, I am undefined" (lost object context!)

const boundGreet = user.greet.bind(user);
boundGreet(); // "Hi, I am Harsh"`,
          },
        ],
      },
      {
        id: 'prototypes-and-descriptors',
        title: '02. Prototypal Inheritance & Property Immutability',
        summary: 'Objects delegate missing lookups up the [[Prototype]] chain.',
        paragraphs: [
          'Every JavaScript object has an internal `[[Prototype]]` link (inspected via `Object.getPrototypeOf(obj)`). When you access `arr.map` or `obj.toString`, JavaScript walks up the prototype chain until finding the property or hitting `null`.',
          '`Object.create(proto)` creates an object inheriting directly from `proto` without constructors. `Object.freeze(obj)` blocks adding, deleting, or editing top-level keys; `Object.seal(obj)` allows editing existing keys but blocks adding/deleting.',
        ],
        codeSnippets: [
          {
            title: 'Prototype Chain with Object.create & Property Descriptors',
            language: 'javascript',
            code: `const animal = {
  speak() { return \`\${this.name} makes a sound\`; }
};
const dog = Object.create(animal);
dog.name = "Bruno";
console.log(dog.speak()); // Found on dog's prototype -> "Bruno makes a sound"
console.log(Object.getPrototypeOf(dog) === animal); // true

const config = Object.freeze({ env: "prod" });
config.env = "dev"; // Ignored silently (or throws TypeError in strict mode)
console.log(config.env); // "prod"`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Putting an arrow function directly as an object method (`{ name: "A", hi: () => this.name }`) — `this` resolves to the outer module/window, NOT the object!',
      'Passing `user.method` directly into `setTimeout(user.method, 100)` strips `user` unless wrapped or `.bind(user)`-ed.',
      'Confusing a function’s `.prototype` (the object assigned to instances created by `new Fn()`) with an instance’s `Object.getPrototypeOf(inst)`.',
    ],
    mindsetRule:
      'Always look at the call site to the left of the dot to know `this`. Use regular/shorthand methods for object methods, and arrow functions inside callbacks so outer `this` stays preserved.',
    revisionBullets: [
      '`new` > explicit (`call`/`apply`/`bind`) > implicit (`obj.fn()`) > default (`undefined` in strict mode).',
      'Arrow functions inherit `this` lexically from their surrounding function.',
      'Prototype lookup climbs `Object.getPrototypeOf` links until hitting `null`.',
    ],
  },

  {
    id: 'js-ch12-oop-classes',
    order: 12,
    track: 'objects-prototypes',
    title: 'OOP in Modern JavaScript (ES6 Classes, #Private Fields, Static & Design Patterns)',
    shortTitle: 'ES6 Classes & OOP',
    estimatedMinutes: 16,
    overview:
      'ES6 Classes offer clean syntactic sugar over JavaScript’s prototype system, adding constructor enforcement, extends/super inheritance, true runtime-enforced #private fields, getters/setters, static utilities, and OOP patterns.',
    subtopics: [
      'class, constructor & Methods',
      'Inheritance with extends & super',
      '#Private Fields vs Protected Conventions',
      'static Utilities & Getters/Setters',
      'Composition & Design Patterns',
    ],
    sections: [
      {
        id: 'classes-inheritance-private',
        title: '01. Classes, Inheritance, #Private Fields & Getters/Setters',
        summary: 'Clean object-oriented blueprints backed by prototypes.',
        paragraphs: [
          'Unlike function declarations, `class` declarations are NOT callable without `new` and run strictly in strict mode.',
          'Prefixing fields or helper methods with `#` (e.g., `#balance = 0`) creates genuinely private fields enforced by the JavaScript engine — external code accessing `acct.#balance` throws a SyntaxError.',
          'When subclassing with `extends`, the child `constructor` MUST invoke `super(...)` before referencing `this`.',
        ],
        codeSnippets: [
          {
            title: 'Encapsulation, Inheritance & Static Factory Method',
            language: 'javascript',
            code: `class User {
  static count = 0;
  #passwordHash;

  constructor(name, password) {
    this.name = name;
    this.#passwordHash = \`hash:\${password}\`;
    User.count++;
  }

  describe() {
    return \`User(\${this.name})\`;
  }

  static totalCreated() {
    return User.count;
  }
}

class Admin extends User {
  constructor(name, password, role = "superadmin") {
    super(name, password); // Must call super() before using this!
    this.role = role;
  }
  describe() {
    return \`\${super.describe()} [Role: \${this.role}]\`;
  }
}

const admin = new Admin("Harsh", "secret123");
console.log(admin.describe(), "| Total:", User.totalCreated());`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Forgetting `super()` inside a subclass constructor triggers a ReferenceError.',
      'Under the hood, class methods live on `ClassName.prototype` (shared by all instances), not copied onto every instance — saving memory.',
      'Deep inheritance hierarchies become rigid fast; prefer small composable mixins or helper objects ("composition over inheritance").',
    ],
    mindsetRule:
      'Use ES6 classes with `#private` state when modeling stateful domain entities or custom Errors; prefer simple plain objects + pure functions for plain data records.',
    revisionBullets: [
      'Methods inside `class` live on `Class.prototype`; fields defined in `constructor` live per-instance.',
      '`#field` gives engine-enforced privacy unreachable outside the class.',
      'Always call `super(...)` before accessing `this` inside a child class constructor.',
    ],
  },
];
