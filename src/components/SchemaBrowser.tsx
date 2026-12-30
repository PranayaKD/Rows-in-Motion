import { useState } from 'react';
import { ChevronDown, ChevronRight, Key, Table2 } from 'lucide-react';
import type { DatabaseSchema } from '../engine/types';

interface SchemaBrowserProps {
  schema: DatabaseSchema | null;
  onInsertTable?: (tableName: string) => void;
}

export function SchemaBrowser({ schema, onInsertTable }: SchemaBrowserProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (!schema || schema.tables.length === 0) {
    return (
      <div className="rail-empty">
        Schema appears here once the MySQL engine is initialized.
      </div>
    );
  }

  return (
    <div className="schema-list">
      {schema.tables.map((table) => {
        const isOpen = !!expanded[table.name];
        return (
          <div key={table.name} className="schema-table">
            <button
              type="button"
              className="schema-table-btn"
              onClick={() => setExpanded((e) => ({ ...e, [table.name]: !isOpen }))}
              aria-expanded={isOpen}
            >
              {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              <Table2 size={13} />
              <span className="mono schema-table-name">{table.name}</span>
              <span className="mono schema-row-count">{table.rowCount}</span>
            </button>
            {isOpen && (
              <div className="schema-columns">
                {table.columns.map((col) => (
                  <div key={col.name} className="schema-col-row">
                    <span className="schema-col-name mono">
                      {col.key === 'PRI' && <Key size={11} className="pk-icon" aria-label="Primary key" />}
                      {col.name}
                    </span>
                    <span className="schema-col-type mono">{col.type}</span>
                  </div>
                ))}
                {onInsertTable && (
                  <button
                    type="button"
                    className="schema-insert-btn"
                    onClick={() => onInsertTable(table.name)}
                  >
                    SELECT * LIMIT 10
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
