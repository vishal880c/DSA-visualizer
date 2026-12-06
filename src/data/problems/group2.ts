import { buildProblems, cc, cf, gfg, hr, ib, lc } from './helpers';

export const GROUP_2_PROBLEMS = buildProblems([
  // ==================== 5. LINKED LISTS ====================
  {
    id: 'prob-ll-01',
    topicId: 'linked-lists',
    title: 'Reverse Linked List (Iterative & Recursive)',
    pattern: 'Three-Pointer Reversal',
    difficulty: 'Easy',
    platforms: [lc('reverse-linked-list', 206), gfg('reverse-a-linked-list', 'GFG Reverse LL'), hr('reverse-a-linked-list')],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Infosys'],
    statement: 'Given the head of a singly linked list, reverse the list and return the new head.',
    examples: [{ input: 'head = [1, 2, 3, 4, 5]', output: '[5, 4, 3, 2, 1]' }],
    constraints: ['0 <= nodes <= 5000'],
    hints: ['Save curr.next before rewiring curr.next = prev.'],
    approach: 'Iterate with prev, curr, nextTemp pointers flipping each link in O(1) extra space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode reverseList(ListNode head) {
  ListNode prev = null, cur = head;
  while (cur != null) {
    ListNode next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  return prev;
}`,
    pythonCode: `def reverse_list(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev`,
  },
  {
    id: 'prob-ll-02',
    topicId: 'linked-lists',
    title: 'Linked List Cycle II (Find Cycle Entry)',
    pattern: 'Floyd Tortoise & Hare',
    difficulty: 'Medium',
    platforms: [lc('linked-list-cycle-ii', 142), gfg('find-the-first-node-of-loop-in-linked-list--170645', 'GFG Loop Start'), ib('list-cycle', 'IB List Cycle')],
    companies: ['Amazon', 'Microsoft', 'Accenture', 'Walmart'],
    statement: 'Given a linked list head, return the node where the cycle begins, or null if there is no cycle.',
    examples: [{ input: 'head = [3,2,0,-4], pos = 1', output: 'Node with value 2' }],
    constraints: ['0 <= nodes <= 10^4'],
    hints: ['After slow and fast meet, distance from head to cycle start equals distance from meeting point to cycle start.'],
    approach: 'Detect meeting point with 1x/2x pointers, then advance head and slow together 1 step at a time.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode detectCycle(ListNode head) {
  ListNode slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) {
      ListNode p = head;
      while (p != slow) { p = p.next; slow = slow.next; }
      return p;
    }
  }
  return null;
}`,
    pythonCode: `def detect_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            p = head
            while p != slow:
                p = p.next
                slow = slow.next
            return p
    return None`,
  },
  {
    id: 'prob-ll-03',
    topicId: 'linked-lists',
    title: 'Merge Two Sorted Linked Lists',
    pattern: 'Dummy Head Stitching',
    difficulty: 'Easy',
    platforms: [lc('merge-two-sorted-lists', 21), gfg('merge-two-sorted-linked-lists', 'GFG Merge LL'), cc('MERGELL')],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Wipro'],
    statement: 'Merge two sorted linked lists into one sorted list by splicing together the existing nodes.',
    examples: [{ input: 'l1 = [1,2,4], l2 = [1,3,4]', output: '[1,1,2,3,4,4]' }],
    constraints: ['0 <= nodes <= 50'],
    hints: ['Use a sentinel dummy node to avoid special-casing the first element.'],
    approach: 'Compare current nodes of l1 and l2, attach the smaller node to tail, and append the non-empty remainder.',
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
  ListNode dummy = new ListNode(0), tail = dummy;
  while (l1 != null && l2 != null) {
    if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
    else { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
  }
  tail.next = (l1 != null) ? l1 : l2;
  return dummy.next;
}`,
    pythonCode: `def merge_two_lists(l1, l2):
    dummy = tail = ListNode(0)
    while l1 and l2:
        if l1.val <= l2.val:
            tail.next, l1 = l1, l1.next
        else:
            tail.next, l2 = l2, l2.next
        tail = tail.next
    tail.next = l1 or l2
    return dummy.next`,
  },
  {
    id: 'prob-ll-04',
    topicId: 'linked-lists',
    title: 'Remove Nth Node From End of List',
    pattern: 'Fixed-Gap Two Pointers',
    difficulty: 'Medium',
    platforms: [lc('remove-nth-node-from-end-of-list', 19), gfg('nth-node-from-end-of-linked-list', 'GFG Nth From End'), hr('delete-a-node-from-a-linked-list')],
    companies: ['Meta', 'Amazon', 'Google', 'Accenture'],
    statement: 'Remove the nth node from the end of a singly linked list in a single traversal.',
    examples: [{ input: 'head = [1,2,3,4,5], n = 2', output: '[1,2,3,5]' }],
    constraints: ['1 <= sz <= 30', '1 <= n <= sz'],
    hints: ['Advance fast n + 1 steps ahead of slow starting from a dummy node.'],
    approach: 'Keep a gap of n nodes between fast and slow; when fast hits null, slow.next is the target.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode removeNthFromEnd(ListNode head, int n) {
  ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
  for (int i = 0; i <= n; i++) fast = fast.next;
  while (fast != null) { slow = slow.next; fast = fast.next; }
  slow.next = slow.next.next;
  return dummy.next;
}`,
    pythonCode: `def remove_nth_from_end(head, n: int):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        slow, fast = slow.next, fast.next
    slow.next = slow.next.next
    return dummy.next`,
  },
  {
    id: 'prob-ll-05',
    topicId: 'linked-lists',
    title: 'LRU Cache (Doubly Linked List + HashMap)',
    pattern: 'DLL + O(1) Lookup',
    difficulty: 'Medium',
    platforms: [lc('lru-cache', 146), gfg('lru-cache', 'GFG LRU Cache'), ib('lru-cache', 'IB LRU')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart'],
    statement: 'Design a Least Recently Used cache supporting O(1) get(key) and O(1) put(key, value) with eviction upon reaching capacity.',
    examples: [{ input: 'cap=2; put(1,1); put(2,2); get(1); put(3,3); get(2)', output: '1, -1 (key 2 evicted)' }],
    constraints: ['1 <= capacity <= 3000'],
    hints: ['Use a doubly linked list with head/tail sentinels for O(1) promotion and tail eviction.'],
    approach: 'Store key->Node in HashMap and maintain recency order in a Doubly Linked List.',
    timeComplexity: 'O(1) per op',
    spaceComplexity: 'O(capacity)',
    javaCode: `class LRUCache {
  static class Node { int k, v; Node prev, next; Node(int k, int v) { this.k = k; this.v = v; } }
  private final int cap;
  private final Map<Integer, Node> map = new HashMap<>();
  private final Node head = new Node(0, 0), tail = new Node(0, 0);
  public LRUCache(int cap) { this.cap = cap; head.next = tail; tail.prev = head; }
  public int get(int key) {
    if (!map.containsKey(key)) return -1;
    Node n = map.get(key); remove(n); insertFront(n); return n.v;
  }
  public void put(int key, int val) {
    if (map.containsKey(key)) remove(map.get(key));
    else if (map.size() == cap) { Node lru = tail.prev; remove(lru); map.remove(lru.k); }
    Node n = new Node(key, val); map.put(key, n); insertFront(n);
  }
  private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
  private void insertFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
}`,
    pythonCode: `from collections import OrderedDict
class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
  },
  {
    id: 'prob-ll-06',
    topicId: 'linked-lists',
    title: 'Palindrome Linked List',
    pattern: 'Midpoint + Half Reversal',
    difficulty: 'Easy',
    platforms: [lc('palindrome-linked-list', 234), gfg('check-if-linked-list-is-pallindrome', 'GFG LL Palindrome'), ib('palindrome-list', 'IB Palindrome')],
    companies: ['Amazon', 'Adobe', 'TCS NQT', 'Cognizant'],
    statement: 'Given the head of a singly linked list, determine whether its values form a palindrome in O(n) time and O(1) space.',
    examples: [{ input: 'head = [1, 2, 2, 1]', output: 'true' }],
    constraints: ['1 <= nodes <= 10^5'],
    hints: ['Find middle with slow/fast, reverse second half, and compare node values.'],
    approach: 'Split at midpoint, reverse the second half in-place, and match prefixes.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public boolean isPalindrome(ListNode head) {
  ListNode slow = head, fast = head;
  while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
  ListNode prev = null;
  while (slow != null) { ListNode nxt = slow.next; slow.next = prev; prev = slow; slow = nxt; }
  while (prev != null) {
    if (head.val != prev.val) return false;
    head = head.next; prev = prev.next;
  }
  return true;
}`,
    pythonCode: `def is_palindrome(head) -> bool:
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    prev = None
    while slow:
        nxt = slow.next; slow.next = prev; prev = slow; slow = nxt
    while prev:
        if head.val != prev.val:
            return False
        head, prev = head.next, prev.next
    return True`,
  },
  {
    id: 'prob-ll-07',
    topicId: 'linked-lists',
    title: 'Intersection of Two Linked Lists',
    pattern: 'Cross-Switched Pointers',
    difficulty: 'Easy',
    platforms: [lc('intersection-of-two-linked-lists', 160), gfg('intersection-point-in-y-shapped-linked-lists', 'GFG Y Intersection'), hr('find-the-merge-point-of-two-joined-linked-lists')],
    companies: ['Microsoft', 'Amazon', 'Flipkart', 'Infosys'],
    statement: 'Find the node at which two singly linked lists intersect in O(m + n) time and O(1) space without knowing lengths beforehand.',
    examples: [{ input: 'A = [4,1,8,4,5], B = [5,6,1,8,4,5]', output: 'Node 8' }],
    constraints: ['1 <= m, n <= 3 * 10^4'],
    hints: ['When pointer A finishes A, redirect it to headB (and vice versa) so both travel A + B steps.'],
    approach: 'Advance two pointers; upon hitting null, switch heads so length differences equalize.',
    timeComplexity: 'O(m + n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode getIntersectionNode(ListNode a, ListNode b) {
  ListNode p1 = a, p2 = b;
  while (p1 != p2) {
    p1 = (p1 == null) ? b : p1.next;
    p2 = (p2 == null) ? a : p2.next;
  }
  return p1;
}`,
    pythonCode: `def get_intersection_node(a, b):
    p1, p2 = a, b
    while p1 is not p2:
        p1 = b if p1 is None else p1.next
        p2 = a if p2 is None else p2.next
    return p1`,
  },
  {
    id: 'prob-ll-08',
    topicId: 'linked-lists',
    title: 'Reverse Nodes in k-Group',
    pattern: 'K-Block Rewiring',
    difficulty: 'Hard',
    platforms: [lc('reverse-nodes-in-k-group', 25), gfg('reverse-a-linked-list-in-groups-of-given-size', 'GFG K-Group Reverse'), ib('k-reverse-linked-list', 'IB K-Reverse')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    statement: 'Reverse the nodes of a linked list k at a time and leave fewer than k remaining nodes at the end unchanged.',
    examples: [{ input: 'head = [1,2,3,4,5], k = 2', output: '[2,1,4,3,5]' }],
    constraints: ['1 <= k <= n <= 5000'],
    hints: ['Verify k nodes exist ahead before reversing each chunk; connect groupPrev to new groupHead.'],
    approach: 'Iteratively locate the kth node, reverse [groupStart..kth] in place, and advance groupPrev.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode reverseKGroup(ListNode head, int k) {
  ListNode dummy = new ListNode(0, head), prevGroup = dummy;
  while (true) {
    ListNode kth = prevGroup;
    for (int i = 0; i < k && kth != null; i++) kth = kth.next;
    if (kth == null) break;
    ListNode nextGroup = kth.next, prev = nextGroup, cur = prevGroup.next;
    while (cur != nextGroup) {
      ListNode nxt = cur.next;
      cur.next = prev;
      prev = cur;
      cur = nxt;
    }
    ListNode tail = prevGroup.next;
    prevGroup.next = kth;
    prevGroup = tail;
  }
  return dummy.next;
}`,
    pythonCode: `def reverse_k_group(head, k: int):
    dummy = prev_group = ListNode(0, head)
    while True:
        kth = prev_group
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        next_group = kth.next
        prev, cur = next_group, prev_group.next
        while cur != next_group:
            nxt = cur.next; cur.next = prev; prev = cur; cur = nxt
        tail = prev_group.next
        prev_group.next = kth
        prev_group = tail`,
  },

  // ==================== 6. STACK ====================
  {
    id: 'prob-stk-01',
    topicId: 'stack',
    title: 'Valid Parentheses',
    pattern: 'LIFO Bracket Matching',
    difficulty: 'Easy',
    platforms: [lc('valid-parentheses', 20), gfg('parenthesis-checker2744', 'GFG Brackets'), cc('BRACKETS')],
    companies: ['Google', 'Amazon', 'TCS NQT', 'Wipro'],
    statement: 'Determine if an input string containing (), {}, [] has every bracket closed in the correct LIFO nesting order.',
    examples: [{ input: 's = "({[]})"', output: 'true' }],
    constraints: ['1 <= s.length <= 10^4'],
    hints: ['Push expected closing bracket when seeing an opening bracket.'],
    approach: 'Push matching closing characters on stack and verify top match on every closing bracket.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public boolean isValid(String s) {
  Deque<Character> st = new ArrayDeque<>();
  for (char c : s.toCharArray()) {
    if (c == '(') st.push(')');
    else if (c == '{') st.push('}');
    else if (c == '[') st.push(']');
    else if (st.isEmpty() || st.pop() != c) return false;
  }
  return st.isEmpty();
}`,
    pythonCode: `def is_valid(s: str) -> bool:
    pair = {'(': ')', '{': '}', '[': ']'}
    st = []
    for c in s:
        if c in pair:
            st.append(pair[c])
        elif not st or st.pop() != c:
            return False
    return not st`,
  },
  {
    id: 'prob-stk-02',
    topicId: 'stack',
    title: 'Min Stack (O(1) getMin)',
    pattern: 'Auxiliary Minimum Stack',
    difficulty: 'Medium',
    platforms: [lc('min-stack', 155), gfg('get-minimum-element-from-stack', 'GFG Min Stack'), ib('min-stack', 'IB Min Stack')],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Adobe'],
    statement: 'Design a stack supporting push, pop, top, and retrieving the minimum element in constant O(1) time.',
    examples: [{ input: 'push(-2); push(0); push(-3); getMin(); pop(); getMin()', output: '-3, -2' }],
    constraints: ['At most 3 * 10^4 operations'],
    hints: ['Store pairs [val, minSoFar] on the stack or maintain a parallel min stack.'],
    approach: 'Each pushed entry records the running minimum at or below its position.',
    timeComplexity: 'O(1) per op',
    spaceComplexity: 'O(n)',
    javaCode: `class MinStack {
  private final Deque<int[]> st = new ArrayDeque<>();
  public void push(int val) {
    int min = st.isEmpty() ? val : Math.min(val, st.peek()[1]);
    st.push(new int[]{val, min});
  }
  public void pop() { st.pop(); }
  public int top() { return st.peek()[0]; }
  public int getMin() { return st.peek()[1]; }
}`,
    pythonCode: `class MinStack:
    def __init__(self):
        self.st = []

    def push(self, val: int) -> None:
        m = val if not self.st else min(val, self.st[-1][1])
        self.st.append((val, m))

    def pop(self) -> None:
        self.st.pop()

    def top(self) -> int:
        return self.st[-1][0]

    def get_min(self) -> int:
        return self.st[-1][1]`,
  },
  {
    id: 'prob-stk-03',
    topicId: 'stack',
    title: 'Next Greater Element I',
    pattern: 'Monotonic Decreasing Stack',
    difficulty: 'Easy',
    platforms: [lc('next-greater-element-i', 496), gfg('next-larger-element-1587115620', 'GFG Next Greater'), cf(158, 'C')],
    companies: ['Amazon', 'Flipkart', 'Accenture', 'Capgemini'],
    statement: 'For every element in nums2, find the first element strictly greater to its right using a monotonic stack.',
    examples: [{ input: 'nums1 = [4,1,2], nums2 = [1,3,4,2]', output: '[-1,3,-1]' }],
    constraints: ['1 <= nums1.length <= nums2.length <= 1000'],
    hints: ['Pop stack elements smaller than current x and map popped -> x.'],
    approach: 'Maintain a decreasing stack over nums2; each element pops smaller waiting values at most once.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] nextGreaterElement(int[] nums1, int[] nums2) {
  Map<Integer, Integer> next = new HashMap<>();
  Deque<Integer> st = new ArrayDeque<>();
  for (int x : nums2) {
    while (!st.isEmpty() && st.peek() < x) next.put(st.pop(), x);
    st.push(x);
  }
  int[] res = new int[nums1.length];
  for (int i = 0; i < nums1.length; i++) res[i] = next.getOrDefault(nums1[i], -1);
  return res;
}`,
    pythonCode: `def next_greater_element(nums1: list[int], nums2: list[int]) -> list[int]:
    nxt, st = {}, []
    for x in nums2:
        while st and st[-1] < x:
            nxt[st.pop()] = x
        st.append(x)
    return [nxt.get(x, -1) for x in nums1]`,
  },
  {
    id: 'prob-stk-04',
    topicId: 'stack',
    title: 'Daily Temperatures',
    pattern: 'Monotonic Stack (Indices)',
    difficulty: 'Medium',
    platforms: [lc('daily-temperatures', 739), gfg('daily-temperature', 'GFG Daily Temp'), cc('TEMPS')],
    companies: ['Google', 'Meta', 'Amazon', 'Infosys'],
    statement: 'Given daily temperatures, return an array answer where answer[i] is how many days you wait after day i for a warmer temperature.',
    examples: [{ input: 'T = [73,74,75,71,69,72,76,73]', output: '[1,1,4,2,1,1,0,0]' }],
    constraints: ['1 <= T.length <= 10^5'],
    hints: ['Store unresolved day indices on a decreasing-temperature stack.'],
    approach: 'When T[i] > T[st.peek()], resolve idx = st.pop() with i - idx.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] dailyTemperatures(int[] t) {
  int[] ans = new int[t.length];
  Deque<Integer> st = new ArrayDeque<>();
  for (int i = 0; i < t.length; i++) {
    while (!st.isEmpty() && t[i] > t[st.peek()]) {
      int prev = st.pop();
      ans[prev] = i - prev;
    }
    st.push(i);
  }
  return ans;
}`,
    pythonCode: `def daily_temperatures(t: list[int]) -> list[int]:
    ans = [0] * len(t)
    st = []
    for i, temp in enumerate(t):
        while st and temp > t[st[-1]]:
            prev = st.pop()
            ans[prev] = i - prev
        st.append(i)
    return ans`,
  },
  {
    id: 'prob-stk-05',
    topicId: 'stack',
    title: 'Evaluate Reverse Polish Notation (Postfix)',
    pattern: 'Operand Stack',
    difficulty: 'Medium',
    platforms: [lc('evaluate-reverse-polish-notation', 150), gfg('evaluation-of-postfix-expression1735', 'GFG Postfix Eval'), cc('ONP')],
    companies: ['Meta', 'Amazon', 'TCS NQT', 'Capgemini'],
    statement: 'Evaluate the arithmetic expression given as Reverse Polish Notation tokens (+, -, *, /) truncating division toward zero.',
    examples: [{ input: 'tokens = ["2","1","+","3","*"]', output: '9' }],
    constraints: ['1 <= tokens.length <= 10^4'],
    hints: ['Pop right operand b first, then left operand a, for a - b and a / b.'],
    approach: 'Push integers on stack; on operator pop two operands, evaluate, and push result.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int evalRPN(String[] tokens) {
  Deque<Integer> st = new ArrayDeque<>();
  for (String tok : tokens) {
    if ("+-*/".contains(tok)) {
      int b = st.pop(), a = st.pop();
      if (tok.equals("+")) st.push(a + b);
      else if (tok.equals("-")) st.push(a - b);
      else if (tok.equals("*")) st.push(a * b);
      else st.push(a / b);
    } else st.push(Integer.parseInt(tok));
  }
  return st.pop();
}`,
    pythonCode: `def eval_rpn(tokens: list[str]) -> int:
    st = []
    for tok in tokens:
        if tok in {'+', '-', '*', '/'}:
            b, a = st.pop(), st.pop()
            if tok == '+': st.append(a + b)
            elif tok == '-': st.append(a - b)
            elif tok == '*': st.append(a * b)
            else: st.append(int(a / b))
        else:
            st.append(int(tok))
    return st[-1]`,
  },
  {
    id: 'prob-stk-06',
    topicId: 'stack',
    title: 'Stock Span Problem',
    pattern: 'Previous Greater Index',
    difficulty: 'Medium',
    platforms: [lc('online-stock-span', 901), gfg('stock-span-problem-1587115621', 'GFG Stock Span'), cc('STCKSPAN')],
    companies: ['Goldman Sachs', 'Flipkart', 'Amazon', 'Cognizant'],
    statement: 'Compute the maximum number of consecutive days up to today for which stock price was <= today’s price.',
    examples: [{ input: 'prices = [100,80,60,70,60,75,85]', output: '[1,1,1,2,1,4,6]' }],
    constraints: ['1 <= n <= 10^5'],
    hints: ['Collapse popped days by summing their accumulated spans.'],
    approach: 'Store [price, span] pairs on a monotonic decreasing stack and merge spans while top.price <= price.',
    timeComplexity: 'O(1) amortized',
    spaceComplexity: 'O(n)',
    javaCode: `class StockSpanner {
  private final Deque<int[]> st = new ArrayDeque<>();
  public int next(int price) {
    int span = 1;
    while (!st.isEmpty() && st.peek()[0] <= price) span += st.pop()[1];
    st.push(new int[]{price, span});
    return span;
  }
}`,
    pythonCode: `class StockSpanner:
    def __init__(self):
        self.st = []

    def next(self, price: int) -> int:
        span = 1
        while self.st and self.st[-1][0] <= price:
            span += self.st.pop()[1]
        self.st.append((price, span))
        return span`,
  },
  {
    id: 'prob-stk-07',
    topicId: 'stack',
    title: 'Asteroid Collision',
    pattern: 'Stack Simulation',
    difficulty: 'Medium',
    platforms: [lc('asteroid-collision', 735), gfg('asteroid-collision', 'GFG Asteroid Collision')],
    companies: ['Google', 'Meta', 'Microsoft', 'Flipkart'],
    statement: 'Asteroids move left (<0) or right (>0). Simulate collisions where smaller explodes and equal both explode.',
    examples: [{ input: 'asteroids = [5, 10, -5]', output: '[5, 10]' }],
    constraints: ['2 <= asteroids.length <= 10^4'],
    hints: ['Collision only happens when stack top > 0 and incoming asteroid < 0.'],
    approach: 'While top > 0 and a < 0, resolve collisions with |a| vs top before optionally pushing a.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] asteroidCollision(int[] asteroids) {
  Deque<Integer> st = new ArrayDeque<>();
  for (int a : asteroids) {
    boolean alive = true;
    while (alive && a < 0 && !st.isEmpty() && st.peek() > 0) {
      if (st.peek() < -a) st.pop();
      else if (st.peek() == -a) { st.pop(); alive = false; }
      else alive = false;
    }
    if (alive) st.push(a);
  }
  int[] res = new int[st.size()];
  for (int i = res.length - 1; i >= 0; i--) res[i] = st.pop();
  return res;
}`,
    pythonCode: `def asteroid_collision(asteroids: list[int]) -> list[int]:
    st = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and st and st[-1] > 0:
            if st[-1] < -a:
                st.pop()
            elif st[-1] == -a:
                st.pop()
                alive = False
            else:
                alive = False
        if alive:
            st.append(a)
    return st`,
  },
  {
    id: 'prob-stk-08',
    topicId: 'stack',
    title: 'Largest Rectangle in Histogram',
    pattern: 'Monotonic Increasing Stack',
    difficulty: 'Hard',
    platforms: [lc('largest-rectangle-in-histogram', 84), gfg('maximum-rectangular-area-in-a-histogram-1587115620', 'GFG Histogram'), ib('largest-rectangle-in-histogram', 'IB Histogram')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
    statement: 'Given bar heights of width 1, find the area of the largest rectangle that fits inside the histogram.',
    examples: [{ input: 'heights = [2,1,5,6,2,3]', output: '10' }],
    constraints: ['1 <= heights.length <= 10^5'],
    hints: ['When a shorter bar arrives, pop taller bars whose right boundary is the current index.'],
    approach: 'Maintain increasing bar indices; append sentinel height 0 at end to flush all remaining bars.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    javaCode: `public int largestRectangleArea(int[] h) {
  Deque<Integer> st = new ArrayDeque<>();
  int best = 0;
  for (int i = 0; i <= h.length; i++) {
    int cur = (i == h.length) ? 0 : h[i];
    while (!st.isEmpty() && cur < h[st.peek()]) {
      int height = h[st.pop()];
      int width = st.isEmpty() ? i : i - st.peek() - 1;
      best = Math.max(best, height * width);
    }
    st.push(i);
  }
  return best;
}`,
    pythonCode: `def largest_rectangle_area(h: list[int]) -> int:
    st, best = [], 0
    for i in range(len(h) + 1):
        cur = 0 if i == len(h) else h[i]
        while st and cur < h[st[-1]]:
            height = h[st.pop()]
            width = i if not st else i - st[-1] - 1
            best = max(best, height * width)
        st.append(i)
    return best`,
  },

  // ==================== 7. QUEUE ====================
  {
    id: 'prob-que-01',
    topicId: 'queue',
    title: 'Implement Queue using Two Stacks',
    pattern: 'Amortized Dual Stack',
    difficulty: 'Easy',
    platforms: [lc('implement-queue-using-stacks', 232), gfg('queue-using-two-stacks', 'GFG Queue 2 Stacks'), hr('queue-using-two-stacks')],
    companies: ['Amazon', 'Microsoft', 'TCS NQT', 'Accenture'],
    statement: 'Implement a FIFO queue using only two LIFO stacks with amortized O(1) push, pop, and peek.',
    examples: [{ input: 'push(1); push(2); peek(); pop()', output: '1, 1' }],
    constraints: ['At most 100 calls'],
    hints: ['Transfer elements from inStack to outStack only when outStack is empty.'],
    approach: 'Lazy-shift inStack to outStack on pop/peek when outStack is empty so each item moves once.',
    timeComplexity: 'O(1) amortized',
    spaceComplexity: 'O(n)',
    javaCode: `class MyQueue {
  private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();
  public void push(int x) { in.push(x); }
  public int pop() { peek(); return out.pop(); }
  public int peek() {
    if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());
    return out.peek();
  }
  public boolean empty() { return in.isEmpty() && out.isEmpty(); }
}`,
    pythonCode: `class MyQueue:
    def __init__(self):
        self.inn, self.out = [], []

    def push(self, x: int) -> None:
        self.inn.append(x)

    def pop(self) -> int:
        self.peek()
        return self.out.pop()

    def peek(self) -> int:
        if not self.out:
            while self.inn:
                self.out.append(self.inn.pop())
        return self.out[-1]

    def empty(self) -> bool:
        return not self.inn and not self.out`,
  },
  {
    id: 'prob-que-02',
    topicId: 'queue',
    title: 'Design Circular Queue',
    pattern: 'Ring Buffer Modulo',
    difficulty: 'Medium',
    platforms: [lc('design-circular-queue', 622), gfg('circular-queue', 'GFG Circular Queue'), cc('CIRCQ')],
    companies: ['Microsoft', 'Adobe', 'Wipro', 'Cognizant'],
    statement: 'Implement a fixed-capacity ring-buffer Circular Queue supporting enQueue, deQueue, Front, Rear, isEmpty, isFull.',
    examples: [{ input: 'k=3; enQueue(1); enQueue(2); enQueue(3); enQueue(4)', output: 'true, true, true, false' }],
    constraints: ['1 <= k <= 1000'],
    hints: ['Track size explicitly alongside front index; rear = (front + size - 1) % cap.'],
    approach: 'Store elements in an array of size k with front index and current size.',
    timeComplexity: 'O(1) per op',
    spaceComplexity: 'O(k)',
    javaCode: `class MyCircularQueue {
  private final int[] q;
  private int front = 0, size = 0;
  public MyCircularQueue(int k) { q = new int[k]; }
  public boolean enQueue(int val) {
    if (isFull()) return false;
    q[(front + size) % q.length] = val;
    size++;
    return true;
  }
  public boolean deQueue() {
    if (isEmpty()) return false;
    front = (front + 1) % q.length;
    size--;
    return true;
  }
  public int Front() { return isEmpty() ? -1 : q[front]; }
  public int Rear() { return isEmpty() ? -1 : q[(front + size - 1) % q.length]; }
  public boolean isEmpty() { return size == 0; }
  public boolean isFull() { return size == q.length; }
}`,
    pythonCode: `class MyCircularQueue:
    def __init__(self, k: int):
        self.q = [0] * k
        self.k = k
        self.front = self.size = 0

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.q[(self.front + self.size) % self.k] = value
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.front = (self.front + 1) % self.k
        self.size -= 1
        return True

    def Front(self) -> int:
        return -1 if self.isEmpty() else self.q[self.front]

    def Rear(self) -> int:
        return -1 if self.isEmpty() else self.q[(self.front + self.size - 1) % self.k]

    def isEmpty(self) -> bool: return self.size == 0
    def isFull(self) -> bool: return self.size == self.k`,
  },
  {
    id: 'prob-que-03',
    topicId: 'queue',
    title: 'Number of Recent Calls (Sliding Timestamp Queue)',
    pattern: 'FIFO Window Expiry',
    difficulty: 'Easy',
    platforms: [lc('number-of-recent-calls', 933), gfg('recent-counter', 'GFG Recent Counter')],
    companies: ['Google', 'TCS NQT', 'Capgemini', 'Infosys'],
    statement: 'Count requests received in the inclusive past 3000 ms window [t - 3000, t] for strictly increasing timestamps.',
    examples: [{ input: 'ping(1), ping(100), ping(3001), ping(3002)', output: '1, 2, 3, 3' }],
    constraints: ['1 <= t <= 10^9'],
    hints: ['Poll timestamps strictly smaller than t - 3000 from queue head.'],
    approach: 'Offer t into a FIFO queue and dequeue front elements < t - 3000.',
    timeComplexity: 'O(1) amortized',
    spaceComplexity: 'O(W)',
    javaCode: `class RecentCounter {
  private final Deque<Integer> q = new ArrayDeque<>();
  public int ping(int t) {
    q.offerLast(t);
    while (!q.isEmpty() && q.peekFirst() < t - 3000) q.pollFirst();
    return q.size();
  }
}`,
    pythonCode: `from collections import deque
class RecentCounter:
    def __init__(self):
        self.q = deque()

    def ping(self, t: int) -> int:
        self.q.append(t)
        while self.q and self.q[0] < t - 3000:
            self.q.popleft()
        return len(self.q)`,
  },
  {
    id: 'prob-que-04',
    topicId: 'queue',
    title: 'First Non-Repeating Character in a Stream',
    pattern: 'Queue + Frequency Map',
    difficulty: 'Medium',
    platforms: [gfg('first-non-repeating-character-in-a-stream1216', 'GFG Stream Unique'), ib('first-non-repeating-character-in-a-stream', 'IB Non-Repeating'), lc('first-unique-character-in-a-string', 387)],
    companies: ['Flipkart', 'Amazon', 'Microsoft', 'Accenture'],
    statement: 'Given a stream of lowercase characters, after each character arrives output the first non-repeating character seen so far (or #).',
    examples: [{ input: '"aabc"', output: '"a#bb"' }],
    constraints: ['1 <= n <= 10^5'],
    hints: ['Enqueue each arriving char and pop front while freq[front] > 1.'],
    approach: 'Maintain character counts and a candidate FIFO queue; prune stale repeated fronts.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) alphabet',
    javaCode: `public String firstNonRepeating(String stream) {
  int[] freq = new int[26];
  Deque<Character> q = new ArrayDeque<>();
  StringBuilder sb = new StringBuilder();
  for (char c : stream.toCharArray()) {
    freq[c - 'a']++;
    q.offerLast(c);
    while (!q.isEmpty() && freq[q.peekFirst() - 'a'] > 1) q.pollFirst();
    sb.append(q.isEmpty() ? '#' : q.peekFirst());
  }
  return sb.toString();
}`,
    pythonCode: `from collections import deque
def first_non_repeating(stream: str) -> str:
    freq, q, out = {}, deque(), []
    for c in stream:
        freq[c] = freq.get(c, 0) + 1
        q.append(c)
        while q and freq[q[0]] > 1:
            q.popleft()
        out.append(q[0] if q else '#')
    return ''.join(out)`,
  },
  {
    id: 'prob-que-05',
    topicId: 'queue',
    title: 'Rotting Oranges (Multi-Source BFS Queue)',
    pattern: 'Level-by-Level BFS',
    difficulty: 'Medium',
    platforms: [lc('rotting-oranges', 994), gfg('rotten-oranges2536', 'GFG Rotten Oranges'), ib('rotting-oranges', 'IB Rotting')],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Google'],
    statement: 'Find minimum minutes until every fresh orange becomes rotten via 4-directional adjacency, or -1 if unreachable.',
    examples: [{ input: 'grid = [[2,1,1],[1,1,0],[0,1,1]]', output: '4' }],
    constraints: ['1 <= m, n <= 10'],
    hints: ['Enqueue all initially rotten oranges at minute 0.'],
    approach: 'Run multi-source BFS tracking fresh count and incrementing minutes per level.',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(m * n)',
    javaCode: `public int orangesRotting(int[][] grid) {
  int r = grid.length, c = grid[0].length, fresh = 0, mins = 0;
  Deque<int[]> q = new ArrayDeque<>();
  for (int i = 0; i < r; i++)
    for (int j = 0; j < c; j++)
      if (grid[i][j] == 2) q.offer(new int[]{i, j});
      else if (grid[i][j] == 1) fresh++;
  int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
  while (!q.isEmpty() && fresh > 0) {
    int sz = q.size();
    mins++;
    for (int k = 0; k < sz; k++) {
      int[] cur = q.poll();
      for (int[] d : dirs) {
        int ni = cur[0] + d[0], nj = cur[1] + d[1];
        if (ni >= 0 && ni < r && nj >= 0 && nj < c && grid[ni][nj] == 1) {
          grid[ni][nj] = 2; fresh--; q.offer(new int[]{ni, nj});
        }
      }
    }
  }
  return fresh == 0 ? mins : -1;
}`,
    pythonCode: `from collections import deque
def oranges_rotting(grid: list[list[int]]) -> int:
    r, c = len(grid), len(grid[0])
    q, fresh, mins = deque(), 0, 0
    for i in range(r):
        for j in range(c):
            if grid[i][j] == 2: q.append((i, j))
            elif grid[i][j] == 1: fresh += 1
    while q and fresh > 0:
        mins += 1
        for _ in range(len(q)):
            i, j = q.popleft()
            for di, dj in ((1,0),(-1,0),(0,1),(0,-1)):
                ni, nj = i + di, j + dj
                if 0 <= ni < r and 0 <= nj < c and grid[ni][nj] == 1:
                    grid[ni][nj] = 2
                    fresh -= 1
                    q.append((ni, nj))
    return mins if fresh == 0 else -1`,
  },
  {
    id: 'prob-que-06',
    topicId: 'queue',
    title: 'Gas Station (Circular Tour)',
    pattern: 'Greedy Deficit Reset',
    difficulty: 'Medium',
    platforms: [lc('gas-station', 134), gfg('circular-tour-1587115620', 'GFG Circular Tour'), ib('gas-station', 'IB Gas Station')],
    companies: ['Amazon', 'Microsoft', 'Flipkart', 'Infosys'],
    statement: 'Given circular gas[i] and cost[i], return the unique starting index to complete the circuit once, or -1.',
    examples: [{ input: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]', output: '3' }],
    constraints: ['1 <= n <= 10^5'],
    hints: ['If total gas >= total cost, a solution always exists; reset start whenever tank < 0.'],
    approach: 'Accumulate totalTank and curTank in one pass, resetting start = i + 1 on negative curTank.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public int canCompleteCircuit(int[] gas, int[] cost) {
  int total = 0, tank = 0, start = 0;
  for (int i = 0; i < gas.length; i++) {
    int diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total >= 0 ? start : -1;
}`,
    pythonCode: `def can_complete_circuit(gas: list[int], cost: list[int]) -> int:
    total = tank = start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        diff = g - c
        total += diff
        tank += diff
        if tank < 0:
            start, tank = i + 1, 0
    return start if total >= 0 else -1`,
  },
  {
    id: 'prob-que-07',
    topicId: 'queue',
    title: 'Sliding Window Maximum',
    pattern: 'Monotonic Deque',
    difficulty: 'Hard',
    platforms: [lc('sliding-window-maximum', 239), gfg('maximum-of-all-subarrays-of-size-k3101', 'GFG Max Subarray K'), ib('sliding-window-maximum', 'IB Sliding Max')],
    companies: ['Google', 'Amazon', 'Meta', 'Goldman Sachs'],
    statement: 'Return the maximum value inside every contiguous sliding window of size k in O(n) time.',
    examples: [{ input: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', output: '[3,3,5,5,6,7]' }],
    constraints: ['1 <= k <= nums.length <= 10^5'],
    hints: ['Keep indices in decreasing value order inside a deque; evict out-of-window front indices.'],
    approach: 'Pop out-of-range front indices and smaller back values from a deque so front is always window max.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(k)',
    javaCode: `public int[] maxSlidingWindow(int[] nums, int k) {
  int n = nums.length;
  int[] res = new int[n - k + 1];
  Deque<Integer> dq = new ArrayDeque<>();
  for (int i = 0; i < n; i++) {
    if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
    dq.offerLast(i);
    if (i >= k - 1) res[i - k + 1] = nums[dq.peekFirst()];
  }
  return res;
}`,
    pythonCode: `from collections import deque
def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq, res = deque(), []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res`,
  },
  {
    id: 'prob-que-08',
    topicId: 'queue',
    title: 'Shortest Path in Binary Matrix',
    pattern: '8-Way BFS Queue',
    difficulty: 'Medium',
    platforms: [lc('shortest-path-in-binary-matrix', 1091), gfg('shortest-source-to-destination-path3544', 'GFG Matrix Path')],
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    statement: 'Find the shortest 8-directionally connected clear path (0s) from top-left (0,0) to bottom-right (n-1,n-1).',
    examples: [{ input: 'grid = [[0,1],[1,0]]', output: '2' }],
    constraints: ['1 <= n <= 100'],
    hints: ['Unweighted shortest grid path is solved directly by level-order BFS.'],
    approach: 'Enqueue (0,0,1) if clear and explore all 8 neighbors marking visited cells in-place.',
    timeComplexity: 'O(n^2)',
    spaceComplexity: 'O(n^2)',
    javaCode: `public int shortestPathBinaryMatrix(int[][] grid) {
  int n = grid.length;
  if (grid[0][0] != 0 || grid[n - 1][n - 1] != 0) return -1;
  Deque<int[]> q = new ArrayDeque<>();
  q.offer(new int[]{0, 0, 1});
  grid[0][0] = 1;
  while (!q.isEmpty()) {
    int[] cur = q.poll();
    if (cur[0] == n - 1 && cur[1] == n - 1) return cur[2];
    for (int dr = -1; dr <= 1; dr++) {
      for (int dc = -1; dc <= 1; dc++) {
        int nr = cur[0] + dr, nc = cur[1] + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] == 0) {
          grid[nr][nc] = 1;
          q.offer(new int[]{nr, nc, cur[2] + 1});
        }
      }
    }
  }
  return -1;
}`,
    pythonCode: `from collections import deque
def shortest_path_binary_matrix(grid: list[list[int]]) -> int:
    n = len(grid)
    if grid[0][0] != 0 or grid[-1][-1] != 0:
        return -1
    q = deque([(0, 0, 1)])
    grid[0][0] = 1
    while q:
        r, c, d = q.popleft()
        if r == n - 1 and c == n - 1:
            return d
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0:
                    grid[nr][nc] = 1
                    q.append((nr, nc, d + 1))
    return -1`,
  },

  // ==================== 8. RECURSION & BACKTRACKING ====================
  {
    id: 'prob-rec-01',
    topicId: 'recursion',
    title: 'Subsets (Power Set)',
    pattern: 'Pick / Skip Backtracking',
    difficulty: 'Medium',
    platforms: [lc('subsets', 78), gfg('subsets-1613027340', 'GFG Subsets'), ib('subset', 'IB Subset')],
    companies: ['Meta', 'Amazon', 'Google', 'Infosys'],
    statement: 'Given an integer array nums of unique elements, return all 2^n possible subsets (the power set).',
    examples: [{ input: 'nums = [1, 2, 3]', output: '[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]' }],
    constraints: ['1 <= nums.length <= 10'],
    hints: ['At index i either include nums[i] or advance without it, popping on backtrack.'],
    approach: 'Use DFS backtracking starting from index 0, appending a copy of current path at each call.',
    timeComplexity: 'O(n * 2^n)',
    spaceComplexity: 'O(n) stack',
    javaCode: `public List<List<Integer>> subsets(int[] nums) {
  List<List<Integer>> res = new ArrayList<>();
  dfs(nums, 0, new ArrayList<>(), res);
  return res;
}
private void dfs(int[] nums, int idx, List<Integer> cur, List<List<Integer>> res) {
  res.add(new ArrayList<>(cur));
  for (int i = idx; i < nums.length; i++) {
    cur.add(nums[i]);
    dfs(nums, i + 1, cur, res);
    cur.remove(cur.size() - 1);
  }
}`,
    pythonCode: `def subsets(nums: list[int]) -> list[list[int]]:
    res, cur = [], []
    def dfs(idx: int):
        res.append(cur[:])
        for i in range(idx, len(nums)):
            cur.append(nums[i])
            dfs(i + 1)
            cur.pop()
    dfs(0)
    return res`,
  },
  {
    id: 'prob-rec-02',
    topicId: 'recursion',
    title: 'Permutations',
    pattern: 'Swap / Used-Set Backtracking',
    difficulty: 'Medium',
    platforms: [lc('permutations', 46), gfg('permutations-of-a-given-string2041', 'GFG Permutations'), cc('PERMUT')],
    companies: ['Microsoft', 'Amazon', 'Google', 'TCS NQT'],
    statement: 'Given an array nums of distinct integers, return all n! possible permutations in any order.',
    examples: [{ input: 'nums = [1, 2, 3]', output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]' }],
    constraints: ['1 <= nums.length <= 6'],
    hints: ['Track a boolean used[] array or swap index pos with i >= pos.'],
    approach: 'Recursively choose every unused element for the next slot and unmark upon returning.',
    timeComplexity: 'O(n * n!)',
    spaceComplexity: 'O(n)',
    javaCode: `public List<List<Integer>> permute(int[] nums) {
  List<List<Integer>> res = new ArrayList<>();
  dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
  return res;
}
private void dfs(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {
  if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
  for (int i = 0; i < nums.length; i++) {
    if (used[i]) continue;
    used[i] = true; cur.add(nums[i]);
    dfs(nums, used, cur, res);
    cur.remove(cur.size() - 1); used[i] = false;
  }
}`,
    pythonCode: `def permute(nums: list[int]) -> list[list[int]]:
    res, cur, used = [], [], [False] * len(nums)
    def dfs():
        if len(cur) == len(nums):
            res.append(cur[:]); return
        for i, v in enumerate(nums):
            if used[i]: continue
            used[i] = True; cur.append(v)
            dfs()
            cur.pop(); used[i] = False
    dfs()
    return res`,
  },
  {
    id: 'prob-rec-03',
    topicId: 'recursion',
    title: 'Combination Sum',
    pattern: 'Unbounded Backtracking',
    difficulty: 'Medium',
    platforms: [lc('combination-sum', 39), gfg('combination-sum-1587115620', 'GFG Comb Sum'), ib('combination-sum', 'IB Comb Sum')],
    companies: ['Meta', 'Amazon', 'Adobe', 'Infosys'],
    statement: 'Find all unique combinations of candidates where chosen numbers sum to target (same candidate may be chosen unlimited times).',
    examples: [{ input: 'candidates = [2,3,6,7], target = 7', output: '[[2,2,3],[7]]' }],
    constraints: ['1 <= candidates.length <= 30', '1 <= target <= 40'],
    hints: ['Pass i (not i + 1) when reusing the same candidate, and prune when rem < candidate after sorting.'],
    approach: 'Sort candidates, recurse with remaining sum and start index i to avoid duplicate permutations.',
    timeComplexity: 'O(N^(T/M))',
    spaceComplexity: 'O(T/M)',
    javaCode: `public List<List<Integer>> combinationSum(int[] cand, int target) {
  Arrays.sort(cand);
  List<List<Integer>> res = new ArrayList<>();
  dfs(cand, 0, target, new ArrayList<>(), res);
  return res;
}
private void dfs(int[] c, int idx, int rem, List<Integer> cur, List<List<Integer>> res) {
  if (rem == 0) { res.add(new ArrayList<>(cur)); return; }
  for (int i = idx; i < c.length && c[i] <= rem; i++) {
    cur.add(c[i]);
    dfs(c, i, rem - c[i], cur, res);
    cur.remove(cur.size() - 1);
  }
}`,
    pythonCode: `def combination_sum(cand: list[int], target: int) -> list[list[int]]:
    cand.sort()
    res, cur = [], []
    def dfs(idx: int, rem: int):
        if rem == 0:
            res.append(cur[:]); return
        for i in range(idx, len(cand)):
            if cand[i] > rem: break
            cur.append(cand[i])
            dfs(i, rem - cand[i])
            cur.pop()
    dfs(0, target)
    return res`,
  },
  {
    id: 'prob-rec-04',
    topicId: 'recursion',
    title: 'Generate Parentheses',
    pattern: 'Constrained Recursion',
    difficulty: 'Medium',
    platforms: [lc('generate-parentheses', 22), gfg('generate-all-possible-parentheses', 'GFG Parentheses'), ib('generate-all-parentheses-ii', 'IB Parentheses')],
    companies: ['Google', 'Microsoft', 'Amazon', 'Flipkart'],
    statement: 'Given n pairs of parentheses, generate all combinations of well-formed parentheses.',
    examples: [{ input: 'n = 3', output: '["((()))","(()())","(())()","()(())","()()()"]' }],
    constraints: ['1 <= n <= 8'],
    hints: ['Add "(" if open < n; add ")" only if close < open.'],
    approach: 'Recurse maintaining counts of open and closed brackets placed so far.',
    timeComplexity: 'O(Catalan(n))',
    spaceComplexity: 'O(n)',
    javaCode: `public List<String> generateParenthesis(int n) {
  List<String> res = new ArrayList<>();
  dfs(n, 0, 0, new StringBuilder(), res);
  return res;
}
private void dfs(int n, int open, int close, StringBuilder sb, List<String> res) {
  if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
  if (open < n) { sb.append('('); dfs(n, open + 1, close, sb, res); sb.deleteCharAt(sb.length() - 1); }
  if (close < open) { sb.append(')'); dfs(n, open, close + 1, sb, res); sb.deleteCharAt(sb.length() - 1); }
}`,
    pythonCode: `def generate_parenthesis(n: int) -> list[str]:
    res = []
    def dfs(open_c: int, close_c: int, path: str):
        if len(path) == 2 * n:
            res.append(path); return
        if open_c < n: dfs(open_c + 1, close_c, path + '(')
        if close_c < open_c: dfs(open_c, close_c + 1, path + ')')
    dfs(0, 0, '')
    return res`,
  },
  {
    id: 'prob-rec-05',
    topicId: 'recursion',
    title: 'Word Search in 2D Grid',
    pattern: 'Grid DFS Backtracking',
    difficulty: 'Medium',
    platforms: [lc('word-search', 79), gfg('word-search', 'GFG Word Search'), cc('WORDGRID')],
    companies: ['Amazon', 'Microsoft', 'Meta', 'Google'],
    statement: 'Given an m x n board of characters and a string word, return true if word can be formed from sequentially adjacent cells without revisiting a cell.',
    examples: [{ input: 'board=[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word="ABCCED"', output: 'true' }],
    constraints: ['1 <= m, n <= 6', '1 <= word.length <= 15'],
    hints: ['Temporarily overwrite visited board[r][c] with "#" and restore on backtrack.'],
    approach: 'Launch 4-way DFS from every cell matching word[0], marking visited cells in-place.',
    timeComplexity: 'O(m * n * 4^L)',
    spaceComplexity: 'O(L)',
    javaCode: `public boolean exist(char[][] b, String word) {
  for (int r = 0; r < b.length; r++)
    for (int c = 0; c < b[0].length; c++)
      if (dfs(b, word, r, c, 0)) return true;
  return false;
}
private boolean dfs(char[][] b, String w, int r, int c, int i) {
  if (i == w.length()) return true;
  if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
  char tmp = b[r][c]; b[r][c] = '#';
  boolean ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
            || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
  b[r][c] = tmp;
  return ok;
}`,
    pythonCode: `def exist(b: list[list[str]], word: str) -> bool:
    R, C = len(b), len(b[0])
    def dfs(r: int, c: int, i: int) -> bool:
        if i == len(word): return True
        if r < 0 or r >= R or c < 0 or c >= C or b[r][c] != word[i]: return False
        tmp = b[r][c]; b[r][c] = '#'
        ok = any(dfs(r + dr, c + dc, i + 1) for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)))
        b[r][c] = tmp
        return ok
    return any(dfs(r, c, 0) for r in range(R) for c in range(C))`,
  },
  {
    id: 'prob-rec-06',
    topicId: 'recursion',
    title: 'N-Queens',
    pattern: 'Diagonal-Set Backtracking',
    difficulty: 'Hard',
    platforms: [lc('n-queens', 51), gfg('n-queen-problem0315', 'GFG N-Queens'), hr('n-queens')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    statement: 'Place n queens on an n x n chessboard so that no two queens attack each other horizontally, vertically, or diagonally.',
    examples: [{ input: 'n = 4', output: '2 valid board configurations' }],
    constraints: ['1 <= n <= 9'],
    hints: ['Track occupied columns, (r - c) main diagonals, and (r + c) anti-diagonals in O(1).'],
    approach: 'Place one queen per row while checking col, diag1 (r-c+n), and diag2 (r+c) flags.',
    timeComplexity: 'O(n!)',
    spaceComplexity: 'O(n^2)',
    javaCode: `public List<List<String>> solveNQueens(int n) {
  List<List<String>> res = new ArrayList<>();
  char[][] board = new char[n][n];
  for (char[] row : board) Arrays.fill(row, '.');
  dfs(0, n, board, new boolean[n], new boolean[2 * n], new boolean[2 * n], res);
  return res;
}
private void dfs(int r, int n, char[][] b, boolean[] col, boolean[] d1, boolean[] d2, List<List<String>> res) {
  if (r == n) {
    List<String> snap = new ArrayList<>();
    for (char[] row : b) snap.add(new String(row));
    res.add(snap); return;
  }
  for (int c = 0; c < n; c++) {
    int k1 = r - c + n, k2 = r + c;
    if (col[c] || d1[k1] || d2[k2]) continue;
    col[c] = d1[k1] = d2[k2] = true; b[r][c] = 'Q';
    dfs(r + 1, n, b, col, d1, d2, res);
    b[r][c] = '.'; col[c] = d1[k1] = d2[k2] = false;
  }
}`,
    pythonCode: `def solve_n_queens(n: int) -> list[list[str]]:
    res, cols, d1, d2 = [], set(), set(), set()
    board = [['.'] * n for _ in range(n)]
    def dfs(r: int):
        if r == n:
            res.append([''.join(row) for row in board]); return
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2: continue
            cols.add(c); d1.add(r - c); d2.add(r + c); board[r][c] = 'Q'
            dfs(r + 1)
            board[r][c] = '.'; cols.remove(c); d1.remove(r - c); d2.remove(r + c)
    dfs(0)
    return res`,
  },
  {
    id: 'prob-rec-07',
    topicId: 'recursion',
    title: 'Tower of Hanoi',
    pattern: 'Divide & Conquer Recursion',
    difficulty: 'Easy',
    platforms: [gfg('tower-of-hanoi-1587115621', 'GFG Tower of Hanoi'), cc('TOH')],
    companies: ['TCS NQT', 'Wipro', 'Cognizant', 'Infosys'],
    statement: 'Move n disks from rod A to rod C using auxiliary rod B, never placing a larger disk atop a smaller one.',
    examples: [{ input: 'n = 3', output: '7 moves' }],
    constraints: ['0 <= n <= 16'],
    hints: ['Move n-1 disks A -> B, move disk n A -> C, then move n-1 disks B -> C.'],
    approach: 'Recursively decompose T(n) = 2*T(n-1) + 1 = 2^n - 1 total moves.',
    timeComplexity: 'O(2^n)',
    spaceComplexity: 'O(n)',
    javaCode: `public long toh(int n, int from, int to, int aux) {
  if (n == 0) return 0;
  long moves = toh(n - 1, from, aux, to);
  moves += 1; // Move disk n from -> to
  moves += toh(n - 1, aux, to, from);
  return moves;
}`,
    pythonCode: `def toh(n: int, src: int, dst: int, aux: int) -> int:
    if n == 0:
        return 0
    return toh(n - 1, src, aux, dst) + 1 + toh(n - 1, aux, dst, src)`,
  },
  {
    id: 'prob-rec-08',
    topicId: 'recursion',
    title: 'Sudoku Solver',
    pattern: 'Constraint Backtracking',
    difficulty: 'Hard',
    platforms: [lc('sudoku-solver', 37), gfg('solve-the-sudoku-1587115621', 'GFG Sudoku'), ib('sudoku', 'IB Sudoku')],
    companies: ['Google', 'Amazon', 'Microsoft', 'Flipkart'],
    statement: 'Fill empty cells "." in a 9x9 Sudoku board so every row, column, and 3x3 box contains digits 1-9 once.',
    examples: [{ input: '9x9 partial Sudoku grid', output: 'Completed valid 9x9 grid' }],
    constraints: ['Fixed 9x9 grid with unique solution'],
    hints: ['Pre-index row, col, and (r/3)*3 + c/3 box bitmasks/sets for O(1) validity checks.'],
    approach: 'Try digits 1-9 in empty cells recursively and backtrack on conflict.',
    timeComplexity: 'O(9^E) worst / fast pruned',
    spaceComplexity: 'O(1)',
    javaCode: `public void solveSudoku(char[][] b) { solve(b); }
private boolean solve(char[][] b) {
  for (int r = 0; r < 9; r++) {
    for (int c = 0; c < 9; c++) {
      if (b[r][c] != '.') continue;
      for (char d = '1'; d <= '9'; d++) {
        if (valid(b, r, c, d)) {
          b[r][c] = d;
          if (solve(b)) return true;
          b[r][c] = '.';
        }
      }
      return false;
    }
  }
  return true;
}
private boolean valid(char[][] b, int r, int c, char d) {
  for (int i = 0; i < 9; i++) {
    if (b[r][i] == d || b[i][c] == d || b[3 * (r / 3) + i / 3][3 * (c / 3) + i % 3] == d) return false;
  }
  return true;
}`,
    pythonCode: `def solve_sudoku(board: list[list[str]]) -> None:
    rows, cols, boxes = [set() for _ in range(9)], [set() for _ in range(9)], [set() for _ in range(9)]
    empties = []
    for r in range(9):
        for c in range(9):
            if board[r][c] == '.':
                empties.append((r, c))
            else:
                v = board[r][c]
                rows[r].add(v); cols[c].add(v); boxes[(r // 3) * 3 + c // 3].add(v)
    def dfs(idx: int) -> bool:
        if idx == len(empties): return True
        r, c = empties[idx]
        bx = (r // 3) * 3 + c // 3
        for d in '123456789':
            if d not in rows[r] and d not in cols[c] and d not in boxes[bx]:
                board[r][c] = d; rows[r].add(d); cols[c].add(d); boxes[bx].add(d)
                if dfs(idx + 1): return True
                board[r][c] = '.'; rows[r].remove(d); cols[c].remove(d); boxes[bx].remove(d)
        return False
    dfs(0)`,
  },
]);
