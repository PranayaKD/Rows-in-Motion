import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

export interface ConceptStep {
  title: string;
  detail: string;
  highlight?: 'table' | 'columns' | 'rows' | 'cell';
}

interface ConceptScenePlayerProps {
  lessonId: string;
  steps: ConceptStep[];
}

export const ConceptScenePlayer: React.FC<ConceptScenePlayerProps> = ({ lessonId, steps }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    setStepIdx(0);
    setPlaying(!reducedMotion);
  }, [lessonId, reducedMotion]);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, Math.round(1800 / speed));
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, steps.length, speed, reducedMotion]);

  const current = steps[stepIdx] ?? steps[0];

  return (
    <div className="flow-canvas" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span className="wsq-callout wsq-callout-ok">
          Concept Scene · {lessonId} · Step {stepIdx + 1}/{steps.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="schema-insert-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause size={12} /> : <Play size={12} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="schema-insert-btn"
            onClick={() => { setStepIdx(0); setPlaying(!reducedMotion); }}
            aria-label="Replay"
          >
            <RotateCcw size={12} />
            <span>Replay</span>
          </button>
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 2)}
            style={{
              height: 26,
              fontSize: 11,
              borderRadius: 6,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--ink)',
              padding: '0 6px',
            }}
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
          </select>
        </div>
      </div>

      <div className="flow-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, background: '#ffffff', border: '1px solid #dce4ee', borderRadius: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{current.title}</div>
        <div style={{ fontSize: 13.5, lineHeight: 1.55, color: '#1f2937' }}>{current.detail}</div>

        <div
          style={{
            marginTop: 6,
            borderRadius: 8,
            border: current.highlight === 'table' ? '2px solid #2d5096' : '1px solid #dce4ee',
            overflow: 'hidden',
            background: '#ffffff',
            color: '#111827',
            transition: 'border-color 200ms ease',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, color: '#111827' }}>
            <thead>
              <tr
                style={{
                  background: current.highlight === 'columns' ? '#dbeafe' : '#f1f5f9',
                  transition: 'background-color 200ms ease',
                }}
              >
                <th style={{ padding: '7px 10px', textAlign: 'left', borderBottom: '1px solid #dce4ee', color: '#111827' }}>emp_id</th>
                <th style={{ padding: '7px 10px', textAlign: 'left', borderBottom: '1px solid #dce4ee', color: '#111827' }}>emp_name</th>
                <th style={{ padding: '7px 10px', textAlign: 'left', borderBottom: '1px solid #dce4ee', color: '#111827' }}>job</th>
                <th style={{ padding: '7px 10px', textAlign: 'right', borderBottom: '1px solid #dce4ee', color: '#111827' }}>salary</th>
              </tr>
            </thead>
            <tbody>
              {[
                [1, 'Aarav', 'Engineer', '82000'],
                [2, 'Diya', 'Analyst', '64000'],
                [3, 'Kabir', 'Manager', '95000'],
              ].map(([id, name, job, sal], rIdx) => (
                <tr
                  key={id}
                  style={{
                    background: current.highlight === 'rows' && rIdx === 1 ? '#dcfce7' : 'transparent',
                    transition: 'background-color 200ms ease',
                  }}
                >
                  <td style={{ padding: '6px 10px', borderBottom: '1px solid #dce4ee' }}>{id}</td>
                  <td
                    style={{
                      padding: '6px 10px',
                      borderBottom: '1px solid #dce4ee',
                      background: current.highlight === 'cell' && rIdx === 0 ? '#e0e7ff' : 'transparent',
                      fontWeight: current.highlight === 'cell' && rIdx === 0 ? 700 : 400,
                    }}
                  >
                    {name}
                  </td>
                  <td style={{ padding: '6px 10px', borderBottom: '1px solid #dce4ee' }}>{job}</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', borderBottom: '1px solid #dce4ee' }}>{sal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
        <button
          type="button"
          className="schema-insert-btn"
          disabled={stepIdx === 0}
          onClick={() => { setPlaying(false); setStepIdx((s) => Math.max(0, s - 1)); }}
        >
          <ChevronLeft size={13} />
          <span>Back</span>
        </button>
        <div style={{ display: 'flex', gap: 6 }}>
          {steps.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => { setPlaying(false); setStepIdx(idx); }}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                background: idx === stepIdx ? 'var(--action)' : 'var(--border-strong)',
              }}
              aria-label={`Go to step ${idx + 1}`}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ height: 28, padding: '0 12px', fontSize: 12 }}
          disabled={stepIdx >= steps.length - 1}
          onClick={() => { setPlaying(false); setStepIdx((s) => Math.min(steps.length - 1, s + 1)); }}
        >
          <span>Next</span>
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};
