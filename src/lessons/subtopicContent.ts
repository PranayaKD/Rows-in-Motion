export interface SubtopicContent {
  id: string;
  title: string;
  summary: string;
  concept: string;
  howItWorks: string;
  syntax: string;
  exampleSql: string;
  commonMistake: string;
}

export const SUBTOPIC_CONTENT: Record<string, SubtopicContent> = {
  // Module 1: Introduction to Databases and SQL
  '1.1': {
    id: '1.1',
    title: 'Database fundamentals',
    summary: 'Tables (relations), rows (tuples), columns (attributes), domains, and keys.',
    concept: 'A relational database stores data in tables. Each table represents one subject such as customers or orders, each row is one record, and each column is an attribute with a defined domain.',
    howItWorks: 'MySQL stores table definitions in its data dictionary and stores row data through a storage engine such as InnoDB.',
    syntax: 'CREATE TABLE table_name (\n  id BIGINT PRIMARY KEY,\n  name VARCHAR(50) NOT NULL\n);',
    exampleSql: 'SELECT customer_id, first_name, city FROM customers LIMIT 8;',
    commonMistake: 'Do not store multiple unrelated values in one comma-separated text column when they need independent filtering or joins.',
  },
  '1.2': {
    id: '1.2',
    title: 'SQL introduction',
    summary: 'Declarative querying: say what result you want, not how to loop over rows.',
    concept: 'SQL is declarative: you describe the desired result set using SELECT, WHERE, JOIN, and GROUP BY, while the MySQL optimizer picks the execution plan.',
    howItWorks: 'Conceptually, WHERE corresponds to relational selection and the SELECT list corresponds to projection.',
    syntax: 'SELECT column_list\nFROM table_name\nWHERE condition;',
    exampleSql: 'SELECT first_name, city FROM customers WHERE country = \'India\';',
    commonMistake: 'Do not assume written SQL order (SELECT first) is the physical execution order.',
  },
  '1.3': {
    id: '1.3',
    title: 'Database systems',
    summary: 'DBMS vs RDBMS, schemas, and instances.',
    concept: 'A DBMS manages storing and retrieving data. An RDBMS organizes data into relations linked by keys with integrity constraints. In MySQL, schema and database are effectively synonymous.',
    howItWorks: 'An instance is the running MySQL server process and its memory/state, hosting one or more schemas.',
    syntax: 'SELECT DATABASE();\nSHOW DATABASES;',
    exampleSql: 'SELECT DATABASE() AS current_schema;',
    commonMistake: 'Do not confuse a database (schema container) with an individual table inside it.',
  },
  '1.4': {
    id: '1.4',
    title: 'MySQL environment',
    summary: 'How MySQL parses, optimizes, executes, and stores data in InnoDB.',
    concept: 'Every statement passes through connection auth, parsing, semantic validation, optimization, execution, and finally the storage engine (InnoDB).',
    howItWorks: 'InnoDB caches data and index pages in the buffer pool and uses redo/undo logs for crash recovery and MVCC.',
    syntax: 'SELECT VERSION();\nSHOW VARIABLES LIKE \'innodb_buffer_pool_size\';',
    exampleSql: 'SELECT VERSION() AS mysql_version;',
    commonMistake: 'Do not assume the parser knows data distribution; that is the optimizer using statistics.',
  },

  // Module 2: Database and Table Operations
  '2.1': {
    id: '2.1',
    title: 'Database operations',
    summary: 'Creating and selecting databases with CREATE DATABASE and USE.',
    concept: 'CREATE DATABASE creates a named schema container. USE sets the default database for unqualified table names in the current session.',
    howItWorks: 'MySQL checks privileges and whether the schema already exists, applies character set defaults (utf8mb4), and records the active schema for your session.',
    syntax: 'CREATE DATABASE IF NOT EXISTS db_name;\nUSE db_name;\nSHOW TABLES;',
    exampleSql: 'SHOW TABLES;',
    commonMistake: 'Do not assume USE creates a database; it only switches to an existing one.',
  },
  '2.2': {
    id: '2.2',
    title: 'Table operations',
    summary: 'Defining tables with columns, data types, keys, defaults, and constraints.',
    concept: 'CREATE TABLE defines the columns, data types, defaults, and constraints of a new table. InnoDB creates the clustered primary-key structure to store rows.',
    howItWorks: 'MySQL validates types and constraints, records metadata in the data dictionary, and supports CREATE TABLE LIKE and CREATE TABLE AS SELECT (CTAS).',
    syntax: 'CREATE TABLE table_name (\n  id BIGINT PRIMARY KEY AUTO_INCREMENT,\n  name VARCHAR(50) NOT NULL,\n  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);',
    exampleSql: 'SHOW CREATE TABLE customers;',
    commonMistake: 'Do not assume CTAS copies indexes, defaults, or foreign keys automatically.',
  },
  '2.3': {
    id: '2.3',
    title: 'Table modification',
    summary: 'Changing structure with ALTER TABLE, RENAME, TRUNCATE, and DROP.',
    concept: 'ALTER TABLE adds, modifies, renames, or drops columns and constraints. TRUNCATE empties all rows (DDL, implicit commit). DROP removes the table definition and data.',
    howItWorks: 'Depending on the change and MySQL version, ALTER TABLE may use INSTANT, INPLACE, or COPY algorithms.',
    syntax: 'ALTER TABLE table_name ADD COLUMN status VARCHAR(20) DEFAULT \'active\';\nTRUNCATE TABLE staging_table;\nDROP TABLE IF EXISTS old_table;',
    exampleSql: 'DESCRIBE employees;',
    commonMistake: 'Do not expect ROLLBACK to undo ALTER TABLE, TRUNCATE, or DROP — they cause implicit commits in MySQL.',
  },

  // Module 3: SQL Data Types
  '3.1': {
    id: '3.1',
    title: 'Numeric data types',
    summary: 'TINYINT to BIGINT, UNSIGNED, and DECIMAL vs FLOAT/DOUBLE.',
    concept: 'Integer types store whole numbers in fixed widths. DECIMAL(M,D) stores exact base-10 numbers for money. FLOAT/DOUBLE are approximate binary floating-point.',
    howItWorks: 'DECIMAL avoids binary rounding errors like 0.1 + 0.2 != 0.3. UNSIGNED shifts the negative range into extra positive capacity.',
    syntax: 'qty INT UNSIGNED NOT NULL,\nprice DECIMAL(12,2) NOT NULL',
    exampleSql: 'SELECT 0.1 + 0.2 AS decimal_exact, CAST(0.1 AS DOUBLE) + CAST(0.2 AS DOUBLE) AS float_approx;',
    commonMistake: 'Never store currency or invoice balances in FLOAT or DOUBLE.',
  },
  '3.2': {
    id: '3.2',
    title: 'String data types',
    summary: 'CHAR, VARCHAR, TEXT, character sets (utf8mb4), and collations.',
    concept: 'CHAR is fixed-length for uniform codes; VARCHAR is variable-length for names/emails; TEXT is for long bodies. Character set defines encoding; collation defines sorting and comparison.',
    howItWorks: 'In utf8mb4, a single character can take up to 4 bytes. LENGTH() counts bytes while CHAR_LENGTH() counts characters.',
    syntax: 'code CHAR(6),\nemail VARCHAR(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci',
    exampleSql: 'SELECT first_name, CHAR_LENGTH(first_name) AS chars, LENGTH(first_name) AS bytes FROM customers LIMIT 6;',
    commonMistake: 'Do not use LENGTH() when you mean character count on Unicode text.',
  },
  '3.3': {
    id: '3.3',
    title: 'Date and time data types',
    summary: 'DATE, TIME, DATETIME, and TIMESTAMP time-zone behavior.',
    concept: 'DATE holds calendar dates, TIME holds clock times/durations, DATETIME stores literal date-times without conversion, and TIMESTAMP converts between session time zone and UTC.',
    howItWorks: 'Use UTC-converted TIMESTAMP for event instants across regions, and DATETIME for local wall-clock schedules.',
    syntax: 'order_date DATE,\nscheduled_at DATETIME,\ncreated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
    exampleSql: 'SELECT CURDATE() AS today, NOW() AS session_now, UTC_TIMESTAMP() AS utc_now;',
    commonMistake: 'Do not store dates as VARCHAR strings; range queries and sorting will break.',
  },
  '3.4': {
    id: '3.4',
    title: 'Other data types',
    summary: 'BOOLEAN (TINYINT(1)), ENUM, SET, JSON, BLOB, and spatial types.',
    concept: 'MySQL BOOL/BOOLEAN is an alias for TINYINT(1). JSON validates and stores documents in binary format. BLOB stores raw bytes. Spatial types store POINT/POLYGON geometry.',
    howItWorks: 'JSON paths can be extracted with -> or ->> and indexed via generated columns.',
    syntax: 'is_active BOOLEAN DEFAULT TRUE,\npayload JSON',
    exampleSql: 'SELECT JSON_OBJECT(\'role\', \'learner\', \'app\', \'Rows in Motion\') AS sample_json;',
    commonMistake: 'Do not stuff every relational entity into a JSON column when joins and constraints are needed.',
  },
  '3.5': {
    id: '3.5',
    title: 'Data type concepts',
    summary: 'Choosing types for integrity, storage width, and index efficiency.',
    concept: 'Good type choices enforce valid domains, keep clustered and secondary indexes compact, and avoid implicit type coercion during joins.',
    howItWorks: 'Joining mismatched types (e.g. INT vs VARCHAR) forces implicit conversion and can prevent B-tree index usage.',
    syntax: 'SELECT column_name, data_type FROM INFORMATION_SCHEMA.COLUMNS WHERE table_schema = DATABASE();',
    exampleSql: 'SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() LIMIT 15;',
    commonMistake: 'Do not store phone numbers or ZIP codes as integers; leading zeros get dropped.',
  },

  // Module 5: DML
  '5.1': {
    id: '5.1',
    title: 'INSERT',
    summary: 'Single-row, multi-row, INSERT...SELECT, and upsert (ON DUPLICATE KEY UPDATE).',
    concept: 'INSERT adds new rows. Always name the target columns explicitly so schema changes do not break your statement.',
    howItWorks: 'InnoDB checks NOT NULL, UNIQUE, CHECK, and foreign keys during insert, and assigns AUTO_INCREMENT IDs.',
    syntax: 'INSERT INTO table_name (col1, col2)\nVALUES (val1, val2), (val3, val4);',
    exampleSql: 'SELECT dept_id, dept_name FROM departments ORDER BY dept_id;',
    commonMistake: 'Do not use MAX(id) to get your inserted ID; use LAST_INSERT_ID() on the same connection.',
  },
  '5.2': {
    id: '5.2',
    title: 'UPDATE',
    summary: 'Modifying existing rows safely with WHERE.',
    concept: 'UPDATE modifies matching rows. Always preview the WHERE predicate with SELECT first before running UPDATE.',
    howItWorks: 'InnoDB acquires row locks on matching rows inside the transaction so changes can be rolled back before COMMIT.',
    syntax: 'UPDATE table_name\nSET col1 = new_val\nWHERE primary_key = 10;',
    exampleSql: 'SELECT emp_id, first_name, salary FROM employees WHERE dept_id = 1;',
    commonMistake: 'Forgetting WHERE updates every single row in the table.',
  },
  '5.3': {
    id: '5.3',
    title: 'DELETE',
    summary: 'Removing rows selectively with WHERE (vs TRUNCATE).',
    concept: 'DELETE removes rows matching WHERE, fires triggers, and is rollback-safe in InnoDB. TRUNCATE empties the whole table as DDL.',
    howItWorks: 'Run SELECT with the same WHERE condition first to verify exact rows before deleting.',
    syntax: 'DELETE FROM table_name\nWHERE condition;',
    exampleSql: 'SELECT order_id, status, total_amount FROM orders LIMIT 8;',
    commonMistake: 'Do not confuse DELETE (DML, selective, transactional) with TRUNCATE (DDL, whole table, implicit commit).',
  },
};
