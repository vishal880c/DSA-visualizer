import type { SpringBootInterviewQa } from '../../types/springBoot';

export const SPRING_BOOT_INTERVIEW_QA: SpringBootInterviewQa[] = [
  {
    id: 'sb-iq-01',
    track: 'foundations',
    difficulty: 'Beginner',
    question: 'Why does @SpringBootApplication need to sit in your root package rather than a sub-package?',
    answer:
      '@SpringBootApplication bundles @ComponentScan, which scans from the annotated class package downward by default. Controllers or services placed in sibling packages outside that hierarchy are silently ignored unless component scanning is explicitly widened.',
    verifyHint: 'If /ping opens port 8080 cleanly but returns 404, verify your @RestController lives under the @SpringBootApplication package tree.',
  },
  {
    id: 'sb-iq-02',
    track: 'foundations',
    difficulty: 'Intermediate',
    question: 'What happens if a singleton bean injects a @Scope("prototype") bean directly via constructor?',
    answer:
      'Spring resolves the prototype dependency ONCE when constructing the singleton, so every call to that singleton reuses the exact same instance. Inject ObjectProvider<T> and invoke getObject() on each call when fresh prototypes are truly needed.',
    codeSnippet: `private final ObjectProvider<ImportBuffer> pool;
boolean isFresh() { return pool.getObject() != pool.getObject(); }`,
    verifyHint: 'Remember also that Spring does not call @PreDestroy automatically on prototype beans.',
  },
  {
    id: 'sb-iq-03',
    track: 'foundations',
    difficulty: 'Intermediate',
    question: 'Why does a @ControllerAdvice exception handler NOT catch a rejected JWT or missing login?',
    answer:
      'Spring Security executes inside the Servlet Filter chain (DelegatingFilterProxy -> FilterChainProxy) BEFORE DispatcherServlet routes requests into Spring MVC controllers. Filter rejections must be customized via AuthenticationEntryPoint or AccessDeniedHandler.',
    verifyHint: 'Always inspect filter chain ordering when 401/403 bodies lack your @RestControllerAdvice ProblemDetail format.',
  },
  {
    id: 'sb-iq-04',
    track: 'core-web',
    difficulty: 'Intermediate',
    question: 'Why should REST APIs set spring.jpa.open-in-view=false and never return @Entity classes directly?',
    answer:
      'With open-in-view enabled (Boot default unless disabled), the Hibernate Session stays open during controller JSON serialization—masking accidental N+1 lazy queries during HTTP response writing and holding DB resources longer. Always map immutable record DTOs inside @Transactional service methods.',
    verifyHint: 'Turn on SQL logging on a multi-category list endpoint to confirm zero SELECTs occur after the service returns.',
  },
  {
    id: 'sb-iq-05',
    track: 'core-web',
    difficulty: 'Intermediate',
    question: 'Why does calling this.auditWrite() from another method in the same @Service skip @Transactional?',
    answer:
      'Spring implements @Transactional and AOP via proxies wrapping the bean reference injected into external callers. Direct self-invocation (`this.auditWrite()`) calls the target instance directly and completely bypasses the proxy interceptor.',
    codeSnippet: `// Extract independent transactional boundary to another Spring bean:
auditService.record(orderId);`,
    verifyHint: 'Also verify you did not rely on @Transactional on private or final methods under CGLIB proxying.',
  },
  {
    id: 'sb-iq-06',
    track: 'core-web',
    difficulty: 'Advanced',
    question: 'What happens when a checkout service catches an exception thrown by an inner REQUIRED transactional call?',
    answer:
      'Because REQUIRED joins the same physical database transaction, the inner exception marks that shared transaction rollback-only. Even if the outer method catches the exception and tries to return normally, Spring throws UnexpectedRollbackException at commit time.',
    verifyHint: 'Choose REQUIRES_NEW only when an independent commit is genuinely wanted—and watch HikariCP pool consumption (2 simultaneous connections).',
  },
  {
    id: 'sb-iq-07',
    track: 'data-tx',
    difficulty: 'Intermediate',
    question: 'What is the N+1 select problem and three clean ways to eliminate it in Spring Data JPA?',
    answer:
      'Fetching N parent entities (1 query) and then reading an uninitialized lazy association in a loop issues up to N extra SELECT statements. Eliminate it via constructor DTO projections (`select new ...`), query-specific `@EntityGraph`, or explicit `join fetch` (avoiding collection join fetch combined with SQL OFFSET paging).',
    verifyHint: 'Seed at least 3–5 distinct parent categories in tests so Hibernate’s L1 cache does not conceal N+1 behavior.',
  },
  {
    id: 'sb-iq-08',
    track: 'data-tx',
    difficulty: 'Advanced',
    question: 'Compare Optimistic locking (@Version), Pessimistic row locking, and Atomic Conditional SQL for preventing overselling.',
    answer:
      '@Version suits low-contention human edits paired with HTTP If-Match ETags (returning 412 on stale version). PESSIMISTIC_WRITE locks rows via SELECT ... FOR UPDATE for multi-step invariants. Atomic conditional SQL (`update products set stock = stock - :qty where id = :id and stock >= :qty`) prevents overselling in one statement without read staleness.',
    verifyHint: 'Checking `existsByName` or `product.getStock() >= qty` in Java memory alone is vulnerable to race conditions.',
  },
  {
    id: 'sb-iq-09',
    track: 'security-test',
    difficulty: 'Intermediate',
    question: 'Why must a JWT Resource Server validate audience (`aud`) in addition to issuer and signature?',
    answer:
      'A validly signed JWT issued by your identity provider for Service A has a valid signature and expiry—without verifying `aud` contains `catalog-api`, a stolen or misdirected token from another client/service can falsely authorize catalog endpoints.',
    verifyHint: 'Always treat decoded JWT claims as unverified plaintext (base64url is NOT encryption) and check issuer, aud, exp, and scopes.',
  },
  {
    id: 'sb-iq-10',
    track: 'security-test',
    difficulty: 'Intermediate',
    question: 'What changed in Spring Boot 4 testing compared to Spring Boot 3?',
    answer:
      'Spring Boot 4 removed `@MockBean` in favor of Spring Framework 7’s `@MockitoBean` (`org.springframework.test.context.bean.override.mockito.MockitoBean`), moved test slice annotations into modular starters (`spring-boot-starter-webmvc-test`, `spring-boot-starter-data-jpa-test`), switched JSON defaults to Jackson 3, and provides `RestTestClient`.',
    verifyHint: 'In @DataJpaTest, call saveAndFlush() then entityManager.clear() before asserting DB reads.',
  },
  {
    id: 'sb-iq-11',
    track: 'production',
    difficulty: 'Intermediate',
    question: 'Why should an Actuator/Kubernetes liveness probe NOT check shared PostgreSQL availability?',
    answer:
      'Liveness asks whether restarting THIS JVM fixes a broken process. If a shared database briefly drops and every replica fails liveness simultaneously, Kubernetes restarts your entire fleet in a self-inflicted crash loop. Check external dependencies in readiness (`/readyz`), not liveness (`/livez`).',
    verifyHint: 'Enable `management.endpoint.health.probes.add-additional-paths=true` so probes test the main HTTP server port.',
  },
  {
    id: 'sb-iq-12',
    track: 'production',
    difficulty: 'Advanced',
    question: 'How do Outbox + Inbox tables prevent message loss and duplicate processing?',
    answer:
      'Producers insert the Outbox event row inside the SAME local DB transaction as the business mutation so neither commits without the other, then relay asynchronously to the broker. Consumers track processed event IDs inside an Inbox (`processed_events`) table with a unique constraint in the SAME local DB transaction as applying the side effect, guaranteeing idempotent at-least-once consumption.',
    verifyHint: 'Local `ApplicationEventPublisher` events vanish on crash—only use them for in-process reactions.',
  },
  {
    id: 'sb-iq-13',
    track: 'production',
    difficulty: 'Advanced',
    question: 'Do Java 25 Virtual Threads (`spring.threads.virtual.enabled=true`) speed up database queries or increase DB capacity?',
    answer:
      'No—virtual threads make high-concurrency blocking wait cheap without tying up OS platform threads, but CPU cores, HikariCP pool connections (`maximum-pool-size`), and downstream sockets remain finite. Keep tight timeouts, bounded connection pools, and bulkheads even with virtual threads enabled.',
    verifyHint: 'Check HikariCP connection wait time and downstream call durations whenever p95 latency climbs under load.',
  },
  {
    id: 'sb-iq-14',
    track: 'production',
    difficulty: 'Intermediate',
    question: 'What happens in Spring Framework 7 when you mark a method `@Retryable(maxRetries = 2, delay = 50)`?',
    answer:
      'First, `@EnableResilientMethods` must be active on configuration and the caller must invoke the method through its Spring proxy. `maxRetries = 2` executes 1 initial attempt plus up to 2 repeat attempts (3 total max) with 50ms delay. Never wrap long retry waits inside an open database transaction.',
    verifyHint: 'Distinguish transient network exceptions (retry safe reads) from valid business data like "0 stock" or 4xx validation failures.',
  },
];
