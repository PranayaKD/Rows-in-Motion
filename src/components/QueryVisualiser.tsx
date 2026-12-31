import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { planQueryVisualisation, type LogicalStage } from '../visualiser/logicalOrder';
import { mysqlEngine } from '../engine/mysqlWasmEngine';
import type { DatabaseSchema, QueryResult } from '../engine/types';

interface QueryVisualiserProps {
  sql: string;
  schema: DatabaseSchema | null;
  result: QueryResult | null;
  runSeq?: number;
  onRunDemo?: () => void;
}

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

export function QueryVisualiser({ sql, schema, result, runSeq = 0, onRunDemo }: QueryVisualiserProps) {
  const plan = planQueryVisualisation(sql);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sourceRows, setSourceRows] = useState<Record<string, unknown>[]>([]);
  const [sourceCols, setSourceCols] = useState<string[]>([]);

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

  const stageName = activeStage?.stage ?? null;
  const resultRowIds = new Set(
    (result?.rows ?? []).map((row, idx) => getRowId(row, pkCols, idx)),
  );
  const resultColSet = new Set(
    (result?.columns ?? []).map((c) => c.name.toLowerCase()),
  );
  const hasFilterResult = result !== null && resultRowIds.size > 0 && sourceRows.length > 0;
  const isFilterStage = stageName === 'WHERE' || stageName === 'HAVING';
  const isPastFilter =
    hasFilterResult &&
    plan.stages.findIndex((s) => s.stage === 'WHERE' || s.stage === 'HAVING') !== -1 &&
    safeStep > plan.stages.findIndex((s) => s.stage === 'WHERE' || s.stage === 'HAVING');
  const isSelectStage = stageName === 'SELECT' || stageName === 'DISTINCT';
  const isOrderStage = stageName === 'ORDER BY' || stageName === 'LIMIT';
  const isScanStage = stageName === 'FROM' || stageName === 'JOIN';
  const isFinalStage = stageCount <= 1 || safeStep === stageCount - 1;
  const showAppCards = Boolean(result && displayRows.length > 0 && isFinalStage);

  useEffect(() => {
    setStep(0);
    setHoveredId(null);
    if (runSeq > 0 && stageCount > 1) {
      setPlaying(true);
    } else {
      setPlaying(false);
    }
  }, [runSeq, stageCount]);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
    setHoveredId(null);
  }, [sql]);

  // Fetch up to 30 actual source rows from mysql-wasm for 3-way row tracking.
  useEffect(() => {
    if (!sourceTableName || !sourceTableInfo) {
      setSourceRows([]);
      setSourceCols([]);
      return;
    }
    let cancelled = false;
    mysqlEngine
      .run(`SELECT * FROM \`${sourceTableInfo.name}\` LIMIT 30;`)
      .then((res) => {
        if (cancelled || !res[0]) return;
        setSourceRows(res[0].rows);
        setSourceCols(res[0].columns.slice(0, 4).map((c) => c.name));
      })
      .catch(() => {
        if (!cancelled) {
          setSourceRows([]);
          setSourceCols([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [sourceTableName, sourceTableInfo]);

  useEffect(() => {
    if (!playing || stageCount <= 1) return;
    const id = window.setInterval(() => {
      setStep((prev) => {
        if (prev + 1 >= stageCount) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing, stageCount]);

  // Keyboard shortcuts matching wellstructuredqueries.com: ← → step, R replay, P play/pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setPlaying(false);
        setStep((prev) => Math.min(stageCount - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setPlaying(false);
        setStep((prev) => Math.max(0, prev - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setStep(0);
        setPlaying(true);
      } else if (e.key.toLowerCase() === 'p') {
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stageCount]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: pan.x, oy: pan.y };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    setPan({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
    });
  };

  const onPointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const onWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      setZoom((z) => Math.min(1.6, Math.max(0.6, Number((z + delta).toFixed(2)))));
    }
  };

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

        <div className="viz-pill-toolbar" aria-label="Canvas playback and zoom controls">
          {onRunDemo && !result && (
            <button
              type="button"
              className="btn-primary"
              style={{ height: 26, padding: '0 10px', fontSize: 11.5, marginRight: 4 }}
              onClick={onRunDemo}
            >
              <Play size={11} />
              <span>Run demo</span>
            </button>
          )}
          <button
            type="button"
            className="viz-tool-btn"
            aria-label={playing ? 'Pause playback' : 'Play stages'}
            title={playing ? 'Pause' : 'Play'}
            onClick={() => {
              if (!playing && safeStep >= stageCount - 1) setStep(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className="viz-tool-btn"
            aria-label="Replay from step 1"
            title="Replay"
            onClick={() => {
              setStep(0);
              setPlaying(true);
            }}
          >
            <RotateCcw size={14} />
          </button>
          <span className="viz-tool-divider" aria-hidden="true" />
          <button
            type="button"
            className="viz-tool-btn"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
          >
            <Minus size={14} />
          </button>
          <button
            type="button"
            className="viz-tool-btn"
            aria-label="Reset view"
            title="Fit view"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            <Maximize2 size={13} />
          </button>
          <button
            type="button"
            className="viz-tool-btn"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
          >
            <Plus size={14} />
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

      <div
        className={`viz-pan-area ${dragging ? 'is-grabbing' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheelZoom}
        title=""
      >
        <div
          className="viz-flow-wsq viz-zoom-wrap"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'top center',
          }}
        >
          {/* Left stack: DATABASE (top-left) + QUERY RESULT (bottom-left) */}
          <div className="viz-wsq-left">
          {/* Column 1: DATABASE (actual source rows, 3-way linked hover) */}
          <div className="flow-box">
            <div className="flow-box-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>DATABASE</span>
              {result && (
                <span className="wsq-callout wsq-callout-ok">still all here</span>
              )}
            </div>
            <div className="flow-table-card">
              <div className="flow-table-head">
                <span className="mono">{sourceTableName ?? 'table'}</span>
                <span className="flow-count-pill">
                  {sourceTableInfo ? `${sourceTableInfo.rowCount} rows` : '—'}
                </span>
              </div>
              <div className="flow-table-body">
                {sourceRows.length > 0 ? (
                  <div className={`linked-rows ${hoveredId ? 'has-hover' : ''}`}>
                    {sourceRows.map((row, idx) => {
                      const rowId = getRowId(row, pkCols, idx);
                      const isHot = hoveredId === rowId;
                      const isExcluded = hasFilterResult && !resultRowIds.has(rowId);
                      const motionClass =
                        isFilterStage && isExcluded
                          ? 'qt-row-rejected'
                          : isPastFilter && isExcluded
                            ? 'qt-row-removed'
                            : isScanStage
                              ? 'qt-row-scanned'
                              : '';
                      return (
                        <div
                          key={`${rowId}-${stageName ?? 'init'}`}
                          className={`linked-row ${isHot ? 'is-hot' : ''} ${motionClass}`}
                          style={isScanStage ? { animationDelay: `${idx * 25}ms` } : undefined}
                          onMouseEnter={() => setHoveredId(rowId)}
                          onMouseLeave={() => setHoveredId(null)}
                        >
                          {sourceCols.map((col) => {
                            const colDimmed =
                              isSelectStage &&
                              resultColSet.size > 0 &&
                              !resultColSet.has(col.toLowerCase());
                            return (
                              <span
                                key={col}
                                className={`linked-cell mono ${colDimmed ? 'qt-col-dimmed' : ''}`}
                              >
                                {formatShort(row[col])}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flow-empty">Source rows appear once MySQL loads.</div>
                )}
              </div>
            </div>
          </div>

          {/* Column 2: QUERY RESULT (3-way linked hover) */}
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
                  <div className={`linked-rows ${hoveredId ? 'has-hover' : ''}`}>
                    {displayRows.map((row, idx) => {
                      const rowId = getRowId(row, pkCols, idx);
                      const isHot = hoveredId === rowId;
                      const resMotionClass = isOrderStage
                        ? 'qt-row-reorder'
                        : isSelectStage
                          ? 'qt-cell-filled'
                          : '';
                      return (
                        <div
                          key={`${rowId}-${stageName ?? 'res'}`}
                          className={`linked-row ${isHot ? 'is-hot' : ''} ${resMotionClass}`}
                          style={{ animationDelay: `${idx * 35}ms` }}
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
                  <div className="flow-empty">Run a query to fill the result.</div>
                )}
              </div>
            </div>
          </div>
          </div>

          {/* Column 3: APP preview (3-way linked hover + skeleton loader) */}
          <div className="flow-box viz-wsq-right">
            <div className="flow-box-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>APP</span>
              {showAppCards ? (
                <span className="wsq-callout wsq-callout-ok">
                  ✓ {result?.rows.length ?? 0} rows → {displayRows.length} cards
                </span>
              ) : (
                <span className="wsq-callout">
                  {result ? 'running stages...' : 'waiting for a query'}
                </span>
              )}
            </div>
            <div className="flow-app-frame flow-iphone-frame">
              <div className="flow-iphone-island" aria-hidden="true" />
              <div className="flow-app-chrome mono">app.rowsinmotion.local</div>
              {showAppCards ? (
                <div className={`flow-tiles ${hoveredId ? 'has-hover' : ''}`}>
                  {displayRows.map((row, idx) => {
                    const rowId = getRowId(row, pkCols, idx);
                    const isHot = hoveredId === rowId;
                    const titleKey = displayCols[1]?.name ?? displayCols[0]?.name;
                    const subKey = displayCols[2]?.name;
                    const valKey = displayCols[displayCols.length - 1]?.name;
                    return (
                      <div
                        key={`${rowId}-${runSeq}-card`}
                        className={`flow-tile qt-card-arrive ${isHot ? 'is-hot' : ''}`}
                        style={{ animationDelay: `${idx * 75}ms` }}
                        onMouseEnter={() => setHoveredId(rowId)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        <div className="flow-tile-title">
                          {titleKey ? formatShort(row[titleKey]) : `Row ${idx + 1}`}
                        </div>
                        <div className="flow-tile-meta">
                          <span className="flow-tile-sub">
                            {subKey ? formatShort(row[subKey]) : ''}
                          </span>
                          {valKey && valKey !== titleKey && (
                            <strong className="mono">{formatShort(row[valKey])}</strong>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flow-skeletons" aria-label="Waiting for query results">
                  <div className="flow-waiting-pill mono">
                    {result ? 'running query stages...' : 'waiting for rows...'}
                  </div>
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flow-skeleton-card">
                      <span className="skel-dot" />
                      <span className="skel-lines">
                        <span className="skel-line skel-short" />
                        <span className="skel-line" />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom step bar matching wellstructuredqueries.com */}
      <div className="viz-bottom-stepper" aria-label="Step navigation">
        <button
          type="button"
          className="icon-btn"
          disabled={safeStep <= 0}
          onClick={() => {
            setPlaying(false);
            setStep((s) => Math.max(0, s - 1));
          }}
        >
          ← Back
        </button>

        <div className="viz-step-track">
          {plan.stages.map((item, idx) => (
            <div key={item.stage} className="viz-step-node-wrap">
              {idx > 0 && <span className={`viz-step-line ${idx <= safeStep ? 'done' : ''}`} />}
              <button
                type="button"
                className={`viz-step-chip ${idx === safeStep ? 'active' : idx < safeStep ? 'done' : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setStep(idx);
                }}
              >
                <span className="viz-step-num">{idx + 1}</span>
                <span>{item.stage}</span>
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={safeStep >= stageCount - 1}
          onClick={() => {
            setPlaying(false);
            setStep((s) => Math.min(stageCount - 1, s + 1));
          }}
        >
          {safeStep < stageCount - 1 ? `Next: ${plan.stages[safeStep + 1].stage} →` : 'Done'}
        </button>
      </div>
    </div>
  );
}
