import type { CsChapter } from './types';

export const LLD_CHAPTERS: CsChapter[] = [
  {
    id: 'lld-oop-solid',
    track: 'lld',
    number: '31',
    title: 'OOP Foundations & SOLID Principles (Java Examples)',
    readMin: 9,
    overview:
      'Clean Low-Level Design starts with strong OOP fundamentals and the 5 SOLID principles — turning rigid, tangled conditionals into modular, testable, extensible classes.',
    sections: [
      {
        heading: 'Four OOP Pillars & Class Relationships',
        body: 'Know exact UML/design distinctions:',
        bullets: [
          'Encapsulation: bundle data + invariants inside a class and restrict direct field mutation.',
          'Abstraction: expose clean interfaces/contracts while hiding implementation details.',
          'Inheritance (IS-A): reuse/extend parent behavior (use sparingly — prefer Composition!).',
          'Polymorphism: one interface, multiple behaviors (compile-time Overloading vs runtime Overriding).',
          'Association ("uses-a") → Aggregation (weak "has-a", independent lifetime: Dept & Teacher) → Composition (strong "part-of", shared lifetime: House & Room).',
        ],
      },
      {
        heading: 'All 5 SOLID Principles',
        body: 'Recognize the exact smell each principle fixes:',
        bullets: [
          'S — Single Responsibility (SRP): one class should have only one reason to change (separate Invoice calculation from PDF printing & Emailing).',
          'O — Open/Closed (OCP): open for extension (add new class/strategy), closed for modification (don’t edit giant if/else blocks!).',
          'L — Liskov Substitution (LSP): subtypes must be safely substitutable for base types without throwing unexpected errors (classic violation: Square extending Rectangle mutating width & height!).',
          'I — Interface Segregation (ISP): split fat "God" interfaces into focused ones so clients never implement dummy empty methods.',
          'D — Dependency Inversion (DIP): high-level modules depend on abstractions (interfaces), NOT concrete classes (enables unit test mocking & DI).',
        ],
      },
    ],
    codeTitle: 'OCP + DIP Together: Notification Service (Java)',
    codeLang: 'java',
    code: `interface NotificationChannel {
    void send(String user, String message);
}

class EmailChannel implements NotificationChannel {
    public void send(String user, String msg) { /* SMTP */ }
}

class WhatsAppChannel implements NotificationChannel {
    public void send(String user, String msg) { /* API */ }
}

class AlertService { // Closed for modification, open for new channels!
    private final NotificationChannel channel;
    AlertService(NotificationChannel channel) { this.channel = channel; }
    public void alert(String user, String msg) { channel.send(user, msg); }
}`,
    keyPoints: [
      'DRY (Don’t Repeat Yourself), KISS (Keep It Simple), YAGNI (You Aren’t Gonna Need It) prevent over-engineering.',
      'Prefer Composition over Inheritance: swap behavior at runtime cleanly instead of locking into rigid class trees.',
    ],
    qaList: [
      {
        question: 'Why does Square extending Rectangle violate Liskov Substitution (LSP)?',
        answer:
          'A caller holding a Rectangle expects setWidth(5); setHeight(4); area() == 20. A Square subclass forces width == height so area returns 16 — breaking the parent contract!',
      },
      {
        question: 'Aggregation vs Composition with a quick example?',
        answer:
          'Aggregation: Playlist and Song (deleting the Playlist keeps the Songs). Composition: Order and OrderLineItem (deleting the Order destroys its line items).',
      },
    ],
  },
  {
    id: 'lld-creational-patterns',
    track: 'lld',
    number: '32',
    title: 'Creational Design Patterns (Singleton, Factory, Builder, Prototype)',
    readMin: 8,
    overview:
      'Creational patterns decouple object instantiation from business logic — giving controlled single instances, flexible constructors, and clean polymorphic creation.',
    sections: [
      {
        heading: 'Core 5 Creational Patterns',
        body: 'When to apply each pattern in LLD interviews:',
        bullets: [
          'Singleton: ensures exactly 1 instance globally (Logger, Config, DB Pool). Make thread-safe via Double-Checked Locking (`volatile`) or Bill Pugh Static Inner Class or Java Enum.',
          'Factory Method: centralizes object creation behind a factory returning a common interface (VehicleFactory creating Car/Bike/Truck).',
          'Abstract Factory: creates families of matching related objects (DarkThemeFactory → DarkButton + DarkCheckbox).',
          'Builder: constructs complex objects with many optional fields step-by-step immutably (avoids telescoping constructors!).',
          'Prototype: clones an existing configured object instead of paying heavy creation cost from scratch.',
        ],
      },
    ],
    codeTitle: 'Thread-Safe Singleton (Bill Pugh) & Builder (Java)',
    codeLang: 'java',
    code: `// Thread-safe lazy Singleton (zero synchronized overhead!)
class AppConfig {
    private AppConfig() {}
    private static class Holder {
        private static final AppConfig INSTANCE = new AppConfig();
    }
    public static AppConfig getInstance() { return Holder.INSTANCE; }
}

// Clean immutable Builder
class HttpRequest {
    final String url;
    final int timeoutMs;
    private HttpRequest(Builder b) { url = b.url; timeoutMs = b.timeoutMs; }
    static class Builder {
        private final String url;
        private int timeoutMs = 3000;
        Builder(String url) { this.url = url; }
        Builder timeout(int ms) { this.timeoutMs = ms; return this; }
        HttpRequest build() { return new HttpRequest(this); }
    }
}`,
    keyPoints: [
      'In Double-Checked Locking Singleton in Java, the `volatile` keyword is MANDATORY to prevent instruction reordering returning a half-constructed object.',
      'Java Enum Singleton is immune to reflection and serialization attacks out of the box.',
    ],
    qaList: [
      {
        question: 'Difference between Factory and Abstract Factory?',
        answer:
          'Factory creates one product type (e.g., Notification: Email vs SMS). Abstract Factory creates cohesive families of multiple related products (e.g., CloudFactory producing Matching Storage + Compute + Queue).',
      },
      {
        question: 'Why is Singleton sometimes considered an anti-pattern?',
        answer:
          'It introduces hidden global state, couples callers tightly to concrete classes, and makes parallel unit testing harder. Prefer Dependency Injection frameworks (Spring/Guice) managing singleton-scoped beans.',
      },
    ],
  },
  {
    id: 'lld-structural-patterns',
    track: 'lld',
    number: '33',
    title: 'Structural Design Patterns (Adapter, Decorator, Facade, Proxy, Composite)',
    readMin: 8,
    overview:
      'Structural patterns compose classes and objects into larger flexible structures while keeping interfaces clean and backward compatible.',
    sections: [
      {
        heading: 'Core 5 Structural Patterns',
        body: 'Memorize intent + real-world example for every single one:',
        bullets: [
          'Adapter: translates an incompatible third-party interface into the interface your app expects (Stripe SDK wrapped inside PaymentGateway).',
          'Decorator: dynamically stacks extra behavior/responsibilities by wrapping the same interface (Pizza toppings, Coffee milk/caramel, Java BufferedInputStream, HTTP middleware).',
          'Facade: provides one simple high-level API hiding a complex multi-service subsystem (OrderFacade coordinating Inventory + Payment + Shipping + Email).',
          'Proxy: controls access to a real object sharing the same interface (caching proxy, lazy-loading proxy, auth proxy, rate-limiting proxy).',
          'Composite: treats single objects and nested trees identically (File & Folder sharing FileSystemNode interface with getSize()).',
        ],
      },
    ],
    table: {
      title: 'Adapter vs Decorator vs Proxy vs Facade',
      headers: ['Pattern', 'Same Interface?', 'Core Intent', 'Classic Example'],
      rows: [
        ['Adapter', 'No (converts A → B)', 'Make incompatible APIs work together', 'Plug converter / Legacy SDK'],
        ['Decorator', 'Yes (wraps recursively)', 'Add new layered behaviors dynamically', 'Coffee toppings / Java I/O'],
        ['Proxy', 'Yes', 'Control access, cache, lazy-load, auth', 'ORM lazy entity / CDN proxy'],
        ['Facade', 'No (new simpler API)', 'Hide messy multi-class subsystem', 'Checkout / HomeTheater API'],
      ],
    },
    keyPoints: [
      'Flyweight shares immutable intrinsic state across millions of tiny objects (e.g., font glyphs, map tree sprites) to slash RAM usage.',
      'Decorator avoids class explosion (Coffee + Milk + Sugar + Whip) using composition at runtime.',
    ],
    qaList: [
      {
        question: 'Decorator vs Inheritance when modeling customizable Coffee orders?',
        answer:
          'Inheritance creates 2^N subclasses (MilkSugarWhipCoffee). Decorator wraps objects dynamically (new Whip(new Sugar(new Milk(new Espresso())))) using only N small classes.',
      },
      {
        question: 'Proxy vs Decorator — they look identical in UML, how do they differ?',
        answer:
          'Intent! Decorator adds composable business behaviors chosen by the client. Proxy manages lifecycle/access (auth, caching, logging, remote RPC stub) transparently on behalf of the real service.',
      },
    ],
  },
  {
    id: 'lld-behavioral-patterns',
    track: 'lld',
    number: '34',
    title: 'Behavioral Design Patterns (Strategy, Observer, State, Command, CoR)',
    readMin: 9,
    overview:
      'Behavioral patterns govern clean communication, algorithm swapping, state transitions, and decoupled event handling between objects.',
    sections: [
      {
        heading: 'Top 6 Interview Behavioral Patterns',
        body: 'These appear in virtually every LLD machine-coding round:',
        bullets: [
          'Strategy: encapsulates interchangeable algorithms behind a shared interface (Pricing/Discount strategies, Payment modes, Spot allocation in Parking Lot).',
          'Observer (Pub-Sub): subject notifies all subscribed listeners on state change (Stock price alerts, YouTube notifications, EventBus).',
          'State: replaces massive state-machine switch statements with dedicated State objects (Vending Machine: Idle → HasCoin → Dispensing; Order lifecycle).',
          'Command: wraps actions as objects supporting queues, Undo/Redo stacks, and macros (Text editor, smart home remote).',
          'Chain of Responsibility (CoR): passes a request sequentially through handlers until processed/rejected (Express/Spring HTTP middleware, ATM cash dispenser 2000→500→100, Log levels).',
          'Template Method: base class defines algorithm skeleton, subclasses override specific steps (Data parser CSV/JSON/XML).',
        ],
      },
    ],
    codeTitle: 'Observer Pattern — Price Drop Alerts (Java)',
    codeLang: 'java',
    code: `interface PriceObserver { void onPriceDrop(String item, double price); }

class Product {
    private final List<PriceObserver> subs = new ArrayList<>();
    public void subscribe(PriceObserver obs) { subs.add(obs); }
    public void setPrice(String item, double newPrice) {
        if (newPrice < 1000) subs.forEach(s -> s.onPriceDrop(item, newPrice));
    }
}`,
    keyPoints: [
      'Strategy vs State: Strategy is chosen by the CLIENT to vary how a task runs; State transitions automatically INTERNALLY as the object’s lifecycle changes.',
      'Combine Command + Memento to build rock-solid Undo/Redo history in collaborative editors.',
    ],
    qaList: [
      {
        question: 'Which design pattern best models an ATM dispensing ₹2000, ₹500, ₹200, and ₹100 notes?',
        answer:
          'Chain of Responsibility: each dispenser handles as many notes of its denomination as possible and forwards the remaining balance down the chain.',
      },
      {
        question: 'Which pattern replaces giant if/else blocks for pricing rules (festive, coupon, VIP)?',
        answer:
          'Strategy Pattern (often paired with Decorator if discounts stack, or Factory to pick the right strategy at runtime).',
      },
    ],
  },
  {
    id: 'lld-parking-elevator',
    track: 'lld',
    number: '35',
    title: 'LLD Case Study 1: Parking Lot & Elevator System',
    readMin: 10,
    overview:
      'In machine-coding and LLD rounds, structure your answer systematically: (1) Clarify requirements, (2) List core entities & relationships, (3) Define interfaces + design patterns, (4) Address concurrency & edge cases.',
    sections: [
      {
        heading: 'Parking Lot Architecture',
        body: 'Requirements: multi-floor, spot sizes (Bike/Compact/Large/EV), multiple entry/exit gates, dynamic pricing, concurrency-safe allocation.',
        bullets: [
          'Core Entities: ParkingLot (Singleton), ParkingFloor, ParkingSpot (id, type, isOccupied, lock), Vehicle (plate, type), Ticket (id, spot, entryTime), EntryGate / ExitGate, Payment.',
          'Patterns: Strategy (`SpotAllocationStrategy`: Nearest/BestFit; `PricingStrategy`: Hourly/Weekend/EV), Factory (`VehicleFactory`), Observer (live display board showing free spots per floor).',
          'Concurrency: protect spot allocation per floor/spot with `ReentrantLock` / atomic CAS (or DB `SELECT ... FOR UPDATE`) so two cars at different entry gates never receive the same last spot!',
        ],
      },
      {
        heading: 'Elevator System Architecture',
        body: 'Requirements: N elevators, M floors, internal & external buttons, optimal scheduling.',
        bullets: [
          'Core Entities: Building, ElevatorController, ElevatorCar (currentFloor, direction, State, Door), Request (floor, direction), Display.',
          'Scheduling Strategy (`ElevatorDispatchStrategy`): LOOK / SCAN algorithm (sweep UP servicing all upward stops, then reverse DOWN) — prevents starvation and minimizes wait time.',
          'Use two heaps/TreeSets per car: `upQueue` (min-heap) and `downQueue` (max-heap).',
        ],
      },
    ],
    diagramTitle: 'Parking Lot Key Class Interactions',
    diagram: `[ EntryGate ] --uses--> [ SpotAllocationStrategy ] --> [ ParkingSpot (CAS lock) ]
      |                                                         |
  issues [ Ticket ]                                      notifies [ DisplayBoard ]
      v
[ ExitGate ] --uses--> [ PricingStrategy ] --> [ PaymentService ]`,
    keyPoints: [
      'Always decouple Allocation Strategy and Pricing Strategy behind interfaces so adding EV Surge Pricing requires zero changes to ExitGate.',
      'For Elevator emergency/overload/maintenance modes, model car status cleanly with the State pattern.',
    ],
    qaList: [
      {
        question: 'How do you guarantee two cars entering Gate A and Gate B never get assigned the exact same last spot?',
        answer:
          'Guard the FREE → OCCUPIED transition atomically: in-memory via a per-spot/floor lock or AtomicBoolean.compareAndSet(true, false); in a distributed DB via `UPDATE spots SET status="OCCUPIED" WHERE id=? AND status="FREE"` and checking affectedRows == 1.',
      },
      {
        question: 'What data structure efficiently stores pending floor stops inside an ElevatorCar?',
        answer:
          'Two balanced BSTs / TreeSets (or min-heap + max-heap): ascending for upward stops above currentFloor, descending for downward stops below currentFloor — O(log F) insert and instant next stop.',
      },
    ],
  },
  {
    id: 'lld-lru-splitwise-bms',
    track: 'lld',
    number: '36',
    title: 'LLD Case Study 2: LRU Cache, Splitwise & BookMyShow',
    readMin: 10,
    overview:
      'Three ultra-frequent product-company LLD questions testing O(1) data structures, debt-simplification graphs, and temporary distributed seat locking.',
    sections: [
      {
        heading: '1. Thread-Safe LRU Cache (O(1) get & put)',
        body: 'Combine HashMap<Key, Node> + Doubly Linked List with dummy head (MRU) & tail (LRU) sentinels. On `get(k)` move node to head; on `put(k, v)` insert at head and evict `tail.prev` when size > capacity. Wrap with `ReentrantReadWriteLock` (or stripe locks across shards) for concurrency.',
      },
      {
        heading: '2. Splitwise (Expense Sharing & Debt Simplification)',
        body: 'Entities: User, Group, Expense, Split (`EqualSplit`, `ExactSplit`, `PercentSplit` via Strategy), BalanceSheet (`Map<User, Map<User, Double>>`). To minimize total transactions, compute each user’s net balance (paid − owed), push creditors into a max-heap and debtors into a min-heap, and greedily settle min(credit, debt) until empty!',
      },
      {
        heading: '3. BookMyShow (Temporary Seat Holding & Double-Booking Prevention)',
        body: 'Entities: City, Theatre, Screen, Movie, Show, ShowSeat (status: AVAILABLE / HELD / BOOKED, lockedUntil), Booking, Payment. Use Redis TTL lock (`SET seat:show1:A1 user1 NX EX 300`) or DB pessimistic row lock (`SELECT ... FOR UPDATE`) for a 5–10 min checkout hold; background expiry job (or TTL) releases unpaid seats automatically.',
      },
    ],
    codeTitle: 'LRU Cache Core Sentinel Skeleton (Java)',
    codeLang: 'java',
    code: `class Node { int key, val; Node prev, next; }
// Sentinels remove EVERY null edge-case check!
// head.next = Most Recently Used | tail.prev = Least Recently Used
private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
private void insertFront(Node n) {
    n.next = head.next; n.prev = head;
    head.next.prev = n; head.next = n;
}`,
    keyPoints: [
      'Always clarify BookMyShow read vs write path: browsing movies is read-heavy (Redis cache + CDN); seat booking is strictly strong-consistent (ACID + lock).',
      'LFU Cache adds frequency buckets: `HashMap<Freq, DoublyLinkedList>` + `minFreq` pointer for O(1) eviction.',
    ],
    qaList: [
      {
        question: 'In BookMyShow, what if User A’s Redis seat lock expires 1 second before their delayed payment webhook succeeds?',
        answer:
          'Verify booking status + DB row version inside a final transaction on payment confirmation. If another user already booked the seat, mark Payment as `REFUND_REQUIRED` and trigger an automatic idempotent refund!',
      },
      {
        question: 'Why does Splitwise use greedy net-balance matching?',
        answer:
          'Exact minimum-cash-flow is NP-complete, while greedy matching of the largest creditor against the largest debtor runs in O(N log N) and produces at most N−1 transactions in practice.',
      },
    ],
  },
  {
    id: 'hld-foundations-estimation',
    track: 'lld',
    number: '37',
    title: 'HLD Foundations: Scalability, Availability, SLAs & Estimation',
    readMin: 8,
    overview:
      'High-Level Design evaluates how you architect systems for millions of users, reason clearly about failure modes, and estimate traffic, storage, and memory in 2 minutes.',
    sections: [
      {
        heading: 'Core Reliability & Performance Terms',
        body: 'Speak crisply using exact engineering definitions:',
        bullets: [
          'Latency (time per request — track p50, p95, p99, NOT just average!) vs Throughput (requests/sec or QPS).',
          'Vertical Scaling (bigger machine — simple, hard ceiling) vs Horizontal Scaling (more stateless machines behind LB — virtually infinite).',
          'Availability = Uptime / (Uptime + Downtime). MTBF (Mean Time Between Failures) / (MTBF + MTTR).',
          'SLA / SLO / SLI: SLI = measured metric (p99 latency); SLO = internal target (99.9% < 200ms); SLA = legal customer contract with penalties.',
        ],
      },
      {
        heading: 'Back-of-the-Envelope Numbers Every Engineer Memorizes',
        body: 'Keep math rounded and fast (1 day ≈ 86,400 s ≈ 10^5 s for quick QPS!):',
        bullets: [
          '100M DAU × 10 req/day = 1B req/day ÷ 10^5 ≈ 10,000 QPS avg (Peak ≈ 2–3× = 30k QPS).',
          'RAM read ≈ 100 ns | Redis/LAN RTT ≈ 0.5 ms | SSD random read ≈ 0.1 ms | HDD seek ≈ 10 ms | Cross-region RTT ≈ 100–150 ms.',
          'Storage: 1 char = 1 byte | 1 tweet ≈ 300B | 1 photo ≈ 200 KB–2 MB | 1 min HD video ≈ 50–100 MB.',
        ],
      },
    ],
    table: {
      title: 'Availability "Nines" Cheat Sheet',
      headers: ['Availability', 'Max Downtime / Year', 'Max Downtime / Month', 'Typical Tier'],
      rows: [
        ['99% (2 nines)', '3.65 days', '7.3 hours', 'Internal tools'],
        ['99.9% (3 nines)', '8.76 hours', '43.8 mins', 'Standard SaaS API'],
        ['99.99% (4 nines)', '52.6 mins', '4.38 mins', 'High-scale consumer apps'],
        ['99.999% (5 nines)', '5.26 mins', '26.3 secs', 'Payments / Telecom core'],
      ],
    },
    keyPoints: [
      'Use p99 tail latency in interviews — an average of 50 ms can easily hide 1% of users waiting 4 seconds!',
      'Remove Single Points of Failure (SPOFs) everywhere: LB pairs, multi-AZ stateless app pods, primary+standby DB.',
    ],
    qaList: [
      {
        question: 'If an app handles 10M daily uploads averaging 500 KB each, how much storage does 1 year need?',
        answer:
          'Daily: 10^7 × 5×10^5 B = 5 TB/day. Yearly: 5 TB × 365 ≈ 1.8 PB/year (plus 3× replication in S3/blob store!).',
      },
      {
        question: 'Why should API servers stay stateless?',
        answer:
          'Stateless servers store session/state externally in Redis/DB, allowing any LB to route any request to any server and making autoscaling or rolling deploys effortless.',
      },
    ],
  },
  {
    id: 'hld-cap-consistency-sharding',
    track: 'lld',
    number: '38',
    title: 'Distributed Systems: CAP, PACELC, Consistency & Quorum',
    readMin: 9,
    overview:
      'Distributed systems inevitably experience network partitions and clock skew. CAP, PACELC, and Quorum math tell you exactly what guarantees a database can — and cannot — provide.',
    sections: [
      {
        heading: 'CAP & PACELC Theorems',
        body: 'Network Partitions (P) WILL happen in real data centers — so the real choice is CP vs AP:',
        bullets: [
          'CP (Consistency over Availability): rejects/errors writes on the minority side rather than serve stale/conflicting data (banking, inventory, ZooKeeper, etcd, HBase).',
          'AP (Availability over Consistency): every reachable node keeps serving reads/writes, reconciling divergence later (shopping carts, DNS, Cassandra, DynamoDB default).',
          'PACELC extends CAP: "If Partition → A or C; ELSE (normal operation) → trade Latency (L) vs Consistency (C)!"',
        ],
      },
      {
        heading: 'Consistency Models & Leaderless Quorums',
        body: 'From strongest (slowest) to weakest (fastest): Linearizable (Strong) → Sequential → Causal → Read-Your-Writes → Eventual. In Dynamo-style leaderless systems with N replicas, write quorum W, and read quorum R:',
        bullets: [
          'Strong Overlap Rule: W + R > N guarantees every read touches at least one replica holding the latest write! (Classic: N=3, W=2, R=2).',
          'Sloppy Quorum & Hinted Handoff keep writes available during transient outages; Read Repair + Merkle Trees heal silent drift.',
        ],
      },
      {
        heading: 'Distributed Transactions (2PC vs Saga)',
        body: 'Two-Phase Commit (2PC) blocks locks across microservices and stalls if coordinator crashes. Modern microservices use the Saga Pattern: a sequence of local transactions with compensating rollback actions (e.g., ReleaseInventory if ChargeCard fails) plus an Outbox Table for atomic DB+Kafka writes.',
      },
    ],
    formula: 'Strong Quorum Overlap:  W + R > N   (e.g., N = 3, W = 2, R = 2 survives 1 dead node)',
    table: {
      title: 'Sync vs Async Replication',
      headers: ['Mode', 'Write Latency', 'Data Loss on Crash', 'Consistency'],
      rows: [
        ['Synchronous', 'Higher (wait for replica)', 'Zero', 'Strong'],
        ['Asynchronous', 'Very Low', 'Recent writes may be lost', 'Eventual (lag)'],
        ['Semi-Sync (1 ack)', 'Moderate', 'Zero (single DC fail)', 'Balanced prod default'],
      ],
    },
    keyPoints: [
      'Always use Idempotency Keys for retried payments/orders across unreliable networks!',
      'Snowflake ID (64-bit: 41b timestamp + 10b machine + 12b sequence) generates k-sorted globally unique IDs with zero central DB bottleneck.',
    ],
    qaList: [
      {
        question: 'Why does the phrase "pick any 2 of C, A, P" oversimplify CAP?',
        answer:
          'Because you cannot choose to turn off Network Partitions (P) in a distributed network. When a partition occurs, you only choose between returning fresh consistent data (CP, risking downtime) or staying available (AP, risking stale reads).',
      },
      {
        question: 'How does the Transactional Outbox Pattern solve dual-write bugs?',
        answer:
          'Instead of writing to Postgres AND publishing to Kafka separately (which can half-fail), insert the business row and an `outbox_events` row inside ONE local ACID transaction. A relay (CDC/Debezium) reliably streams outbox events to Kafka.',
      },
    ],
  },
  {
    id: 'hld-caching-hashing-kafka',
    track: 'lld',
    number: '39',
    title: 'Caching, Consistent Hashing, Rate Limiters & Message Queues (Kafka)',
    readMin: 9,
    overview:
      'These four building blocks power nearly every high-scale backend: sub-millisecond Redis caches, balanced shard rings, abuse-proof rate limiters, and durable event backbones.',
    sections: [
      {
        heading: 'Caching Strategies & 3 Classic Cache Failures',
        body: 'Pick strategy by read/write ratio:',
        bullets: [
          'Cache-Aside (Lazy): app checks Redis → miss reads DB → populates Redis with TTL.',
          'Write-Through: write DB + Cache synchronously (low stale risk, slower writes). Write-Back: write Cache first, flush DB asynchronously (fastest, crash loss risk).',
          'Cache Stampede (Thundering Herd): hot key expires and 10k reqs slam DB at once → fix with single-flight mutex or jittered TTL.',
          'Cache Penetration: bogus non-existent keys bypass cache forever → cache null/empty marker briefly OR place a Bloom Filter in front.',
          'Cache Avalanche: huge batch expires simultaneously → randomize TTL jitter (±15%).',
        ],
      },
      {
        heading: 'Consistent Hashing & Rate Limiting',
        body: 'Modulo hashing `hash(k) % N` remaps ~90% of keys when adding 1 server. Consistent Hashing maps keys & nodes onto a 0..2^32−1 circular ring with 100–200 virtual nodes (vnodes) so adding/removing a node shifts only ~1/N keys! Rate Limiters: Token Bucket (burst-friendly, O(1)), Leaky Bucket (smooth fixed egress), Sliding Window Counter (Redis Lua atomic INCR + EXPIRE).',
      },
      {
        heading: 'Message Queues: Kafka vs RabbitMQ',
        body: 'Kafka is an append-only distributed commit log organized into Topics → Partitions → Consumer Groups. Messages stay durable on disk for days so multiple independent consumers replay streams in parallel at millions of msgs/sec. RabbitMQ is a smart broker pushing messages to consumers with rich routing keys (great for task queues & per-message ACKs).',
      },
    ],
    diagramTitle: 'Consistent Hashing Ring with Virtual Nodes',
    diagram: `                [ Server A-v1 ]
              /                 \\
      k1 -> (                     ) <- k2
      [ Srv C-v1 ]           [ Srv B-v1 ]
              \\                 /
                [ Server A-v2 ]
  Clockwise walk assigns every key to its next server;
  adding a node only moves ~1/N keys!`,
    keyPoints: [
      'A Bloom Filter is a compact bit array: "Definitely NOT present" (0% false negatives) or "Possibly present" (tiny false positives).',
      'Kafka guarantees strict message ordering ONLY within a single Partition (use `user_id` or `order_id` as partition key!).',
    ],
    qaList: [
      {
        question: 'How do you stop a Cache Stampede when a viral celebrity profile TTL expires?',
        answer:
          'Use a distributed request-coalescing (single-flight) lock so only ONE request queries the DB and refreshes the cache while others wait briefly or receive the slightly stale value (stale-while-revalidate).',
      },
      {
        question: 'In Kafka, if a Topic has 4 partitions and a Consumer Group has 6 consumers, how many sit idle?',
        answer:
          '2 consumers sit idle! Within a single consumer group, each partition is assigned to at most ONE consumer to preserve ordering.',
      },
    ],
  },
  {
    id: 'hld-case-studies',
    track: 'lld',
    number: '40',
    title: 'Classic HLD Case Studies: URL Shortener, Chat, Feed & Notifications',
    readMin: 10,
    overview:
      'Put every CS & HLD concept together across the 4 highest-frequency system design interview questions: TinyURL, WhatsApp, Instagram News Feed, and Notification System.',
    sections: [
      {
        heading: '1. URL Shortener (TinyURL / Bitly)',
        body: 'Generate collision-free 7-char Base62 keys (`62^7 ≈ 3.5 trillion` URLs!) from Snowflake or pre-allocated ZooKeeper/Redis counter ranges. Store `(short_code PK, long_url, user_id, expires_at)` in indexed DB, cache hot redirects in Redis, and return **HTTP 302** (temporary — preserves click analytics) or **301** (permanent — browser caches, less server load).',
      },
      {
        heading: '2. Real-Time Chat (WhatsApp / Slack)',
        body: 'Persistent stateful **WebSockets** routed via Connection Gateway servers (tracked in Redis: `user_id → gateway_host`). Messages flow: Sender → Chat Service → store in wide-column DB (Cassandra/ScyllaDB keyed by `channel_id, message_id`) → push live via recipient’s Gateway OR offline APNs/FCM push notification. Delivery ticks: Sent (server ACK) → Delivered (recipient ACK) → Read (viewport event).',
      },
      {
        heading: '3. Social News Feed (Instagram / X)',
        body: 'Hybrid Fan-out is the golden answer: **Fan-out on Write (Push)** for normal users (append postId into followers’ Redis feed lists immediately — blazing fast reads!). **Fan-out on Read (Pull)** for celebrities (10M+ followers — avoids massive write amplification!). Merge both lists dynamically when the viewer opens Home Feed.',
      },
      {
        heading: '4. Multi-Channel Notification System',
        body: 'API validates & stores notification → pushes to priority Kafka topics (`otp-critical`, `transactional`, `marketing`) → channel workers (Email/SES, SMS/Twilio, Push/FCM/APNs) check user preferences & rate limits → retry with exponential backoff + Dead Letter Queue (DLQ) + idempotency key so users never get spammed twice.',
      },
    ],
    diagramTitle: 'Hybrid News Feed Architecture (Push + Pull)',
    diagram: `Normal User posts  --> [ Push Fan-out Workers ] --> Followers' Redis Feeds
Celebrity posts    --> [ Celebrity Posts Cache  ]
                                                       \\
Viewer loads feed  --> [ Feed Service merges Precomputed Feed + Followed Celebs ]`,
    table: {
      title: 'HLD Blueprint Cheat Sheet',
      headers: ['System', 'Primary Bottleneck', 'Storage Choice', 'Signature Pattern'],
      rows: [
        ['URL Shortener', 'Read-heavy 100:1', 'SQL/NoSQL + Redis', 'Base62 + Counter Ranges + 302'],
        ['WhatsApp Chat', 'Millions of open conns', 'Cassandra + Redis', 'WebSockets + Presence + Seq IDs'],
        ['Instagram Feed', 'Celebrity fan-out', 'SQL + S3/CDN + Redis', 'Hybrid Push/Pull Fan-out'],
        ['Notifications', 'Spikes & flaky providers', 'Kafka + Retry/DLQ', 'Priority queues + Idempotency'],
      ],
    },
    keyPoints: [
      'Always follow the 4-step HLD interview framework: (1) Scope & Requirements (FR/NFR), (2) Estimation, (3) High-Level Diagram + APIs/Schema, (4) Deep Dives & Failure Modes.',
      'Separate large media binaries (images/videos) out of SQL/NoSQL into Object Storage (S3) fronted by a global CDN with pre-signed upload URLs.',
    ],
    qaList: [
      {
        question: 'In TinyURL, should you return HTTP 301 or 302?',
        answer:
          '301 (Permanent) lets browsers cache the redirect locally, slashing server traffic. 302 (Temporary) forces every click through your server first — essential when you need accurate click analytics, geo-tracking, or A/B redirects.',
      },
      {
        question: 'Why does Instagram NOT push celebrity posts to every follower’s feed cache on write?',
        answer:
          'If a celebrity with 50M followers posts once, Push fan-out triggers 50M cache writes causing severe lag ("hotkey write amplification"). Merging celebrity posts lazily at read time keeps both writes and reads fast!',
      },
    ],
  },
];
