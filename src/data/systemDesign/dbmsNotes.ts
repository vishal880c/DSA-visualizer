import type { CsChapter } from './types';

export const DBMS_CHAPTERS: CsChapter[] = [
  {
    id: 'dbms-architecture-er',
    track: 'dbms',
    number: '11',
    title: 'DBMS Architecture, Three-Schema, Keys & ER Modeling',
    readMin: 8,
    overview:
      'A DBMS (Database Management System) manages persistent structured data reliably, supporting concurrent access, declarative querying, security, and crash recovery far beyond flat files.',
    sections: [
      {
        heading: 'Three-Schema Architecture & Data Independence',
        body: 'ANSI/SPARC separates database design into three abstraction layers:',
        bullets: [
          'Internal (Physical) Level: how rows, pages, compression, and B+ Tree indexes are stored on disk.',
          'Conceptual (Logical) Level: tables, columns, relationships, and integrity constraints.',
          'External (View) Level: tailored views exposed to specific user roles (e.g., hiding salary column).',
          'Physical Data Independence: changing storage/indexes does not break table schema. Logical Data Independence: changing table schema does not break external views/apps.',
        ],
      },
      {
        heading: 'Relational Keys (Complete Hierarchy)',
        body: 'Understanding exact key definitions prevents trick MCQ & interview mistakes:',
        bullets: [
          'Super Key (SK): any attribute set that uniquely identifies a row (may include extra redundant columns).',
          'Candidate Key (CK): a MINIMAL Super Key (removing any column breaks uniqueness).',
          'Primary Key (PK): the one Candidate Key chosen as the main row identifier (NOT NULL + UNIQUE).',
          'Alternate Key: Candidate Keys not chosen as Primary Key.',
          'Foreign Key (FK): references PK/Unique key in another table to enforce Referential Integrity.',
          'Composite Key: PK formed by 2+ columns. Surrogate Key: artificial ID (UUID / AUTO_INCREMENT).',
        ],
      },
      {
        heading: 'ER Modeling & Mapping Rules',
        body: 'Convert Entities & Relationships to relational tables cleanly:',
        bullets: [
          'Strong Entity → own table. Weak Entity (double rectangle) → table containing owner’s PK + partial key.',
          '1:1 Relationship → merge or place FK with UNIQUE constraint on either side (prefer total participation side).',
          '1:N Relationship → place FK on the N-side table.',
          'M:N Relationship → ALWAYS create a separate junction/bridge table with (PK1, PK2) as composite PK.',
          'Multivalued Attribute (double oval) → separate table (EntityPK, Attribute).',
        ],
      },
    ],
    keyPoints: [
      'Entity Integrity: Primary Key can NEVER contain NULL. Referential Integrity: Foreign Key must match an existing parent key or be NULL.',
      'Cardinalities (1:1, 1:N, M:N) tell maximum participation; Total Participation (double line) requires minimum 1.',
      'ON DELETE CASCADE deletes child rows automatically; ON DELETE SET NULL nulls FK; RESTRICT blocks deleting referenced parent.',
    ],
    table: {
      title: 'Key Types Quick Matrix',
      headers: ['Key', 'NULL Allowed?', 'Minimal?', 'Count per Table'],
      rows: [
        ['Super Key', 'Yes (if non-PK)', 'Not necessarily', 'Many (≥ 1)'],
        ['Candidate Key', 'Unique (NULL rules vary)', 'Yes', '≥ 1'],
        ['Primary Key', 'Never', 'Yes', 'Exactly 1'],
        ['Foreign Key', 'Yes (unless NOT NULL)', 'N/A', '0 or more'],
      ],
    },
    qaList: [
      {
        question: 'Difference between DBMS and File System?',
        answer:
          'File systems suffer from data redundancy, inconsistency, poor concurrent access control, no declarative query engine, and weak crash atomicity. A DBMS provides ACID transactions, indexing, RBAC security, and structured query optimization.',
      },
      {
        question: 'Can a table have a Unique Key that allows NULL while Primary Key cannot?',
        answer:
          'Yes. Primary Key strictly forbids NULLs (Entity Integrity). In SQL standard (and Postgres/MySQL), a UNIQUE constraint allows NULLs because NULL is treated as "unknown" and not equal to another NULL.',
      },
    ],
  },
  {
    id: 'dbms-relational-algebra-joins',
    track: 'dbms',
    number: '12',
    title: 'Relational Algebra & SQL Joins Deep Dive',
    readMin: 8,
    overview:
      'Relational Algebra is the formal procedural language underlying SQL query optimizers. Understanding its operators and every SQL join variant makes complex queries effortless.',
    sections: [
      {
        heading: 'Core Relational Algebra Operators',
        body: 'Basic operators form a complete foundation; derived operators simplify complex queries:',
        bullets: [
          'Selection (σ): filters ROWS matching a predicate (SQL WHERE).',
          'Projection (π): chooses COLUMNS and removes duplicates in strict algebra (SQL SELECT DISTINCT).',
          'Cartesian Product (×): pairs every row of R with every row of S (|R| × |S| rows).',
          'Union (∪), Set Difference (−), Intersection (∩): require Union-Compatible schemas (same column count & domains).',
          'Rename (ρ): aliases relation/columns (essential for self-joins).',
          'Division (÷): answers "for ALL" queries (e.g., students enrolled in ALL CS courses).',
        ],
      },
      {
        heading: 'All SQL Join Types Explained',
        body: 'Joins combine rows from two tables based on related columns:',
        bullets: [
          'INNER JOIN: only matching rows from both tables.',
          'LEFT (OUTER) JOIN: all rows from left table + matched right rows (NULL if no match).',
          'RIGHT (OUTER) JOIN: all rows from right table + matched left rows (NULL if no match).',
          'FULL OUTER JOIN: all rows from both sides (NULL on missing side). MySQL emulates via LEFT UNION RIGHT.',
          'CROSS JOIN: Cartesian product (m × n rows).',
          'SELF JOIN: joins a table to itself (e.g., Employee ↔ Manager).',
        ],
      },
    ],
    codeTitle: 'Classic Anti-Join & Self-Join Patterns (SQL)',
    codeLang: 'sql',
    code: `-- Employees who earn MORE than their manager (Self Join)
SELECT e.name AS employee, e.salary, m.name AS manager
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary;

-- Customers who have NEVER placed an order (Left Anti-Join)
SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL;`,
    keyPoints: [
      'SQL Logical Execution Order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT/OFFSET.',
      'Because WHERE runs before SELECT, you cannot reference SELECT column aliases inside WHERE.',
      'Use LEFT JOIN ... WHERE right.id IS NULL or NOT EXISTS (safer than NOT IN when NULLs can exist!).',
    ],
    table: {
      title: 'Join Output Size Bounds (Table A = m rows, B = n rows)',
      headers: ['Join Type', 'Minimum Rows', 'Maximum Rows'],
      rows: [
        ['INNER JOIN', '0', 'm × n'],
        ['LEFT OUTER JOIN', 'm', 'm × n'],
        ['FULL OUTER JOIN', 'max(m, n)', 'm × n'],
        ['CROSS JOIN', 'm × n', 'm × n'],
      ],
    },
    qaList: [
      {
        question: 'Why is NOT IN dangerous when a subquery returns NULL?',
        answer:
          'x NOT IN (1, 2, NULL) evaluates to x <> 1 AND x <> 2 AND x <> NULL, which yields UNKNOWN for every row — returning 0 rows! Prefer NOT EXISTS or LEFT JOIN ... IS NULL.',
      },
      {
        question: 'Difference between WHERE and HAVING?',
        answer:
          'WHERE filters individual rows BEFORE grouping (cannot use aggregates like SUM/COUNT). HAVING filters groups AFTER GROUP BY (can use aggregate conditions).',
      },
    ],
  },
  {
    id: 'dbms-sql-master-sheet',
    track: 'dbms',
    number: '13',
    title: 'Complete SQL Master Sheet: Subcommands, CTEs & Window Functions',
    readMin: 10,
    overview:
      'Every backend and placement interview tests SQL command families, correlated subqueries, Common Table Expressions (CTEs), and Window Functions for ranking and running totals.',
    sections: [
      {
        heading: 'SQL Command Families (DDL / DML / DCL / TCL)',
        body: 'Know exact categorization for interviews:',
        bullets: [
          'DDL (Data Definition): CREATE, ALTER, DROP, TRUNCATE, RENAME — auto-commits in most DBs.',
          'DML (Data Manipulation): SELECT, INSERT, UPDATE, DELETE, MERGE — transactional (rollbackable).',
          'DCL (Data Control): GRANT, REVOKE (permissions & roles).',
          'TCL (Transaction Control): COMMIT, ROLLBACK, SAVEPOINT, SET TRANSACTION.',
        ],
      },
      {
        heading: 'Window Functions (Must-Know for Interviews)',
        body: 'Unlike GROUP BY which collapses rows, Window Functions compute values across a sliding partition while keeping every original row intact:',
        bullets: [
          'ROW_NUMBER(): unique sequential numbers (1, 2, 3, 4) — ties broken arbitrarily.',
          'RANK(): ties get same rank with gaps (1, 2, 2, 4).',
          'DENSE_RANK(): ties get same rank with NO gaps (1, 2, 2, 3) — best for Nth highest salary!',
          'LAG(col, n) / LEAD(col, n): read previous or next row without self-join.',
          'SUM(x) OVER (ORDER BY dt): cumulative running total.',
        ],
      },
    ],
    codeTitle: 'Top Interview SQL Patterns (CTEs + Window Functions)',
    codeLang: 'sql',
    code: `-- 1. Nth (2nd) highest DISTINCT salary per department
WITH ranked AS (
  SELECT
    name, dept_id, salary,
    DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT dept_id, name, salary
FROM ranked
WHERE rnk = 2;

-- 2. Running revenue total & day-over-day growth using LAG
SELECT
  order_date,
  daily_rev,
  SUM(daily_rev) OVER (ORDER BY order_date) AS running_total,
  daily_rev - LAG(daily_rev, 1, 0) OVER (ORDER BY order_date) AS delta_prev_day
FROM daily_sales;

-- 3. Remove duplicate emails keeping the smallest id
DELETE FROM users
WHERE id NOT IN (
  SELECT min_id FROM (SELECT MIN(id) AS min_id FROM users GROUP BY email) t
);`,
    table: {
      title: 'DELETE vs TRUNCATE vs DROP',
      headers: ['Feature', 'DELETE', 'TRUNCATE', 'DROP'],
      rows: [
        ['Category', 'DML', 'DDL', 'DDL'],
        ['WHERE clause?', 'Yes', 'No (all rows)', 'No'],
        ['Rollback?', 'Yes (logged per row)', 'Engine-dependent (no in MySQL)', 'No'],
        ['Triggers Fired?', 'Yes', 'No', 'No'],
        ['Schema Kept?', 'Yes', 'Yes', 'No (table deleted)'],
      ],
    },
    keyPoints: [
      'UNION removes duplicates (sorts/hashes internally); UNION ALL keeps duplicates and is much faster.',
      'COALESCE(a, b, c) returns the first non-NULL expression — standard across Postgres, MySQL, Oracle.',
      'Always watch integer division (cast to DECIMAL/NUMERIC when computing averages/percentages).',
    ],
    qaList: [
      {
        question: 'Difference between RANK(), DENSE_RANK(), and ROW_NUMBER() on salaries [100, 90, 90, 80]?',
        answer:
          'ROW_NUMBER: 1, 2, 3, 4. RANK: 1, 2, 2, 4. DENSE_RANK: 1, 2, 2, 3. Always use DENSE_RANK() for "2nd/3rd highest salary" questions.',
      },
      {
        question: 'Difference between a correlated and non-correlated subquery?',
        answer:
          'A non-correlated subquery runs once independently. A correlated subquery references columns from the outer query and executes per outer row (often rewrite as JOIN or EXISTS for speed).',
      },
    ],
  },
  {
    id: 'dbms-fd-closure-cover',
    track: 'dbms',
    number: '14',
    title: 'Functional Dependencies, Attribute Closure & Decomposition',
    readMin: 8,
    overview:
      'Functional Dependencies (FDs) mathematically express integrity rules between columns (X → Y means equal X always implies equal Y). They are the foundation of finding candidate keys and normalizing tables cleanly.',
    sections: [
      {
        heading: 'Armstrong’s Axioms (Sound & Complete)',
        body: 'From given FDs you can derive all logically implied FDs using three core axioms:',
        bullets: [
          'Reflexivity: if Y ⊆ X, then X → Y (trivial FD).',
          'Augmentation: if X → Y, then XZ → YZ.',
          'Transitivity: if X → Y and Y → Z, then X → Z.',
          'Derived helpers: Union (X→Y, X→Z ⇒ X→YZ), Decomposition (X→YZ ⇒ X→Y, X→Z), Pseudo-transitivity.',
        ],
      },
      {
        heading: 'Finding Attribute Closure (X⁺) & Candidate Keys',
        body: 'Start with result = X. Repeatedly scan all FDs: if LHS ⊆ result, add RHS to result until nothing new is added. X is a Super Key iff X⁺ contains ALL attributes of R.',
        bullets: [
          'Essential attributes: columns that NEVER appear on any RHS MUST be inside every Candidate Key!',
          'Useless attributes: columns appearing only on RHS can NEVER be part of a minimal Candidate Key.',
          'Minimal / Canonical Cover (Fc): (1) Split RHS to single attributes, (2) Remove redundant FDs, (3) Remove extraneous LHS attributes.',
        ],
      },
      {
        heading: 'Lossless-Join & Dependency-Preserving Decomposition',
        body: 'When splitting R into R1 and R2: it is Lossless iff (R1 ∩ R2) is a Super Key of R1 OR R2 (so natural join produces ZERO spurious tuples). It is Dependency-Preserving if all original FDs can be verified inside single decomposed tables without joining.',
      },
    ],
    formula: 'Lossless binary split R -> (R1, R2):  (R1 ∩ R2)+ ⊇ R1   OR   (R1 ∩ R2)+ ⊇ R2',
    keyPoints: [
      'BCNF decomposition is ALWAYS lossless, but NOT always dependency-preserving.',
      '3NF synthesis is ALWAYS both lossless AND dependency-preserving.',
      'To test if FD X → Y is redundant, remove it temporarily and check whether Y ∈ X⁺ using the remaining FDs.',
    ],
    qaList: [
      {
        question: 'In R(A,B,C,D) with A → B, B → C, C → D, what is the only Candidate Key?',
        answer:
          'A never appears on the RHS so it must be in every key. Computing A⁺ = {A, B, C, D} = R, so {A} is the unique Candidate Key.',
      },
      {
        question: 'Why do spurious tuples appear in a lossy decomposition?',
        answer:
          'If the common attribute between R1 and R2 isn’t a super key of either side, joining R1 ⋈ R2 matches unrelated rows with duplicate join keys, inventing fake combinations that never existed.',
      },
    ],
  },
  {
    id: 'dbms-normalization-full',
    track: 'dbms',
    number: '15',
    title: 'Normalization Full Guide: 1NF, 2NF, 3NF, BCNF, 4NF & 5NF',
    readMin: 9,
    overview:
      'Normalization systematically breaks bloated tables into smaller, well-structured relations to eliminate redundancy and Insert, Update, and Delete anomalies in transactional (OLTP) databases.',
    sections: [
      {
        heading: 'Step-by-Step Normal Forms',
        body: 'Remember: a Prime Attribute belongs to at least one Candidate Key; a Non-Prime Attribute does not.',
        bullets: [
          '1NF: every cell holds an atomic (indivisible) value — no repeating groups or comma-separated arrays.',
          '2NF: in 1NF + NO Partial Dependency (no Non-Prime attribute depends on a proper subset of a composite Candidate Key). Any table with single-column keys is automatically in 2NF.',
          '3NF: in 2NF + NO Transitive Dependency. Formally, for every non-trivial FD X → Y: either X is a Super Key OR Y is a Prime Attribute.',
          'BCNF (Boyce-Codd NF / 3.5NF): strictly stronger — for EVERY non-trivial FD X → Y, X MUST be a Super Key (no exception for prime RHS).',
          '4NF: in BCNF + NO non-trivial Multivalued Dependency (X ↠ Y) unless X is a Super Key (eliminates independent multi-valued Cartesian bloat like Course ↠ Teacher and Course ↠ Textbook).',
          '5NF (PJNF): no non-trivial Join Dependency not implied by candidate keys (handles 3-way cyclic splits).',
        ],
      },
      {
        heading: 'When to Intentionally Denormalize',
        body: 'Strict normalization excels for write-heavy OLTP integrity. For read-heavy OLAP dashboards, feeds, or reporting, engineers deliberately duplicate summary fields (e.g., storing order_count on users or pre-joined star schemas) to avoid expensive multi-table JOINs.',
      },
    ],
    table: {
      title: 'Normal Forms Cheat Sheet',
      headers: ['NF', 'Eliminates', 'Formal Rule', 'Lossless + Dep-Preserving?'],
      rows: [
        ['1NF', 'Non-atomic values / lists', 'Scalar values only', 'Base'],
        ['2NF', 'Partial dependency', 'Proper subset of CK ↛ Non-Prime', 'Yes'],
        ['3NF', 'Transitive dependency', 'X → Y: X is SK OR Y is Prime', 'Always BOTH'],
        ['BCNF', 'Any non-SK determinant', 'X → Y: X MUST be SK', 'Lossless (dep may break)'],
        ['4NF', 'Multivalued dep (X ↠ Y)', 'X must be SK', 'Lossless'],
      ],
    },
    keyPoints: [
      'If a table has NO overlapping composite keys and is in 3NF, it is usually already in BCNF.',
      'Update Anomaly: modifying one duplicate value leaves stale copies elsewhere. Insert/Delete Anomaly: cannot insert/remove one entity without losing/faking another.',
      'Every 2-attribute table R(A, B) is ALWAYS in BCNF!',
    ],
    qaList: [
      {
        question: 'Give an example of a table in 3NF but NOT in BCNF.',
        answer:
          'Enrollment(Student, Subject, Teacher) where (Student, Subject) → Teacher and Teacher → Subject (each teacher teaches only 1 subject). Candidate keys are (Student, Subject) and (Student, Teacher). Teacher → Subject violates BCNF because Teacher isn’t a super key, yet stays in 3NF because Subject is prime.',
      },
      {
        question: 'Why is 3NF often preferred over BCNF in practice?',
        answer:
          'Because 3NF always guarantees BOTH lossless join AND dependency preservation, letting you enforce business constraints with simple single-table keys instead of expensive cross-table triggers/joins.',
      },
    ],
  },
  {
    id: 'dbms-acid-recoverability',
    track: 'dbms',
    number: '16',
    title: 'Transactions, ACID Properties & Schedule Recoverability',
    readMin: 8,
    overview:
      'A transaction bundles multiple reads/writes into one indivisible unit of work. ACID guarantees reliability even under crashes, power loss, and massive concurrent traffic.',
    sections: [
      {
        heading: 'ACID Deep Dive',
        body: 'Map every letter directly to the database component responsible for enforcing it:',
        bullets: [
          'Atomicity ("All or Nothing"): Undo Log / Rollback segment reverts partial changes on abort or crash.',
          'Consistency: application invariants + DB constraints (PK, FK, CHECK, UNIQUE) hold before and after every transaction.',
          'Isolation: Concurrency Control (2PL / MVCC) ensures concurrent transactions don’t corrupt each other.',
          'Durability: Redo Log / Write-Ahead Log (WAL) + fsync ensures committed data survives sudden power failure.',
        ],
      },
      {
        heading: 'Conflict Serializability & Recoverability',
        body: 'Two operations conflict if they belong to different transactions, access the same row, and at least one is a WRITE.',
        bullets: [
          'Conflict Serializable: build a Precedence (Serialization) Graph with edges Ti → Tj for conflicting ops. The schedule is conflict-serializable iff the graph is a DAG (NO cycle!).',
          'Recoverable Schedule: if T2 reads dirty data written by T1, T1 must COMMIT before T2 commits.',
          'Cascadeless (Avoids Cascading Rollback): T2 can only read values WRITTEN by COMMITTED transactions (prevents dirty reads).',
          'Strict Schedule: T2 can neither read NOR overwrite data written by T1 until T1 commits or aborts (easiest rollback).',
        ],
      },
    ],
    diagramTitle: 'Schedule Containment Hierarchy',
    diagram: `Strict  ⊂  Cascadeless  ⊂  Recoverable  ⊂  All Schedules
(Strict also guarantees no lost blind-overwrite on rollback!)`,
    keyPoints: [
      'Strict ⊂ Cascadeless ⊂ Recoverable. View-serializability is strictly broader than Conflict-serializability (handles blind writes), but testing it is NP-complete.',
      'Blind Write: a transaction writes a data item without ever reading it first.',
      'Transaction states: Active → Partially Committed → Committed (or Failed → Aborted).',
    ],
    qaList: [
      {
        question: 'How do you check whether a concurrent schedule is conflict-serializable?',
        answer:
          'Construct a directed Precedence Graph with one node per transaction. Draw an edge Ti → Tj whenever Ti performs an op before Tj on the same item and at least one is a write. If the graph has NO cycle, it is conflict-serializable (topological order gives the equivalent serial schedule).',
      },
      {
        question: 'Which ACID property is handled mainly by the Recovery Manager vs Concurrency Manager?',
        answer:
          'Atomicity and Durability are handled by the Recovery Manager (WAL, Undo/Redo logs). Isolation is handled by the Concurrency Control Manager (locks/MVCC). Consistency is enforced jointly by constraints and application logic.',
      },
    ],
  },
  {
    id: 'dbms-concurrency-mvcc',
    track: 'dbms',
    number: '17',
    title: 'Concurrency Control: 2PL, Timestamp Ordering & MVCC',
    readMin: 9,
    overview:
      'Running transactions strictly one-by-one kills throughput. Concurrency Control protocols interleave transactions safely while guaranteeing serializability and minimizing deadlocks.',
    sections: [
      {
        heading: 'Two-Phase Locking (2PL)',
        body: 'Locks come in Shared (S — read) and Exclusive (X — write). In 2PL every transaction has two phases: Growing (acquire locks, release none) and Shrinking (release locks, acquire none).',
        bullets: [
          'Basic 2PL: guarantees Conflict Serializability, NOT immune to deadlocks or cascading rollbacks.',
          'Strict 2PL: holds ALL Exclusive (X) locks until commit/abort — eliminates cascading rollbacks (industry classic).',
          'Rigorous 2PL: holds BOTH S and X locks until commit/abort — preserves commit order as serial order.',
        ],
      },
      {
        heading: 'MVCC (Multi-Version Concurrency Control)',
        body: 'Used by PostgreSQL, MySQL InnoDB, and Oracle so readers NEVER block writers and writers NEVER block readers!',
        bullets: [
          'Every UPDATE creates a new version of the row stamped with transaction ID (xmin/xmax in Postgres).',
          'Readers see only versions committed before their snapshot ID — completely lock-free reads.',
          'Background cleanup (VACUUM in Postgres / purge thread in InnoDB) reclaims obsolete old row versions.',
        ],
      },
      {
        heading: 'Deadlock Prevention (Timestamp-based)',
        body: 'Compare timestamps of requesting Ti vs holder Tj:',
        bullets: [
          'Wait-Die (Non-preemptive): older waits; younger aborts ("dies") and restarts with same timestamp.',
          'Wound-Wait (Preemptive): older aborts ("wounds") younger; younger waits.',
        ],
      },
    ],
    table: {
      title: 'Locking Strategies Comparison',
      headers: ['Strategy', 'Readers Block Writers?', 'Contention Fit', 'Examples'],
      rows: [
        ['Pessimistic (SELECT FOR UPDATE)', 'Yes', 'High contention (booking/wallet)', 'Ticket systems, banking'],
        ['Optimistic (version col check)', 'No', 'Low contention (read-heavy)', 'E-commerce profiles, CMS'],
        ['MVCC Snapshot', 'Never', 'Balanced OLTP workloads', 'PostgreSQL, MySQL InnoDB'],
      ],
    },
    keyPoints: [
      'Basic 2PL enforces serializability via Lock Point (moment last lock is acquired), but still allows deadlocks.',
      'Optimistic Locking uses UPDATE items SET qty = 4, version = version + 1 WHERE id = 1 AND version = 3; if rows_affected == 0, retry!',
    ],
    qaList: [
      {
        question: 'In Wait-Die and Wound-Wait, why must a restarted transaction keep its ORIGINAL timestamp?',
        answer:
          'To prevent starvation! Keeping its original older timestamp guarantees it eventually becomes the oldest transaction and completes without being repeatedly aborted.',
      },
      {
        question: 'Why does PostgreSQL run VACUUM?',
        answer:
          'Because Postgres MVCC keeps dead old tuple versions in the table heap when rows are updated/deleted. VACUUM marks dead space reusable and prevents transaction ID wraparound.',
      },
    ],
  },
  {
    id: 'dbms-isolation-wal',
    track: 'dbms',
    number: '18',
    title: 'SQL Isolation Levels, Anomalies & WAL Crash Recovery',
    readMin: 8,
    overview:
      'SQL defines four standard isolation levels trading strict correctness against concurrency throughput. Underneath, Write-Ahead Logging (WAL) guarantees durable crash recovery.',
    sections: [
      {
        heading: 'Concurrency Read Anomalies',
        body: 'Memorize the exact distinction between the three classic anomalies (plus Write Skew):',
        bullets: [
          'Dirty Read: reading uncommitted writes from another transaction that may later roll back.',
          'Non-Repeatable (Fuzzy) Read: re-reading the exact same row within one transaction yields a DIFFERENT updated value.',
          'Phantom Read: re-running the same range query (WHERE salary > 50k) returns brand-new inserted rows.',
          'Write Skew (Snapshot Isolation trap): two transactions read overlapping data and update disjoint rows, breaking a cross-row invariant (e.g., both on-call doctors take leave simultaneously).',
        ],
      },
      {
        heading: 'WAL & ARIES Recovery Protocol',
        body: 'Databases never randomly overwrite disk data pages first because random writes are slow and power loss mid-write corrupts pages. Instead, they sequentially append changes to a Write-Ahead Log (WAL) and fsync it first.',
        bullets: [
          'ARIES 3 Phases after crash: (1) Analysis — find dirty pages & active transactions at crash, (2) Redo — replay history forward from checkpoint to restore state, (3) Undo — roll back uncommitted transactions using Undo logs.',
          'Steal / No-Force policy: fast runtime (dirty pages can flush anytime; committed pages don’t need immediate random flush since Redo log is durable).',
        ],
      },
    ],
    table: {
      title: 'SQL Isolation Levels Matrix',
      headers: ['Level', 'Dirty Read', 'Non-Repeatable', 'Phantom', 'Typical Default'],
      rows: [
        ['Read Uncommitted', 'Yes', 'Yes', 'Yes', 'Rare (dirty analytics)'],
        ['Read Committed', 'No', 'Yes', 'Yes', 'PostgreSQL, Oracle, SQL Server'],
        ['Repeatable Read', 'No', 'No', 'Possible (No in InnoDB gap locks)', 'MySQL InnoDB'],
        ['Serializable', 'No', 'No', 'No', 'Financial ledgers'],
      ],
    },
    keyPoints: [
      'Rule of thumb: PostgreSQL defaults to Read Committed; MySQL InnoDB defaults to Repeatable Read.',
      'Checkpoints bound how far back crash recovery must replay the WAL log.',
      'WAL turns slow random disk updates into fast sequential appends.',
    ],
    qaList: [
      {
        question: 'Difference between Non-Repeatable Read and Phantom Read?',
        answer:
          'Non-Repeatable Read affects an EXISTING single row being UPDATEd or DELETEd between two reads. Phantom Read affects the SET of rows matching a WHERE range when another transaction INSERTs a new matching row.',
      },
      {
        question: 'How does Write-Ahead Logging survive a sudden power cut mid-transaction?',
        answer:
          'Because log records hit durable storage before data pages are modified. On reboot, Redo replays committed writes that hadn’t reached data pages yet, and Undo reverts uncommitted writes that had already flushed.',
      },
    ],
  },
  {
    id: 'dbms-indexing-btree',
    track: 'dbms',
    number: '19',
    title: 'Indexing Deep Dive: B Tree, B+ Tree, Clustered & Covering Indexes',
    readMin: 10,
    overview:
      'Indexes turn O(N) full table scans into O(log N) shallow tree traversals. Understanding B+ Trees, clustered storage, and composite index column ordering separates great backend engineers from beginners.',
    sections: [
      {
        heading: 'Why Databases Use B+ Trees (Not BST or Plain B-Trees)',
        body: 'BST/AVL/Red-Black trees are binary (huge height → dozens of slow disk reads). B+ Trees have very high branching factor (hundreds of keys per 4–16 KB disk page), so even 100 million rows sit in a tree only 3–4 levels tall!',
        bullets: [
          'B-Tree: stores data pointers in BOTH internal and leaf nodes (fewer keys fit per internal node → taller tree; slower range scans).',
          'B+ Tree: internal nodes hold ONLY routing keys; ALL data/row pointers live in leaf nodes linked horizontally like a doubly linked list — blazing-fast BETWEEN, >, <, and ORDER BY scans.',
        ],
      },
      {
        heading: 'Clustered, Secondary, Composite & Covering Indexes',
        body: 'Choose the right index shape for each access pattern:',
        bullets: [
          'Clustered Index: physically sorts the table rows themselves (MAX 1 per table, usually Primary Key in InnoDB).',
          'Secondary (Non-Clustered) Index: separate sorted B+ Tree storing indexed columns + pointer to row (PK in InnoDB / TID in Postgres).',
          'Composite Index (a, b, c) — Leftmost Prefix Rule: speeds up (a), (a, b), and (a, b, c). Does NOT accelerate standalone (b) or (c)! Put equality columns (=) first, range columns (>, BETWEEN) last.',
          'Covering Index: contains ALL columns used in SELECT + WHERE, allowing an Index-Only Scan without touching the table heap.',
        ],
      },
    ],
    diagramTitle: 'B+ Tree (Height = 3 can index tens of millions of rows)',
    diagram: `                  [ 50 | 120 ]                  <- Root (keys only)
                /      |       \\
         [20|35]    [75|95]    [150|200]        <- Internal nodes
         /  |  \\    /  |  \\     /   |   \\
       [L]->[L]->[L]->[L]->[L]->[L]->[L]->[L]   <- Doubly-linked leaves (fast ranges!)`,
    codeTitle: 'Optimal Composite & Covering Index Example (SQL)',
    codeLang: 'sql',
    code: `-- Query: active orders for a user sorted by newest first
SELECT order_id, total_amount
FROM orders
WHERE user_id = 42 AND status = 'PAID'
ORDER BY created_at DESC
LIMIT 20;

-- Equality columns first, ORDER BY / range column last (+ INCLUDE for covering scan)
CREATE INDEX idx_orders_user_status_created
ON orders (user_id, status, created_at DESC)
INCLUDE (order_id, total_amount); -- PostgreSQL syntax`,
    pitfalls: [
      'Applying functions to indexed columns (WHERE LOWER(email) = ...) disables normal B+ Tree indexes — use functional indexes.',
      'Leading wildcard LIKE "%term" disables B+ Tree (use trigram/inverted full-text index instead); prefix LIKE "term%" still uses the index.',
      'Over-indexing hurts INSERT/UPDATE/DELETE speed because every index must stay updated on every write.',
    ],
    keyPoints: [
      'Low-cardinality columns (e.g., boolean is_active, gender) rarely benefit from standalone B+ Tree indexes.',
      'Sparse Index: 1 entry per data block (requires physically sorted file). Dense Index: 1 entry per record.',
      'Hash Index gives O(1) equality lookups (=) only — zero support for ranges or ORDER BY.',
    ],
    qaList: [
      {
        question: 'Why does InnoDB favor sequential integer/UUIDv7 PKs over random UUIDv4?',
        answer:
          'Because InnoDB rows are physically clustered by Primary Key. Random UUIDv4 inserts land in the middle of random leaf pages, causing constant expensive page splits, fragmentation, and wasted RAM cache.',
      },
      {
        question: 'Why can a composite index (a, b) NOT serve WHERE b = 5 efficiently?',
        answer:
          'Because keys are sorted first by a, then by b only within equal a values. Without filtering on a, matching b values are scattered everywhere across the entire leaf chain.',
      },
    ],
  },
  {
    id: 'dbms-query-opt-nosql-scaling',
    track: 'dbms',
    number: '20',
    title: 'EXPLAIN Plans, SQL vs NoSQL, Replication & Sharding',
    readMin: 9,
    overview:
      'Scaling a real production database requires reading query execution plans, choosing between relational and NoSQL engines, and horizontally scaling reads (replicas) and writes (sharding).',
    sections: [
      {
        heading: 'Reading EXPLAIN ANALYZE',
        body: 'Always inspect actual execution plans before guessing performance fixes:',
        bullets: [
          'Seq Scan / Full Table Scan: reads every row (danger sign on large tables).',
          'Index Scan / Index Only Scan: jumps directly via B+ Tree (target!).',
          'Join Algorithms: Nested Loop Join (small outer + indexed inner), Hash Join (unsorted big tables in RAM), Sort-Merge Join (pre-sorted big inputs).',
          'Watch estimated rows vs actual rows — huge mismatch means run ANALYZE to refresh statistics.',
        ],
      },
      {
        heading: 'SQL vs NoSQL Categories',
        body: 'Pick the right storage model for your workload:',
        bullets: [
          'Relational (PostgreSQL, MySQL): strict schema, complex JOINs, ACID multi-row transactions.',
          'Document (MongoDB): JSON-like nested aggregates, flexible schema — ideal for catalogs, CMS, profiles.',
          'Key-Value (Redis, DynamoDB): ultra-low latency (<1 ms) lookups, sessions, caches, counters.',
          'Wide-Column (Cassandra, ScyllaDB): massive write throughput, time-series, chat message history.',
          'Graph (Neo4j): deep multi-hop traversals (fraud rings, social friend-of-friend).',
        ],
      },
      {
        heading: 'Scaling: Read Replicas, Partitioning & Sharding',
        body: 'Scale vertically first, then add Read Replicas (scales read-heavy traffic; mind replication lag!). Use Table Partitioning (range/hash within 1 node) to keep indexes smaller. Finally use Horizontal Sharding across multiple independent servers when writes or storage exceed one machine — pick a high-cardinality shard key to avoid hot shards.',
      },
    ],
    table: {
      title: 'SQL vs NoSQL Trade-Offs',
      headers: ['Dimension', 'SQL (RDBMS)', 'NoSQL'],
      rows: [
        ['Schema', 'Rigid, enforced on write', 'Flexible / schema-on-read'],
        ['Joins', 'First-class & optimized', 'Limited (denormalize data)'],
        ['Transactions', 'Full multi-row ACID', 'Often single-document / eventual'],
        ['Horizontal Scale', 'Harder (sharding)', 'Built-in (hash ring/partitions)'],
      ],
    },
    keyPoints: [
      'Avoid the N+1 query problem (1 query for parents + N queries per child) using JOINs, batch IN queries, or DataLoader.',
      'Use cursor/keyset pagination (WHERE id > last_id LIMIT 20) instead of large OFFSET 100000 which scans and discards 100k rows.',
      'Avoid cross-shard JOINs and distributed 2-phase commits when designing shard keys.',
    ],
    qaList: [
      {
        question: 'Why is OFFSET 100000 LIMIT 20 slow in SQL?',
        answer:
          'The database still has to fetch, sort, and discard the first 100,000 rows before returning 20. Keyset/cursor pagination (WHERE id > :cursor ORDER BY id LIMIT 20) seeks directly via B+ Tree in O(log N).',
      },
      {
        question: 'What is replication lag and how do you handle "read-your-own-writes"?',
        answer:
          'Asynchronous replicas trail the primary by milliseconds to seconds, so a user updating their profile may briefly see stale data. Route that user’s reads to the Primary for a short window (e.g., 5 seconds) after their write.',
      },
    ],
  },
];
