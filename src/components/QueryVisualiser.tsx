import { useEffect, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { planQueryVisualisation } from '../visualiser/logicalOrder';

interface QueryVisualiserProps {
  sql: string;
}

const SPEEDS = [0.5, 1, 2] as const;

export function QueryVisualiser({ sql }: QueryVisualiserProps) {
  const plan = planQueryVisualisation(sql);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);

  const stageCount = plan.stages.length;
  const safeStep = stageCount > 0 ? Math.min(step, stageCount - 1) : 0;
  const activeStage = plan.stages[safeStep];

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
              {item.stage}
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
        <div className="viz-active-row">
          <span className="viz-active-badge">{activeStage.stage}</span>
          <code className="viz-snippet">{activeStage.snippet}</code>
          <span className="viz-cap mono">max {plan.maxRowsPerTable} rows/table</span>
        </div>
      )}
    </div>
  );
}
