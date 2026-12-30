import type { RichModuleLesson } from './moduleLessons';

export const MODULE_LESSONS_PART2: Record<string, RichModuleLesson> = {
  m4: {
    id: 'm4-commands',
    moduleId: 'm4',
    chapterIndex: 3,
    title: 'SQL Commands and Categories',
    summary: 'DDL, DML, DQL, DCL, TCL, autocommit, transaction boundaries, and MySQL implicit commits.',
    explanation: [
      'SQL statements are grouped by purpose: DDL (CREATE, ALTER, DROP, TRUNCATE, RENAME) defines structure; DML (INSERT, UPDATE, DELETE, REPLACE) modifies rows; DQL (SELECT) retrieves data; DCL (GRANT, REVOKE) manages privileges; and TCL (START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT) controls transactions.',
      'In MySQL, most DDL and account-management statements cause an implicit commit, automatically ending any active transaction. That is why you should never put ALTER TABLE or TRUNCATE TABLE inside a business transaction expecting ROLLBACK to undo it.',
    ],
    howItWorks:
      'Autocommit is enabled by default, meaning each individual DML statement commits immediately unless wrapped in START TRANSACTION. Savepoints allow partial rollback inside an active InnoDB transaction.',
    realWorldUse:
      'Run DDL inside dedicated schema migrations, run multi-step money or inventory updates inside explicit transactions, and give application accounts only the minimum DML/DQL privileges required.',
    syntax: `START TRANSACTION;
UPDATE employees SET salary = salary + 100 WHERE emp_id = 7369;
SAVEPOINT sp1;
ROLLBACK TO SAVEPOINT sp1;
COMMIT;`,
    exampleSql: `SELECT emp_id, emp_name, salary
FROM employees
WHERE emp_id = 7369;`,
    commonMistake: {
      badSql: `START TRANSACTION;
DELETE FROM employees WHERE emp_id = 7369;
ALTER TABLE employees ADD COLUMN notes VARCHAR(50);
ROLLBACK;`,
      whyWrong: 'ALTER TABLE triggers an implicit commit, making the earlier DELETE permanent before ROLLBACK runs.',
      fixedSql: `START TRANSACTION;
DELETE FROM employees WHERE emp_id = 7369;
ROLLBACK;`,
    },
    interviewQa: {
      question: 'What is an implicit commit in MySQL, and can ROLLBACK undo ALTER TABLE?',
      answer:
        'An implicit commit automatically ends and commits the current transaction before executing certain statements, such as CREATE, ALTER, DROP, TRUNCATE, GRANT, and CREATE USER. Because of this, ROLLBACK cannot undo an ALTER TABLE in MySQL.',
    },
    exercises: [
      {
        id: 'm4-ex1',
        difficulty: 'easy',
        prompt: 'Write a DQL query to list all departments ordered by department_id.',
        hint: 'Use SELECT department_id, department_name FROM departments ORDER BY department_id.',
        solutionSql: 'SELECT department_id, department_name FROM departments ORDER BY department_id;',
        orderMatters: true,
      },
      {
        id: 'm4-ex2',
        difficulty: 'medium',
        prompt: 'Check the current database name using a DQL expression.',
        hint: 'Use SELECT DATABASE().',
        solutionSql: 'SELECT DATABASE() AS active_db;',
        orderMatters: false,
      },
      {
        id: 'm4-ex3',
        difficulty: 'hard',
        prompt: 'Count how many rows exist in employees and departments.',
        hint: 'Use two scalar subqueries or a single SELECT with COUNT(*).',
        solutionSql:
          'SELECT (SELECT COUNT(*) FROM employees) AS emp_count, (SELECT COUNT(*) FROM departments) AS dept_count;',
        orderMatters: false,
      },
    ],
  },
  m5: {
    id: 'm5-dml',
    moduleId: 'm5',
    chapterIndex: 4,
    title: 'Data Manipulation — INSERT, UPDATE, DELETE',
    summary: 'Single/multi-row INSERT, INSERT...SELECT, ON DUPLICATE KEY UPDATE, REPLACE, safe UPDATE/DELETE previews, and affected-row behavior.',
    explanation: [
      'Always name target columns explicitly in INSERT statements so column order changes never corrupt data. Use INSERT...SELECT to copy query results between tables, and INSERT...ON DUPLICATE KEY UPDATE for idempotent upserts.',
      'REPLACE deletes conflicting rows and inserts a new row instead of updating in place, which can trigger DELETE/INSERT triggers and cascade effects. Always preview the WHERE predicate of an UPDATE or DELETE with SELECT before running it.',
    ],
    howItWorks:
      'InnoDB checks NOT NULL, UNIQUE, CHECK, and FOREIGN KEY constraints during writes and acquires row locks on matching records. LAST_INSERT_ID() returns the connection-specific auto-generated ID safely under concurrency.',
    realWorldUse:
      'Import external feeds into a staging table, validate counts, and upsert accepted records using a stable unique business key.',
    syntax: `INSERT INTO table_name (col1, col2) VALUES (v1, v2);
UPDATE table_name SET col1 = new_val WHERE condition;
DELETE FROM table_name WHERE condition;`,
    exampleSql: `-- Preview target rows before any UPDATE or DELETE
SELECT emp_id, emp_name, salary
FROM employees
WHERE department_id = 20;`,
    commonMistake: {
      badSql: `DELETE FROM employees;`,
      whyWrong: 'Omitting WHERE deletes every row in the table.',
      fixedSql: `SELECT * FROM employees WHERE emp_id = 9999;
DELETE FROM employees WHERE emp_id = 9999;`,
    },
    interviewQa: {
      question: 'How does REPLACE differ from INSERT ... ON DUPLICATE KEY UPDATE?',
      answer:
        'On a primary or unique key conflict, INSERT ... ON DUPLICATE KEY UPDATE modifies the existing row in place and keeps unmentioned columns. REPLACE deletes the conflicting row first and inserts a brand-new row, which can fire delete triggers and cascade changes to child tables.',
    },
    exercises: [
      {
        id: 'm5-ex1',
        difficulty: 'easy',
        prompt: 'Preview all employees in department 30 before a salary adjustment.',
        hint: 'Filter WHERE department_id = 30.',
        solutionSql: 'SELECT emp_id, emp_name, salary FROM employees WHERE department_id = 30;',
        orderMatters: false,
      },
      {
        id: 'm5-ex2',
        difficulty: 'medium',
        prompt: 'Preview all Pending orders ordered by order_id.',
        hint: "Filter WHERE order_status = 'Pending'.",
        solutionSql: "SELECT order_id, customer_id, order_date FROM orders WHERE order_status = 'Pending' ORDER BY order_id;",
        orderMatters: true,
      },
      {
        id: 'm5-ex3',
        difficulty: 'hard',
        prompt: 'Preview employees earning under 1000 sorted by salary ascending.',
        hint: 'Use WHERE salary < 1000 ORDER BY salary ASC.',
        solutionSql: 'SELECT emp_id, emp_name, salary FROM employees WHERE salary < 1000 ORDER BY salary ASC;',
        orderMatters: true,
      },
    ],
  },
  m7: {
    id: 'm7-clauses',
    moduleId: 'm7',
    chapterIndex: 6,
    title: 'SQL Clauses',
    summary: 'FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, OFFSET, keyset pagination, WITH, WINDOW, and FOR UPDATE / FOR SHARE locking reads.',
    explanation: [
      'WHERE filters individual rows before grouping. GROUP BY creates summary buckets per unique combination of grouping values. HAVING filters those grouped buckets after aggregation.',
      'ORDER BY guarantees deterministic output order. LIMIT restricts row count, and OFFSET skips rows—though deep OFFSET scans can be slow. Keyset pagination (WHERE id > last_id ORDER BY id LIMIT 20) seeks directly via an index.',
    ],
    howItWorks:
      'Conceptually, MySQL runs FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT. Locking reads (FOR UPDATE / FOR SHARE) acquire record and gap locks in InnoDB until COMMIT or ROLLBACK.',
    realWorldUse:
      'Combine WHERE to prune raw rows early, GROUP BY and HAVING for summary thresholds, and a unique tie-breaker in ORDER BY for stable API pagination.',
    syntax: `SELECT department_id, COUNT(*) AS emp_count
FROM employees
WHERE salary >= 1000
GROUP BY department_id
HAVING COUNT(*) >= 2
ORDER BY emp_count DESC
LIMIT 5;`,
    exampleSql: `SELECT department_id, COUNT(*) AS emp_count, ROUND(AVG(salary), 2) AS avg_sal
FROM employees
WHERE salary >= 1000
GROUP BY department_id
HAVING COUNT(*) >= 2
ORDER BY avg_sal DESC;`,
    commonMistake: {
      badSql: `SELECT department_id, COUNT(*) AS c
FROM employees
WHERE COUNT(*) > 2
GROUP BY department_id;`,
      whyWrong: 'Aggregate functions cannot be placed in WHERE because groups do not exist yet.',
      fixedSql: `SELECT department_id, COUNT(*) AS c
FROM employees
GROUP BY department_id
HAVING COUNT(*) > 2;`,
    },
    interviewQa: {
      question: 'Why can OFFSET pagination become slow on large tables, and what is keyset pagination?',
      answer:
        'OFFSET still requires MySQL to locate and discard all preceding rows before returning the requested page, so deep pages get slower linearly. Keyset pagination continues from the last seen indexed sort key (e.g., WHERE order_id > 500 ORDER BY order_id LIMIT 20), avoiding wasted scanning.',
    },
    exercises: [
      {
        id: 'm7-ex1',
        difficulty: 'easy',
        prompt: 'Return the top 5 highest-paid employees ordered by salary DESC, emp_id ASC.',
        hint: 'Use ORDER BY salary DESC, emp_id ASC LIMIT 5.',
        solutionSql: 'SELECT emp_id, emp_name, salary FROM employees ORDER BY salary DESC, emp_id ASC LIMIT 5;',
        orderMatters: true,
      },
      {
        id: 'm7-ex2',
        difficulty: 'medium',
        prompt: 'Count employees per department and return only departments with at least 3 employees.',
        hint: 'Use GROUP BY department_id HAVING COUNT(*) >= 3.',
        solutionSql: 'SELECT department_id, COUNT(*) AS cnt FROM employees GROUP BY department_id HAVING COUNT(*) >= 3;',
        orderMatters: false,
      },
      {
        id: 'm7-ex3',
        difficulty: 'hard',
        prompt: 'Paginate orders using keyset pagination to fetch the first 5 orders after order_id 1005.',
        hint: 'Use WHERE order_id > 1005 ORDER BY order_id ASC LIMIT 5.',
        solutionSql: 'SELECT order_id, customer_id, order_date FROM orders WHERE order_id > 1005 ORDER BY order_id ASC LIMIT 5;',
        orderMatters: true,
      },
    ],
  },
  m8: {
    id: 'm8-functions',
    moduleId: 'm8',
    chapterIndex: 7,
    title: 'SQL Functions',
    summary: 'Aggregate, string, numeric, date/time, conversion, conditional (COALESCE, NULLIF, CASE), JSON, and information functions.',
    explanation: [
      'Scalar functions transform each row individually (CONCAT, CONCAT_WS, UPPER, LOWER, SUBSTRING, ROUND, DATEDIFF, TIMESTAMPDIFF, COALESCE, NULLIF). Aggregate functions summarize multiple rows (COUNT, SUM, AVG, MIN, MAX, GROUP_CONCAT).',
      'CONCAT returns NULL if any argument is NULL, while CONCAT_WS skips NULL arguments after the separator. COALESCE returns the first non-NULL value, and NULLIF(a, b) returns NULL when a equals b (handy to prevent division by zero).',
    ],
    howItWorks:
      'Wrapping an indexed column in a scalar function inside WHERE (e.g., YEAR(order_date) = 2025) prevents ordinary B-tree range lookups. Prefer sargable ranges (order_date >= "2025-01-01" AND order_date < "2026-01-01").',
    realWorldUse:
      'Build clean display labels with CONCAT_WS, protect averages from division by zero with NULLIF, and compute month/day differences with TIMESTAMPDIFF.',
    syntax: `COALESCE(expr, fallback)
NULLIF(a, b)
CONCAT_WS(sep, s1, s2, ...)
DATEDIFF(date1, date2)
TIMESTAMPDIFF(unit, start, end)`,
    exampleSql: `SELECT emp_name,
       UPPER(job) AS job_upper,
       salary + COALESCE(commission, 0) AS total_comp,
       CASE
         WHEN salary < 1500 THEN 'Low'
         WHEN salary < 3500 THEN 'Mid'
         ELSE 'High'
       END AS band
FROM employees
ORDER BY salary DESC
LIMIT 10;`,
    commonMistake: {
      badSql: `SELECT COUNT(mgr_id) AS total_employees FROM employees;`,
      whyWrong: 'COUNT(column) ignores NULL values, so the president (with mgr_id = NULL) is not counted.',
      fixedSql: `SELECT COUNT(*) AS total_employees FROM employees;`,
    },
    interviewQa: {
      question: 'What is the difference between COALESCE and IFNULL, and between COUNT(*) and COUNT(column)?',
      answer:
        'COALESCE is standard SQL and accepts two or more arguments, returning the first non-NULL value. IFNULL is MySQL-specific and accepts only two arguments. COUNT(*) counts every row in the group including NULLs, while COUNT(column) counts only rows where that column is not NULL.',
    },
    exercises: [
      {
        id: 'm8-ex1',
        difficulty: 'easy',
        prompt: 'Show total employees and total employees who have a manager (mgr_id IS NOT NULL).',
        hint: 'Use COUNT(*) and COUNT(mgr_id).',
        solutionSql: 'SELECT COUNT(*) AS total_emp, COUNT(mgr_id) AS with_manager FROM employees;',
        orderMatters: false,
      },
      {
        id: 'm8-ex2',
        difficulty: 'medium',
        prompt: 'Label each product as Expensive (>= 10000) or Standard (< 10000) using CASE.',
        hint: 'Use CASE WHEN price >= 10000 THEN ... ELSE ... END.',
        solutionSql:
          "SELECT product_name, price, CASE WHEN price >= 10000 THEN 'Expensive' ELSE 'Standard' END AS tier FROM products;",
        orderMatters: false,
      },
      {
        id: 'm8-ex3',
        difficulty: 'hard',
        prompt: 'List each distinct job and a comma-separated list of employees in that job.',
        hint: 'Use GROUP_CONCAT(emp_name ORDER BY emp_name SEPARATOR \', \').',
        solutionSql:
          "SELECT job, GROUP_CONCAT(emp_name ORDER BY emp_name SEPARATOR ', ') AS staff FROM employees GROUP BY job ORDER BY job;",
        orderMatters: true,
      },
    ],
  },
  m9: {
    id: 'm9-constraints',
    moduleId: 'm9',
    chapterIndex: 8,
    title: 'Constraints and Keys',
    summary: 'NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY, CHECK, DEFAULT, candidate/alternate/composite/surrogate keys, and referential actions.',
    explanation: [
      'A superkey uniquely identifies a row; a candidate key is a minimal superkey. One candidate key is chosen as the PRIMARY KEY, and the others are alternate keys (enforced with UNIQUE).',
      'Foreign keys enforce parent-child referential integrity with ON DELETE/UPDATE actions: RESTRICT/NO ACTION, CASCADE, and SET NULL. MySQL InnoDB does not support SET DEFAULT as a referential action. CHECK constraints are enforced starting in MySQL 8.0.16.',
    ],
    howItWorks:
      'InnoDB enforces PRIMARY KEY and UNIQUE constraints via unique B-tree indexes. MySQL allows multiple NULL values inside a UNIQUE index, whereas PRIMARY KEY columns are always NOT NULL.',
    realWorldUse:
      'Use RESTRICT for financial/order records that must never vanish accidentally, CASCADE only for dependent child rows with no independent lifecycle, and name constraints explicitly for clean migrations.',
    syntax: `CONSTRAINT fk_orders_customer
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
  ON DELETE RESTRICT`,
    exampleSql: `SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = DATABASE()
ORDER BY TABLE_NAME, CONSTRAINT_TYPE;`,
    commonMistake: {
      badSql: `-- Assuming AUTO_INCREMENT prevents duplicate business emails
CREATE TABLE users (id INT PRIMARY KEY AUTO_INCREMENT, email VARCHAR(100));`,
      whyWrong: 'AUTO_INCREMENT only guarantees unique IDs; duplicate emails will still be accepted without a UNIQUE constraint.',
      fixedSql: `CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL UNIQUE
);`,
    },
    interviewQa: {
      question: 'What is the difference between a primary key and a unique key in MySQL?',
      answer:
        'A table can have only one PRIMARY KEY, its columns cannot contain NULL, and in InnoDB it defines the clustered index order. A table can have multiple UNIQUE keys, and in MySQL a UNIQUE index allows multiple NULL values.',
    },
    exercises: [
      {
        id: 'm9-ex1',
        difficulty: 'easy',
        prompt: 'List all constraints in the current database from INFORMATION_SCHEMA.TABLE_CONSTRAINTS.',
        hint: 'Filter WHERE TABLE_SCHEMA = DATABASE().',
        solutionSql:
          'SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = DATABASE();',
        orderMatters: false,
      },
      {
        id: 'm9-ex2',
        difficulty: 'medium',
        prompt: 'List only FOREIGN KEY constraints in the current database.',
        hint: "Add AND CONSTRAINT_TYPE = 'FOREIGN KEY'.",
        solutionSql:
          "SELECT TABLE_NAME, CONSTRAINT_NAME FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = DATABASE() AND CONSTRAINT_TYPE = 'FOREIGN KEY';",
        orderMatters: false,
      },
      {
        id: 'm9-ex3',
        difficulty: 'hard',
        prompt: 'Inspect the composite primary key columns of order_items.',
        hint: "Query INFORMATION_SCHEMA.KEY_COLUMN_USAGE where TABLE_NAME = 'order_items' AND CONSTRAINT_NAME = 'PRIMARY'.",
        solutionSql:
          "SELECT COLUMN_NAME, ORDINAL_POSITION FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'order_items' AND CONSTRAINT_NAME = 'PRIMARY' ORDER BY ORDINAL_POSITION;",
        orderMatters: true,
      },
    ],
  },
  m11: {
    id: 'm11-subqueries',
    moduleId: 'm11',
    chapterIndex: 10,
    title: 'Subqueries and Nested Queries',
    summary: 'Scalar, row, table, correlated, LATERAL derived tables, IN/NOT IN, EXISTS/NOT EXISTS, ANY/SOME, and ALL.',
    explanation: [
      'A scalar subquery returns one value; a table subquery returns rows and columns (often as a derived table in FROM). A correlated subquery references columns from the outer query.',
      'NOT EXISTS is safer than NOT IN when the subquery can return NULL: a single NULL inside NOT IN causes non-matching comparisons to evaluate to UNKNOWN, returning zero rows.',
    ],
    howItWorks:
      'MySQL 8 optimizes many IN/EXISTS subqueries into semi-joins or anti-joins. LATERAL derived tables (MySQL 8.0.14+) let a derived table reference columns from preceding FROM items.',
    realWorldUse:
      'Use EXISTS for presence checks without row multiplication, NOT EXISTS for anti-joins, and scalar subqueries for global thresholds like average salary.',
    syntax: `SELECT c.customer_id, c.customer_name
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);`,
    exampleSql: `SELECT emp_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;`,
    commonMistake: {
      badSql: `SELECT emp_name FROM employees
WHERE emp_id NOT IN (SELECT mgr_id FROM employees);`,
      whyWrong: 'mgr_id contains NULL (for KING), so NOT IN evaluates to UNKNOWN and returns zero rows.',
      fixedSql: `SELECT emp_name FROM employees e
WHERE NOT EXISTS (
  SELECT 1 FROM employees sub WHERE sub.mgr_id = e.emp_id
);`,
    },
    interviewQa: {
      question: 'Why is NOT EXISTS usually preferred over NOT IN for anti-joins?',
      answer:
        'If the subquery inside NOT IN returns even one NULL value, every non-matching comparison becomes UNKNOWN under three-valued logic, causing the outer query to return zero rows. NOT EXISTS checks strictly for the absence of a matching row and is immune to this NULL trap.',
    },
    exercises: [
      {
        id: 'm11-ex1',
        difficulty: 'easy',
        prompt: 'Find employees earning more than the overall average salary.',
        hint: 'Compare salary > (SELECT AVG(salary) FROM employees).',
        solutionSql: 'SELECT emp_name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);',
        orderMatters: false,
      },
      {
        id: 'm11-ex2',
        difficulty: 'medium',
        prompt: 'Find customers who have placed at least one order using EXISTS.',
        hint: 'Correlate o.customer_id = c.customer_id.',
        solutionSql:
          'SELECT c.customer_id, c.customer_name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);',
        orderMatters: false,
      },
      {
        id: 'm11-ex3',
        difficulty: 'hard',
        prompt: 'Find employees who are not anyone\'s manager using NOT EXISTS.',
        hint: 'Check NOT EXISTS (SELECT 1 FROM employees s WHERE s.mgr_id = e.emp_id).',
        solutionSql:
          'SELECT e.emp_id, e.emp_name FROM employees e WHERE NOT EXISTS (SELECT 1 FROM employees s WHERE s.mgr_id = e.emp_id);',
        orderMatters: false,
      },
    ],
  },
  m13: {
    id: 'm13-ctes',
    moduleId: 'm13',
    chapterIndex: 12,
    title: 'Common Table Expressions (CTEs)',
    summary: 'Non-recursive CTEs, chained multiple CTEs, recursive CTEs (anchor + recursive member), termination, and cycle protection.',
    explanation: [
      'A CTE (WITH name AS (...)) gives a readable name to an intermediate query scoped to a single SQL statement. Multiple CTEs can be chained with commas, each referencing earlier CTEs.',
      'A recursive CTE combines an anchor member (starting rows) and a recursive member (deriving the next level) via UNION ALL. Always include a depth/termination condition and guard against cycles in graph-like data.',
    ],
    howItWorks:
      'MySQL may merge a non-recursive CTE into the outer query or materialize it into an internal temporary table. cte_max_recursion_depth caps runaway recursion.',
    realWorldUse:
      'Use non-recursive CTEs to break complex multi-step reports into named stages, and recursive CTEs to generate date series or traverse org-chart hierarchies.',
    syntax: `WITH RECURSIVE nums AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 5
)
SELECT n FROM nums;`,
    exampleSql: `WITH dept_avg AS (
  SELECT department_id, ROUND(AVG(salary), 2) AS avg_sal
  FROM employees
  GROUP BY department_id
)
SELECT d.department_name, a.avg_sal
FROM dept_avg a
JOIN departments d ON d.department_id = a.department_id
ORDER BY a.avg_sal DESC;`,
    commonMistake: {
      badSql: `WITH RECURSIVE loop_cte AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM loop_cte
)
SELECT * FROM loop_cte;`,
      whyWrong: 'Without a WHERE termination condition, MySQL hits cte_max_recursion_depth and fails.',
      fixedSql: `WITH RECURSIVE loop_cte AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM loop_cte WHERE n < 10
)
SELECT * FROM loop_cte;`,
    },
    interviewQa: {
      question: 'What is the difference between a CTE and a temporary table?',
      answer:
        'A CTE exists only for the single statement it precedes and may be merged or materialized by the optimizer. A temporary table persists for the entire database session, can be referenced by multiple statements, and can have its own explicit indexes.',
    },
    exercises: [
      {
        id: 'm13-ex1',
        difficulty: 'easy',
        prompt: 'Use a recursive CTE to generate numbers 1 through 5.',
        hint: 'Anchor SELECT 1 AS n, recursive SELECT n + 1 FROM nums WHERE n < 5.',
        solutionSql: 'WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 5) SELECT n FROM nums;',
        orderMatters: true,
      },
      {
        id: 'm13-ex2',
        difficulty: 'medium',
        prompt: 'Use a CTE to compute employee count per department and filter departments with count > 3.',
        hint: 'Select from the CTE with WHERE cnt > 3.',
        solutionSql:
          'WITH dept_cnt AS (SELECT department_id, COUNT(*) AS cnt FROM employees GROUP BY department_id) SELECT department_id, cnt FROM dept_cnt WHERE cnt > 3;',
        orderMatters: false,
      },
      {
        id: 'm13-ex3',
        difficulty: 'hard',
        prompt: 'Use a CTE with DENSE_RANK to find the 2nd highest distinct employee salary.',
        hint: 'Rank salaries descending and filter WHERE rnk = 2.',
        solutionSql:
          'WITH r AS (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) SELECT DISTINCT salary FROM r WHERE rnk = 2;',
        orderMatters: false,
      },
    ],
  },
};
