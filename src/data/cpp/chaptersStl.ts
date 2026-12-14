import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_STL: CppChapter[] = [
  {
    id: 'cpp-ch12-stl-containers',
    order: 12,
    track: 'cpp-stl',
    title: 'STL Containers: Sequence, Adapters & Ordered vs Unordered Maps',
    shortTitle: 'STL Containers',
    estimatedMinutes: 20,
    definition:
      'The C++ Standard Template Library (STL) provides generic, battle-tested container templates paired with amortized complexity guarantees across sequence, associative, hash, and adapter storage models.',
    overview:
      'Master vector, array, deque, list, stack, queue, priority_queue (max & min heap), set, map (Red-Black Tree), and unordered_map / unordered_set (Hash Tables).',
    subtopics: [
      'std::vector & Amortized Growth (capacity vs size)',
      'deque, list, stack, queue & priority_queue',
      'map / set (Red-Black Tree) vs unordered_map / unordered_set',
      'Min-Heap Idiom & Collision Caveats',
    ],
    sections: [
      {
        id: 'seq-adapters',
        title: 'Sequence Containers & Container Adapters',
        definition:
          'Sequence containers organize elements strictly by insertion position, while adapters (stack, queue, priority_queue) wrap sequence containers to enforce constrained access disciplines.',
        summary:
          'Use std::vector by default (cache-friendly contiguous buffer); switch to deque for O(1) push/pop at both ends, or priority_queue for O(log n) max/min extraction.',
        paragraphs: [
          'When std::vector fills up, it allocates a new buffer (typically 2x capacity), moves existing elements, and frees old storage—delivering O(1) amortized push_back. Calling vec.reserve(n) upfront removes all intermediate reallocations.',
          'std::priority_queue defaults to a Max-Heap. Pass greater<T> as the comparator template argument to construct a Min-Heap: priority_queue<int, vector<int>, greater<int>> minH.',
        ],
        table: {
          caption: 'Core STL Container Complexity Matrix',
          headers: ['Container', 'Underlying DS', 'Lookup / Access', 'Insert / Erase'],
          rows: [
            ['vector<T>', 'Dynamic Array', 'O(1) random index', 'O(1) amort. back; O(n) mid'],
            ['deque<T>', 'Chunked Block Array', 'O(1) random index', 'O(1) front & back'],
            ['list<T>', 'Doubly Linked List', 'O(n) traversal', 'O(1) given iterator'],
            ['priority_queue<T>', 'Binary Heap over vector', 'O(1) top()', 'O(log n) push / pop'],
            ['set / map', 'Red-Black Tree (BST)', 'O(log n) sorted', 'O(log n) always'],
            ['unordered_set / map', 'Chained Hash Table', 'O(1) avg, O(n) worst', 'O(1) avg, O(n) worst'],
          ],
        },
      },
      {
        id: 'ordered-vs-hash',
        title: 'Ordered (map / set) vs Unordered (unordered_map / set)',
        definition:
          'Ordered associative containers maintain keys in sorted order inside a balanced Red-Black Tree; unordered containers map keys via std::hash into hash buckets.',
        summary:
          'Prefer unordered_map for O(1) frequency/index lookups, or map when sorted traversal, lower_bound queries, or worst-case O(log n) guarantees matter.',
        paragraphs: [
          'Note that pair<int, int> has no built-in std::hash specialization in C++, so std::map<pair<int, int>, int> works out of the box whereas unordered_map requires a custom hash functor.',
          'Beware: calling mp[key] inserts a default zero value if key is absent! Use mp.count(key) or mp.find(key) != mp.end() when testing existence cleanly.',
        ],
        codeSnippets: [
          {
            title: 'vector::reserve, unordered_map & Min-Heap Showcase',
            code: `#include <iostream>
#include <map>
#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {5, 1, 5, 2, 2, 5, 9};
    unordered_map<int, int> counts;
    for (int x : nums) counts[x]++;

    // Sorted keys via map
    map<int, int> ordered(counts.begin(), counts.end());
    for (const auto& [k, v] : ordered) {
        cout << k << " -> " << v << " times\\n";
    }

    // Min-Heap top k smallest
    priority_queue<int, vector<int>, greater<int>> minH(nums.begin(), nums.end());
    cout << "Smallest element: " << minH.top() << "\\n";
    return 0;
}`,
            output: `1 -> 1 times
2 -> 2 times
5 -> 3 times
9 -> 1 times
Smallest element: 1`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Calling vec.push_back() can invalidate ALL pointers/iterators/references to elements inside the vector due to reallocation.',
      'Assuming unordered_map is always faster than map without reserving buckets or guarding against hash collisions.',
    ],
    mindsetRule:
      'Pick vector for linear scans, unordered_map for O(1) exact lookups, and map/set whenever sorted order or lower_bound is needed.',
    revisionBullets: [
      'priority_queue<int> is a Max-Heap; priority_queue<int, vector<int>, greater<int>> is a Min-Heap.',
      'mp.find(k) / mp.count(k) avoids accidental insertion unlike mp[k].',
      'Red-Black Tree guarantees O(log n) worst case for map/set.',
    ],
  },
  {
    id: 'cpp-ch13-stl-algorithms-lambdas',
    order: 13,
    track: 'cpp-stl',
    title: 'Iterators, Lambda Expressions & STL <algorithm>',
    shortTitle: 'Algorithms & Lambdas',
    estimatedMinutes: 18,
    definition:
      'Iterators act as generalized pointer abstractions decoupling STL algorithms from underlying container layouts, while lambdas create concise inline function objects (closures).',
    overview:
      'Write cleaner, bug-free C++ algorithms using sort with custom comparators, lower_bound / upper_bound binary search helpers, accumulate, partial_sum, and lambda capture clauses.',
    subtopics: [
      'Iterator Categories & Half-Open Ranges [begin, end)',
      'Lambda Captures ([], [=], [&])',
      'sort, stable_sort & Strict Weak Ordering',
      'lower_bound, upper_bound & <numeric>',
    ],
    sections: [
      {
        id: 'lambdas-algos',
        title: 'Lambdas & Custom Comparators',
        definition:
          'A lambda [capture](params) -> ret { body } compiles down to an anonymous functor object with zero virtual dispatch overhead, allowing std::sort to inline comparisons.',
        summary:
          'Custom comparators MUST define strict weak ordering: return false whenever lhs == rhs (never use <= inside sort comparators!).',
        paragraphs: [
          'Every STL range is half-open: [first, last), meaning first points to element 0 and last points ONE PAST the last element.',
          'std::lower_bound(first, last, val) returns an iterator to the first element >= val in O(log n); std::upper_bound returns the first element > val.',
        ],
        codeSnippets: [
          {
            title: 'Lambda Sort, lower_bound & accumulate',
            code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Task {
    string name;
    int priority;
};

int main() {
    vector<Task> tasks = {{"Build", 2}, {"Deploy", 1}, {"Test", 3}};
    // Sort ascending by priority using a lambda comparator
    sort(tasks.begin(), tasks.end(), [](const Task& a, const Task& b) {
        return a.priority < b.priority;
    });
    for (const auto& t : tasks) cout << t.priority << ":" << t.name << " ";
    cout << "\\n";

    vector<int> arr = {10, 20, 20, 35, 50};
    auto it = lower_bound(arr.begin(), arr.end(), 20);
    cout << "First >= 20 at index: " << (it - arr.begin()) << "\\n";
    cout << "Sum via accumulate: " << accumulate(arr.begin(), arr.end(), 0LL) << "\\n";
    return 0;
}`,
            output: `1:Deploy 2:Build 3:Test 
First >= 20 at index: 1
Sum via accumulate: 135`,
          },
        ],
        callout: {
          label: 'Common Trap',
          text: 'Pass 0LL as the third argument to std::accumulate when summing ints whose total may overflow 32-bit int—the type of the init argument controls the accumulator type!',
        },
      },
    ],
    commonConfusions: [
      'Returning <= instead of < in a sort comparator violates strict weak ordering and causes crashes/infinite loops on equal keys.',
      'Calling std::lower_bound on an unordered list<int> degrades from O(log n) to O(n) because list iterators are bidirectional, not random-access.',
    ],
    mindsetRule:
      'Use strict < in sort comparators, 0LL in accumulate for 64-bit sums, and subtract arr.begin() on random-access iterators for 0-based indices.',
    revisionBullets: [
      '[begin(), end()) is always half-open.',
      'lower_bound gives first element >= target; upper_bound gives first element > target.',
      'Capture [&] captures outer variables by reference; [=] captures by value copy.',
    ],
  },
];
