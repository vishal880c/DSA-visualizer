import type { CppPracticeProblem } from '../../types/cpp';

export const CPP_PRACTICE_PROBLEMS: CppPracticeProblem[] = [
  {
    id: 'cpp-prac-01',
    chapterId: 'cpp-ch01-intro-pipeline',
    chapterOrder: 1,
    chapterTitle: 'Intro & Compilation',
    source: 'STL & Algorithms',
    difficulty: 'Beginner',
    title: 'Fast Input Sum Calculator',
    prompt: 'Enable fast I/O, read two integers from stdin, and print their sum and product separated by spaces.',
    hint: 'Use ios::sync_with_stdio(false); cin.tie(nullptr); and "\\n" instead of endl.',
    stdin: '12 8\n',
    starterCode: `#include <iostream>
using namespace std;

int main() {
    // Enable fast I/O and read a, b
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int a = 12, b = 8;
    if (cin >> a >> b) {}
    cout << (a + b) << " " << (a * b) << "\\n";
    return 0;
}`,
    expectedOutput: '20 96',
  },
  {
    id: 'cpp-prac-02',
    chapterId: 'cpp-ch02-types-operators',
    chapterOrder: 2,
    chapterTitle: 'Types & Operators',
    source: 'STL & Algorithms',
    difficulty: 'Beginner',
    title: 'Overflow-Safe Modular Product & Bit Parity',
    prompt: 'Given a = 100000 and b = 100000, compute (a * b) % 1000000007 safely using 64-bit math and check if 27 is odd via bitwise AND.',
    hint: 'Multiply by 1LL first so arithmetic widens before overflow occurs.',
    starterCode: `#include <iostream>
using namespace std;

int main() {
    constexpr long long MOD = 1000000007LL;
    int a = 100000, b = 100000, n = 27;
    // Print mod product and parity
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    constexpr long long MOD = 1000000007LL;
    int a = 100000, b = 100000, n = 27;
    long long ans = (1LL * a * b) % MOD;
    cout << ans << " " << ((n & 1) ? "Odd" : "Even") << "\\n";
    return 0;
}`,
    expectedOutput: '999999937 Odd',
  },
  {
    id: 'cpp-prac-03',
    chapterId: 'cpp-ch03-control-flow',
    chapterOrder: 3,
    chapterTitle: 'Control Flow & Loops',
    source: 'STL & Algorithms',
    difficulty: 'Beginner',
    title: 'In-Place Array Normalization via Reference Loop',
    prompt: 'Double every odd integer in {2, 3, 6, 9} using a range-based for loop with reference binding (int&) and print all elements.',
    hint: 'Use for (int& x : nums) to mutate elements directly inside the vector.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {2, 3, 6, 9};
    // Mutate odd values via reference loop
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {2, 3, 6, 9};
    for (int& x : nums) {
        if (x % 2 != 0) x *= 2;
    }
    for (int x : nums) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '2 6 6 18',
  },
  {
    id: 'cpp-prac-04',
    chapterId: 'cpp-ch04-functions-recursion',
    chapterOrder: 4,
    chapterTitle: 'Functions & Recursion',
    source: 'STL & Algorithms',
    difficulty: 'Beginner',
    title: 'Recursive Binary Exponentiation (O(log n))',
    prompt: 'Write a recursive function fastPow(base, exp) computing base^exp in O(log exp) steps and print 3^10.',
    hint: 'Compute half = fastPow(base, exp / 2); multiply by base if exp is odd.',
    starterCode: `#include <iostream>
using namespace std;

long long fastPow(long long base, long long exp) {
    // Implement recursive O(log exp) exponentiation
    return 0;
}

int main() {
    cout << fastPow(3, 10) << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

long long fastPow(long long base, long long exp) {
    if (exp == 0) return 1;
    long long half = fastPow(base, exp / 2);
    return (exp % 2 == 0) ? half * half : base * half * half;
}

int main() {
    cout << fastPow(3, 10) << "\\n";
    return 0;
}`,
    expectedOutput: '59049',
  },
  {
    id: 'cpp-prac-05',
    chapterId: 'cpp-ch05-arrays-strings',
    chapterOrder: 5,
    chapterTitle: 'Arrays & Strings',
    source: 'STL & Algorithms',
    difficulty: 'Beginner',
    title: 'Zero-Copy Anagram Check with string_view',
    prompt: 'Implement areAnagrams(string_view a, string_view b) using a fixed 26-letter frequency array.',
    hint: 'Increment counts for a and decrement for b; verify all 26 entries equal 0.',
    starterCode: `#include <array>
#include <iostream>
#include <string_view>
using namespace std;

bool areAnagrams(string_view a, string_view b) {
    // Implement O(n) anagram check
    return false;
}

int main() {
    cout << (areAnagrams("listen", "silent") ? "True" : "False") << "\\n";
    return 0;
}`,
    solutionCode: `#include <array>
#include <iostream>
#include <string_view>
using namespace std;

bool areAnagrams(string_view a, string_view b) {
    if (a.size() != b.size()) return false;
    array<int, 26> freq{};
    for (size_t i = 0; i < a.size(); ++i) {
        freq[a[i] - 'a']++;
        freq[b[i] - 'a']--;
    }
    for (int f : freq) if (f != 0) return false;
    return true;
}

int main() {
    cout << (areAnagrams("listen", "silent") ? "True" : "False") << "\\n";
    return 0;
}`,
    expectedOutput: 'True',
  },
  {
    id: 'cpp-prac-06',
    chapterId: 'cpp-ch06-pointers-references-memory',
    chapterOrder: 6,
    chapterTitle: 'Pointers & Smart Memory',
    source: 'OOPs Deep Dive',
    difficulty: 'Intermediate',
    title: 'Double Pointer Swap & Smart Pointer Struct',
    prompt: 'Use double pointer modification or pointer swap alongside std::unique_ptr<Employee> to print updated employee salary cleanly.',
    hint: 'Allocate Employee with make_unique<Employee>(Employee{101, 45000}) and update via arrow operator ->.',
    starterCode: `#include <iostream>
#include <memory>
using namespace std;

struct Employee { int id; int salary; };

int main() {
    // Create unique_ptr<Employee> and add 5000 raise
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <memory>
using namespace std;

struct Employee { int id; int salary; };

int main() {
    auto emp = make_unique<Employee>(Employee{101, 45000});
    emp->salary += 5000;
    cout << "ID " << emp->id << ": " << emp->salary << "\\n";
    return 0;
}`,
    expectedOutput: 'ID 101: 50000',
  },
  {
    id: 'cpp-prac-07',
    chapterId: 'cpp-ch07-classes-objects',
    chapterOrder: 7,
    chapterTitle: 'Classes & Objects',
    source: 'OOPs Deep Dive',
    difficulty: 'Intermediate',
    title: 'Fluent Counter Class with static & friend Auditor',
    prompt: 'Build a Wallet class supporting chained add(amt).add(amt), static instance count, and a friend printBalance() function.',
    hint: 'Return *this (Wallet&) from add() so chained calls modify the same object.',
    starterCode: `#include <iostream>
using namespace std;

class Wallet {
    int balance = 0;
    static int created;
public:
    Wallet() { created++; }
    // Add fluent add() and static getCount() + friend inspector
};
int Wallet::created = 0;

int main() {
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

class Wallet {
    int balance = 0;
    static int created;
public:
    Wallet() { created++; }
    Wallet& add(int amt) { balance += amt; return *this; }
    static int getCount() { return created; }
    friend void inspect(const Wallet& w);
};
int Wallet::created = 0;

void inspect(const Wallet& w) {
    cout << "Balance=" << w.balance << ", Wallets=" << Wallet::getCount() << "\\n";
}

int main() {
    Wallet w;
    w.add(100).add(250);
    inspect(w);
    return 0;
}`,
    expectedOutput: 'Balance=350, Wallets=1',
  },
  {
    id: 'cpp-prac-08',
    chapterId: 'cpp-ch08-constructors-raii',
    chapterOrder: 8,
    chapterTitle: 'Constructors & RAII',
    source: 'OOPs Deep Dive',
    difficulty: 'Advanced',
    title: 'Deep Copy Constructor Eliminating Double Free',
    prompt: 'Implement a class DynamicBox wrapping a raw int* buffer with a Deep Copy constructor and destructor so mutating copy b never alters original a.',
    hint: 'Allocate fresh memory new int(*other.ptr) inside Box(const Box& other).',
    starterCode: `#include <iostream>
using namespace std;

class DynamicBox {
public:
    int* val;
    explicit DynamicBox(int x) : val(new int(x)) {}
    // Implement deep copy constructor and destructor
};

int main() {
    DynamicBox a(10);
    DynamicBox b = a;
    *b.val = 99;
    cout << *a.val << " " << *b.val << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

class DynamicBox {
public:
    int* val;
    explicit DynamicBox(int x) : val(new int(x)) {}
    DynamicBox(const DynamicBox& other) : val(new int(*other.val)) {}
    ~DynamicBox() { delete val; }
};

int main() {
    DynamicBox a(10);
    DynamicBox b = a;
    *b.val = 99;
    cout << *a.val << " " << *b.val << "\\n";
    return 0;
}`,
    expectedOutput: '10 99',
  },
  {
    id: 'cpp-prac-09',
    chapterId: 'cpp-ch09-encapsulation-abstraction',
    chapterOrder: 9,
    chapterTitle: 'Encapsulation & Abstraction',
    source: 'OOPs Deep Dive',
    difficulty: 'Intermediate',
    title: 'Pure Virtual Logger Abstraction',
    prompt: 'Create an abstract class Logger with pure virtual void log(const string&) = 0 and a concrete ConsoleLogger implementing it.',
    hint: 'Include virtual ~Logger() = default; on the abstract interface.',
    starterCode: `#include <iostream>
#include <memory>
#include <string>
using namespace std;

class Logger {
public:
    virtual void log(const string& msg) = 0;
    virtual ~Logger() = default;
};

int main() {
    // Instantiate ConsoleLogger via unique_ptr<Logger>
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <memory>
#include <string>
using namespace std;

class Logger {
public:
    virtual void log(const string& msg) = 0;
    virtual ~Logger() = default;
};

class ConsoleLogger : public Logger {
public:
    void log(const string& msg) override { cout << "[LOG] " << msg << "\\n"; }
};

int main() {
    unique_ptr<Logger> logger = make_unique<ConsoleLogger>();
    logger->log("System initialized");
    return 0;
}`,
    expectedOutput: '[LOG] System initialized',
  },
  {
    id: 'cpp-prac-10',
    chapterId: 'cpp-ch10-inheritance-diamond',
    chapterOrder: 10,
    chapterTitle: 'Inheritance & Diamond',
    source: 'OOPs Deep Dive',
    difficulty: 'Intermediate',
    title: 'Resolve Diamond Ambiguity with virtual Inheritance',
    prompt: 'Model Base -> Left, Base -> Right, and Final inheriting both Left and Right using virtual inheritance so finalObj.id accesses a single shared Base::id.',
    hint: 'Inherit virtual public Base in both intermediate classes and initialize Base(val) in Final constructor.',
    starterCode: `#include <iostream>
using namespace std;

class Base {
public:
    int id;
    explicit Base(int x = 0) : id(x) {}
};

// Fix Left, Right, and Final classes to eliminate duplicate Base subobject
int main() {
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

class Base {
public:
    int id;
    explicit Base(int x = 0) : id(x) {}
};

class Left : virtual public Base {};
class Right : virtual public Base {};
class Final : public Left, public Right {
public:
    explicit Final(int x) : Base(x) {}
};

int main() {
    Final f(404);
    cout << f.id << "\\n";
    return 0;
}`,
    expectedOutput: '404',
  },
  {
    id: 'cpp-prac-11',
    chapterId: 'cpp-ch11-polymorphism-templates',
    chapterOrder: 11,
    chapterTitle: 'Polymorphism & Templates',
    source: 'OOPs Deep Dive',
    difficulty: 'Intermediate',
    title: 'Complex Number Operator+ & Template Max',
    prompt: 'Overload operator+ on Complex(real, imag) and write a template function pickMax<T>(a, b).',
    hint: 'Declare Complex operator+(const Complex& other) const.',
    starterCode: `#include <iostream>
using namespace std;

struct Complex {
    int r, i;
    // Overload operator+
};

int main() {
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

struct Complex {
    int r, i;
    Complex operator+(const Complex& o) const { return {r + o.r, i + o.i}; }
};

template <typename T>
T pickMax(T a, T b) { return (a > b) ? a : b; }

int main() {
    Complex c = Complex{2, 3} + Complex{4, 5};
    cout << c.r << "+" << c.i << "i | max=" << pickMax(14, 29) << "\\n";
    return 0;
}`,
    expectedOutput: '6+8i | max=29',
  },
  {
    id: 'cpp-prac-12',
    chapterId: 'cpp-ch12-stl-containers',
    chapterOrder: 12,
    chapterTitle: 'STL Containers',
    source: 'STL & Algorithms',
    difficulty: 'Intermediate',
    title: 'Top-K Frequent Numbers via unordered_map & Min-Heap',
    prompt: 'Count frequencies in {1,1,1,2,2,3} using unordered_map and extract elements sorted by frequency using a priority_queue.',
    hint: 'Push {freq, val} pairs into priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>>.',
    starterCode: `#include <iostream>
#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 1, 1, 2, 2, 3};
    // Build freq map and extract in ascending frequency order
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {1, 1, 1, 2, 2, 3};
    unordered_map<int, int> freq;
    for (int x : nums) freq[x]++;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    for (auto [val, cnt] : freq) pq.push({cnt, val});
    while (!pq.empty()) {
        cout << pq.top().second << "(" << pq.top().first << ") ";
        pq.pop();
    }
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '3(1) 2(2) 1(3)',
  },
  {
    id: 'cpp-prac-13',
    chapterId: 'cpp-ch13-stl-algorithms-lambdas',
    chapterOrder: 13,
    chapterTitle: 'Algorithms & Lambdas',
    source: 'STL & Algorithms',
    difficulty: 'Intermediate',
    title: 'Sort Pairs by Second Field Descending + Tie-Break Ascending',
    prompt: 'Sort {{1, 50}, {3, 80}, {2, 80}} descending by score, breaking ties ascending by ID using a lambda comparator.',
    hint: 'if (a.second != b.second) return a.second > b.second; return a.first < b.first;',
    starterCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<pair<int, int>> v = {{1, 50}, {3, 80}, {2, 80}};
    // Sort and print (id:score)
    return 0;
}`,
    solutionCode: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<pair<int, int>> v = {{1, 50}, {3, 80}, {2, 80}};
    sort(v.begin(), v.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second > b.second;
        return a.first < b.first;
    });
    for (auto [id, sc] : v) cout << id << ":" << sc << " ";
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '2:80 3:80 1:50',
  },
  {
    id: 'cpp-prac-14',
    chapterId: 'cpp-ch14-dsa-intro-complexity',
    chapterOrder: 14,
    chapterTitle: 'DSA Intro & Complexity',
    source: 'PDF DSA & C++',
    difficulty: 'Beginner',
    title: 'Merge Two Sorted Lists of Sizes M & N into M + N',
    prompt: 'Implement the Merge operation (DSA.PDF p.9) combining {2, 5, 9} and {1, 6, 8, 12} into one sorted vector in O(M + N).',
    hint: 'Maintain two read indices i and j and push the smaller front element at each step.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {2, 5, 9}, b = {1, 6, 8, 12};
    // Merge into sorted result in O(M + N)
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {2, 5, 9}, b = {1, 6, 8, 12}, res;
    size_t i = 0, j = 0;
    while (i < a.size() && j < b.size())
        res.push_back(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.size()) res.push_back(a[i++]);
    while (j < b.size()) res.push_back(b[j++]);
    for (int x : res) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '1 2 5 6 8 9 12',
  },
  {
    id: 'cpp-prac-15',
    chapterId: 'cpp-ch15-arrays-address-math',
    chapterOrder: 15,
    chapterTitle: 'Arrays & Address Math',
    source: 'PDF DSA & C++',
    difficulty: 'Beginner',
    title: 'PDF Coding Q1: Employee Salary Counter (< 3000 vs >= 3000)',
    prompt: 'Count how many employee salaries are >= 3000 and how many are < 3000 for {2800, 3200, 1500, 4100, 3000} (DSA.PDF p.94).',
    hint: 'Iterate through salaries and increment separate counters for >= 3000 and < 3000.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> sal = {2800, 3200, 1500, 4100, 3000};
    // Print count >= 3000 and count < 3000
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> sal = {2800, 3200, 1500, 4100, 3000};
    int hi = 0, lo = 0;
    for (int s : sal) (s >= 3000 ? hi : lo)++;
    cout << ">=3000: " << hi << ", <3000: " << lo << "\\n";
    return 0;
}`,
    expectedOutput: '>=3000: 3, <3000: 2',
  },
  {
    id: 'cpp-prac-16',
    chapterId: 'cpp-ch16-linked-lists',
    chapterOrder: 16,
    chapterTitle: 'Linked Lists in C++',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'PDF Coding Q2: Iterative Singly Linked List Reversal',
    prompt: 'Build linked list 10 -> 20 -> 30 -> 40, reverse pointers iteratively in O(n) time / O(1) space, and print the reversed sequence.',
    hint: 'Track three pointers: prev = nullptr, curr = head, next = curr->next.',
    starterCode: `#include <iostream>
using namespace std;

struct Node { int val; Node* next = nullptr; explicit Node(int v) : val(v) {} };

Node* reverseList(Node* head) {
    // Flip pointers in O(1) auxiliary space
    return head;
}

int main() {
    Node* h = new Node(10);
    h->next = new Node(20);
    h->next->next = new Node(30);
    h->next->next->next = new Node(40);
    h = reverseList(h);
    for (Node* c = h; c; c = c->next) cout << c->val << " ";
    cout << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

struct Node { int val; Node* next = nullptr; explicit Node(int v) : val(v) {} };

Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}

int main() {
    Node* h = new Node(10);
    h->next = new Node(20);
    h->next->next = new Node(30);
    h->next->next->next = new Node(40);
    h = reverseList(h);
    for (Node* c = h; c; c = c->next) cout << c->val << " ";
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '40 30 20 10',
  },
  {
    id: 'cpp-prac-17',
    chapterId: 'cpp-ch17-skip-lists',
    chapterOrder: 17,
    chapterTitle: 'Skip Lists',
    source: 'PDF DSA & C++',
    difficulty: 'Advanced',
    title: 'Deterministic 2-Level Express Skip Search',
    prompt: 'Construct a sorted linked list {4, 6, 9, 17, 22, 29} with an express skip lane over {4, 9, 22} and count steps to locate 17.',
    hint: 'Scan express lane until next->key > 17, then drop to base lane to finish scanning.',
    starterCode: `#include <iostream>
using namespace std;

struct SkipNode {
    int key;
    SkipNode *base = nullptr, *express = nullptr;
    explicit SkipNode(int k) : key(k) {}
};

int main() {
    // Wire base & express lanes for {4, 6, 9, 17, 22, 29} and search 17
    return 0;
}`,
    solutionCode: `#include <iostream>
using namespace std;

struct SkipNode {
    int key;
    SkipNode *base = nullptr, *express = nullptr;
    explicit SkipNode(int k) : key(k) {}
};

int main() {
    auto *n4 = new SkipNode(4), *n6 = new SkipNode(6), *n9 = new SkipNode(9);
    auto *n17 = new SkipNode(17), *n22 = new SkipNode(22), *n29 = new SkipNode(29);
    n4->base = n6; n6->base = n9; n9->base = n17; n17->base = n22; n22->base = n29;
    n4->express = n9; n9->express = n22;

    SkipNode* curr = n4;
    int hops = 0, target = 17;
    while (curr->express && curr->express->key <= target) { curr = curr->express; hops++; }
    while (curr && curr->key < target) { curr = curr->base; hops++; }
    cout << "Found=" << (curr && curr->key == target ? curr->key : -1) << " Hops=" << hops << "\\n";
    return 0;
}`,
    expectedOutput: 'Found=17 Hops=2',
  },
  {
    id: 'cpp-prac-18',
    chapterId: 'cpp-ch18-stacks-queues',
    chapterOrder: 18,
    chapterTitle: 'Stacks & Queues',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'PDF Coding Q3: Balanced Parentheses & Array Stack',
    prompt: 'Validate whether "{[()]}" and "{[(])}" are balanced parentheses using a LIFO Stack.',
    hint: 'Push opening brackets; on closing bracket verify !st.empty() and matching opener at st.top().',
    starterCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isBalanced(const string& s) {
    // Validate matching brackets using std::stack
    return false;
}

int main() {
    cout << isBalanced("{[()]}") << " " << isBalanced("{[(])}") << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isBalanced(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') st.push(c);
        else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == '}' && t != '{') || (c == ']' && t != '['))
                return false;
        }
    }
    return st.empty();
}

int main() {
    cout << isBalanced("{[()]}") << " " << isBalanced("{[(])}") << "\\n";
    return 0;
}`,
    expectedOutput: '1 0',
  },
  {
    id: 'cpp-prac-19',
    chapterId: 'cpp-ch19-trees-traversals',
    chapterOrder: 19,
    chapterTitle: 'Trees & Traversals',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'Binary Tree Maximum Depth & Level-Order Print',
    prompt: 'Compute maximum height of binary tree 1 -> (2 -> (4, 5), 3) and print nodes level by level.',
    hint: 'maxHeight(root) = 1 + max(maxHeight(root->left), maxHeight(root->right)) when non-null.',
    starterCode: `#include <algorithm>
#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left = nullptr, *right = nullptr; explicit TreeNode(int v) : val(v) {} };

int maxDepth(TreeNode* root) {
    return 0;
}

int main() {
    TreeNode* r = new TreeNode(1);
    r->left = new TreeNode(2); r->right = new TreeNode(3);
    r->left->left = new TreeNode(4); r->left->right = new TreeNode(5);
    cout << "Depth(nodes)=" << maxDepth(r) << "\\n";
    return 0;
}`,
    solutionCode: `#include <algorithm>
#include <iostream>
using namespace std;

struct TreeNode { int val; TreeNode *left = nullptr, *right = nullptr; explicit TreeNode(int v) : val(v) {} };

int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}

int main() {
    TreeNode* r = new TreeNode(1);
    r->left = new TreeNode(2); r->right = new TreeNode(3);
    r->left->left = new TreeNode(4); r->left->right = new TreeNode(5);
    cout << "Depth(nodes)=" << maxDepth(r) << "\\n";
    return 0;
}`,
    expectedOutput: 'Depth(nodes)=3',
  },
  {
    id: 'cpp-prac-20',
    chapterId: 'cpp-ch20-bst-avl',
    chapterOrder: 20,
    chapterTitle: 'BST & AVL Trees',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'BST Range Validation & PDF Sequence Builder',
    prompt: 'Insert {43, 10, 79, 90, 12, 54, 11, 9, 50} into a BST and write validateBST(root, minBound, maxBound).',
    hint: 'Pass strict open ranges (LLONG_MIN, LLONG_MAX) down left (min, root->val) and right (root->val, max).',
    starterCode: `#include <climits>
#include <iostream>
using namespace std;

struct BSTNode { int val; BSTNode *left = nullptr, *right = nullptr; explicit BSTNode(int v) : val(v) {} };

BSTNode* insert(BSTNode* r, int v) {
    if (!r) return new BSTNode(v);
    if (v < r->val) r->left = insert(r->left, v);
    else if (v > r->val) r->right = insert(r->right, v);
    return r;
}

int main() {
    // Insert PDF sequence and validate BST invariant
    return 0;
}`,
    solutionCode: `#include <climits>
#include <iostream>
using namespace std;

struct BSTNode { int val; BSTNode *left = nullptr, *right = nullptr; explicit BSTNode(int v) : val(v) {} };

BSTNode* insert(BSTNode* r, int v) {
    if (!r) return new BSTNode(v);
    if (v < r->val) r->left = insert(r->left, v);
    else if (v > r->val) r->right = insert(r->right, v);
    return r;
}

bool validBST(BSTNode* r, long long lo, long long hi) {
    if (!r) return true;
    if (r->val <= lo || r->val >= hi) return false;
    return validBST(r->left, lo, r->val) && validBST(r->right, r->val, hi);
}

int main() {
    BSTNode* root = nullptr;
    for (int x : {43, 10, 79, 90, 12, 54, 11, 9, 50}) root = insert(root, x);
    cout << "Valid BST? " << (validBST(root, LLONG_MIN, LLONG_MAX) ? "Yes" : "No") << "\\n";
    return 0;
}`,
    expectedOutput: 'Valid BST? Yes',
  },
  {
    id: 'cpp-prac-21',
    chapterId: 'cpp-ch21-btrees-bplustrees',
    chapterOrder: 21,
    chapterTitle: 'B-Tree & B+ Tree',
    source: 'PDF DSA & C++',
    difficulty: 'Advanced',
    title: 'Simulate B-Tree Leaf Sorted Split at Overflow',
    prompt: 'Given order m = 4 (max 3 keys per node) and overflowing sorted leaf {10, 20, 30, 40}, split around median index 1 -> promote 20 and display left/right halves.',
    hint: 'Compute mid = keys.size() / 2 - 1 or keys.size() / 2 depending on convention, promote keys[mid], and split slices.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> leaf = {10, 20, 30, 40};
    // Simulate median promotion split
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> leaf = {10, 20, 30, 40};
    int mid = (int)leaf.size() / 2;
    cout << "Promote: " << leaf[mid] << "\\nLeft:";
    for (int i = 0; i < mid; ++i) cout << " " << leaf[i];
    cout << "\\nRight:";
    for (int i = mid + 1; i < (int)leaf.size(); ++i) cout << " " << leaf[i];
    cout << "\\n";
    return 0;
}`,
    expectedOutput: `Promote: 30
Left: 10 20
Right: 40`,
  },
  {
    id: 'cpp-prac-22',
    chapterId: 'cpp-ch22-graphs-bfs-dfs-mst',
    chapterOrder: 22,
    chapterTitle: 'Graphs, BFS, DFS & MST',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'BFS Minimum Distance & Edge Count in Unweighted Graph',
    prompt: 'Compute shortest unweighted edge distance from vertex A (0) to E (4) across edges (0-1, 0-3, 1-2, 2-4, 3-4) using BFS.',
    hint: 'Initialize dist(5, -1), dist[0] = 0, push 0 into queue, and set dist[v] = dist[u] + 1 when unvisited.',
    starterCode: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<vector<int>> adj = {{1, 3}, {0, 2}, {1, 4}, {0, 4}, {2, 3}};
    // Run BFS from 0 to 4 and print min edges
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<vector<int>> adj = {{1, 3}, {0, 2}, {1, 4}, {0, 4}, {2, 3}};
    vector<int> dist(5, -1);
    queue<int> q;
    dist[0] = 0; q.push(0);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
        }
    }
    cout << "Min edges 0->4 = " << dist[4] << "\\n";
    return 0;
}`,
    expectedOutput: 'Min edges 0->4 = 2',
  },
  {
    id: 'cpp-prac-23',
    chapterId: 'cpp-ch23-searching-algorithms',
    chapterOrder: 23,
    chapterTitle: 'Searching Algorithms',
    source: 'PDF DSA & C++',
    difficulty: 'Beginner',
    title: 'Lower-Bound Binary Search (First Occurrence)',
    prompt: 'Given sorted duplicates {2, 4, 4, 4, 9, 12}, find the FIRST index of 4 in O(log n) without linear scanning.',
    hint: 'When a[mid] == target, record ans = mid and keep searching left via high = mid - 1.',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& a, int key) {
    return -1;
}

int main() {
    vector<int> a = {2, 4, 4, 4, 9, 12};
    cout << "First index of 4: " << firstOccurrence(a, 4) << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& a, int key) {
    int lo = 0, hi = (int)a.size() - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= key) {
            if (a[mid] == key) ans = mid;
            hi = mid - 1;
        } else lo = mid + 1;
    }
    return ans;
}

int main() {
    vector<int> a = {2, 4, 4, 4, 9, 12};
    cout << "First index of 4: " << firstOccurrence(a, 4) << "\\n";
    return 0;
}`,
    expectedOutput: 'First index of 4: 1',
  },
  {
    id: 'cpp-prac-24',
    chapterId: 'cpp-ch24-sorting-algorithms',
    chapterOrder: 24,
    chapterTitle: 'Sorting Algorithms',
    source: 'PDF DSA & C++',
    difficulty: 'Intermediate',
    title: 'Implement Heap Sort In-Place (O(1) Space)',
    prompt: 'Sort {12, 11, 13, 5, 6, 7} in ascending order using Max-Heap Build + Heapify in O(n log n) time and O(1) extra space.',
    hint: 'Build max-heap from i = n/2 - 1 down to 0, then swap(a[0], a[i]) and call heapify(a, i, 0).',
    starterCode: `#include <iostream>
#include <vector>
using namespace std;

void heapify(vector<int>& a, int n, int i) {
    // Sift down max-heap invariant
}

void heapSort(vector<int>& a) {
    // Build max-heap and extract root n-1 times
}

int main() {
    vector<int> a = {12, 11, 13, 5, 6, 7};
    heapSort(a);
    for (int x : a) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
    solutionCode: `#include <iostream>
#include <vector>
using namespace std;

void heapify(vector<int>& a, int n, int i) {
    int largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && a[l] > a[largest]) largest = l;
    if (r < n && a[r] > a[largest]) largest = r;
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

int main() {
    vector<int> a = {12, 11, 13, 5, 6, 7};
    heapSort(a);
    for (int x : a) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
    expectedOutput: '5 6 7 11 12 13',
  },
];
