import { describe, expect, it } from 'vitest';
import { compareResultSets } from './checkResult';
import type { QueryResult } from '../engine/types';

function makeResult(columns: string[], rows: Record<string, unknown>[]): QueryResult {
  return {
    columns: columns.map((name) => ({ name })),
    rows,
    affectedRows: 0,
    executionTimeMs: 1,
  };
}

describe('compareResultSets', () => {
  it('passes when rows match in different order and orderMatters is false', () => {
    const a = makeResult(['emp_name'], [{ emp_name: 'BLAKE' }, { emp_name: 'ALLEN' }]);
    const b = makeResult(['emp_name'], [{ emp_name: 'ALLEN' }, { emp_name: 'BLAKE' }]);
    expect(compareResultSets(a, b, false)).toEqual({ pass: true });
  });

  it('fails when order differs and orderMatters is true', () => {
    const a = makeResult(['emp_name'], [{ emp_name: 'BLAKE' }, { emp_name: 'ALLEN' }]);
    const b = makeResult(['emp_name'], [{ emp_name: 'ALLEN' }, { emp_name: 'BLAKE' }]);
    expect(compareResultSets(a, b, true).pass).toBe(false);
  });

  it('fails when row counts differ', () => {
    const a = makeResult(['emp_name'], [{ emp_name: 'ALLEN' }]);
    const b = makeResult(['emp_name'], [{ emp_name: 'ALLEN' }, { emp_name: 'WARD' }]);
    expect(compareResultSets(a, b, false).pass).toBe(false);
  });

  it('handles NULL values consistently', () => {
    const a = makeResult(['mgr_id'], [{ mgr_id: null }]);
    const b = makeResult(['mgr_id'], [{ mgr_id: null }]);
    expect(compareResultSets(a, b, false)).toEqual({ pass: true });
  });
});
