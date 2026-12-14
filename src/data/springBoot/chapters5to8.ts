import type { SpringBootChapter } from '../../types/springBoot';

export const CHAPTERS_5_TO_8: SpringBootChapter[] = [
  {
    id: 'sb-ch05-web-runtime-concurrency',
    order: 5,
    track: 'core-web',
    title: 'Chapter 5: Web Runtime, Validation, & API Concurrency',
    shortTitle: 'Runtime & Concurrency',
    estimatedMinutes: 20,
    overview:
      'Compare blocking MVC, MVC Async, Virtual Threads, and reactive WebFlux; choose Polling vs SSE vs WebSockets; match validation boundaries; and enforce ETag/If-Match preconditions and POST idempotency keys.',
    subtopics: [
      '5.1 Blocking vs Async vs Nonblocking',
      '5.2 MVC vs Virtual Threads vs WebFlux',
      '5.3 Polling, SSE & WebSockets',
      '5.4 Validation at Handler Boundaries',
      '5.5 ETag Preconditions & Idempotent POST',
    ],
    sections: [
      {
        id: '5.1-5.2',
        title: '5.1–5.2 Blocking, Async, Virtual Threads, and WebFlux',
        summary: 'Changing the concurrency model changes who waits—it never removes downstream database or network latency.',
        paragraphs: [
          'Traditional MVC assigns one platform servlet thread per request. MVC Async (such as returning Callable<Availability>) frees the servlet container thread while a worker completes blocking work—so a slow call still occupies a worker thread.',
          'Virtual threads (Java 21+/25 with spring.threads.virtual.enabled=true) make waiting cheap at high thread counts, yet database pools (HikariCP) and downstream sockets remain finite! WebFlux uses nonblocking event-loop continuations (Mono/Flux); never block an event-loop thread with JDBC/JPA calls.',
        ],
        table: {
          headers: ['Model', 'Typical Fit', 'Common Mistake'],
          rows: [
            ['MVC (Platform threads)', 'Familiar synchronous I/O, JPA, servlet ecosystem.', 'Letting downstream requests block indefinitely without timeouts.'],
            ['MVC Async (Callable)', 'Requests delegating slow work to bounded executors.', 'Assuming freeing the servlet thread makes blocking work free.'],
            ['MVC + Virtual Threads', 'High-concurrency I/O-bound blocking Java 25 services.', 'Assuming virtual threads create extra DB pool connections or CPU.'],
            ['WebFlux (Mono/Flux)', 'End-to-end nonblocking stacks, R2DBC, streaming.', 'Calling blocking JPA/JDBC or .subscribe() inside handlers.'],
          ],
        },
        codeSnippets: [
          {
            title: 'Illustrative WebFlux reactive read',
            language: 'java',
            code: `@GetMapping("/stock/{id}")
Mono<ResponseEntity<StockView>> find(@PathVariable long id) {
    return stock.findById(id)
            .map(ResponseEntity::ok)
            .defaultIfEmpty(ResponseEntity.notFound().build());
}`,
          },
        ],
      },
      {
        id: '5.3',
        title: '5.3 Request Streams and Browser Connections',
        summary: 'Choose between GET polling, Server-Sent Events (SseEmitter), WebSocket, and finite HTTP streaming.',
        paragraphs: [
          'Use polling when simplicity wins and update intervals are modest. Use SSE (SseEmitter in MVC) for server-to-browser one-way progress updates, WebSocket for bidirectional interactive messaging, and verify reverse proxies do not buffer streams indefinitely.',
        ],
        table: {
          headers: ['Need', 'Option', 'Critical Design Check'],
          rows: [
            ['Check current export job status', 'Polling with GET', 'Pick polling cadence to avoid server overload.'],
            ['Push server progress to browser', 'SSE (SseEmitter)', 'Handle reconnects, heartbeats, and proxy buffering.'],
            ['Interactive two-way chat/canvas', 'WebSocket', 'Manage session auth, message limits, and cleanup.'],
            ['Download finite file', 'HTTP Streaming / Signed URL', 'Clean up streams and check timeout bounds.'],
          ],
        },
      },
      {
        id: '5.4',
        title: '5.4 Validation That Matches the Boundary',
        summary: 'Conversion errors, DTO @Valid checks, method parameter constraints, and DB constraints fail at different layers.',
        paragraphs: [
          'Spring MVC natively validates Jakarta constraints placed directly on controller handler parameters (like @RequestParam @Min(1) @Max(100) int size). Avoid slapping class-level @Validated onto controllers just to enable parameter validation; save service-layer validation for invariants shared with non-HTTP callers.',
        ],
        codeSnippets: [
          {
            title: 'Bounded controller parameter validation',
            language: 'java',
            code: `@GetMapping("/items")
List<ItemName> items(
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
    return search.first(size);
}`,
          },
        ],
      },
      {
        id: '5.5',
        title: '5.5 HTTP Preconditions and Retry-Safe Writes',
        summary: 'Prevent lost updates with strong ETags / If-Match (412/428) and make POST retries safe via scoped idempotency keys.',
        paragraphs: [
          'GET requests can send If-None-Match to receive 304 Not Modified when unchanged. Updates use If-Match with a strong ETag ("v12"); if the database version changed before the atomic write, return 412 Precondition Failed (or 428 Precondition Required if omitted when required).',
          'For POST mutations across flaky networks, store a unique (callerScope, idempotencyKey) pair alongside a request payload fingerprint and recorded outcome in the same local transaction where possible: identical retries replay the saved response, while reusing the key with a different body is rejected.',
        ],
        flow: {
          title: 'Retry-Safe POST with Idempotency Key',
          steps: [
            'First attempt claims scoped key -> Commits business state + result',
            'Timeout occurs -> Client safely retries same key',
            'Server verifies matching payload fingerprint -> Replays stored response (409/422 if payload differs)',
          ],
        },
        codeSnippets: [
          {
            title: 'Conditional PUT enforcing strong ETag version',
            language: 'http',
            code: `PUT /items/7 HTTP/1.1
If-Match: "v12"
Content-Type: application/json

{"name":"Desk lamp","price":29.90,"stock":12}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Virtual threads make blocking I/O cheap per request, NOT database connection pools or CPU faster.',
      'Use strong ETags + If-Match (412) for optimistic HTTP concurrency and scoped idempotency keys for retry-safe POSTs.',
    ],
  },
  {
    id: 'sb-ch06-data-access',
    order: 6,
    track: 'core-web',
    title: 'Chapter 6: Spring Boot Data Access',
    shortTitle: 'Spring Data & JDBC',
    estimatedMinutes: 30,
    overview:
      'Follow database calls through DataSource, JDBC, JPA, and Spring Data JPA repositories; master derived queries, JPQL, pagination (Page vs Slice vs keyset), projections, Hibernate lifecycle/caching/cascading, HikariCP pools, Flyway migrations, JdbcTemplate/JdbcClient, and query diagnostics.',
    subtopics: [
      '6.1–6.2 DataSource, JPA & Repository Hierarchy',
      '6.3 Derived Queries, @Query, Paging & Projections',
      '6.4 Hibernate Entity States, Lazy/Eager & HikariCP',
      '6.5–6.6 H2, PostgreSQL, MySQL & JdbcTemplate',
      '6.7 Flyway Migrations & JdbcClient',
      '6.8 Diagnosing Slow Repository Queries',
    ],
    sections: [
      {
        id: '6.1-6.2',
        title: '6.1–6.2 Data Access Stack & Repository Hierarchy',
        summary: 'Spring Data generates proxy implementations at startup over EntityManager and JDBC DataSource.',
        paragraphs: [
          'Your service calls a Spring Data interface such as JpaRepository<Product, Long>, which inherits CrudRepository, ListCrudRepository, and PagingAndSortingRepository. Underlying SQL runs via Hibernate ORM, EntityManager, JDBC PreparedStatements, and a HikariCP connection pool.',
        ],
        flow: {
          title: 'Repository Read Trace',
          steps: [
            'Service calls products.findById(7L)',
            'Spring Data proxy delegates to EntityManager',
            'Hibernate builds parameterized SQL',
            'HikariCP lends JDBC Connection',
            'Result mapped back to managed Product',
          ],
        },
      },
      {
        id: '6.3',
        title: '6.3 Spring Data JPA Operations, Queries, Paging, and Projections',
        summary: 'Pick findById vs getReferenceById vs Page vs Slice vs projections consciously.',
        paragraphs: [
          'Remember: existsByName(name) alone does NOT prevent duplicate inserts under race conditions—always pair it with a database UNIQUE constraint! Use Page when callers truly need total row counts (running an extra COUNT query), Slice for "Load More" next-page checks without totals, or keyset pagination for deep offsets.',
          'JPQL queries reference Java entity and field names (Product p, p.stock), whereas nativeQuery = true uses physical SQL table and column names. Always pass values via @Param.',
        ],
        table: {
          headers: ['Method', 'Behavior & Caveats'],
          rows: [
            ['findById(id)', 'Eagerly returns Optional<Product>; checks L1 persistence context first.'],
            ['getReferenceById(id)', 'Returns lazy reference proxy; fails later if row missing when accessed.'],
            ['save(entity)', 'Calls persist() if ID is null/new, otherwise merge(). Always use returned instance.'],
            ['saveAndFlush(entity)', 'Forces SQL execution inside current transaction (does NOT commit!).'],
            ['findAll(Pageable)', 'Returns Page<T> (with COUNT query) or Slice<T> (next-page check only).'],
          ],
        },
        codeSnippets: [
          {
            title: 'Derived queries, @Query JPQL & Service DTO projection',
            language: 'java',
            code: `interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsByName(String name);
    List<Product> findByStockGreaterThanOrderByIdAsc(int minimum);
    List<Product> findByNameContainingIgnoreCase(String search);
    Optional<Product> findFirstByOrderByPriceDescIdAsc();

    @Query("""
           select p from Product p
           where p.stock > :minimum
           order by p.id
           """)
    List<Product> findAvailable(@Param("minimum") int minimum);
}

@Service
class StockLookup {
    private final ProductRepository products;
    StockLookup(ProductRepository products) { this.products = products; }

    @Transactional(readOnly = true)
    public List<ProductResponse> available() {
        return products.findByStockGreaterThanOrderByIdAsc(0)
                .stream().map(Product::toResponse).toList();
    }
}`,
          },
        ],
      },
      {
        id: '6.4',
        title: '6.4 Hibernate Essentials, Relationships & HikariCP',
        summary: 'Separate Flush from Commit, L1 from L2 cache, and size HikariCP pools against replica count.',
        paragraphs: [
          'Flush sends SQL statements to the database inside the active transaction; Commit makes them durable across transactions. Hibernate’s L1 cache is the transaction-scoped persistence context (identity map). L2 cache is an optional cross-context cache that requires careful invalidation analysis.',
          'Keep Open Session/EntityManager in View disabled (spring.jpa.open-in-view=false) and fetch needed associations inside the service transaction. Use CascadeType.PERSIST + orphanRemoval = true only when child rows (OrderLine) have no life outside the parent (Order)—never cascade remove to shared categories.',
        ],
        codeSnippets: [
          {
            title: 'Bounded HikariCP pool configuration',
            language: 'properties',
            code: `# 12 connections x 3 replicas = ~36 DB connections max
spring.datasource.hikari.maximum-pool-size=12
spring.datasource.hikari.connection-timeout=1500`,
          },
        ],
      },
      {
        id: '6.5-6.7',
        title: '6.5–6.7 H2, PostgreSQL, MySQL, JdbcTemplate, JdbcClient & Flyway',
        summary: 'Use H2 only for local/disposable drills; run schema migrations via Flyway + validate DDL mode in production.',
        paragraphs: [
          'Tests passing on H2 do not guarantee identical SQL types, locking, or collations on PostgreSQL or MySQL. Pair spring-boot-starter-flyway + org.flywaydb:flyway-database-postgresql with spring.jpa.hibernate.ddl-auto=validate in PostgreSQL deployments.',
          'For direct SQL projections without entity overhead, Boot supports both JdbcTemplate (with RowMapper<T>) and the modern fluent JdbcClient.',
        ],
        codeSnippets: [
          {
            title: 'PostgreSQL profile & Flyway V1__create_products.sql',
            language: 'sql',
            code: `-- src/main/resources/db/migration/V1__create_products.sql
create table products (
    id bigint generated by default as identity primary key,
    name varchar(120) not null,
    price numeric(12, 2) not null check (price >= 0),
    stock integer not null check (stock >= 0)
);`,
          },
          {
            title: 'Direct SQL read with JdbcTemplate & RowMapper',
            language: 'java',
            code: `record CatalogLine(long id, String name) {}

class CatalogReads {
    List<CatalogLine> available(JdbcTemplate jdbc, int minimum) {
        RowMapper<CatalogLine> map = (rs, rowNum) ->
                new CatalogLine(rs.getLong("id"), rs.getString("name"));
        return jdbc.query("""
                select id, name from products
                where stock >= ? order by id
                """, map, minimum);
    }
}`,
          },
        ],
      },
      {
        id: '6.8',
        title: '6.8 Diagnosing a Slow Repository Query Before Tuning',
        summary: 'Measure statement count, pool wait time, and execution plans before adding blind indexes.',
        paragraphs: [
          'Enable logging.level.org.hibernate.SQL=DEBUG and spring.jpa.properties.hibernate.generate_statistics=true strictly in controlled local/test environments to spot extra queries after serialization (N+1), expensive COUNT queries (switch Page to Slice), deep offset scans (switch to keyset pagination), or pool wait time.',
        ],
      },
    ],
    revisionBullets: [
      'Disable spring.jpa.open-in-view=false and map DTOs inside @Transactional services.',
      'Use Flyway migrations + ddl-auto=validate for persistent PostgreSQL/MySQL databases; never use create-drop in production.',
      'Size HikariCP across total replica count (poolSize x replicas) and keep slow HTTP calls outside transactions.',
    ],
  },
  {
    id: 'sb-ch07-transactions-aop',
    order: 7,
    track: 'core-web',
    title: 'Chapter 7: Transaction Management and AOP',
    shortTitle: 'Transactions & AOP',
    estimatedMinutes: 25,
    overview:
      'Use @Transactional as an atomic commit boundary, understand ACID, checked vs unchecked rollback rules, propagation (REQUIRED vs REQUIRES_NEW vs NESTED) and isolation levels, Spring AOP proxies, CGLIB vs JDK dynamic proxies, and self-invocation pitfalls.',
    subtopics: [
      '7.1–7.4 Commit Boundary, ACID & @Transactional',
      '7.5–7.7 Isolation Levels & Propagation Matrix',
      '7.8 Self-Invocation Proxy Bypass Pitfall',
      '7.9 AOP Advice (@Before/@After/@Around) & Proxies',
      '7.10 Rollback Across Two Service Methods',
    ],
    sections: [
      {
        id: '7.1-7.4',
        title: '7.1–7.4 Transaction Boundaries, ACID & @Transactional',
        summary: 'Group dependent database writes (such as order + outbox insert) under one atomic commit boundary.',
        paragraphs: [
          'Spring wraps @Transactional beans in a proxy that opens a transaction before the method runs, commits on normal return, and rolls back automatically on unchecked RuntimeException/Error (checked exceptions do not roll back unless rollbackFor is declared).',
          'For pure reads, @Transactional(readOnly = true) signals intent and skips unnecessary dirty checking.',
        ],
        flow: {
          title: 'Joined Transaction Flow',
          steps: [
            'Caller invokes OrderService proxy',
            'Proxy starts DB transaction',
            'OrderRepository & OutboxRepository share transaction',
            'Normal return commits both; exception rolls back both',
          ],
        },
        codeSnippets: [
          {
            title: 'Atomic Checkout saving Order + Outbox together',
            language: 'java',
            code: `@Service
public class OrderService {
    private final OrderRepository orders;
    private final OutboxRepository outbox;

    public OrderService(OrderRepository orders, OutboxRepository outbox) {
        this.orders = orders;
        this.outbox = outbox;
    }

    @Transactional
    public Order placeOrder(OrderRequest req) {
        Order saved = orders.save(new Order(req));
        outbox.save(OutboxEvent.orderCreated(saved));
        return saved; // If outbox fails, order insert also rolls back
    }
}`,
          },
        ],
      },
      {
        id: '7.5-7.7',
        title: '7.5–7.7 Propagation and Isolation Levels',
        summary: 'Propagation decides transaction participation across method boundaries; isolation governs concurrent transaction visibility.',
        paragraphs: [
          'REQUIRED (default) joins an active transaction or starts a new one. Beware catching an inner REQUIRED exception: the inner scope marks the shared physical transaction rollback-only, causing UnexpectedRollbackException when the outer method attempts to commit! REQUIRES_NEW suspends the outer transaction and borrows a SECOND pool connection—which can exhaust pools under load.',
        ],
        table: {
          headers: ['Propagation', 'Existing Transaction Present', 'No Transaction Present'],
          rows: [
            ['REQUIRED (default)', 'Join existing transaction.', 'Start new transaction.'],
            ['REQUIRES_NEW', 'Suspend outer; start independent tx (borrows 2nd connection).', 'Start new transaction.'],
            ['NESTED', 'JDBC savepoint (does NOT rewind JPA memory state!).', 'Behave like REQUIRED.'],
            ['SUPPORTS / MANDATORY', 'Participate in existing.', 'SUPPORTS: non-tx; MANDATORY: throws exception.'],
            ['NOT_SUPPORTED / NEVER', 'NOT_SUPPORTED suspends; NEVER throws.', 'Run without physical transaction.'],
          ],
        },
        secondaryTable: {
          headers: ['Isolation Level', 'Concurrency Protection & Tradeoff'],
          rows: [
            ['READ_UNCOMMITTED', 'Lowest isolation; dirty reads may occur (engine-dependent).'],
            ['READ_COMMITTED', 'Prevents dirty reads; repeat reads can see newly committed rows.'],
            ['REPEATABLE_READ', 'Protects repeated reads of same rows; phantoms/conflicts vary by DB.'],
            ['SERIALIZABLE', 'Equivalent to serial execution; aborts conflicts requiring safe retry.'],
          ],
        },
      },
      {
        id: '7.8-7.10',
        title: '7.8–7.10 Self-Invocation, AOP Proxies, and Rollback Analysis',
        summary: 'Calling this.writeAudit() inside the same bean bypasses Spring’s proxy—split independent advised boundaries into a collaborator bean.',
        paragraphs: [
          'Spring AOP creates class-based CGLIB proxies by default (or interface JDK dynamic proxies when spring.aop.proxy-target-class=false). Because CGLIB subclasses the target, final or private methods cannot be advised, and direct self-calls on this bypass the proxy entirely.',
          'Register @Aspect classes with @Component (because @Aspect alone is not a stereotype). In @Around advice, always invoke proceed() once and preserve return values or exceptions.',
        ],
        flow: {
          title: 'How a Spring AOP Proxy Intercepts Calls',
          steps: [
            'Caller holds proxy reference',
            'Proxy intercepts eligible public call',
            'Advice runs (@Before / @Around / Transaction)',
            'Target method executes & returns',
          ],
        },
        table: {
          headers: ['Advice Type', 'When It Runs & Rule'],
          rows: [
            ['@Before', 'Before target execution (lightweight context/audit setup).'],
            ['@After', 'Finally-style cleanup after normal return or exception.'],
            ['@AfterReturning', 'After normal return without modifying the returned reference.'],
            ['@AfterThrowing', 'When target throws matching exception (never log secrets).'],
            ['@Around', 'Wraps call via ProceedingJoinPoint.proceed() for timing/retries.'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Self-invocation (this.otherMethod()) skips Spring’s AOP/Transactional proxy—extract to a collaborator bean.',
      'REQUIRES_NEW opens an independent transaction and holds a second HikariCP connection simultaneously.',
      'CGLIB proxies cannot advise private/final methods; @Aspect classes still require @Component or @Bean.',
    ],
  },
  {
    id: 'sb-ch08-product-crud-api',
    order: 8,
    track: 'core-web',
    title: 'Chapter 8: Build a Product CRUD API',
    shortTitle: 'Product CRUD API',
    estimatedMinutes: 30,
    overview:
      'Build the complete end-to-end Product Catalog REST API using Spring Boot 4.2, Java 25 records, H2 in-memory storage, Bean Validation, JPA persistence, @RestControllerAdvice ProblemDetail errors, and curl verification.',
    subtopics: [
      '8.1–8.2 API Contract & 4-Route Data Model',
      '8.3 Maven POM, Entry Class & Properties',
      '8.4 DTO Records & Product Entity',
      '8.5 Repository, Service & Controller',
      '8.6 POST, GET, PUT & DELETE with curl',
      '8.7–8.8 Error Handling & Runnable JAR',
    ],
    sections: [
      {
        id: '8.1-8.3',
        title: '8.1–8.3 Contract, Project Setup & Configuration',
        summary: 'Connect 4 REST routes to one JPA entity while keeping spring.jpa.open-in-view=false and problem details enabled.',
        paragraphs: [
          'The API contract exposes POST /products (201 + Location), GET /products/{id} (200 or 404), PUT /products/{id} (200 or 404), and DELETE /products/{id} (204 or 404). Keep all classes under com.springboot.catalog so @SpringBootApplication scans them cleanly.',
        ],
        codeSnippets: [
          {
            title: 'pom.xml (WebMVC + Validation + Data JPA + H2)',
            language: 'xml',
            code: `<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>
  <dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
  </dependency>
</dependencies>`,
          },
          {
            title: 'application.properties',
            language: 'properties',
            code: `spring.application.name=catalog
server.address=127.0.0.1
spring.datasource.url=jdbc:h2:mem:catalog
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.open-in-view=false
spring.mvc.problemdetails.enabled=true`,
          },
        ],
      },
      {
        id: '8.4',
        title: '8.4 Model the JSON DTOs and Database Entity',
        summary: 'ProductRequest validates input; ProductResponse shapes output; Product maps the database table.',
        paragraphs: [
          'Notice Product uses a protected no-argument constructor required by JPA, assigns writable state via replace(ProductRequest), and maps toResponse() while still inside the service transaction.',
        ],
        codeSnippets: [
          {
            title: 'ProductRequest.java & ProductResponse.java',
            language: 'java',
            code: `package com.springboot.catalog;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record ProductRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal price,
        @NotNull @PositiveOrZero Integer stock
) {}

public record ProductResponse(Long id, String name, BigDecimal price, int stock) {}`,
          },
          {
            title: 'Product.java',
            language: 'java',
            code: `package com.springboot.catalog;

import java.math.BigDecimal;
import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private int stock;

    protected Product() {}

    Product(ProductRequest request) { replace(request); }

    void replace(ProductRequest request) {
        name = request.name().trim();
        price = request.price();
        setStock(request.stock());
    }

    void setStock(int stock) { this.stock = stock; }

    ProductResponse toResponse() {
        return new ProductResponse(id, name, price, stock);
    }
}`,
          },
        ],
      },
      {
        id: '8.5',
        title: '8.5 Repository, Service, and Controller',
        summary: 'Wire ProductRepository -> ProductService -> ProductController using constructor injection.',
        paragraphs: [
          'In PUT replace(), the entity fetched via findById() is already managed in the active @Transactional context—Hibernate dirty checking emits the SQL UPDATE automatically on flush without needing an extra save().',
        ],
        flow: {
          title: 'Request Path to Database & Back',
          steps: [
            'Tomcat receives HTTP -> DispatcherServlet routes',
            'MVC converts JSON & validates @Valid DTO',
            'Service proxy opens @Transactional',
            'JPA/Hibernate executes SQL & maps DTO',
            'Service commits -> Controller returns JSON status',
          ],
        },
        codeSnippets: [
          {
            title: 'ProductRepository, ProductService & ProductController',
            language: 'java',
            code: `public interface ProductRepository extends JpaRepository<Product, Long> {}

@Service
public class ProductService {
    private final ProductRepository products;
    public ProductService(ProductRepository products) { this.products = products; }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        return products.save(new Product(req)).toResponse();
    }

    @Transactional(readOnly = true)
    public ProductResponse get(long id) {
        return find(id).toResponse();
    }

    @Transactional
    public ProductResponse replace(long id, ProductRequest req) {
        Product managed = find(id);
        managed.replace(req);
        return managed.toResponse();
    }

    @Transactional
    public void delete(long id) {
        products.delete(find(id));
    }

    private Product find(long id) {
        return products.findById(id).orElseThrow(() -> new ProductNotFound(id));
    }
}

@RestController
@RequestMapping("/products")
class ProductController {
    private final ProductService service;
    ProductController(ProductService service) { this.service = service; }

    @PostMapping
    ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest req,
            UriComponentsBuilder uri) {
        var created = service.create(req);
        var location = uri.path("/products/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping("/{id}")
    ProductResponse get(@PathVariable long id) { return service.get(id); }

    @PutMapping("/{id}")
    ProductResponse replace(@PathVariable long id, @Valid @RequestBody ProductRequest req) {
        return service.replace(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable long id) { service.delete(id); }
}`,
          },
        ],
      },
      {
        id: '8.6-8.8',
        title: '8.6–8.8 Curl Verification, Error Boundaries & Fat JAR',
        summary: 'Verify POST/GET/PUT/DELETE via curl, translate ProductNotFound with @RestControllerAdvice, and package the runnable JAR.',
        paragraphs: [
          'Distinguish where failures happen: GET /products/abc fails type conversion (400) before the service runs; missing stock or blank name fails @Valid before the service runs (400); text/plain fails media converter selection (415); a missing numeric ID passes MVC and is translated by ApiErrors into a 404 ProblemDetail.',
        ],
        codeSnippets: [
          {
            title: 'ProductNotFound.java & ApiErrors.java',
            language: 'java',
            code: `final class ProductNotFound extends RuntimeException {
    ProductNotFound(long id) { super("Product " + id + " does not exist."); }
}

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(ProductNotFound.class)
    public ProblemDetail notFound(ProductNotFound error) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, error.getMessage());
    }
}`,
          },
          {
            title: 'Complete curl test sequence & JAR launch',
            language: 'bash',
            code: `# 1. Package & launch
mvn clean package
java -jar target/catalog-0.0.1-SNAPSHOT.jar

# 2. Create -> 201 Created + Location: /products/1
curl -i http://127.0.0.1:8080/products -H 'Content-Type: application/json' \\
  -d '{"name":"Desk lamp","price":29.90,"stock":8}'

# 3. Read -> 200 OK
curl -i http://127.0.0.1:8080/products/1

# 4. Replace -> 200 OK
curl -i -X PUT http://127.0.0.1:8080/products/1 -H 'Content-Type: application/json' \\
  -d '{"name":"Reading lamp","price":34.90,"stock":5}'

# 5. Delete -> 204 No Content, then verify 404
curl -i -X DELETE http://127.0.0.1:8080/products/1
curl -i http://127.0.0.1:8080/products/1`,
          },
        ],
        table: {
          headers: ['Input / Outcome', 'HTTP Status', 'Boundary Responsible'],
          rows: [
            ['GET /products/abc', '400', 'Path variable conversion to long failed.'],
            ['Blank name / missing stock / bad JSON', '400', 'Converter or @Valid rejected before service execution.'],
            ['POST with Content-Type: text/plain', '415', 'No registered message converter supports text/plain -> DTO.'],
            ['PUT/GET/DELETE missing ID', '404', 'Repository returned empty; ApiErrors returned ProblemDetail.'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Separate ProductRequest, ProductResponse, and @Entity Product so callers cannot tamper with IDs or trigger lazy leaks.',
      'Use UriComponentsBuilder for 201 Location headers and @RestControllerAdvice with ProblemDetail for clean 404 responses.',
      'You can inspect the full runnable catalog blueprint interactively in the Product CRUD Blueprint tab.',
    ],
  },
];
