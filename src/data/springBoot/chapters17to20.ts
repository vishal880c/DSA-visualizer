import type { SpringBootChapter } from '../../types/springBoot';

export const CHAPTERS_17_TO_20: SpringBootChapter[] = [
  {
    id: 'sb-ch17-deployment',
    order: 17,
    track: 'production',
    title: 'Chapter 17: Deployment Basics',
    shortTitle: 'Deployment Basics',
    estimatedMinutes: 16,
    overview:
      'Bridge local laptop runs and production immutable artifacts: fat JARs, environment variables, external config directories, OCI/Buildpacks images, liveness vs readiness vs startup probes, and default graceful shutdown.',
    subtopics: [
      '17.1 Local vs Deployed Application Boundaries',
      '17.2 Executable Fat JAR Verification',
      '17.3 Environment Variables & Secrets',
      '17.4 External Config Directories',
      '17.5 Immutable Artifact, Probes & Graceful Shutdown',
    ],
    sections: [
      {
        id: '17.1-17.4',
        title: '17.1–17.4 Fat JARs, Env Vars & External Config Locations',
        summary: 'Compile and test once; inject environment-specific ports, DB URLs, profiles, and secrets externally at launch.',
        paragraphs: [
          'Map Boot configuration keys cleanly to environment variables (SERVER_PORT, SPRING_PROFILES_ACTIVE) or mount external config folders via `--spring.config.additional-location=optional:file:./config/` (note the trailing slash denotes a directory!). Remove `optional:` when missing production config must halt startup.',
        ],
        table: {
          headers: ['Concern', 'Local Workstation', 'Deployed Runtime'],
          rows: [
            ['Process startup', 'Developer runs IDE / Maven directly.', 'Orchestrator / supervisor restarts failures and captures logs.'],
            ['Configuration', 'application-local.properties', 'Env vars, mounted configtree secrets, external config folders.'],
            ['Dependencies', 'H2 in-memory or local Docker Compose', 'Managed PostgreSQL/Redis with TLS & least-privilege roles.'],
            ['Traffic', 'Direct 127.0.0.1 loopback calls', 'Reverse proxy/ingress, TLS, readiness checks & drain timeouts.'],
          ],
        },
        codeSnippets: [
          {
            title: 'Launching Fat JAR with Env Vars & External Config Dir',
            language: 'bash',
            code: `mvn verify
SERVER_PORT=8081 SPRING_PROFILES_ACTIVE=local \\
  java -jar target/catalog-0.0.1-SNAPSHOT.jar \\
  --spring.config.additional-location=optional:file:./config/`,
          },
        ],
      },
      {
        id: '17.5',
        title: '17.5 Build Once, Health Probes & Graceful Shutdown',
        summary: 'Separate Liveness, Readiness, and Startup probes and align Kubernetes termination grace periods with Boot graceful shutdown.',
        paragraphs: [
          'Liveness asks whether restarting the container fixes a stuck process—never fail liveness just because a shared database went down (restarting every pod creates a thundering herd!). Readiness tells load balancers whether a replica can accept traffic now. Startup probes protect slower launches from premature liveness kills.',
          'Graceful shutdown is enabled by default in Spring Boot 4.2: align Kubernetes terminationGracePeriodSeconds with `spring.lifecycle.timeout-per-shutdown-phase` and your proxy drain window.',
        ],
        flow: {
          title: 'Release & Graceful Drain Lifecycle',
          steps: [
            'Build & test immutable JAR/OCI image',
            'Inject runtime config & run compatible migrations',
            'Wait for Readiness -> Route live traffic',
            'On stop: mark unready -> drain active requests -> close context',
          ],
        },
      },
    ],
    revisionBullets: [
      'Trailing `/` in `spring.config.additional-location=file:./config/` marks a folder rather than a single file.',
      'Fail liveness only for unrecoverable process state; gate load balancer traffic via readiness probes.',
    ],
  },
  {
    id: 'sb-ch18-advanced-features',
    order: 18,
    track: 'production',
    title: 'Chapter 18: Spring Boot Advanced Features',
    shortTitle: 'Actuator, Cache & Client',
    estimatedMinutes: 28,
    overview:
      'Operate services with Actuator (/health, /info, /metrics, /conditions, custom @Endpoint), configure @Cacheable/@CacheEvict safely, schedule cron jobs, run @Async tasks, accept MultipartFile uploads safely, migrate RestTemplate to RestClient/WebClient, and diagnose slow endpoints.',
    subtopics: [
      '18.1–18.2 Actuator & Custom @Endpoint(id="catalogstatus")',
      '18.3 Caching (@Cacheable & @CacheEvict)',
      '18.4–18.6 Scheduling & @Async Executors',
      '18.7 & 18.12 Safe Multipart File Uploads',
      '18.8–18.10 RestClient vs WebClient vs RestTemplate',
      '18.13–18.14 Diagnosing a Slow Product API',
    ],
    sections: [
      {
        id: '18.1-18.2',
        title: '18.1–18.2 Actuator Endpoints, Micrometer & Security Boundaries',
        summary: 'Expose health probes and custom operational endpoints without leaking heap dumps, env secrets, or condition reports publicly.',
        paragraphs: [
          'Separate operational signals: Metrics answer rates/errors/latency tails (p95), Logs capture discrete events without secrets/tokens, and Traces correlate individual request spans.',
          'Create custom endpoints with `@Endpoint(id = "catalogstatus")` and `@ReadOperation`—remember exposure (`management.endpoints.web.exposure.include`) is separate from Spring Security authorization!',
        ],
        codeSnippets: [
          {
            title: 'CatalogEndpoint.java (Custom Actuator ReadOperation)',
            language: 'java',
            code: `import java.util.Map;
import org.springframework.boot.actuate.endpoint.annotation.Endpoint;
import org.springframework.boot.actuate.endpoint.annotation.ReadOperation;
import org.springframework.stereotype.Component;

@Component
@Endpoint(id = "catalogstatus")
class CatalogEndpoint {
    @ReadOperation
    Map<String, String> status() {
        return Map.of("service", "catalog", "interface", "products");
    }
}
// Enable in application.properties:
// management.endpoints.web.exposure.include=health,catalogstatus`,
          },
        ],
      },
      {
        id: '18.3-18.6',
        title: '18.3–18.6 Caching, Scheduling & Async Processing',
        summary: 'Design cache keys with tenant isolation, run scheduled jobs with cron zones, and bound @Async tasks on named executors.',
        paragraphs: [
          'Local caches differ across replicas while remote caches (Redis) introduce network latency. Include tenant ID + entity key in @Cacheable keys and pair writes with @CacheEvict.',
          'Async methods dispatched through @Async("catalogExecutor") must be called through a separate bean proxy and lose caller ThreadLocals/transactions. Use a persistent outbox/queue if tasks cannot be lost during restarts.',
        ],
      },
      {
        id: '18.7-18.12',
        title: '18.7–18.12 Multipart Uploads, WebClient & Modern RestClient',
        summary: 'Move MultipartFile content to controlled storage with generated keys before returning 202 Accepted; prefer RestClient over deprecated RestTemplate.',
        paragraphs: [
          'Spring Boot 4.2 deprecates RestTemplate in favor of synchronous RestClient (via `spring-boot-starter-restclient`) or declarative `@HttpExchange` interfaces. Use WebClient for reactive/streaming pipelines—remember adding WebClient does not magically turn blocking JPA nonblocking!',
          'Never trust client-supplied filenames in MultipartFile uploads (path traversal risk!), enforce strict file size/type limits, and copy temporary files out before background workers start.',
        ],
        flow: {
          title: 'Outbound HTTP Call Failure Budget',
          steps: [
            'Inbound request sets overall deadline',
            'Reserve downstream timeout budget',
            'Connect & read with bounded attempts',
            'Reply or return safe fallback',
          ],
        },
        codeSnippets: [
          {
            title: 'Modern RestClient vs Reactive WebClient vs Multipart Handoff',
            language: 'java',
            code: `// Synchronous RestClient (Boot 4.2 standard)
class SupplierClient {
    private final RestClient client;
    SupplierClient(RestClient.Builder builder) {
        client = builder.baseUrl("https://supplier.example.com").build();
    }
    Integer availableStock(long id) {
        return client.get().uri("/availability/{id}", id)
                .retrieve().body(Integer.class);
    }
}

// Multipart Upload Handoff returning 202 Accepted
@PostMapping(path = "/products/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
ResponseEntity<Void> image(@PathVariable long id, @RequestParam("file") MultipartFile file) {
    uploads.acceptForInspection(id, file); // Copies temp bytes & queues safe job ID
    return ResponseEntity.accepted().build();
}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Spring Boot 4.2 replaces RestTemplate with synchronous RestClient (or reactive WebClient / @HttpExchange).',
      'Always separate Actuator exposure (`web.exposure.include`) from Spring Security authorization rules.',
      'Never use client filenames from MultipartFile as local filesystem paths.',
    ],
  },
  {
    id: 'sb-ch19-resilience-events',
    order: 19,
    track: 'production',
    title: 'Chapter 19: Resilient Services, Events, and Messaging',
    shortTitle: 'Resilience & Messaging',
    estimatedMinutes: 25,
    overview:
      'Budget downstream deadlines, distinguish concurrency bulkheads from rate limits, call partners through typed @HttpExchange HTTP interfaces, choose local events vs Kafka/RabbitMQ brokers, eliminate duplicates with Outbox & Inbox tables, map Spring ecosystem projects, and apply Spring Framework 7 @EnableResilientMethods + @Retryable.',
    subtopics: [
      '19.1–19.2 Deadlines, Circuit Breakers, Bulkheads & Rate Limits',
      '19.3 Declarative @HttpExchange HTTP Interfaces',
      '19.4–19.6 Local Events, Brokers, Outbox & Inbox Patterns',
      '19.7–19.9 Spring Ecosystem Map & Spring Retryable',
    ],
    sections: [
      {
        id: '19.1-19.2',
        title: '19.1–19.2 Failure Policies, Budgets, Circuit Breakers & Bulkheads',
        summary: 'Allocate an explicit millisecond budget (e.g., 800ms total) and protect pools with timeouts, jittered retries, circuit breakers, and bulkheads.',
        paragraphs: [
          'Distinguish concurrency limits (max 20 simultaneous supplier calls occupying threads/sockets) from rate limits (max 100 starts/sec). Even 20 slow calls at low request rates can exhaust every bulkhead slot!',
          'Circuit breakers track downstream failures (Closed -> Open -> Half-Open) without tripping on ordinary 4xx client validation errors. Never wrap long retry sleeps inside an active database transaction holding a pooled connection.',
        ],
        table: {
          headers: ['Protection', 'Question Answered', 'Common Mistake'],
          rows: [
            ['Timeout / Deadline', 'How long may an attempt or whole request wait?', 'Setting socket timeout without bounding total retries against caller deadline.'],
            ['Retry + Backoff + Jitter', 'Is repeating a transient failure safe?', 'Retrying 4xx validation bugs or non-idempotent POSTs without keys.'],
            ['Circuit Breaker', 'Should we fail fast while downstream recovers?', 'Tripping circuit breaker on 4xx client input errors.'],
            ['Bulkhead', 'How many concurrent calls may one partner consume?', 'Assuming virtual threads eliminate DB/socket capacity caps.'],
            ['Rate Limit', 'How many calls can start per time window?', 'Confusing arrival rate limits with simultaneous execution concurrency.'],
          ],
        },
      },
      {
        id: '19.3-19.6',
        title: '19.3–19.6 Typed @HttpExchange, Outbox & Inbox Idempotent Consumers',
        summary: 'Adapt @HttpExchange via RestClientAdapter; prevent lost or duplicated broker events with transactional Outbox and Inbox tables.',
        paragraphs: [
          'A local `ApplicationEventPublisher` event lives in memory and vanishes if the JVM restarts. When another service must reliably receive an InventoryReserved event, insert an Outbox row in the SAME local DB transaction as the business write, then relay it to Kafka/RabbitMQ.',
          'Consumers receive at-least-once deliveries—meaning duplicate deliveries CAN arrive after crashes! Store each processed `eventId` in an Inbox (`processed_events`) table with a PRIMARY KEY/UNIQUE constraint inside the consumer’s same local DB transaction so replayed deliveries are safely deduplicated.',
        ],
        flow: {
          title: 'Durable Message Lifecycle (Outbox -> Broker -> Inbox)',
          steps: [
            'Service commits business write + Outbox row atomically',
            'Relay publishes to Broker (Kafka / RabbitMQ)',
            'Consumer checks/inserts eventId in Inbox + applies projection in 1 local tx',
            'Consumer acknowledges broker',
          ],
        },
        codeSnippets: [
          {
            title: 'Declarative @HttpExchange Client Interface',
            language: 'java',
            code: `import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;

@HttpExchange("/availability")
interface SupplierApi {
    @GetExchange("/{id}")
    Availability find(@PathVariable("id") long id);
}
record Availability(long id, int available) {}`,
          },
        ],
      },
      {
        id: '19.7-19.9',
        title: '19.7–19.9 Spring Ecosystem Map & Spring Framework 7 @Retryable',
        summary: 'Use Spring Framework 7 built-in @EnableResilientMethods & @Retryable on bean boundaries without holding DB connections across retries.',
        paragraphs: [
          'Adopt Spring Cloud Gateway, Spring Cloud Config, Spring Batch, Spring Integration, Spring Modulith, GraphQL, gRPC, or Spring AI around concrete architectural constraints—start with a clean modular monolith before paying distributed network overhead prematurely.',
          'In Spring Framework 7, `@EnableResilientMethods` activates native `@Retryable(includes = ..., maxRetries = 2, delay = 50)`. Note `maxRetries` counts repeat attempts AFTER the initial call (so `maxRetries = 2` means up to 3 total attempts!).',
        ],
        codeSnippets: [
          {
            title: 'Spring Framework 7 @EnableResilientMethods & @Retryable',
            language: 'java',
            code: `import org.springframework.context.annotation.Configuration;
import org.springframework.resilience.annotation.EnableResilientMethods;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.stereotype.Service;

@Configuration(proxyBeanMethods = false)
@EnableResilientMethods
class SupplierResilience {}

@Service
class AvailabilityReader {
    private final SupplierApi supplier;
    AvailabilityReader(SupplierApi supplier) { this.supplier = supplier; }

    @Retryable(includes = TemporarySupplierFailure.class, maxRetries = 2, delay = 50)
    public Availability read(long itemId) {
        return supplier.find(itemId); // Valid "0 stock" returns normally; transport failure throws
    }
}`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Spring Framework 7 provides built-in @EnableResilientMethods and @Retryable (maxRetries counts repeats after attempt #1).',
      'Use Outbox + Inbox (unique processed event ID in consumer’s local transaction) for at-least-once safe messaging.',
      'Never retry downstream network timeouts while holding an open database transaction or HikariCP connection.',
    ],
  },
  {
    id: 'sb-ch20-production-runtime',
    order: 20,
    track: 'production',
    title: 'Chapter 20: Production Runtime, JVM, & Release Engineering',
    shortTitle: 'Production Runtime',
    estimatedMinutes: 25,
    overview:
      'Size JVM heap vs native memory, tune Java 25 Virtual Threads safely, weigh JVM vs AOT vs GraalVM Native Image, configure Spring Boot SSL Bundles for TLS, instrument Micrometer Observation, expose /livez and /readyz probes, record BufferingApplicationStartup, and complete the Boot 4.2 + Java 25 migration checklist.',
    subtopics: [
      '20.1–20.2 JVM Memory & Java 25 Virtual Threads',
      '20.3–20.4 JVM vs AOT vs Native Image & TLS SSL Bundles',
      '20.5 Micrometer Observation (Metrics + Traces)',
      '20.6–20.7 Release Drain, /livez /readyz & Startup Profiling',
    ],
    sections: [
      {
        id: '20.1-20.2',
        title: '20.1–20.2 JVM Memory Model & Virtual Thread Boundaries',
        summary: 'Account for Metaspace, code cache, thread stacks, and direct buffers alongside -Xmx; propagate ThreadLocal context explicitly on executors.',
        paragraphs: [
          'Total process RSS equals heap plus native JVM allocations (Metaspace, JIT code cache, thread stacks, GC structures, direct buffers). Inspect heap live via `jcmd <pid> GC.heap_info`.',
          'Enable Java 25 virtual threads with `spring.threads.virtual.enabled=true` (keep `spring.main.keep-alive=true` for background worker apps without a bound web port). Use TaskDecorator for security/trace context propagation across async boundaries.',
        ],
      },
      {
        id: '20.3-20.4',
        title: '20.3–20.4 JVM vs AOT vs GraalVM Native Image & SSL Bundles',
        summary: 'Choose JVM JIT for peak throughput, AOT-processed JVM for faster startup, or GraalVM Native Image (`mvn -Pnative native:compile`) for cold-start/memory constraints.',
        paragraphs: [
          'Spring Boot 4 supports unified SSL Bundles (`spring.ssl.bundle.jks.*`) so HTTP servers and outbound RestClient/WebClient instances reload certificates cleanly without baking keys into JARs or container layers.',
        ],
        codeSnippets: [
          {
            title: 'Configuring Tomcat TLS via Spring Boot SSL Bundles',
            language: 'properties',
            code: `spring.ssl.bundle.jks.public-api.keystore.location=file:/run/tls/catalog.p12
spring.ssl.bundle.jks.public-api.keystore.type=PKCS12
spring.ssl.bundle.jks.public-api.keystore.password=\${CATALOG_TLS_PASSWORD}
server.ssl.bundle=public-api`,
          },
        ],
      },
      {
        id: '20.5',
        title: '20.5 Diagnose with Metrics and Traces Together (Micrometer Observation)',
        summary: 'Combine bounded low-cardinality metrics with distributed trace spans via ObservationRegistry.',
        paragraphs: [
          'Keep metric cardinality bounded—NEVER put raw user IDs, order IDs, or unbounded URLs into metric tags! Use Observation.createNotStarted() so both timer metrics and tracing spans fire consistently from a single API.',
        ],
        codeSnippets: [
          {
            title: 'Instrumenting business operations with Micrometer Observation',
            language: 'java',
            code: `import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;

Observation.createNotStarted("inventory.reconcile", registry)
        .lowCardinalityKeyValue("trigger", "scheduled")
        .observe(() -> reconcileInventory());`,
          },
        ],
        table: {
          headers: ['Operational Observation', 'First Diagnostic Step'],
          rows: [
            ['p95 climbs across ALL routes', 'Check CPU throttling, GC pauses, Hikari pool waits, and common servlet filters.'],
            ['Only ONE endpoint slows', 'Inspect route-specific spans, recent deployment diff, and DB EXPLAIN plans.'],
            ['Error rate normal while latency spikes', 'Requests are queued or waiting on locks/timeouts before failing.'],
            ['JVM healthy while 503s rise', 'Check load balancer, /readyz readiness state, and rollout capacity.'],
          ],
        },
      },
      {
        id: '20.6-20.7',
        title: '20.6–20.7 Probes (/livez, /readyz), Startup Profiling & Boot 4.2 Checklist',
        summary: 'Expose Kubernetes probes on the main listener, capture slow beans via BufferingApplicationStartup, and follow the Boot 4.2 + Java 25 upgrade guide.',
        paragraphs: [
          'Adding `management.endpoint.health.probes.add-additional-paths=true` exposes `/livez` and `/readyz` on the main server port—catching main connector failures that a separate management port might mask.',
          'Before migrating older apps to Spring Boot 4.2.0 / Java 25: check Gradle/Maven toolchains, Jakarta EE namespaces, modular test starters (`WebMvcTest`/`DataJpaTest`), Framework `@MockitoBean` replacing removed `@MockBean`, Jackson 3 (`tools.jackson.*`) compatibility, and backward-compatible database migrations.',
        ],
        codeSnippets: [
          {
            title: 'Main-listener /livez /readyz & BufferingApplicationStartup',
            language: 'java',
            code: `// application.properties:
// management.endpoint.health.probes.enabled=true
// management.endpoint.health.probes.add-additional-paths=true

// In main():
SpringApplication application = new SpringApplication(CatalogApplication.class);
application.setApplicationStartup(new BufferingApplicationStartup(2048));
application.run(args);`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Enable Java 25 virtual threads (`spring.threads.virtual.enabled=true`), keep DB/HTTP timeouts strict, and never place user IDs in Micrometer metric tags.',
      'Use `management.endpoint.health.probes.add-additional-paths=true` to serve `/livez` and `/readyz` on the main application port.',
      'Boot 4.2 migration key points: Java 25 toolchain, Jackson 3, Jakarta EE, modular test starters, and @MockitoBean replacing @MockBean.',
    ],
  },
];
