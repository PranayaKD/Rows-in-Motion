import { MySQL } from 'mysql-wasm';
import seedSql from '../data/seed.sql?raw';
import type {
  DatabaseSchema,
  MySQLEngine,
  QueryResult,
  SchemaColumn,
  SchemaTable,
} from './types';

const DB_NAME = 'sql_interview_db';

export class MysqlWasmEngine implements MySQLEngine {
  private db: MySQL | null = null;
  private initPromise: Promise<void> | null = null;

  async init(customSeedSql?: string): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const instance = await MySQL.create();
      this.db = instance;
      await instance.exec(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`; USE \`${DB_NAME}\`;`);
      await instance.exec(customSeedSql ?? seedSql);
    })();

    try {
      await this.initPromise;
    } catch (err) {
      this.initPromise = null;
      this.db = null;
      throw err;
    }
  }

  async run(sql: string): Promise<QueryResult[]> {
    await this.init();
    const db = this.db!;
    const start = performance.now();
    const execResults = await db.exec(sql);
    const totalMs = performance.now() - start;

    return execResults.map((res) => ({
      columns: (res.fields ?? []).map((f) => ({ name: f.name })),
      rows: (res.rows ?? []) as Record<string, unknown>[],
      affectedRows: res.affectedRows ?? 0,
      executionTimeMs: execResults.length > 0 ? totalMs / execResults.length : totalMs,
    }));
  }

  async getSchema(): Promise<DatabaseSchema> {
    await this.init();
    const db = this.db!;
    const tablesRes = await db.query(
      `SELECT TABLE_NAME AS table_name
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ?
       ORDER BY TABLE_NAME`,
      [DB_NAME],
    );

    const tables: SchemaTable[] = [];
    for (const row of tablesRes.rows as Array<{ table_name: string }>) {
      const tableName = row.table_name;
      const colsRes = await db.query(
        `SELECT COLUMN_NAME AS name,
                COLUMN_TYPE AS type,
                IS_NULLABLE AS is_nullable,
                COLUMN_KEY AS col_key,
                COLUMN_DEFAULT AS col_default,
                EXTRA AS extra
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
         ORDER BY ORDINAL_POSITION`,
        [DB_NAME, tableName],
      );

      const columns: SchemaColumn[] = (
        colsRes.rows as Array<{
          name: string;
          type: string;
          is_nullable: string;
          col_key: string;
          col_default: string | null;
          extra: string;
        }>
      ).map((c) => ({
        name: c.name,
        type: c.type,
        nullable: c.is_nullable === 'YES',
        key: (c.col_key === 'PRI' || c.col_key === 'UNI' || c.col_key === 'MUL'
          ? c.col_key
          : '') as SchemaColumn['key'],
        defaultValue: c.col_default,
        extra: c.extra,
      }));

      const countRes = await db.query(`SELECT COUNT(*) AS cnt FROM \`${DB_NAME}\`.\`${tableName}\``);
      const countRow = (countRes.rows as Array<{ cnt: number }>)[0];

      tables.push({
        name: tableName,
        columns,
        primaryKey: columns.filter((c) => c.key === 'PRI').map((c) => c.name),
        foreignKeys: [],
        rowCount: Number(countRow?.cnt ?? 0),
      });
    }

    return { database: DB_NAME, tables };
  }

  async reset(): Promise<void> {
    if (!this.db) {
      await this.init();
      return;
    }
    await this.db.exec(
      `DROP DATABASE IF EXISTS \`${DB_NAME}\`; CREATE DATABASE \`${DB_NAME}\`; USE \`${DB_NAME}\`;`,
    );
    await this.db.exec(seedSql);
  }
}

export const mysqlEngine = new MysqlWasmEngine();
