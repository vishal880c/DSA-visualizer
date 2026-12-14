import type { SpringBootChapter } from '../../types/springBoot';

export const CHAPTERS_13_TO_16: SpringBootChapter[] = [
  {
    id: 'sb-ch13-security',
    order: 13,
    track: 'security-test',
    title: 'Chapter 13: Spring Boot Security',
    shortTitle: 'Spring Security',
    estimatedMinutes: 35,
    overview:
      'Trace the DelegatingFilterProxy -> FilterChainProxy -> SecurityFilterChain pipeline, write end-to-end route security rules, encode passwords cleanly, sign and verify JWTs (RS256), distinguish OAuth2 Client Google login from Resource Servers, configure CSRF/CORS, order multi-chain APIs vs browser portals, and enforce record/tenant authorization.',
    subtopics: [
      '13.1–13.3 Filter Chain & LocalSecurity Example',
      '13.4–13.9 Auth, @PreAuthorize & Stateless Policy',
      '13.10–13.14 JWT Signing, Validation, Google OAuth2 & CORS/CSRF',
      '13.15–13.18 Troubleshooting 401/403, Dual Chains & Record Auth',
    ],
    sections: [
      {
        id: '13.1-13.3',
        title: '13.1–13.3 Security Filter Chain & End-to-End Local Security',
        summary: 'Spring Security intercepts HTTP requests inside the servlet filter chain BEFORE DispatcherServlet routes to MVC controllers.',
        paragraphs: [
          'DelegatingFilterProxy delegates servlet traffic to Spring’s FilterChainProxy, which selects the matching SecurityFilterChain. Because rejections happen before MVC, controller @ExceptionHandler methods never catch filter 401/403 rejections—configure Security AuthenticationEntryPoint / AccessDeniedHandler instead.',
          'Define explicit SecurityFilterChain rules ending with .anyRequest().denyAll() (or .authenticated()) so newly added endpoints never remain exposed by accident.',
        ],
        codeSnippets: [
          {
            title: 'SecurityRoutes.java & LocalSecurity.java (HTTP Basic + Roles)',
            language: 'java',
            code: `package com.springboot.catalog;

@RestController
class SecurityRoutes {
    @GetMapping("/ping") String ping() { return "catalog is running"; }
    @GetMapping("/inventory") String inventory(Principal caller) {
        return "Inventory for " + caller.getName();
    }
    @GetMapping("/admin/audit") String audit() { return "Audit report"; }
}

@Configuration(proxyBeanMethods = false)
class LocalSecurity {
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService users(PasswordEncoder encoder,
            @Value("\${demo.reader-password}") String readerPassword,
            @Value("\${demo.admin-password}") String adminPassword) {
        var reader = User.withUsername("reader")
                .password(encoder.encode(readerPassword)).roles("READER").build();
        var admin = User.withUsername("admin")
                .password(encoder.encode(adminPassword)).roles("ADMIN").build();
        return new InMemoryUserDetailsManager(reader, admin);
    }

    @Bean
    SecurityFilterChain catalogSecurity(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(rules -> rules
                    .requestMatchers(HttpMethod.GET, "/ping").permitAll()
                    .requestMatchers(HttpMethod.GET, "/inventory").hasAnyRole("READER", "ADMIN")
                    .requestMatchers(HttpMethod.GET, "/admin/audit").hasRole("ADMIN")
                    .anyRequest().denyAll())
                .httpBasic(Customizer.withDefaults())
                .build();
    }
}`,
          },
        ],
        table: {
          headers: ['Bean', 'Responsibility'],
          rows: [
            ['SecurityFilterChain', 'Matches URLs, selects auth filters (JWT/Basic/OAuth2), enforces route authorization.'],
            ['UserDetailsService', 'Loads password-based user records and GrantedAuthority values.'],
            ['PasswordEncoder', 'Hashes & verifies passwords via DelegatingPasswordEncoder (bcrypt by default).'],
            ['AuthenticationProvider', 'Verifies a specific token/credential type during authentication.'],
          ],
        },
      },
      {
        id: '13.4-13.9',
        title: '13.4–13.9 Method Security, Principal & Stateless Sessions',
        summary: 'Differentiate 401 Unauthorized (unauthenticated) vs 403 Forbidden (authenticated without required authority), enable @PreAuthorize, and use STATELESS policy for token APIs.',
        paragraphs: [
          'hasRole("READER") automatically checks authority "ROLE_READER", whereas hasAuthority("SCOPE_catalog.read") checks the literal authority string. Pair route protection in SecurityFilterChain with @EnableMethodSecurity and @PreAuthorize on services for defense-in-depth.',
          'For pure Bearer-token REST APIs, set SessionCreationPolicy.STATELESS so Spring Security never creates HttpSession cookies for API clients.',
        ],
      },
      {
        id: '13.10-13.14',
        title: '13.10–13.14 JWT Signing, Resource Server, Google OAuth2 & CSRF/CORS',
        summary: 'Validate issuer, signature, expiry, and audience on JWTs; never pass a Google OpenID Connect ID token directly as an API access token.',
        paragraphs: [
          'Signing a JWT proves authenticity and integrity via the issuer’s private key—it does NOT encrypt base64url claims! Always configure issuer-uri AND expected audience (`spring.security.oauth2.resourceserver.jwt.audiences[0]=catalog-api`) so a valid token issued for another service cannot access your catalog API.',
          'When integrating Google login in a browser client via spring-boot-starter-security-oauth2-client and oauth2Login(), remember OAuth2 separates roles: Authorization Server issues tokens, Client signs users in (OpenID Connect ID token), and Resource Server validates Access Tokens.',
        ],
        flow: {
          title: 'JWT Validation & Google OAuth2 Code Flow',
          steps: [
            'Bearer token arrives -> JwtDecoder checks signature, exp, issuer, audience',
            'Convert scope claims -> GrantedAuthorities (e.g. SCOPE_catalog.read)',
            'Apply SecurityFilterChain & @PreAuthorize route/method rules',
          ],
        },
        codeSnippets: [
          {
            title: 'SignedCatalogToken.java (RS256 JwtEncoder) & Resource Server Properties',
            language: 'java',
            code: `class SignedCatalogToken {
    String issueReadToken(JwtEncoder signer, String verifiedSubject,
                          String issuer, Instant now) {
        var claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject(verifiedSubject)
                .audience(List.of("catalog-api"))
                .issuedAt(now)
                .expiresAt(now.plusSeconds(300))
                .id(UUID.randomUUID().toString())
                .claim("scope", "catalog.read")
                .build();
        var header = JwsHeader.with(SignatureAlgorithm.RS256).build();
        return signer.encode(JwtEncoderParameters.from(header, claims))
                .getTokenValue();
    }
}

// Resource server application.properties:
// spring.security.oauth2.resourceserver.jwt.issuer-uri=https://issuer.example.com
// spring.security.oauth2.resourceserver.jwt.audiences[0]=catalog-api`,
          },
          {
            title: 'Stateless Bearer Resource Server Chain',
            language: 'java',
            code: `@Bean
SecurityFilterChain apiChain(HttpSecurity http) throws Exception {
    return http.csrf(csrf -> csrf.disable()) // Safe ONLY for pure Bearer header APIs!
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.GET, "/products/**").hasAuthority("SCOPE_catalog.read")
                    .anyRequest().denyAll())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
            .build();
}`,
          },
        ],
      },
      {
        id: '13.15-13.18',
        title: '13.15–13.18 Dual Chains, Diagnostics & Record-Level Authorization',
        summary: 'Separate cookie/CSRF browser chains from Bearer API chains and enforce tenant/ownership checks inside queries.',
        paragraphs: [
          'If your app serves both a cookie-based browser UI and a Bearer `/api/**` backend, declare two ordered SecurityFilterChain beans (`@Order(1)` for `/api/**` stateless Bearer, `@Order(2)` for browser session + CSRF enabled).',
          'Route scopes like inventory.write authorize an operation category—NOT access to product #7 across tenants! Always scope database reads/writes by verified principal/tenant identity inside the repository/service boundary and give Actuator endpoints an explicit operator security policy.',
        ],
        table: {
          headers: ['Rejected Request Symptom', 'Diagnostic Check'],
          rows: [
            ['401 on every token', 'Inspect issuer-uri, JWK keys, algorithm, exp/nbf clock skew, and Authorization header format.'],
            ['403 on specific endpoint', 'Check matcher order and ROLE_ / SCOPE_ authority prefix conversion.'],
            ['Browser blocks cross-origin call', 'Configure explicit CorsConfigurationSource and verify OPTIONS preflight headers.'],
            ['Logged-in browser gets 403 on POST', 'Missing CSRF token on cookie-authenticated form/fetch request.'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Spring Security executes in Servlet Filters before DispatcherServlet; end custom chains with .anyRequest().denyAll().',
      'Always validate JWT issuer, expiry, AND audience; never accept an OIDC login ID token as an API access token.',
      'Only disable CSRF on purely stateless Bearer-header APIs; keep CSRF active whenever browser cookies authenticate requests.',
    ],
  },
  {
    id: 'sb-ch14-build-tools',
    order: 14,
    track: 'security-test',
    title: 'Chapter 14: Build Tools',
    shortTitle: 'Maven & Gradle',
    estimatedMinutes: 14,
    overview:
      'Compare Maven (pom.xml) and Gradle (build.gradle / Kotlin DSL), inspect dependency graphs, configure spring-boot-maven-plugin and bootJar repackaging, contrast fat JARs (BOOT-INF/) vs WAR deployments, and activate Spring profiles at launch.',
    subtopics: [
      '14.1 Coordinates, BOM vs Plugin',
      '14.2–14.3 Maven & Gradle Commands',
      '14.4–14.5 Boot Repackaging, Fat JAR vs WAR',
      '14.6 Profiles via Env Vars vs CLI Args',
    ],
    sections: [
      {
        id: '14.1-14.3',
        title: '14.1–14.3 Coordinates, Maven & Gradle Workflows',
        summary: 'A BOM manages dependency versions without adding dependencies; build plugins repackage nested JARs for execution.',
        paragraphs: [
          'Maven and Gradle resolve dependencies, run tests, and invoke Boot’s repackaging plugin. Use wrapper scripts (`./mvnw` or `./gradlew`) so CI builds match local toolchain versions.',
        ],
        table: {
          headers: ['Concept', 'Maven', 'Gradle'],
          rows: [
            ['Build file', 'pom.xml', 'build.gradle or build.gradle.kts'],
            ['Wrapper', './mvnw', './gradlew'],
            ['Inspect graph', 'mvn dependency:tree', './gradlew dependencies --configuration runtimeClasspath'],
            ['Run tests & package', 'mvn test / mvn verify', './gradlew test bootJar'],
            ['Scopes', 'compile / runtime / test', 'implementation / runtimeOnly / testImplementation'],
          ],
        },
      },
      {
        id: '14.4-14.6',
        title: '14.4–14.6 Repackaging, Fat JAR Structure & Runtime Profiles',
        summary: 'Inspect BOOT-INF/classes and BOOT-INF/lib inside the executable JAR, and separate Maven build profiles from Spring runtime profiles.',
        paragraphs: [
          'Use an executable fat JAR when Spring Boot embeds Tomcat/Jetty. Choose WAR + SpringBootServletInitializer only when deploying into a legacy external servlet container.',
        ],
        codeSnippets: [
          {
            title: 'Inspect JAR layout & launch with Spring profiles',
            language: 'bash',
            code: `# Inspect BOOT-INF/classes and BOOT-INF/lib
jar tf target/catalog-0.0.1-SNAPSHOT.jar

# Launch via POSIX environment variable or CLI flag
SPRING_PROFILES_ACTIVE=local java -jar target/catalog-0.0.1-SNAPSHOT.jar
java -jar target/catalog-0.0.1-SNAPSHOT.jar --spring.profiles.active=local`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Executable Boot JARs store app classes under BOOT-INF/classes and nested dependencies under BOOT-INF/lib.',
      'Maven build profiles select build-time behavior; SPRING_PROFILES_ACTIVE controls runtime Spring configuration.',
    ],
  },
  {
    id: 'sb-ch15-restful-services',
    order: 15,
    track: 'security-test',
    title: 'Chapter 15: RESTful Web Services',
    shortTitle: 'REST & OpenAPI',
    estimatedMinutes: 18,
    overview:
      'Design clean resource URIs and bounded pagination contracts, distinguish safe vs idempotent HTTP verbs (GET/POST/PUT/PATCH/DELETE), build backward-compatible JSON error schemas, handle XML safely, document APIs with OpenAPI/Swagger, and organize Postman collections.',
    subtopics: [
      '15.1–15.2 Resource Design & HTTP Method Semantics',
      '15.3–15.4 API Contracts & Compatible Errors',
      '15.5–15.6 JSON vs XML Representation Safety',
      '15.7–15.8 OpenAPI/Swagger & Postman',
    ],
    sections: [
      {
        id: '15.1-15.4',
        title: '15.1–15.4 Method Semantics, Contracts & Backward-Compatible Errors',
        summary: 'Document collection limits, idempotency guarantees, conditional If-Match updates, and stable machine-readable error codes.',
        paragraphs: [
          'GET is safe and idempotent (must never mutate business state). PUT replaces full writable state idempotently. PATCH performs partial updates (e.g. setting stock=3 is idempotent; incrementing stock+=3 is NOT). POST creates sub-resources (201 + Location) or accepts async work (202); pair POST retries with idempotency keys.',
          'Keep JSON responses additive as APIs evolve—never remove fields, change numeric meanings, or leak internal Java exception names in error responses.',
        ],
        codeSnippets: [
          {
            title: 'Structured field-level validation error contract',
            language: 'json',
            code: `{
  "title": "Invalid product",
  "status": 400,
  "errors": [
    { "field": "stock", "code": "required" }
  ]
}`,
          },
        ],
      },
      {
        id: '15.5-15.8',
        title: '15.5–15.8 JSON, Safe XML Parsing, OpenAPI 3 & Postman',
        summary: 'Use Jackson 3 for JSON records, disable XML external entities (XXE) if enabling XML, and verify OpenAPI specs against tests.',
        paragraphs: [
          'Adding produces = "application/xml" without an XML converter does not add XML support—and if you enable XML input, configure parser restrictions against XXE attacks.',
          'For Spring Boot 4.2, always check springdoc-openapi compatibility. Remember Swagger UI documents your contract, while automated tests prove actual controller behavior. In Postman, store http://localhost:8080 in a {{baseUrl}} collection variable and never commit real credentials.',
        ],
        codeSnippets: [
          {
            title: 'OpenAPI YAML fragment for GET /products/{id}',
            language: 'yaml',
            code: `paths:
  /products/{id}:
    get:
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer, format: int64 }
      responses:
        '200': { description: Product found }
        '404': { description: Product does not exist }`,
          },
        ],
      },
    ],
    revisionBullets: [
      'Always bound collection endpoints (?limit=20) and keep error schemas additive and free of internal stack details.',
      'Differentiate PUT (full replacement) vs PATCH (explicit partial update) vs POST (collection creation / command).',
    ],
  },
  {
    id: 'sb-ch16-testing',
    order: 16,
    track: 'security-test',
    title: 'Chapter 16: Spring Boot Testing',
    shortTitle: 'Spring Boot Testing',
    estimatedMinutes: 30,
    overview:
      'Pick the smallest test slice that proves behavior: JUnit + Mockito unit tests, @WebMvcTest + MockMvc + Boot 4 @MockitoBean, @DataJpaTest with flush/clear, @SpringBootTest + RestTestClient, Testcontainers (@ServiceConnection), @DynamicPropertySource, negative tests, and context reuse.',
    subtopics: [
      '16.1–16.2 Deterministic Unit Tests with JUnit & Mockito',
      '16.3–16.7 Full Context, MVC Slice, JPA Slice & Boot 4 Imports',
      '16.8–16.11 Controller Slice, Negative Tests & Test Matrix',
      '16.12–16.15 RestTestClient, Testcontainers & Context Caching',
    ],
    sections: [
      {
        id: '16.1-16.6',
        title: '16.1–16.6 Choosing the Right Boundary: Unit, MVC Slice, JPA Slice, Full Context',
        summary: 'Use JUnit + Mockito for fast service rules, @WebMvcTest for HTTP/JSON/validation, @DataJpaTest (with flush + clear) for SQL/JPA, and @SpringBootTest sparingly for wiring.',
        paragraphs: [
          'In @DataJpaTest, a rollback test transaction hides flush/commit errors or reads cached L1 entities unless you call saveAndFlush() followed by entityManager.clear() before re-querying.',
          'Never use Thread.sleep() in async tests; use fixed Clock injections for time logic and bounded await conditions.',
        ],
        flow: {
          title: 'Match the Test to the Failure',
          steps: [
            'Business rule -> JUnit + Mockito',
            'HTTP contract -> @WebMvcTest + MockMvc',
            'SQL & constraints -> @DataJpaTest / Testcontainers',
            'End-to-end wiring -> @SpringBootTest / RestTestClient',
          ],
        },
        codeSnippets: [
          {
            title: 'Flushing & clearing L1 Persistence Context in @DataJpaTest',
            language: 'java',
            code: `Product saved = products.saveAndFlush(new Product(request));
Long id = saved.toResponse().id();
entityManager.clear(); // Forces actual SELECT from DB instead of L1 cache hit
assertEquals("Desk lamp", products.findById(id).orElseThrow().toResponse().name());`,
          },
        ],
      },
      {
        id: '16.7-16.11',
        title: '16.7–16.11 Boot 4 @MockitoBean, Slice Starters & Meaningful Negative Tests',
        summary: 'Spring Boot 4 removes @MockBean; import Framework’s @MockitoBean and Boot 4’s modular test starters.',
        paragraphs: [
          'Boot 4 modularized test starters: use spring-boot-starter-webmvc-test (`org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`) and spring-boot-starter-data-jpa-test (`org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest`).',
          'For meaningful negative tests, keep every field valid EXCEPT the one invalid rule under test, then assert 400 AND `verifyNoInteractions(service)` so you prove validation stopped the request before reaching the service.',
        ],
        codeSnippets: [
          {
            title: 'ProductControllerTest with Boot 4 @WebMvcTest & @MockitoBean',
            language: 'java',
            code: `package com.springboot.catalog;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
class ProductControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean ProductService service;

    @Test
    void rejectsMissingStockBeforeService() throws Exception {
        mvc.perform(post("/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\\"name\\":\\"Lamp\\",\\"price\\":29.90}"))
           .andExpect(status().isBadRequest());
        verifyNoInteractions(service);
    }
}`,
          },
        ],
      },
      {
        id: '16.12-16.15',
        title: '16.12–16.15 RestTestClient, Testcontainers (@ServiceConnection) & Context Reuse',
        summary: 'Choose RestTestClient, WebTestClient, MockRestServiceServer, or @JsonTest based on boundary, and avoid @DirtiesContext.',
        paragraphs: [
          'Keep Spring TestContext configurations consistent so suites reuse cached contexts quickly—reserve @DirtiesContext for tests that genuinely mutate container-wide state. Use @ServiceConnection with Testcontainers PostgreSQLContainer for automatic connection wiring, or @DynamicPropertySource for custom container/mock server URLs.',
        ],
        codeSnippets: [
          {
            title: 'Spring Framework 7 RestTestClient & @DynamicPropertySource',
            language: 'java',
            code: `RestTestClient client = RestTestClient.bindToServer()
        .baseUrl("http://127.0.0.1:" + port)
        .build();

client.get().uri("/ping").exchange()
        .expectStatus().isOk()
        .expectBody(String.class).isEqualTo("catalog is running");

// Register container/wiremock dynamic base URL cleanly:
@DynamicPropertySource
static void supplierProperties(DynamicPropertyRegistry registry) {
    registry.add("supplier.base-url", SUPPLIER_FIXTURE::baseUrl);
}`,
          },
        ],
        table: {
          headers: ['Need', 'Recommended Tool'],
          rows: [
            ['MVC routing, validation & advice', 'MockMvc or RestTestClient bound to MockMvc'],
            ['Real embedded port & HTTP transport', 'RestTestClient / WebTestClient against RANDOM_PORT'],
            ['Outbound RestClient expectations', 'MockRestServiceServer bound to RestClient.Builder'],
            ['JSON serialization/deserialization', '@JsonTest'],
            ['Real PostgreSQL SQL/locks/Flyway', 'Testcontainers + @ServiceConnection'],
          ],
        },
      },
    ],
    revisionBullets: [
      'Boot 4 removed @MockBean — use @MockitoBean (`org.springframework.test.context.bean.override.mockito.MockitoBean`).',
      'Always call saveAndFlush() + entityManager.clear() before asserting queried JPA state inside @DataJpaTest.',
      'Prove rollback failures outside a test-managed transaction so real commit boundaries are exercised.',
    ],
  },
];
