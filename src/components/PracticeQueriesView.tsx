import { Play } from 'lucide-react';

interface PracticeQuery {
  title: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prompt: string;
  sql: string;
}

const PRACTICE_QUERIES: PracticeQuery[] = [
  {
    title: 'High earners filter',
    category: 'Filtering & Sorting',
    difficulty: 'easy',
    prompt: 'List employees earning more than 70,000 ordered from highest to lowest.',
    sql: 'SELECT emp_id, first_name, last_name, salary\nFROM employees\nWHERE salary > 70000\nORDER BY salary DESC\nLIMIT 10;',
  },
  {
    title: 'Distinct cities by country',
    category: 'Filtering & Sorting',
    difficulty: 'easy',
    prompt: 'Find unique city-country combinations from customers.',
    sql: 'SELECT DISTINCT city, country\nFROM customers\nORDER BY country, city;',
  },
  {
    title: 'Orders per customer',
    category: 'Aggregation & HAVING',
    difficulty: 'medium',
    prompt: 'Count orders per customer and keep only those with 2 or more orders.',
    sql: 'SELECT customer_id, COUNT(*) AS order_count\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY order_count DESC;',
  },
  {
    title: 'Department salary summary',
    category: 'Aggregation & HAVING',
    difficulty: 'medium',
    prompt: 'Compute headcount, average salary, and max salary per department.',
    sql: 'SELECT dept_id, COUNT(*) AS headcount, ROUND(AVG(salary), 2) AS avg_salary, MAX(salary) AS max_salary\nFROM employees\nGROUP BY dept_id\nORDER BY avg_salary DESC;',
  },
  {
    title: 'Customers with orders (LEFT JOIN)',
    category: 'Joins',
    difficulty: 'medium',
    prompt: 'Show all customers and any matching order IDs without dropping unmatched customers.',
    sql: 'SELECT c.customer_id, c.first_name, o.order_id, o.status\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nORDER BY c.customer_id\nLIMIT 15;',
  },
  {
    title: 'Customers without orders (anti-join)',
    category: 'Joins',
    difficulty: 'hard',
    prompt: 'Find customers who have never placed an order using NOT EXISTS.',
    sql: 'SELECT c.customer_id, c.first_name, c.email\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n);',
  },
  {
    title: 'Salary rank per department',
    category: 'Window Functions',
    difficulty: 'hard',
    prompt: 'Rank employees by salary inside each department using DENSE_RANK.',
    sql: 'SELECT emp_id, first_name, dept_id, salary,\n       DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS salary_rank\nFROM employees\nORDER BY dept_id, salary_rank;',
  },
  {
    title: 'Second-highest distinct salary',
    category: 'Interview Patterns',
    difficulty: 'hard',
    prompt: 'Return the second-highest distinct salary using a CTE and DENSE_RANK.',
    sql: 'WITH ranked AS (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r\n  FROM employees\n)\nSELECT DISTINCT salary FROM ranked WHERE r = 2;',
  },
];

interface PracticeQueriesViewProps {
  onTryQuery: (sql: string) => void;
}

export function PracticeQueriesView({ onTryQuery }: PracticeQueriesViewProps) {
  return (
    <div className="cheatsheet-page">
      <div className="cheatsheet-header">
        <h2>Practice Queries</h2>
        <p>
          Runnable MySQL 8.x practice queries from the textbook. Click <strong>Try in Editor</strong> to load and run any query side by side with the visualiser.
        </p>
      </div>
      <div className="cheatsheet-grid">
        {PRACTICE_QUERIES.map((q) => (
          <div key={q.title} className="cheat-card">
            <div className="exercise-head">
              <span className={`diff-badge diff-${q.difficulty}`}>{q.difficulty}</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                {q.category}
              </span>
            </div>
            <h3>{q.title}</h3>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: '0 0 8px' }}>{q.prompt}</p>
            <pre className="lesson-code">{q.sql}</pre>
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: 8 }}
              onClick={() => onTryQuery(q.sql)}
            >
              <Play size={12} />
              <span>Try in Editor</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
