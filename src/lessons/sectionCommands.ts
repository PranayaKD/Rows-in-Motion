export interface CommandEntry {
  id: string;
  name: string;
  summary: string;
  explanation: string;
  syntax: string;
  exampleSql: string;
}

export interface SectionScope {
  id: string;
  title: string;
  summary: string;
  commands: CommandEntry[];
}

export const SECTION_SCOPES: Record<string, SectionScope> = {
  '4.1': {
    id: '4.1',
    title: 'DDL — Data Definition Language',
    summary: 'Commands that define, alter, or remove database objects such as tables, indexes, and schemas. Auto-committed in MySQL.',
    commands: [
      {
        id: 'ddl-create',
        name: 'CREATE',
        summary: 'Creates a new database, table, view, or index.',
        explanation: 'CREATE defines the structure of a new object, including column names, data types, and constraints.',
        syntax: 'CREATE TABLE table_name (\n  id INT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL\n);',
        exampleSql: 'CREATE TABLE demo_notes (\n  id INT PRIMARY KEY,\n  title VARCHAR(80) NOT NULL\n);',
      },
      {
        id: 'ddl-alter',
        name: 'ALTER',
        summary: 'Modifies the structure of an existing table.',
        explanation: 'Use ALTER TABLE to add, drop, or modify columns, data types, or constraints without recreating the table.',
        syntax: 'ALTER TABLE table_name\nADD COLUMN col_name VARCHAR(50);',
        exampleSql: 'SHOW COLUMNS FROM employees;',
      },
      {
        id: 'ddl-drop',
        name: 'DROP',
        summary: 'Permanently deletes a database object and its data.',
        explanation: 'DROP removes both the table schema and all stored rows. Unlike DELETE, it cannot be rolled back inside a transaction.',
        syntax: 'DROP TABLE IF EXISTS table_name;',
        exampleSql: 'SHOW TABLES;',
      },
      {
        id: 'ddl-truncate',
        name: 'TRUNCATE',
        summary: 'Removes all rows from a table while keeping its structure.',
        explanation: 'TRUNCATE quickly empties a table and resets its AUTO_INCREMENT counter. It is DDL, so MySQL implicitly commits it.',
        syntax: 'TRUNCATE TABLE table_name;',
        exampleSql: 'SELECT COUNT(*) AS total_rows FROM orders;',
      },
    ],
  },
  '4.2': {
    id: '4.2',
    title: 'DML — Data Manipulation Language',
    summary: 'Commands that add, update, or remove rows inside existing tables without changing the table schema.',
    commands: [
      {
        id: 'dml-insert',
        name: 'INSERT',
        summary: 'Adds one or more new rows into a table.',
        explanation: 'Specify the target column list explicitly so the query stays safe even if table columns are later reordered.',
        syntax: 'INSERT INTO table_name (col1, col2)\nVALUES (val1, val2);',
        exampleSql: 'SELECT dept_id, dept_name FROM departments ORDER BY dept_id;',
      },
      {
        id: 'dml-update',
        name: 'UPDATE',
        summary: 'Modifies existing row values that match a WHERE condition.',
        explanation: 'Always include a WHERE clause unless you intentionally want to update every row in the table.',
        syntax: 'UPDATE table_name\nSET col1 = new_value\nWHERE condition;',
        exampleSql: 'SELECT emp_id, first_name, salary FROM employees LIMIT 8;',
      },
      {
        id: 'dml-delete',
        name: 'DELETE',
        summary: 'Removes rows matching a WHERE condition from a table.',
        explanation: 'DELETE removes row by row, fires triggers, and can be rolled back inside a transaction when using InnoDB.',
        syntax: 'DELETE FROM table_name\nWHERE condition;',
        exampleSql: 'SELECT order_id, status, total_amount FROM orders LIMIT 8;',
      },
      {
        id: 'dml-replace',
        name: 'REPLACE',
        summary: 'Inserts a row, or deletes and re-inserts on a duplicate key.',
        explanation: 'MySQL-specific shortcut that checks PRIMARY KEY or UNIQUE conflicts before inserting the new row.',
        syntax: 'REPLACE INTO table_name (id, name)\nVALUES (1, \'Value\');',
        exampleSql: 'SELECT product_id, product_name, price FROM products LIMIT 8;',
      },
    ],
  },
  '4.3': {
    id: '4.3',
    title: 'DQL — Data Query Language',
    summary: 'Commands focused on reading and retrieving data from one or more tables.',
    commands: [
      {
        id: 'dql-select',
        name: 'SELECT',
        summary: 'Retrieves rows and computed columns from tables.',
        explanation: 'SELECT never modifies stored data. Pair it with WHERE, GROUP BY, HAVING, ORDER BY, and LIMIT to shape the output.',
        syntax: 'SELECT col1, col2\nFROM table_name\nWHERE condition\nORDER BY col1\nLIMIT 10;',
        exampleSql: 'SELECT first_name, last_name, salary\nFROM employees\nWHERE salary > 70000\nORDER BY salary DESC\nLIMIT 10;',
      },
    ],
  },
  '4.4': {
    id: '4.4',
    title: 'DCL — Data Control Language',
    summary: 'Commands that manage user access rights and permissions on database objects.',
    commands: [
      {
        id: 'dcl-grant',
        name: 'GRANT',
        summary: 'Gives specific privileges to a MySQL user account.',
        explanation: 'Follow least-privilege access by granting only the operations an application or analyst needs.',
        syntax: 'GRANT SELECT, INSERT\nON database_name.table_name\nTO \'app_user\'@\'%\';',
        exampleSql: 'SELECT CURRENT_USER();',
      },
      {
        id: 'dcl-revoke',
        name: 'REVOKE',
        summary: 'Removes previously granted privileges from a user.',
        explanation: 'Use REVOKE to tighten permissions when a role changes or access is no longer required.',
        syntax: 'REVOKE INSERT\nON database_name.table_name\nFROM \'app_user\'@\'%\';',
        exampleSql: 'SHOW GRANTS;',
      },
    ],
  },
  '4.5': {
    id: '4.5',
    title: 'TCL — Transaction Control Language',
    summary: 'Commands that group multiple DML changes into a single atomic unit of work in InnoDB.',
    commands: [
      {
        id: 'tcl-start',
        name: 'START TRANSACTION',
        summary: 'Begins a new transaction block with autocommit suspended.',
        explanation: 'Changes made after START TRANSACTION stay isolated from other sessions until committed.',
        syntax: 'START TRANSACTION;\n-- DML statements here',
        exampleSql: 'SELECT @@autocommit AS autocommit_enabled;',
      },
      {
        id: 'tcl-commit',
        name: 'COMMIT',
        summary: 'Saves all changes in the current transaction permanently.',
        explanation: 'Once committed, InnoDB flushes the redo log so the changes survive crashes.',
        syntax: 'COMMIT;',
        exampleSql: 'SELECT dept_id, dept_name FROM departments LIMIT 5;',
      },
      {
        id: 'tcl-rollback',
        name: 'ROLLBACK',
        summary: 'Undoes all uncommitted changes in the current transaction.',
        explanation: 'Use ROLLBACK when a validation check fails or an error occurs mid-transaction.',
        syntax: 'ROLLBACK;',
        exampleSql: 'SELECT order_id, status FROM orders LIMIT 5;',
      },
      {
        id: 'tcl-savepoint',
        name: 'SAVEPOINT',
        summary: 'Sets a named checkpoint inside a transaction for partial rollback.',
        explanation: 'ROLLBACK TO SAVEPOINT undoes only the work done after that marker while keeping earlier changes.',
        syntax: 'SAVEPOINT sp1;\nROLLBACK TO SAVEPOINT sp1;',
        exampleSql: 'SELECT product_id, product_name, stock_qty FROM products LIMIT 5;',
      },
    ],
  },
};
