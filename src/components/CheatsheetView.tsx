import { useState } from 'react';
import { INTERVIEW_QUESTIONS_70 } from '../lessons/interviewQuestions70';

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
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem('rim_user_email') || '');
  const [emailInput, setEmailInput] = useState('');
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) return;
    localStorage.setItem('rim_user_email', trimmed);
    setUserEmail(trimmed);
    setEmailInput('');
  };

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

      <div className="cheatsheet-header" style={{ marginTop: 36 }}>
        <h2>SQL Interview Practice Questions</h2>
        <p>Practice writing the query first. Hints are open to everyone; sign in to unlock solutions.</p>
        {!userEmail ? (
          <form onSubmit={handleSignIn} style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <input
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Enter email to sign in & unlock solutions..."
              style={{
                height: 32,
                padding: '0 12px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                fontSize: 12.5,
                minWidth: 260,
              }}
            />
            <button type="submit" className="btn-primary" style={{ height: 32, padding: '0 14px', fontSize: 12 }}>
              Sign in to unlock solutions
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 12.5, color: 'var(--ink-2)' }}>
            <span>Signed in as <strong>{userEmail}</strong> (solutions unlocked)</span>
            <button
              type="button"
              className="schema-insert-btn"
              onClick={() => {
                localStorage.removeItem('rim_user_email');
                setUserEmail('');
                setOpenSolutions({});
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>

      <div className="cheatsheet-grid">
        {INTERVIEW_QUESTIONS_70.map((q) => (
          <section key={q.id} className="cheat-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
              Q{q.id} · {q.topic}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{q.question}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              <button
                type="button"
                className="schema-insert-btn"
                onClick={() => setOpenHints((h) => ({ ...h, [q.id]: !h[q.id] }))}
              >
                {openHints[q.id] ? 'Hide Hint' : 'Show Hint'}
              </button>
              {userEmail ? (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 26, padding: '0 10px', fontSize: 11.5 }}
                  onClick={() => setOpenSolutions((s) => ({ ...s, [q.id]: !s[q.id] }))}
                >
                  {openSolutions[q.id] ? 'Hide Solution' : 'Reveal Solution'}
                </button>
              ) : (
                <span style={{ fontSize: 11.5, color: 'var(--ink-muted)', alignSelf: 'center' }}>
                  🔒 Sign in to view solution
                </span>
              )}
            </div>
            {openHints[q.id] && (
              <div style={{ fontSize: 12.5, padding: '8px 10px', borderRadius: 6, background: 'var(--surface-muted)', color: 'var(--ink-2)' }}>
                <strong>Hint:</strong> {q.hint}
              </div>
            )}
            {userEmail && openSolutions[q.id] && (
              <pre className="lesson-code" style={{ margin: 0 }}>{q.solution}</pre>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
