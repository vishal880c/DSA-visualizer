import type { SpringBootMcq } from '../../types/springBoot';

export const SPRING_BOOT_MCQS: SpringBootMcq[] = [
  // Chapter 1
  {
    id: 'sb-mcq-01',
    chapterId: 'sb-ch01-first-boot-app',
    chapterOrder: 1,
    chapterTitle: 'Spring and Your First Boot Application',
    difficulty: 'easy',
    question: 'Why should the @SpringBootApplication class reside in the root package (e.g. com.springboot.catalog)?',
    options: [
      'Maven only compiles classes located inside the root package',
      '@ComponentScan scans from the annotated class package downward by default',
      'Embedded Tomcat refuses to start if main() is in a sub-package',
      'Java 25 requires all records to share the application root package',
    ],
    correctIndex: 1,
    explanation:
      '@SpringBootApplication bundles @ComponentScan, which scans from its own package downward. Sibling packages outside that hierarchy are skipped unless explicitly configured.',
  },
  {
    id: 'sb-mcq-02',
    chapterId: 'sb-ch01-first-boot-app',
    chapterOrder: 1,
    chapterTitle: 'Spring and Your First Boot Application',
    difficulty: 'medium',
    question: 'Which property precedence order applies when running a packaged Spring Boot application?',
    options: [
      'application.properties overrides command-line arguments',
      'Default Spring properties override OS environment variables',
      'Command-line arguments (--server.port=9090) override environment variables and application.properties',
      'application.yaml is always evaluated last and takes highest priority',
    ],
    correctIndex: 2,
    explanation:
      'Spring Boot uses a layered PropertySource order where command-line arguments take precedence over environment variables, which take precedence over packaged application properties.',
  },
  {
    id: 'sb-mcq-03',
    chapterId: 'sb-ch01-first-boot-app',
    chapterOrder: 1,
    chapterTitle: 'Spring and Your First Boot Application',
    difficulty: 'easy',
    question: 'What is the primary baseline stack targeted in Spring Boot 4.2?',
    options: [
      'Java 8, Spring Framework 5, Jackson 2, javax.* packages',
      'Java 25, Spring Framework 7, Jackson 3 (tools.jackson.*), Jakarta EE / Servlet 6.1',
      'Java 11, Spring Framework 6, Undertow 1, javax.servlet.*',
      'Java 17 only with external application servers required',
    ],
    correctIndex: 1,
    explanation:
      'Spring Boot 4.2 runs on Spring Framework 7, Jackson 3 (tools.jackson.*), Servlet 6.1 (Tomcat 11 / Jetty 12.1), and Jakarta EE namespaces, pairing cleanly with Java 25.',
  },

  // Chapter 2
  {
    id: 'sb-mcq-04',
    chapterId: 'sb-ch02-reading-writing-data',
    chapterOrder: 2,
    chapterTitle: 'Reading & Writing Data Across HTTP Boundaries',
    difficulty: 'easy',
    question: 'In a REST API, what status code and header should a successful POST resource creation return?',
    options: [
      '200 OK with no Location header',
      '201 Created with a Location header pointing to the created resource URI',
      '204 No Content with the JSON body attached',
      '202 Accepted with Content-Type: text/plain',
    ],
    correctIndex: 1,
    explanation:
      'POST resource creation should return 201 Created with a Location header (built via ServletUriComponentsBuilder) and the newly persisted DTO representation.',
  },
  {
    id: 'sb-mcq-05',
    chapterId: 'sb-ch02-reading-writing-data',
    chapterOrder: 2,
    chapterTitle: 'Reading & Writing Data Across HTTP Boundaries',
    difficulty: 'medium',
    question: 'Why should REST endpoints accept and return DTO records rather than exposing JPA @Entity classes directly?',
    options: [
      'Spring MVC cannot serialize classes annotated with @Entity',
      'DTOs isolate API contracts from schema changes, prevent over-posting (e.g. client-set IDs), and avoid accidental lazy-loading serialization issues',
      'JPA requires entities to implement Serializable before JSON mapping',
      'Records are stored faster in H2 than entity classes',
    ],
    correctIndex: 1,
    explanation:
      'Dedicated input/output DTOs enforce strict API boundaries, hide internal fields, prevent mass-assignment/over-posting, and avoid open-session lazy-loading traps during serialization.',
  },
  {
    id: 'sb-mcq-06',
    chapterId: 'sb-ch02-reading-writing-data',
    chapterOrder: 2,
    chapterTitle: 'Reading & Writing Data Across HTTP Boundaries',
    difficulty: 'medium',
    question: 'What HTTP error format does spring.mvc.problemdetails.enabled=true emit by default?',
    options: [
      'Plain HTML Whitelabel Error Page',
      'Custom XML SOAP Fault envelope',
      'RFC 9457 ProblemDetail JSON with Content-Type: application/problem+json',
      'Empty response body with status 500',
    ],
    correctIndex: 2,
    explanation:
      'ProblemDetail follows RFC 9457 (type, title, status, detail, instance) serialized as application/problem+json for consistent machine-readable error responses.',
  },

  // Chapter 3
  {
    id: 'sb-mcq-07',
    chapterId: 'sb-ch03-spring-boot-core',
    chapterOrder: 3,
    chapterTitle: 'Spring Boot Core: IoC, DI, Auto-Config & Profiles',
    difficulty: 'medium',
    question: 'What happens if a singleton @Service injects a @Scope("prototype") bean directly via its constructor?',
    options: [
      'Spring creates a brand-new prototype instance on every method call automatically',
      'Spring throws a BeanCreationException at startup',
      'The singleton receives one prototype instance at startup and reuses that same instance on every call',
      'The prototype bean is converted to @RequestScope',
    ],
    correctIndex: 2,
    explanation:
      'Constructor injection runs once when the singleton is created. To obtain a fresh prototype instance per operation inside a singleton, inject ObjectProvider<T> and call getObject().',
  },
  {
    id: 'sb-mcq-08',
    chapterId: 'sb-ch03-spring-boot-core',
    chapterOrder: 3,
    chapterTitle: 'Spring Boot Core: IoC, DI, Auto-Config & Profiles',
    difficulty: 'easy',
    question: 'Why is constructor injection preferred over field @Autowired injection?',
    options: [
      'Field injection is faster at runtime than constructor injection',
      'Constructor injection allows final immutable fields, exposes hidden coupling, and makes plain unit tests easy without a Spring container',
      'Constructor injection works without @Service or @Component',
      'Field injection is incompatible with Java 25 records',
    ],
    correctIndex: 1,
    explanation:
      'Constructor injection guarantees required collaborators are initialized (final fields), fails fast on missing beans, and lets unit tests pass mocks directly via new.',
  },
  {
    id: 'sb-mcq-09',
    chapterId: 'sb-ch03-spring-boot-core',
    chapterOrder: 3,
    chapterTitle: 'Spring Boot Core: IoC, DI, Auto-Config & Profiles',
    difficulty: 'hard',
    question: 'What does @Configuration(proxyBeanMethods = false) change when declaring @Bean methods?',
    options: [
      'Beans become prototype-scoped instead of singleton',
      'Spring skips CGLIB configuration-class proxying; collaborators should be injected as @Bean method parameters instead of direct internal method calls',
      'Auto-configuration conditions (@ConditionalOnMissingBean) are disabled',
      '@Validated stops working on @ConfigurationProperties',
    ],
    correctIndex: 1,
    explanation:
      'In lite mode (proxyBeanMethods = false), calling another @Bean method directly in Java bypasses the container and allocates a new instance. Always pass collaborator beans as method parameters.',
  },

  // Chapter 4
  {
    id: 'sb-mcq-10',
    chapterId: 'sb-ch04-web-mvc-rest',
    chapterOrder: 4,
    chapterTitle: 'Web MVC, Routing, Validation & Content Negotiation',
    difficulty: 'easy',
    question: 'Inside Spring MVC, which component inspects incoming URL, HTTP method, headers, and routes to the matching @RestController handler?',
    options: [
      'JdbcTemplate',
      'DispatcherServlet (via HandlerMapping and HandlerAdapter)',
      'EntityManagerFactory',
      'FlywayMigrationStrategy',
    ],
    correctIndex: 1,
    explanation:
      'DispatcherServlet is the central front controller in Spring MVC, delegating route lookup to HandlerMapping and method invocation/argument binding to HandlerAdapter.',
  },
  {
    id: 'sb-mcq-11',
    chapterId: 'sb-ch04-web-mvc-rest',
    chapterOrder: 4,
    chapterTitle: 'Web MVC, Routing, Validation & Content Negotiation',
    difficulty: 'medium',
    question: 'What is the difference between @NotNull, @NotEmpty, and @NotBlank in Bean Validation?',
    options: [
      'All three reject empty strings and whitespace identically',
      '@NotNull allows "", @NotEmpty allows "   " (whitespace only), and @NotBlank rejects null, "", and whitespace-only strings',
      '@NotBlank works on Integer fields, whereas @NotNull only works on Strings',
      '@NotEmpty trims leading/trailing spaces automatically before binding',
    ],
    correctIndex: 1,
    explanation:
      'Use @NotBlank for required non-whitespace text, @NotEmpty for non-empty collections/arrays/strings, and @NotNull (with wrapper types like Integer) so missing numbers fail rather than defaulting to 0.',
  },
  {
    id: 'sb-mcq-12',
    chapterId: 'sb-ch04-web-mvc-rest',
    chapterOrder: 4,
    chapterTitle: 'Web MVC, Routing, Validation & Content Negotiation',
    difficulty: 'medium',
    question: 'Which HTTP status code is returned when a route exists for GET /products/{id} but a client sends PATCH /products/{id} when no PATCH handler is mapped?',
    options: [
      '404 Not Found',
      '405 Method Not Allowed',
      '415 Unsupported Media Type',
      '406 Not Acceptable',
    ],
    correctIndex: 1,
    explanation:
      '405 Method Not Allowed indicates the URI matches a mapped path, but the HTTP verb is not supported by any handler on that path.',
  },

  // Chapter 5
  {
    id: 'sb-mcq-13',
    chapterId: 'sb-ch05-web-runtime-concurrency',
    chapterOrder: 5,
    chapterTitle: 'Web Runtime, Concurrency, Streaming & Caching Headers',
    difficulty: 'medium',
    question: 'Why does returning SseEmitter or StreamingResponseBody from a Spring MVC controller require careful container/database handling?',
    options: [
      'SSE automatically converts all responses into WebSockets',
      'Async streaming detaches the servlet container request thread, so open-in-view DB sessions should not remain held across long streams',
      'SseEmitter only works on Jetty and throws on Tomcat 11',
      'Spring Security disables authentication on async dispatches',
    ],
    correctIndex: 1,
    explanation:
      'Async/streaming responses free the HTTP worker thread while keeping the connection open; fetch data concisely before streaming and set proper async timeouts without holding DB connections.',
  },
  {
    id: 'sb-mcq-14',
    chapterId: 'sb-ch05-web-runtime-concurrency',
    chapterOrder: 5,
    chapterTitle: 'Web Runtime, Concurrency, Streaming & Caching Headers',
    difficulty: 'medium',
    question: 'Which HTTP status code should a PUT or PATCH endpoint return when a client’s If-Match ETag precondition fails due to a stale version?',
    options: [
      '400 Bad Request',
      '404 Not Found',
      '412 Precondition Failed',
      '304 Not Modified',
    ],
    correctIndex: 2,
    explanation:
      '304 Not Modified applies to conditional GET/HEAD reads (If-None-Match), whereas failed conditional writes (If-Match) return 412 Precondition Failed to prevent lost updates.',
  },
  {
    id: 'sb-mcq-15',
    chapterId: 'sb-ch05-web-runtime-concurrency',
    chapterOrder: 5,
    chapterTitle: 'Web Runtime, Concurrency, Streaming & Caching Headers',
    difficulty: 'hard',
    question: 'Where do Servlet Filters execute relative to Spring MVC HandlerInterceptors?',
    options: [
      'HandlerInterceptors execute before Servlet Filters',
      'Servlet Filters wrap DispatcherServlet externally; HandlerInterceptors run inside DispatcherServlet after route resolution',
      'They run in parallel on separate threads',
      'Filters only intercept static resources and skip @RestController',
    ],
    correctIndex: 1,
    explanation:
      'Filters run in the Servlet container chain before DispatcherServlet (so Spring Security runs in Filters); HandlerInterceptors run inside DispatcherServlet with access to HandlerMethod metadata.',
  },

  // Chapter 6
  {
    id: 'sb-mcq-16',
    chapterId: 'sb-ch06-data-access',
    chapterOrder: 6,
    chapterTitle: 'Data Access: JDBC, Spring Data JPA, Flyway & HikariCP',
    difficulty: 'easy',
    question: 'Which property disables Open Session in View so lazy associations cannot silently trigger SQL queries during JSON view rendering?',
    options: [
      'spring.jpa.hibernate.ddl-auto=validate',
      'spring.jpa.open-in-view=false',
      'spring.datasource.hikari.read-only=true',
      'spring.jpa.show-sql=false',
    ],
    correctIndex: 1,
    explanation:
      'Setting spring.jpa.open-in-view=false closes the JPA EntityManager when the @Transactional service method returns, preventing hidden N+1 queries during HTTP serialization.',
  },
  {
    id: 'sb-mcq-17',
    chapterId: 'sb-ch06-data-access',
    chapterOrder: 6,
    chapterTitle: 'Data Access: JDBC, Spring Data JPA, Flyway & HikariCP',
    difficulty: 'medium',
    question: 'What is the safest Hibernate ddl-auto setting in production when Flyway or Liquibase manages your database schema?',
    options: [
      'create-drop',
      'update',
      'validate (or none)',
      'create',
    ],
    correctIndex: 2,
    explanation:
      'Flyway/Liquibase own versioned DDL migrations; Hibernate should run with ddl-auto=validate (to fail fast on schema drift) or none, never update or create-drop in production.',
  },
  {
    id: 'sb-mcq-18',
    chapterId: 'sb-ch06-data-access',
    chapterOrder: 6,
    chapterTitle: 'Data Access: JDBC, Spring Data JPA, Flyway & HikariCP',
    difficulty: 'medium',
    question: 'Why should HikariCP maximum-pool-size stay relatively compact rather than being set to thousands of connections?',
    options: [
      'HikariCP stops accepting queries above 50 connections',
      'Database engines thrash on lock/CPU contention when too many concurrent connections run simultaneously; bounded pools queue efficiently',
      'PostgreSQL limits every client process to 5 connections',
      'Spring Boot 4 restricts pools to 10 threads',
    ],
    correctIndex: 1,
    explanation:
      'Database throughput peaks with a modest number of active connections proportional to DB CPU/I/O cores; oversized pools amplify lock contention and memory pressure.',
  },

  // Chapter 7
  {
    id: 'sb-mcq-19',
    chapterId: 'sb-ch07-transactions-aop',
    chapterOrder: 7,
    chapterTitle: 'Transactions, Proxies & Aspect-Oriented Programming',
    difficulty: 'medium',
    question: 'Why does calling this.saveAuditLog() from another method inside the same @Service bypass @Transactional(propagation = REQUIRES_NEW)?',
    options: [
      'REQUIRES_NEW is not supported on H2 or PostgreSQL',
      'Self-invocation calls `this` directly instead of passing through the Spring proxy wrapper',
      'Spring AOP only intercepts controller beans, not service beans',
      'Private methods throw IllegalStateException inside proxies',
    ],
    correctIndex: 1,
    explanation:
      'Spring transactions and AOP rely on proxy interception at external bean call boundaries. Self-invocation (`this.method()`) never enters the proxy. Move the separate boundary to another Spring bean.',
  },
  {
    id: 'sb-mcq-20',
    chapterId: 'sb-ch07-transactions-aop',
    chapterOrder: 7,
    chapterTitle: 'Transactions, Proxies & Aspect-Oriented Programming',
    difficulty: 'hard',
    question: 'What happens by default if an outer REQUIRED @Transactional method catches a RuntimeException thrown by an inner REQUIRED @Transactional service?',
    options: [
      'The outer transaction commits cleanly because the exception was caught',
      'Spring throws UnexpectedRollbackException on commit because the shared physical transaction was marked rollback-only',
      'Only the inner method rolls back automatically without affecting the outer transaction',
      'Hibernate drops the L1 cache and retries the transaction',
    ],
    correctIndex: 1,
    explanation:
      'Both methods share one physical transaction under REQUIRED. Throwing an unchecked exception marks that transaction rollback-only, causing commit() at the outer boundary to throw UnexpectedRollbackException.',
  },
  {
    id: 'sb-mcq-21',
    chapterId: 'sb-ch07-transactions-aop',
    chapterOrder: 7,
    chapterTitle: 'Transactions, Proxies & Aspect-Oriented Programming',
    difficulty: 'easy',
    question: 'What must an @Around AOP advice always remember to do (unless intentionally short-circuiting)?',
    options: [
      'Call @PostConstruct manually',
      'Invoke and return joinPoint.proceed()',
      'Catch and swallow all Throwable errors',
      'Open a new JdbcTemplate connection',
    ],
    correctIndex: 1,
    explanation:
      'In @Around advice, forgetting `return call.proceed()` silently skips the target bean method and returns null/default to the caller.',
  },

  // Chapter 8
  {
    id: 'sb-mcq-22',
    chapterId: 'sb-ch08-product-crud-api',
    chapterOrder: 8,
    chapterTitle: 'End-to-End Product CRUD API Blueprint',
    difficulty: 'easy',
    question: 'In ProductRequest, why is `Integer stock` preferred over primitive `int stock` alongside `@NotNull @PositiveOrZero`?',
    options: [
      'Java records forbid primitive fields',
      'Missing JSON fields on primitive `int` default silently to 0, whereas `Integer` stays `null` so `@NotNull` rejects omitted fields with 400 Bad Request',
      'Jackson 3 only deserializes boxed numeric wrappers',
      'Bean Validation cannot validate `int` fields',
    ],
    correctIndex: 1,
    explanation:
      'When a client omits `"stock"` in JSON, a primitive `int` would bind as `0` and pass `@PositiveOrZero`. Boxed `Integer` remains `null` and fails `@NotNull` cleanly with 400.',
  },
  {
    id: 'sb-mcq-23',
    chapterId: 'sb-ch08-product-crud-api',
    chapterOrder: 8,
    chapterTitle: 'End-to-End Product CRUD API Blueprint',
    difficulty: 'medium',
    question: 'In the Product CRUD blueprint, why should ProductController stay free of @Transactional and ProductRepository?',
    options: [
      'Spring MVC forbids injecting repositories into @RestController',
      'Keeping controllers thin (HTTP mapping + validation) and services transactional ensures business rules, transactions, and DTO boundaries live in one testable layer',
      'ProductRepository cannot be proxied if injected into a controller',
      'MockMvc cannot test controllers if services are used',
    ],
    correctIndex: 1,
    explanation:
      'Thin controllers focus on HTTP contracts/status codes/Location headers, while @Service owns transactional boundaries and domain-to-DTO mapping.',
  },
  {
    id: 'sb-mcq-24',
    chapterId: 'sb-ch08-product-crud-api',
    chapterOrder: 8,
    chapterTitle: 'End-to-End Product CRUD API Blueprint',
    difficulty: 'medium',
    question: 'When updating an existing product via PUT /products/{id}, how does Hibernate issue the SQL UPDATE inside @Transactional ProductService.replace()?',
    options: [
      'You must call repository.saveAndFlush() twice',
      'Loading the managed Product via findById() and mutating its fields lets Hibernate dirty checking flush the UPDATE automatically at commit',
      'You must detach the entity first via entityManager.clear()',
      'Hibernate inserts a duplicate row and deletes the old ID',
    ],
    correctIndex: 1,
    explanation:
      'Inside an active @Transactional persistence context, Hibernate tracks dirty state on managed entities loaded via findById() and generates the minimal UPDATE at flush/commit.',
  },

  // Chapter 9
  {
    id: 'sb-mcq-25',
    chapterId: 'sb-ch09-annotations',
    chapterOrder: 9,
    chapterTitle: 'Essential Spring Boot Annotations Reference',
    difficulty: 'medium',
    question: 'Which annotation replaces Spring Boot 3’s removed @MockBean in Spring Boot 4 / Framework 7 tests?',
    options: [
      '@MockService',
      '@MockitoBean (from org.springframework.test.context.bean.override.mockito.MockitoBean)',
      '@TestBeanOverride',
      '@MockComponent',
    ],
    correctIndex: 1,
    explanation:
      'Spring Boot 4 removed @MockBean in favor of Spring Framework 7’s @MockitoBean (`org.springframework.test.context.bean.override.mockito.MockitoBean`).',
  },
  {
    id: 'sb-mcq-26',
    chapterId: 'sb-ch09-annotations',
    chapterOrder: 9,
    chapterTitle: 'Essential Spring Boot Annotations Reference',
    difficulty: 'easy',
    question: 'What does @Repository add beyond @Component?',
    options: [
      'Automatic Flyway SQL execution',
      'Persistence exception translation into Spring’s consistent DataAccessException hierarchy',
      'Automatic HTTP caching headers',
      'JSON serialization via Jackson 3',
    ],
    correctIndex: 1,
    explanation:
      '@Repository acts as a stereotype marker and enables PersistenceExceptionTranslationPostProcessor to translate vendor-specific persistence exceptions into Spring’s DataAccessException.',
  },
  {
    id: 'sb-mcq-27',
    chapterId: 'sb-ch09-annotations',
    chapterOrder: 9,
    chapterTitle: 'Essential Spring Boot Annotations Reference',
    difficulty: 'medium',
    question: 'What is the purpose of pairing @ConfigurationProperties with @Validated?',
    options: [
      'It enables hot-reloading of properties on every HTTP GET request',
      'It binds hierarchical config into typed Java records/classes and fails application startup immediately if constraints like @Min(1) are violated',
      'It encrypts secrets inside application.properties automatically',
      'It replaces @Entity validation during database writes',
    ],
    correctIndex: 1,
    explanation:
      '@Validated on @ConfigurationProperties enforces JSR-380 constraints during context startup so missing or out-of-range configuration fails fast before serving traffic.',
  },

  // Chapter 10
  {
    id: 'sb-mcq-28',
    chapterId: 'sb-ch10-hibernate-orm',
    chapterOrder: 10,
    chapterTitle: 'Hibernate ORM Internals, Caching & Query Tuning',
    difficulty: 'medium',
    question: 'What causes the N+1 SELECT problem in JPA/Hibernate?',
    options: [
      'Using BigDecimal instead of double for price columns',
      'Loading N parent rows in 1 query, then triggering up to N separate SELECT queries when iterating over a lazy association',
      'Enabling HikariCP connection pooling',
      'Using GenerationType.IDENTITY on primary keys',
    ],
    correctIndex: 1,
    explanation:
      'When a query fetches N entities without fetching their lazy relation (e.g., category or items), accessing that relation inside a loop triggers additional round-trip SELECTs per uncached association.',
  },
  {
    id: 'sb-mcq-29',
    chapterId: 'sb-ch10-hibernate-orm',
    chapterOrder: 10,
    chapterTitle: 'Hibernate ORM Internals, Caching & Query Tuning',
    difficulty: 'hard',
    question: 'Why should you avoid combining a collection `join fetch` with SQL OFFSET/LIMIT pagination (`Pageable`) in Hibernate?',
    options: [
      'Hibernate throws a compile-time error in Maven',
      'Joining a to-many collection multiplies rows, forcing Hibernate to paginate in memory (`HHH90003004`) over all rows rather than bounding SQL results',
      'PostgreSQL forbids JOIN alongside ORDER BY',
      'JOIN FETCH disables @Version optimistic locking',
    ],
    correctIndex: 1,
    explanation:
      'Collection join fetch duplicates parent rows in SQL, making SQL LIMIT incorrect for parent counts. Either query paginated IDs first or use DTO projections / @BatchSize.',
  },
  {
    id: 'sb-mcq-30',
    chapterId: 'sb-ch10-hibernate-orm',
    chapterOrder: 10,
    chapterTitle: 'Hibernate ORM Internals, Caching & Query Tuning',
    difficulty: 'medium',
    question: 'Why does `GenerationType.IDENTITY` interfere with Hibernate JDBC insert batching (`hibernate.jdbc.batch_size`)?',
    options: [
      'IDENTITY columns do not support primary keys above 32 bits',
      'Hibernate must execute each INSERT immediately to obtain the DB-generated primary key so the entity can enter the persistence context',
      'IDENTITY disables the L1 persistence context cache',
      'PostgreSQL forbids IDENTITY columns on tables with foreign keys',
    ],
    correctIndex: 1,
    explanation:
      'Unlike pooled `SEQUENCE` generators (which pre-allocate ID blocks before INSERTs), `IDENTITY` assigns IDs only when the INSERT hits the DB, preventing Hibernate from grouping INSERT statements in one JDBC batch.',
  },

  // Chapter 11
  {
    id: 'sb-mcq-31',
    chapterId: 'sb-ch11-db-choices-locking',
    chapterOrder: 11,
    chapterTitle: 'Databases, Migrations & Concurrency Locking',
    difficulty: 'medium',
    question: 'Why are `existsBySku()` + `save()` checks in application code insufficient to guarantee uniqueness under concurrency?',
    options: [
      'existsBySku() runs outside transactions',
      'Two concurrent requests can both observe existsBySku() == false before either commits; only a database UNIQUE constraint guarantees uniqueness',
      'Spring Data derived queries ignore indexes',
      'Hibernate caches existsBySku() in L2 cache indefinitely',
    ],
    correctIndex: 1,
    explanation:
      'Read-then-insert checks in Java suffer from TOCTOU race conditions. Always back uniqueness invariants with a database UNIQUE constraint/index and translate DataIntegrityViolationException to 409 Conflict.',
  },
  {
    id: 'sb-mcq-32',
    chapterId: 'sb-ch11-db-choices-locking',
    chapterOrder: 11,
    chapterTitle: 'Databases, Migrations & Concurrency Locking',
    difficulty: 'hard',
    question: 'Which approach prevents negative stock overselling in one atomic round-trip without holding pessimistic locks across read-modify-write?',
    options: [
      'Checking product.getStock() >= qty inside @RestController',
      'Conditional atomic UPDATE: `update products set stock = stock - :qty where id = :id and stock >= :qty` checking affected row count',
      'Using `@Transactional(readOnly = true)` during checkout',
      'Storing stock in an in-memory HashMap',
    ],
    correctIndex: 1,
    explanation:
      'An atomic conditional UPDATE enforces the non-negative stock invariant inside the database statement itself; if 0 rows match, fail cleanly (insufficient stock / missing row).',
  },
  {
    id: 'sb-mcq-33',
    chapterId: 'sb-ch11-db-choices-locking',
    chapterOrder: 11,
    chapterTitle: 'Databases, Migrations & Concurrency Locking',
    difficulty: 'easy',
    question: 'In Flyway, what happens if you edit an already-applied versioned migration file (e.g. V1__init.sql) in an existing environment?',
    options: [
      'Flyway silently re-runs V1 and drops old tables',
      'Flyway checksum validation fails on startup because applied immutable migrations were modified',
      'Spring Boot regenerates V1 automatically',
      'Hibernate updates the checksum table automatically',
    ],
    correctIndex: 1,
    explanation:
      'Applied Flyway migrations are immutable. Never alter an already-applied V1 script—create a new incremental migration such as V2__add_sku_index.sql.',
  },

  // Chapter 12
  {
    id: 'sb-mcq-34',
    chapterId: 'sb-ch12-embedded-servers',
    chapterOrder: 12,
    chapterTitle: 'Embedded Servers: Tomcat 11 & Jetty 12.1',
    difficulty: 'easy',
    question: 'Which embedded server is bundled by default when you add `spring-boot-starter-webmvc`?',
    options: [
      'Apache Tomcat (Tomcat 11 on Boot 4.2 / Servlet 6.1)',
      'WildFly',
      'Payara Micro',
      'Apache HTTP Server (httpd)',
    ],
    correctIndex: 0,
    explanation:
      'spring-boot-starter-webmvc includes `spring-boot-starter-tomcat` (Tomcat 11 on Boot 4.2) by default. You can swap to Jetty 12.1 by excluding Tomcat and adding `spring-boot-starter-jetty`.',
  },
  {
    id: 'sb-mcq-35',
    chapterId: 'sb-ch12-embedded-servers',
    chapterOrder: 12,
    chapterTitle: 'Embedded Servers: Tomcat 11 & Jetty 12.1',
    difficulty: 'medium',
    question: 'When deploying Spring Boot behind an API gateway or Nginx reverse proxy that terminates TLS, what must be configured safely?',
    options: [
      'server.forward-headers-strategy=framework (or native) with trusted proxy settings so forwarded Host/Proto headers are honored safely',
      'Disable Spring Security completely',
      'Hardcode http://localhost:8080 inside every database row',
      'Set server.port=0 in production',
    ],
    correctIndex: 0,
    explanation:
      'Configuring `server.forward-headers-strategy` (with trusted proxy restrictions) ensures generated redirects and `Location` URLs reflect the external HTTPS scheme and hostname accurately.',
  },
  {
    id: 'sb-mcq-36',
    chapterId: 'sb-ch12-embedded-servers',
    chapterOrder: 12,
    chapterTitle: 'Embedded Servers: Tomcat 11 & Jetty 12.1',
    difficulty: 'medium',
    question: 'Why does `spring-boot-starter-webflux` NOT swap Tomcat for Jetty?',
    options: [
      'WebFlux uses Netty (reactive non-blocking runtime) instead of blocking Servlet MVC unless Servlet mode is configured',
      'WebFlux only runs on Java 8',
      'WebFlux removes JSON serialization support',
      'Jetty 12.1 does not support reactive streams',
    ],
    correctIndex: 0,
    explanation:
      'Switching to Jetty vs Tomcat stays on the Servlet MVC programming model (`spring-boot-starter-webmvc`), whereas WebFlux uses a reactive non-blocking model (Netty by default).',
  },

  // Chapter 13
  {
    id: 'sb-mcq-37',
    chapterId: 'sb-ch13-security',
    chapterOrder: 13,
    chapterTitle: 'Spring Security: Filter Chains, JWT & OAuth2',
    difficulty: 'medium',
    question: 'Why are JWT rejection (401) and insufficient-scope (403) errors NOT caught by `@RestControllerAdvice`?',
    options: [
      '@RestControllerAdvice only handles GET requests',
      'Spring Security runs in the Servlet Filter chain (`FilterChainProxy`) before requests ever reach `DispatcherServlet` and MVC controllers',
      'Spring Security uses reactive Netty threads',
      'Jackson 3 strips security exceptions before serialization',
    ],
    correctIndex: 1,
    explanation:
      'Because security filters execute prior to DispatcherServlet, customize 401/403 JSON responses via `AuthenticationEntryPoint` and `AccessDeniedHandler` inside `SecurityFilterChain`.',
  },
  {
    id: 'sb-mcq-38',
    chapterId: 'sb-ch13-security',
    chapterOrder: 13,
    chapterTitle: 'Spring Security: Filter Chains, JWT & OAuth2',
    difficulty: 'hard',
    question: 'In a stateless Bearer-JWT REST API (`SessionCreationPolicy.STATELESS`), why must a JWT Resource Server validate `aud` (audience) in addition to signature and `iss`?',
    options: [
      'To encrypt the JWT payload with AES',
      'To prevent tokens legitimately signed by your identity provider for a DIFFERENT service/app from being accepted by your API',
      'Because `exp` claims are ignored unless `aud` is checked',
      'To enable browser cookies automatically',
    ],
    correctIndex: 1,
    explanation:
      'Signature verification proves who signed the token, not who the token was intended for. Audience (`aud`) validation stops cross-service token replay.',
  },
  {
    id: 'sb-mcq-39',
    chapterId: 'sb-ch13-security',
    chapterOrder: 13,
    chapterTitle: 'Spring Security: Filter Chains, JWT & OAuth2',
    difficulty: 'medium',
    question: 'What is the difference between `401 Unauthorized` and `403 Forbidden` in Spring Security?',
    options: [
      '401 means invalid JSON; 403 means server crashed',
      '401 means unauthenticated / invalid credentials; 403 means authenticated identity lacks required authority/role/scope',
      '401 disables CSRF; 403 disables CORS',
      'They are aliases for the exact same failure',
    ],
    correctIndex: 1,
    explanation:
      'Return 401 when the caller has not proven identity (missing/expired/invalid token), and 403 when an authenticated user lacks permission for the requested action.',
  },

  // Chapter 14
  {
    id: 'sb-mcq-40',
    chapterId: 'sb-ch14-build-tools',
    chapterOrder: 14,
    chapterTitle: 'Build Tools: Maven & Gradle Packaging',
    difficulty: 'easy',
    question: 'Why should teams commit `./mvnw` / `./gradlew` wrappers to version control?',
    options: [
      'They embed the PostgreSQL password safely',
      'Wrappers pin the exact Maven/Gradle build tool version so CI and every developer machine build identically',
      'They replace the `pom.xml` or `build.gradle` completely',
      'Spring Boot refuses to start without `./mvnw` on the classpath',
    ],
    correctIndex: 1,
    explanation:
      'Build wrappers download and run the repository-pinned Maven or Gradle version automatically, eliminating "works on my machine" build discrepancies.',
  },
  {
    id: 'sb-mcq-41',
    chapterId: 'sb-ch14-build-tools',
    chapterOrder: 14,
    chapterTitle: 'Build Tools: Maven & Gradle Packaging',
    difficulty: 'medium',
    question: 'In a multi-module project, why does a shared library module usually NOT apply the Spring Boot repackage (`bootJar` / `spring-boot-maven-plugin` repackage) goal?',
    options: [
      'Spring Boot plugins cannot compile Java interfaces',
      'Executable fat JARs nest classes under `BOOT-INF/classes`, making them unsuitable as regular compile dependencies for another app module',
      'Gradle forbids more than one subproject',
      'Library modules cannot use Maven BOMs',
    ],
    correctIndex: 1,
    explanation:
      'Repackaged fat JARs are meant for launching (`java -jar`). Shared library modules should stay plain JARs (while still importing the Boot BOM for aligned versions).',
  },
  {
    id: 'sb-mcq-42',
    chapterId: 'sb-ch14-build-tools',
    chapterOrder: 14,
    chapterTitle: 'Build Tools: Maven & Gradle Packaging',
    difficulty: 'medium',
    question: 'What is a key benefit of separating dependencies from compiled application classes using Spring Boot’s layered JAR (`layertools`) layout inside Docker builds?',
    options: [
      'Docker skips downloading base OS images',
      'Rarely changing third-party dependencies stay cached in earlier image layers, so code-only rebuilds push tiny image deltas',
      'It converts the JVM into a C++ binary automatically',
      'It disables TLS checks inside containers',
    ],
    correctIndex: 1,
    explanation:
      'Extracting dependencies, spring-boot-loader, snapshot-dependencies, and application into separate Dockerfile `COPY` steps maximizes Docker layer caching.',
  },

  // Chapter 15
  {
    id: 'sb-mcq-43',
    chapterId: 'sb-ch15-restful-services',
    chapterOrder: 15,
    chapterTitle: 'RESTful API Design, Pagination & OpenAPI',
    difficulty: 'easy',
    question: 'Which HTTP methods are idempotent according to REST / HTTP semantics?',
    options: [
      'POST and PATCH',
      'GET, PUT, DELETE (plus HEAD/OPTIONS)',
      'Only GET',
      'POST and CONNECT',
    ],
    correctIndex: 1,
    explanation:
      'Repeating an identical GET, PUT (full replacement), or DELETE keeps the server resource state equivalent, whereas repeating POST typically creates multiple resources.',
  },
  {
    id: 'sb-mcq-44',
    chapterId: 'sb-ch15-restful-services',
    chapterOrder: 15,
    chapterTitle: 'RESTful API Design, Pagination & OpenAPI',
    difficulty: 'medium',
    question: 'Why should a paginated REST endpoint enforce an explicit allowlist of sortable fields and cap `size` (e.g., max 100)?',
    options: [
      'Spring Data only allows sorting on primary keys',
      'Uncapped page sizes allow DoS via giant memory/DB scans, and arbitrary client `sort=` strings can trigger 500 errors or expose internal entity properties',
      'OpenAPI fails to generate schemas without a max page size of 100',
      'PostgreSQL returns random rows unless an allowlist is set',
    ],
    correctIndex: 1,
    explanation:
      'Clamping `size` protects database/heap memory, and mapping/whitelisting allowed sort fields translates external API names safely while preventing invalid property errors.',
  },
  {
    id: 'sb-mcq-45',
    chapterId: 'sb-ch15-restful-services',
    chapterOrder: 15,
    chapterTitle: 'RESTful API Design, Pagination & OpenAPI',
    difficulty: 'medium',
    question: 'How does Spring Boot’s `spring.data.web.pageable.serialization-mode=via-dto` (`PagedModel`) improve paginated JSON responses?',
    options: [
      'It removes all pagination metadata completely',
      'It guarantees a clean, stable JSON structure (`content` + `page` metadata) rather than serializing unstable `PageImpl` internals',
      'It caches every page in Redis automatically',
      'It converts JSON pagination into XML',
    ],
    correctIndex: 1,
    explanation:
      'Serializing `PageImpl` directly exposes internal Spring Data implementation details and triggers warnings; `PagedModel` / `VIA_DTO` provides a stable contract.',
  },

  // Chapter 16
  {
    id: 'sb-mcq-46',
    chapterId: 'sb-ch16-testing',
    chapterOrder: 16,
    chapterTitle: 'Testing: Unit, Slices, @MockitoBean & Testcontainers',
    difficulty: 'medium',
    question: 'In a `@DataJpaTest` repository test, why should you call `saveAndFlush()` followed by `entityManager.clear()` before verifying a query?',
    options: [
      'Otherwise H2 ignores SQL INSERT statements',
      'Otherwise Hibernate returns the cached in-memory L1 object without actually hitting SQL/database constraints or verifying column mappings',
      'MockMvc requires entityManager.clear() before HTTP tests',
      'Testcontainers stops after 5 seconds without clear()',
    ],
    correctIndex: 1,
    explanation:
      'Flushing forces SQL execution (testing DB constraints), and clearing detaches cached instances so subsequent queries actually execute SQL and deserialize database state.',
  },
  {
    id: 'sb-mcq-47',
    chapterId: 'sb-ch16-testing',
    chapterOrder: 16,
    chapterTitle: 'Testing: Unit, Slices, @MockitoBean & Testcontainers',
    difficulty: 'medium',
    question: 'Where does `@WebMvcTest(ProductController.class)` import from in Spring Boot 4 modular test starters?',
    options: [
      'org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest',
      'org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest',
      'jakarta.servlet.test.WebMvcTest',
      'org.mockito.spring.WebMvcTest',
    ],
    correctIndex: 1,
    explanation:
      'Spring Boot 4 modularized slice test annotations alongside modular starters, placing `@WebMvcTest` in `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`.',
  },
  {
    id: 'sb-mcq-48',
    chapterId: 'sb-ch16-testing',
    chapterOrder: 16,
    chapterTitle: 'Testing: Unit, Slices, @MockitoBean & Testcontainers',
    difficulty: 'easy',
    question: 'What does `@ServiceConnection` do when combined with a Testcontainers `@Container` (e.g. `PostgreSQLContainer`) in integration tests?',
    options: [
      'It skips starting Docker completely',
      'It automatically wires container JDBC URL, username, and password into Spring Boot’s datasource connection details without manual `@DynamicPropertySource` boilerplate',
      'It exposes the test database publicly on the internet',
      'It runs Flyway twice per test method',
    ],
    correctIndex: 1,
    explanation:
      '`@ServiceConnection` supplies `JdbcConnectionDetails` automatically from the container lifecycle so tests run cleanly against real PostgreSQL/Redis/Kafka containers.',
  },

  // Chapter 17
  {
    id: 'sb-mcq-49',
    chapterId: 'sb-ch17-deployment',
    chapterOrder: 17,
    chapterTitle: 'Deployment, Health Probes & Graceful Shutdown',
    difficulty: 'medium',
    question: 'Why must Kubernetes liveness probes (`/actuator/health/liveness` or `/livez`) NOT check an external database or Redis?',
    options: [
      'Kubernetes cannot reach HTTP GET endpoints on port 8080',
      'A transient DB outage would cause every replica to fail liveness simultaneously, triggering a fleet-wide crash/restart loop instead of keeping pods ready to recover',
      'Liveness probes only support TCP sockets',
      'Actuator disables DB health indicators globally',
    ],
    correctIndex: 1,
    explanation:
      'Liveness tests if restarting this single JVM rescues a wedged process. External dependency outages belong in readiness probes (`/readyz`) so traffic stops without killing healthy pods.',
  },
  {
    id: 'sb-mcq-50',
    chapterId: 'sb-ch17-deployment',
    chapterOrder: 17,
    chapterTitle: 'Deployment, Health Probes & Graceful Shutdown',
    difficulty: 'easy',
    question: 'What does `server.shutdown=graceful` do when a Spring Boot container receives SIGTERM?',
    options: [
      'Kills all open HTTP requests immediately',
      'Stops accepting new requests while allowing active in-flight requests to finish up to `spring.lifecycle.timeout-per-shutdown-phase` before closing the context',
      'Drops all database tables before exiting',
      'Disables Actuator endpoints permanently',
    ],
    correctIndex: 1,
    explanation:
      'Graceful shutdown works alongside readiness updates so in-flight requests finish cleanly during rolling deployments without truncated client responses.',
  },
  {
    id: 'sb-mcq-51',
    chapterId: 'sb-ch17-deployment',
    chapterOrder: 17,
    chapterTitle: 'Deployment, Health Probes & Graceful Shutdown',
    difficulty: 'medium',
    question: 'In a container with a hard memory limit (e.g. 512 MiB), why should JVM flags leave headroom outside `-XX:MaxRAMPercentage`?',
    options: [
      'Because JVM heap is only part of process RSS—Metaspace, thread stacks, GC structures, direct ByteBuffers, and code cache also consume container memory',
      'Because Java 25 requires 80% of RAM to stay unallocated at all times',
      'Because Tomcat stores HTTP bodies outside the OS',
      'Because HikariCP ignores heap memory',
    ],
    correctIndex: 0,
    explanation:
      'Total process memory = heap + non-heap (Metaspace, threads, native buffers). Sizing MaxRAMPercentage around 70–75% prevents Linux cgroup OOM kills.',
  },

  // Chapter 18
  {
    id: 'sb-mcq-52',
    chapterId: 'sb-ch18-advanced-features',
    chapterOrder: 18,
    chapterTitle: 'Actuator, Caching, Scheduling, Async & RestClient',
    difficulty: 'easy',
    question: 'Which synchronous fluent HTTP client replaces deprecated `RestTemplate` in modern Spring Boot applications?',
    options: [
      'HttpUrlConnectionFactory',
      'RestClient (built with explicit connect/read timeouts)',
      'JdbcClient',
      'SoapTemplate',
    ],
    correctIndex: 1,
    explanation:
      '`RestClient` provides a modern, fluent synchronous API over `ClientHttpRequestFactory` (with explicit connect and read timeouts configured), replacing legacy `RestTemplate`.',
  },
  {
    id: 'sb-mcq-53',
    chapterId: 'sb-ch18-advanced-features',
    chapterOrder: 18,
    chapterTitle: 'Actuator, Caching, Scheduling, Async & RestClient',
    difficulty: 'medium',
    question: 'When using `@Async` on a Spring service method, what happens to the caller’s `@Transactional` boundary and `ThreadLocal` security/MDC state?',
    options: [
      'Both propagate automatically across worker threads without configuration',
      'They do NOT cross thread boundaries automatically; the async worker runs on a separate thread without the caller transaction or ThreadLocals unless explicitly propagated',
      '@Async runs synchronously on the HTTP thread if a transaction is active',
      'Spring Boot commits the caller transaction after the async Future finishes',
    ],
    correctIndex: 1,
    explanation:
      'Async execution switches threads, so caller transactions and `ThreadLocal` values stay on the caller thread. Configure `TaskDecorator` for MDC/context propagation and keep DB transactions scoped inside the async work.',
  },
  {
    id: 'sb-mcq-54',
    chapterId: 'sb-ch18-advanced-features',
    chapterOrder: 18,
    chapterTitle: 'Actuator, Caching, Scheduling, Async & RestClient',
    difficulty: 'medium',
    question: 'Why must multipart file uploads (`MultipartFile`) NEVER use `transferTo(Path.of(userProvidedFilename))` directly?',
    options: [
      'MultipartFile only accepts PNG images',
      'Untrusted filenames can contain `../` path traversal segments or collision names; store using a generated UUID inside a normalized base directory and validate path containment',
      'Tomcat blocks all filenames longer than 8 characters',
      'transferTo deletes the target directory',
    ],
    correctIndex: 1,
    explanation:
      'Always sanitize/ignore client filenames for filesystem storage, generate server-owned keys, enforce size limits (`spring.servlet.multipart.max-file-size`), and verify canonical destination paths.',
  },

  // Chapter 19
  {
    id: 'sb-mcq-55',
    chapterId: 'sb-ch19-resilience-events',
    chapterOrder: 19,
    chapterTitle: 'Resilience, HTTP Interfaces, Outbox & Events',
    difficulty: 'medium',
    question: 'In Spring Framework 7 / Boot 4.2, how many TOTAL executions can occur for `@Retryable(maxRetries = 2, delay = 50)` if every attempt fails with the matched exception?',
    options: [
      '2 total calls (1 initial + 1 retry)',
      '3 total calls (1 initial attempt + 2 retry repeats)',
      '1 total call because delay is under 100ms',
      'Unlimited calls until success',
    ],
    correctIndex: 1,
    explanation:
      '`maxRetries` specifies the number of REPEAT attempts after the initial attempt. Thus `maxRetries = 2` means up to 3 total invocations (1 initial + 2 retries), requiring `@EnableResilientMethods`.',
  },
  {
    id: 'sb-mcq-56',
    chapterId: 'sb-ch19-resilience-events',
    chapterOrder: 19,
    chapterTitle: 'Resilience, HTTP Interfaces, Outbox & Events',
    difficulty: 'hard',
    question: 'How does the Transactional Outbox pattern eliminate the dual-write gap between PostgreSQL and a message broker (Kafka/RabbitMQ)?',
    options: [
      'It skips committing PostgreSQL until Kafka acknowledges receipt',
      'It inserts the event into an `outbox` table inside the SAME local ACID DB transaction as the domain change, then a separate relay publishes pending outbox rows to the broker',
      'It uses `@Async` to send HTTP webhooks from the controller',
      'It disables broker acknowledgements',
    ],
    correctIndex: 1,
    explanation:
      'Writing domain changes and the Outbox row in one local transaction guarantees atomicity; the relay achieves at-least-once delivery, paired with an Inbox (`processed_events`) table on consumers for idempotency.',
  },
  {
    id: 'sb-mcq-57',
    chapterId: 'sb-ch19-resilience-events',
    chapterOrder: 19,
    chapterTitle: 'Resilience, HTTP Interfaces, Outbox & Events',
    difficulty: 'easy',
    question: 'What does `@HttpExchange` / `HttpServiceProxyFactory` provide when calling external REST APIs?',
    options: [
      'An automatic embedded PostgreSQL proxy',
      'Declarative typed Java interfaces backed by `RestClient` or `WebClient`, removing repetitive request-building boilerplate',
      'Replacement for `@RestController` on server endpoints',
      'Automatic GraphQL schema generation',
    ],
    correctIndex: 1,
    explanation:
      'Spring HTTP Interfaces let you declare a typed Java interface with `@GetExchange` / `@PostExchange` backed by a configured `RestClient` with timeouts.',
  },

  // Chapter 20
  {
    id: 'sb-mcq-58',
    chapterId: 'sb-ch20-production-runtime',
    chapterOrder: 20,
    chapterTitle: 'Virtual Threads, AOT/Native, SSL Bundles & Observability',
    difficulty: 'medium',
    question: 'When enabling `spring.threads.virtual.enabled=true` on Java 25, what limit must you STILL bound carefully?',
    options: [
      'Total number of DTO records in your codebase',
      'Finite downstream bottlenecks such as HikariCP `maximum-pool-size`, downstream API concurrency, and request timeouts',
      'Number of `@RestController` classes in root package',
      'Maximum length of JSON responses to 1 KB',
    ],
    correctIndex: 1,
    explanation:
      'Virtual threads scale blocking wait cheaply on the JVM, but they can overwhelm finite database connection pools or external services even faster unless pool sizes, bulkheads, and timeouts remain strictly bounded.',
  },
  {
    id: 'sb-mcq-59',
    chapterId: 'sb-ch20-production-runtime',
    chapterOrder: 20,
    chapterTitle: 'Virtual Threads, AOT/Native, SSL Bundles & Observability',
    difficulty: 'medium',
    question: 'What does Micrometer’s `ObservationRegistry` (`Observation.createNotStarted(...)`) unify in Spring Boot 4?',
    options: [
      'Flyway SQL scripts and H2 schemas',
      'Both metrics (timers/counters) and distributed tracing spans from a single instrumentation block',
      'Maven `pom.xml` and Gradle `build.gradle` builds',
      'CORS and CSRF policies',
    ],
    correctIndex: 1,
    explanation:
      'Micrometer Observation instruments a business/technical boundary once and feeds both metrics (e.g., Prometheus timers) and OpenTelemetry trace spans.',
  },
  {
    id: 'sb-mcq-60',
    chapterId: 'sb-ch20-production-runtime',
    chapterOrder: 20,
    chapterTitle: 'Virtual Threads, AOT/Native, SSL Bundles & Observability',
    difficulty: 'easy',
    question: 'What is the purpose of Spring Boot SSL Bundles (`spring.ssl.bundle.*`)?',
    options: [
      'Compressing CSS stylesheets in fat JARs',
      'Centralizing keystore/truststore PEM or JKS certificate configuration once and reusing it across embedded servers and outbound `RestClient` HTTP connections with hot reload support',
      'Replacing JWT signatures with self-signed cookies',
      'Disabling HTTPS on local port 8080',
    ],
    correctIndex: 1,
    explanation:
      'SSL Bundles define named certificate/trust configurations in properties once and apply them cleanly to embedded Tomcat/Jetty servers, data clients, and outbound `RestClient` builders.',
  },
];
