import { useEffect, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { planQueryVisualisation, type LogicalStage } from '../visualiser/logicalOrder';
import type { DatabaseSchema, QueryResult } from '../engine/types';

interface QueryVisualiserProps {
  sql: string;
  schema: DatabaseSchema | null;
  result: QueryResult | null;
}

const SPEEDS = [0.5, 1, 2] as const;

const STAGE_HELP: Record<LogicalStage, string> = {
  FROM: 'Load rows from the source table(s). The original table is never modified.',
  JOIN: 'Match and combine rows from joined tables using ON.',
  WHERE: 'Filter individual rows before grouping. Non-matching rows are excluded.',
  'GROUP BY': 'Bucket matching rows by the grouping column(s).',
  HAVING: 'Filter grouped buckets using aggregate conditions.',
  SELECT: 'Compute expressions and keep only the requested columns.',
  DISTINCT: 'Remove duplicate row combinations from the result.',
  'ORDER BY': 'Sort the remaining rows by the specified key(s).',
  LIMIT: 'Keep only the requested slice of rows.',
};

function extractSourceTable(fromSnippet: string | undefined): string | null {
  if (!fromSnippet) return null;
  const match = fromSnippet.match(/\bFROM\s+`?([a-zA-Z0-9_]+)`?/i);
  return match ? match[1] : null;
}

function getRowId(row: Record<string, unknown>, pkCols: string[], fallbackIdx: number): string {
  if (pkCols.length > 0) {
    const parts = pkCols
      .map((pk) => {
        const key = Object.keys(row).find((k) => k.toLowerCase() === pk.toLowerCase());
        return key !== undefined ? String(row[key] ?? '') : null;
      })
      .filter((v) => v !== null);
    if (parts.length === pkCols.length) return parts.join('|');
  }
  return `idx:${fallbackIdx}`;
}

function formatShort(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  return String(val);
}

export function QueryVisualiser({ sql, schema, result }: QueryVisualiserProps) {
  const plan = planQueryVisualisation(sql);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const stageCount = plan.stages.length;
  const safeStep = stageCount > 0 ? Math.min(step, stageCount - 1) : 0;
  const activeStage = plan.stages[safeStep];

  const fromStage = plan.stages.find((s) => s.stage === 'FROM');
  const sourceTableName = extractSourceTable(fromStage?.snippet);
  const sourceTableInfo = schema?.tables.find(
    (t) => t.name.toLowerCase() === sourceTableName?.toLowerCase(),
  );
  const pkCols = sourceTableInfo?.primaryKey ?? [];

  const displayRows = (result?.rows ?? []).slice(0, 12);
  const displayCols = (result?.columns ?? []).slice(0, 4);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
    setHoveredId(null);
  }, [sql]);

  useEffect(() => {
    if (!playing || stageCount <= 1) return;
    const ms = Math.round(1200 / SPEEDS[speedIdx]);
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev + 1 >= stageCount) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, speedIdx, stageCount]);

  if (!plan.supported) {
    return (
      <div className="viz-unsupported">
        <span className="viz-label">Visualiser</span>
        <span>{plan.reason}</span>
      </div>
    );
  }

  return (
    <div className="viz-strip viz-grid-bg">
      <div className="viz-top">
        <div className="viz-stages" role="tablist" aria-label="Logical execution stages">
          {plan.stages.map((item, idx) => (
            <button
              key={item.stage}
              type="button"
              role="tab"
              aria-selected={idx === safeStep}
              className={`viz-pill ${idx === safeStep ? 'active' : idx < safeStep ? 'done' : ''}`}
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
            >
              {idx + 1}. {item.stage}
            </button>
          ))}
        </div>

        <div className="viz-controls">
          <button
            type="button"
            className="icon-btn"
            aria-label="Previous stage"
            disabled={safeStep === 0}
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
          >
            <SkipBack size={13} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label={playing ? 'Pause playback' : 'Play stages'}
            onClick={() => {
              if (!playing && safeStep >= stageCount - 1) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Next stage"
            disabled={safeStep >= stageCount - 1}
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(stageCount - 1, s + 1));
            }}
          >
            <SkipForward size={13} />
          </button>
          <button
            type="button"
            className="icon-btn mono"
            aria-label="Change playback speed"
            onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
          >
            {SPEEDS[speedIdx]}x
          </button>
        </div>
      </div>

      {activeStage && (
        <div className="viz-stage-banner">
          <span className="viz-active-badge">
            STEP {safeStep + 1} / {stageCount} · {activeStage.stage}
          </span>
          <code className="viz-snippet">{activeStage.snippet}</code>
          <span className="viz-stage-help">{STAGE_HELP[activeStage.stage]}</span>
        </div>
      )}

      <div className="viz-flow-3">
        <div className="flow-box">
          <div className="flow-box-label">DATABASE</div>
          <div className="flow-table-card">
            <div className="flow-table-head">
              <span className="mono">{sourceTableName ?? 'table'}</span>
              <span className="flow-count-pill">
                {sourceTableInfo ? `${sourceTableInfo.rowCount} rows` : '—'}
              </span>
            </div>
            <div className="flow-table-body">
              {sourceTableInfo ? (
                sourceTableInfo.columns.slice(0, 6).map((col) => (
                  <div key={col.name} className="flow-meta-row">
                    <span className="mono">{col.name}</span>
                    <span className="mono flow-muted">{col.type}</span>
                  </div>
                ))
              ) : (
                <div className="flow-empty">Run a query to inspect table schema.</div>
              )}
            </div>
          </div>
        </div>

        <div className="flow-box">
          <div className="flow-box-label">QUERY RESULT</div>
          <div className="flow-table-card">
            <div className="flow-table-head">
              <span className="mono">result</span>
              <span className="flow-count-pill">
                {result ? `${result.rows.length} rows` : 'no query yet'}
              </span>
            </div>
            <div className="flow-table-body">
              {result && displayRows.length > 0 ? (
                <div className="linked-rows">
                  {displayRows.map((row, idx) => {
                    const rowId = getRowId(row, pkCols, idx);
                    const isHot = hoveredId === rowId;
                    return (
                      <div
                        key={rowId}
                        className={`linked-row ${isHot ? 'is-hot' : ''}`}
                        onMouseEnter={() => setHoveredId(rowId)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        {displayCols.map((col) => (
                          <span key={col.name} className="linked-cell mono">
                            {formatShort(row[col.name])}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flow-empty">Press Ctrl+Enter to populate result rows.</div>
              )}
            </div>
          </div>
        </div>

        <div className="flow-box">
          <div className="flow-box-label">
            APP{' '}
            {result && (
              <span className="flow-status-ok">
                {result.rows.length} rows → {displayRows.length} tiles
              </span>
            )}
          </div>
          <div className="flow-app-frame">
            <div className="flow-app-chrome mono">app.rowsinmotion.local</div>
            {result && displayRows.length > 0 ? (
              <div className="flow-tiles">
                {displayRows.map((row, idx) => {
                  const rowId = getRowId(row, pkCols, idx);
                  const isHot = hoveredId === rowId;
                  const titleKey = displayCols[1]?.name ?? displayCols[0]?.name;
                  const subKey = displayCols[2]?.name;
                  const valKey = displayCols[displayCols.length - 1]?.name;
                  return (
                    <div
                      key={rowId}
                      className={`flow-tile ${isHot ? 'is-hot' : ''}`}
                      onMouseEnter={() => setHoveredId(rowId)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <div className="flow-tile-title">
                        {titleKey ? formatShort(row[titleKey]) : `Row ${idx + 1}`}
                      </div>
                      <div className="flow-tile-meta">
                        <span>{subKey ? formatShort(row[subKey]) : ''}</span>
                        {valKey && valKey !== titleKey && (
                          <strong className="mono">{formatShort(row[valKey])}</strong>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flow-empty">Waiting for rows...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
