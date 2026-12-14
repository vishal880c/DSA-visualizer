import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_DSA_TREES_GRAPHS: CppChapter[] = [
  {
    id: 'cpp-ch19-trees-traversals',
    order: 19,
    track: 'dsa-trees-graphs',
    title: 'Trees: Terminology, Binary Tree Subtypes & Traversals',
    shortTitle: 'Trees & Traversals',
    estimatedMinutes: 20,
    sourceNote: 'Covers DSA.PDF Sections 12–13 (pp. 49–55)',
    definition:
      'A Tree is a connected, acyclic non-linear hierarchical data structure of N nodes connected by exactly N - 1 directed parent-to-child edges starting from a unique Root node.',
    overview:
      'Master every tree term (root, child, parent, sibling, leaf, ancestor, descendant, depth, height), Binary Tree subtypes (Full, Complete, Perfect, Balanced), and Inorder/Preorder/Postorder/Level-Order traversals.',
    subtopics: [
      'Tree Terminology, Depth vs Height & n - 1 Edges',
      'Full, Complete, Perfect & Balanced Binary Trees',
      'DFS Traversals: Inorder, Preorder, Postorder',
      'Level-Order (BFS) Queue Traversal',
    ],
    sections: [
      {
        id: 'terminology-types',
        title: 'Tree Properties & Binary Tree Classifications',
        definition:
          'Depth measures edges down from Root to node (Root depth = 0); Height measures longest edge path downward from node to any reachable Leaf (Leaf height = 0).',
        summary:
          'A Binary Tree restricts each node to at most 2 children, giving max 2^i nodes at level i and max 2^(h+1) - 1 total nodes at height h.',
        paragraphs: [
          'Core Applications (DSA.PDF): OS File Directory Hierarchies, Domain Name System (DNS), Compiler Syntax Trees, Binary Search Trees (O(log n) lookup), Tries (Dictionary Spell-check), and Heaps.',
        ],
        table: {
          caption: 'Binary Tree Classifications (DSA.PDF)',
          headers: ['Tree Type', 'Structural Rule', 'Key Mathematical Property'],
          rows: [
            ['Full / Strict / Proper', 'Every node has either 0 or 2 children', 'Min nodes = 2h + 1; Max nodes = 2^(h+1) - 1'],
            ['Complete Binary Tree', 'All levels filled except possibly last, filled left-to-right', 'Ideal array packing (Heap invariant)'],
            ['Perfect Binary Tree', 'All internal nodes have 2 children & all leaves share same depth', 'Exactly 2^(h+1) - 1 nodes'],
            ['Balanced Binary Tree', 'For every node: |height(L) - height(R)| <= 1', 'Guarantees O(log n) height'],
          ],
        },
      },
      {
        id: 'traversals',
        title: 'Inorder, Preorder, Postorder & Level-Order Traversals',
        definition:
          'Tree traversal defines a deterministic visit order over Root (N), Left Subtree (L), and Right Subtree (R).',
        summary:
          'Preorder = N-L-R (tree serialization/cloning); Inorder = L-N-R (yields sorted sequence on BST); Postorder = L-R-N (safe bottom-up deletion/freeing).',
        paragraphs: [
          'Level-order traversal visits level 0, 1, 2... horizontally using a FIFO std::queue.',
        ],
        codeSnippets: [
          {
            title: 'All 4 Binary Tree Traversals in C++',
            code: `#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int val;
    Node *left = nullptr, *right = nullptr;
    explicit Node(int v) : val(v) {}
};

void preorder(Node* r) { if (!r) return; cout << r->val << " "; preorder(r->left); preorder(r->right); }
void inorder(Node* r)  { if (!r) return; inorder(r->left); cout << r->val << " "; inorder(r->right); }
void postorder(Node* r){ if (!r) return; postorder(r->left); postorder(r->right); cout << r->val << " "; }

void levelOrder(Node* root) {
    if (!root) return;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front(); q.pop();
        cout << curr->val << " ";
        if (curr->left) q.push(curr->left);
        if (curr->right) q.push(curr->right);
    }
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2); root->right = new Node(3);
    root->left->left = new Node(4); root->left->right = new Node(5);
    cout << "Preorder: "; preorder(root); cout << "\\n";
    cout << "Inorder:  "; inorder(root);  cout << "\\n";
    cout << "Post:     "; postorder(root);cout << "\\n";
    cout << "Level:    "; levelOrder(root); cout << "\\n";
    return 0;
}`,
            output: `Preorder: 1 2 4 5 3 
Inorder:  4 2 5 1 3 
Post:     4 5 2 3 1 
Level:    1 2 3 4 5`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Height definitions sometimes count edges (leaf = 0) and other textbooks count nodes (leaf = 1); state your base convention explicitly in interviews.',
      'Deleting tree nodes in Preorder loses child pointers prematurely—free children first in Postorder.',
    ],
    mindsetRule:
      'Inorder on BST = Sorted; Postorder = Bottom-Up Cleanup; Queue = Level-by-Level BFS.',
    revisionBullets: [
      'A tree with N vertices always contains exactly N - 1 edges and zero cycles.',
      'Complete binary trees pack cleanly into 0-based arrays: children at 2i+1 and 2i+2.',
      'Preorder (NLR), Inorder (LNR), Postorder (LRN) all run in O(n) time and O(h) recursion stack space.',
    ],
  },
  {
    id: 'cpp-ch20-bst-avl',
    order: 20,
    track: 'dsa-trees-graphs',
    title: 'Binary Search Trees (BST) & Self-Balancing AVL Rotations',
    shortTitle: 'BST & AVL Trees',
    estimatedMinutes: 22,
    sourceNote: 'Covers DSA.PDF BST & AVL Sections (pp. 56–60)',
    definition:
      'A Binary Search Tree orders every node so all keys in its left subtree are strictly smaller and all keys in its right subtree are larger; an AVL Tree self-balances height using Balance Factors in {-1, 0, +1}.',
    overview:
      'Trace the PDF BST construction example (43, 10, 79, 90, 12, 54, 11, 9, 50), solve all 3 BST deletion cases, and master LL, RR, LR, and RL AVL tree rotations with complete C++ code.',
    subtopics: [
      'BST Property & PDF Insertion Sequence',
      'BST Deletion (Leaf, 1-Child, 2-Children Inorder Successor)',
      'AVL Balance Factor (h(L) - h(R))',
      'LL, RR, LR & RL Single/Double Rotations',
    ],
    sections: [
      {
        id: 'bst-core',
        title: 'BST Operations & Degenerate Skew Risk',
        definition:
          'When inserting {43, 10, 79, 90, 12, 54, 11, 9, 50}, 43 becomes root; smaller values route left (10 -> 9, 12 -> 11) and larger values route right (79 -> 54 -> 50, 90).',
        summary:
          'Balanced BST operations cost O(log n), but inserting already sorted keys turns an unbalanced BST into a skewed O(n) linked list.',
        paragraphs: [
          'Deleting a BST node with 2 children: locate its Inorder Successor (minimum key in its right subtree) OR Inorder Predecessor, copy its value into the target node, and recursively delete that leaf/single-child successor.',
        ],
      },
      {
        id: 'avl-rotations',
        title: 'AVL Self-Balancing Rotations (LL, RR, LR, RL)',
        definition:
          'Balance Factor BF(node) = height(left) - height(right). Any node with |BF| > 1 violates the AVL invariant and triggers an O(1) structural rotation.',
        summary:
          'Right-heavy imbalance (BF < -1) rotates Left (RR or RL); Left-heavy imbalance (BF > +1) rotates Right (LL or LR).',
        paragraphs: [
          'Why use AVL? AVL guarantees strict O(log n) worst-case Search, Insertion, and Deletion (faster lookups than Red-Black Trees at the cost of slightly more rotations on mutation).',
        ],
        table: {
          caption: 'AVL Imbalance & Rotation Lookup',
          headers: ['Case', 'Node BF', 'Inserted Subtree Direction', 'Rotation Applied'],
          rows: [
            ['LL', '> +1', 'Left child -> Left subtree', 'Single Right Rotation'],
            ['RR', '< -1', 'Right child -> Right subtree', 'Single Left Rotation'],
            ['LR', '> +1', 'Left child -> Right subtree', 'Left Rotate child, then Right Rotate node'],
            ['RL', '< -1', 'Right child -> Left subtree', 'Right Rotate child, then Left Rotate node'],
          ],
        },
        codeSnippets: [
          {
            title: 'Complete Self-Balancing C++ AVL Tree Insertion',
            code: `#include <algorithm>
#include <iostream>
using namespace std;

struct AVLNode {
    int key, height = 1;
    AVLNode *left = nullptr, *right = nullptr;
    explicit AVLNode(int k) : key(k) {}
};

int h(AVLNode* n) { return n ? n->height : 0; }
int bf(AVLNode* n) { return n ? h(n->left) - h(n->right) : 0; }

AVLNode* rightRotate(AVLNode* y) {
    AVLNode* x = y->left;
    AVLNode* t2 = x->right;
    x->right = y;
    y->left = t2;
    y->height = max(h(y->left), h(y->right)) + 1;
    x->height = max(h(x->left), h(x->right)) + 1;
    return x;
}

AVLNode* leftRotate(AVLNode* x) {
    AVLNode* y = x->right;
    AVLNode* t2 = y->left;
    y->left = x;
    x->right = t2;
    x->height = max(h(x->left), h(x->right)) + 1;
    y->height = max(h(y->left), h(y->right)) + 1;
    return y;
}

AVLNode* insertAVL(AVLNode* node, int key) {
    if (!node) return new AVLNode(key);
    if (key < node->key) node->left = insertAVL(node->left, key);
    else if (key > node->key) node->right = insertAVL(node->right, key);
    else return node;

    node->height = 1 + max(h(node->left), h(node->right));
    int b = bf(node);
    if (b > 1 && key < node->left->key) return rightRotate(node);             // LL
    if (b < -1 && key > node->right->key) return leftRotate(node);            // RR
    if (b > 1 && key > node->left->key) { node->left = leftRotate(node->left); return rightRotate(node); }  // LR
    if (b < -1 && key < node->right->key) { node->right = rightRotate(node->right); return leftRotate(node); } // RL
    return node;
}

int main() {
    AVLNode* root = nullptr;
    for (int k : {10, 20, 30, 40, 50, 25}) root = insertAVL(root, k);
    cout << "Balanced AVL Root: " << root->key << " (Height: " << root->height << ")\\n";
    return 0;
}`,
            output: `Balanced AVL Root: 30 (Height: 3)`,
          },
        ],
      },
    ],
    commonConfusions: [
      'A common BST bug only checks direct node->left < node < node->right rather than propagating valid (min, max) bounds down subtrees.',
      'Forgetting to update parent height AFTER rotation breaks subsequent balance factor checks.',
    ],
    mindsetRule:
      'Recompute height bottom-up, check |BF| <= 1, and remember LR/RL fix the child kink first before rotating the grandparent.',
    revisionBullets: [
      'BST sorted worst case = O(n) skew; AVL restores worst case = O(log n).',
      'AVL Balance Factor valid values: -1, 0, +1.',
      '2-child BST delete replaces target with smallest key in right subtree (Inorder Successor).',
    ],
  },
  {
    id: 'cpp-ch21-btrees-bplustrees',
    order: 21,
    track: 'dsa-trees-graphs',
    title: 'Disk-Optimized Multi-Way Trees: B-Tree & B+ Tree (Database Indexing)',
    shortTitle: 'B-Tree & B+ Tree',
    estimatedMinutes: 17,
    sourceNote: 'Covers DSA.PDF Sections on B-Tree & B+ Tree (pp. 61–63 & Interview Q20)',
    definition:
      'A B-Tree of order m is a self-balancing m-way search tree tailored for disk/SSD block storage where each node holds up to m - 1 sorted keys and m child pointers; a B+ Tree stores all record payloads exclusively in linked leaf nodes.',
    overview:
      'Understand why database engines (MySQL InnoDB, PostgreSQL) choose B+ Trees over binary trees to cut disk I/O seeks, trace median splits, and compare B-Tree vs B+ Tree.',
    subtopics: [
      'Disk Block I/O & Branching Factor m',
      'B-Tree Properties & Bottom-Up Median Splits',
      'B+ Tree Linked Leaves & Range Queries',
      'B-Tree vs B+ Tree Comparison',
    ],
    sections: [
      {
        id: 'btree-bplus',
        title: 'Why Databases Rely on B-Trees & B+ Trees',
        definition:
          'Binary trees require ~20–30 pointer hops (and disk page reads) for 10^6 keys, whereas a B+ Tree of order 500 covers 125 million keys in just 3 levels!',
        summary:
          'Every B-Tree node obeys: max m children, max m - 1 keys, min ceil(m/2) children (except root), and all leaves lie on the exact same bottom depth.',
        paragraphs: [
          'B-Tree Insertion: Always insert into a leaf node. If the leaf overflows (exceeds m - 1 keys), split it around the median key and promote that median key up to the parent (splitting upward toward the root if necessary).',
          'B+ Tree Enhancement (DSA.PDF p.62 & Interview Q20): Internal nodes hold ONLY routing keys (no bulky record data), maximizing fanout per 4KB/16KB disk page. All data pointers reside in leaves, and leaves form a doubly linked list—making SQL range queries (WHERE age BETWEEN 20 AND 30) blazing fast with zero backward tree climbing.',
        ],
        table: {
          caption: 'B-Tree vs B+ Tree in Database Systems',
          headers: ['Feature', 'B-Tree', 'B+ Tree'],
          rows: [
            ['Record Storage', 'Internal nodes AND leaf nodes', 'Leaf nodes ONLY'],
            ['Leaf Linkage', 'Leaves are independent', 'Leaves connected as sorted linked list'],
            ['Range Scans (BETWEEN)', 'Must jump up & down internal levels', 'Single sequential scan across leaf chain'],
            ['Point Search Uniformity', 'Can stop early at root/internal node', 'Equal path length (root to leaf) for every key'],
            ['Branching Fanout per Page', 'Lower (data takes up key slots)', 'Higher (internal nodes pack pure keys)'],
          ],
        },
        flow: {
          title: 'B+ Tree Disk Lookup Flow',
          steps: [
            'Root Page (Cached in RAM)',
            'Internal Index Pages (Pure Keys -> Max Fanout)',
            'Target Leaf Page (Record Pointers)',
            'Sequential Leaf <-> Leaf Scan for Range Queries',
          ],
        },
      },
    ],
    commonConfusions: [
      'Thinking "B" stands for Binary—B-Trees are multi-way (often branching 100s of children per node), not binary.',
      'Confusing whether internal B+ Tree nodes contain actual row payloads—they store routing keys only.',
    ],
    mindsetRule:
      'High fanout kills tree height -> fewer disk seeks; linked B+ leaves turn SQL range queries into sequential reads.',
    revisionBullets: [
      'Order m B-Tree: at most m children and m - 1 keys; all leaves sit at the same depth.',
      'B+ Tree stores all actual values/pointers in leaves connected via a linked list.',
      'Standard indexing backbone of MySQL InnoDB, PostgreSQL, SQLite, and NTFS/ext4 filesystems.',
    ],
  },
  {
    id: 'cpp-ch22-graphs-bfs-dfs-mst',
    order: 22,
    track: 'dsa-trees-graphs',
    title: 'Graphs, Representations, BFS, DFS & Minimum Spanning Trees',
    shortTitle: 'Graphs, BFS, DFS & MST',
    estimatedMinutes: 24,
    sourceNote: 'Covers DSA.PDF Sections 14–15 (pp. 63–71)',
    definition:
      'A Graph G = (V, E) is a non-linear network consisting of a set of vertices V (nodes) connected by directed or undirected edges E modeling arbitrary many-to-many relationships.',
    overview:
      'Master graph terminology (degree, complete n(n-1)/2, cycle, weighted, isolated), Adjacency Matrix vs Adjacency List in C++, BFS shortest unweighted path (PDF A -> B -> C -> E trace), DFS traversal, and Spanning Tree / MST fundamentals.',
    subtopics: [
      'Graph Terminology & Complete Graph Edges',
      'Adjacency Matrix vs Adjacency List',
      'BFS (Queue + Shortest Path A -> B -> C -> E)',
      'DFS (Stack / Recursion)',
      'Spanning Tree (V-1 edges) & MST Applications',
    ],
    sections: [
      {
        id: 'graph-rep',
        title: 'Graph Vocabulary & Memory Representations',
        definition:
          'An Adjacency Matrix uses an O(V^2) grid allowing O(1) edge checks, whereas an Adjacency List uses vector<vector<int>> occupying O(V + E) memory—ideal for sparse real-world graphs.',
        summary:
          'Undirected complete graph of n vertices has n(n - 1)/2 edges; an isolated vertex has degree 0; sum of adjacency list lengths in a digraph equals |E|.',
        paragraphs: [
          'BFS (Breadth-First Search) explores nodes layer-by-layer using a Queue and marks Ready -> Waiting -> Processed states. Because it inspects distance k before distance k + 1, BFS guarantees the minimum-edge path in unweighted graphs (e.g., PDF trace finding A -> B -> C -> E).',
          'DFS (Depth-First Search) dives deep along each branch before backtracking using a Stack (explicit or recursive call stack)—powering cycle detection, topological sorting, and connected components.',
          'Spanning Tree & MST (DSA.PDF p.71): A Spanning Tree connects all V vertices of an undirected connected graph using exactly V - 1 edges with NO cycles. A Minimum Spanning Tree (MST) minimizes total edge weight (unique if all edge weights are distinct), used heavily in fiber/road network design and clustering.',
        ],
        table: {
          caption: 'Adjacency Matrix vs Adjacency List',
          headers: ['Metric', 'Adjacency Matrix', 'Adjacency List (vector<vector<int>>)'],
          rows: [
            ['Space Complexity', 'O(V^2)', 'O(V + E)'],
            ['Check Edge (u, v)', 'O(1)', 'O(deg(u))'],
            ['Iterate All Neighbors of u', 'O(V)', 'O(deg(u))'],
            ['Best Graph Density', 'Dense graphs / small V', 'Sparse graphs (social, web, maps)'],
          ],
        },
        codeSnippets: [
          {
            title: 'C++ BFS Shortest Path & DFS Graph Traversal',
            code: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

void bfs(int start, const vector<vector<int>>& adj) {
    vector<bool> vis(adj.size(), false);
    queue<int> q;
    vis[start] = true;
    q.push(start);
    cout << "BFS: ";
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << u << " ";
        for (int v : adj[u]) {
            if (!vis[v]) { vis[v] = true; q.push(v); }
        }
    }
    cout << "\\n";
}

void dfsHelper(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
    vis[u] = true;
    cout << u << " ";
    for (int v : adj[u]) {
        if (!vis[v]) dfsHelper(v, adj, vis);
    }
}

int main() {
    vector<vector<int>> adj(5);
    auto addEdge = [&](int u, int v) { adj[u].push_back(v); adj[v].push_back(u); };
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(2, 4); addEdge(1, 2);

    bfs(0, adj);
    vector<bool> vis(5, false);
    cout << "DFS: ";
    dfsHelper(0, adj, vis);
    cout << "\\n";
    return 0;
}`,
            output: `BFS: 0 1 2 3 4 
DFS: 0 1 3 2 4`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Forgetting to mark visited WHEN pushing onto the BFS queue (instead of when popping) pushes duplicate vertices exponentially.',
      'Confusing a Tree (no cycles, connected) with a general Graph (can have cycles and disconnected components).',
    ],
    mindsetRule:
      'Mark visited immediately when enqueueing in BFS; use Queue for shortest unweighted hops and Stack/DFS for cycles & components.',
    revisionBullets: [
      'BFS (Queue) & DFS (Stack) both run in O(V + E) on an Adjacency List.',
      'Spanning tree on V nodes always has V - 1 edges and zero cycles.',
      'If all graph edge weights are distinct, its Minimum Spanning Tree (MST) is guaranteed unique.',
    ],
  },
];
