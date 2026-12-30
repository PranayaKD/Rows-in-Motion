import type { LessonContent } from './types';

export const SELECT_CHAPTER_LESSON: LessonContent = {
  id: 'ch01-select-basics',
  chapterIndex: 0,
  title: 'SELECT, DISTINCT, Aliases & Expressions',
  summary:
    'Read specific columns from a table, remove duplicate combinations with DISTINCT, rename output columns with AS, and compute derived values.',
  explanation: [
    'A SELECT statement describes which columns and expressions you want returned from a table. Even though you write SELECT first, MySQL resolves FROM before deciding which columns to project.',
    'Use explicit column names instead of SELECT * when building production queries so your output stays predictable and transfers only the columns you need.',
    'DISTINCT applies across the full combination of selected columns, not each column separately. Column aliases (AS) only rename the result header for that query and never alter the table.',
  ],
  syntax: `SELECT [DISTINCT] column_or_expression AS alias_name
FROM table_name
WHERE condition
ORDER BY column_name [ASC | DESC]
LIMIT count;`,
  exampleSql: `SELECT DISTINCT job, department_id
FROM employees
ORDER BY department_id ASC, job ASC;`,
  commonMistake: {
    badSql: `SELECT emp_name, salary + commission AS total_pay
FROM employees;`,
    whyWrong:
      'In SQL, any arithmetic with NULL produces NULL. If commission can be NULL, total_pay silently becomes NULL instead of salary.',
    fixedSql: `SELECT emp_name, salary + COALESCE(commission, 0) AS total_pay
FROM employees;`,
  },
  exercises: [
    {
      id: 'ch01-ex1-easy',
      difficulty: 'easy',
      prompt: 'Display emp_id, emp_name, and salary for every employee.',
      hint: 'List the three column names separated by commas after SELECT.',
      solutionSql: 'SELECT emp_id, emp_name, salary FROM employees;',
      orderMatters: false,
    },
    {
      id: 'ch01-ex2-medium',
      difficulty: 'medium',
      prompt: 'List each unique combination of job and department_id from employees.',
      hint: 'Place DISTINCT right after SELECT before listing both columns.',
      solutionSql: 'SELECT DISTINCT job, department_id FROM employees;',
      orderMatters: false,
    },
    {
      id: 'ch01-ex3-hard',
      difficulty: 'hard',
      prompt:
        'Show emp_name and annual salary (salary * 12) aliased as annual_salary, sorted from highest to lowest.',
      hint: 'Multiply salary by 12, give it the alias annual_salary, and finish with ORDER BY annual_salary DESC.',
      solutionSql:
        'SELECT emp_name, salary * 12 AS annual_salary FROM employees ORDER BY annual_salary DESC;',
      orderMatters: true,
    },
  ],
};
