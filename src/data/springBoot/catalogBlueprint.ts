export interface CatalogBlueprintFile {
  id: string;
  filename: string;
  path: string;
  layer: 'Build & Config' | 'App & Model' | 'Persistence & Service' | 'Web & Errors' | 'Testing';
  summary: string;
  code: string;
}

export const CATALOG_BLUEPRINT_FILES: CatalogBlueprintFile[] = [
  {
    id: 'pom',
    filename: 'pom.xml',
    path: 'pom.xml',
    layer: 'Build & Config',
    summary: 'Spring Boot 4.2.0 parent, Java 25, WebMVC, Bean Validation, Data JPA, H2 runtime, and Test starters.',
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
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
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
    id: 'props',
    filename: 'application.properties',
    path: 'src/main/resources/application.properties',
    layer: 'Build & Config',
    summary: 'Configures loopback server, H2 memory DB, open-in-view=false, and RFC 9457 ProblemDetail error responses.',
    code: `spring.application.name=catalog
server.address=127.0.0.1
spring.datasource.url=jdbc:h2:mem:catalog
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.open-in-view=false
spring.mvc.problemdetails.enabled=true`,
  },
  {
    id: 'app',
    filename: 'CatalogApplication.java',
    path: 'src/main/java/com/springboot/catalog/CatalogApplication.java',
    layer: 'App & Model',
    summary: 'Root entry class governing @ComponentScan and Boot startup.',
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
    id: 'dto-req',
    filename: 'ProductRequest.java',
    path: 'src/main/java/com/springboot/catalog/ProductRequest.java',
    layer: 'App & Model',
    summary: 'Validated input record DTO keeping client-supplied IDs out and distinguishing null from 0 stock.',
    code: `package com.springboot.catalog;

import java.math.BigDecimal;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ProductRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @PositiveOrZero
        @Digits(integer = 10, fraction = 2) BigDecimal price,
        @NotNull @PositiveOrZero Integer stock
) {}`,
  },
  {
    id: 'dto-res',
    filename: 'ProductResponse.java',
    path: 'src/main/java/com/springboot/catalog/ProductResponse.java',
    layer: 'App & Model',
    summary: 'Immutable output record serialized safely to JSON after service transaction finishes.',
    code: `package com.springboot.catalog;

import java.math.BigDecimal;

public record ProductResponse(Long id, String name, BigDecimal price, int stock) {}`,
  },
  {
    id: 'entity',
    filename: 'Product.java',
    path: 'src/main/java/com/springboot/catalog/Product.java',
    layer: 'App & Model',
    summary: 'JPA entity mapped to products table with protected no-arg constructor and controlled replace() mutator.',
    code: `package com.springboot.catalog;

import java.math.BigDecimal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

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

    Product(ProductRequest request) {
        replace(request);
    }

    void replace(ProductRequest request) {
        name = request.name().trim();
        price = request.price();
        setStock(request.stock());
    }

    void setStock(int stock) {
        this.stock = stock;
    }

    ProductResponse toResponse() {
        return new ProductResponse(id, name, price, stock);
    }
}`,
  },
  {
    id: 'repo',
    filename: 'ProductRepository.java',
    path: 'src/main/java/com/springboot/catalog/ProductRepository.java',
    layer: 'Persistence & Service',
    summary: 'Spring Data JPA repository proxy generated automatically at startup.',
    code: `package com.springboot.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {}`,
  },
  {
    id: 'service',
    filename: 'ProductService.java',
    path: 'src/main/java/com/springboot/catalog/ProductService.java',
    layer: 'Persistence & Service',
    summary: 'Transaction boundaries and business rules; maps managed entities to DTOs inside active transactions.',
    code: `package com.springboot.catalog;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {
    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        return products.save(new Product(request)).toResponse();
    }

    @Transactional(readOnly = true)
    public ProductResponse get(long id) {
        return find(id).toResponse();
    }

    @Transactional
    public ProductResponse replace(long id, ProductRequest request) {
        Product managed = find(id);
        managed.replace(request);
        return managed.toResponse();
    }

    @Transactional
    public void delete(long id) {
        products.delete(find(id));
    }

    Product find(long id) {
        return products.findById(id)
                .orElseThrow(() -> new ProductNotFound(id));
    }
}`,
  },
  {
    id: 'controller',
    filename: 'ProductController.java',
    path: 'src/main/java/com/springboot/catalog/ProductController.java',
    layer: 'Web & Errors',
    summary: 'HTTP boundary exposing POST (201 + Location), GET (200), PUT (200), and DELETE (204).',
    code: `package com.springboot.catalog;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/products")
class ProductController {
    private final ProductService service;

    ProductController(ProductService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<ProductResponse> create(
            @Valid @RequestBody ProductRequest request,
            UriComponentsBuilder uri) {
        ProductResponse created = service.create(request);
        var location = uri.path("/products/{id}")
                .buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping("/{id}")
    ResponseEntity<ProductResponse> get(@PathVariable("id") long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    ResponseEntity<ProductResponse> replace(
            @PathVariable("id") long id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(service.replace(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable("id") long id) {
        service.delete(id);
    }
}`,
  },
  {
    id: 'errors',
    filename: 'ProductNotFound.java & ApiErrors.java',
    path: 'src/main/java/com/springboot/catalog/ApiErrors.java',
    layer: 'Web & Errors',
    summary: 'Domain runtime exception translated cleanly to RFC 9457 ProblemDetail 404 responses.',
    code: `package com.springboot.catalog;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

final class ProductNotFound extends RuntimeException {
    ProductNotFound(long id) {
        super("Product " + id + " does not exist.");
    }
}

@RestControllerAdvice
public class ApiErrors {
    @ExceptionHandler(ProductNotFound.class)
    public ProblemDetail notFound(ProductNotFound error) {
        return ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, error.getMessage());
    }
}`,
  },
  {
    id: 'test',
    filename: 'ProductControllerTest.java',
    path: 'src/test/java/com/springboot/catalog/ProductControllerTest.java',
    layer: 'Testing',
    summary: 'Boot 4.2 MVC slice test using @WebMvcTest and Framework @MockitoBean (no database started).',
    code: `package com.springboot.catalog;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
class ProductControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean ProductService service;

    @Test
    void returnsProductJson() throws Exception {
        given(service.get(7L)).willReturn(
                new ProductResponse(7L, "Desk lamp", new BigDecimal("29.90"), 8));
        mvc.perform(get("/products/7").accept(MediaType.APPLICATION_JSON))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.name").value("Desk lamp"));
    }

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
];

export interface CatalogEndpointDemo {
  id: string;
  method: 'POST' | 'GET' | 'PUT' | 'DELETE';
  path: string;
  title: string;
  curl: string;
  statusLine: string;
  responseHeaders: string;
  responseBody: string;
  boundaryNote: string;
}

export const CATALOG_ENDPOINT_DEMOS: CatalogEndpointDemo[] = [
  {
    id: 'post-create',
    method: 'POST',
    path: '/products',
    title: 'Create Product (201 Created)',
    curl: `curl -i http://127.0.0.1:8080/products \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Desk lamp","price":29.90,"stock":8}'`,
    statusLine: 'HTTP/1.1 201 Created',
    responseHeaders: 'Location: http://127.0.0.1:8080/products/1\nContent-Type: application/json',
    responseBody: '{"id":1,"name":"Desk lamp","price":29.90,"stock":8}',
    boundaryNote: 'MVC converts JSON -> ProductRequest, passes @Valid checks, ProductService.create saves entity & maps ProductResponse.',
  },
  {
    id: 'get-read',
    method: 'GET',
    path: '/products/1',
    title: 'Read Product (200 OK)',
    curl: `curl -i http://127.0.0.1:8080/products/1`,
    statusLine: 'HTTP/1.1 200 OK',
    responseHeaders: 'Content-Type: application/json',
    responseBody: '{"id":1,"name":"Desk lamp","price":29.90,"stock":8}',
    boundaryNote: 'ProductService runs @Transactional(readOnly = true) and returns DTO cleanly with open-in-view=false.',
  },
  {
    id: 'put-replace',
    method: 'PUT',
    path: '/products/1',
    title: 'Replace Product (200 OK)',
    curl: `curl -i -X PUT http://127.0.0.1:8080/products/1 \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Reading lamp","price":34.90,"stock":5}'`,
    statusLine: 'HTTP/1.1 200 OK',
    responseHeaders: 'Content-Type: application/json',
    responseBody: '{"id":1,"name":"Reading lamp","price":34.90,"stock":5}',
    boundaryNote: 'Service loads managed entity via findById(1), calls managed.replace(req), and Hibernate flushes UPDATE on commit.',
  },
  {
    id: 'delete-remove',
    method: 'DELETE',
    path: '/products/1',
    title: 'Delete Product (204 No Content)',
    curl: `curl -i -X DELETE http://127.0.0.1:8080/products/1`,
    statusLine: 'HTTP/1.1 204 No Content',
    responseHeaders: '(Empty response body)',
    responseBody: '',
    boundaryNote: 'Service looks up entity first so missing rows throw ProductNotFound (404) instead of silently succeeding.',
  },
  {
    id: 'get-missing',
    method: 'GET',
    path: '/products/999',
    title: 'Missing Product (404 ProblemDetail)',
    curl: `curl -i http://127.0.0.1:8080/products/999`,
    statusLine: 'HTTP/1.1 404 Not Found',
    responseHeaders: 'Content-Type: application/problem+json',
    responseBody: '{"title":"Not Found","status":404,"detail":"Product 999 does not exist.","instance":"/products/999"}',
    boundaryNote: 'ProductRepository returns Optional.empty() -> ProductService throws ProductNotFound -> ApiErrors writes ProblemDetail.',
  },
  {
    id: 'post-invalid',
    method: 'POST',
    path: '/products (missing stock)',
    title: 'Validation Failure (400 Bad Request)',
    curl: `curl -i http://127.0.0.1:8080/products \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Lamp","price":29.90}'`,
    statusLine: 'HTTP/1.1 400 Bad Request',
    responseHeaders: 'Content-Type: application/problem+json',
    responseBody: '{"title":"Bad Request","status":400,"detail":"Invalid request content.","instance":"/products"}',
    boundaryNote: '@NotNull on Integer stock catches omitted field in MVC BEFORE ProductService or database transaction starts.',
  },
];
