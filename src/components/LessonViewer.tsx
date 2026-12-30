import { useState } from 'react';
import { CheckCircle2, Eye, Play } from 'lucide-react';
import type { LessonContent, LessonExercise } from '../lessons/types';
import { compareResultSets } from '../lessons/checkResult';
import { mysqlEngine } from '../engine/mysqlWasmEngine';

interface LessonViewerProps {
  lesson: LessonContent;
  activeSectionTitle?: string | null;
  currentSql: string;
  completedIds: string[];
  onLoadSql: (sql: string) => void;
  onToggleComplete: (exerciseId: string) => void;
}

export function LessonViewer({
  lesson,
  activeSectionTitle,
  currentSql,
  completedIds,
  onLoadSql,
  onToggleComplete,
}: LessonViewerProps) {
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  const checkExercise = async (ex: LessonExercise) => {
    try {
      const [actualRes, expectedRes] = await Promise.all([
        mysqlEngine.run(currentSql),
        mysqlEngine.run(ex.solutionSql),
      ]);
      const actual = actualRes[actualRes.length - 1];
      const expected = expectedRes[expectedRes.length - 1];
      if (!actual || !expected) {
        setFeedback((f) => ({
          ...f,
          [ex.id]: { ok: false, text: 'Run a SELECT query in the editor first.' },
        }));
        return;
      }
      const outcome = compareResultSets(actual, expected, ex.orderMatters);
      if (outcome.pass) {
        setFeedback((f) => ({ ...f, [ex.id]: { ok: true, text: 'Correct! Result set matches.' } }));
        if (!completedIds.includes(ex.id)) onToggleComplete(ex.id);
      } else {
        setFeedback((f) => ({
          ...f,
          [ex.id]: { ok: false, text: outcome.reason ?? 'Result does not match yet.' },
        }));
      }
    } catch (err) {
      setFeedback((f) => ({
        ...f,
        [ex.id]: { ok: false, text: err instanceof Error ? err.message : 'Query error.' },
      }));
    }
  };

  return (
    <div className="lesson-doc">
      {activeSectionTitle && (
        <div className="lesson-section-pill mono">Focus: {activeSectionTitle}</div>
      )}
      <h2 className="lesson-title">{activeSectionTitle ?? lesson.title}</h2>
      <p className="lesson-summary">{lesson.summary}</p>

      <div className="lesson-section">
        <h3>Concept</h3>
        {lesson.explanation.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <div className="lesson-section">
        <h3>Syntax</h3>
        <pre className="lesson-code">{lesson.syntax}</pre>
      </div>

      <div className="lesson-section">
        <div className="lesson-section-head">
          <h3>Example</h3>
          <button
            type="button"
            className="schema-insert-btn"
            onClick={() => onLoadSql(lesson.exampleSql)}
          >
            <Play size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Load in editor
          </button>
        </div>
        <pre className="lesson-code">{lesson.exampleSql}</pre>
      </div>

      <div className="lesson-section lesson-mistake">
        <h3>Common Mistake</h3>
        <pre className="lesson-code">{lesson.commonMistake.badSql}</pre>
        <p>{lesson.commonMistake.whyWrong}</p>
        <pre className="lesson-code">{lesson.commonMistake.fixedSql}</pre>
      </div>

      <div className="lesson-section">
        <h3>Exercises ({completedIds.filter((id) => lesson.exercises.some((e) => e.id === id)).length}/3)</h3>
        <div className="exercise-list">
          {lesson.exercises.map((ex) => {
            const done = completedIds.includes(ex.id);
            const showHint = !!openHints[ex.id];
            const fb = feedback[ex.id];
            return (
              <div key={ex.id} className={`exercise-card ${done ? 'done' : ''}`}>
                <div className="exercise-head">
                  <span className={`diff-badge diff-${ex.difficulty}`}>{ex.difficulty}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onToggleComplete(ex.id)}
                  >
                    <CheckCircle2 size={12} />
                    <span>{done ? 'Done' : 'Mark done'}</span>
                  </button>
                </div>
                <p className="exercise-prompt">{ex.prompt}</p>
                <div className="exercise-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => checkExercise(ex)}
                  >
                    Check answer
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setOpenHints((h) => ({ ...h, [ex.id]: !showHint }))}
                  >
                    <Eye size={12} />
                    <span>{showHint ? 'Hide hint' : 'Show hint'}</span>
                  </button>
                  <button
                    type="button"
                    className="schema-insert-btn"
                    onClick={() => onLoadSql(ex.solutionSql)}
                  >
                    Load solution
                  </button>
                </div>
                {fb && (
                  <p className={fb.ok ? 'exercise-pass' : 'exercise-fail'}>{fb.text}</p>
                )}
                {showHint && <p className="exercise-hint">{ex.hint}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
