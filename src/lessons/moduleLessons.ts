import type { LessonContent } from './types';

export interface RichModuleLesson extends LessonContent {
  moduleId: string;
  howItWorks: string;
  realWorldUse: string;
  interviewQa: {
    question: string;
    answer: string;
  };
}

export const MODULE_LESSONS: Record<string, RichModuleLesson> = {
  m1: {
    id: 'm1-foundations',
    moduleId: 'm1',
    chapterIndex: 0,
    title: 'Database and SQL Foundations',
    summary:
      'Relational databases, DBMS vs RDBMS, schemas, tuples, attributes, domains, keys, and how MySQL 8.x processes queries through InnoDB.',
    explanation: [
      'A database is an organized collection of information stored and accessed electronically. A DBMS is the software that defines, stores, secures, and retrieves that data. An RDBMS organizes data into relations (tables) linked through keys and protected by integrity constraints.',
      'In relational vocabulary, a relation is a table, a tuple is a row, an attribute is a column, and a domain is the set of valid values for a column. In MySQL, schema and database are effectively synonymous, while an instance is the running server and its current state.',
      'Entity integrity requires every primary key to be unique and non-NULL. Referential integrity ensures foreign keys reference an existing parent key (or NULL if permitted). Domain integrity is enforced through data types, NOT NULL, and CHECK constraints.',
    ],
    howItWorks:
      'A MySQL request passes through connection authentication, SQL parsing and name resolution, cost-based optimization, execution, and the storage engine. InnoDB manages row storage in clustered B-tree pages, indexes, row-level locking, MVCC, and crash recovery.',
    realWorldUse:
      'In an order platform, store customers, orders, and order_items as separate related tables instead of repeating customer addresses in every order row. This avoids update anomalies and supports concurrent transactions.',
    syntax: `CREATE DATABASE [IF NOT EXISTS] db_name
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE db_name;
SELECT DATABASE();`,
    exampleSql: `SELECT emp_id, emp_name, job, department_id
FROM employees
LIMIT 10;`,
    commonMistake: {
      badSql: `-- Treating a table as having guaranteed order
SELECT emp_id, emp_name FROM employees LIMIT 5;`,
      whyWrong:
        'A relational table has no guaranteed natural row order. Without ORDER BY, returned rows can change after updates, deletes, or index rebuilds.',
      fixedSql: `SELECT emp_id, emp_name
FROM employees
ORDER BY emp_id ASC
LIMIT 5;`,
    },
    interviewQa: {
      question: 'What is the difference between DBMS and RDBMS, and what does InnoDB manage?',
      answer:
        'A DBMS is any software that manages stored data, whereas an RDBMS specifically models data as tables (relations) connected by keys and enforced with integrity constraints. In MySQL, the server layer parses and optimizes SQL, while the InnoDB storage engine handles clustered row storage, B-tree indexes, locking, MVCC, and crash recovery.',
    },
    exercises: [
      {
        id: 'm1-ex1',
        difficulty: 'easy',
        prompt: 'Select emp_id, emp_name, and department_id from employees ordered by emp_id.',
        hint: 'Add ORDER BY emp_id ASC so the output order is deterministic.',
        solutionSql: 'SELECT emp_id, emp_name, department_id FROM employees ORDER BY emp_id ASC;',
        orderMatters: true,
      },
      {
        id: 'm1-ex2',
        difficulty: 'medium',
        prompt: 'Inspect the current database name using DATABASE().',
        hint: 'MySQL lets you run SELECT without a FROM clause for scalar functions.',
        solutionSql: 'SELECT DATABASE() AS current_db;',
        orderMatters: false,
      },
      {
        id: 'm1-ex3',
        difficulty: 'hard',
        prompt: 'List all departments ordered by department_id to verify the parent table keys.',
        hint: 'Select department_id, department_name, and location from departments.',
        solutionSql:
          'SELECT department_id, department_name, location FROM departments ORDER BY department_id;',
        orderMatters: true,
      },
    ],
  },
  m2: {
    id: 'm2-ddl-ops',
    moduleId: 'm2',
    chapterIndex: 1,
    title: 'Database and Table Operations',
    summary:
      'CREATE, ALTER, RENAME, TRUNCATE, DROP, table cloning (LIKE vs CTAS), temporary tables, and INFORMATION_SCHEMA metadata inspection.',
    explanation: [
      'CREATE defines a new database or table; ALTER modifies an existing definition without rebuilding from scratch when eligible; RENAME changes an object name; TRUNCATE clears all rows while keeping structure; DROP deletes both structure and data.',
      'CREATE TABLE new LIKE old copies the table structure and indexes with zero rows. CREATE TABLE new AS SELECT (CTAS) copies query output rows, but does not automatically copy all source constraints, defaults, or indexes.',
      'INFORMATION_SCHEMA exposes queryable metadata about tables, columns, constraints, and indexes, allowing schema audits and automated migration checks.',
    ],
    howItWorks:
      'MySQL DDL statements generally cause implicit commits and acquire metadata locks. Depending on the change and MySQL 8.x version, ALTER TABLE uses INSTANT, INPLACE, or COPY algorithms. Long-running transactions hold metadata locks and can block DDL.',
    realWorldUse:
      'Stage a new NOT NULL column safely by adding it nullable first, backfilling existing rows in batches, validating values, and finally altering it to NOT NULL inside a controlled migration.',
    syntax: `ALTER TABLE table_name ADD COLUMN col_name data_type;
ALTER TABLE table_name RENAME COLUMN old_name TO new_name;
ALTER TABLE table_name DROP COLUMN col_name;
SELECT TABLE_NAME, ENGINE FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE();`,
    exampleSql: `SELECT TABLE_NAME, TABLE_ROWS
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = DATABASE()
ORDER BY TABLE_NAME;`,
    commonMistake: {
      badSql: `-- Expecting ROLLBACK to undo DROP or TRUNCATE
START TRANSACTION;
TRUNCATE TABLE employees;
ROLLBACK;`,
      whyWrong:
        'In MySQL, TRUNCATE, DROP, and ALTER TABLE cause an implicit commit. Running ROLLBACK afterward will not restore the removed rows or table.',
      fixedSql: `START TRANSACTION;
DELETE FROM employees WHERE emp_id = 9999;
ROLLBACK;`,
    },
    interviewQa: {
      question: 'How do DELETE, TRUNCATE, and DROP differ in MySQL?',
      answer:
        'DELETE is DML that removes rows matching a WHERE predicate and can be rolled back in InnoDB. TRUNCATE removes every row as a DDL-like operation, usually resets AUTO_INCREMENT, and causes an implicit commit. DROP removes both the table definition and all its data permanently.',
    },
    exercises: [
      {
        id: 'm2-ex1',
        difficulty: 'easy',
        prompt: 'List all table names in the current database from INFORMATION_SCHEMA.TABLES.',
        hint: 'Filter WHERE TABLE_SCHEMA = DATABASE().',
        solutionSql:
          'SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME;',
        orderMatters: true,
      },
      {
        id: 'm2-ex2',
        difficulty: 'medium',
        prompt: 'Inspect column names and data types of the employees table via INFORMATION_SCHEMA.COLUMNS.',
        hint: "Filter TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'employees'.",
        solutionSql:
          "SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'employees' ORDER BY ORDINAL_POSITION;",
        orderMatters: true,
      },
      {
        id: 'm2-ex3',
        difficulty: 'hard',
        prompt: 'Show the index metadata for the orders table using INFORMATION_SCHEMA.STATISTICS.',
        hint: 'Select INDEX_NAME, COLUMN_NAME, and NON_UNIQUE ordered by SEQ_IN_INDEX.',
        solutionSql:
          "SELECT INDEX_NAME, COLUMN_NAME, NON_UNIQUE FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' ORDER BY INDEX_NAME, SEQ_IN_INDEX;",
        orderMatters: true,
      },
    ],
  },
  m3: {
    id: 'm3-data-types',
    moduleId: 'm3',
    chapterIndex: 2,
    title: 'SQL Data Types',
    summary:
      'Integer ranges, exact DECIMAL vs approximate FLOAT/DOUBLE, CHAR/VARCHAR/TEXT, utf8mb4 collations, DATE/DATETIME/TIMESTAMP, ENUM/SET, JSON, and spatial types.',
    explanation: [
      'MySQL integers are TINYINT (-128..127), SMALLINT (-32,768..32,767), MEDIUMINT (-8,388,608..8,388,607), INT (-2,147,483,648..2,147,483,647), and BIGINT (-9.22e18..9.22e18). Adding UNSIGNED removes negative values and doubles the positive ceiling.',
      'DECIMAL(M,D) stores exact base-10 digits (M total digits, D after the decimal point), making it essential for money, prices, and tax. FLOAT and DOUBLE use binary floating-point approximation and can introduce tiny rounding discrepancies.',
      'A character set (such as utf8mb4) defines which characters can be stored; a collation (such as utf8mb4_0900_ai_ci) defines how strings are compared and sorted. DATETIME stores a literal wall-clock value; TIMESTAMP converts between UTC and the session time zone.',
    ],
    howItWorks:
      'InnoDB stores fixed-width representations for integers and exact packed binary digits for DECIMAL. VARCHAR stores content plus length bytes based on the character set, so LENGTH() measures bytes while CHAR_LENGTH() measures characters.',
    realWorldUse:
      'Store invoice amounts in DECIMAL(12,2), event instants in UTC TIMESTAMP, birthdays in DATE, fixed 2-letter ISO codes in CHAR(2), customer names in VARCHAR(100), and flexible webhook payloads in JSON.',
    syntax: `DECIMAL(precision, scale)
CHAR(n) | VARCHAR(n) | TEXT
DATE | TIME | DATETIME[(fsp)] | TIMESTAMP[(fsp)]
JSON | POINT | POLYGON`,
    exampleSql: `SELECT emp_name,
       salary,
       ROUND(salary * 0.18, 2) AS gst_amount,
       CHAR_LENGTH(emp_name) AS char_len,
       LENGTH(emp_name) AS byte_len
FROM employees
LIMIT 8;`,
    commonMistake: {
      badSql: `-- Storing money in FLOAT
CREATE TABLE bad_invoices (id INT PRIMARY KEY, amount FLOAT);`,
      whyWrong:
        'Binary floating-point cannot represent many base-10 fractions (like 0.10 or 0.20) exactly. Equality checks and sums can drift by fractions of a cent.',
      fixedSql: `CREATE TABLE good_invoices (
  id INT PRIMARY KEY,
  amount DECIMAL(12,2) NOT NULL
);`,
    },
    interviewQa: {
      question: 'Why should currency be stored in DECIMAL instead of FLOAT, and how does DATETIME differ from TIMESTAMP?',
      answer:
        'DECIMAL stores exact base-10 digits within its declared precision and scale, avoiding binary floating-point rounding errors on sums and comparisons. DATETIME stores a literal date and time without automatic time-zone conversion, whereas TIMESTAMP stores UTC internally and converts to/from the session time zone on read and write.',
    },
    exercises: [
      {
        id: 'm3-ex1',
        difficulty: 'easy',
        prompt: 'Show product_name, price, and price with 18% tax rounded to 2 decimals as taxed_price.',
        hint: 'Use ROUND(price * 1.18, 2) AS taxed_price.',
        solutionSql: 'SELECT product_name, price, ROUND(price * 1.18, 2) AS taxed_price FROM products;',
        orderMatters: false,
      },
      {
        id: 'm3-ex2',
        difficulty: 'medium',
        prompt: 'Compare CHAR_LENGTH and LENGTH for every customer_name in customers.',
        hint: 'Select customer_name, CHAR_LENGTH(customer_name), and LENGTH(customer_name).',
        solutionSql:
          'SELECT customer_name, CHAR_LENGTH(customer_name) AS chars, LENGTH(customer_name) AS bytes FROM customers;',
        orderMatters: false,
      },
      {
        id: 'm3-ex3',
        difficulty: 'hard',
        prompt: 'Show each order_id and the number of days since order_date relative to 2025-12-31.',
        hint: "Use DATEDIFF('2025-12-31', order_date).",
        solutionSql:
          "SELECT order_id, order_date, DATEDIFF('2025-12-31', order_date) AS days_elapsed FROM orders ORDER BY order_id;",
        orderMatters: true,
      },
    ],
  },
  m6: {
    id: 'm6-select',
    moduleId: 'm6',
    chapterIndex: 5,
    title: 'SELECT Fundamentals',
    summary:
      'Projection, column and table aliases, expressions, DISTINCT across full rows, NULL semantics, derived tables, and logical processing order.',
    explanation: [
      'A SELECT query describes the shape of the result set. Projection picks specific columns or calculated expressions, while aliases (AS) label those outputs for the current query without renaming the underlying table column.',
      'DISTINCT removes duplicate combinations across the entire SELECT list, not just the first column. A derived table is a SELECT placed inside the FROM clause and must always be given an alias in MySQL.',
      'Even though you write SELECT first, MySQL processes clauses conceptually in logical order: FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, and LIMIT. That is why a SELECT alias cannot normally be used inside WHERE.',
    ],
    howItWorks:
      'MySQL resolves table references and aliases, evaluates WHERE predicates using three-valued logic (TRUE, FALSE, UNKNOWN), computes projection expressions, and optionally merges or materializes derived tables depending on optimizer cost.',
    realWorldUse:
      'Always use explicit column lists in API queries instead of SELECT * so schema migrations do not break downstream consumers or transfer unnecessary bytes over the network.',
    syntax: `SELECT [DISTINCT] expression [AS alias], ...
FROM table_name [AS t]
WHERE condition
ORDER BY column_or_alias [ASC | DESC]
LIMIT n;`,
    exampleSql: `SELECT DISTINCT job, department_id
FROM employees
ORDER BY department_id ASC, job ASC;`,
    commonMistake: {
      badSql: `-- Referencing a SELECT alias inside WHERE
SELECT emp_name, salary * 12 AS annual_sal
FROM employees
WHERE annual_sal > 30000;`,
      whyWrong:
        'WHERE is logically evaluated before SELECT expressions are named, so annual_sal does not exist yet when WHERE runs.',
      fixedSql: `SELECT emp_name, salary * 12 AS annual_sal
FROM employees
WHERE salary * 12 > 30000;`,
    },
    interviewQa: {
      question: 'Why can a SELECT alias be used in ORDER BY but not in WHERE?',
      answer:
        'In SQL logical query processing, FROM and WHERE run before the SELECT list computes and names aliases. ORDER BY runs after SELECT, so the alias is already available for sorting. To filter by a computed alias, repeat the expression in WHERE or wrap the query in a derived table or CTE.',
    },
    exercises: [
      {
        id: 'm6-ex1',
        difficulty: 'easy',
        prompt: 'Select emp_id, emp_name, and salary from employees.',
        hint: 'List the three columns separated by commas after SELECT.',
        solutionSql: 'SELECT emp_id, emp_name, salary FROM employees;',
        orderMatters: false,
      },
      {
        id: 'm6-ex2',
        difficulty: 'medium',
        prompt: 'Return every unique combination of job and department_id from employees.',
        hint: 'Put DISTINCT immediately after SELECT.',
        solutionSql: 'SELECT DISTINCT job, department_id FROM employees;',
        orderMatters: false,
      },
      {
        id: 'm6-ex3',
        difficulty: 'hard',
        prompt:
          'Show emp_name and annual salary (salary * 12) as annual_salary, sorted highest to lowest.',
        hint: 'Use salary * 12 AS annual_salary and ORDER BY annual_salary DESC.',
        solutionSql:
          'SELECT emp_name, salary * 12 AS annual_salary FROM employees ORDER BY annual_salary DESC;',
        orderMatters: true,
      },
    ],
  },
  m10: {
    id: 'm10-joins',
    moduleId: 'm10',
    chapterIndex: 9,
    title: 'Relationships and Joins',
    summary:
      'One-to-one, one-to-many, many-to-many, INNER/LEFT/RIGHT/CROSS/SELF joins, anti-joins, row multiplication, and FULL OUTER JOIN emulation.',
    explanation: [
      'INNER JOIN keeps only row pairs matching the ON condition. LEFT JOIN keeps every row from the left table and fills unmatched right-side columns with NULL. CROSS JOIN forms a Cartesian product, and SELF JOIN connects a table to itself using two aliases.',
      'MySQL does not have a native FULL OUTER JOIN keyword. You can emulate it with a LEFT JOIN combined via UNION ALL with a reversed LEFT JOIN filtered to unmatched right-side rows (WHERE left_key IS NULL).',
      'Always track join cardinality: joining two independent one-to-many child tables to the same parent multiplies rows and inflates SUM/COUNT aggregates. Pre-aggregate each child first when combining independent summaries.',
    ],
    howItWorks:
      'The MySQL 8 optimizer selects join order and access paths using nested-loop or hash join algorithms based on indexes, table statistics, and estimated cardinalities.',
    realWorldUse:
      'Use LEFT JOIN to keep all customers visible even if they have zero orders. Put optional-side filters inside ON rather than WHERE when unmatched left rows must remain in the report.',
    syntax: `SELECT c.customer_name, o.order_id, o.order_status
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id AND o.order_status = 'Delivered';`,
    exampleSql: `SELECT e.emp_name AS employee, m.emp_name AS manager
FROM employees e
LEFT JOIN employees m ON e.mgr_id = m.emp_id
ORDER BY e.emp_id;`,
    commonMistake: {
      badSql: `-- Putting a right-table filter in WHERE after LEFT JOIN
SELECT c.customer_name, o.order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_status = 'Delivered';`,
      whyWrong:
        'Unmatched customers have NULL for o.order_status, so WHERE removes them and silently turns the LEFT JOIN into an INNER JOIN.',
      fixedSql: `SELECT c.customer_name, o.order_id
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.customer_id
 AND o.order_status = 'Delivered';`,
    },
    interviewQa: {
      question: 'Why can placing a right-table condition in WHERE break a LEFT JOIN?',
      answer:
        'In a LEFT JOIN, rows from the left table without a match receive NULL for all right-table columns. A WHERE filter executes after the join and discards rows where the right-table predicate evaluates to UNKNOWN/FALSE, eliminating those NULL-extended rows. Move the match condition into the ON clause to preserve unmatched left rows.',
    },
    exercises: [
      {
        id: 'm10-ex1',
        difficulty: 'easy',
        prompt: 'List each employee name with their department name using INNER JOIN.',
        hint: 'Join employees e to departments d ON e.department_id = d.department_id.',
        solutionSql:
          'SELECT e.emp_name, d.department_name FROM employees e INNER JOIN departments d ON e.department_id = d.department_id;',
        orderMatters: false,
      },
      {
        id: 'm10-ex2',
        difficulty: 'medium',
        prompt: 'List every employee and their manager name using a self LEFT JOIN.',
        hint: 'Join employees e LEFT JOIN employees m ON e.mgr_id = m.emp_id.',
        solutionSql:
          'SELECT e.emp_name AS employee, m.emp_name AS manager FROM employees e LEFT JOIN employees m ON e.mgr_id = m.emp_id;',
        orderMatters: false,
      },
      {
        id: 'm10-ex3',
        difficulty: 'hard',
        prompt: 'Find employees who earn more than their manager.',
        hint: 'Use a self-join and add WHERE e.salary > m.salary.',
        solutionSql:
          'SELECT e.emp_name, e.salary, m.emp_name AS manager_name, m.salary AS manager_salary FROM employees e JOIN employees m ON e.mgr_id = m.emp_id WHERE e.salary > m.salary;',
        orderMatters: false,
      },
    ],
  },
  m14: {
    id: 'm14-window-functions',
    moduleId: 'm14',
    chapterIndex: 13,
    title: 'Window Functions',
    summary:
      'OVER(), PARTITION BY, ORDER BY, ROW_NUMBER, RANK, DENSE_RANK, NTILE, LAG/LEAD, FIRST_VALUE/LAST_VALUE, and explicit ROWS/RANGE frames.',
    explanation: [
      'A window function computes a value across a set of related rows without collapsing individual rows like GROUP BY does. OVER() defines the window: PARTITION BY splits rows into independent groups, and ORDER BY sequences rows inside each partition.',
      'ROW_NUMBER() assigns a unique sequence number per row. RANK() assigns equal ranks to ties and leaves gaps afterward. DENSE_RANK() assigns equal ranks to ties with no gaps. LAG() and LEAD() inspect prior or following rows without a self-join.',
      'Frame clauses define which rows contribute to the calculation. ROWS counts physical rows relative to the current row; RANGE includes logical peer values. Always add an explicit full frame (ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) when using LAST_VALUE().',
    ],
    howItWorks:
      'MySQL partitions and sorts input rows per window definition, computes the window expression per row using the active frame, and attaches the result to each original row before any outer ORDER BY.',
    realWorldUse:
      'Use ROW_NUMBER() with a unique tie-breaker for latest-order-per-customer queries, DENSE_RANK() for top-N salaries including ties, and SUM() OVER (ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) for running totals.',
    syntax: `function_name(...) OVER (
  PARTITION BY group_col
  ORDER BY sort_col
  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
)`,
    exampleSql: `SELECT emp_name,
       department_id,
       salary,
       DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank
FROM employees
ORDER BY department_id, dept_rank, emp_name;`,
    commonMistake: {
      badSql: `-- Filtering a window function directly inside WHERE
SELECT emp_name,
       RANK() OVER (ORDER BY salary DESC) AS r
FROM employees
WHERE r <= 3;`,
      whyWrong:
        'Window functions are evaluated after WHERE. To filter on a window result, wrap the query inside a CTE or derived table.',
      fixedSql: `WITH ranked AS (
  SELECT emp_name, salary, RANK() OVER (ORDER BY salary DESC) AS r
  FROM employees
)
SELECT emp_name, salary, r
FROM ranked
WHERE r <= 3;`,
    },
    interviewQa: {
      question: 'How do ROW_NUMBER(), RANK(), and DENSE_RANK() differ when salaries tie?',
      answer:
        'Given salaries 3000, 3000, 2000: ROW_NUMBER() returns 1, 2, 3 (breaking ties arbitrarily unless you add a unique tie-breaker). RANK() returns 1, 1, 3 (leaves a gap after the tie). DENSE_RANK() returns 1, 1, 2 (consecutive ranks with no gaps).',
    },
    exercises: [
      {
        id: 'm14-ex1',
        difficulty: 'easy',
        prompt: 'Assign each employee a row number ordered by salary descending.',
        hint: 'Use ROW_NUMBER() OVER (ORDER BY salary DESC, emp_id ASC).',
        solutionSql:
          'SELECT emp_id, emp_name, salary, ROW_NUMBER() OVER (ORDER BY salary DESC, emp_id ASC) AS rn FROM employees;',
        orderMatters: true,
      },
      {
        id: 'm14-ex2',
        difficulty: 'medium',
        prompt: 'Rank employees within each department using DENSE_RANK() by salary descending.',
        hint: 'Add PARTITION BY department_id inside OVER().',
        solutionSql:
          'SELECT emp_name, department_id, salary, DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk FROM employees ORDER BY department_id, rnk, emp_name;',
        orderMatters: true,
      },
      {
        id: 'm14-ex3',
        difficulty: 'hard',
        prompt: 'Find the running total of employee salaries ordered by emp_id.',
        hint: 'Use SUM(salary) OVER (ORDER BY emp_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
        solutionSql:
          'SELECT emp_id, emp_name, salary, SUM(salary) OVER (ORDER BY emp_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total FROM employees ORDER BY emp_id;',
        orderMatters: true,
      },
    ],
  },
};
