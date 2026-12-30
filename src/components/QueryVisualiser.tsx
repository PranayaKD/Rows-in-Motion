import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { planQueryVisualisation, type LogicalStage } from '../visualiser/logicalOrder';
import type { DatabaseSchema, QueryResult } from '../engine/types';

interface QueryVisualiserProps {
  sql: string;
  schema: DatabaseSchema | null;
  result: QueryResult | null;
}

const SPEEDS = [0.5, 1, 2] as const;

const STAGE_HELP: Record<LogicalStage, string> = {
  FROM: 'Load all rows from the source table(s).',
  JOIN: 'Match and combine rows from joined tables using ON.',
  WHERE: 'Filter individual rows before grouping. Non-matching rows are removed.',
  'GROUP BY': 'Bucket matching rows by the grouping column(s).',
  HAVING: 'Filter grouped buckets using aggregate conditions.',
  SELECT: 'Compute expressions and keep only the projected columns.',
  DISTINCT: 'Remove duplicate row combinations from the result.',
  'ORDER BY': 'Sort the remaining rows by the specified key(s).',
  LIMIT: 'Keep only the requested slice of rows.',
};

function extractSourceTable(fromSnippet: string | undefined): string | null {
  if (!fromSnippet) return null;
  const match = fromSnippet.match(/\bFROM\s+`?([a-zA-Z0-9_]+)`?/i);
  return match ? match[1] : null;
}

export function QueryVisualiser({ sql, schema, result }: QueryVisualiserProps) {
  const plan = planQueryVisualisation(sql);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);

  const stageCount = plan.stages.length;
  const safeStep = stageCount > 0 ? Math.min(step, stageCount - 1) : 0;
  const activeStage = plan.stages[safeStep];

  const fromStage = plan.stages.find((s) => s.stage === 'FROM');
  const sourceTableName = extractSourceTable(fromStage?.snippet);
  const sourceTableInfo = schema?.tables.find(
    (t) => t.name.toLowerCase() === sourceTableName?.toLowerCase(),
  );

  useEffect(() => {
    setStep(0);
    setPlaying(false);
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
    <div className="viz-strip">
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
        <div className="viz-flow">
          <div className="viz-card">
            <div className="viz-card-head">
              <span>SOURCE</span>
              <span className="mono">{sourceTableInfo ? `${sourceTableInfo.rowCount} rows` : '—'}</span>
            </div>
            <div className="viz-card-body mono">{sourceTableName ?? 'table'}</div>
            <div className="viz-card-foot">
              {sourceTableInfo ? `${sourceTableInfo.columns.length} columns` : 'Run to inspect'}
            </div>
          </div>

          <ArrowRight size={16} className="viz-arrow" aria-hidden="true" />

          <div className="viz-card viz-card-active">
            <div className="viz-card-head">
              <span>
                STEP {safeStep + 1} / {stageCount} · {activeStage.stage}
              </span>
            </div>
            <code className="viz-card-snippet">{activeStage.snippet}</code>
            <div className="viz-card-foot">{STAGE_HELP[activeStage.stage]}</div>
          </div>

          <ArrowRight size={16} className="viz-arrow" aria-hidden="true" />

          <div className="viz-card viz-card-result">
            <div className="viz-card-head">
              <span>RESULT</span>
              <span className="mono">{result ? `${result.rows.length} rows` : '—'}</span>
            </div>
            <div className="viz-card-body mono">
              {result ? `${result.columns.length} columns` : 'Not run yet'}
            </div>
            <div className="viz-card-foot">
              {result ? `${result.executionTimeMs.toFixed(1)} ms` : 'Press Ctrl+Enter'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
