import type { QueryResult } from '../engine/types';
import type { ExplainedError } from '../engine/mysqlErrors';

interface ResultGridProps {
  results: QueryResult[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  error: ExplainedError | null;
}

function formatCell(value: unknown): { text: string; isNull: boolean } {
  if (value === null || value === undefined) {
    return { text: 'NULL', isNull: true };
  }
  if (typeof value === 'object') {
    return { text: JSON.stringify(value), isNull: false };
  }
  return { text: String(value), isNull: false };
}

export function ResultGrid({ results, activeIndex, onSelectIndex, error }: ResultGridProps) {
  if (error) {
    return (
      <div className="result-error" role="alert">
        <div className="result-error-title">
          MySQL Error{error.code ? ` (${error.code})` : ''}
        </div>
        <p className="result-error-explain">{error.explanation}</p>
        <p className="result-error-hint">{error.hint}</p>
        <pre className="result-error-raw">{error.raw}</pre>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="result-empty">
        Run a query with <kbd>Ctrl+Enter</kbd> to see results, row counts, and execution time.
      </div>
    );
  }

  const current = results[activeIndex] ?? results[0];

  return (
    <div className="result-wrap">
      <div className="result-meta">
        <div className="result-tabs">
          {results.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`result-tab ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => onSelectIndex(idx)}
            >
              Result {idx + 1}
            </button>
          ))}
        </div>
        <div className="mono result-stats">
          {current.columns.length > 0
            ? `${current.rows.length} row${current.rows.length === 1 ? '' : 's'}`
            : `${current.affectedRows} affected row${current.affectedRows === 1 ? '' : 's'}`}
          {' · '}
          {current.executionTimeMs.toFixed(1)} ms
        </div>
      </div>

      {current.columns.length === 0 ? (
        <div className="result-empty">
          Statement executed. Affected rows: <strong>{current.affectedRows}</strong>.
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {current.columns.map((col) => (
                  <th key={col.name}>{col.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {current.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {current.columns.map((col) => {
                    const cell = formatCell(row[col.name]);
                    return (
                      <td key={col.name} className={cell.isNull ? 'cell-null' : ''}>
                        {cell.text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
