import { describe, expect, it } from 'vitest';
import { planQueryVisualisation } from './logicalOrder';

describe('planQueryVisualisation', () => {
  it('orders clauses in MySQL logical execution order', () => {
    const plan = planQueryVisualisation(
      'SELECT DISTINCT department_id, COUNT(*) FROM employees WHERE salary > 1000 GROUP BY department_id HAVING COUNT(*) > 1 ORDER BY department_id LIMIT 5;',
    );
    expect(plan.supported).toBe(true);
    expect(plan.stages.map((s) => s.stage)).toEqual([
      'FROM',
      'WHERE',
      'GROUP BY',
      'HAVING',
      'SELECT',
      'DISTINCT',
      'ORDER BY',
      'LIMIT',
    ]);
  });

  it('rejects DDL/DML with a clear reason', () => {
    const plan = planQueryVisualisation('DELETE FROM employees WHERE emp_id = 1;');
    expect(plan.supported).toBe(false);
    expect(plan.reason).toContain('SELECT');
  });

  it('rejects UNION queries with a clear reason', () => {
    const plan = planQueryVisualisation('SELECT emp_id FROM employees UNION SELECT customer_id FROM customers;');
    expect(plan.supported).toBe(false);
    expect(plan.reason).toContain('UNION');
  });
});
