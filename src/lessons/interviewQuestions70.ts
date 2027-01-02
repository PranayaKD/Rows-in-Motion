export interface InterviewQuestion {
  id: number;
  topic: string;
  question: string;
  hint: string;
  solution: string;
}

export const INTERVIEW_QUESTIONS_70: InterviewQuestion[] = [
  { id: 1, topic: 'Subqueries', question: 'Retrieve the second-highest salary of an employee.', hint: 'Filter out the maximum salary with WHERE salary < (SELECT MAX(salary) ...).', solution: 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);' },
  { id: 2, topic: 'Window Functions', question: 'Get the Nth highest salary.', hint: 'Use DENSE_RANK() OVER (ORDER BY salary DESC) in a derived table.', solution: 'SELECT salary FROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) t WHERE rnk = N;' },
  { id: 3, topic: 'Subqueries', question: 'Fetch all employees whose salary is greater than the average salary.', hint: 'Compare salary against (SELECT AVG(salary) FROM employees).', solution: 'SELECT * FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);' },
  { id: 4, topic: 'Date & Time', question: 'Display the current date and time.', hint: 'Use CURRENT_TIMESTAMP or NOW().', solution: 'SELECT CURRENT_TIMESTAMP;' },
  { id: 5, topic: 'Grouping', question: 'Find duplicate records in a table.', hint: 'GROUP BY the column and filter with HAVING COUNT(*) > 1.', solution: 'SELECT emp_name, COUNT(*) FROM employees GROUP BY emp_name HAVING COUNT(*) > 1;' },
  { id: 6, topic: 'CTEs', question: 'Delete duplicate rows using a CTE.', hint: 'Assign ROW_NUMBER() OVER (PARTITION BY col ORDER BY emp_id) and delete where row_num > 1.', solution: 'WITH cte AS (SELECT emp_id, ROW_NUMBER() OVER (PARTITION BY emp_name ORDER BY emp_id) AS rn FROM employees) DELETE FROM employees WHERE emp_id IN (SELECT emp_id FROM cte WHERE rn > 1);' },
  { id: 7, topic: 'Set Operations', question: 'Get common records from two tables.', hint: 'Use INTERSECT (MySQL 8.0.31+) or INNER JOIN.', solution: 'SELECT dept_id FROM employees INTERSECT SELECT dept_id FROM departments;' },
  { id: 8, topic: 'Sorting & Limit', question: 'Retrieve the last 10 records from a table.', hint: 'Order by primary key DESC and apply LIMIT 10.', solution: 'SELECT * FROM employees ORDER BY emp_id DESC LIMIT 10;' },
  { id: 9, topic: 'Sorting & Limit', question: 'Fetch the top 5 employees with the highest salaries.', hint: 'ORDER BY salary DESC LIMIT 5.', solution: 'SELECT * FROM employees ORDER BY salary DESC LIMIT 5;' },
  { id: 10, topic: 'Aggregates', question: 'Calculate the total salary of all employees.', hint: 'Use SUM(salary).', solution: 'SELECT SUM(salary) AS total_salary FROM employees;' },
  { id: 11, topic: 'Date & Time', question: 'Find all employees who joined in the year 2020.', hint: 'Use a sargable date range on hire_date or YEAR(hire_date) = 2020.', solution: "SELECT * FROM employees WHERE hire_date >= '2020-01-01' AND hire_date < '2021-01-01';" },
  { id: 12, topic: 'Pattern Matching', question: "Find employees whose name starts with 'A'.", hint: "Use LIKE 'A%'.", solution: "SELECT * FROM employees WHERE emp_name LIKE 'A%';" },
  { id: 13, topic: 'NULL Handling', question: 'Find employees who do not have a manager.', hint: 'Check manager_id IS NULL.', solution: 'SELECT * FROM employees WHERE manager_id IS NULL;' },
  { id: 14, topic: 'Grouping', question: 'Find the department with the highest number of employees.', hint: 'GROUP BY dept_id, ORDER BY COUNT(*) DESC LIMIT 1.', solution: 'SELECT dept_id, COUNT(*) AS cnt FROM employees GROUP BY dept_id ORDER BY cnt DESC LIMIT 1;' },
  { id: 15, topic: 'Grouping', question: 'Get the count of employees in each department.', hint: 'GROUP BY dept_id with COUNT(*).', solution: 'SELECT dept_id, COUNT(*) AS headcount FROM employees GROUP BY dept_id;' },
  { id: 16, topic: 'Subqueries', question: 'Fetch employees having the highest salary in each department.', hint: 'Use a correlated subquery comparing salary = (SELECT MAX(salary) ... WHERE dept_id = e.dept_id).', solution: 'SELECT dept_id, emp_id, emp_name, salary FROM employees e WHERE salary = (SELECT MAX(salary) FROM employees WHERE dept_id = e.dept_id);' },
  { id: 17, topic: 'DML', question: 'Update the salary of all employees by 10%.', hint: 'SET salary = salary * 1.10.', solution: 'UPDATE employees SET salary = salary * 1.10;' },
  { id: 18, topic: 'Operators', question: 'Find employees whose salary is between 50,000 and 100,000.', hint: 'Use BETWEEN 50000 AND 100000.', solution: 'SELECT * FROM employees WHERE salary BETWEEN 50000 AND 100000;' },
  { id: 19, topic: 'Sorting & Limit', question: 'Find the most recently hired employee.', hint: 'ORDER BY hire_date DESC LIMIT 1.', solution: 'SELECT * FROM employees ORDER BY hire_date DESC LIMIT 1;' },
  { id: 20, topic: 'Set Operations', question: 'Fetch the first and last record from a table.', hint: 'Combine (ORDER BY emp_id ASC LIMIT 1) and (ORDER BY emp_id DESC LIMIT 1) with UNION ALL.', solution: '(SELECT * FROM employees ORDER BY emp_id ASC LIMIT 1) UNION ALL (SELECT * FROM employees ORDER BY emp_id DESC LIMIT 1);' },
  { id: 21, topic: 'Filtering', question: 'Find all employees who report to a specific manager.', hint: 'Filter WHERE manager_id = 1.', solution: 'SELECT * FROM employees WHERE manager_id = 1;' },
  { id: 22, topic: 'Aggregates', question: 'Find the total number of distinct departments in employees.', hint: 'Use COUNT(DISTINCT dept_id).', solution: 'SELECT COUNT(DISTINCT dept_id) AS dept_count FROM employees;' },
  { id: 23, topic: 'Grouping', question: 'Find the department with the lowest average salary.', hint: 'GROUP BY dept_id, ORDER BY AVG(salary) ASC LIMIT 1.', solution: 'SELECT dept_id, AVG(salary) AS avg_sal FROM employees GROUP BY dept_id ORDER BY avg_sal ASC LIMIT 1;' },
  { id: 24, topic: 'DML', question: 'Delete all employees from a specific department in one query.', hint: 'DELETE FROM employees WHERE dept_id = ...', solution: 'DELETE FROM employees WHERE dept_id = 3;' },
  { id: 25, topic: 'Date & Time', question: 'Display all employees who have been in the company for more than 5 years.', hint: 'Use DATEDIFF(CURDATE(), hire_date) > 1825.', solution: 'SELECT * FROM employees WHERE DATEDIFF(CURDATE(), hire_date) > 1825;' },
  { id: 26, topic: 'Window Functions', question: 'Find the top 3 highest-paid employees in each department.', hint: 'Use DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) <= 3.', solution: 'WITH r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees) SELECT * FROM r WHERE rnk <= 3;' },
  { id: 27, topic: 'Self Join', question: 'Find employees whose salary is higher than their manager’s salary.', hint: 'Self-join employees e JOIN employees m ON e.manager_id = m.emp_id.', solution: 'SELECT e.emp_id, e.emp_name, e.salary FROM employees e JOIN employees m ON e.manager_id = m.emp_id WHERE e.salary > m.salary;' },
  { id: 28, topic: 'Grouping', question: 'Calculate the percentage of employees in each department.', hint: 'Divide COUNT(*) * 100.0 by (SELECT COUNT(*) FROM employees).', solution: 'SELECT dept_id, ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM employees), 2) AS pct FROM employees GROUP BY dept_id;' },
  { id: 29, topic: 'Conditional', question: 'Group employees by salary brackets (0-50k, 50k-80k, 80k+).', hint: 'Use CASE WHEN inside GROUP BY.', solution: "SELECT CASE WHEN salary < 50000 THEN '0-50k' WHEN salary <= 80000 THEN '50k-80k' ELSE '80k+' END AS bracket, COUNT(*) FROM employees GROUP BY bracket;" },
  { id: 30, topic: 'Aggregates', question: 'Display highest, lowest, and average salary for each job role.', hint: 'Use MAX(salary), MIN(salary), AVG(salary) with GROUP BY job.', solution: 'SELECT job, MAX(salary) AS max_sal, MIN(salary) AS min_sal, ROUND(AVG(salary), 0) AS avg_sal FROM employees GROUP BY job;' },
];
