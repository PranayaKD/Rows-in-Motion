export interface SubtopicContent {
  id: string;
  title: string;
  summary: string;
  definition?: string;
  concept: string;
  howItWorks: string;
  syntax: string;
  exampleSql: string;
  outputExplanation?: string;
  typesAndVariations?: string;
  realWorld?: string;
  commonMistake: string;
  interviewQa?: { question: string; answer: string };
  practicePrompt?: string;
}

export const SUBTOPIC_CONTENT: Record<string, SubtopicContent> = {
  // Module 1: Introduction to Databases and SQL
  '1.1': {
    id: '1.1',
    title: 'Database fundamentals',
    summary: 'Data, databases, DBMS vs RDBMS, file systems, tables, rows, columns, schemas, instances, and metadata.',
    definition: 'Data is raw facts like a customer name, phone number, or order price. A database is an organized collection of that data stored electronically so you can search, update, and protect it easily. A DBMS is the software that manages databases, and an RDBMS is a DBMS that stores data in linked tables with keys and rules.',
    concept: 'Unlike plain files or spreadsheets, a relational database separates data into focused tables so you do not repeat the same customer address on every order. Each table is called a relation, each row is a record (tuple), each column is a field (attribute), and each cell holds one value. A schema is the blueprint (table definitions and rules), while an instance is the actual data stored inside right now.',
    howItWorks: 'MySQL keeps your table structure and column rules in an internal data dictionary (metadata). When you insert or query rows, MySQL reads that metadata first to verify column names, data types, and constraints. Then the storage engine (usually InnoDB) reads or writes the actual row data from memory or disk pages.',
    syntax: 'CREATE TABLE table_name (\n  id BIGINT PRIMARY KEY,\n  name VARCHAR(50) NOT NULL,\n  city VARCHAR(60)\n);\nSELECT id, name, city FROM table_name;',
    exampleSql: 'SELECT customer_id, first_name, city, country\nFROM customers\nLIMIT 8;',
    outputExplanation: 'This query returns up to 8 rows from the customers table. Each row represents one customer record, and only the four requested columns (customer_id, first_name, city, country) appear in the result grid. The original customers table on disk is not changed.',
    typesAndVariations: 'File systems store unstructured blobs with no built-in integrity rules or safe multi-user updates. Relational databases (MySQL, PostgreSQL) enforce schemas, keys, and ACID transactions. Non-relational (NoSQL) databases store documents, key-value pairs, or graphs when flexible shapes matter more than strict table joins.',
    realWorld: 'E-commerce apps keep customers, orders, products, and order_items in separate linked tables. Banking apps store accounts and transactions so balances stay consistent. HR tools store departments and employees so renaming a department updates it in one single place.',
    commonMistake: 'Do not store multiple unrelated values (like "Order1, Order2, Order3") inside one comma-separated text column. Also do not confuse a database (the schema container) with a table inside it, and never assume rows stay in the same order without an ORDER BY clause.',
    interviewQa: {
      question: 'What is the difference between a database, a DBMS, and an RDBMS?',
      answer: 'A database is the stored collection of data itself. A DBMS is the software used to store, secure, and retrieve that data. An RDBMS is a specific type of DBMS that organizes data into tables linked by primary and foreign keys and enforces rules like NOT NULL, UNIQUE, and referential integrity.',
    },
    practicePrompt: 'Run a SELECT query on departments and employees to identify which column is the primary key in each table and which column links employees to departments.',
  },
  '1.2': {
    id: '1.2',
    title: 'SQL introduction',
    summary: 'What SQL is, declarative style, standards, syntax, keywords, comments, literals, expressions, and dialects.',
    definition: 'SQL (Structured Query Language) is the standard language used to create, read, update, and delete data in relational databases. It is declarative, meaning you describe the result you want instead of writing loops to search files step by step. Almost every backend application, analytics tool, and BI dashboard relies on SQL.',
    concept: 'A SQL statement is any complete instruction ending with a semicolon, such as CREATE TABLE or UPDATE. A query is specifically a statement that retrieves data, usually starting with SELECT. Statements are built from keywords (like SELECT, FROM, WHERE), identifiers (table and column names), literals (fixed values like \'India\' or 500), and expressions (like salary * 12).',
    howItWorks: 'When you send a SQL statement to MySQL, the parser checks grammar, keywords, quotes, and comments (-- single line or /* multi-line */). Next, the resolver verifies that the tables and columns exist. Finally, the optimizer builds the fastest plan to produce the exact result your declarative query asked for.',
    syntax: '-- Single-line comment\n/* Multi-line comment */\nSELECT column_name, expression AS alias\nFROM table_name\nWHERE column_name = \'literal\';',
    exampleSql: '-- Show annual salary as a calculated expression\nSELECT emp_id, first_name, salary, salary * 12 AS annual_salary\nFROM employees\nLIMIT 6;',
    outputExplanation: 'Each row shows the employee ID, first name, monthly salary, and a calculated annual_salary column equal to salary multiplied by 12. The alias annual_salary only renames the output column in this result set and does not modify the employees table.',
    typesAndVariations: 'ISO/ANSI SQL defines the core language shared across databases. Each database vendor adds its own SQL dialect with extra syntax and functions: MySQL uses LIMIT and backticks (`), PostgreSQL uses ILIKE and double quotes ("), and SQL Server uses TOP and square brackets ([]).',
    realWorld: 'Backend APIs run parameterized SQL queries to fetch user profiles and save orders. Data analysts write SQL reports for daily revenue and customer retention. QA engineers query staging databases to verify that app features write correct records.',
    commonMistake: 'Do not assume SQL executes from top to bottom in the exact order you type it; FROM and WHERE run logically before SELECT. Also avoid forgetting quotes around string literals or using a reserved keyword as a column name without backticks.',
    interviewQa: {
      question: 'Is SQL a procedural language or a declarative language?',
      answer: 'Core SQL is declarative: you tell the database what data you want, and the optimizer decides how to fetch it efficiently. Procedural features like IF, loops, and variables are only added when you write stored procedures, functions, or triggers.',
    },
    practicePrompt: 'Write a SELECT query on products that displays product_name, price, and a calculated column price_with_tax equal to price * 1.18.',
  },
  '1.3': {
    id: '1.3',
    title: 'Database systems',
    summary: 'MySQL, PostgreSQL, Oracle, SQL Server, SQLite, and MariaDB compared.',
    definition: 'A database system (RDBMS engine) is the actual server software that implements SQL and stores your data. While all major systems speak SQL, each one is built with different strengths around speed, licensing, concurrency, and built-in tools.',
    concept: 'MySQL is the most widely used open-source RDBMS for web applications and pairs cleanly with Python, Django, Node, and PHP. PostgreSQL is known for strict SQL compliance and rich analytics features. SQLite is a tiny single-file database embedded inside mobile apps and desktop tools with no separate server process.',
    howItWorks: 'Server-based systems (MySQL, PostgreSQL, Oracle, SQL Server, MariaDB) accept network connections from many users at once, handle locking and transactions, and cache pages in memory. SQLite reads and writes directly to one local file inside the host application.',
    syntax: '-- Check which MySQL server version is running\nSELECT VERSION();',
    exampleSql: 'SELECT VERSION() AS server_version, DATABASE() AS active_db;',
    outputExplanation: 'Returns a single row showing the active engine version (MySQL 9.7 WASM in your browser) and the currently selected database name.',
    typesAndVariations: 'Open-source servers: MySQL, PostgreSQL, MariaDB (a community fork of MySQL). Commercial enterprise servers: Oracle Database and Microsoft SQL Server (popular in banking and large enterprises). Embedded file engine: SQLite.',
    realWorld: 'Startups and SaaS platforms commonly pick MySQL or PostgreSQL for production APIs. Mobile apps on iOS and Android use SQLite for offline storage. Large enterprises with legacy Windows or ERP stacks often run SQL Server or Oracle.',
    commonMistake: 'Do not assume SQL syntax copied from PostgreSQL or SQL Server runs unchanged in MySQL. For example, SQL Server uses TOP 10 while MySQL uses LIMIT 10, and string concatenation uses + in SQL Server vs CONCAT() in MySQL.',
    interviewQa: {
      question: 'When would you choose SQLite instead of MySQL?',
      answer: 'Use SQLite for single-user desktop apps, mobile local storage, prototypes, or automated unit tests where running a separate server is unnecessary. Choose MySQL when multiple users or web servers need concurrent writes, user permissions, replication, and high availability.',
    },
    practicePrompt: 'Run SELECT VERSION() and check the schema tab on the left to see all 9 tables loaded in the in-browser MySQL engine.',
  },
  '1.4': {
    id: '1.4',
    title: 'MySQL environment',
    summary: 'MySQL Server vs Workbench, connections, query editor, result grid, autocommit, and CLI.',
    definition: 'Your MySQL environment has two main parts: the MySQL Server (the background engine that stores data and runs queries) and the client tool (like MySQL Workbench, the mysql CLI, or this web app) that lets you type SQL and view results.',
    concept: 'To work with MySQL locally, you create a connection with a host, port (default 3306), username, and password. Inside the Workbench interface, you write SQL in the Query Editor, inspect rows in the Result Grid, and check errors, warnings, or affected-row counts in the Output Panel.',
    howItWorks: 'By default, MySQL runs with autocommit enabled, which means every single INSERT, UPDATE, or DELETE is saved permanently as soon as it succeeds. You can disable autocommit or start an explicit transaction with START TRANSACTION when multiple changes must succeed or fail together.',
    syntax: 'SELECT @@autocommit;\nSELECT CURRENT_USER();\nSELECT DATABASE();',
    exampleSql: 'SELECT @@autocommit AS autocommit_on, DATABASE() AS current_schema;',
    outputExplanation: 'Shows 1 when autocommit is enabled (each statement commits automatically) and the name of the active schema.',
    typesAndVariations: 'GUI clients: MySQL Workbench, DBeaver, DataGrip. Terminal client: mysql -u root -p. Browser lab: Rows in Motion runs real MySQL WASM inside your browser with zero installation.',
    realWorld: 'Developers use Workbench or DBeaver daily to inspect schemas, test queries, and read EXPLAIN plans. Ops engineers use the mysql CLI on Linux servers for scripting, backups, and emergency checks.',
    commonMistake: 'Do not confuse MySQL Workbench (just a viewer/editor) with MySQL Server (the actual database). Closing Workbench does not stop the database server, and installing Workbench alone will not give you a working database.',
    interviewQa: {
      question: 'What is autocommit in MySQL?',
      answer: 'Autocommit is a session setting that is turned ON by default. When it is ON, every individual DML statement is automatically wrapped in its own transaction and committed immediately after it finishes.',
    },
    practicePrompt: 'Open the Editor panel on the right, run SELECT DATABASE(); and inspect the live Schema tab in the left sidebar.',
  },

  // Module 2: Database and Table Operations
  '2.1': {
    id: '2.1',
    title: 'Database operations',
    summary: 'CREATE DATABASE, SHOW DATABASES, USE, ALTER DATABASE, and DROP DATABASE.',
    definition: 'Database operations manage the top-level schema containers that hold your tables, views, indexes, and routines. They let you create separate spaces for development, testing, and different applications.',
    concept: 'Use CREATE DATABASE to build a new schema, SHOW DATABASES to list all visible schemas, and USE to select which one is active for the current session. ALTER DATABASE changes schema defaults like character set, and DROP DATABASE permanently removes the schema and everything inside it.',
    howItWorks: 'When you run CREATE DATABASE, MySQL checks your privileges, creates metadata in the data dictionary, and applies default character set (utf8mb4) and collation rules. USE does not create anything — it just tells MySQL where to look when you write a table name without a database prefix.',
    syntax: 'CREATE DATABASE IF NOT EXISTS app_db\n  CHARACTER SET utf8mb4\n  COLLATE utf8mb4_0900_ai_ci;\nUSE app_db;\nSHOW DATABASES;\nDROP DATABASE IF EXISTS app_db;',
    exampleSql: 'SHOW DATABASES;',
    outputExplanation: 'Returns a list of all databases visible to the current MySQL session, including information_schema and the active practice database.',
    typesAndVariations: 'In MySQL, CREATE SCHEMA is an exact synonym for CREATE DATABASE. Adding IF NOT EXISTS prevents an error when re-running setup scripts, and IF EXISTS prevents DROP DATABASE from failing if the schema is already gone.',
    realWorld: 'Teams separate dev_db, staging_db, and prod_db so test scripts never touch live customer records. Multi-tenant SaaS setups sometimes create one schema per enterprise customer for strict isolation.',
    commonMistake: 'Do not run DROP DATABASE without triple-checking which server and schema you are connected to — it is irreversible and causes an implicit commit. Also do not assume USE creates a missing database.',
    interviewQa: {
      question: 'What does the USE command do in MySQL?',
      answer: 'USE selects the default database for your current connection session. Any unqualified table names you reference afterward are resolved inside that database. It does not create a database or open a new server connection.',
    },
    practicePrompt: 'Run SHOW DATABASES; and SELECT DATABASE(); in the Editor to confirm which schema is currently active.',
  },
  '2.2': {
    id: '2.2',
    title: 'Table operations',
    summary: 'CREATE TABLE, SHOW TABLES, DESCRIBE, SHOW CREATE TABLE, RENAME, TRUNCATE, and DROP TABLE.',
    definition: 'Table operations let you define, inspect, rename, empty, and delete tables. Every piece of structured data in MySQL lives inside a table built with columns, data types, keys, and constraints.',
    concept: 'CREATE TABLE builds a new table from scratch. To inspect existing tables, use SHOW TABLES to list them, DESCRIBE (or DESC) to see columns and types, and SHOW CREATE TABLE to view the exact SQL definition including keys and constraints. RENAME changes the name, TRUNCATE clears all rows, and DROP deletes the table completely.',
    howItWorks: 'MySQL validates every column definition and constraint before saving the table in its data dictionary. InnoDB then allocates the clustered primary-key B-tree structure to hold rows. SHOW CREATE TABLE reads straight from the data dictionary so you see the real deployed schema.',
    syntax: 'CREATE TABLE table_name (\n  id BIGINT PRIMARY KEY AUTO_INCREMENT,\n  name VARCHAR(80) NOT NULL,\n  created_at DATETIME DEFAULT CURRENT_TIMESTAMP\n);\nSHOW TABLES;\nDESCRIBE table_name;\nSHOW CREATE TABLE table_name;',
    exampleSql: 'SHOW CREATE TABLE customers;',
    outputExplanation: 'Returns two columns: the table name (customers) and the full CREATE TABLE statement showing every column, data type, nullability, default value, and key.',
    typesAndVariations: 'CREATE TABLE new_t LIKE old_t copies the structure and indexes with zero rows. CREATE TABLE new_t AS SELECT ... creates a table and fills it with query results, though it may not copy all constraints and indexes. TEMPORARY tables vanish when the session ends.',
    realWorld: 'Engineers run SHOW CREATE TABLE before writing migrations to verify exact column types, collations, and foreign keys. Staging pipelines use TRUNCATE TABLE to quickly clear temporary import tables before loading the next batch.',
    commonMistake: 'Do not assume CREATE TABLE AS SELECT copies primary keys, defaults, or foreign keys automatically. Also avoid confusing TRUNCATE (clears all rows, keeps the empty table) with DROP (deletes both rows and the table definition).',
    interviewQa: {
      question: 'What is the difference between SHOW CREATE TABLE and DESCRIBE?',
      answer: 'DESCRIBE shows a quick summary table of column names, types, nullability, keys, and defaults. SHOW CREATE TABLE returns the complete SQL statement including storage engine, character set, collation, exact constraint names, and index definitions.',
    },
    practicePrompt: 'Run SHOW TABLES; and DESCRIBE employees; in the Editor to inspect the columns, types, and primary key of the employees table.',
  },
  '2.3': {
    id: '2.3',
    title: 'Table modification',
    summary: 'ALTER TABLE to add, modify, rename, drop columns, change defaults/nullability, and manage constraints.',
    definition: 'ALTER TABLE changes the structure of an existing table without dropping it and losing its data. It is the core command behind schema migrations when an application grows and needs new fields, wider data types, or extra constraints.',
    concept: 'With ALTER TABLE you can add new columns (ADD COLUMN), change a column\'s data type or default (MODIFY COLUMN), rename a column (RENAME COLUMN in MySQL 8+), remove a column (DROP COLUMN), or add/remove indexes and constraints. You can also reorder columns using FIRST or AFTER col_name.',
    howItWorks: 'MySQL checks whether the change is safe for existing rows and chooses a DDL algorithm: INSTANT (metadata-only, near zero time), INPLACE (rebuilds in place with limited locking), or COPY (copies the whole table and blocks writes). All DDL in MySQL triggers an implicit commit.',
    syntax: 'ALTER TABLE table_name ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT \'active\';\nALTER TABLE table_name MODIFY COLUMN status VARCHAR(30) NOT NULL;\nALTER TABLE table_name RENAME COLUMN status TO account_status;\nALTER TABLE table_name DROP COLUMN account_status;',
    exampleSql: 'DESCRIBE departments;',
    outputExplanation: 'Shows the current column layout of the departments table so you can inspect types, nullability, keys, and defaults before planning any ALTER TABLE change.',
    typesAndVariations: 'MODIFY COLUMN changes type/nullability/default while keeping the column name. CHANGE COLUMN can rename AND redefine the type at the same time (requires repeating the type). RENAME COLUMN cleanly renames a column in MySQL 8.0+ without rewriting its type.',
    realWorld: 'When adding a new NOT NULL column to a large production table, teams add it as nullable first, backfill values in small batches, verify no NULLs remain, and finally alter it to NOT NULL to avoid long locks and downtime.',
    commonMistake: 'Do not drop or rename a column in production before confirming that no app query, view, or report still references it. Also do not assume ALTER TABLE can be rolled back inside a transaction — MySQL implicitly commits DDL.',
    interviewQa: {
      question: 'Does ALTER TABLE always rebuild the entire table in MySQL 8?',
      answer: 'No. MySQL 8 supports INSTANT DDL for eligible changes like adding a column or changing a default, which updates only metadata. Some operations use INPLACE, while others still require a full table COPY depending on the exact change and version.',
    },
    practicePrompt: 'Inspect the columns of orders with DESCRIBE orders; and write the ALTER TABLE syntax you would use to add a nullable notes VARCHAR(255) column.',
  },
};
