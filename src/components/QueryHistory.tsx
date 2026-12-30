import { Trash2 } from 'lucide-react';
import type { HistoryEntry } from '../store/useQueryStore';

interface QueryHistoryProps {
  items: HistoryEntry[];
  onSelect: (sql: string) => void;
  onClear: () => void;
}

export function QueryHistory({ items, onSelect, onClear }: QueryHistoryProps) {
  if (items.length === 0) {
    return <div className="rail-empty">No queries run yet.</div>;
  }

  return (
    <div className="history-wrap">
      <div className="history-header">
        <span>{items.length} recent</span>
        <button type="button" className="icon-btn" onClick={onClear}>
          <Trash2 size={12} />
          <span>Clear</span>
        </button>
      </div>
      <ul className="history-list">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="history-item"
              onClick={() => onSelect(item.sql)}
            >
              <div className="history-item-meta">
                <span className={item.ok ? 'badge-ok' : 'badge-err'}>
                  {item.ok ? 'OK' : 'ERR'}
                </span>
                <span className="mono">{item.timestamp}</span>
                {typeof item.rowCount === 'number' && (
                  <span className="mono">{item.rowCount} rows</span>
                )}
              </div>
              <div className="mono history-sql">{item.sql}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
