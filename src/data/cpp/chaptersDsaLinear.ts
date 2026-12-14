import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_DSA_LINEAR: CppChapter[] = [
  {
    id: 'cpp-ch14-dsa-intro-complexity',
    order: 14,
    track: 'dsa-linear',
    title: 'DSA Foundations: Classification, ADTs & Asymptotic Analysis',
    shortTitle: 'DSA Intro & Complexity',
    estimatedMinutes: 20,
    sourceNote: 'Covers DSA.PDF Sections 1–4 (pp. 4–18)',
    definition:
      'A Data Structure is a systematic organization of data in memory enabling efficient access and modification, whereas an Algorithm is a finite step-by-step unambiguous procedure solving a well-defined computational task.',
    overview:
      'Learn the complete DSA taxonomy (Primitive vs Non-Primitive, Linear vs Non-Linear), ADT vs Data Structure, 6 fundamental operations, algorithm design paradigms, Priori vs Posteriori analysis, and Big-O, Omega, and Theta bounds.',
    subtopics: [
      'Primitive vs Non-Primitive, Linear vs Non-Linear',
      'ADT vs Data Structure',
      'Major DS Operations & Algorithm Approaches',
      'Priori vs Posteriori & Time/Space Complexity',
      'Asymptotic Notations (Big-O, Omega, Theta)',
    ],
    sections: [
      {
        id: 'taxonomy-adt',
        title: 'Classification of Data Structures & ADT Concept',
        definition:
          'An Abstract Data Type (ADT) specifies WHAT logical operations exist and what behavior is guaranteed (a mathematical blueprint), while a Data Structure specifies HOW those operations are physically stored and implemented in memory.',
        summary:
          'Primitive types (int, char, float, double, pointer) store atomic values; Non-Primitive types branch into Linear (Static Array; Dynamic Linked List, Stack, Queue) and Non-Linear (Tree, Graph).',
        paragraphs: [
          'Need for Data Structures (DSA.PDF): Modern software faces three realities—exponentially growing datasets (large-scale search across millions of records), finite processor speed under heavy loads, and thousands of concurrent web server requests requiring fast response.',
          'Core Advantages: Efficiency (right DS avoids slow linear scans), Reusability (write modular reusable structures), and Abstraction (callers use push/pop/search without coupling to pointer layout).',
          'Six Core DS Operations: Traversing (visit every item once), Insertion (add element), Deletion (remove element), Searching (locate match), Sorting (order keys), and Merging (combine two sorted lists of sizes M and N into M + N).',
        ],
        flow: {
          title: 'Data Structure Classification Hierarchy (DSA.PDF)',
          steps: [
            'Data Structures',
            'Primitive (int, char, float, double, pointer) | Non-Primitive',
            'Non-Primitive -> Linear (Array, Linked List, Stack, Queue)',
            'Non-Primitive -> Non-Linear (Trees, Graphs)',
          ],
        },
        table: {
          caption: 'Algorithm Approaches & Analysis Types (DSA.PDF)',
          headers: ['Concept', 'Definition / Purpose', 'Example'],
          rows: [
            ['Brute Force (Optimizing)', 'Enumerate possibilities to pick optimal solution', 'Exhaustive path search'],
            ['Brute Force (Sacrificing)', 'Stop as soon as any valid match is found', 'Linear search'],
            ['Divide & Conquer', 'Break into independent subproblems, solve & merge', 'Merge Sort, Quick Sort, Binary Search'],
            ['Greedy Approach', 'Choose locally optimal step toward global solution', 'Kruskal / Prim MST, Dijkstra'],
            ['Priori Analysis', 'Hardware-independent theoretical asymptotic analysis', 'Counting O(n log n) steps'],
            ['Posteriori Analysis', 'Empirical CPU & byte timing via benchmark execution', 'Profiling compiled binary'],
          ],
        },
      },
      {
        id: 'asymptotic',
        title: 'Time Complexity, Space Complexity & Asymptotic Notations',
        definition:
          'Space Complexity equals Auxiliary Space (extra workspace allocated by the algorithm) plus Input Size. Asymptotic notations capture how running time scales as input size n approaches infinity.',
        summary:
          'Big-O gives the worst-case upper bound, Omega gives the best-case lower bound, and Theta captures a tight sandwich bound when upper and lower growth rates match.',
        paragraphs: [
          'Big-O (O): f(n) <= c * g(n) for all n >= n0 (Upper Bound — worst-case guarantee).',
          'Omega (Ω): f(n) >= c * g(n) for all n >= n0 (Lower Bound — best-case floor).',
          'Theta (Θ): c1 * g(n) <= f(n) <= c2 * g(n) for all n >= n0 (Tight Bound — exact asymptotic growth rate).',
        ],
        table: {
          caption: 'Growth Hierarchy (Fastest to Slowest)',
          headers: ['Notation', 'Growth Class', 'Input n = 1,000 Operations Approx.'],
          rows: [
            ['O(1)', 'Constant', '1 op'],
            ['O(log n)', 'Logarithmic', '~10 ops'],
            ['O(n)', 'Linear', '1,000 ops'],
            ['O(n log n)', 'Linearithmic', '~10,000 ops'],
            ['O(n^2)', 'Quadratic', '1,000,000 ops'],
            ['O(2^n)', 'Exponential', 'Intractable beyond n ~ 30'],
          ],
        },
      },
    ],
    commonConfusions: [
      'Confusing Auxiliary Space (extra memory allocated) with Total Space Complexity (Auxiliary + Input Space).',
      'Thinking Big-O always means worst-case runtime—technically Big-O is just an upper bound notation applicable to any case, though commonly used to quote worst case.',
    ],
    mindsetRule:
      'Think ADT = Contract (What), Data Structure = Concrete Representation (How); drop constants and lower-order terms when analyzing scaling.',
    revisionBullets: [
      'Space Complexity = Auxiliary Space + Input Space.',
      'Big-O <= c*g(n), Omega >= c*g(n), Theta sandwiches between c1*g(n) and c2*g(n).',
      'Static linear DS = Array; Dynamic linear DS = Linked List, Stack, Queue.',
    ],
  },
  {
    id: 'cpp-ch15-arrays-address-math',
    order: 15,
    track: 'dsa-linear',
    title: '1D & 2D Arrays, Indexing Models & Byte Address Formulas',
    shortTitle: 'Arrays & Address Math',
    estimatedMinutes: 18,
    sourceNote: 'Covers DSA.PDF Section 7 & Salary Exercise (pp. 24–30, 94)',
    definition:
      'An array is a contiguous homogeneous memory block supporting O(1) random access via base-address offset arithmetic, while insertion and deletion in the middle require O(n) element shifts.',
    overview:
      'Master 0-based, 1-based, and arbitrary n-based indexing, 1D byte address calculation (including the exact PDF A[-10..+2] = 1017 derivation), pointer decay, and 2D Row-Major vs Column-Major mapping.',
    subtopics: [
      '0-Based, 1-Based & n-Based Indexing',
      '1D Byte Address Formula (BA + size * (k - lb))',
      '2D Arrays: Row-Major vs Column-Major Order',
      'PDF Program: Employee Salary Threshold Counter',
    ],
    sections: [
      {
        id: 'address-math',
        title: '1D & 2D Physical Memory Address Calculation',
        definition:
          'Because elements occupy identical contiguous slots, the memory address of element k computes in O(1) via Loc(A[k]) = Base_Address + Element_Size * (k - Lower_Bound).',
        summary:
          'Worked PDF Example: Given array A[-10..+2], Base Address = 999, Element Size = 2 bytes. Address of A[-1] = 999 + 2 * (-1 - (-10)) = 999 + 18 = 1017.',
        paragraphs: [
          'For 2D array A[m][n] (m rows, n columns, 0-based), RAM is still 1D linear memory!',
          'Row-Major Order (used natively by C and C++): Loc(A[i][j]) = BA + (i * n + j) * size.',
          'Column-Major Order (used in Fortran/MATLAB): Loc(A[i][j]) = BA + (j * m + i) * size.',
        ],
        table: {
          caption: 'Array Operations Time & Space Complexity (DSA.PDF)',
          headers: ['Operation', 'Average Case', 'Worst Case', 'Notes'],
          rows: [
            ['Random Access A[i]', 'O(1)', 'O(1)', 'Direct BA + i * size arithmetic'],
            ['Search (Unsorted)', 'O(n)', 'O(n)', 'Binary search reduces sorted array to O(log n)'],
            ['Insertion (Middle/Start)', 'O(n)', 'O(n)', 'Shifts right to open slot'],
            ['Deletion (Middle/Start)', 'O(n)', 'O(n)', 'Shifts left to close gap'],
            ['Space Complexity', 'O(n)', 'O(n)', 'Contiguous fixed allocation'],
          ],
        },
        codeSnippets: [
          {
            title: 'PDF Exercise: Count Employees Earning >= $3000 & Address Verification',
            code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    // 1D Byte Address formula from DSA.PDF
    int BA = 999, elemSize = 2, lb = -10, k = -1;
    int addr = BA + elemSize * (k - lb);
    cout << "Address of A[-1] in A[-10..+2] = " << addr << "\\n";

    // PDF Coding Question: Salaries >= 3000 vs < 3000
    vector<int> salaries = {2400, 3100, 4500, 1950, 3000, 2800};
    int atOrAbove = 0, below = 0;
    for (int s : salaries) {
        if (s >= 3000) atOrAbove++;
        else below++;
    }
    cout << "Salaries >= 3000: " << atOrAbove << ", < 3000: " << below << "\\n";
    return 0;
}`,
            output: `Address of A[-1] in A[-10..+2] = 1017
Salaries >= 3000: 3, < 3000: 3`,
          },
        ],
      },
    ],
    commonConfusions: [
      'When passing C-style int arr[] to a function, it decays to int*, losing array size—always pass size or use std::array / std::vector.',
      'Iterating column-by-column over a huge C++ 2D array causes cache misses because C++ stores matrices in Row-Major order.',
    ],
    mindsetRule:
      'Row-major means consecutive columns in a row sit side-by-side in RAM; traverse outer-row, inner-column for peak CPU cache speed.',
    revisionBullets: [
      '1D formula: BA + size * (k - lower_bound). Example: 999 + 2 * (-1 - (-10)) = 1017.',
      '2D Row-Major (C++): BA + (i * cols + j) * size; Column-Major: BA + (j * rows + i) * size.',
      'Arrays excel at O(1) index reads; Linked Lists excel at O(1) known-node insertion/deletion.',
    ],
  },
  {
    id: 'cpp-ch16-linked-lists',
    order: 16,
    track: 'dsa-linear',
    title: 'Linked Lists (Singly, Doubly, Circular & Templated C++ LinkedList<T>)',
    shortTitle: 'Linked Lists in C++',
    estimatedMinutes: 22,
    sourceNote: 'Covers DSA.PDF Section 8 & Templated C++ LinkedList<T> (pp. 31–36, 95–96)',
    definition:
      'A Linked List is a dynamic linear data structure composed of non-contiguous heap nodes linked sequentially by pointers, allowing O(1) insertion/deletion without shifting elements.',
    overview:
      'Examine why Linked Lists solve fixed-size array waste, compare Singly, Doubly, Circular, and Doubly Circular lists, implement reversals and Floyd cycle detection, and study the PDF C++ templated LinkedList<T>.',
    subtopics: [
      'Why Linked Lists Overcome Arrays',
      'Singly, Doubly, Circular & Doubly Circular Types',
      'Reversal & Floyd Fast-Slow Cycle Detection',
      'PDF Program: C++ Templated Doubly LinkedList<T>',
    ],
    sections: [
      {
        id: 'll-types',
        title: 'Linked List Variants & Complexity',
        definition:
          'Each Singly Node stores [data | next], while a Doubly Node stores [prev | data | next], allowing bidirectional traversal and O(1) node deletion without a prior pointer.',
        summary:
          'Circular lists connect tail->next = head, while Doubly Circular lists link both head->prev = tail and tail->next = head with zero NULL pointers.',
        paragraphs: [
          'Two drawbacks of arrays fixed by Linked Lists (DSA.PDF): arrays require compile-time/fixed contiguous sizes (wasting unused slots or hitting full limits) and incur O(n) shifting on middle inserts/deletes.',
          'Note the dual interview perspective (PDF Q10): Linked Lists are logically LINEAR (access/traversal sequence) yet physically NON-LINEAR / scattered across heap storage locations.',
        ],
        table: {
          caption: 'Array vs Linked List Comparison',
          headers: ['Metric', 'Dynamic/Static Array', 'Linked List'],
          rows: [
            ['Random Access', 'O(1)', 'O(n)'],
            ['Search', 'O(n) unsorted / O(log n) sorted', 'O(n)'],
            ['Insert / Delete (Front or Known Node)', 'O(n) shift', 'O(1) pointer rewire'],
            ['Extra Pointer Memory', '0 bytes', '1 pointer (Singly) / 2 pointers (Doubly) per node'],
          ],
        },
        codeSnippets: [
          {
            title: 'PDF Templated C++ Doubly LinkedList<T> + Floyd Cycle Check',
            code: `#include <iostream>
using namespace std;

template <typename T>
class Node {
public:
    T data;
    Node* prev = nullptr;
    Node* next = nullptr;
    explicit Node(T val) : data(val) {}
};

template <typename T>
class LinkedList {
    Node<T>* head = nullptr;
    Node<T>* tail = nullptr;
public:
    void append(T val) {
        auto* n = new Node<T>(val);
        if (!head) { head = tail = n; return; }
        tail->next = n;
        n->prev = tail;
        tail = n;
    }

    void prepend(T val) {
        auto* n = new Node<T>(val);
        if (!head) { head = tail = n; return; }
        n->next = head;
        head->prev = n;
        head = n;
    }

    void display() const {
        Node<T>* curr = head;
        while (curr) {
            cout << curr->data << (curr->next ? " <-> " : " -> NULL\\n");
            curr = curr->next;
        }
    }

    ~LinkedList() {
        while (head) {
            Node<T>* nxt = head->next;
            delete head;
            head = nxt;
        }
    }
};

int main() {
    LinkedList<int> list;
    list.append(20);
    list.append(30);
    list.prepend(10);
    list.display();
    return 0;
}`,
            output: `10 <-> 20 <-> 30 -> NULL`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Moving head directly instead of a temporary curr pointer loses the front of the list permanently (causing a memory leak).',
      'Dereferencing ptr->next without checking if (ptr != nullptr) triggers a segmentation fault.',
    ],
    mindsetRule:
      'Always wire newNode->next BEFORE mutating curr->next so you never orphan the remaining chain; check nullptr before dereferencing.',
    revisionBullets: [
      'Doubly Circular Linked Lists contain no NULL pointers when non-empty.',
      'Floyd two-pointer algorithm (slow 1 step, fast 2 steps) detects loops when fast == slow.',
      'Reversing a Singly List iteratively runs in O(n) time and O(1) space using prev/curr/next.',
    ],
  },
  {
    id: 'cpp-ch17-skip-lists',
    order: 17,
    track: 'dsa-linear',
    title: 'Skip Lists: Probabilistic Express Lanes & Worked PDF Trace',
    shortTitle: 'Skip Lists',
    estimatedMinutes: 17,
    sourceNote: 'Covers DSA.PDF Section 9 (pp. 37–41)',
    definition:
      'A Skip List is a layered probabilistic sorted linked list whose upper express levels skip exponentially fewer elements, achieving O(log n) average search, insertion, and deletion without tree rotations.',
    overview:
      'Understand why sorted singly linked lists get stuck at O(n) search, trace multi-level Skip List traversal and insertion from the PDF (6, 29, 22, 9, 17, 4), and analyze time/space bounds.',
    subtopics: [
      'Express Lane Hierarchy (L0 Base to L_max)',
      'Skip List Search Algorithm',
      'Randomized Level Promotion & PDF 6-Step Trace',
      'Time & Space Complexity vs Balanced BSTs',
    ],
    sections: [
      {
        id: 'skip-mechanics',
        title: 'Skip List Mechanics & Worked Insertion Trace',
        definition:
          'Every element belongs to base Level 0 (full sorted linked list), and each node independently flips a virtual coin to promote into higher express levels.',
        summary:
          'Searching starts at the top-left header, moves right while next->key <= target, and drops down one level whenever the next key exceeds target.',
        paragraphs: [
          'Worked Trace (DSA.PDF pp. 39–41): Suppose we insert keys with promoted heights 6(L1), 29(L1), 22(L4), 9(L3), 17(L1), and 4(L2). Even before reaching L0, searching for 17 leaps from Header -> 9(L3) -> 22? No (17 < 22, drop to L2) -> 9 -> 17 in just a few hops!',
          'Compared to AVL or Red-Black trees, Skip Lists avoid complex rotation rebalancing while remaining trivial to make lock-free or concurrent (used in Redis Sorted Sets and LevelDB MemTables).',
        ],
        table: {
          caption: 'Skip List Complexity Summary (DSA.PDF)',
          headers: ['Operation', 'Average Case', 'Worst Case'],
          rows: [
            ['Access / Search', 'O(log n)', 'O(n)'],
            ['Insertion', 'O(log n)', 'O(n)'],
            ['Deletion', 'O(log n)', 'O(n)'],
            ['Space Complexity', 'O(n log n)', 'O(n log n)'],
          ],
        },
        codeSnippets: [
          {
            title: 'Compact C++ Skip List Search & Insertion Skeleton',
            code: `#include <cstdlib>
#include <iostream>
#include <vector>
using namespace std;

struct SkipNode {
    int key;
    vector<SkipNode*> forward;
    SkipNode(int k, int level) : key(k), forward(level + 1, nullptr) {}
};

class SkipList {
    int maxLevel;
    int level = 0;
    SkipNode* header;

    int randomLevel() const {
        int lvl = 0;
        while ((rand() % 2 == 0) && lvl < maxLevel) lvl++;
        return lvl;
    }

public:
    explicit SkipList(int maxL = 4) : maxLevel(maxL) {
        header = new SkipNode(-1, maxLevel);
    }

    void insert(int key) {
        vector<SkipNode*> update(maxLevel + 1, nullptr);
        SkipNode* curr = header;
        for (int i = level; i >= 0; --i) {
            while (curr->forward[i] && curr->forward[i]->key < key)
                curr = curr->forward[i];
            update[i] = curr;
        }
        int newLvl = randomLevel();
        if (newLvl > level) {
            for (int i = level + 1; i <= newLvl; ++i) update[i] = header;
            level = newLvl;
        }
        auto* n = new SkipNode(key, newLvl);
        for (int i = 0; i <= newLvl; ++i) {
            n->forward[i] = update[i]->forward[i];
            update[i]->forward[i] = n;
        }
    }

    bool search(int key) const {
        SkipNode* curr = header;
        for (int i = level; i >= 0; --i) {
            while (curr->forward[i] && curr->forward[i]->key < key)
                curr = curr->forward[i];
        }
        curr = curr->forward[0];
        return curr && curr->key == key;
    }
};

int main() {
    srand(42);
    SkipList sl;
    for (int x : {6, 29, 22, 9, 17, 4}) sl.insert(x);
    cout << "Found 17? " << (sl.search(17) ? "Yes" : "No") << "\\n";
    cout << "Found 15? " << (sl.search(15) ? "Yes" : "No") << "\\n";
    return 0;
}`,
            output: `Found 17? Yes
Found 15? No`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Assuming Skip Lists use binary search on linked lists directly—plain binary search fails on linked lists because mid-jumps cost O(n); express pointers provide the O(log n) shortcuts.',
    ],
    mindsetRule:
      'Skip Lists trade O(n log n) probabilistic express pointers for O(log n) average search without complex tree rotations.',
    revisionBullets: [
      'Average Search/Insert/Delete: O(log n); Worst Case: O(n); Space: O(n log n).',
      'Go right while next <= key; drop down one level when next > key.',
      'Widely used in Redis Sorted Sets (ZSET) and LSM storage engines.',
    ],
  },
  {
    id: 'cpp-ch18-stacks-queues',
    order: 18,
    track: 'dsa-linear',
    title: 'Stacks (LIFO) & Queues (FIFO, Circular Ring Buffer & Priority)',
    shortTitle: 'Stacks & Queues',
    estimatedMinutes: 20,
    sourceNote: 'Covers DSA.PDF Sections 10–11 & Array Stack Program (pp. 42–48, 97–98)',
    definition:
      'A Stack enforces Last-In-First-Out (LIFO) insertion and removal at a single top end, while a Queue enforces First-In-First-Out (FIFO) insertion at rear and removal at front.',
    overview:
      'Implement array-based Stacks with overflow/underflow checks, explore expression notations (Infix, Prefix, Postfix), fix Linear Queue false overflow with Circular Queue modulo wraparound (rear + 1) % size, and implement Priority Queues.',
    subtopics: [
      'Stack Operations (push, pop, peek, isFull, isEmpty)',
      'Infix, Prefix & Postfix Expression Evaluation',
      'Linear Queue Limitation (False Overflow)',
      'Circular Queue Ring Buffer (idx + 1) % N',
    ],
    sections: [
      {
        id: 'stack-section',
        title: 'Stack LIFO & Real-World Applications',
        definition:
          'Starting at top = -1, pushing increments top and writes; popping reads and decrements top—yielding O(1) push, pop, and peek.',
        summary:
          'Attempting push when top == MAX - 1 causes Stack Overflow; popping when top == -1 triggers Stack Underflow.',
        paragraphs: [
          'Core Applications (DSA.PDF): Function Call Stack & Recursion, Graph Depth-First Search (DFS), Backtracking (e.g., 8-Queens), Browser Undo/Back history, and Balanced Parentheses validation.',
          'Postfix (Reverse Polish) & Prefix (Polish) notations eliminate parentheses completely because operator precedence and grouping are uniquely encoded by token order, allowing single-pass O(n) stack evaluation.',
        ],
      },
      {
        id: 'queue-circular',
        title: 'Linear Queue False Overflow & Circular Queue Fix',
        definition:
          'A Circular Queue wraps rear and front indices modulo capacity ((index + 1) % MAXSIZE) so freed front slots are immediately reused.',
        summary:
          'In a plain array Linear Queue, dequeuing items frees slots before front that remain unreachable once rear hits MAX - 1; Circular Queue solves this completely.',
        paragraphs: [
          'Full Condition (count tracking or 1-slot sentinel): ((rear + 1) % MAX == front). Empty Condition: (front == -1).',
          'Note: You can simulate a Priority Queue cleanly using two queues (or STL priority_queue) and implement a Queue using two Stacks in O(1) amortized time.',
        ],
        codeSnippets: [
          {
            title: 'PDF Array Stack + Circular Queue Implementation in C++',
            code: `#include <iostream>
using namespace std;

class ArrayStack {
    static constexpr int MAXSIZE = 8;
    int arr[MAXSIZE]{};
    int top = -1;
public:
    bool isEmpty() const { return top == -1; }
    bool isFull() const { return top == MAXSIZE - 1; }
    void push(int x) {
        if (!isFull()) arr[++top] = x;
    }
    int pop() { return !isEmpty() ? arr[top--] : -1; }
    int peek() const { return !isEmpty() ? arr[top] : -1; }
};

class CircularQueue {
    static constexpr int N = 5;
    int q[N]{};
    int front = -1, rear = -1;
public:
    bool isFull() const { return (rear + 1) % N == front; }
    bool isEmpty() const { return front == -1; }
    void enqueue(int x) {
        if (isFull()) return;
        if (isEmpty()) front = 0;
        rear = (rear + 1) % N;
        q[rear] = x;
    }
    int dequeue() {
        if (isEmpty()) return -1;
        int val = q[front];
        if (front == rear) front = rear = -1;
        else front = (front + 1) % N;
        return val;
    }
};

int main() {
    ArrayStack st;
    st.push(3); st.push(5); st.push(9);
    cout << "Stack top: " << st.peek() << ", pop: " << st.pop() << "\\n";

    CircularQueue cq;
    for (int v : {10, 20, 30, 40, 50}) cq.enqueue(v);
    cout << "Dequeue: " << cq.dequeue() << "\\n";
    cq.enqueue(60); // Reuses freed slot cleanly!
    cout << "Next dequeue: " << cq.dequeue() << "\\n";
    return 0;
}`,
            output: `Stack top: 9, pop: 9
Dequeue: 10
Next dequeue: 20`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Forgetting to reset both front = -1 and rear = -1 when the last remaining element is dequeued from a Circular Queue.',
      'Using % on negative decrements without adding + N first: always use (idx - 1 + N) % N when stepping backward.',
    ],
    mindsetRule:
      'Wrap indices with (idx + 1) % N in ring buffers, and verify empty/full states before reading top or front.',
    revisionBullets: [
      'Stack push/pop/peek and Circular Queue enqueue/dequeue all execute in O(1).',
      'Always call isEmpty() before peek/pop/dequeue to prevent underflow crashes.',
      'Postfix/Prefix eliminate ambiguity and parentheses during expression parsing.',
    ],
  },
];
