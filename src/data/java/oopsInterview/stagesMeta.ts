import type {
  OopsReferenceMatrix,
  OopsStageId,
  OopsStageMeta,
} from '../../../types/oopsInterview';

export const OOPS_STAGES: OopsStageMeta[] = [
  {
    id: 'stage1-fundamentals',
    order: 1,
    title: 'OOP Fundamentals',
    shortTitle: 'Fundamentals',
    questionRange: 'Q1–Q30',
    focusLabel: 'Core Foundation',
    summary:
      'Classes, objects, new keyword & heap/stack memory allocation, marker classes, constructors & chaining, static vs instance members, this keyword, and getters/setters.',
    subsections: [
      'A. Class & Object Basics',
      'B. Constructors & Initialization',
      'C. Static, this Keyword, Instance vs Class Variables, Getters & Setters',
    ],
    topics: [
      'Class & Object',
      'Heap vs Stack',
      'Constructors',
      'this() & super()',
      'static vs Instance',
      'Getters & Setters',
    ],
  },
  {
    id: 'stage2-encapsulation',
    order: 2,
    title: 'Encapsulation',
    shortTitle: 'Encapsulation',
    questionRange: 'Q31–Q50',
    focusLabel: 'Data Hiding',
    summary:
      'Wrapping state and behavior, data hiding with private fields and controlled getters/setters, access modifier impact, POJOs, read/write-only properties, and immutability.',
    subsections: ['A. Core Concept', 'B. Practical Implementation'],
    topics: [
      'Data Hiding',
      'Access Modifiers',
      'Validation Logic',
      'POJO',
      'Immutability',
      'Read/Write-Only',
    ],
  },
  {
    id: 'stage3-inheritance',
    order: 3,
    title: 'Inheritance',
    shortTitle: 'Inheritance',
    questionRange: 'Q51–Q70',
    focusLabel: 'Code Reuse & Hierarchy',
    summary:
      'IS-A vs HAS-A, single/multilevel/hierarchical/interface multiple inheritance, Diamond Problem, super keyword, private members, method hiding vs overriding, field hiding, and final classes.',
    subsections: [
      'A. Core Inheritance Concepts',
      'B. Implementation / Coding Questions – Inheritance',
    ],
    topics: [
      'IS-A vs HAS-A',
      'Diamond Problem',
      'super Keyword',
      'Method Hiding',
      'Field Hiding',
      'final Class',
    ],
  },
  {
    id: 'stage4-polymorphism',
    order: 4,
    title: 'Polymorphism',
    shortTitle: 'Polymorphism',
    questionRange: 'Q71–Q90',
    focusLabel: 'High Weight',
    summary:
      'Compile-time overloading vs runtime overriding, covariant return types, private/final/static rules, early vs late binding, dynamic method dispatch, Java vs C++, and visibility rules.',
    subsections: ['Compile-Time & Runtime Polymorphism'],
    topics: [
      'Overloading vs Overriding',
      'Covariant Return',
      'Dynamic Method Dispatch',
      'Early vs Late Binding',
      'Visibility Rules',
    ],
  },
  {
    id: 'stage5-abstraction',
    order: 5,
    title: 'Abstraction',
    shortTitle: 'Abstraction',
    questionRange: 'Q91–Q110',
    focusLabel: 'Architecture & Contracts',
    summary:
      'Abstract classes vs interfaces, abstract constructors, Java 8 default/static methods and Java 9 private interface methods, interface constants, and loosely coupled scalable systems.',
    subsections: ['Abstract Classes & Interfaces'],
    topics: [
      'Abstract Class',
      'Interface Contract',
      'default & static Methods',
      'Private Interface Methods',
      'Polymorphic Decoupling',
    ],
  },
  {
    id: 'stage6-relationships',
    order: 6,
    title: 'Object Relationships',
    shortTitle: 'Relationships',
    questionRange: 'Q111–Q120',
    focusLabel: 'Design Modeling',
    summary:
      'Association (uses-a), Aggregation (weak has-a with shared ownership), Composition (strong exclusive ownership), Dependency (temporary method-level), and Composition vs Inheritance.',
    subsections: ['Association, Aggregation, Composition & Dependency'],
    topics: [
      'Association',
      'Aggregation',
      'Composition',
      'Dependency',
      'Composition over Inheritance',
    ],
  },
  {
    id: 'stage7-keywords',
    order: 7,
    title: 'Important OOP Keywords',
    shortTitle: 'OOP Keywords',
    questionRange: 'Q121–Q130',
    focusLabel: 'Tricky Rules',
    summary:
      'Modifiers forbidden on constructors, this() vs super() ordering, static vs instance initializer blocks, static local variable rules, abstract+final conflict, and method hiding traps.',
    subsections: ['Keywords & Initialization Traps'],
    topics: [
      'this & super',
      'final & abstract',
      'Static vs Instance Block',
      'Method Hiding',
      'Interface Constants',
    ],
  },
  {
    id: 'stage8-comparisons',
    order: 8,
    title: 'Comparison-Based Topics',
    shortTitle: 'Comparisons',
    questionRange: 'Q131–Q140',
    focusLabel: 'Rapid Revision',
    summary:
      'Ten side-by-side comparison questions covering overloading vs overriding, compile-time vs runtime, static vs dynamic binding, reference vs object behavior, and abstract vs interface.',
    subsections: ['Side-by-Side Interview Comparisons'],
    topics: [
      'Overloading vs Overriding',
      'Static vs Dynamic Binding',
      'Reference vs Object Type',
      'Abstract vs Interface',
      'Final vs Abstract',
    ],
  },
];

export const OOPS_STAGE_MAP: Record<OopsStageId, OopsStageMeta> = OOPS_STAGES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<OopsStageId, OopsStageMeta>,
);

export const OOPS_SUMMARY_MATRICES: OopsReferenceMatrix[] = [
  {
    id: 'matrix-relationships',
    stageId: 'stage6-relationships',
    title: 'Quick Recall: Object Relationships Comparison Matrix',
    subtitle: 'Coupling strength, ownership model, and object lifecycle rules across all 4 relationship types.',
    headers: ['Relationship', 'Type', 'Ownership', 'Lifecycle Dependency', 'Example'],
    rows: [
      ['Association', 'Uses-a / Works-with', 'No ownership', 'Independent', 'Teacher ↔ Student'],
      ['Aggregation', 'Has-a (weak)', 'Shared ownership', 'Independent', 'Library → Book'],
      ['Composition', 'Has-a (strong)', 'Exclusive ownership', 'Dependent (child dies with parent)', 'House → Room'],
      ['Dependency', 'Uses temporarily', 'No ownership', 'Temporary (method execution)', 'Driver → Car / PaymentService → BankAPI'],
    ],
  },
  {
    id: 'matrix-keywords',
    stageId: 'stage7-keywords',
    title: 'Quick Recall: Core OOP Keywords Summary Matrix',
    subtitle: 'Where each keyword is valid, what it controls, and incompatible combinations.',
    headers: ['Keyword', 'Meaning', 'Can Combine With', 'Disallowed Combinations'],
    rows: [
      ['this', 'Refers to current object instance', 'Instance methods, constructors, instance blocks', 'Cannot be used in static methods or static blocks'],
      ['super', 'Refers to immediate parent class', 'Subclasses (instance methods & constructors)', 'Cannot be used in static context; super() must be 1st line'],
      ['final', 'Prevents reassignment, overriding, or subclassing', 'Classes, methods, fields, local vars, parameters', 'Cannot combine with abstract on class/method or on constructors'],
      ['static', 'Belongs to class rather than object instance', 'Fields, methods, initializer blocks, nested classes', 'Cannot combine with abstract or apply to top-level class/constructor/local var'],
      ['abstract', 'Incomplete contract requiring subclass implementation', 'Top-level/nested classes and instance methods', 'Cannot combine with final, static, private (methods), or constructors'],
    ],
  },
];
