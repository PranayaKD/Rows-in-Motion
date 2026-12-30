import type { RichModuleLesson } from './moduleLessons';

export const MODULE_LESSONS_PART3: Record<string, RichModuleLesson> = {
  m12: {
    id: 'm12-set-ops',
    moduleId: 'm12',
    chapterIndex: 11,
    title: 'Set Operations',
    summary: 'UNION, UNION ALL, INTERSECT, EXCEPT (MySQL 8.0.31+), column compatibility, and duplicate handling.',
    explanation: [
      'Set operations combine compatible SELECT results vertically. UNION removes duplicate complete rows, while UNION ALL keeps all rows and is faster because it skips duplicate elimination.',
      'MySQL 8.0.31+ added INTERSECT (common rows) and EXCEPT (rows in the first query absent from the second). Earlier MySQL 8.0 versions require EXISTS/NOT EXISTS equivalents.',
    ],
    howItWorks: 'Every branch must return the same number of columns with compatible types; output column names come from the first SELECT.',
    realWorldUse: 'Combine current and archived records with UNION ALL, and reconcile missing records between lists with EXCEPT.',
    syntax: `SELECT col1 FROM A
UNION [ALL]
SELECT col1 FROM B;`,
    exampleSql: `SELECT city FROM customers WHERE country = 'India'
UNION
SELECT location AS city FROM departments;`,
    commonMistake: {
      badSql: `SELECT customer_id, city FROM customers UNION SELECT department_id FROM departments;`,
      whyWrong: 'Both SELECT branches must return the exact same number of columns.',
      fixedSql: `SELECT customer_id AS id, city FROM customers
UNION ALL
SELECT department_id AS id, location AS city FROM departments;`,
    },
    interviewQa: {
      question: 'What is the difference between UNION and UNION ALL?',
      answer:
        'UNION combines result sets and removes duplicate rows (requiring sorting or hashing), whereas UNION ALL preserves all rows including duplicates and is generally faster.',
    },
    exercises: [
      {
        id: 'm12-ex1',
        difficulty: 'easy',
        prompt: 'Combine customer cities and department locations with UNION (no duplicates).',
        hint: 'Use UNION between both SELECT statements.',
        solutionSql: 'SELECT city FROM customers UNION SELECT location FROM departments;',
        orderMatters: false,
      },
      {
        id: 'm12-ex2',
        difficulty: 'medium',
        prompt: 'Combine Indian and US customer cities using UNION ALL.',
        hint: "Use WHERE country = 'India' UNION ALL ... WHERE country = 'USA'.",
        solutionSql:
          "SELECT city FROM customers WHERE country = 'India' UNION ALL SELECT city FROM customers WHERE country = 'USA';",
        orderMatters: false,
      },
      {
        id: 'm12-ex3',
        difficulty: 'hard',
        prompt: 'Find customer IDs who have placed orders using INTERSECT.',
        hint: 'INTERSECT customers.customer_id with orders.customer_id.',
        solutionSql: 'SELECT customer_id FROM customers INTERSECT SELECT customer_id FROM orders;',
        orderMatters: false,
      },
    ],
  },
  m15: {
    id: 'm15-transforms',
    moduleId: 'm15',
    chapterIndex: 14,
    title: 'Advanced Data Transformation',
    summary: 'Conditional aggregation, pivot/unpivot patterns, WITH ROLLUP subtotals, and JSON_TABLE.',
    explanation: [
      'MySQL does not have dedicated PIVOT or UNPIVOT keywords. Pivot categories into columns using conditional aggregation (SUM(CASE WHEN ... THEN ... ELSE 0 END)), and unpivot columns into rows using UNION ALL.',
      'GROUP BY ... WITH ROLLUP adds hierarchical subtotal and grand-total rows; GROUPING(col) distinguishes rollup-generated NULLs from real NULL values.',
    ],
    howItWorks: 'Conditional aggregation computes multiple category metrics in one pass over the grouped rows.',
    realWorldUse: 'Build executive status breakdowns (Delivered / Shipped / Pending / Cancelled counts) in a single grouped query.',
    syntax: `SELECT order_status, COUNT(*) AS cnt
FROM orders
GROUP BY order_status WITH ROLLUP;`,
    exampleSql: `SELECT customer_id,
       SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_cnt,
       SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END) AS pending_cnt
FROM orders
GROUP BY customer_id
ORDER BY customer_id;`,
    commonMistake: {
      badSql: `SELECT country, city, COUNT(*) FROM customers GROUP BY country, city WITH ROLLUP; -- ignoring NULL meaning`,
      whyWrong: 'Rollup-generated NULLs look identical to stored NULLs unless you check GROUPING(city).',
      fixedSql: `SELECT COALESCE(country, 'ALL') AS country,
       GROUPING(city) AS is_subtotal,
       COUNT(*) AS cnt
FROM customers
GROUP BY country, city WITH ROLLUP;`,
    },
    interviewQa: {
      question: 'How do you pivot rows into columns in MySQL?',
      answer:
        'Use conditional aggregation: wrap a CASE expression inside SUM() or COUNT() for each target category and group by the row identifier.',
    },
    exercises: [
      {
        id: 'm15-ex1',
        difficulty: 'easy',
        prompt: 'Count Delivered vs Cancelled orders in one row using SUM(CASE ...).',
        hint: 'Use two SUM(CASE WHEN order_status = ... THEN 1 ELSE 0 END) columns.',
        solutionSql:
          "SELECT SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS delivered, SUM(CASE WHEN order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled FROM orders;",
        orderMatters: false,
      },
      {
        id: 'm15-ex2',
        difficulty: 'medium',
        prompt: 'Count orders by order_status with a grand total using WITH ROLLUP.',
        hint: 'Add WITH ROLLUP after GROUP BY order_status.',
        solutionSql: 'SELECT order_status, COUNT(*) AS cnt FROM orders GROUP BY order_status WITH ROLLUP;',
        orderMatters: false,
      },
      {
        id: 'm15-ex3',
        difficulty: 'hard',
        prompt: 'Pivot employee counts by job per department (CLERK and MANAGER columns).',
        hint: 'GROUP BY department_id with conditional SUM expressions.',
        solutionSql:
          "SELECT department_id, SUM(CASE WHEN job = 'CLERK' THEN 1 ELSE 0 END) AS clerks, SUM(CASE WHEN job = 'MANAGER' THEN 1 ELSE 0 END) AS managers FROM employees GROUP BY department_id;",
        orderMatters: false,
      },
    ],
  },
  m16: {
    id: 'm16-normalization',
    moduleId: 'm16',
    chapterIndex: 15,
    title: 'Database Design and Normalization',
    summary: 'Functional dependencies, Armstrong axioms, 1NF, 2NF, 3NF, BCNF, 4NF, 5NF, lossless join, and denormalization.',
    explanation: [
      'A functional dependency X -> Y means every valid value of X determines exactly one value of Y. Normalization reduces insertion, update, and deletion anomalies by organizing facts around candidate keys.',
      '1NF requires atomic values and no repeating groups. 2NF removes partial dependencies on part of a composite key. 3NF removes transitive dependencies of non-prime attributes. BCNF requires every determinant of a non-trivial FD to be a superkey. 4NF handles multivalued dependencies; 5NF handles join dependencies.',
    ],
    howItWorks: 'Decomposing tables is lossless when joining the parts back reconstructs the original relation with no spurious tuples.',
    realWorldUse: 'Inspect student_courses, order_details_bad, and employee_project_bad in the practice DB to see real 1NF, 2NF, and 3NF violations.',
    syntax: `-- Inspect unnormalised teaching tables
SELECT * FROM order_details_bad;
SELECT * FROM employee_project_bad;`,
    exampleSql: `SELECT * FROM employee_project_bad ORDER BY emp_id, project_id;`,
    commonMistake: {
      badSql: `-- Storing comma-separated products in one column
SELECT order_id, product_names FROM order_details_bad;`,
      whyWrong: 'Comma-separated lists violate 1NF and prevent foreign keys, indexing, and accurate per-product aggregation.',
      fixedSql: `SELECT oi.order_id, p.product_name, oi.quantity
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id;`,
    },
    interviewQa: {
      question: 'How does BCNF differ from 3NF?',
      answer:
        '3NF permits a non-trivial functional dependency X -> A when A is a prime attribute (part of some candidate key) even if X is not a superkey. BCNF is stricter and requires X to be a superkey for every non-trivial dependency.',
    },
    exercises: [
      {
        id: 'm16-ex1',
        difficulty: 'easy',
        prompt: 'Inspect the 1NF violation table order_details_bad.',
        hint: 'SELECT * FROM order_details_bad.',
        solutionSql: 'SELECT * FROM order_details_bad;',
        orderMatters: false,
      },
      {
        id: 'm16-ex2',
        difficulty: 'medium',
        prompt: 'List distinct (emp_id, emp_name, department_id, department_name) from employee_project_bad.',
        hint: 'Use SELECT DISTINCT to see the repeated department facts.',
        solutionSql:
          'SELECT DISTINCT emp_id, emp_name, department_id, department_name FROM employee_project_bad;',
        orderMatters: false,
      },
      {
        id: 'm16-ex3',
        difficulty: 'hard',
        prompt: 'List distinct (instructor_id, instructor_name, instructor_email) from student_courses.',
        hint: 'This reveals the transitive dependency on instructor_id.',
        solutionSql:
          'SELECT DISTINCT instructor_id, instructor_name, instructor_email FROM student_courses;',
        orderMatters: false,
      },
    ],
  },
  m17: {
    id: 'm17-transactions',
    moduleId: 'm17',
    chapterIndex: 16,
    title: 'Transaction Management',
    summary: 'ACID, isolation levels, dirty/non-repeatable/phantom reads, lost updates, write skew, MVCC, record/gap/next-key locks, and deadlocks.',
    explanation: [
      'A transaction groups SQL writes into an all-or-nothing unit protected by ACID guarantees: Atomicity, Consistency, Isolation, and Durability.',
      'InnoDB defaults to REPEATABLE READ and combines MVCC consistent reads (using undo log versions) with record, gap, and next-key locks for writes and locking reads (FOR UPDATE / FOR SHARE).',
    ],
    howItWorks: 'Deadlocks happen when two transactions wait on each other\'s locks in a cycle. InnoDB detects the cycle, rolls back a victim, and the application should retry the full transaction safely.',
    realWorldUse: 'Wrap checkout order creation and stock decrement in a single transaction, and lock inventory rows in ascending product_id order.',
    syntax: `START TRANSACTION;
SELECT stock_quantity FROM products WHERE product_id = 101 FOR UPDATE;
UPDATE products SET stock_quantity = stock_quantity - 1 WHERE product_id = 101 AND stock_quantity > 0;
COMMIT;`,
    exampleSql: `SELECT product_id, product_name, stock_quantity
FROM products
WHERE product_id = 101;`,
    commonMistake: {
      badSql: `-- Reading stock with plain SELECT before updating without locking
SELECT stock_quantity FROM products WHERE product_id = 101;`,
      whyWrong: 'Under concurrency, two sessions can both read stock = 1 and oversell the last item.',
      fixedSql: `UPDATE products
SET stock_quantity = stock_quantity - 1
WHERE product_id = 101 AND stock_quantity >= 1;`,
    },
    interviewQa: {
      question: 'What is the difference between undo log and redo log in InnoDB?',
      answer:
        'Undo logs store prior row versions to support transaction ROLLBACK and MVCC consistent reads. Redo logs record physical page modifications to replay committed changes during crash recovery.',
    },
    exercises: [
      {
        id: 'm17-ex1',
        difficulty: 'easy',
        prompt: 'Check the stock_quantity of product 101.',
        hint: 'Filter WHERE product_id = 101.',
        solutionSql: 'SELECT product_id, stock_quantity FROM products WHERE product_id = 101;',
        orderMatters: false,
      },
      {
        id: 'm17-ex2',
        difficulty: 'medium',
        prompt: 'Find products with low stock (< 25 units).',
        hint: 'Use WHERE stock_quantity < 25.',
        solutionSql: 'SELECT product_id, product_name, stock_quantity FROM products WHERE stock_quantity < 25;',
        orderMatters: false,
      },
      {
        id: 'm17-ex3',
        difficulty: 'hard',
        prompt: 'Show total inventory value (price * stock_quantity) across all products.',
        hint: 'Use SUM(price * stock_quantity).',
        solutionSql: 'SELECT SUM(price * stock_quantity) AS total_inventory_value FROM products;',
        orderMatters: false,
      },
    ],
  },
  m18: {
    id: 'm18-indexes',
    moduleId: 'm18',
    chapterIndex: 17,
    title: 'Indexes and Performance Tuning',
    summary: 'B-tree clustered vs secondary indexes, composite leftmost-prefix rule, covering indexes, histograms, sargability, and EXPLAIN.',
    explanation: [
      'InnoDB organizes table rows in a clustered B-tree index ordered by PRIMARY KEY. Every secondary index stores the indexed column(s) plus the primary key value to locate the base row.',
      'A composite index on (a, b, c) supports leftmost prefixes (a), (a, b), and (a, b, c)—not lookups on b alone. A covering index contains all columns needed by a query, avoiding extra clustered-index lookups.',
    ],
    howItWorks: 'EXPLAIN shows the optimizer\'s estimated access path (const, eq_ref, ref, range, index, ALL), chosen key, and estimated rows. ANALYZE TABLE refreshes statistics.',
    realWorldUse: 'Use sargable predicates (keep indexed columns unwrapped) and inspect EXPLAIN on representative data before adding indexes.',
    syntax: `EXPLAIN SELECT emp_id, emp_name FROM employees WHERE department_id = 20;`,
    exampleSql: `EXPLAIN SELECT emp_id, emp_name, salary
FROM employees
WHERE department_id = 20;`,
    commonMistake: {
      badSql: `SELECT * FROM orders WHERE YEAR(order_date) = 2025;`,
      whyWrong: 'Wrapping order_date in YEAR() makes the predicate non-sargable and blocks ordinary B-tree range scans.',
      fixedSql: `SELECT * FROM orders
WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01';`,
    },
    interviewQa: {
      question: 'What is a covering index and why does primary key width matter in InnoDB?',
      answer:
        'A covering index includes every column referenced by a query so MySQL can satisfy it directly from the index without reading base table rows. Primary key width matters because InnoDB appends the PK value to every secondary index entry, so wide PKs enlarge all secondary indexes.',
    },
    exercises: [
      {
        id: 'm18-ex1',
        difficulty: 'easy',
        prompt: 'Run EXPLAIN on a primary key lookup for emp_id = 7839.',
        hint: 'Prefix SELECT with EXPLAIN.',
        solutionSql: 'EXPLAIN SELECT emp_id, emp_name FROM employees WHERE emp_id = 7839;',
        orderMatters: false,
      },
      {
        id: 'm18-ex2',
        difficulty: 'medium',
        prompt: 'Rewrite a 2025 order_date filter using a sargable half-open range.',
        hint: "Use >= '2025-01-01' AND < '2026-01-01'.",
        solutionSql: "SELECT order_id, order_date FROM orders WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01';",
        orderMatters: false,
      },
      {
        id: 'm18-ex3',
        difficulty: 'hard',
        prompt: 'List indexes on employees using SHOW INDEX FROM employees.',
        hint: 'Run SHOW INDEX FROM employees.',
        solutionSql: 'SHOW INDEX FROM employees;',
        orderMatters: false,
      },
    ],
  },
  m19: {
    id: 'm19-views-programs',
    moduleId: 'm19',
    chapterIndex: 18,
    title: 'Views, Stored Programs and Triggers',
    summary: 'Views, stored procedures (IN/OUT/INOUT), stored functions, cursors, handlers, SIGNAL, BEFORE/AFTER triggers, and events.',
    explanation: [
      'A view stores a reusable SELECT definition as a virtual table (not a cached copy of rows). A stored procedure runs with CALL and can return result sets or OUT parameters, while a stored function returns a single value usable inside expressions.',
      'Triggers run automatically BEFORE or AFTER INSERT, UPDATE, or DELETE per row, exposing OLD and NEW row values. SIGNAL SQLSTATE \'45000\' raises custom validation errors.',
    ],
    howItWorks: 'MySQL stores view and routine definitions in its data dictionary. Keep triggers small and documented so they do not hide complex side effects.',
    realWorldUse: 'Expose clean reporting views that hide sensitive columns, and use narrow BEFORE triggers to reject invalid states.',
    syntax: `CREATE VIEW high_earners AS
SELECT emp_id, emp_name, salary FROM employees WHERE salary >= 3000;`,
    exampleSql: `SELECT emp_id, emp_name, salary
FROM employees
WHERE salary >= 3000
ORDER BY salary DESC;`,
    commonMistake: {
      badSql: `-- Expecting a normal MySQL view to cache rows permanently`,
      whyWrong: 'Standard views in MySQL are not materialized; they re-run or merge their query definition against current table data.',
      fixedSql: `SELECT TABLE_NAME, TABLE_TYPE FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE();`,
    },
    interviewQa: {
      question: 'What is the difference between a stored procedure and a stored function?',
      answer:
        'A stored procedure is invoked with CALL, supports IN/OUT/INOUT parameters, and can return multiple result sets or perform transactions. A stored function returns a single value, can be called inside SQL expressions, and cannot perform transaction control.',
    },
    exercises: [
      {
        id: 'm19-ex1',
        difficulty: 'easy',
        prompt: 'Query employees earning at least 3000 sorted by salary DESC.',
        hint: 'Use WHERE salary >= 3000 ORDER BY salary DESC.',
        solutionSql: 'SELECT emp_id, emp_name, salary FROM employees WHERE salary >= 3000 ORDER BY salary DESC;',
        orderMatters: true,
      },
      {
        id: 'm19-ex2',
        difficulty: 'medium',
        prompt: 'Create a view v_delivered_orders for Delivered orders.',
        hint: "CREATE VIEW v_delivered_orders AS SELECT ... WHERE order_status = 'Delivered'.",
        solutionSql: "CREATE OR REPLACE VIEW v_delivered_orders AS SELECT order_id, customer_id, order_date FROM orders WHERE order_status = 'Delivered';",
        orderMatters: false,
      },
      {
        id: 'm19-ex3',
        difficulty: 'hard',
        prompt: 'List views in the current database from INFORMATION_SCHEMA.VIEWS.',
        hint: 'Filter WHERE TABLE_SCHEMA = DATABASE().',
        solutionSql: 'SELECT TABLE_NAME FROM INFORMATION_SCHEMA.VIEWS WHERE TABLE_SCHEMA = DATABASE();',
        orderMatters: false,
      },
    ],
  },
  m20: {
    id: 'm20-security',
    moduleId: 'm20',
    chapterIndex: 19,
    title: 'SQL Security and Database Administration',
    summary: 'Accounts (user@host), roles, GRANT/REVOKE, least privilege, SQL injection prevention, prepared statements, backups, and PITR.',
    explanation: [
      'Every MySQL account combines both user and host identity. Apply the principle of least privilege by creating separate accounts/roles for runtime apps, reporting, migrations, and administration.',
      'Always use parameterized queries/prepared statements so untrusted input is bound as data rather than parsed as SQL syntax. Point-in-time recovery (PITR) restores a base backup and replays binary logs up to a chosen timestamp or position.',
    ],
    howItWorks: 'Prepared statements separate SQL parsing from parameter values. Backups are only proven reliable when tested with real restores.',
    realWorldUse: 'Grant SELECT-only access to BI dashboards, store credentials outside Git, and rehearse periodic backup restores.',
    syntax: `CREATE USER 'reporter'@'%' IDENTIFIED BY 'strong-secret';
GRANT SELECT ON sql_interview_db.* TO 'reporter'@'%';`,
    exampleSql: `SELECT CURRENT_USER() AS active_account, DATABASE() AS active_db;`,
    commonMistake: {
      badSql: `-- Concatenating user input directly into SQL
SELECT * FROM customers WHERE email = "' + userInput + '";`,
      whyWrong: 'String concatenation allows SQL injection attacks where crafted input alters query logic.',
      fixedSql: `-- Use a bound parameter placeholder in your driver
SELECT customer_id, customer_name FROM customers WHERE email = ?;`,
    },
    interviewQa: {
      question: 'How do prepared statements prevent SQL injection?',
      answer:
        'Prepared statements separate the SQL command structure from user-supplied values. The database parses the query template first and treats bound parameters strictly as data literals, preventing input from altering SQL syntax.',
    },
    exercises: [
      {
        id: 'm20-ex1',
        difficulty: 'easy',
        prompt: 'Check the current authenticated account using CURRENT_USER().',
        hint: 'Use SELECT CURRENT_USER().',
        solutionSql: 'SELECT CURRENT_USER();',
        orderMatters: false,
      },
      {
        id: 'm20-ex2',
        difficulty: 'medium',
        prompt: 'Check the active database and MySQL server version.',
        hint: 'Use SELECT DATABASE(), VERSION().',
        solutionSql: 'SELECT DATABASE() AS db, VERSION() AS mysql_version;',
        orderMatters: false,
      },
      {
        id: 'm20-ex3',
        difficulty: 'hard',
        prompt: 'Count rows in customers and orders as a basic backup verification check.',
        hint: 'Select two COUNT(*) scalar subqueries.',
        solutionSql:
          'SELECT (SELECT COUNT(*) FROM customers) AS customers_cnt, (SELECT COUNT(*) FROM orders) AS orders_cnt;',
        orderMatters: false,
      },
    ],
  },
  m21: {
    id: 'm21-advanced-mysql',
    moduleId: 'm21',
    chapterIndex: 20,
    title: 'Advanced MySQL Features',
    summary: 'JSON documents & generated columns, FULLTEXT search, temporary tables, partitioning (RANGE/LIST/HASH/KEY), and spatial types.',
    explanation: [
      'MySQL 8 stores JSON documents in a validated binary format. Frequently queried JSON paths can be exposed via VIRTUAL or STORED generated columns and indexed.',
      'Partitioning splits a large logical table into physical partitions (RANGE, LIST, HASH, KEY) so queries filtering on the partition key can skip irrelevant partitions (partition pruning).',
    ],
    howItWorks: 'Generated columns derive their value deterministically from expressions; VIRTUAL computes on read, STORED materializes on write.',
    realWorldUse: 'Keep flexible event attributes in JSON, use RANGE partitioning for time-series log retention, and keep core relational keys normalized.',
    syntax: `SELECT JSON_OBJECT('id', emp_id, 'name', emp_name) AS emp_json FROM employees LIMIT 3;`,
    exampleSql: `SELECT emp_id,
       JSON_OBJECT('name', emp_name, 'job', job, 'salary', salary) AS payload
FROM employees
LIMIT 5;`,
    commonMistake: {
      badSql: `-- Confusing SQL NULL with JSON null literal`,
      whyWrong: 'JSON null is a valid JSON value inside a document, distinct from SQL NULL meaning missing value.',
      fixedSql: `SELECT JSON_TYPE(JSON_EXTRACT('{"a": null}', '$.a')) AS json_type;`,
    },
    interviewQa: {
      question: 'What is the difference between a VIRTUAL and a STORED generated column?',
      answer:
        'A VIRTUAL generated column is computed when read and does not occupy ordinary row storage. A STORED generated column is computed on insert/update and written to disk, trading storage and write cost for read efficiency.',
    },
    exercises: [
      {
        id: 'm21-ex1',
        difficulty: 'easy',
        prompt: 'Build a JSON object containing customer_id and city for each customer.',
        hint: "Use JSON_OBJECT('id', customer_id, 'city', city).",
        solutionSql: "SELECT JSON_OBJECT('id', customer_id, 'city', city) AS obj FROM customers;",
        orderMatters: false,
      },
      {
        id: 'm21-ex2',
        difficulty: 'medium',
        prompt: 'Aggregate all department names into a JSON array using JSON_ARRAYAGG().',
        hint: 'Use SELECT JSON_ARRAYAGG(department_name) FROM departments.',
        solutionSql: 'SELECT JSON_ARRAYAGG(department_name) AS depts FROM departments;',
        orderMatters: false,
      },
      {
        id: 'm21-ex3',
        difficulty: 'hard',
        prompt: 'Extract the name field unquoted from a JSON literal using ->>.',
        hint: "Use SELECT JSON_OBJECT('name', emp_name)->>'$.name' FROM employees LIMIT 5.",
        solutionSql: "SELECT emp_id, JSON_OBJECT('name', emp_name)->>'$.name' AS extracted_name FROM employees LIMIT 5;",
        orderMatters: false,
      },
    ],
  },
  m22: {
    id: 'm22-internals',
    moduleId: 'm22',
    chapterIndex: 21,
    title: 'Database Architecture and Internals',
    summary: 'Server layers (parser, optimizer, executor), InnoDB 16 KiB pages, buffer pool, redo/undo logs, and metadata locks.',
    explanation: [
      'A SQL query flows through connection handling, parsing, semantic/privilege validation, optimization, execution, and the storage engine (InnoDB).',
      'InnoDB stores data and indexes in 16 KiB pages cached in memory by the buffer pool. Write-ahead redo logs guarantee crash recovery, while undo logs power rollback and MVCC.',
    ],
    howItWorks: 'Metadata locks protect table definitions during queries; a long-running transaction can cause ALTER TABLE to wait until it commits or rolls back.',
    realWorldUse: 'Size the InnoDB buffer pool appropriately, keep transactions short, and monitor cache hit rates and lock waits.',
    syntax: `EXPLAIN FORMAT=TREE SELECT * FROM employees WHERE emp_id = 7839;`,
    exampleSql: `EXPLAIN FORMAT=TREE SELECT emp_id, emp_name FROM employees WHERE emp_id = 7839;`,
    commonMistake: {
      badSql: `-- Confusing binary logs with InnoDB redo logs`,
      whyWrong: 'Redo logs are InnoDB-internal crash-recovery logs; binary logs are server-level logical/row change logs for replication and PITR.',
      fixedSql: `SELECT TABLE_NAME, ENGINE, TABLE_ROWS FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE();`,
    },
    interviewQa: {
      question: 'What is the difference between the optimizer and executor in MySQL?',
      answer:
        'The optimizer evaluates candidate execution plans using table statistics and index metadata to pick the lowest estimated cost plan. The executor actually runs that chosen plan by requesting row operations from the storage engine.',
    },
    exercises: [
      {
        id: 'm22-ex1',
        difficulty: 'easy',
        prompt: 'Inspect the storage engine for every table in the current database.',
        hint: 'Select TABLE_NAME, ENGINE from INFORMATION_SCHEMA.TABLES.',
        solutionSql: 'SELECT TABLE_NAME, ENGINE FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE();',
        orderMatters: false,
      },
      {
        id: 'm22-ex2',
        difficulty: 'medium',
        prompt: 'Run EXPLAIN FORMAT=TREE on a filtered employees query.',
        hint: 'Prefix SELECT with EXPLAIN FORMAT=TREE.',
        solutionSql: 'EXPLAIN FORMAT=TREE SELECT emp_name FROM employees WHERE salary > 3000;',
        orderMatters: false,
      },
      {
        id: 'm22-ex3',
        difficulty: 'hard',
        prompt: 'Check the MySQL version running in this browser session.',
        hint: 'Use SELECT VERSION().',
        solutionSql: 'SELECT VERSION();',
        orderMatters: false,
      },
    ],
  },
  m23: {
    id: 'm23-replication',
    moduleId: 'm23',
    chapterIndex: 22,
    title: 'Replication, High Availability and Scaling',
    summary: 'Source-replica replication, binary log, GTID, replication lag, failover, split brain, vertical scaling, and sharding.',
    explanation: [
      'Replication copies committed changes from a source to replicas via binary logs. Asynchronous replication allows low write latency but replicas can lag behind the source.',
      'Sharding splits subsets of data across separate servers using a shard key (range, hash, or directory). Unlike replication (which copies the same data), sharding distributes different data to scale writes and storage.',
    ],
    howItWorks: 'Global Transaction Identifiers (GTIDs) uniquely identify every transaction across a topology, simplifying failover and replica positioning.',
    realWorldUse: 'Scale vertically and add indexes first, add read replicas for read-heavy reporting, and shard only when a single primary cannot handle write/storage capacity.',
    syntax: `-- Production operational commands (requires privileges)
SHOW BINARY LOG STATUS;
SHOW REPLICA STATUS;`,
    exampleSql: `SELECT 'Replication copies data; Sharding splits data; Backups restore history.' AS summary;`,
    commonMistake: {
      badSql: `-- Treating a read replica as a backup`,
      whyWrong: 'An accidental DROP or DELETE replicates straight to replicas; only an independent backup restores historical state.',
      fixedSql: `SELECT COUNT(*) AS verifiable_row_count FROM orders;`,
    },
    interviewQa: {
      question: 'What is the difference between replication, sharding, and backups?',
      answer:
        'Replication copies the same dataset to multiple servers for read scaling and high availability. Sharding splits distinct subsets of data across servers to scale capacity. Backups preserve independent historical snapshots for recovery after deletion or corruption.',
    },
    exercises: [
      {
        id: 'm23-ex1',
        difficulty: 'easy',
        prompt: 'Return a summary confirming the current database name for routing checks.',
        hint: 'Use SELECT DATABASE().',
        solutionSql: 'SELECT DATABASE() AS primary_schema;',
        orderMatters: false,
      },
      {
        id: 'm23-ex2',
        difficulty: 'medium',
        prompt: 'Simulate hash-based sharding into 4 shards using MOD(customer_id, 4).',
        hint: 'Select customer_id and MOD(customer_id, 4) AS shard_id.',
        solutionSql: 'SELECT customer_id, MOD(customer_id, 4) AS shard_id FROM customers ORDER BY customer_id;',
        orderMatters: true,
      },
      {
        id: 'm23-ex3',
        difficulty: 'hard',
        prompt: 'Count how many customers fall into each of the 4 hash shards.',
        hint: 'GROUP BY MOD(customer_id, 4).',
        solutionSql: 'SELECT MOD(customer_id, 4) AS shard_id, COUNT(*) AS customer_cnt FROM customers GROUP BY shard_id ORDER BY shard_id;',
        orderMatters: true,
      },
    ],
  },
  m24: {
    id: 'm24-app-integration',
    moduleId: 'm24',
    chapterIndex: 23,
    title: 'SQL Integration with Python and Django',
    summary: 'DB-API cursors, parameter binding, connection pooling, Django ORM, select_related vs prefetch_related, and F() expressions.',
    explanation: [
      'In Python (mysql-connector-python / PyMySQL), always pass user values as bound parameters to cursor.execute(sql, (val,))—never interpolate with f-strings. Use connection pools to reuse established sessions safely.',
      'In Django, QuerySets are lazy until evaluated. Use select_related() (SQL JOIN) for foreign-key/one-to-one relations, prefetch_related() (separate queries) for many-to-many/reverse relations, and F() expressions for atomic database-side updates.',
    ],
    howItWorks: 'F() generates SQL arithmetic executed inside MySQL using the latest committed row value, avoiding stale read-modify-write race conditions in Python.',
    realWorldUse: 'Use atomic conditional updates inside transaction.atomic() when decrementing stock or processing payments.',
    syntax: `# Python DB-API
cursor.execute("SELECT emp_id, emp_name FROM employees WHERE department_id = %s", (20,))`,
    exampleSql: `-- Equivalent SQL for Django Product.objects.filter(stock_quantity__gt=0)
SELECT product_id, product_name, stock_quantity
FROM products
WHERE stock_quantity > 0
ORDER BY stock_quantity ASC;`,
    commonMistake: {
      badSql: `-- Reading stock into Python, subtracting 1, and saving back`,
      whyWrong: 'Concurrent requests read the same initial value and overwrite each other (lost update).',
      fixedSql: `UPDATE products
SET stock_quantity = stock_quantity - 1
WHERE product_id = 101 AND stock_quantity > 0;`,
    },
    interviewQa: {
      question: 'When should you use select_related vs prefetch_related in Django?',
      answer:
        'Use select_related for single-valued relationships (ForeignKey, OneToOneField); it performs a SQL JOIN in one query. Use prefetch_related for multi-valued relationships (ManyToManyField, reverse ForeignKey); it runs a separate query and stitches results in Python.',
    },
    exercises: [
      {
        id: 'm24-ex1',
        difficulty: 'easy',
        prompt: 'Write the SQL equivalent of Customer.objects.filter(country="India").',
        hint: "Filter WHERE country = 'India'.",
        solutionSql: "SELECT customer_id, customer_name, city FROM customers WHERE country = 'India';",
        orderMatters: false,
      },
      {
        id: 'm24-ex2',
        difficulty: 'medium',
        prompt: 'Write the SQL equivalent of Order.objects.select_related("customer").',
        hint: 'JOIN orders o to customers c.',
        solutionSql: 'SELECT o.order_id, c.customer_name, o.order_status FROM orders o JOIN customers c ON c.customer_id = o.customer_id;',
        orderMatters: false,
      },
      {
        id: 'm24-ex3',
        difficulty: 'hard',
        prompt: 'Write the SQL equivalent of Order.objects.values("order_status").annotate(c=Count("order_id")).',
        hint: 'GROUP BY order_status.',
        solutionSql: 'SELECT order_status, COUNT(order_id) AS c FROM orders GROUP BY order_status;',
        orderMatters: false,
      },
    ],
  },
  m25: {
    id: 'm25-interview-patterns',
    moduleId: 'm25',
    chapterIndex: 24,
    title: 'SQL Problem-Solving Patterns',
    summary: 'Duplicates, Nth highest salary, top-N per group, latest row per group, anti-joins, running totals, and gaps & islands.',
    explanation: [
      'Most SQL interview problems test a small set of reusable patterns: GROUP BY ... HAVING COUNT(*) > 1 for duplicates, DENSE_RANK() for Nth distinct value, ROW_NUMBER() with a unique tie-breaker for latest-row-per-group, and NOT EXISTS for anti-joins.',
      'Always clarify output grain, tie handling, and NULL behavior before writing the query.',
    ],
    howItWorks: 'Define the final row grain first, apply filters before joining/grouping where possible, and use CTEs to keep multi-step logic readable.',
    realWorldUse: 'Use these exact patterns for fraud duplicate checks, customer leaderboards, retention cohorts, and daily revenue running totals.',
    syntax: `WITH ranked AS (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn
  FROM orders o
)
SELECT * FROM ranked WHERE rn = 1;`,
    exampleSql: `WITH ranked AS (
  SELECT emp_name, department_id, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT department_id, emp_name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY department_id, rnk, emp_name;`,
    commonMistake: {
      badSql: `SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;`,
      whyWrong: 'If two employees share the highest salary, LIMIT/OFFSET returns the duplicate top salary instead of the second distinct salary.',
      fixedSql: `SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
    },
    interviewQa: {
      question: 'How do you reliably find the second-highest distinct salary?',
      answer:
        'Use DENSE_RANK() OVER (ORDER BY salary DESC) and filter rank = 2 (which handles ties cleanly), or SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees).',
    },
    exercises: [
      {
        id: 'm25-ex1',
        difficulty: 'easy',
        prompt: 'Find the second-highest distinct salary from employees.',
        hint: 'Use MAX(salary) WHERE salary < (SELECT MAX(salary) FROM employees).',
        solutionSql: 'SELECT MAX(salary) AS second_highest FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);',
        orderMatters: false,
      },
      {
        id: 'm25-ex2',
        difficulty: 'medium',
        prompt: 'Find duplicate salaries shared by more than one employee.',
        hint: 'GROUP BY salary HAVING COUNT(*) > 1.',
        solutionSql: 'SELECT salary, COUNT(*) AS cnt FROM employees GROUP BY salary HAVING COUNT(*) > 1;',
        orderMatters: false,
      },
      {
        id: 'm25-ex3',
        difficulty: 'hard',
        prompt: 'Find the latest order per customer using ROW_NUMBER().',
        hint: 'Partition by customer_id, order by order_date DESC, order_id DESC, filter rn = 1.',
        solutionSql:
          'WITH r AS (SELECT order_id, customer_id, order_date, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn FROM orders) SELECT order_id, customer_id, order_date FROM r WHERE rn = 1 ORDER BY customer_id;',
        orderMatters: true,
      },
    ],
  },
  m26: {
    id: 'm26-interview-theory',
    moduleId: 'm26',
    chapterIndex: 25,
    title: 'SQL Interview Theory',
    summary: 'Concise high-signal comparisons: SQL vs MySQL, PK vs UNIQUE, DELETE/TRUNCATE/DROP, WHERE vs HAVING, ACID, MVCC, indexes, and CTE vs subquery.',
    explanation: [
      'Technical interviews test whether you understand *why* a behavior happens, not just syntax. Be ready to contrast pairs clearly: WHERE vs HAVING, COUNT(*) vs COUNT(col), UNION vs UNION ALL, IN vs EXISTS, 3NF vs BCNF, and redo vs undo logs.',
      'Always mention MySQL 8.x specifics where relevant: InnoDB clustered primary keys, REPEATABLE READ default isolation, ONLY_FULL_GROUP_BY, CHECK enforcement (8.0.16+), and INTERSECT/EXCEPT (8.0.31+).',
    ],
    howItWorks: 'Pair every theoretical definition with a short, concrete SQL example and mention the edge case (NULLs, ties, or locks).',
    realWorldUse: 'Use this module as your final review checklist before backend, data engineering, or analyst interviews.',
    syntax: `-- Review checklist query
SELECT 'Review NULLs, ties, grain, indexes, and transactions' AS checklist;`,
    exampleSql: `SELECT e.emp_name,
       d.department_name,
       e.salary
FROM employees e
JOIN departments d ON d.department_id = e.department_id
ORDER BY e.salary DESC
LIMIT 5;`,
    commonMistake: {
      badSql: `-- Answering "CTE is always faster than a subquery"`,
      whyWrong: 'A CTE is primarily a readability feature; the MySQL optimizer decides whether to merge or materialize it.',
      fixedSql: `EXPLAIN WITH top_emp AS (SELECT * FROM employees WHERE salary > 3000) SELECT * FROM top_emp;`,
    },
    interviewQa: {
      question: 'What are the 4 things you should verify before trusting any analytical SQL query?',
      answer:
        'Check output grain (one row per what?), NULL handling (especially in COUNT, NOT IN, and outer joins), tie behavior (ROW_NUMBER vs RANK/DENSE_RANK), and join cardinality (making sure one-to-many joins do not inflate totals).',
    },
    exercises: [
      {
        id: 'm26-ex1',
        difficulty: 'easy',
        prompt: 'Return the top 3 highest-paid employees with their department names.',
        hint: 'JOIN employees to departments, ORDER BY salary DESC LIMIT 3.',
        solutionSql:
          'SELECT e.emp_name, d.department_name, e.salary FROM employees e JOIN departments d ON d.department_id = e.department_id ORDER BY e.salary DESC LIMIT 3;',
        orderMatters: true,
      },
      {
        id: 'm26-ex2',
        difficulty: 'medium',
        prompt: 'Calculate total revenue per order from order_items (quantity * unit_price).',
        hint: 'GROUP BY order_id and use SUM(quantity * unit_price).',
        solutionSql: 'SELECT order_id, SUM(quantity * unit_price) AS order_total FROM order_items GROUP BY order_id ORDER BY order_id;',
        orderMatters: true,
      },
      {
        id: 'm26-ex3',
        difficulty: 'hard',
        prompt: 'Find products that have never been ordered using NOT EXISTS.',
        hint: 'Correlate order_items.product_id = products.product_id.',
        solutionSql:
          'SELECT p.product_id, p.product_name FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);',
        orderMatters: false,
      },
    ],
  },
};
