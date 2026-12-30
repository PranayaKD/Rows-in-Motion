export const LOGICAL_STAGES = [
  'FROM',
  'JOIN',
  'WHERE',
  'GROUP BY',
  'HAVING',
  'SELECT',
  'DISTINCT',
  'ORDER BY',
  'LIMIT',
] as const;

export type LogicalStage = (typeof LOGICAL_STAGES)[number];

export interface ParsedStage {
  stage: LogicalStage;
  snippet: string;
}

export interface VisualisationPlan {
  supported: boolean;
  reason?: string;
  stages: ParsedStage[];
  maxRowsPerTable: number;
}

const MAX_ROWS_PER_TABLE = 30;

function stripComments(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/--[^\n]*/g, ' ')
    .replace(/#[^\n]*/g, ' ')
    .trim();
}

export function planQueryVisualisation(rawSql: string): VisualisationPlan {
  const cleaned = stripComments(rawSql).replace(/;+\s*$/, '').trim();

  if (!cleaned) {
    return {
      supported: false,
      reason: 'Enter a single SELECT query to visualise its logical execution stages.',
      stages: [],
      maxRowsPerTable: MAX_ROWS_PER_TABLE,
    };
  }

  if (/\bWITH\b/i.test(cleaned) && /^WITH\b/i.test(cleaned)) {
    return {
      supported: false,
      reason: 'CTEs (WITH clauses) are not yet visualised step-by-step. The query still runs normally.',
      stages: [],
      maxRowsPerTable: MAX_ROWS_PER_TABLE,
    };
  }

  if (!/^SELECT\b/i.test(cleaned)) {
    return {
      supported: false,
      reason: 'Only single SELECT queries are visualised. DDL and DML statements run in the editor without stage animation.',
      stages: [],
      maxRowsPerTable: MAX_ROWS_PER_TABLE,
    };
  }

  if (/\bUNION\b/i.test(cleaned)) {
    return {
      supported: false,
      reason: 'Set operations (UNION / UNION ALL) are not visualised in single-SELECT mode.',
      stages: [],
      maxRowsPerTable: MAX_ROWS_PER_TABLE,
    };
  }

  const normalized = cleaned.replace(/\s+/g, ' ');
  const present = new Map<LogicalStage, string>();

  const matchClause = (regex: RegExp): string | undefined => {
    const m = normalized.match(regex);
    return m ? m[0].trim() : undefined;
  };

  const from = matchClause(/\bFROM\s+[\s\S]*?(?=\b(?:INNER|LEFT|RIGHT|CROSS|FULL)?\s*JOIN\b|\bWHERE\b|\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i);
  if (from) present.set('FROM', from);

  const join = matchClause(/\b(?:INNER|LEFT|RIGHT|CROSS|FULL)?\s*JOIN\s+[\s\S]*?(?=\bWHERE\b|\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i);
  if (join) present.set('JOIN', join);

  const where = matchClause(/\bWHERE\s+[\s\S]*?(?=\bGROUP\s+BY\b|\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i);
  if (where) present.set('WHERE', where);

  const groupBy = matchClause(/\bGROUP\s+BY\s+[\s\S]*?(?=\bHAVING\b|\bORDER\s+BY\b|\bLIMIT\b|$)/i);
  if (groupBy) present.set('GROUP BY', groupBy);

  const having = matchClause(/\bHAVING\s+[\s\S]*?(?=\bORDER\s+BY\b|\bLIMIT\b|$)/i);
  if (having) present.set('HAVING', having);

  const select = matchClause(/^SELECT\s+(?:DISTINCT\s+)?[\s\S]*?(?=\bFROM\b|$)/i);
  if (select) present.set('SELECT', select);

  if (/^SELECT\s+DISTINCT\b/i.test(normalized)) {
    present.set('DISTINCT', 'DISTINCT');
  }

  const orderBy = matchClause(/\bORDER\s+BY\s+[\s\S]*?(?=\bLIMIT\b|$)/i);
  if (orderBy) present.set('ORDER BY', orderBy);

  const limit = matchClause(/\bLIMIT\s+[\s\S]*$/i);
  if (limit) present.set('LIMIT', limit);

  const stages: ParsedStage[] = LOGICAL_STAGES.filter((s) => present.has(s)).map((stage) => ({
    stage,
    snippet: present.get(stage)!,
  }));

  return {
    supported: stages.length > 0,
    stages,
    maxRowsPerTable: MAX_ROWS_PER_TABLE,
  };
}
