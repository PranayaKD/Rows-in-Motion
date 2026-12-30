# Rows in Motion — Curriculum

Original MySQL curriculum ordered from zero to professional level. Source PDFs are used only to map topics, ordering, difficulty, and common mistakes. No text, diagrams, or problems are copied.

---

## Source PDFs Inventory

| # | File | Pages | Readable (Text Layer) | Primary Dialect / Notes |
|---|---|---|---|---|
| 1 | `Sql Practice set .pdf` | 45 | Yes | Generic SQL ("Zero to Advance", Day-by-Day practice). References external Excel sheets. |
| 2 | `The Complete SQL Handbook for Beginners and Practitioners.pdf` | 119 | No (scanned/image) | Needs OCR or manual review if used. |
| 3 | `30DaySQL For Data Engineering.pdf` | 30 | No (scanned/image) | Needs OCR or manual review if used. |
| 4 | `70 ADVANCED SQL INTERVIEW QUESTIONS.pdf` | 20 | No (scanned/image) | Needs OCR or manual review if used. |
| 5 | `American Express DA Interview Questions.pdf` | 15 | Yes | MySQL/PostgreSQL mix (uses `LIMIT ... OFFSET ...` and generic SQL). |
| 6 | `Best SQL Interview Prep Guide.pdf` | 68 | Yes | Generic SQL + SQL Server terms (`NVL`, clustered/non-clustered index). |
| 7 | `Most Asked SQL Interview Questions at MAANG Companies.pdf` | 33 | No (scanned/image) | Needs OCR or manual review if used. |
| 8 | `SQL CheatSheet.pdf` | 4 | Yes | PostgreSQL/Oracle heavy (`DATE_TRUNC`, `AGE`, `GENERATE_SERIES`, `jsonb_path_query`, `CONNECT BY PRIOR`). |
| 9 | `sql imp question 2.pdf` | 12 | Yes | MySQL-style (`"M"` double-quoted strings, `LIMIT 1`). |
| 10 | `SQL IMPORTANT QUESTION.pdf` | 107 | Yes | LeetCode-style database problems index + solutions (107 pages). |
| 11 | `SQL Interview Questions.pdf` | 25 | Yes (page 1 scanned) | Conceptual Q&A (PK, FK, Unique, etc.). |
| 12 | `SQL NOTES 3.pdf` | 48 | Yes | Theory Q&A with SQL Server bias (`#`/`##` temp tables, single-NULL `UNIQUE`, clustered index IDs). |
| 13 | `SQL Notes.pdf` | 79 | Yes | SQL Server tutorial (Hans-Petter Halvorsen: `SSMS`, `IDENTITY`, `TOP`, `@@IDENTITY`). |
| 14 | `SQL QUESTION 4.pdf` | 6 | Yes | Scenario-based Q&A with SQL Server syntax (`DATEADD`, `GETDATE()`, `CAST(... AS TIME)`). |
| 15 | `SQL SOLVED IMPORTANT QUERIES .pdf` | 19 | Yes | Oracle dialect (`NUMBER(6,0)`, `VARCHAR2`, unaliased derived table in `FROM`). |

---

## Duplicates, Errors & Non-MySQL Syntax Found

### Duplicates across PDFs
- **Basic theory Q&A overlap**: `Best SQL Interview Prep Guide.pdf`, `SQL Interview Questions.pdf`, and `SQL NOTES 3.pdf` all repeat the same beginner definitions (SQL, database, PK vs FK vs UNIQUE, DELETE/TRUNCATE/DROP, WHERE vs HAVING, joins, normalization).
- **Classic interview problems**: Second/Nth highest salary, duplicate rows, employees earning more than their manager, and `ROW_NUMBER`/`RANK`/`DENSE_RANK` appear in at least 4 sources (`American Express DA Interview Questions.pdf`, `Best SQL Interview Prep Guide.pdf`, `SQL IMPORTANT QUESTION.pdf`, `SQL QUESTION 4.pdf`).

### Non-MySQL Syntax & Errors to Correct
| Source | Issue | MySQL 8.0 Equivalent / Correction |
|---|---|---|
| `SQL CheatSheet.pdf` | `DATE_TRUNC`, `AGE`, `GENERATE_SERIES`, `jsonb_path_query`, `to_tsvector`, `INTERVAL '30 days'` | Use `DATE_FORMAT`, `TIMESTAMPDIFF`, recursive CTEs, `JSON_EXTRACT`/`->>`, `MATCH ... AGAINST`, `INTERVAL 30 DAY`. |
| `SQL CheatSheet.pdf` | `CONNECT BY PRIOR` (Oracle) and `/*+ INDEX(...) */` | Use `WITH RECURSIVE` CTEs and MySQL optimizer hints. |
| `SQL CheatSheet.pdf` (p. 4) | Column aliased `rolling_avg` computes `SUM(amount)` instead of `AVG(amount)`. | Fix to `AVG(amount)`. |
| `SQL Notes.pdf` | `IDENTITY`, `SELECT TOP n`, `@@IDENTITY`, `NOCOUNT ON/OFF` | Use `AUTO_INCREMENT`, `LIMIT n`, `LAST_INSERT_ID()`. |
| `SQL NOTES 3.pdf` | Claims `UNIQUE` allows only one `NULL`; uses `#`/`##` temp tables. | In MySQL, `UNIQUE` allows multiple `NULL`s; use `CREATE TEMPORARY TABLE`. |
| `sql imp question 2.pdf` | Double quotes for string literals (`"M"`, `"c%"`, `"NKA"`). | Use single quotes (`'M'`, `'c%'`, `'NKA'`) for `ANSI_QUOTES` compatibility. |
| `sql imp question 2.pdf` (Q13) | `SELECT patient_id, COUNT(admission_date) ... WHERE patient_id = 579` without `GROUP BY`. | Fails under MySQL `ONLY_FULL_GROUP_BY`; add `GROUP BY patient_id`. |
| `SQL QUESTION 4.pdf` | `DATEADD(quarter, -1, GETDATE())` (SQL Server). | Use `DATE_SUB(CURDATE(), INTERVAL 3 MONTH)`. |
| `SQL SOLVED IMPORTANT QUERIES .pdf` | Oracle `NUMBER`, `VARCHAR2`; derived table without alias (`FROM (SELECT ...) WHERE ...`). | Use `INT`/`DECIMAL`, `VARCHAR`, and always alias derived tables (`AS t`). |
| `Best SQL Interview Prep Guide.pdf` | References `NVL()`. | Use `IFNULL()` or `COALESCE()`. |

### Unreadable Files
- `The Complete SQL Handbook for Beginners and Practitioners.pdf` (119 pp., image-only)
- `30DaySQL For Data Engineering.pdf` (30 pp., image-only)
- `70 ADVANCED SQL INTERVIEW QUESTIONS.pdf` (20 pp., image-only)
- `Most Asked SQL Interview Questions at MAANG Companies.pdf` (33 pp., image-only)

### Gaps in Source Materials
- Very little coverage of **MySQL-specific storage engines (InnoDB)**, **EXPLAIN / query execution plans**, **character sets & collations**, **strict SQL modes (`ONLY_FULL_GROUP_BY`)**, **composite index leftmost-prefix rule**, **locking/isolation levels**, and **JSON functions in MySQL 8**. These will be authored directly for the professional chapters.

---

## Chapter Map (Chapter > Topic > Subtopic > Types)

### Chapter 1: Basics & SELECT
- **Introduction**
  - Relational databases, tables, rows, columns (`SQL Interview Questions.pdf`, `Sql Practice set .pdf`)
  - SQL vs MySQL, command categories: DDL, DML, DQL, DCL, TCL (`Best SQL Interview Prep Guide.pdf`)
- **Querying Data (`SELECT`)**
  - Projection: `SELECT *`, specific columns (`d1.sql`, `select_practise.sql`)
  - Deduplication: `DISTINCT` (single column, multi-column combinations) (`distinct.sql`, `select_practise.sql`)
  - Aliases: column aliases (`AS`), table aliases (`select_practise.sql`, `practise.sql`)
  - Expressions & calculated columns: arithmetic, precedence (`expression and basic.sql`, `select_practise.sql`)
- **Filtering & Sorting**
  - `WHERE` comparisons, `AND`, `OR`, `NOT`, `IN`, `BETWEEN`, `LIKE` (`Sql Practice set .pdf`, `sql imp question 2.pdf`)
  - `NULL` checks: `IS NULL`, `IS NOT NULL` (`sql imp question 2.pdf`)
  - `ORDER BY` (`ASC`, `DESC`, multi-column), `LIMIT` and `OFFSET` (`American Express DA Interview Questions.pdf`)

### Chapter 2: Data Types, DDL, DML, Constraints & Keys
- **MySQL Data Types**
  - Numeric (`INT`, `BIGINT`, `DECIMAL`), string (`CHAR`, `VARCHAR`, `ENUM`), date/time (`DATE`, `DATETIME`, `TIMESTAMP`) (`Best SQL Interview Prep Guide.pdf`, `employee.csv`)
- **DDL (Schema Definition)**
  - `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `TRUNCATE TABLE`, `AUTO_INCREMENT` (`Best SQL Interview Prep Guide.pdf`, `SQL Notes.pdf`)
- **DML (Data Manipulation)**
  - `INSERT`, `UPDATE`, `DELETE` vs `TRUNCATE` vs `DROP` (`Best SQL Interview Prep Guide.pdf`, `sql imp question 2.pdf`)
- **Constraints & Keys**
  - `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `DEFAULT`, `CHECK` (`SQL Interview Questions.pdf`, `sql_practise.sql`)
  - Referential actions (`ON DELETE SET NULL`, `CASCADE`) (`sql_practise.sql`)

### Chapter 3: Functions & Conditional Logic
- **String Functions**
  - `CONCAT`, `UPPER`, `LOWER`, `LENGTH`, `SUBSTRING`, `TRIM` (`expression and basic.sql`, `expression.sql`)
- **Date & Numeric Functions**
  - `CURDATE`, `DATE_SUB`, `TIMESTAMPDIFF`, `YEAR`, `ROUND` (`SQL QUESTION 4.pdf`, `Best SQL Interview Prep Guide.pdf`)
- **NULL Handling & Conditionals**
  - `IFNULL`, `COALESCE`, `CASE WHEN ... THEN ... ELSE ... END` (`expression and basic.sql`, `Best SQL Interview Prep Guide.pdf`)

### Chapter 4: Aggregates & GROUP BY
- **Aggregate Functions**
  - `COUNT(*)`, `COUNT(col)`, `COUNT(DISTINCT col)`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP_CONCAT` (`expression and basic.sql`, `sql imp question 2.pdf`)
- **Grouping & Group Filtering**
  - `GROUP BY` (single & multi-column), `HAVING` vs `WHERE`, `ONLY_FULL_GROUP_BY` (`American Express DA Interview Questions.pdf`)
  - Finding duplicate rows (`GROUP BY ... HAVING COUNT(*) > 1`) (`American Express DA Interview Questions.pdf`)

### Chapter 5: Joins
- **Core Joins**
  - `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN`, `CROSS JOIN`, `FULL OUTER JOIN` emulation via `UNION` (`American Express DA Interview Questions.pdf`, `Best SQL Interview Prep Guide.pdf`)
- **Advanced Join Patterns**
  - Self-join (employee-manager hierarchy) (`American Express DA Interview Questions.pdf`, `sql_practise.sql`)
  - Multi-table joins (`customers` > `orders` > `order_items` > `products`) (`tabels.sql`)
  - Anti-join (`LEFT JOIN ... WHERE right.id IS NULL`) (`SQL QUESTION 4.pdf`)

### Chapter 6: Subqueries, Set Operations & CTEs
- **Subqueries**
  - Scalar, row, table (derived table with alias), correlated subqueries (`Best SQL Interview Prep Guide.pdf`, `SQL SOLVED IMPORTANT QUERIES .pdf`)
  - `IN` vs `EXISTS` (`Best SQL Interview Prep Guide.pdf`)
- **Set Operations**
  - `UNION` vs `UNION ALL` (column count/type rules) (`Best SQL Interview Prep Guide.pdf`)
- **Common Table Expressions (CTEs)**
  - Non-recursive `WITH`, chained CTEs, `WITH RECURSIVE` (`Best SQL Interview Prep Guide.pdf`, `SQL CheatSheet.pdf`)

### Chapter 7: Window Functions
- **Ranking**
  - `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()` (`American Express DA Interview Questions.pdf`, `Best SQL Interview Prep Guide.pdf`)
- **Offset & Value Functions**
  - `LAG()`, `LEAD()`, `FIRST_VALUE()`, `LAST_VALUE()` (`SQL IMPORTANT QUESTION.pdf`)
- **Frames & Running Calculations**
  - `OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN ...)`: running totals, rolling averages (`SQL QUESTION 4.pdf`, `SQL CheatSheet.pdf`)

### Chapter 8: Views, Indexes, EXPLAIN, Transactions & Normalisation
- **Views & Temporary Tables**
  - `CREATE VIEW`, views vs tables, `CREATE TEMPORARY TABLE` vs CTE (`Best SQL Interview Prep Guide.pdf`, `SQL NOTES 3.pdf`)
- **Indexes & Query Plans**
  - B-tree indexes, composite leftmost-prefix rule, InnoDB clustered vs secondary index, `EXPLAIN` (`Best SQL Interview Prep Guide.pdf`, `SQL NOTES 3.pdf`, *gap filled*)
- **Transactions & Concurrency**
  - ACID properties, `START TRANSACTION`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, isolation levels (`Best SQL Interview Prep Guide.pdf`, *gap filled*)
- **Normalisation**
  - 1NF, 2NF, 3NF, denormalisation using `order_details_bad`, `employee_project_bad`, `student_courses` (`sql_practise.sql`, `Best SQL Interview Prep Guide.pdf`)

### Chapter 9: Stored Procedures & Triggers
- **Stored Routines**
  - `CREATE PROCEDURE`, parameters (`IN`/`OUT`/`INOUT`), procedures vs functions (`Best SQL Interview Prep Guide.pdf`)
- **Triggers & Cursors**
  - `BEFORE`/`AFTER` `INSERT`/`UPDATE`/`DELETE` triggers, cursors overview (`Best SQL Interview Prep Guide.pdf`)

### Chapter 10: Interview Problems
- **Classic Analytical Patterns**
  - Nth highest salary (LIMIT/OFFSET, subquery, `DENSE_RANK`) (`American Express DA Interview Questions.pdf`, `SQL IMPORTANT QUESTION.pdf`)
  - Employees earning more than their manager (`American Express DA Interview Questions.pdf`)
  - Deduplication with `ROW_NUMBER()` (`SQL SOLVED IMPORTANT QUERIES .pdf`)
  - Top-N per group, gap detection, consecutive rows, rolling 7-day metrics (`SQL QUESTION 4.pdf`, `SQL IMPORTANT QUESTION.pdf`)
