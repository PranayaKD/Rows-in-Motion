import { create } from 'zustand';
import type { DatabaseSchema, QueryResult } from '../engine/types';
import type { ExplainedError } from '../engine/mysqlErrors';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

export interface HistoryEntry {
  id: string;
  sql: string;
  timestamp: string;
  ok: boolean;
  rowCount?: number;
}

const HISTORY_KEY = 'query-trace:history:v1';
const MAX_HISTORY = 30;

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
  } catch {
    // Ignore storage quota errors.
  }
}

interface QueryStore {
  sql: string;
  status: EngineStatus;
  engineMessage: string;
  results: QueryResult[];
  activeResultIndex: number;
  error: ExplainedError | null;
  schema: DatabaseSchema | null;
  history: HistoryEntry[];
  setSql: (sql: string) => void;
  setStatus: (status: EngineStatus, message?: string) => void;
  setResults: (results: QueryResult[]) => void;
  setActiveResultIndex: (index: number) => void;
  setError: (error: ExplainedError | null) => void;
  setSchema: (schema: DatabaseSchema | null) => void;
  pushHistory: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

export const useQueryStore = create<QueryStore>((set) => ({
  sql: 'SELECT emp_id, emp_name, job, salary, department_id\nFROM employees\nWHERE salary >= 2500\nORDER BY salary DESC;',
  status: 'idle',
  engineMessage: 'Ready to connect',
  results: [],
  activeResultIndex: 0,
  error: null,
  schema: null,
  history: loadHistory(),
  setSql: (sql) => set({ sql }),
  setStatus: (status, message) =>
    set((s) => ({ status, engineMessage: message ?? s.engineMessage })),
  setResults: (results) => set({ results, activeResultIndex: 0, error: null }),
  setActiveResultIndex: (activeResultIndex) => set({ activeResultIndex }),
  setError: (error) => set({ error, results: [] }),
  setSchema: (schema) => set({ schema }),
  pushHistory: (entry) =>
    set((s) => {
      const next: HistoryEntry[] = [
        {
          ...entry,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
        ...s.history,
      ].slice(0, MAX_HISTORY);
      saveHistory(next);
      return { history: next };
    }),
  clearHistory: () => {
    saveHistory([]);
    set({ history: [] });
  },
}));
