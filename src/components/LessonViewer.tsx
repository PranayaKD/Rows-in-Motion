import { useState } from 'react';
import { CheckCircle2, Eye, Play } from 'lucide-react';
import type { LessonContent } from '../lessons/types';

interface LessonViewerProps {
  lesson: LessonContent;
  completedIds: string[];
  onLoadSql: (sql: string) => void;
  onToggleComplete: (exerciseId: string) => void;
}

export function LessonViewer({
  lesson,
  completedIds,
  onLoadSql,
  onToggleComplete,
}: LessonViewerProps) {
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  return (
    <div className="lesson-doc">
      <h2 className="lesson-title">{lesson.title}</h2>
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
        <h3>Exercises ({completedIds.length}/3)</h3>
        <div className="exercise-list">
          {lesson.exercises.map((ex) => {
            const done = completedIds.includes(ex.id);
            const showHint = !!openHints[ex.id];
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
                {showHint && <p className="exercise-hint">{ex.hint}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
