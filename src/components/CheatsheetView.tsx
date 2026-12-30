const CHEATSHEET_SECTIONS = [
  {
    title: 'Querying & Logical Order',
    items: [
      { label: 'Logical Order', code: 'FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT' },
      { label: 'Basic SELECT', code: 'SELECT DISTINCT col1, col2 AS alias FROM table_name WHERE condition ORDER BY col1 DESC LIMIT 10;' },
      { label: 'NULL Checks', code: 'WHERE col IS NULL  -- never use = NULL' },
      { label: 'Safe NULL Math', code: 'SELECT salary + COALESCE(commission, 0) AS total_comp FROM employees;' },
    ],
  },
  {
    title: 'Filtering & Operators',
    items: [
      { label: 'Inclusive Range', code: 'WHERE salary BETWEEN 1500 AND 3000' },
      { label: 'Pattern Match', code: "WHERE emp_name LIKE 'A%'  -- % = any, _ = one char" },
      { label: 'Set Check', code: "WHERE order_status IN ('Pending', 'Shipped')" },
      { label: 'Anti-Join (NULL-safe)', code: 'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)' },
    ],
  },
  {
    title: 'Aggregates & Joins',
    items: [
      { label: 'Row vs Non-NULL Count', code: 'COUNT(*) -- all rows | COUNT(col) -- skips NULL' },
      { label: 'Group Filter', code: 'GROUP BY department_id HAVING COUNT(*) >= 3' },
      { label: 'LEFT JOIN Pitfall', code: "LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.order_status = 'Delivered'" },
      { label: 'Self Join', code: 'FROM employees e LEFT JOIN employees m ON e.mgr_id = m.emp_id' },
    ],
  },
  {
    title: 'CTEs & Window Functions',
    items: [
      { label: 'Ranking', code: 'ROW_NUMBER() | RANK() | DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)' },
      { label: 'Running Total', code: 'SUM(salary) OVER (ORDER BY emp_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      { label: 'Offset', code: 'LAG(salary, 1, 0) OVER (ORDER BY emp_id) | LEAD(salary) OVER (ORDER BY emp_id)' },
      { label: 'Recursive CTE', code: 'WITH RECURSIVE n AS (SELECT 1 AS x UNION ALL SELECT x + 1 FROM n WHERE x < 10) SELECT * FROM n;' },
    ],
  },
  {
    title: 'MySQL 8.x Cautions',
    items: [
      { label: 'DDL Implicit Commit', code: 'CREATE / ALTER / DROP / TRUNCATE cannot be rolled back inside a transaction.' },
      { label: 'CHECK Constraints', code: 'Enforced in MySQL 8.0.16+. Older versions parsed but ignored CHECK.' },
      { label: 'INTERSECT / EXCEPT', code: 'Supported in MySQL 8.0.31+. Use EXISTS / NOT EXISTS on older versions.' },
      { label: 'Sargable Dates', code: "WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'  -- avoid YEAR(order_date)" },
    ],
  },
];

export function CheatsheetView() {
  return (
    <div className="cheatsheet-page">
      <div className="cheatsheet-header">
        <h2>MySQL 8.x Cheatsheet</h2>
        <p>Quick reference distilled from the Complete SQL Mastery curriculum.</p>
      </div>
      <div className="cheatsheet-grid">
        {CHEATSHEET_SECTIONS.map((sec) => (
          <section key={sec.title} className="cheat-card">
            <h3>{sec.title}</h3>
            <div className="cheat-items">
              {sec.items.map((item) => (
                <div key={item.label} className="cheat-row">
                  <span className="cheat-label">{item.label}</span>
                  <code className="cheat-code mono">{item.code}</code>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
