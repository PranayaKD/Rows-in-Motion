import { describe, expect, it } from 'vitest';
import { explainMySQLError } from './mysqlErrors';

describe('explainMySQLError', () => {
  it('explains syntax errors with code extraction', () => {
    const info = explainMySQLError(new Error("1064: You have an error in your SQL syntax near 'FROM'"));
    expect(info.code).toBe(1064);
    expect(info.explanation).toContain('could not parse');
  });

  it('explains ONLY_FULL_GROUP_BY errors', () => {
    const info = explainMySQLError(new Error('Expression #1 not in GROUP BY clause (ONLY_FULL_GROUP_BY)'));
    expect(info.explanation).toContain('GROUP BY');
  });

  it('explains unknown column errors', () => {
    const info = explainMySQLError(new Error("Unknown column 'sal' in 'field list'"));
    expect(info.explanation).toContain('column names');
  });
});
