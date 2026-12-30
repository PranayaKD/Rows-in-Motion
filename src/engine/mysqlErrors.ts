export interface ExplainedError {
  code?: number;
  raw: string;
  explanation: string;
  hint: string;
}

const PATTERNS: Array<{
  match: RegExp;
  explanation: string;
  hint: string;
}> = [
  {
    match: /ER_PARSE_ERROR|You have an error in your SQL syntax/i,
    explanation: 'MySQL could not parse the statement near the highlighted token.',
    hint: 'Check for missing commas, unmatched quotes or parentheses, or a keyword out of order (FROM before WHERE before GROUP BY before ORDER BY).',
  },
  {
    match: /ER_NO_SUCH_TABLE|Table .* doesn't exist/i,
    explanation: 'The referenced table does not exist in the current database.',
    hint: 'Open the Schema browser to confirm the exact table name and spelling.',
  },
  {
    match: /ER_BAD_FIELD_ERROR|Unknown column/i,
    explanation: 'One of the column names in your query is not present on the referenced table(s).',
    hint: 'Check the column list in the Schema browser or verify that your table alias matches.',
  },
  {
    match: /ER_DUP_ENTRY|Duplicate entry/i,
    explanation: 'The insert or update violates a PRIMARY KEY or UNIQUE constraint.',
    hint: 'Choose a different key value, or use INSERT IGNORE / ON DUPLICATE KEY UPDATE if intended.',
  },
  {
    match: /ER_NO_REFERENCED_ROW|ER_ROW_IS_REFERENCED|foreign key constraint fails/i,
    explanation: 'The statement violates a foreign key relationship between two tables.',
    hint: 'Make sure the parent row exists before inserting a child row, and remove or reassign child rows before deleting a parent.',
  },
  {
    match: /ER_WRONG_FIELD_WITH_GROUP|ONLY_FULL_GROUP_BY/i,
    explanation: 'A selected column is neither inside an aggregate function nor listed in GROUP BY.',
    hint: 'Either add the column to GROUP BY or wrap it in an aggregate like MAX(), MIN(), or ANY_VALUE().',
  },
  {
    match: /ER_CHECK_CONSTRAINT_VIOLATED|Check constraint .* is violated/i,
    explanation: 'A value violates a CHECK constraint defined on the table.',
    hint: 'Verify numeric ranges (for example, salary > 0 or quantity > 0) and allowed status values.',
  },
  {
    match: /ER_NON_UNIQ_ERROR|Column .* in .* is ambiguous/i,
    explanation: 'Two or more joined tables share this column name.',
    hint: 'Prefix the column with its table name or alias, such as e.department_id.',
  },
  {
    match: /ER_DIVISION_BY_ZERO|Division by 0/i,
    explanation: 'Your expression attempted to divide a number by zero.',
    hint: 'Wrap the divisor with NULLIF(divisor, 0) to safely return NULL instead.',
  },
];

export function explainMySQLError(error: unknown): ExplainedError {
  const raw = error instanceof Error ? error.message : String(error);
  const codeMatch = raw.match(/\b(1\d{3})\b/);
  const code = codeMatch ? Number(codeMatch[1]) : undefined;

  for (const pattern of PATTERNS) {
    if (pattern.match.test(raw)) {
      return {
        code,
        raw,
        explanation: pattern.explanation,
        hint: pattern.hint,
      };
    }
  }

  return {
    code,
    raw,
    explanation: 'MySQL returned an error while running this statement.',
    hint: 'Review the raw message below and double-check your table names, column types, and clause order.',
  };
}
