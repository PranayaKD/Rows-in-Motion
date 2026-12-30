import { useEffect, useState } from 'react';
import { Moon, PanelLeftClose, PanelLeftOpen, Play, RotateCcw, Square, Sun } from 'lucide-react';
import { SqlEditor } from './components/SqlEditor';
import { ResultGrid } from './components/ResultGrid';
import { SchemaBrowser } from './components/SchemaBrowser';
import { QueryHistory } from './components/QueryHistory';
import { QueryVisualiser } from './components/QueryVisualiser';
import { SQL_SYLLABUS } from './lessons/syllabus';
import { MODULE_LESSONS } from './lessons/moduleLessons';
import { MODULE_LESSONS_PART2 } from './lessons/moduleLessonsPart2';
import { MODULE_LESSONS_PART3 } from './lessons/moduleLessonsPart3';
import { LessonViewer } from './components/LessonViewer';

const ALL_LESSONS = { ...MODULE_LESSONS, ...MODULE_LESSONS_PART2, ...MODULE_LESSONS_PART3 };
import { APP_CONFIG } from './config/appConfig';
import { useQueryStore } from './store/useQueryStore';
import { explainMySQLError } from './engine/mysqlErrors';
import { splitSqlStatements } from './engine/sqlSplit';
import { mysqlEngine } from './engine/mysqlWasmEngine';

type MobileTab = 'lesson' | 'query' | 'visual';
type RailTab = 'chapters' | 'schema' | 'history';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [activeModuleId, setActiveModuleId] = useState<string>('m1');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [runSeq, setRunSeq] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('visual');
  const [railTab, setRailTab] = useState<RailTab>('chapters');
  const [railOpen, setRailOpen] = useState(true);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rows-in-motion:progress:v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const toggleComplete = (exerciseId: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(exerciseId)
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId];
      try {
        localStorage.setItem('rows-in-motion:progress:v1', JSON.stringify(next));
      } catch {
        // Ignore quota errors.
      }
      return next;
    });
  };
  const activeLesson = ALL_LESSONS[activeModuleId] ?? null;
  const activeModuleTitle =
    SQL_SYLLABUS.flatMap((l) => l.modules).find((m) => m.id === activeModuleId)?.title ??
    'Introduction to Databases and SQL';

  const {
    sql,
    status,
    engineMessage,
    results,
    activeResultIndex,
    error,
    schema,
    history,
    setSql,
    setStatus,
    setResults,
    setActiveResultIndex,
    setError,
    setSchema,
    pushHistory,
    clearHistory,
  } = useQueryStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading', 'Loading MySQL WASM...');
    mysqlEngine
      .init()
      .then(() => mysqlEngine.getSchema())
      .then((loadedSchema) => {
        if (cancelled) return;
        setSchema(loadedSchema);
        setStatus('ready', 'MySQL 9.7 ready');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(explainMySQLError(err));
        setStatus('error', 'Engine load failed');
      });
    return () => {
      cancelled = true;
    };
  }, [setError, setSchema, setStatus]);

  const handleRun = async (queryText: string) => {
    const statements = splitSqlStatements(queryText);
    if (statements.length === 0) return;

    setStatus('running', 'Running...');
    try {
      const res = await mysqlEngine.run(queryText);
      setResults(res);
      setRunSeq((n) => n + 1);
      setStatus('ready', 'MySQL 9.7 ready');
      const totalRows = res.reduce((acc, r) => acc + r.rows.length, 0);
      pushHistory({ sql: queryText.trim(), ok: true, rowCount: totalRows });
      const refreshed = await mysqlEngine.getSchema();
      setSchema(refreshed);
    } catch (err) {
      setError(explainMySQLError(err));
      setStatus('ready', 'MySQL 9.7 ready');
      pushHistory({ sql: queryText.trim(), ok: false });
    }
  };

  const handleReset = async () => {
    setStatus('running', 'Resetting database...');
    try {
      await mysqlEngine.reset();
      const refreshed = await mysqlEngine.getSchema();
      setSchema(refreshed);
      setError(null);
      setResults([]);
      setStatus('ready', 'Database reset');
    } catch (err) {
      setError(explainMySQLError(err));
      setStatus('error', 'Reset failed');
    }
  };

  const handleCancel = () => {
    setStatus('idle', 'Cancelled');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" title={APP_CONFIG.tagline}>
          <button
            type="button"
            className="sidebar-toggle-btn"
            onClick={() => setRailOpen((o) => !o)}
            aria-label={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            title={railOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {railOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
          </button>
          <span className="brand-mark" aria-hidden="true">
            {APP_CONFIG.shortMark}
          </span>
          <span>{APP_CONFIG.name}</span>
        </div>

        <div className="topbar-actions">
          <span className="status-pill" aria-live="polite">
            {engineMessage}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={handleReset}
            title="Reset seed database"
          >
            <RotateCcw size={13} />
            <span>Reset DB</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </header>

      <nav className="mobile-tabs" aria-label="Workspace views">
        <button
          type="button"
          className={`mobile-tab ${mobileTab === 'lesson' ? 'active' : ''}`}
          onClick={() => setMobileTab('lesson')}
        >
          Lesson
        </button>
        <button
          type="button"
          className={`mobile-tab ${mobileTab === 'query' ? 'active' : ''}`}
          onClick={() => setMobileTab('query')}
        >
          Query
        </button>
        <button
          type="button"
          className={`mobile-tab ${mobileTab === 'visual' ? 'active' : ''}`}
          onClick={() => setMobileTab('visual')}
        >
          Visual
        </button>
      </nav>

      <main className={`workspace ${railOpen ? '' : 'rail-collapsed'}`}>
        <aside
          className={`lesson-rail ${mobileTab === 'lesson' ? 'mobile-active' : ''}`}
          aria-label="Lesson and database sidebar"
        >
          <div className="rail-tabs" role="tablist">
            {(['chapters', 'schema', 'history'] as RailTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={railTab === tab}
                className={`rail-tab ${railTab === tab ? 'active' : ''}`}
                onClick={() => setRailTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {railTab === 'chapters' && (
            <div className="syllabus-list">
              {SQL_SYLLABUS.map((level) => (
                <div key={level.id} className="syllabus-level">
                  <div className="syllabus-level-title">
                    Level {level.number} · {level.title}
                  </div>
                  {level.modules.map((mod) => {
                    const isActive = activeModuleId === mod.id;
                    return (
                      <div key={mod.id} className="syllabus-module">
                        <button
                          type="button"
                          className={`rail-item ${isActive ? 'active' : ''}`}
                          onClick={() => {
                            setActiveModuleId((curr) => (curr === mod.id ? '' : mod.id));
                            setActiveSectionId(null);
                          }}
                          aria-expanded={isActive}
                        >
                          <span className="rail-index">
                            {String(mod.number).padStart(2, '0')}
                          </span>
                          <span>{mod.title}</span>
                        </button>
                        {isActive && (
                          <>
                            <ul className="syllabus-sections">
                              {mod.sections.map((sec) => {
                                const secOpen = activeSectionId === sec.id;
                                return (
                                  <li key={sec.id}>
                                    <button
                                      type="button"
                                      className={`syllabus-section-item ${secOpen ? 'active' : ''}`}
                                      aria-expanded={secOpen}
                                      onClick={() =>
                                        setActiveSectionId((curr) =>
                                          curr === sec.id ? null : sec.id,
                                        )
                                      }
                                    >
                                      <span className="mono syllabus-sec-id">{sec.id}</span>
                                      <span>{sec.title}</span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                            {activeLesson && (
                              <LessonViewer
                                lesson={activeLesson}
                                activeSectionTitle={
                                  activeSectionId
                                    ? (() => {
                                        const sec = mod.sections.find((s) => s.id === activeSectionId);
                                        return sec ? `${sec.id} ${sec.title}` : null;
                                      })()
                                    : null
                                }
                                currentSql={sql}
                                completedIds={completedIds}
                                onLoadSql={(nextSql) => setSql(nextSql)}
                                onToggleComplete={toggleComplete}
                              />
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {railTab === 'schema' && (
            <SchemaBrowser
              schema={schema}
              onInsertTable={(tableName) => setSql(`SELECT *\nFROM ${tableName}\nLIMIT 10;`)}
            />
          )}

          {railTab === 'history' && (
            <QueryHistory
              items={history}
              onSelect={(historicSql) => setSql(historicSql)}
              onClear={clearHistory}
            />
          )}
        </aside>

        <div className="center-pane">
          <section
            className={`visual-pane ${mobileTab === 'visual' ? 'mobile-active' : ''}`}
            aria-label="Query visualiser and results"
          >
            <QueryVisualiser
              sql={sql}
              schema={schema}
              result={results[activeResultIndex] ?? null}
              runSeq={runSeq}
            />

            <div className="result-panel">
              <ResultGrid
                results={results}
                activeIndex={activeResultIndex}
                onSelectIndex={setActiveResultIndex}
                error={error}
              />
            </div>
          </section>

          <section
            className={`editor-pane ${mobileTab === 'query' ? 'mobile-active' : ''}`}
            aria-label="SQL editor"
          >
            <div className="panel-header">
              <span>MySQL Editor</span>
              <div className="editor-toolbar">
                {status === 'running' && (
                  <button type="button" className="icon-btn" onClick={handleCancel}>
                    <Square size={12} />
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleRun(sql)}
                >
                  <Play size={12} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                  Run (Ctrl+Enter)
                </button>
              </div>
            </div>
            <div className="editor-body">
              <SqlEditor
                value={sql}
                onChange={setSql}
                onRun={handleRun}
                theme={theme}
                schema={schema}
              />
            </div>
            <div className="editor-footer">
              <span>Module: {activeModuleTitle}</span>
              <span className="mono">
                {splitSqlStatements(sql).length} statement
                {splitSqlStatements(sql).length === 1 ? '' : 's'}
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
