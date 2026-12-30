export interface QueryColumn {
  name: string;
  type?: string;
}

export interface QueryResult {
  columns: QueryColumn[];
  rows: Record<string, unknown>[];
  affectedRows: number;
  executionTimeMs: number;
}

export interface SchemaColumn {
  name: string;
  type: string;
  nullable: boolean;
  key: 'PRI' | 'UNI' | 'MUL' | '';
  defaultValue: string | null;
  extra: string;
}

export interface SchemaForeignKey {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

export interface SchemaTable {
  name: string;
  columns: SchemaColumn[];
  primaryKey: string[];
  foreignKeys: SchemaForeignKey[];
  rowCount: number;
}

export interface DatabaseSchema {
  database: string;
  tables: SchemaTable[];
}

export interface MySQLEngine {
  /** Boot the WASM MySQL instance inside a Web Worker and load seed SQL. */
  init(seedSql?: string): Promise<void>;

  /** Execute one or more SQL statements and return structured results. */
  run(sql: string): Promise<QueryResult[]>;

  /** Introspect tables, columns, primary/foreign keys, and row counts. */
  getSchema(): Promise<DatabaseSchema>;

  /** Drop/recreate the database and re-apply the seed SQL cleanly. */
  reset(): Promise<void>;
}
