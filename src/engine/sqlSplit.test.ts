import { describe, expect, it } from 'vitest';
import { splitSqlStatements } from './sqlSplit';

describe('splitSqlStatements', () => {
  it('splits multiple statements on top-level semicolons', () => {
    const res = splitSqlStatements('SELECT 1; SELECT 2;');
    expect(res).toEqual(['SELECT 1', 'SELECT 2']);
  });

  it('ignores semicolons inside quotes and comments', () => {
    const sql = `
      -- comment; still comment
      SELECT 'a;b' AS s;
      /* block; comment */
      SELECT "c;d" AS t
    `;
    expect(splitSqlStatements(sql)).toEqual([
      "-- comment; still comment\n      SELECT 'a;b' AS s",
      '/* block; comment */\n      SELECT "c;d" AS t',
    ]);
  });

  it('returns empty array for whitespace only', () => {
    expect(splitSqlStatements('   \n  ;  ')).toEqual([]);
  });
});
