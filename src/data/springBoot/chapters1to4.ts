import type { SpringBootChapter } from '../../types/springBoot';

export const CHAPTERS_1_TO_4: SpringBootChapter[] = [
  {
    id: 'sb-ch01-first-boot-app',
    order: 1,
    track: 'foundations',
    title: 'Chapter 1: Spring and Your First Boot Application',
    shortTitle: 'First Boot App',
    estimatedMinutes: 18,
    overview:
      'Trace how Spring Framework evolved into Spring Boot 4.2 on Java 25, understand container assembly vs manual wiring, inspect Maven project layout, and run your first /ping endpoint.',
    subtopics: [
      '1.1 Short History of Spring',
      '1.2 What Spring Container Does',
      '1.3 Why Spring Boot Exists',
      '1.4 Project Layout & Starters',
      '1.5 Entry Point & /ping App',
      '1.6 Configuration & Port Overrides',
    ],
    sections: [
      {
        id: '1.1',
        title: '1.1 A Short History That Explains Modern Spring',
        summary: 'From Rod Johnson’s 2002 Enterprise Java critique to Spring Boot 4.2 and Java 25.',
        paragraphs: [
          'In 2002, Rod Johnson published Expert One-on-One J2EE Design and Development, arguing that typical enterprise Java projects carried too much container boilerplate for ordinary business logic. Out of that work came Spring Framework 1.0 in March 2004, centered on inversion of control, clean JDBC/transaction abstractions, and testable plain Java classes.',
          'Spring grew rapidly across web MVC, security, batch, and data modules, which created a different practical problem: projects still spent significant setup time aligning compatible library versions, registering servlet infrastructure, and wiring repetitive DataSource and Jackson plumbing. After a 2012 issue asked for a simpler "containerless" developer experience, Spring Boot 1.0 shipped in April 2014.',
          'This course targets Spring Boot 4.2.0 on Java 25 (with Spring Framework 7, Jackson 3, Servlet 6.1 on Tomcat 11 / Jetty 12.1, and Jakarta EE packages). Keep Boot as the operational layer that discovers beans, reads configuration, manages compatible versions, and boots the server cleanly.',
        ],
      },
      {
        id: '1.2',
        title: '1.2 What Is Spring?',
        summary: 'Spring is an application container that instantiates objects, injects collaborators, and wraps cross-cutting boundaries.',
        paragraphs: [
          'Without a container, your application manually constructs its dependency graph inside main(): pricing rules feed services, and services feed controllers. With Spring, ordinary Java classes remain normal Java classes, while the Spring container owns instantiation, dependency resolution, lifecycle callbacks, and proxy boundaries such as transactions or security.',
          'Creating an object manually with new bypasses Spring assembly. Manual instantiation still makes total sense for tiny immutable DTOs, domain values, or fast unit tests where the caller passes collaborators directly.',
        ],
        codeSnippets: [
          {
            title: 'Manual composition vs Spring container mindset',
            language: 'java',
            code: `// Manual composition inside main()
var rule = new PricingRule();
var service = new CatalogService(rule);
var controller = new CatalogController(service);

// With Spring: declare @Service / @RestController components
// and let the container assemble the dependency graph at startup.`,
          },
        ],
      },
      {
        id: '1.3',
        title: '1.3 Why Spring Boot Exists',
        summary: 'Spring Framework provides IoC and MVC; Spring Boot adds opinionated starters, auto-configuration, and executable packaging.',
        paragraphs: [
          'Spring Boot builds directly on Spring Framework rather than replacing it. Boot inspects libraries on your classpath, evaluates conditional rules, supplies sensible defaults when you have not defined custom beans, embeds Tomcat or Jetty inside the same JVM process, and packages an executable fat JAR.',
        ],
        table: {
          headers: ['Question', 'Spring Framework', 'Spring Boot'],
          rows: [
            ['What is a bean?', 'A managed object in the Spring container.', 'Uses the exact same container and bean model.'],
            ['Who handles a request after startup?', 'Spring MVC dispatches it to a controller.', 'Auto-configures the MVC application when required conditions match.'],
            ['Who supplies a missing DataSource?', 'The application configures one explicitly.', 'Auto-configures a default based on classpath drivers, properties, and existing beans.'],
            ['What ships?', 'Libraries chosen and aligned manually by the project.', 'Starters, dependency BOM management, executable packaging, and Actuator.'],
          ],
        },
      },
      {
        id: '1.4',
        title: '1.4 What a Spring Boot Project Contains',
        summary: 'Understand Maven coordinates, source directories, resource files, and how starters assemble capabilities.',
        paragraphs: [
          'A project combines Java source under src/main/java, runtime classpath files under src/main/resources, isolated test sources under src/test/java, and build instructions in pom.xml. Package paths mirror directory folders under src/main/java.',
          'A starter such as spring-boot-starter-webmvc pulls a curated graph of compatible dependencies. The Boot parent manages versions and repackaging plugin defaults so you do not manually pin dozens of transitive artifacts.',
        ],
        flow: {
          title: 'From Editable Source to Running Process',
          steps: [
            'Maven reads pom.xml',
            'Compiler emits bytecode',
            'Boot plugin repackages libraries',
            'JVM invokes main()',
            'Spring starts local server',
          ],
          caption: 'A successful build proves compilation; successful HTTP requests also require component scanning, port binding, and route mapping.',
        },
        table: {
          headers: ['Project Item', 'Purpose'],
          rows: [
            ['pom.xml', 'Declares coordinates, Java 25 version, starters, and the Boot Maven plugin.'],
            ['src/main/java/com/springboot/catalog/', 'Java packages mirrored on disk; root package governs @ComponentScan.'],
            ['src/main/resources/', 'Runtime config files such as application.properties and SQL migrations.'],
            ['src/test/java/', 'Unit, slice, and integration tests with test-scoped dependencies.'],
            ['target/catalog-0.0.1-SNAPSHOT.jar', 'Executable artifact generated by mvn clean package.'],
          ],
        },
      },
      {
        id: '1.5',
        title: '1.5 Entry Point, Package Layout, and First /ping Response',
        summary: 'Run a minimal Spring Boot 4.2.0 + Java 25 MVC app returning "catalog is running".',
        paragraphs: [
          'Place the @SpringBootApplication entry class in the common root package (for example, com.springboot.catalog). By default, component scanning searches that package and all sub-packages below it. A controller placed in an unrelated sibling package is ignored unless configured explicitly.',
        ],
        codeSnippets: [
          {
            title: 'pom.xml (Spring Boot 4.2.0 & Java 25)',
            language: 'xml',
            code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.0</version>
    <relativePath/>
  </parent>
  <groupId>com.springboot</groupId>
  <artifactId>catalog</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <properties>
    <java.version>25</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
          },
          {
            title: 'CatalogApplication.java',
            language: 'java',
            code: `package com.springboot.catalog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CatalogApplication {
    public static void main(String[] args) {
        SpringApplication.run(CatalogApplication.class, args);
    }
}`,
          },
          {
            title: 'PingController.java',
            language: 'java',
            code: `package com.springboot.catalog;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PingController {
    @GetMapping("/ping")
    String ping() {
        return "catalog is running";
    }
}`,
          },
          {
            title: 'Run & verify in terminal',
            language: 'bash',
            code: `mvn spring-boot:run
# In a second terminal:
curl -i http://localhost:8080/ping
# Expect HTTP/1.1 200 with body: catalog is running`,
          },
        ],
      },
      {
        id: '1.6',
        title: '1.6 Configure the First Application',
        summary: 'Set application name, bind address, and port cleanly without hardcoding settings in Java.',
        paragraphs: [
          'Keep business invariants and queries in Java code, while ports, bind addresses, database URLs, and timeouts belong in externalized configuration. Credentials should always come from protected environment variables or mounted secrets.',
          'Command-line flags passed after the jar path (such as --server.port=9090) override application.properties cleanly without editing packaged files.',
        ],
        codeSnippets: [
          {
            title: 'src/main/resources/application.properties',
            language: 'properties',
            code: `spring.application.name=catalog
server.address=127.0.0.1
server.port=8081`,
          },
          {
            title: 'Override port at runtime',
            language: 'bash',
            code: `java -jar target/catalog-0.0.1-SNAPSHOT.jar --server.port=9090`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Place @SpringBootApplication in the root package so @ComponentScan discovers controllers, services, and repositories underneath.',
      'Spring Boot 4.2.0 pairs with Java 25, Spring Framework 7, Jackson 3, and spring-boot-starter-webmvc.',
      'Bind 127.0.0.1 during local unauthenticated practice; never hardcode credentials inside application.properties.',
    ],
  },
  {
    id: 'sb-ch02-reading-writing-data',
    order: 2,
    track: 'foundations',
    title: 'Chapter 2: Foundations for Reading & Writing Data',
    shortTitle: 'HTTP, DTOs & Data',
    estimatedMinutes: 15,
    overview:
      'Read an HTTP exchange from both wire sides, separate resources from representations, enforce validation at DTO/service/DB boundaries, and reason about CRUD idempotence and concurrent stock writes.',
    subtopics: [
      '2.1 Read One HTTP Exchange',
      '2.2 Resource, Representation & Request',
      '2.3 Layered Boundaries & DTOs',
      '2.4 CRUD Semantics & Idempotence',
      '2.5 Keys, Constraints & Concurrency',
    ],
    sections: [
      {
        id: '2.1',
        title: '2.1 Read One HTTP Exchange from Both Sides',
        summary: 'Every endpoint sits on top of HTTP method, URI path, query string, headers, and message body.',
        paragraphs: [
          'GET expresses the read operation, the path identifies /products/7, and Accept tells the server which media format the client understands. For POST and PUT writes, Content-Type is critical because Spring MVC inspects it to pick the HTTP message converter that parses the request body.',
        ],
        codeSnippets: [
          {
            title: 'HTTP Wire Request & 200 JSON Response',
            language: 'http',
            code: `GET /products/7 HTTP/1.1
Host: localhost:8080
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
{"id":7,"name":"Desk lamp","price":29.90,"stock":8}`,
          },
        ],
        table: {
          headers: ['Part', 'Catalog Example', 'What Changes If Wrong'],
          rows: [
            ['Path', '/products/7', 'Targets another product or returns 404 when unmapped.'],
            ['Query string', '?size=20', 'Refines collection reads; invalid value causes conversion error (400).'],
            ['Request header', 'Accept: application/json', 'Alters negotiated response representation or handler selection.'],
            ['Body', '{"name":...,"price":...}', 'Supplies fields for create or replace operations.'],
          ],
        },
      },
      {
        id: '2.2',
        title: '2.2 Resource, Representation, and Request',
        summary: 'A database row is an internal storage detail—never expose persistence tables blindly as your API contract.',
        paragraphs: [
          'Product 7 is the resource; the JSON object sent over HTTP is one representation. List views, detail views, and admin endpoints often expose tailored representations for the exact same underlying product row.',
        ],
        table: {
          headers: ['Request Element', 'Example', 'Responsibility'],
          rows: [
            ['Method', 'GET / POST / PUT / PATCH / DELETE', 'Operation intent expected by the contract.'],
            ['Path segment', '/products/7', 'Identity of the targeted resource.'],
            ['Query parameter', '?size=20', 'Filtering, paging, or sorting options on a read.'],
            ['Header', 'Accept / Content-Type', 'HTTP metadata and representation negotiation.'],
            ['Body', 'JSON payload', 'Structured representation or command input.'],
          ],
        },
      },
      {
        id: '2.3',
        title: '2.3 Read the Boundary Before the Implementation',
        summary: 'Keep HTTP concerns in Controllers, business rules in Services, SQL/JPA in Repositories, and I/O contracts in DTOs.',
        paragraphs: [
          'Separating boundaries lets scheduled jobs or messaging consumers reuse the exact same service rules without duplicating HTTP mapping logic. Notice how Integer stock with @NotNull @PositiveOrZero lets validation distinguish an omitted field (null -> invalid) from an explicit 0 (valid).',
        ],
        flow: {
          title: 'How a Stock Change Crosses Boundaries',
          steps: [
            'Client sends stock change',
            'MVC parses & validates DTO',
            'Service enforces permissions & invariants',
            'Repository persists state',
            'Controller returns HTTP outcome',
          ],
        },
        codeSnippets: [
          {
            title: 'Transport DTO distinguishing omitted null from 0',
            language: 'java',
            code: `import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

record StockChange(@NotNull @PositiveOrZero Integer stock) {}`,
          },
        ],
      },
      {
        id: '2.4',
        title: '2.4 Create, Read, Update, and Delete as Use Cases',
        summary: 'HTTP verbs do not map 1:1 to SQL statements; reason about idempotence and network timeouts separately.',
        paragraphs: [
          'PUT and DELETE are defined as idempotent with respect to intended server state—even if repeating a DELETE changes the HTTP status from 204 No Content to 404 Not Found. Remember that a client-side network timeout only proves no response arrived; the server may still have committed the transaction.',
        ],
        table: {
          headers: ['Use Case', 'HTTP Decision', 'Java & Database Decision'],
          rows: [
            ['Create product', 'POST /products -> 201 + Location', 'Validate DTO; persist row and return generated ID.'],
            ['Read product', 'GET /products/{id} -> 200 or 404', 'Query by ID; map managed state to response DTO.'],
            ['Change stock', 'PATCH with stock-set semantics', 'Verify rules and apply change inside transaction.'],
            ['Delete product', 'DELETE /products/{id} -> 204', 'Remove or archive based on foreign keys & retention rules.'],
          ],
        },
      },
      {
        id: '2.5',
        title: '2.5 Rows, Identifiers, and the Transaction Boundary',
        summary: 'Protect shared invariants across DTO validation, service policy, and database constraints.',
        paragraphs: [
          'A DTO validates caller input shape. A service checks business rules (such as rejecting edits on archived items). A database CHECK constraint protects storage even if another worker or migration modifies the table directly.',
          'For concurrent reservations (e.g., two callers both reading quantity 8 and trying to reserve 6), checking in Java memory alone risks stale-state overselling—use an atomic conditional SQL update or explicit locking strategy inside a short transaction.',
        ],
        codeSnippets: [
          {
            title: 'Minimal inventory table with non-negative CHECK constraint',
            language: 'sql',
            code: `create table stock_items (
    id bigint primary key,
    quantity integer not null check (quantity >= 0)
);`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Use wrapper types like Integer with @NotNull in request DTOs so omitted JSON fields cannot silently default to 0.',
      'DTO validation, service rules, and DB constraints solve three distinct layers of correctness.',
      'Never rely solely on an in-memory Java stock check under concurrency—pair short transactions with atomic updates or locks.',
    ],
  },
  {
    id: 'sb-ch03-spring-boot-core',
    order: 3,
    track: 'foundations',
    title: 'Chapter 3: Spring Boot Core',
    shortTitle: 'Spring Boot Core',
    estimatedMinutes: 35,
    overview:
      'Master Spring beans, IoC, constructor/setter/field injection, bean lifecycle, scopes, @Configuration(proxyBeanMethods=false), YAML/properties binding, @SpringBootApplication startup sequence, auto-configuration conditions, application events, and configtree/DevTools.',
    subtopics: [
      '3.1–3.2 Objects, Beans & IoC',
      '3.3 Constructor, Setter & Field DI',
      '3.4 Candidate Selection & Diagnostics',
      '3.5–3.6 Bean Lifecycle & Scopes',
      '3.7–3.8 @Configuration & Externalized Config',
      '3.9–3.11 ApplicationContext, Startup & Conditions',
      '3.12–3.15 Custom Auto-Config, Events & Profiles',
    ],
    sections: [
      {
        id: '3.1-3.2',
        title: '3.1–3.2 Objects, Beans, Container, and IoC',
        summary: 'Inversion of Control moves object construction and wiring from business code to the ApplicationContext.',
        paragraphs: [
          'A Java object is any class instance; a Spring bean is an instance discovered, wired, and managed by the Spring container. AnnotationConfigApplicationContext demonstrates the container directly without Boot: register a factory (Clock::systemUTC), call refresh(), and retrieve the managed singleton.',
        ],
        codeSnippets: [
          {
            title: 'Manual AnnotationConfigApplicationContext with Clock',
            language: 'java',
            code: `import java.time.Clock;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class ManualContext {
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.registerBean(Clock.class, Clock::systemUTC);
            context.refresh();
            Clock clock = context.getBean(Clock.class);
            System.out.println(clock.getZone()); // Prints Z
        }
    }
}`,
          },
        ],
      },
      {
        id: '3.3',
        title: '3.3 Dependency Injection (Constructor vs Setter vs Field)',
        summary: 'Prefer constructor injection with final fields for required collaborators; reserve setter injection for optional dependencies with safe defaults.',
        paragraphs: [
          'Constructor injection ensures an object cannot exist in a half-initialized state and makes dependencies trivial to instantiate in unit tests (new ProductService(fakeRepo)). Spring selects a single constructor automatically without requiring @Autowired.',
          'If A requires B and B requires A via constructors, circular creation fails at startup—extract shared logic or redesign the boundary rather than hiding the cycle with field injection. Field injection (@Autowired on private fields) hides dependencies from unit tests and leaves fields null if instantiated via new.',
        ],
        flow: {
          title: 'How a Required Dependency Reaches a Controller',
          steps: [
            'Component scan registers definitions',
            'Container selects ProductService bean',
            'Constructor injects service (or proxy)',
            'Ready controller serves requests',
          ],
        },
        codeSnippets: [
          {
            title: '3.3.1 Constructor Injection (Recommended)',
            language: 'java',
            code: `@Service
public class ProductService {
    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }
}`,
          },
          {
            title: '3.3.2 Optional Setter Injection with safe no-op default',
            language: 'java',
            code: `@Component
class ImportTelemetry {
    private AuditSink sink = event -> {};

    @Autowired(required = false)
    void setAuditSink(AuditSink sink) {
        this.sink = sink;
    }

    void imported() { sink.record("catalog import completed"); }
}
interface AuditSink { void record(String message); }`,
          },
          {
            title: '3.3.3 Legacy Field Injection (Avoid in service code)',
            language: 'java',
            code: `@Service
class LegacyCatalogReader {
    @Autowired
    private ProductRepository products; // null if called via new LegacyCatalogReader()
}`,
          },
        ],
      },
      {
        id: '3.4',
        title: '3.4 Bean Registration, Candidates & Troubleshooting',
        summary: 'Use @Configuration @Bean factories for third-party or JDK types like java.time.Clock and diagnose missing/ambiguous beans systematically.',
        paragraphs: [
          'BeanFactoryPostProcessor modifies bean definition metadata before singleton instantiation, whereas BeanPostProcessor inspects or wraps created instances (e.g., returning AOP proxies).',
        ],
        codeSnippets: [
          {
            title: 'Registering JDK Clock via @Bean',
            language: 'java',
            code: `@Configuration(proxyBeanMethods = false)
class ClockConfiguration {
    @Bean
    Clock applicationClock() {
        return Clock.systemUTC();
    }
}

@Service
class AvailabilityRules {
    private final Clock clock;
    AvailabilityRules(Clock clock) { this.clock = clock; }
}`,
          },
        ],
        table: {
          headers: ['Startup / Runtime Symptom', 'First Check'],
          rows: [
            ['No qualifying bean', 'Is class under scanned root package, declared via @Bean, or gated by @Profile/@Conditional?'],
            ['Several candidates', 'Add @Qualifier for explicit selection or @Primary for default unqualified candidate.'],
            ['Circular creation failure', 'Break constructor cycle by extracting shared collaborator or moving orchestration.'],
            ['Annotation seems inactive', 'Verify caller invoked through Spring proxy rather than manual new or self-call (this.method()).'],
          ],
        },
      },
      {
        id: '3.5-3.6',
        title: '3.5–3.6 Bean Lifecycle & Bean Scopes',
        summary: 'Lifecycle runs Instantiate -> Populate -> Initialize -> Expose (Proxy) -> Destroy; prototype beans injected into singletons require ObjectProvider.',
        paragraphs: [
          'For lifecycle callbacks on the same bean, Spring invokes @PostConstruct (from jakarta.annotation) before InitializingBean.afterPropertiesSet() and custom init methods; on clean shutdown, @PreDestroy runs before DisposableBean.destroy().',
          'Because a singleton bean is shared across concurrent HTTP worker threads, never store mutable per-request data on singleton fields. Use ObjectProvider<T>.getObject() when a singleton genuinely needs a fresh prototype instance per call.',
        ],
        flow: {
          title: 'Typical Initialization of a Managed Singleton',
          steps: [
            'Instantiate (constructor/factory)',
            'Populate dependencies (setter/field)',
            'Initialize (@PostConstruct / BeanPostProcessor)',
            'Expose (often wrapped in proxy)',
            'Close context (@PreDestroy callbacks)',
          ],
        },
        table: {
          headers: ['Scope', 'Lifetime', 'Common Mistake'],
          rows: [
            ['singleton (default)', 'One shared instance per bean definition per container.', 'Keeping mutable request state on fields (not thread-safe).'],
            ['prototype', 'Fresh instance on every container lookup.', 'Injecting directly into a singleton resolves only once; Spring skips @PreDestroy for prototypes.'],
            ['request', 'One instance per HTTP request.', 'Using in a singleton without scoped proxy or ObjectProvider lookup.'],
            ['session', 'One instance per HTTP session.', 'Overlooking concurrent requests or distributed session replication.'],
            ['application', 'One instance per ServletContext.', 'Confusing ServletContext scope with Spring container singleton scope.'],
            ['websocket', 'One instance per WebSocket session.', 'Missing WebSocket messaging context registration.'],
          ],
        },
        codeSnippets: [
          {
            title: 'Resolving fresh prototype instances via ObjectProvider & @PostConstruct/@PreDestroy',
            language: 'java',
            code: `import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.ObjectProvider;

@Component
class SupplierSnapshot {
    @PostConstruct void open() { System.out.println("snapshot initialized"); }
    @PreDestroy void close() { System.out.println("snapshot released"); }
}

@Component
@Scope("prototype")
class ImportBuffer { final List<String> rows = new ArrayList<>(); }

@Component
class ImportBuffers {
    private final ObjectProvider<ImportBuffer> pool;
    ImportBuffers(ObjectProvider<ImportBuffer> pool) { this.pool = pool; }
    boolean getsFreshBuffers() {
        return pool.getObject() != pool.getObject(); // true
    }
}`,
          },
        ],
      },
      {
        id: '3.7-3.8',
        title: '3.7–3.8 Configuration Classes & Externalized Configuration',
        summary: 'Use proxyBeanMethods=false with method parameters, and bind typed validated settings via @ConfigurationProperties.',
        paragraphs: [
          'JVM switches (-Dserver.port=8082) go before -jar, while Spring application arguments (--server.port=8081) go after the JAR filename and take higher precedence in Boot’s property source order.',
          'YAML groups nested keys visually; properties files use dotted paths and take precedence over YAML at the exact same location. Prefer typed, validated Java records with @ConfigurationProperties over scattered @Value strings.',
        ],
        codeSnippets: [
          {
            title: '3.7 @Configuration(proxyBeanMethods = false)',
            language: 'java',
            code: `@Configuration(proxyBeanMethods = false)
class CatalogConfiguration {
    @Bean Clock catalogClock() { return Clock.systemUTC(); }

    @Bean CatalogExpiry catalogExpiry(Clock catalogClock) {
        return new CatalogExpiry(catalogClock);
    }
}
record CatalogExpiry(Clock clock) {}`,
          },
          {
            title: '3.8.1–3.8.4 Typed @ConfigurationProperties with Bean Validation',
            language: 'java',
            code: `import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "catalog")
record CatalogProperties(@Min(1) @Max(200) int maxPageSize) {}

// Register with @EnableConfigurationProperties(CatalogProperties.class)
// or @ConfigurationPropertiesScan on the root application class.`,
          },
          {
            title: 'application.yml vs application.properties',
            language: 'yaml',
            code: `spring:
  application:
    name: catalog
server:
  port: 8081
catalog:
  max-page-size: 50
  supplier-url: https://supplier.example.com`,
          },
        ],
      },
      {
        id: '3.9-3.11',
        title: '3.9–3.11 ApplicationContext, Startup Sequence, and Auto-Configuration',
        summary: 'Trace what @SpringBootApplication executes after main() and how Boot evaluates AutoConfiguration.imports conditions.',
        paragraphs: [
          '@SpringBootApplication combines @SpringBootConfiguration, @EnableAutoConfiguration, and @ComponentScan. During context refresh, Spring creates singletons and starts the embedded server—then publishes ApplicationStartedEvent, executes ApplicationRunner / CommandLineRunner beans, and finally publishes ApplicationReadyEvent.',
          'Note that the server socket may bind during refresh before heavy ApplicationRunners finish, so Kubernetes readiness probes should gate live traffic until readiness turns active. Launch with --debug to inspect the full condition evaluation report.',
        ],
        flow: {
          title: 'Spring Boot Startup Sequence',
          steps: [
            'main() calls SpringApplication.run',
            'Prepare Environment (config & profiles)',
            'Refresh context & bind embedded server',
            'Run ApplicationRunner / CommandLineRunner',
            'ApplicationReadyEvent -> Ready for traffic',
          ],
        },
        table: {
          headers: ['Condition / Tool', 'How It Works'],
          rows: [
            ['@ConditionalOnClass', 'Activates configuration only when a dependency class exists on the classpath.'],
            ['@ConditionalOnMissingBean', 'Backs off automatically if the application already defined a matching bean.'],
            ['@ConditionalOnProperty', 'Toggles behavior via an environment property and explicit havingValue.'],
            ['--debug', 'Prints Conditions Evaluation Report (matched vs unmatched candidates) on startup.'],
            ['spring.autoconfigure.exclude', 'Disables specific auto-configuration classes when explicitly unwanted.'],
          ],
        },
      },
      {
        id: '3.12-3.15',
        title: '3.12–3.15 Candidate Disambiguation, Custom Auto-Config, Events & Configtree',
        summary: 'Use @Qualifier/@Primary/@Fallback, register library auto-configurations via AutoConfiguration.imports, and tie in-process events to TransactionPhase.AFTER_COMMIT.',
        paragraphs: [
          'Spring Framework 6.2+/7 adds @Fallback alongside @Primary and @Qualifier for marking low-priority default beans. When building a shared starter library, register your @AutoConfiguration class in META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports and test disabled, default, and overridden states using ApplicationContextRunner.',
          'Application events run synchronously on the publisher thread unless an executor is configured and do NOT provide broker durability. Use @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT) for in-process reactions like invalidating a view after commit.',
          'Use spring.config.import=configtree:/run/config/catalog/ in containerized deployments to read mounted secret files directly as properties without baking them into JARs or environment dumps.',
        ],
        codeSnippets: [
          {
            title: 'Auto-configuration that backs off + AFTER_COMMIT transactional event',
            language: 'java',
            code: `@AutoConfiguration
@ConditionalOnProperty(prefix = "report", name = "enabled", havingValue = "true")
class ReportAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(ReportChannel.class)
    ReportChannel defaultChannel() { return () -> "local"; }
}
interface ReportChannel { String destination(); }

record InventoryChanged(long itemId) {}

@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void refreshStockView(InventoryChanged event) {
    views.invalidate(event.itemId());
}`,
          },
        ],
        table: {
          headers: ['Lifecycle / Env Mechanism', 'Best Fit & Boundary'],
          rows: [
            ['Bean @PostConstruct', 'Cheap local invariant checks before proxy exposure.'],
            ['ApplicationRunner', 'Short startup verification before ApplicationReadyEvent.'],
            ['SmartLifecycle', 'Ordered start/stop phases with shutdown timeout budgets.'],
            ['configtree: import', 'Production secrets mounted by Kubernetes / container orchestrator.'],
            ['DevTools / Docker Compose / Testcontainers', 'Local dev restart, shared local dev containers, and isolated test fixtures respectively.'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Use constructor injection for required dependencies and ObjectProvider<T> when a singleton needs prototype beans.',
      'Prefer @Configuration(proxyBeanMethods = false) and validated Java record @ConfigurationProperties.',
      'Register custom auto-configurations in META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports and verify with ApplicationContextRunner.',
    ],
  },
  {
    id: 'sb-ch04-web-mvc-rest',
    order: 4,
    track: 'foundations',
    title: 'Chapter 4: Spring Boot Web (MVC and REST)',
    shortTitle: 'Web MVC & REST',
    estimatedMinutes: 25,
    overview:
      'Trace HTTP requests through embedded Tomcat, Servlet Filters, DispatcherServlet, HandlerMapping/Adapter, Interceptors, Controller/Service/Repository/DTO layers, ProblemDetail exception handling, and Jackson 3 message converters.',
    subtopics: [
      '4.1–4.2 Servlet Container vs DispatcherServlet',
      '4.3–4.6 Controller, Service, Repository & DTO Layers',
      '4.7 Where Requests Fail (400/401/404/405/415)',
      '4.8 ProblemDetail, @ControllerAdvice & @ExceptionHandler',
      '4.9–4.10 Filters (OncePerRequestFilter) & Interceptors',
      '4.11–4.12 Business Rules Below MVC & Jackson 3',
    ],
    sections: [
      {
        id: '4.1-4.2',
        title: '4.1–4.2 Web Server, Servlet Filters, and DispatcherServlet',
        summary: 'Tomcat parses HTTP sockets, runs Servlet Filters (including Spring Security), and hands matching requests to DispatcherServlet.',
        paragraphs: [
          'Understanding what runs outside MVC vs inside MVC prevents major security and debugging mistakes. Spring Security runs inside the servlet filter chain BEFORE DispatcherServlet selects a controller—so a @ControllerAdvice cannot catch a JWT or auth rejection that failed inside a filter.',
          'Configuring server.servlet.context-path=/catalog prefixes every controller route externally (/catalog/products) without changing @RequestMapping("/products"). Always distinguish Connection Refused (port not listening), 404 (server running, route/resource missing), and 405 (route exists, wrong HTTP verb).',
        ],
        table: {
          headers: ['Mechanism', 'Execution Boundary', 'Ideal Use Case'],
          rows: [
            ['Servlet Filter', 'Outside MVC, around DispatcherServlet.', 'Security filter chain, request correlation IDs, response headers, wrapping bodies.'],
            ['MVC Interceptor', 'Inside MVC, around resolved handler method.', 'Handler-aware timing/logging (preHandle, postHandle, afterCompletion).'],
            ['Controller Advice', 'Around MVC controller invocation.', 'Shared @ExceptionHandler mapping to ProblemDetail, custom data binding.'],
            ['AOP Advice', 'Around Spring proxy method calls.', 'Transactions, caching, service timing across HTTP and batch callers.'],
          ],
        },
      },
      {
        id: '4.3-4.6',
        title: '4.3–4.6 Layered Responsibilities: Controller, Service, Repository, DTO',
        summary: 'Never return JPA entities from controllers; map explicit record DTOs inside service transactions.',
        paragraphs: [
          'Returning a JPA entity directly couples HTTP JSON fields to database columns, exposes unintended fields, and triggers LazyInitializationException or extra queries during serialization.',
        ],
        codeSnippets: [
          {
            title: 'Clean 4-layer separation with Java records',
            language: 'java',
            code: `// DTO Layer
record ChangePriceRequest(@NotNull @PositiveOrZero BigDecimal price) {}
record PriceResponse(long productId, BigDecimal price) {}

// Repository Layer
public interface ProductRepository extends JpaRepository<Product, Long> {}

// Service Layer
@Transactional
public ProductResponse changeStock(long id, StockRequest request) {
    Product product = products.findById(id)
        .orElseThrow(() -> new ProductNotFound(id));
    product.setStock(request.stock());
    return product.toResponse();
}

// Controller Layer
@GetMapping("/{id}")
ResponseEntity<ProductResponse> get(@PathVariable long id) {
    return ResponseEntity.ok(service.get(id));
}`,
          },
        ],
      },
      {
        id: '4.7-4.8',
        title: '4.7–4.8 Rejection Boundaries & ProblemDetail Exception Handling',
        summary: 'Use RFC 9457 ProblemDetail with scoped @ControllerAdvice and @ExceptionHandler.',
        paragraphs: [
          'A single try/catch in a controller cannot handle filter rejections, JSON parse failures, or commit-time DB constraints. Enable spring.mvc.problemdetails.enabled=true and map domain exceptions explicitly using ProblemDetail—never leak stack traces, SQL errors, or secrets in detail fields.',
        ],
        flow: {
          title: 'Where a Failed Request Stops',
          steps: [
            'Filter rejects -> Security EntryPoint writes 401/403',
            'Binding / JSON / @Valid fails -> MVC ExceptionResolver writes 400/415',
            'Service throws ProductNotFound -> @ControllerAdvice writes 404 ProblemDetail',
          ],
        },
        codeSnippets: [
          {
            title: 'Scoped @ControllerAdvice returning ProblemDetail',
            language: 'java',
            code: `@ControllerAdvice(basePackageClasses = ProductController.class)
class CatalogAdvice {
    @ExceptionHandler(ProductNotFound.class)
    ResponseEntity<ProblemDetail> notFound(ProductNotFound ex) {
        var body = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }
}`,
          },
        ],
      },
      {
        id: '4.9-4.10',
        title: '4.9–4.10 Servlet Filters and MVC Interceptors',
        summary: 'Extend OncePerRequestFilter for cross-cutting HTTP headers and WebMvcConfigurer + HandlerInterceptor for handler-aware hooks.',
        paragraphs: [
          'Filters operate on raw HttpServletRequest/HttpServletResponse before handler mapping; interceptors only fire after DispatcherServlet selects a matching controller handler (excluding static or unmatched paths cleanly).',
        ],
        codeSnippets: [
          {
            title: 'OncePerRequestFilter vs HandlerInterceptor',
            language: 'java',
            code: `@Component
class CatalogHeaderFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        response.setHeader("X-Service", "catalog");
        chain.doFilter(request, response);
    }
}

@Configuration(proxyBeanMethods = false)
class CatalogMvcConfig implements WebMvcConfigurer {
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request,
                    HttpServletResponse response, Object handler) {
                request.setAttribute("startedNanos", System.nanoTime());
                return true;
            }
        }).addPathPatterns("/products/**");
    }
}`,
          },
        ],
      },
      {
        id: '4.11-4.12',
        title: '4.11–4.12 Business Rules Below MVC & Jackson 3 in Boot 4',
        summary: 'Enforce state-dependent rules inside @Transactional services and note Boot 4’s move to Jackson 3 (tools.jackson.*).',
        paragraphs: [
          'Checking whether a product is active inside ProductController lets batch jobs or scheduled workers bypass the check. Place adjustIfActive() inside ProductService so all callers obey the invariant and the advice merely translates ProductInactive into HTTP 409 Conflict.',
          'Spring Boot 4 uses Jackson 3 (tools.jackson.databind.json.JsonMapper) by default rather than legacy com.fasterxml.jackson imports. Configure JSON behavior via spring.jackson.default-property-inclusion=non_null (and verify Jackson 3 defaults when migrating from Boot 3).',
        ],
        codeSnippets: [
          {
            title: 'Business invariant in Service layer + Jackson 3 property',
            language: 'java',
            code: `@Transactional
public ProductResponse adjustIfActive(long id, StockRequest request) {
    Product product = find(id);
    if (!product.isActive()) {
        throw new ProductInactive(id); // Mapped to HTTP 409 by advice
    }
    product.setStock(request.stock());
    return product.toResponse();
}

// In application.properties:
// spring.jackson.default-property-inclusion=non_null`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Servlet Filters wrap DispatcherServlet; Security runs in filters before MVC controllers or @ControllerAdvice.',
      'Use Java record DTOs + ProblemDetail; keep spring.jpa.open-in-view=false so lazy loading never runs in HTTP serialization.',
      'Spring Boot 4.2 uses Jackson 3 (tools.jackson.databind.json.JsonMapper) as its default JSON engine.',
    ],
  },
];
