import { useState } from 'react';
import { CheckCircle2, Eye, Play } from 'lucide-react';
import type { LessonContent, LessonExercise } from '../lessons/types';
import type { CommandEntry, SectionScope } from '../lessons/sectionCommands';
import type { SubtopicContent } from '../lessons/subtopicContent';
import { compareResultSets } from '../lessons/checkResult';
import { mysqlEngine } from '../engine/mysqlWasmEngine';

interface LessonViewerProps {
  lesson: LessonContent;
  activeSectionTitle?: string | null;
  activeSectionScope?: SectionScope | null;
  activeSubtopic?: SubtopicContent | null;
  activeCommand?: CommandEntry | null;
  onSelectCommand?: (commandId: string | null) => void;
  currentSql: string;
  completedIds: string[];
  onLoadSql: (sql: string) => void;
  onRunInCanvas?: (sql: string) => void;
  onToggleComplete: (exerciseId: string) => void;
}

function renderBullets(text: string) {
  const parts = text
    .split(/(?<=[.!?])\s+|\s*;\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 1) return <p>{text}</p>;
  return (
    <ul className="lesson-bullets">
      {parts.map((item, idx) => (
        <li key={idx}>{item}</li>
      ))}
    </ul>
  );
}

export function LessonViewer({
  lesson,
  activeSectionTitle,
  activeSectionScope,
  activeSubtopic,
  activeCommand,
  onSelectCommand,
  currentSql,
  completedIds,
  onLoadSql,
  onRunInCanvas,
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

  if (activeCommand && activeSectionScope) {
    return (
      <div className="lesson-doc">
        <div className="lesson-section-pill mono">
          {activeSectionScope.title} / {activeCommand.name}
        </div>
        <h2 className="lesson-title">{activeCommand.name}</h2>
        <p className="lesson-summary">{activeCommand.summary}</p>
        <div className="lesson-section">
          <h3>How it works</h3>
          <p>{activeCommand.explanation}</p>
        </div>
        <div className="lesson-section">
          <h3>Syntax</h3>
          <pre className="lesson-code">{activeCommand.syntax}</pre>
        </div>
        <div className="lesson-section">
          <div className="lesson-section-head">
            <h3>Example</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {onRunInCanvas && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                  onClick={() => onRunInCanvas(activeCommand.exampleSql)}
                >
                  <Play size={10} />
                  <span>Run in canvas</span>
                </button>
              )}
              <button
                type="button"
                className="schema-insert-btn"
                onClick={() => onLoadSql(activeCommand.exampleSql)}
              >
                <Play size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                Load in editor
              </button>
            </div>
          </div>
          <pre className="lesson-code">{activeCommand.exampleSql}</pre>
        </div>
        {onSelectCommand && (
          <button type="button" className="icon-btn" onClick={() => onSelectCommand(null)}>
            Back to {activeSectionScope.title}
          </button>
        )}
      </div>
    );
  }

  if (activeSubtopic) {
    return (
      <div className="lesson-doc qt-row-reorder">
        <div className="lesson-section-pill mono">
          {activeSubtopic.id} · {activeSubtopic.title}
        </div>
        <h2 className="lesson-title">{activeSubtopic.title}</h2>
        <p className="lesson-summary">{activeSubtopic.summary}</p>
        {activeSubtopic.definition && (
          <div className="lesson-section">
            <h3>1. Definition</h3>
            {renderBullets(activeSubtopic.definition)}
          </div>
        )}
        <div className="lesson-section">
          <h3>2. Concept</h3>
          {renderBullets(activeSubtopic.concept)}
        </div>
        <div className="lesson-section">
          <h3>3. How MySQL works</h3>
          {renderBullets(activeSubtopic.howItWorks)}
        </div>
        <div className="lesson-section">
          <h3>4. Syntax</h3>
          <pre className="lesson-code">{activeSubtopic.syntax}</pre>
        </div>
        <div className="lesson-section">
          <div className="lesson-section-head">
            <h3>5. Example</h3>
            <div style={{ display: 'flex', gap: 6 }}>
              {onRunInCanvas && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                  onClick={() => onRunInCanvas(activeSubtopic.exampleSql)}
                >
                  <Play size={10} />
                  <span>Run in canvas</span>
                </button>
              )}
              <button
                type="button"
                className="schema-insert-btn"
                onClick={() => onLoadSql(activeSubtopic.exampleSql)}
              >
                <Play size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                Load in editor
              </button>
            </div>
          </div>
          <pre className="lesson-code">{activeSubtopic.exampleSql}</pre>
        </div>
        {activeSubtopic.outputExplanation && (
          <div className="lesson-section">
            <h3>6. Output explanation</h3>
            {renderBullets(activeSubtopic.outputExplanation)}
          </div>
        )}
        {activeSubtopic.typesAndVariations && (
          <div className="lesson-section">
            <h3>7. Types and variations</h3>
            {renderBullets(activeSubtopic.typesAndVariations)}
          </div>
        )}
        {activeSubtopic.realWorld && (
          <div className="lesson-section">
            <h3>8. Real-world applications</h3>
            {renderBullets(activeSubtopic.realWorld)}
          </div>
        )}
        <div className="lesson-section lesson-mistake">
          <h3>9. Common mistakes</h3>
          {renderBullets(activeSubtopic.commonMistake)}
        </div>
        {activeSubtopic.interviewQa && (
          <div className="lesson-section">
            <h3>10. Interview question</h3>
            <p>
              <strong>Q:</strong> {activeSubtopic.interviewQa.question}
            </p>
            <p>
              <strong>A:</strong> {activeSubtopic.interviewQa.answer}
            </p>
          </div>
        )}
        {activeSubtopic.practicePrompt && (
          <div className="lesson-section">
            <h3>Practice exercise</h3>
            <p>{activeSubtopic.practicePrompt}</p>
          </div>
        )}
      </div>
    );
  }

  if (activeSectionScope) {
    return (
      <div className="lesson-doc">
        <div className="lesson-section-pill mono">Focus: {activeSectionScope.title}</div>
        <h2 className="lesson-title">{activeSectionScope.title}</h2>
        <p className="lesson-summary">{activeSectionScope.summary}</p>
        <div className="lesson-section">
          <h3>Commands in this category ({activeSectionScope.commands.length})</h3>
          <div className="exercise-list">
            {activeSectionScope.commands.map((cmd) => (
              <div key={cmd.id} className="exercise-card">
                <div className="exercise-head">
                  <strong className="mono">{cmd.name}</strong>
                  {onSelectCommand && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => onSelectCommand(cmd.id)}
                    >
                      Open {cmd.name}
                    </button>
                  )}
                </div>
                <p className="exercise-prompt">{cmd.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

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
          <div style={{ display: 'flex', gap: 6 }}>
            {onRunInCanvas && (
              <button
                type="button"
                className="btn-primary"
                style={{ height: 24, padding: '0 8px', fontSize: 11 }}
                onClick={() => onRunInCanvas(lesson.exampleSql)}
              >
                <Play size={10} />
                <span>Run in canvas</span>
              </button>
            )}
            <button
              type="button"
              className="schema-insert-btn"
              onClick={() => onLoadSql(lesson.exampleSql)}
            >
              <Play size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Load in editor
            </button>
          </div>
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
        <h3>
          Exercises ({completedIds.filter((id) => lesson.exercises.some((e) => e.id === id)).length}
          /3)
        </h3>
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
                  <button type="button" className="btn-primary" onClick={() => checkExercise(ex)}>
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
                {fb && <p className={fb.ok ? 'exercise-pass' : 'exercise-fail'}>{fb.text}</p>}
                {showHint && <p className="exercise-hint">{ex.hint}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
