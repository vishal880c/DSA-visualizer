import type { CppSandboxPreset, CppTrackId } from '../../types/cpp';

export interface CppTrackMeta {
  id: CppTrackId;
  title: string;
  shortTitle: string;
  description: string;
  accentText: string;
  accentBorder: string;
}

export const CPP_TRACKS: CppTrackMeta[] = [
  {
    id: 'cpp-basics',
    title: 'Track 1 · C++ Foundations & Memory',
    shortTitle: 'C++ Foundations',
    description:
      'Compilation pipeline, primitive types, operators, control flow, functions, recursion, strings, pointers, references, smart pointers, and structs.',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBorder: 'border-indigo-500/35',
  },
  {
    id: 'cpp-oops',
    title: 'Track 2 · Object-Oriented Programming (OOPs)',
    shortTitle: 'OOPs in Detail',
    description:
      'Classes, objects, access specifiers, constructors, RAII & Rule of 5, encapsulation, pure virtual abstraction, inheritance & diamond problem, polymorphism (vtable), and templates.',
    accentText: 'text-violet-600 dark:text-violet-400',
    accentBorder: 'border-violet-500/35',
  },
  {
    id: 'cpp-stl',
    title: 'Track 3 · Modern C++ STL Mastery',
    shortTitle: 'STL Mastery',
    description:
      'Sequence containers, adapters (stack/queue/priority_queue), Red-Black Tree vs Hash maps/sets, iterators, lambdas, and <algorithm> essentials.',
    accentText: 'text-sky-600 dark:text-sky-400',
    accentBorder: 'border-sky-500/35',
  },
  {
    id: 'dsa-linear',
    title: 'Track 4 · DSA Core & Linear Structures',
    shortTitle: 'Linear DSA',
    description:
      'ADTs vs DS, Big-O/Omega/Theta, 1D/2D array byte address formulas, Singly/Doubly/Circular & templated C++ Linked Lists, Skip Lists, Stacks & Circular Queues.',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    accentBorder: 'border-cyan-500/35',
  },
  {
    id: 'dsa-trees-graphs',
    title: 'Track 5 · Trees, Balanced Indices & Graphs',
    shortTitle: 'Trees & Graphs',
    description:
      'Tree traversals, Binary Search Trees, AVL rotations, disk-backed B-Trees & B+ Trees, Graph representations, BFS, DFS & Minimum Spanning Trees.',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBorder: 'border-emerald-500/35',
  },
  {
    id: 'dsa-algo-prep',
    title: 'Track 6 · Searching & Sorting Algorithms',
    shortTitle: 'Search & Sort',
    description:
      'Linear & Binary Search derivations plus Bubble, Insertion, Selection, Bucket, Merge, Heap, and Quick Sort with C++17 implementations.',
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBorder: 'border-amber-500/35',
  },
];

export const CPP_TRACK_LABEL_MAP: Record<CppTrackId, string> = {
  'cpp-basics': 'C++ Foundations',
  'cpp-oops': 'OOPs Deep Dive',
  'cpp-stl': 'STL Mastery',
  'dsa-linear': 'Linear DSA',
  'dsa-trees-graphs': 'Trees & Graphs',
  'dsa-algo-prep': 'Search & Sort',
};

export const CPP_SANDBOX_PRESETS: CppSandboxPreset[] = [
  {
    id: 'cpp-preset-basics',
    label: 'Pointers, References & Smart Pointers',
    track: 'cpp-basics',
    stdin: '',
    code: `#include <iostream>
#include <memory>
using namespace std;

void addBonus(int& refSalary, int bonus) {
    refSalary += bonus;
}

int main() {
    int salary = 45000;
    int* ptr = &salary;
    cout << "Address: " << ptr << "\\n";
    cout << "Initial value via *ptr: " << *ptr << "\\n";

    addBonus(salary, 5000);
    cout << "After reference bonus: " << salary << "\\n";

    auto report = make_unique<string>("Annual Review Ready");
    cout << "unique_ptr value: " << *report << "\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-preset-oops-vtable',
    label: 'OOPs: Polymorphism, Virtual Destructor & Diamond Fix',
    track: 'cpp-oops',
    stdin: '',
    code: `#include <iostream>
#include <memory>
#include <vector>
using namespace std;

// Abstract Base Class (Pure Virtual Function)
class Shape {
public:
    virtual double area() const = 0;
    virtual string name() const = 0;
    virtual ~Shape() = default; // Crucial for polymorphic cleanup
};

class Circle final : public Shape {
    double r;
public:
    explicit Circle(double radius) : r(radius) {}
    double area() const override { return 3.14159 * r * r; }
    string name() const override { return "Circle"; }
};

class Rectangle final : public Shape {
    double w, h;
public:
    Rectangle(double width, double height) : w(width), h(height) {}
    double area() const override { return w * h; }
    string name() const override { return "Rectangle"; }
};

int main() {
    vector<unique_ptr<Shape>> canvas;
    canvas.push_back(make_unique<Circle>(5.0));
    canvas.push_back(make_unique<Rectangle>(4.0, 6.0));

    for (const auto& s : canvas) {
        cout << s->name() << " area = " << s->area() << "\\n";
    }
    return 0;
}`,
  },
  {
    id: 'cpp-preset-stl',
    label: 'STL: unordered_map + priority_queue + Lambda Sort',
    track: 'cpp-stl',
    stdin: '',
    code: `#include <algorithm>
#include <iostream>
#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<string> words = {"tree", "graph", "tree", "heap", "graph", "tree"};
    unordered_map<string, int> freq;
    for (const auto& w : words) freq[w]++;

    // Min-heap of pair<count, word>
    priority_queue<pair<int, string>, vector<pair<int, string>>, greater<>> minH;
    for (const auto& [word, count] : freq) {
        minH.push({count, word});
    }

    cout << "Frequency ascending:\\n";
    while (!minH.empty()) {
        auto [cnt, w] = minH.top();
        minH.pop();
        cout << "  " << w << ": " << cnt << "\\n";
    }
    return 0;
}`,
  },
  {
    id: 'cpp-preset-dll',
    label: 'DSA: Templated Doubly Linked List (PDF Program)',
    track: 'dsa-linear',
    stdin: '',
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
        if (!head) {
            head = tail = n;
            return;
        }
        tail->next = n;
        n->prev = tail;
        tail = n;
    }

    void printForward() const {
        Node<T>* curr = head;
        while (curr) {
            cout << curr->data << (curr->next ? " <-> " : " -> NULL\\n");
            curr = curr->next;
        }
    }

    ~LinkedList() {
        while (head) {
            Node<T>* nextNode = head->next;
            delete head;
            head = nextNode;
        }
    }
};

int main() {
    LinkedList<int> list;
    list.append(10);
    list.append(25);
    list.append(40);
    list.printForward();
    return 0;
}`,
  },
  {
    id: 'cpp-preset-bst',
    label: 'DSA: BST Insertion Sequence (43,10,79,90,12,54,11,9,50)',
    track: 'dsa-trees-graphs',
    stdin: '',
    code: `#include <iostream>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

TreeNode* insertBST(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);
    if (val < root->val) root->left = insertBST(root->left, val);
    else if (val > root->val) root->right = insertBST(root->right, val);
    return root;
}

void inorder(TreeNode* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->val << " ";
    inorder(root->right);
}

int main() {
    vector<int> seq = {43, 10, 79, 90, 12, 54, 11, 9, 50};
    TreeNode* root = nullptr;
    for (int x : seq) root = insertBST(root, x);
    cout << "Inorder (sorted BST): ";
    inorder(root);
    cout << "\\n";
    return 0;
}`,
  },
  {
    id: 'cpp-preset-heapsort',
    label: 'DSA: Heap Sort & Binary Search Trace',
    track: 'dsa-algo-prep',
    stdin: '',
    code: `#include <iostream>
#include <vector>
using namespace std;

void heapify(vector<int>& a, int n, int i) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    if (left < n && a[left] > a[largest]) largest = left;
    if (right < n && a[right] > a[largest]) largest = right;
    if (largest != i) {
        swap(a[i], a[largest]);
        heapify(a, n, largest);
    }
}

void heapSort(vector<int>& a) {
    int n = (int)a.size();
    for (int i = n / 2 - 1; i >= 0; --i) heapify(a, n, i);
    for (int i = n - 1; i > 0; --i) {
        swap(a[0], a[i]);
        heapify(a, i, 0);
    }
}

int binarySearch(const vector<int>& a, int key) {
    int low = 0, high = (int)a.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> arr = {23, 8, 19, 1, 29, 5, 13, 7, 20};
    heapSort(arr);
    cout << "Sorted: ";
    for (int x : arr) cout << x << " ";
    cout << "\\nIndex of 23: " << binarySearch(arr, 23) << "\\n";
    return 0;
}`,
  },
];
