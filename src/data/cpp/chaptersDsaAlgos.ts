import type { CppChapter } from '../../types/cpp';

export const CPP_CHAPTERS_DSA_ALGOS: CppChapter[] = [
  {
    id: 'cpp-ch23-searching-algorithms',
    order: 23,
    track: 'dsa-algo-prep',
    title: 'Searching Algorithms: Linear Search & Binary Search (Iterative/Recursive)',
    shortTitle: 'Searching Algorithms',
    estimatedMinutes: 16,
    sourceNote: 'Covers DSA.PDF Sections 16–17 (pp. 72–77)',
    definition:
      'Searching locates the index or presence of a target key inside a collection—either sequentially across arbitrary arrays in O(n) or logarithmically over monotonic/sorted sequences in O(log n).',
    overview:
      'Compare Sequential Search ((n + 1) / 2 average comparisons) against Divide-and-Conquer Binary Search with overflow-safe midpoint calculation and the worked PDF trace searching for 23.',
    subtopics: [
      'Linear / Sequential Search & Comparison Count',
      'Binary Search Precondition (Sorted Monotonicity)',
      'Overflow-Safe Midpoint: low + (high - low) / 2',
      'PDF Worked Trace (Key = 23)',
    ],
    sections: [
      {
        id: 'search-methods',
        title: 'Linear Search vs Binary Search',
        definition:
          'Binary Search halves the active search interval [low, high] on every comparison, shrinking n items down to 1 in at most floor(log2(n)) + 1 comparisons.',
        summary:
          'Worked PDF Example: Sorted array {1, 5, 7, 8, 13, 19, 20, 23, 29}, target = 23 -> mid checks 13 -> right half [19..29] -> 23 found in 3 steps!',
        paragraphs: [
          'Sequential Search requires zero pre-sorting and averages (n + 1) / 2 comparisons for uniformly distributed hits (O(n) worst case, O(1) best case).',
          'Always compute mid = low + (high - low) / 2 rather than (low + high) / 2, because low + high can overflow signed 32-bit int when indices exceed 10^9.',
        ],
        table: {
          caption: 'Searching Algorithms Comparison (DSA.PDF)',
          headers: ['Algorithm', 'Precondition', 'Best', 'Average', 'Worst', 'Space'],
          rows: [
            ['Linear Search', 'None (works unsorted)', 'O(1)', 'O(n)', 'O(n)', 'O(1)'],
            ['Binary Search (Iterative)', 'Sorted array', 'O(1)', 'O(log n)', 'O(log n)', 'O(1)'],
            ['Binary Search (Recursive)', 'Sorted array', 'O(1)', 'O(log n)', 'O(log n)', 'O(log n) stack'],
          ],
        },
        codeSnippets: [
          {
            title: 'Iterative & Recursive Binary Search + Linear Search in C++',
            code: `#include <iostream>
#include <vector>
using namespace std;

int linearSearch(const vector<int>& a, int key) {
    for (int i = 0; i < (int)a.size(); ++i)
        if (a[i] == key) return i;
    return -1;
}

int binarySearchIter(const vector<int>& a, int key) {
    int low = 0, high = (int)a.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == key) return mid;
        if (a[mid] < key) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int binarySearchRec(const vector<int>& a, int low, int high, int key) {
    if (low > high) return -1;
    int mid = low + (high - low) / 2;
    if (a[mid] == key) return mid;
    if (a[mid] < key) return binarySearchRec(a, mid + 1, high, key);
    return binarySearchRec(a, low, mid - 1, key);
}

int main() {
    vector<int> a = {1, 5, 7, 8, 13, 19, 20, 23, 29};
    cout << "Linear index of 23: " << linearSearch(a, 23) << "\\n";
    cout << "Binary Iter index:  " << binarySearchIter(a, 23) << "\\n";
    cout << "Binary Rec index:   " << binarySearchRec(a, 0, (int)a.size() - 1, 23) << "\\n";
    return 0;
}`,
            output: `Linear index of 23: 7
Binary Iter index:  7
Binary Rec index:   7`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Using while (low < high) when checking equality returns off-by-one misses on 1-element intervals—standard exact lookup uses while (low <= high).',
      'Forgetting that Binary Search yields undefined results on unsorted arrays.',
    ],
    mindsetRule:
      'Guard overflow with low + (high - low) / 2 and prefer iterative Binary Search for O(1) space.',
    revisionBullets: [
      'Sequential search average comparisons: (n + 1) / 2.',
      'Binary search halves the range every step -> O(log n) worst case.',
      'Iterative binary search avoids O(log n) recursion stack frames.',
    ],
  },
  {
    id: 'cpp-ch24-sorting-algorithms',
    order: 24,
    track: 'dsa-algo-prep',
    title: 'Sorting Mastery: Bubble, Insertion, Selection, Bucket, Merge, Heap & Quick Sort',
    shortTitle: 'Sorting Algorithms',
    estimatedMinutes: 25,
    sourceNote: 'Covers DSA.PDF Sections 18–19 (pp. 78–93)',
    definition:
      'Sorting arranges records in non-decreasing (or custom total) order—boosting downstream searching, deduplication, interval merging, and join performance.',
    overview:
      'Master all 7 sorting algorithms from DSA.PDF and interviews: Bubble, Insertion (adaptive), Selection, Bucket (uniform distribution), Merge (O(n log n) stable), Heap (O(n log n) in-place), and Quick Sort (in-place partitioning).',
    subtopics: [
      'Quadratic Sorts (Bubble, Insertion, Selection)',
      'Bucket / Distribution Sort (Uniform Inputs)',
      'Merge Sort (Divide & Conquer) & Heap Sort (Max-Heap)',
      'Quick Sort Partitioning & Master Complexity Table',
    ],
    sections: [
      {
        id: 'sorting-matrix',
        title: 'Complete Sorting Complexity, Stability & Space Matrix',
        definition:
          'A Stable sort preserves the relative original order of equal keys; an In-Place sort uses only O(1) or O(log n) auxiliary memory.',
        summary:
          'Insertion Sort hits O(n) on nearly sorted data; Merge Sort guarantees O(n log n) + stability using O(n) workspace; Heap Sort delivers O(n log n) worst-case with O(1) space.',
        paragraphs: [
          'Bubble Sort swaps adjacent out-of-order pairs per pass (add swapped boolean for O(n) best case).',
          'Insertion Sort mimics sorting playing cards in your hand—shifting larger left elements right until the current card drops into place.',
          'Bucket Sort (DSA.PDF pp. 80–85) scatters uniform floating-point keys (or bounded integers) into k buckets, sorts each bucket individually, and concatenates them in O(n + k) average time.',
          'Heap Sort builds a Max-Heap bottom-up in O(n) using BuildMaxHeap, then swaps root (largest element) to the end and shrinks the heap via MaxHeapify n - 1 times -> O(n log n) guaranteed with O(1) auxiliary space.',
        ],
        table: {
          caption: 'Master Sorting Algorithm Comparison (DSA.PDF + STL)',
          headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Aux Space', 'Stable?'],
          rows: [
            ['Bubble Sort', 'O(n) (flag)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes'],
            ['Insertion Sort', 'O(n)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes'],
            ['Selection Sort', 'O(n^2)', 'O(n^2)', 'O(n^2)', 'O(1)', 'No (standard)'],
            ['Bucket Sort', 'O(n + k)', 'O(n + k)', 'O(n^2)', 'O(n + k)', 'Yes'],
            ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
            ['Heap Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'],
            ['Quick Sort', 'O(n log n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'No'],
          ],
        },
        codeSnippets: [
          {
            title: 'Insertion Sort, Merge Sort & Quick Sort in C++17',
            code: `#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); ++i) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; --j; }
        a[j + 1] = key;
    }
}

void mergeRange(vector<int>& a, int l, int m, int r) {
    vector<int> temp;
    int i = l, j = m + 1;
    while (i <= m && j <= r) temp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
    while (i <= m) temp.push_back(a[i++]);
    while (j <= r) temp.push_back(a[j++]);
    for (int k = 0; k < (int)temp.size(); ++k) a[l + k] = temp[k];
}

void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    mergeRange(a, l, m, r);
}

int partitionLomuto(vector<int>& a, int l, int r) {
    int pivot = a[r], i = l - 1;
    for (int j = l; j < r; ++j)
        if (a[j] <= pivot) swap(a[++i], a[j]);
    swap(a[i + 1], a[r]);
    return i + 1;
}

void quickSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int p = partitionLomuto(a, l, r);
    quickSort(a, l, p - 1);
    quickSort(a, p + 1, r);
}

int main() {
    vector<int> v1 = {38, 27, 43, 3, 9, 82, 10};
    vector<int> v2 = v1, v3 = v1;
    insertionSort(v1);
    mergeSort(v2, 0, (int)v2.size() - 1);
    quickSort(v3, 0, (int)v3.size() - 1);
    for (int x : v2) cout << x << " ";
    cout << "\\n";
    return 0;
}`,
            output: `3 9 10 27 38 43 82`,
          },
        ],
      },
    ],
    commonConfusions: [
      'Forgetting <= in Merge Sort left <= right breaks Stability on duplicate elements!',
      'Using last element as Quick Sort pivot on already-sorted input degrades to O(n^2)—use randomized pivot or std::sort (Introsort = Quick + Heap + Insertion).',
    ],
    mindsetRule:
      'std::sort uses Introsort (QuickSort + HeapSort fallback + InsertionSort base); use Merge Sort when stability or external sorting is required.',
    revisionBullets: [
      'Insertion Sort wins on tiny (< 32 items) or nearly sorted arrays.',
      'Merge Sort: always O(n log n), stable, O(n) space.',
      'Heap Sort: always O(n log n), unstable, O(1) space.',
    ],
  },
];
