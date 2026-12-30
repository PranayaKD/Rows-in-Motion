import type { QueryResult } from '../engine/types';

export interface CheckOutcome {
  pass: boolean;
  reason?: string;
}

function normalizeCell(value: unknown): string {
  if (value === null || value === undefined) return '__NULL__';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value).trim();
}

export function compareResultSets(
  actual: QueryResult,
  expected: QueryResult,
  orderMatters: boolean,
): CheckOutcome {
  if (actual.columns.length !== expected.columns.length) {
    return {
      pass: false,
      reason: `Expected ${expected.columns.length} column(s), got ${actual.columns.length}.`,
    };
  }

  if (actual.rows.length !== expected.rows.length) {
    return {
      pass: false,
      reason: `Expected ${expected.rows.length} row(s), got ${actual.rows.length}.`,
    };
  }

  const expectedCols = expected.columns.map((c) => c.name.toLowerCase());
  const actualCols = actual.columns.map((c) => c.name.toLowerCase());

  const projectRow = (row: Record<string, unknown>, cols: string[]): string =>
    JSON.stringify(
      cols.map((colKey) => {
        const matchKey = Object.keys(row).find((k) => k.toLowerCase() === colKey);
        return normalizeCell(matchKey ? row[matchKey] : undefined);
      }),
    );

  // Compare by positional column order when aliases differ, or by matching names.
  const useNames = expectedCols.every((c) => actualCols.includes(c));
  const actualRows = actual.rows.map((r) =>
    useNames ? projectRow(r, expectedCols) : projectRow(r, actualCols),
  );
  const expectedRows = expected.rows.map((r) => projectRow(r, expectedCols));

  if (!orderMatters) {
    actualRows.sort();
    expectedRows.sort();
  }

  for (let i = 0; i < expectedRows.length; i++) {
    if (actualRows[i] !== expectedRows[i]) {
      return {
        pass: false,
        reason: orderMatters
          ? `Row ${i + 1} does not match expected value or sort order.`
          : 'Returned rows do not match the expected result set.',
      };
    }
  }

  return { pass: true };
}
