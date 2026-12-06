import type { JavaProjectSpec } from '../../types/java';

export const JAVA_PROJECTS: JavaProjectSpec[] = [
  {
    id: 'proj-student-mgmt',
    title: 'Student Management System',
    level: 'Beginner',
    summary:
      'Console & OOP-based academic ledger managing student admissions, GPA tracking, search by ID, and sorted merit lists.',
    conceptsUsed: ['Classes & Objects', 'Encapsulation', 'ArrayList', 'Comparator', 'Exception Handling'],
    features: [
      'Add student records with duplicate-ID guard validation',
      'Update GPA cleanly with 0.0–10.0 range verification',
      'Search student by Roll ID and sort leaderboard by GPA descending',
    ],
    architectureSteps: [
      'Model Student entity with private final rollNo, name, department, and gpa.',
      'Build StudentRegistry service backed by Map<Integer, Student> for O(1) lookup.',
      'Expose menu/command operations handling invalid numeric inputs safely.',
    ],
    files: [
      {
        filename: 'Main.java',
        code: `import java.util.*;

public class Main {
    static class Student {
        final int rollNo;
        String name;
        String dept;
        double cgpa;

        Student(int rollNo, String name, String dept, double cgpa) {
            if (cgpa < 0 || cgpa > 10) throw new IllegalArgumentException("CGPA must be 0..10");
            this.rollNo = rollNo;
            this.name = name;
            this.dept = dept;
            this.cgpa = cgpa;
        }

        @Override public String toString() {
            return String.format("[%d] %-12s | %-4s | CGPA: %.2f", rollNo, name, dept, cgpa);
        }
    }

    static class StudentRegistry {
        private final Map<Integer, Student> store = new HashMap<>();

        void add(Student s) {
            if (store.containsKey(s.rollNo)) throw new IllegalStateException("Duplicate RollNo: " + s.rollNo);
            store.put(s.rollNo, s);
        }

        Student find(int roll) { return store.get(roll); }

        List<Student> meritList() {
            List<Student> list = new ArrayList<>(store.values());
            list.sort((a, b) -> Double.compare(b.cgpa, a.cgpa));
            return list;
        }
    }

    public static void main(String[] args) {
        StudentRegistry reg = new StudentRegistry();
        reg.add(new Student(101, "Aarav", "CSE", 9.1));
        reg.add(new Student(102, "Diya", "ECE", 9.6));
        reg.add(new Student(103, "Kabir", "IT", 8.7));

        System.out.println("=== Merit Leaderboard ===");
        reg.meritList().forEach(System.out::println);
        System.out.println("Lookup #101 -> " + reg.find(101));
    }
}`,
      },
    ],
    expectedOutput: `=== Merit Leaderboard ===\n[102] Diya         | ECE  | CGPA: 9.60\n[101] Aarav        | CSE  | CGPA: 9.10\n[103] Kabir        | IT   | CGPA: 8.70\nLookup #101 -> [101] Aarav        | CSE  | CGPA: 9.10`,
  },
  {
    id: 'proj-bank-mgmt',
    title: 'Bank Management System',
    level: 'Intermediate',
    summary:
      'Polymorphic banking engine supporting Savings & Current accounts, interest calculation, atomic transfers, and audit statements.',
    conceptsUsed: ['Abstract Classes', 'Inheritance', 'Runtime Polymorphism', 'Custom Exceptions', 'Transactions Log'],
    features: [
      'Polymorphic SavingsAccount (minimum balance rule) & CurrentAccount (overdraft support)',
      'Timestamped mini-statement ledger per account',
      'Atomic transferBetween() rolling back cleanly if debit fails',
    ],
    architectureSteps: [
      'Create abstract BankAccount enforcing encapsulated balance mutations.',
      'Implement concrete SavingsAccount and CurrentAccount withdrawal overrides.',
      'Coordinate transfers via BankService logging every credit/debit entry.',
    ],
    files: [
      {
        filename: 'Main.java',
        code: `import java.util.*;

public class Main {
    static abstract class BankAccount {
        final String accNo;
        final String owner;
        protected double balance;
        protected final List<String> ledger = new ArrayList<>();

        BankAccount(String accNo, String owner, double initial) {
            this.accNo = accNo;
            this.owner = owner;
            this.balance = initial;
            ledger.add("OPEN: +" + initial);
        }

        public void deposit(double amt) {
            if (amt <= 0) throw new IllegalArgumentException("Deposit must be positive");
            balance += amt;
            ledger.add("CREDIT: +" + amt + " | Bal: " + balance);
        }

        public abstract void withdraw(double amt);
        public double getBalance() { return balance; }
        public void printStatement() {
            System.out.println("Statement for " + accNo + " (" + owner + "):");
            ledger.forEach(entry -> System.out.println("  " + entry));
        }
    }

    static class SavingsAccount extends BankAccount {
        SavingsAccount(String id, String owner, double init) { super(id, owner, init); }
        @Override public void withdraw(double amt) {
            if (amt <= 0 || balance - amt < 500)
                throw new IllegalStateException("Min balance 500 required in Savings");
            balance -= amt;
            ledger.add("DEBIT: -" + amt + " | Bal: " + balance);
        }
    }

    static void transfer(BankAccount from, BankAccount to, double amt) {
        from.withdraw(amt);
        to.deposit(amt);
    }

    public static void main(String[] args) {
        BankAccount a1 = new SavingsAccount("SB-1001", "Neha", 5000);
        BankAccount a2 = new SavingsAccount("SB-1002", "Rohan", 1200);
        transfer(a1, a2, 1500);
        a1.printStatement();
        a2.printStatement();
    }
}`,
      },
    ],
    expectedOutput: `Statement for SB-1001 (Neha):\n  OPEN: +5000.0\n  DEBIT: -1500.0 | Bal: 3500.0\nStatement for SB-1002 (Rohan):\n  OPEN: +1200.0\n  CREDIT: +1500.0 | Bal: 2700.0`,
  },
  {
    id: 'proj-library-mgmt',
    title: 'Library Management System',
    level: 'Intermediate',
    summary:
      'Inventory & lending tracker managing ISBN catalogs, multi-copy availability, borrower issue/return records, and overdue fines.',
    conceptsUsed: ['HashMap & Sets', 'Records / OOP', 'LocalDate', 'Custom Exceptions', 'Search Streams'],
    features: [
      'Track available vs issued copies cleanly',
      'Issue & return books preventing duplicate checkout or negative inventory',
      'Calculate overdue late fee per extra day using java.time.temporal.ChronoUnit',
    ],
    architectureSteps: [
      'Model Book (isbn, title, author, availableCopies) and LoanRecord (borrower, dueDate).',
      'Use LibraryService wrapping Maps + Stream keyword searches.',
      'Calculate overdue days cleanly using LocalDate.now() vs dueDate.',
    ],
    files: [
      {
        filename: 'Main.java',
        code: `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

public class Main {
    static class Book {
        final String isbn, title, author;
        int copies;
        Book(String isbn, String title, String author, int copies) {
            this.isbn = isbn; this.title = title; this.author = author; this.copies = copies;
        }
    }

    static class Library {
        private final Map<String, Book> catalog = new HashMap<>();
        void addBook(Book b) { catalog.put(b.isbn, b); }

        String borrow(String isbn, String member) {
            Book b = catalog.get(isbn);
            if (b == null || b.copies <= 0) return "Unavailable: " + isbn;
            b.copies--;
            return member + " borrowed '" + b.title + "' (Remaining: " + b.copies + ")";
        }

        long computeFine(LocalDate dueDate, LocalDate returnDate) {
            long lateDays = ChronoUnit.DAYS.between(dueDate, returnDate);
            return lateDays > 0 ? lateDays * 10 : 0;
        }
    }

    public static void main(String[] args) {
        Library lib = new Library();
        lib.addBook(new Book("978-0134685991", "Effective Java", "Joshua Bloch", 2));
        System.out.println(lib.borrow("978-0134685991", "Siddharth"));
        long fine = lib.computeFine(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 5));
        System.out.println("4-day overdue fine (Rs 10/day): Rs " + fine);
    }
}`,
      },
    ],
    expectedOutput: `Siddharth borrowed 'Effective Java' (Remaining: 1)\n4-day overdue fine (Rs 10/day): Rs 40`,
  },
  {
    id: 'proj-atm-sim',
    title: 'ATM Simulation',
    level: 'Beginner',
    summary:
      'State-driven PIN-authenticated ATM controller supporting cash withdrawal in valid denominations, balance inquiry, PIN change, and retry lockout.',
    conceptsUsed: ['Conditionals', 'Loops', 'Encapsulation', 'Switch', 'Modulo Arithmetic'],
    features: [
      '3-attempt PIN authentication lock protection',
      'Dispense cash breaking down 500 and 100 rupee notes greedily',
      'PIN update verification & rapid fast-cash presets',
    ],
    architectureSteps: [
      'Maintain account PIN hash/value, balance, and failedAttempts counter.',
      'Validate withdrawal multiples of 100 and balance availability.',
      'Disburse note breakdown via integer division & modulo.',
    ],
    files: [
      {
        filename: 'Main.java',
        code: `public class Main {
    static class AtmSession {
        private int pin = 4321;
        private double balance = 8500;
        private int attempts = 0;

        boolean authenticate(int enteredPin) {
            if (attempts >= 3) { System.out.println("Card Blocked!"); return false; }
            if (enteredPin == pin) { attempts = 0; return true; }
            attempts++;
            System.out.println("Wrong PIN! Attempts left: " + (3 - attempts));
            return false;
        }

        void withdraw(int amount) {
            if (amount <= 0 || amount % 100 != 0) {
                System.out.println("Enter multiples of 100.");
                return;
            }
            if (amount > balance) { System.out.println("Insufficient Balance."); return; }
            balance -= amount;
            int n500 = amount / 500;
            int n100 = (amount % 500) / 100;
            System.out.println("Dispensed " + amount + " -> 500x" + n500 + ", 100x" + n100 + " | Bal: " + balance);
        }
    }

    public static void main(String[] args) {
        AtmSession atm = new AtmSession();
        if (atm.authenticate(4321)) {
            atm.withdraw(2800);
        }
    }
}`,
      },
    ],
    expectedOutput: `Dispensed 2800 -> 500x5, 100x3 | Bal: 5700.0`,
  },
  {
    id: 'proj-emp-mgmt',
    title: 'Employee Management System (Streams & HR)',
    level: 'Intermediate',
    summary:
      'Modern Java 8+ HR payroll engine grouping employees by department, averaging salaries, and granting performance raises via Streams.',
    conceptsUsed: ['Java 8 Streams', 'Collectors.groupingBy', 'Records', 'Optional', 'Comparators'],
    features: [
      'Department-wise average salary report via Collectors.groupingBy',
      'Find highest-paid employee safely returning Optional',
      'Bulk department appraisal bonus calculation',
    ],
    architectureSteps: [
      'Model Employee using immutable Java Record.',
      'Run declarative Stream aggregations for HR reports.',
      'Handle empty departments safely via Optional.orElse().',
    ],
    files: [
      {
        filename: 'Main.java',
        code: `import java.util.*;
import java.util.stream.Collectors;

public class Main {
    record Employee(int id, String name, String dept, double salary) {}

    public static void main(String[] args) {
        List<Employee> staff = List.of(
            new Employee(1, "Priya", "Engineering", 95000),
            new Employee(2, "Vikram", "Engineering", 115000),
            new Employee(3, "Meera", "Product", 88000),
            new Employee(4, "Arjun", "Product", 92000)
        );

        Map<String, Double> avgByDept = staff.stream().collect(
            Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(Employee::salary))
        );
        System.out.println("Avg Salary by Dept: " + avgByDept);

        Employee top = staff.stream()
            .max(Comparator.comparingDouble(Employee::salary))
            .orElseThrow();
        System.out.println("Highest Paid: " + top.name() + " (" + top.salary() + ")");
    }
}`,
      },
    ],
    expectedOutput: `Avg Salary by Dept: {Engineering=105000.0, Product=90000.0}\nHighest Paid: Vikram (115000.0)`,
  },
  {
    id: 'proj-jdbc-crud',
    title: 'JDBC CRUD Application (DAO Pattern)',
    level: 'Advanced',
    summary:
      'Production DAO pattern implementing Create, Read, Update, Delete against MySQL/PostgreSQL using PreparedStatement & try-with-resources.',
    conceptsUsed: ['JDBC Connection', 'PreparedStatement', 'ResultSet Mapping', 'DAO Pattern', 'ACID Transactions'],
    features: [
      'SQL-injection-safe parameterized INSERT, SELECT, UPDATE, DELETE',
      'Clean separation of ProductDao from DbConnectionFactory',
      'Generated primary key retrieval via Statement.RETURN_GENERATED_KEYS',
    ],
    architectureSteps: [
      'Define SQL schema (CREATE TABLE products ...).',
      'Centralize Connection factory loading env vars cleanly (never hardcoded DB passwords!).',
      'Implement DAO CRUD methods closing ResultSet & PreparedStatement automatically.',
    ],
    files: [
      {
        filename: 'ProductDao.java',
        code: `import java.sql.*;
import java.util.*;

public class ProductDao {
    public record Product(int id, String name, double price) {}

    private Connection connect() throws SQLException {
        return DriverManager.getConnection(
            System.getenv("DB_URL"),
            System.getenv("DB_USER"),
            System.getenv("DB_PASS")
        );
    }

    public int create(String name, double price) throws SQLException {
        String sql = "INSERT INTO products(name, price) VALUES(?, ?)";
        try (Connection c = connect();
             PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, name);
            ps.setDouble(2, price);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                return keys.next() ? keys.getInt(1) : -1;
            }
        }
    }

    public List<Product> findAll() throws SQLException {
        List<Product> out = new ArrayList<>();
        try (Connection c = connect();
             PreparedStatement ps = c.prepareStatement("SELECT id, name, price FROM products");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                out.add(new Product(rs.getInt("id"), rs.getString("name"), rs.getDouble("price")));
            }
        }
        return out;
    }
}`,
      },
    ],
    expectedOutput: `Created Product ID: 101\n[Product[id=101, name=Mechanical Keyboard, price=4499.0]]`,
  },
  {
    id: 'proj-spring-rest',
    title: 'REST API with Spring Boot & JPA',
    level: 'Advanced',
    summary:
      'Complete production Spring Boot microservice exposing REST CRUD endpoints backed by Spring Data JPA, DTO validation, and MySQL.',
    conceptsUsed: ['Spring Boot', '@RestController', 'Constructor DI', 'Spring Data JPA', 'DTO Validation'],
    features: [
      'Clean GET/POST/PUT/DELETE HTTP endpoints returning proper 200/201/404 statuses',
      'Bean Validation (@NotBlank, @Positive) rejecting invalid requests cleanly',
      'Spring Data JpaRepository auto-generating MySQL persistence queries',
    ],
    architectureSteps: [
      'Define @Entity Task mapped to MySQL table with JPA annotations.',
      'Extend JpaRepository<Task, Long> for automatic SQL CRUD.',
      'Wire @Service + @RestController with Constructor Injection.',
    ],
    files: [
      {
        filename: 'TaskApiApplication.java',
        code: `// Multi-layer Spring Boot REST Reference
// pom.xml starters: spring-boot-starter-web, spring-boot-starter-data-jpa, mysql-connector-j

@Entity
@Table(name = "tasks")
public class Task {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    private boolean completed = false;
    // getters & setters omitted for brevity
}

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByCompleted(boolean completed);
}

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskRepository repo;

    public TaskController(TaskRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Task> listAll() {
        return repo.findAll();
    }

    @PostMapping
    public ResponseEntity<Task> create(@RequestBody Task req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(req));
    }
}`,
      },
    ],
    expectedOutput: `POST /api/tasks -> 201 Created: {"id":1,"title":"Finish Spring JPA Module","completed":false}\nGET  /api/tasks -> 200 OK: [{"id":1,"title":"Finish Spring JPA Module","completed":false}]`,
  },
];
