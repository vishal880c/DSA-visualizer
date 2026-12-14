import type { SpringBootChapter } from '../../types/springBoot';

export const CHAPTERS_9_TO_12: SpringBootChapter[] = [
  {
    id: 'sb-ch09-annotations',
    order: 9,
    track: 'data-tx',
    title: 'Chapter 9: Spring Boot Annotations',
    shortTitle: 'Boot Annotations',
    estimatedMinutes: 35,
    overview:
      'Complete reference for Spring Boot 4.2 annotations across Core Stereotypes, Configuration, Dependency Injection, Web/REST, Jakarta Validation, JPA/Hibernate, Transactions, AOP, Scheduling/Async, and Testing (@MockitoBean replacing removed @MockBean).',
    subtopics: [
      '9.1–9.2 Stereotypes (@SpringBootApplication to @RestController)',
      '9.3–9.4 Configuration & DI Annotations',
      '9.5 Web & REST Mapping Annotations',
      '9.6 Jakarta Bean Validation Constraints',
      '9.7 JPA & Hibernate Mapping Annotations',
      '9.8–9.10 Transactions, AOP, Scheduling & Async',
      '9.11 Testing Slices & Boot 4 @MockitoBean',
    ],
    sections: [
      {
        id: '9.1-9.2',
        title: '9.1–9.2 How Annotations Work & Core Stereotypes',
        summary: 'Annotations are inert metadata until component scanning, proxies, or message converters interpret them.',
        paragraphs: [
          'Adding @Service or @Transactional does nothing by itself if an object is created manually via new outside Spring’s container or lacks an active transaction/AOP infrastructure.',
          '@SpringBootApplication combines @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan. @Component is the base stereotype; @Service marks business logic boundaries; @Repository marks persistence classes and enables Spring DataAccessException translation; @Controller returns views; @RestController combines @Controller + @ResponseBody.',
        ],
        table: {
          headers: ['Annotation', 'Role & Semantics'],
          rows: [
            ['@SpringBootApplication', 'Entry point meta-annotation (@SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan).'],
            ['@Component', 'General Spring-managed component candidate.'],
            ['@Service', 'Service-layer stereotype marking business use-case boundaries.'],
            ['@Repository', 'Persistence stereotype enabling platform exception translation.'],
            ['@Controller / @RestController', 'MVC controller (@RestController adds @ResponseBody for JSON/DTO output).'],
          ],
        },
      },
      {
        id: '9.3-9.4',
        title: '9.3–9.4 Configuration & Dependency Injection Annotations',
        summary: 'Master @Configuration, @Bean, @Primary, @DependsOn, @Lazy, @Value, @ConfigurationProperties, @Autowired, @Qualifier, and @Scope.',
        paragraphs: [
          '@Configuration(proxyBeanMethods = false) avoids CGLIB configuration proxies when @Bean methods accept collaborators as parameters. Use @Primary to nominate a default candidate, @Qualifier("name") for explicit disambiguation, @DependsOn for indirect startup ordering, and @Lazy only deliberately (remember an eager consumer still triggers initialization).',
          'Prefer @ConfigurationProperties + @EnableConfigurationProperties over scattered @Value placeholders for grouped settings.',
        ],
        codeSnippets: [
          {
            title: 'Disambiguation & Typed Configuration Binding',
            language: 'java',
            code: `@Bean @Primary Clock utcClock() { return Clock.systemUTC(); }
@Bean Clock systemClock() { return Clock.systemDefaultZone(); }

// Explicit selection:
CatalogService(@Qualifier("systemClock") Clock clock) {}

// Simple property with fallback default:
@Value("\${catalog.max-page-size:50}") int maxPageSize;`,
          },
        ],
      },
      {
        id: '9.5-9.6',
        title: '9.5–9.6 Web/REST & Jakarta Bean Validation',
        summary: 'Bind paths, query params, headers, and bodies cleanly while validating contracts with jakarta.validation.constraints.*',
        paragraphs: [
          'Use @GetMapping, @PostMapping, @PutMapping, @PatchMapping, and @DeleteMapping over verbose @RequestMapping. Pair @Valid @RequestBody on DTO records with @NotNull, @NotBlank (non-whitespace text), @NotEmpty (non-empty strings/collections), @Size, @Email, and @Pattern.',
          'Note the distinction: @NotNull allows "", @NotEmpty allows "   ", and @NotBlank rejects null, "", and whitespace-only strings!',
        ],
        table: {
          headers: ['Annotation', 'Extracts / Validates'],
          rows: [
            ['@PathVariable / @RequestParam / @RequestHeader', 'Binds URI template segment, query string/form param, or HTTP header.'],
            ['@RequestBody / @ResponseBody', 'Invokes HttpMessageConverter (Jackson 3) for HTTP payload/response.'],
            ['@Valid', 'Triggers recursive Jakarta Bean Validation on bound DTO or nested object.'],
            ['@NotNull / @NotEmpty / @NotBlank', 'Presence vs non-empty length vs non-whitespace text checks.'],
            ['@Size / @Email / @Pattern / @Digits', 'Length bounds, email format, regex match, and numeric scale.'],
          ],
        },
      },
      {
        id: '9.7-9.8',
        title: '9.7–9.8 JPA, Hibernate & Transaction Annotations',
        summary: 'Understand @Entity, @Table, @Id, @GeneratedValue, relationships (@OneToMany/@ManyToOne/@JoinColumn), and @Transactional.',
        paragraphs: [
          'Keep @ManyToOne / @OneToMany relationships intentional (prefer FetchType.LAZY on associations and load needed fields explicitly). Use @JoinColumn on the owning side holding the foreign key column, and @JoinTable for normalized many-to-many join tables.',
          'Configure @Transactional on service methods (or @EnableTransactionManagement when configuring Spring Framework manually without Boot auto-configuration).',
        ],
      },
      {
        id: '9.9-9.10',
        title: '9.9–9.10 AOP, Scheduling & Async Annotations',
        summary: 'Use @Aspect + @Component, @Around timing, @EnableScheduling/@Scheduled cron, and @EnableAsync/@Async named executors.',
        paragraphs: [
          '@Scheduled uses a 6-field Spring cron expression (seconds minutes hours day-of-month month day-of-week) and optional zone = "UTC". Pair @EnableAsync with a named ThreadPoolTaskExecutor (@Async("catalogExecutor")) and return CompletableFuture<T> when callers need outcomes—remember ThreadLocals and transactions do not cross thread boundaries automatically.',
        ],
        codeSnippets: [
          {
            title: 'AOP @Around Timing + @Scheduled + @Async',
            language: 'java',
            code: `@Aspect
@Component
class CatalogTiming {
    @Around("execution(* com.springboot.catalog.ProductService.*(..))")
    Object measure(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();
        } finally {
            log.debug("Elapsed ns: {}", System.nanoTime() - start);
        }
    }
}

@Scheduled(cron = "0 0 2 * * *", zone = "UTC")
void refresh() { snapshotWriter.publishLatest(); }

@Async("catalogExecutor")
public CompletableFuture<Integer> export() {
    return CompletableFuture.completedFuture(writeSnapshot());
}`,
          },
        ],
      },
      {
        id: '9.11',
        title: '9.11 Testing Annotations & Spring Boot 4 Packages',
        summary: 'Spring Boot 4 removes @MockBean in favor of Framework’s @MockitoBean and uses Boot 4 modular test slice packages.',
        paragraphs: [
          'Crucial Boot 4 update: @MockBean has been removed! Import @MockitoBean from org.springframework.test.context.bean.override.mockito.MockitoBean (and @MockitoSpyBean). Modular slice annotations live under org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest and org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest.',
        ],
        codeSnippets: [
          {
            title: 'Boot 4.2 @WebMvcTest + @MockitoBean & @DataJpaTest',
            language: 'java',
            code: `import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(ProductController.class)
class CatalogWebTest {
    @Autowired MockMvc mvc;
    @MockitoBean ProductService service;
}

@DataJpaTest
class CatalogPersistenceTest {
    @Autowired ProductRepository products;
    @Test void canStoreProduct() {
        var item = new Product(new ProductRequest("Lamp", new BigDecimal("19.00"), 2));
        assertNotNull(products.saveAndFlush(item).toResponse().id());
    }
}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Spring Boot 4 removes @MockBean — use Framework’s @MockitoBean (`org.springframework.test.context.bean.override.mockito.MockitoBean`).',
      '@NotBlank rejects null, "", and whitespace-only strings; @NotNull only rejects null.',
      'See the Annotations Index tab inside this course for fast search and filtering across every annotation.',
    ],
  },
  {
    id: 'sb-ch10-hibernate-orm',
    order: 10,
    track: 'data-tx',
    title: 'Chapter 10: Hibernate ORM',
    shortTitle: 'Hibernate ORM',
    estimatedMinutes: 30,
    overview:
      'Go deep on ORM fundamentals, Persistence Context identity, entity state transitions (New/Managed/Detached/Removed), SessionFactory lifecycle, L1 vs L2 cache, Lazy vs Eager loading, HQL/JPQL, Criteria API, N+1 prevention via DTO projections & @EntityGraph, @Version optimistic locking, and batch flush/clear.',
    subtopics: [
      '10.1–10.3 ORM Stack & Mapping One Table',
      '10.4–10.5 Persistence Context & SessionFactory',
      '10.6–10.7 L1 Cache Identity vs L2 Cache',
      '10.8–10.10 Lazy/Eager, JPQL & Criteria API',
      '10.11–10.15 Solving the N+1 Problem',
      '10.16–10.17 Managed Updates, @Version & Batching',
    ],
    sections: [
      {
        id: '10.1-10.5',
        title: '10.1–10.5 ORM Fundamentals, Persistence Context & SessionFactory',
        summary: 'SessionFactory is an expensive singleton built at startup; Session / Persistence Context is short-lived per transaction.',
        paragraphs: [
          'Inside a Persistence Context, Hibernate guarantees repeatable object identity for the same primary key so multiple lookups return the same Java reference and dirty checking emits SQL UPDATEs automatically at flush.',
          'Always rebind the result of merge(detached)—the original detached reference stays detached! Note also that a database rollback does NOT revert in-memory Java fields on objects your code still holds.',
        ],
        flow: {
          title: 'Managed State -> Flush -> Commit',
          steps: [
            'find(StockItem.class, id) loads managed row',
            'Java mutates item.addOne()',
            'Flush sends SQL UPDATE inside transaction',
            'Commit makes change visible & durable',
          ],
        },
        codeSnippets: [
          {
            title: 'Assigned-ID StockItem entity & managed mutation',
            language: 'java',
            code: `@Entity
@Table(name = "stock_item")
class StockItem {
    @Id private Long id;
    @Column(nullable = false, length = 80) private String label;
    @Column(nullable = false) private int quantity;
    protected StockItem() {}
    void addOne() { quantity++; }
}

@Transactional
public void receiveOne(long id) {
    StockItem item = entityManager.find(StockItem.class, id);
    if (item == null) throw new IllegalArgumentException("Unknown stock item " + id);
    item.addOne(); // Dirty-checked & flushed at commit
}`,
          },
        ],
      },
      {
        id: '10.6-10.10',
        title: '10.6–10.10 L1 vs L2 Cache, Lazy/Eager, JPQL & Criteria API',
        summary: 'L1 is the per-transaction identity map; L2 is an optional cross-session cache; JPQL and Criteria query entity graphs safely.',
        paragraphs: [
          'Two calls to find(id) inside the same Persistence Context return identical Java objects (a == b). Calling entityManager.clear() evicts L1 and forces the next find to re-query SQL—essential in persistence tests!',
          'Use JPQL for readable static queries and the JPA Criteria API for dynamic optional filter predicates without error-prone string concatenation.',
        ],
      },
      {
        id: '10.11-10.15',
        title: '10.11–10.15 Solving the N+1 Problem & Fetch Strategies',
        summary: 'Fix 1 + N queries using DTO constructor projections, @EntityGraph, fetch joins, or two-step ID paging.',
        paragraphs: [
          'When listing 20 products and touching each product.getCategory().getName(), Hibernate executes 1 query for products plus up to N extra SELECTs for uncached categories. Never fetch-join multiple collections alongside SQL OFFSET paging (Hibernate must warn and paginate in memory!).',
        ],
        flow: {
          title: 'How N+1 Occurs & Resolves',
          steps: [
            '1 SELECT fetches 20 Products',
            'Loop accesses product.category -> N extra SELECTs',
            'Fix: DTO projection / @EntityGraph / Join Fetch -> Verified single query',
          ],
        },
        table: {
          headers: ['Fetch Strategy', 'Best Fit', 'Watch Out For'],
          rows: [
            ['DTO Projection', 'Read endpoints needing specific columns (e.g. list views).', 'No managed entity tracking (read-only).'],
            ['@EntityGraph', 'Query-specific eager plan keeping entity LAZY globally.', 'Inspect generated SQL with test data across categories.'],
            ['Join Fetch', 'One known association per query.', 'Row multiplication / memory pagination on collection joins.'],
            ['Two-step ID Paging', 'Paged parent rows + multiple child collections.', 'Query parent IDs paged first, then fetch graphs for those IDs.'],
          ],
        },
        codeSnippets: [
          {
            title: '10.15 Worked Example: Constructor DTO Projection eliminating N+1',
            language: 'java',
            code: `package com.springboot.catalog;

public record CatalogListItem(Long id, String name, String categoryName) {}

// In ProductRepository:
@Query("""
       select new com.springboot.catalog.CatalogListItem(
               p.id, p.name, c.name)
       from Product p join p.category c
       order by p.id
       """)
List<CatalogListItem> catalogList(Pageable pageable);`,
          },
        ],
      },
      {
        id: '10.16-10.17',
        title: '10.16–10.17 Managed Updates, @Version & Controlled Batching',
        summary: 'Load managed entities for updates, guard concurrent edits with @Version, and flush/clear periodically in large imports.',
        paragraphs: [
          'During bulk imports of thousands of rows, keeping every persisted entity in the Persistence Context bloats memory and slows dirty checking. Periodically flush() and clear() every N items (e.g., 50) to bound memory.',
        ],
        codeSnippets: [
          {
            title: 'Controlled persistence batching pattern',
            language: 'java',
            code: `for (int i = 0; i < input.size(); i++) {
    entityManager.persist(toEntity(input.get(i)));
    if ((i + 1) % 50 == 0) {
        entityManager.flush();
        entityManager.clear();
    }
}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Always capture the managed return value of entityManager.merge(detached).',
      'Eliminate N+1 queries with constructor DTO projections, @EntityGraph, or join fetches (avoid collection join fetch + Pageable offset).',
      'Use periodic flush() + clear() in bulk imports and clear() before asserting DB state in @DataJpaTest.',
    ],
  },
  {
    id: 'sb-ch11-db-choices-locking',
    order: 11,
    track: 'data-tx',
    title: 'Chapter 11: Database Choices, Migrations, and Consistency',
    shortTitle: 'DB, Migrations & Locks',
    estimatedMinutes: 22,
    overview:
      'Compare Relational, Read Projections, Redis, and MongoDB; select JPA vs JdbcClient vs Spring Data JDBC vs R2DBC; design backward-compatible expand-and-contract migrations; configure multiple datasources safely; and prevent overselling via Optimistic, Pessimistic, and Conditional SQL updates.',
    subtopics: [
      '11.1–11.2 Storage Models & Access Technologies',
      '11.3 Flyway/Liquibase & Zero-Downtime Migrations',
      '11.4–11.5 HikariCP Sizing & Multi-Datasource',
      '11.6 Optimistic, Pessimistic & Conditional SQL Locking',
    ],
    sections: [
      {
        id: '11.1-11.2',
        title: '11.1–11.2 Storage Models & Data Access Choices',
        summary: 'Match storage engines and Spring data abstractions to transactional invariants.',
        paragraphs: [
          'Keep authoritative orders and inventory in a relational ACID store; consider dedicated read projections, Redis for short-TTL cache/rate limits, and MongoDB for document-oriented workflows. Compare JpaRepository (rich ORM/dirty tracking), Spring Data JDBC (simpler aggregate mapping without hidden lazy loads), JdbcClient (fluent SQL control), and R2DBC (nonblocking WebFlux driver).',
        ],
      },
      {
        id: '11.3-11.5',
        title: '11.3–11.5 Expand-and-Contract Migrations & Multi-Datasource',
        summary: 'Deploy schema changes that work for both old and new replicas simultaneously during rolling updates.',
        paragraphs: [
          'Never deploy a destructive migration (dropping/renaming a column immediately) while older application replicas still run! Use expand-and-contract: add nullable column -> deploy writers/backfill -> deploy readers -> drop old column later.',
          'When configuring multiple datasources, qualify the exact @Transactional("ordersTxManager") per datasource—multiple local DataSources are NOT atomic together without distributed coordination or an outbox.',
        ],
      },
      {
        id: '11.6',
        title: '11.6 Optimistic Locking, Pessimistic Locking & Atomic Conditional SQL',
        summary: 'Choose between @Version optimistic checks, PESSIMISTIC_WRITE row locks, and single-statement conditional updates.',
        paragraphs: [
          'For simple numeric stock decrements, an atomic conditional SQL update (`update products set stock = stock - 4 where id = 7 and stock >= 4`) executes atomically in a single round trip without read-modify-write staleness—just check the affected row count (`updated == 1`). Note that JPQL bulk @Modifying updates bypass Hibernate L1 unless cleared.',
        ],
        table: {
          headers: ['Strategy', 'Best Fit', 'Watch Out For'],
          rows: [
            ['Optimistic (@Version)', 'Low-contention human edits spanning read -> think -> save.', 'Must expose version/ETag to caller and enforce at write time.'],
            ['Pessimistic (PESSIMISTIC_WRITE)', 'Coordinating a small hot set of rows inside one transaction.', 'Lock waits, deadlocks (enforce consistent lock ordering!).'],
            ['Atomic Conditional SQL', 'Simple numeric decrements (stock >= n) in one SQL statement.', 'Check updated row count; sync/clear managed JPA state if mixed.'],
            ['SERIALIZABLE Isolation', 'Complex multi-row cross-table invariants.', 'Engine aborts conflicts -> design idempotent bounded retries.'],
          ],
        },
        codeSnippets: [
          {
            title: 'Pessimistic Lock vs Atomic Conditional Update',
            language: 'java',
            code: `// 1. Pessimistic Row Lock (SELECT ... FOR UPDATE)
interface LockingProducts extends JpaRepository<Product, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findForUpdate(@Param("id") long id);
}

// 2. Atomic Conditional SQL (Prevents overselling without reading stale stock)
@Modifying
@Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
int reserveStock(@Param("id") long id, @Param("qty") int qty);
// If affected rows == 0 -> insufficient stock or missing product.`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Use expand-and-contract Flyway/Liquibase migrations so old & new replicas survive rolling deployments.',
      'Prefer atomic conditional SQL (`where stock >= :qty`) or @Version + ETag over read-then-check-in-Java.',
    ],
  },
  {
    id: 'sb-ch12-embedded-servers',
    order: 12,
    track: 'data-tx',
    title: 'Chapter 12: Embedded Servers',
    shortTitle: 'Embedded Servers',
    estimatedMinutes: 14,
    overview:
      'Separate the HTTP listener, reverse proxy, servlet filter pipeline, and DispatcherServlet; configure Tomcat 11.0 or Jetty 12.1 (Servlet 6.1) in Maven/Gradle; and troubleshoot port/proxy/context-path issues.',
    subtopics: [
      '12.1 What an Embedded Server Owns',
      '12.2 Embedded Tomcat 11.0 & Graceful Shutdown',
      '12.3 Swapping to Embedded Jetty 12.1',
      '12.4 Verifying Server Swaps & Diagnostics',
    ],
    sections: [
      {
        id: '12.1-12.2',
        title: '12.1–12.2 Embedded Server vs Reverse Proxy & Tomcat 11',
        summary: 'spring-boot-starter-webmvc runs embedded Tomcat inside your JVM; context-path prefixes all servlet routes.',
        paragraphs: [
          'Tomcat binds the local TCP socket, parses HTTP/1.1 or HTTP/2 bytes, and passes Servlet requests into your filter chain and DispatcherServlet. Note that binding server.address=127.0.0.1 inside a Docker container blocks external port-forwarded traffic unless listening on an accessible interface protected by proxy/auth.',
          'Boot 4.2 enables graceful shutdown by default: tune spring.lifecycle.timeout-per-shutdown-phase=20s so in-flight requests drain cleanly.',
        ],
        flow: {
          title: 'Tracing Listener to Handler',
          steps: [
            'Client / Reverse Proxy connects',
            'Embedded Tomcat / Jetty parses HTTP',
            'Servlet Filters execute',
            'DispatcherServlet invokes Controller',
          ],
        },
      },
      {
        id: '12.3-12.4',
        title: '12.3–12.4 Swapping Tomcat for Jetty 12.1 & Troubleshooting',
        summary: 'Exclude spring-boot-starter-tomcat and add spring-boot-starter-jetty (both support Servlet 6.1 in Boot 4.2.0).',
        paragraphs: [
          'Always verify the dependency graph (`mvn dependency:tree`) and check startup logs to confirm Jetty actually booted rather than leaving both starters on the classpath.',
        ],
        codeSnippets: [
          {
            title: 'Maven & Gradle exclusion to switch Tomcat -> Jetty 12.1',
            language: 'xml',
            code: `<!-- Maven pom.xml -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-webmvc</artifactId>
  <exclusions>
    <exclusion>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-tomcat</artifactId>
    </exclusion>
  </exclusions>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-jetty</artifactId>
</dependency>`,
          },
          {
            title: 'Gradle build.gradle equivalent',
            language: 'groovy',
            code: `implementation('org.springframework.boot:spring-boot-starter-webmvc') {
    exclude group: 'org.springframework.boot', module: 'spring-boot-starter-tomcat'
}
implementation 'org.springframework.boot:spring-boot-starter-jetty'`,
          },
        ],
        table: {
          headers: ['Symptom', 'Likely Cause & Fix'],
          rows: [
            ['Port already in use', 'Competing local process on server.port (unrelated to MVC routes).'],
            ['Connection refused', 'Process down or bound to 127.0.0.1 inside isolated container network.'],
            ['404 after deploy', 'Check server.servlet.context-path and reverse-proxy path stripping.'],
            ['413 Payload Too Large', 'Compare reverse proxy body limit vs Spring servlet multipart settings.'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Spring Boot 4.2 supports Tomcat 11.0 and Jetty 12.1 on Servlet 6.1.',
      'Only trust X-Forwarded-* headers from a controlled reverse proxy that strips untrusted client headers.',
    ],
  },
];
