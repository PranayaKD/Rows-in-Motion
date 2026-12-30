import { useEffect, useState } from 'react';
import { Moon, Play, RotateCcw, Square, Sun } from 'lucide-react';
import { SqlEditor } from './components/SqlEditor';
import { ResultGrid } from './components/ResultGrid';
import { SchemaBrowser } from './components/SchemaBrowser';
import { QueryHistory } from './components/QueryHistory';
import { QueryVisualiser } from './components/QueryVisualiser';
import { SQL_SYLLABUS } from './lessons/syllabus';
import { APP_CONFIG } from './config/appConfig';
import { useQueryStore } from './store/useQueryStore';
import { explainMySQLError } from './engine/mysqlErrors';
import { splitSqlStatements } from './engine/sqlSplit';

type MobileTab = 'lesson' | 'query' | 'visual';
type RailTab = 'chapters' | 'schema' | 'history';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeModuleId, setActiveModuleId] = useState('m1');
  const [mobileTab, setMobileTab] = useState<MobileTab>('visual');
  const [railTab, setRailTab] = useState<RailTab>('chapters');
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
    setActiveResultIndex,
    setError,
    pushHistory,
    clearHistory,
  } = useQueryStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleRun = (queryText: string) => {
    const statements = splitSqlStatements(queryText);
    if (statements.length === 0) return;

    // Engine worker wiring connects to mysql-wasm in the next step;
    // never fabricate query results in the meantime.
    const msg = new Error(
      `Parsed ${statements.length} SQL statement${statements.length === 1 ? '' : 's'}, but the mysql-wasm Web Worker is not loaded yet.`,
    );
    setError(explainMySQLError(msg));
    setStatus('idle', 'Worker not connected yet');
    pushHistory({ sql: queryText.trim(), ok: false });
  };

  const handleReset = () => {
    setError(null);
    setStatus('idle', 'Database reset pending worker');
  };

  const handleCancel = () => {
    setStatus('idle', 'Cancelled');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" title={APP_CONFIG.tagline}>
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

      <main className="workspace">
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
                          onClick={() => setActiveModuleId(mod.id)}
                          aria-expanded={isActive}
                        >
                          <span className="rail-index">
                            {String(mod.number).padStart(2, '0')}
                          </span>
                          <span>{mod.title}</span>
                        </button>
                        {isActive && (
                          <ul className="syllabus-sections">
                            {mod.sections.map((sec) => (
                              <li key={sec.id} className="syllabus-section-item">
                                <span className="mono syllabus-sec-id">{sec.id}</span>
                                <span>{sec.title}</span>
                              </li>
                            ))}
                          </ul>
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
            <QueryVisualiser sql={sql} />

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
