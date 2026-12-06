import type { ModuleId, SearchableEntry } from '../types/dsa';
import { NOTE_TOPICS } from './notes';
import { JAVA_MODULES } from './java/meta';
import { PYTHON_MODULES } from './python/meta';

export interface ModuleCardMeta {
  id: ModuleId;
  title: string;
  category: string;
  summary: string;
  accessComplexity: string;
  mutationComplexity: string;
  accentColor: string;
}

export const MODULE_CARDS: ModuleCardMeta[] = [
  {
    id: 'arrays',
    title: 'Arrays',
    category: 'Linear Contiguous',
    summary: 'Contiguous indexed memory blocks with O(1) random access, insertion shifts, deletion, update, and search.',
    accessComplexity: 'O(1) access',
    mutationComplexity: 'O(n) insert/delete',
    accentColor: 'cyan',
  },
  {
    id: 'stack',
    title: 'Stack',
    category: 'LIFO Container',
    summary: 'Last-In First-Out vertical memory tower supporting Push, Pop, and Peek with an animated TOP pointer.',
    accessComplexity: 'O(1) peek',
    mutationComplexity: 'O(1) push/pop',
    accentColor: 'blue',
  },
  {
    id: 'queue',
    title: 'Queue',
    category: 'FIFO Channel',
    summary: 'First-In First-Out sequential channel tracking FRONT and REAR pointers across enqueue and dequeue.',
    accessComplexity: 'O(1) front',
    mutationComplexity: 'O(1) enqueue/dequeue',
    accentColor: 'purple',
  },
  {
    id: 'linked-list',
    title: 'Linked List',
    category: 'Pointer Chain',
    summary: 'Dynamic nodes linked by directional next pointers for O(1) head insertion, positional edits, and traversal.',
    accessComplexity: 'O(n) search',
    mutationComplexity: 'O(1) head insert',
    accentColor: 'cyan',
  },
  {
    id: 'trees',
    title: 'Trees & BST',
    category: 'Hierarchical Graph',
    summary: '3D Binary Tree and Binary Search Tree with insertion, deletion, search, and Inorder/Preorder/Postorder walks.',
    accessComplexity: 'O(log n) avg',
    mutationComplexity: 'O(log n) avg',
    accentColor: 'purple',
  },
  {
    id: 'sorting',
    title: 'Sorting Algorithms',
    category: 'Ordering & Divide-Conquer',
    summary: '3D height-mapped pillar comparisons for Bubble, Selection, Insertion, and recursive Merge Sort.',
    accessComplexity: 'O(n log n) Merge',
    mutationComplexity: 'O(n²) Quadratic',
    accentColor: 'blue',
  },
  {
    id: 'searching',
    title: 'Searching Algorithms',
    category: 'Lookup Strategies',
    summary: 'Visual comparison of O(n) Linear Search vs O(log n) Binary Search with live LOW, MID, and HIGH cursors.',
    accessComplexity: 'O(log n) Binary',
    mutationComplexity: 'O(n) Linear',
    accentColor: 'cyan',
  },
];

const NOTE_SEARCH_ENTRIES: SearchableEntry[] = NOTE_TOPICS.map((t) => ({
  id: `note-${t.id}`,
  moduleId: 'notes',
  title: `Notes · ${t.title}`,
  subtitle: `${t.category} · ${t.readingTimeMin} min read`,
  operation: t.id,
  keywords: [
    'notes',
    'theory',
    'guide',
    t.title.toLowerCase(),
    t.category.toLowerCase(),
    ...t.subtopics.map((s) => s.toLowerCase()),
  ],
}));

const JAVA_SEARCH_ENTRIES: SearchableEntry[] = [
  {
    id: 's-java-course-hub',
    moduleId: 'java-course',
    title: 'Java Full Course · Beginner to Advanced',
    subtitle: '25 modules · Interactive Playground · 150 problems · 375 MCQs · 7 projects',
    keywords: [
      'java',
      'jvm',
      'oop',
      'collections',
      'multithreading',
      'spring boot',
      'jdbc',
      'streams',
      'course',
      'playground',
    ],
  },
  ...JAVA_MODULES.map((m) => ({
    id: `java-mod-${m.id}`,
    moduleId: 'java-course' as ModuleId,
    title: `Java M${m.order} · ${m.title}`,
    subtitle: `${m.level} · ${m.estimatedMinutes} min read`,
    keywords: [
      'java',
      m.level,
      m.title.toLowerCase(),
      ...m.subtopics.map((s) => s.toLowerCase()),
    ],
  })),
];

const PYTHON_SEARCH_ENTRIES: SearchableEntry[] = [
  {
    id: 's-python-course-hub',
    moduleId: 'python-course',
    title: 'Python Full Course · Beginner to Advanced',
    subtitle: '30 modules · Live Python Sandbox · Practice · MCQs · 7 3D DSA Labs · 15 Projects · AI Tutor',
    keywords: [
      'python',
      'python3',
      'django',
      'flask',
      'fastapi',
      'pandas',
      'numpy',
      'asyncio',
      'decorators',
      'generators',
      'course',
      'playground',
    ],
  },
  ...PYTHON_MODULES.map((m) => ({
    id: `python-mod-${m.id}`,
    moduleId: 'python-course' as ModuleId,
    title: `Python M${m.order} · ${m.title}`,
    subtitle: `${m.level} · ${m.estimatedMinutes} min read`,
    keywords: [
      'python',
      m.level,
      m.title.toLowerCase(),
      ...m.subtopics.map((s) => s.toLowerCase()),
    ],
  })),
];

export const SEARCHABLE_CATALOG: SearchableEntry[] = [
  { id: 's-arr-create', moduleId: 'arrays', title: 'Array · Create & Index', subtitle: 'Custom array allocation', keywords: ['array', 'create', 'index', 'memory'] },
  { id: 's-arr-insert', moduleId: 'arrays', title: 'Array · Insert at Index', subtitle: 'Rightward shift O(n)', operation: 'insert', keywords: ['array', 'insert', 'shift'] },
  { id: 's-arr-delete', moduleId: 'arrays', title: 'Array · Delete at Index', subtitle: 'Leftward shift O(n)', operation: 'delete', keywords: ['array', 'delete', 'remove'] },
  { id: 's-arr-update', moduleId: 'arrays', title: 'Array · Update Index', subtitle: 'O(1) direct write', operation: 'update', keywords: ['array', 'update', 'modify'] },
  { id: 's-stk-push', moduleId: 'stack', title: 'Stack · Push / Pop / Peek', subtitle: 'LIFO TOP pointer', keywords: ['stack', 'push', 'pop', 'peek', 'lifo', 'top'] },
  { id: 's-que-enq', moduleId: 'queue', title: 'Queue · Enqueue / Dequeue', subtitle: 'FIFO FRONT & REAR', keywords: ['queue', 'enqueue', 'dequeue', 'fifo', 'front', 'rear'] },
  { id: 's-ll-ops', moduleId: 'linked-list', title: 'Linked List · Node Pointers', subtitle: 'Head/Tail/Position insert & delete', keywords: ['linked list', 'head', 'tail', 'node', 'pointer'] },
  { id: 's-tree-bst', moduleId: 'trees', title: 'Binary Search Tree (BST)', subtitle: 'Insert, Search, Delete', keywords: ['tree', 'bst', 'binary search tree', 'delete'] },
  { id: 's-tree-trav', moduleId: 'trees', title: 'Tree Traversals', subtitle: 'Inorder, Preorder, Postorder', keywords: ['inorder', 'preorder', 'postorder', 'traversal', 'tree'] },
  { id: 's-sort-bubble', moduleId: 'sorting', title: 'Bubble Sort', subtitle: 'Adjacent swaps O(n²)', operation: 'bubble', keywords: ['bubble', 'sort', 'sorting'] },
  { id: 's-sort-sel', moduleId: 'sorting', title: 'Selection Sort', subtitle: 'Minimum selection O(n²)', operation: 'selection', keywords: ['selection', 'sort'] },
  { id: 's-sort-ins', moduleId: 'sorting', title: 'Insertion Sort', subtitle: 'Sorted prefix O(n²)', operation: 'insertion', keywords: ['insertion', 'sort'] },
  { id: 's-sort-merge', moduleId: 'sorting', title: 'Merge Sort', subtitle: 'Divide & conquer O(n log n)', operation: 'merge', keywords: ['merge', 'sort', 'divide'] },
  { id: 's-srch-lin', moduleId: 'searching', title: 'Linear Search', subtitle: 'Sequential scan O(n)', operation: 'linear', keywords: ['linear', 'search'] },
  { id: 's-srch-bin', moduleId: 'searching', title: 'Binary Search', subtitle: 'Sorted halving O(log n)', operation: 'binary', keywords: ['binary', 'search', 'low', 'mid', 'high'] },
  ...NOTE_SEARCH_ENTRIES,
  {
    id: 's-placement-hub',
    moduleId: 'placement',
    title: 'Placement MCQs · 1,600 Practice Bank',
    subtitle: '16 topics · Company patterns · Mock tests · Daily 20',
    keywords: [
      'placement',
      'mcq',
      'quiz',
      'mock',
      'tcs',
      'infosys',
      'wipro',
      'accenture',
      'cognizant',
      'capgemini',
      'interview',
      'practice',
    ],
  },
  {
    id: 's-coding-problems',
    moduleId: 'problems',
    title: 'Coding Problems · LeetCode, GFG & CodeChef Sheet',
    subtitle: '128 company-tagged problems across 16 topics with Java & Python solutions',
    keywords: [
      'coding',
      'problems',
      'leetcode',
      'gfg',
      'geeksforgeeks',
      'codechef',
      'hackerrank',
      'codeforces',
      'interviewbit',
      'google',
      'amazon',
      'microsoft',
      'meta',
      'flipkart',
      'goldman sachs',
      'sheet',
      'company',
    ],
  },
  ...JAVA_SEARCH_ENTRIES,
  ...PYTHON_SEARCH_ENTRIES,
  {
    id: 's-ai-chatbot',
    moduleId: 'chatbot',
    title: 'AI Chatbot · Coding & Study Assistant',
    subtitle: 'Multi-turn streaming chat · DSA, Java, Python & Interview prep',
    keywords: ['chat', 'chatbot', 'ai', 'assistant', 'tutor', 'help', 'debug', 'ask'],
  },
  { id: 's-settings', moduleId: 'settings', title: 'Settings & Preferences', subtitle: 'Speed, 3D visuals, code language', keywords: ['settings', 'theme', 'speed', 'quality'] },
];
