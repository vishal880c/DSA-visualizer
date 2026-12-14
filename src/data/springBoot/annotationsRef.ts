import type { SpringBootAnnotationEntry } from '../../types/springBoot';

export const SPRING_BOOT_ANNOTATIONS: SpringBootAnnotationEntry[] = [
  {
    name: '@SpringBootApplication',
    category: 'core-stereotype',
    categoryLabel: 'Core & Stereotypes',
    packageHint: 'org.springframework.boot.autoconfigure',
    summary: 'Combines @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan on your root entry class.',
    exampleCode: `@SpringBootApplication
public class CatalogApplication {
    public static void main(String[] args) {
        SpringApplication.run(CatalogApplication.class, args);
    }
}`,
    gotcha: 'Place it in the root parent package (com.springboot.catalog); controllers in sibling packages outside that hierarchy are skipped.',
  },
  {
    name: '@Component / @Service / @Repository',
    category: 'core-stereotype',
    categoryLabel: 'Core & Stereotypes',
    packageHint: 'org.springframework.stereotype',
    summary: 'Marks container-managed components. @Service conveys business use-case boundaries; @Repository enables Spring exception translation.',
    exampleCode: `@Service
public class ProductService {
    private final ProductRepository products;
    public ProductService(ProductRepository products) { this.products = products; }
}`,
    gotcha: 'Creating an annotated class manually with new bypasses Spring injection, lifecycle callbacks, and proxies.',
  },
  {
    name: '@RestController / @Controller',
    category: 'core-stereotype',
    categoryLabel: 'Core & Stereotypes',
    packageHint: 'org.springframework.web.bind.annotation',
    summary: '@RestController combines @Controller + @ResponseBody so handler return values serialize directly via HTTP message converters.',
    exampleCode: `@RestController
@RequestMapping("/products")
class ProductController {
    @GetMapping("/{id}") ProductResponse get(@PathVariable long id) { ... }
}`,
    gotcha: 'Do not catch all exceptions and return 200 OK inside controllers—let @RestControllerAdvice map failures cleanly.',
  },
  {
    name: '@Configuration / @Bean',
    category: 'configuration',
    categoryLabel: 'Configuration',
    packageHint: 'org.springframework.context.annotation',
    summary: 'Publishes third-party/JDK objects (Clock, JsonMapper, clients) as managed container beans.',
    exampleCode: `@Configuration(proxyBeanMethods = false)
class CatalogConfiguration {
    @Bean Clock catalogClock() { return Clock.systemUTC(); }
    @Bean CatalogExpiry expiry(Clock catalogClock) { return new CatalogExpiry(catalogClock); }
}`,
    gotcha: 'With proxyBeanMethods = false, inject collaborators as @Bean method parameters rather than calling other @Bean methods directly.',
  },
  {
    name: '@Primary / @Qualifier / @DependsOn / @Lazy',
    category: 'configuration',
    categoryLabel: 'Configuration',
    packageHint: 'org.springframework.context.annotation',
    summary: '@Primary picks default unqualified candidate; @Qualifier selects explicitly by name; @DependsOn orders startup; @Lazy defers creation.',
    exampleCode: `@Bean @Primary Clock utcClock() { return Clock.systemUTC(); }
@Bean Clock localClock() { return Clock.systemDefaultZone(); }
CatalogReport(@Qualifier("localClock") Clock clock) { ... }`,
    gotcha: 'An eager bean directly injecting a @Lazy dependency still forces eager creation at startup.',
  },
  {
    name: '@ConfigurationProperties / @EnableConfigurationProperties',
    category: 'configuration',
    categoryLabel: 'Configuration',
    packageHint: 'org.springframework.boot.context.properties',
    summary: 'Binds grouped properties cleanly into typed, validated Java records instead of scattered @Value fields.',
    exampleCode: `@Validated
@ConfigurationProperties(prefix = "catalog")
record CatalogProperties(@Min(1) @Max(200) int maxPageSize) {}`,
    gotcha: 'Primitive int defaults to 0 if omitted—pair with @Min(1) or @Validated so invalid/missing config fails startup fast.',
  },
  {
    name: '@Autowired / @Scope',
    category: 'dependency-injection',
    categoryLabel: 'Dependency Injection',
    packageHint: 'org.springframework.beans.factory.annotation',
    summary: '@Autowired wires optional setters/fields (omitted on single constructors); @Scope selects singleton vs prototype vs request/session.',
    exampleCode: `@Component @Scope("prototype")
class ImportBuffer {}

// Resolve fresh prototype inside a singleton via ObjectProvider:
ImportBuffer buf = pool.getObject();`,
    gotcha: 'Injecting a prototype bean directly into a singleton resolves it ONLY once during singleton construction!',
  },
  {
    name: '@GetMapping / @PostMapping / @PutMapping / @PatchMapping / @DeleteMapping',
    category: 'web-rest',
    categoryLabel: 'Web & REST',
    packageHint: 'org.springframework.web.bind.annotation',
    summary: 'Composed HTTP-method route mappings inside Spring MVC controllers.',
    exampleCode: `@PostMapping
ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest req) { ... }`,
    gotcha: 'Calling a mapped route with a different HTTP verb returns 405 Method Not Allowed rather than 404.',
  },
  {
    name: '@PathVariable / @RequestParam / @RequestHeader / @RequestBody',
    category: 'web-rest',
    categoryLabel: 'Web & REST',
    packageHint: 'org.springframework.web.bind.annotation',
    summary: 'Extracts URL segments, query strings, headers, or converter-parsed JSON/XML payloads into typed controller arguments.',
    exampleCode: `@PutMapping("/{id}")
ProductResponse replace(@PathVariable long id, @Valid @RequestBody ProductRequest req) { ... }`,
    gotcha: '@RequestBody relies on the Content-Type header—missing/unsupported media types return 415.',
  },
  {
    name: '@Valid / @NotNull / @NotBlank / @NotEmpty / @Size / @Digits',
    category: 'validation',
    categoryLabel: 'Validation',
    packageHint: 'jakarta.validation.constraints',
    summary: 'Declarative Bean Validation rules checked automatically before controller execution when @Valid is present.',
    exampleCode: `public record ProductRequest(
    @NotBlank @Size(max = 120) String name,
    @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal price,
    @NotNull @PositiveOrZero Integer stock
) {}`,
    gotcha: '@NotBlank rejects whitespace ("   "), @NotEmpty allows "   ", and @NotNull allows "". Use Integer so missing fields do not default to 0.',
  },
  {
    name: '@Entity / @Table / @Id / @GeneratedValue / @Column / @Version',
    category: 'jpa-hibernate',
    categoryLabel: 'JPA & Hibernate',
    packageHint: 'jakarta.persistence',
    summary: 'Maps persistent database tables, keys, columns, and optimistic locking version counters.',
    exampleCode: `@Entity @Table(name = "products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Version private long version;
}`,
    gotcha: 'Always provide a protected no-arg constructor for JPA and never return managed @Entity objects directly from REST controllers.',
  },
  {
    name: '@ManyToOne / @OneToMany / @OneToOne / @ManyToMany / @JoinColumn',
    category: 'jpa-hibernate',
    categoryLabel: 'JPA & Hibernate',
    packageHint: 'jakarta.persistence',
    summary: 'Declares entity associations; set FetchType.LAZY explicitly on to-one references to prevent accidental graph loading.',
    exampleCode: `@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "category_id", nullable = false)
private Category category;`,
    gotcha: 'Avoid CascadeType.REMOVE from child/product to shared parent rows like Category.',
  },
  {
    name: '@Transactional / @EnableTransactionManagement',
    category: 'transactions',
    categoryLabel: 'Transactions',
    packageHint: 'org.springframework.transaction.annotation',
    summary: 'Wraps public proxy-invoked methods in database transaction boundaries (commit on normal exit, rollback on unchecked exception).',
    exampleCode: `@Transactional(readOnly = true)
public ProductResponse get(long id) { return find(id).toResponse(); }`,
    gotcha: 'Direct self-invocation (`this.saveAudit()`) bypasses the Spring proxy and ignores @Transactional!',
  },
  {
    name: '@Aspect / @Before / @After / @AfterReturning / @AfterThrowing / @Around',
    category: 'aop',
    categoryLabel: 'AOP',
    packageHint: 'org.aspectj.lang.annotation',
    summary: 'Applies cross-cutting behavior (timing, audit) around proxy-intercepted Spring bean method executions.',
    exampleCode: `@Aspect @Component
class CatalogTiming {
    @Around("execution(* com.springboot.catalog.ProductService.*(..))")
    Object measure(ProceedingJoinPoint call) throws Throwable {
        return call.proceed();
    }
}`,
    gotcha: '@Aspect alone is NOT a component stereotype—pair with @Component and never forget return call.proceed() in @Around.',
  },
  {
    name: '@EnableScheduling / @Scheduled / @EnableAsync / @Async',
    category: 'scheduling-async',
    categoryLabel: 'Scheduling & Async',
    packageHint: 'org.springframework.scheduling.annotation',
    summary: '@Scheduled runs recurring tasks via fixedDelay, fixedRate, or 6-field cron; @Async dispatches bean calls onto an executor.',
    exampleCode: `@Scheduled(cron = "0 0 2 * * *", zone = "UTC")
void refresh() { snapshotWriter.publishLatest(); }

@Async("catalogExecutor")
public CompletableFuture<Integer> export() { ... }`,
    gotcha: 'Caller ThreadLocals and local @Transactional boundaries do NOT propagate onto @Async worker threads.',
  },
  {
    name: '@SpringBootTest / @WebMvcTest / @DataJpaTest',
    category: 'testing-resilience',
    categoryLabel: 'Testing & Resilience',
    packageHint: 'org.springframework.boot.*test.autoconfigure',
    summary: 'Full-context integration test vs focused MVC web slice vs focused JPA repository slice (Boot 4 modular packages).',
    exampleCode: `import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
@WebMvcTest(ProductController.class)
class ProductControllerTest { ... }`,
    gotcha: 'In @DataJpaTest, call saveAndFlush() then entityManager.clear() before reading back to avoid false L1 cache hits.',
  },
  {
    name: '@MockitoBean (Boot 4 replacement for removed @MockBean)',
    category: 'testing-resilience',
    categoryLabel: 'Testing & Resilience',
    packageHint: 'org.springframework.test.context.bean.override.mockito',
    summary: 'Replaces or supplies Mockito mocks inside a Spring TestContext. Replaces Boot 3’s removed @MockBean.',
    exampleCode: `import org.springframework.test.context.bean.override.mockito.MockitoBean;
@MockitoBean ProductService service;`,
    gotcha: 'Boot 4 removed org.springframework.boot.test.mock.mockito.MockBean—always migrate to Framework’s @MockitoBean.',
  },
  {
    name: '@EnableResilientMethods / @Retryable (Spring Framework 7)',
    category: 'testing-resilience',
    categoryLabel: 'Testing & Resilience',
    packageHint: 'org.springframework.resilience.annotation',
    summary: 'Native Spring Framework 7 resilience support on bean method boundaries with configurable exception filters, maxRetries, and delay.',
    exampleCode: `@Configuration(proxyBeanMethods = false) @EnableResilientMethods class Resilience {}

@Retryable(includes = TemporarySupplierFailure.class, maxRetries = 2, delay = 50)
public Availability read(long itemId) { return supplier.find(itemId); }`,
    gotcha: 'maxRetries counts REPEAT attempts after the first call (maxRetries=2 -> up to 3 total calls). Never hold a DB transaction across retry delays.',
  },
];
