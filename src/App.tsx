import { useEffect, useState, lazy, Suspense } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  ListChecks,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  RotateCcw,
  Square,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { SqlEditor } from './components/SqlEditor';
import { ResultGrid } from './components/ResultGrid';
import { SchemaBrowser } from './components/SchemaBrowser';
import { QueryHistory } from './components/QueryHistory';
import { QueryVisualiser } from './components/QueryVisualiser';
const CheatsheetView = lazy(() => import('./components/CheatsheetView').then((m) => ({ default: m.CheatsheetView })));
const PracticeQueriesView = lazy(() => import('./components/PracticeQueriesView').then((m) => ({ default: m.PracticeQueriesView })));
import { SQL_SYLLABUS } from './lessons/syllabus';
import { getVisualSpec } from './lessons/visualRegistry';
import { ConceptScenePlayer } from './components/ConceptScenePlayer';
import { smartSearchLessons } from './lessons/smartSearch';
import { MODULE_LESSONS } from './lessons/moduleLessons';
import { MODULE_LESSONS_PART2 } from './lessons/moduleLessonsPart2';
import { MODULE_LESSONS_PART3 } from './lessons/moduleLessonsPart3';
import { SECTION_SCOPES } from './lessons/sectionCommands';
import { SUBTOPIC_CONTENT } from './lessons/subtopicContent';
import { LessonViewer } from './components/LessonViewer';

const ALL_LESSONS = { ...MODULE_LESSONS, ...MODULE_LESSONS_PART2, ...MODULE_LESSONS_PART3 };
import { APP_CONFIG } from './config/appConfig';
import { useQueryStore } from './store/useQueryStore';
import { explainMySQLError } from './engine/mysqlErrors';
import { splitSqlStatements } from './engine/sqlSplit';
import { mysqlEngine } from './engine/mysqlWasmEngine';

type MobileTab = 'lesson' | 'query' | 'visual';
type RailTab = 'chapters' | 'schema' | 'history';
type NavView = 'learn' | 'editor' | 'practice' | 'cheatsheet' | 'progress';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [activeModuleId, setActiveModuleId] = useState<string>('m1');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [activeCommandId, setActiveCommandId] = useState<string | null>(null);
  const [runSeq, setRunSeq] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>('visual');
  const [railTab, setRailTab] = useState<RailTab>('chapters');
  const [searchQuery, setSearchQuery] = useState('');
  const searchHits = smartSearchLessons(searchQuery);
  const activeVisual = getVisualSpec(activeSectionId);

  const flatSections = SQL_SYLLABUS.flatMap((st) =>
    st.modules.flatMap((m) => m.sections.map((s) => ({ moduleId: m.id, id: s.id, title: s.title }))),
  );
  const currentFlatIdx = activeSectionId ? flatSections.findIndex((s) => s.id === activeSectionId) : -1;
  const prevSection = currentFlatIdx > 0 ? flatSections[currentFlatIdx - 1] : null;
  const nextSection = currentFlatIdx >= 0 && currentFlatIdx < flatSections.length - 1 ? flatSections[currentFlatIdx + 1] : null;
  const [railOpen, setRailOpen] = useState(true);
  const [navView, setNavView] = useState<NavView>('learn');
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

  useEffect(() => {
    if (status !== 'ready' || !activeSectionId || !activeVisual) return;
    if (activeVisual.visual === 'query' || activeVisual.visual === 'change') {
      const ex = SUBTOPIC_CONTENT[activeSectionId]?.exampleSql;
      if (ex) {
        setSql(ex);
        void handleRun(ex);
      }
    }
  }, [activeSectionId, status]);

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
          {!railOpen && (
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setRailOpen(true)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <PanelLeftOpen size={15} />
            </button>
          )}
          <img src="/favicon.svg" alt="" width={24} height={24} style={{ borderRadius: 6, flexShrink: 0 }} />
          <span className="brand-name">{APP_CONFIG.name}</span>
        </div>

        <div style={{ position: 'relative', flex: '0 1 260px', marginLeft: 12 }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics (e.g. join, having, index)..."
            aria-label="Search SQL topics"
            style={{
              width: '100%',
              height: 30,
              padding: '0 10px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--ink)',
              fontSize: 12,
              outline: 'none',
            }}
          />
          {searchHits.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 34,
                left: 0,
                right: 0,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
                zIndex: 100,
                maxHeight: 280,
                overflowY: 'auto',
              }}
            >
              {searchHits.map((hit) => (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    setNavView('learn');
                    setRailTab('chapters');
                    setActiveModuleId(hit.moduleId);
                    setActiveSectionId(hit.id);
                    setActiveCommandId(null);
                    setSearchQuery('');
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '8px 10px',
                    border: 'none',
                    borderBottom: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    fontSize: 12,
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{hit.id} · {hit.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{hit.moduleTitle}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <nav className="top-nav-tabs" aria-label="Main sections">
          <button
            type="button"
            className={`nav-tab ${navView === 'learn' ? 'active' : ''}`}
            onClick={() => setNavView('learn')}
          >
            <BookOpen size={14} />
            <span>Learn</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${navView === 'editor' ? 'active' : ''}`}
            onClick={() => setNavView((v) => (v === 'editor' ? 'learn' : 'editor'))}
            title="Toggle SQL Editor panel"
            aria-label="SQL Editor"
          >
            <Code2 size={15} />
            <span>Editor</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${navView === 'practice' ? 'active' : ''}`}
            onClick={() => setNavView('practice')}
            title="Practice Queries"
            aria-label="Practice Queries"
          >
            <ListChecks size={14} />
            <span>Practice</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${navView === 'cheatsheet' ? 'active' : ''}`}
            onClick={() => setNavView('cheatsheet')}
            title="MySQL Cheatsheet"
            aria-label="MySQL Cheatsheet"
          >
            <FileText size={14} />
            <span>Cheatsheet</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${navView === 'progress' ? 'active' : ''}`}
            onClick={() => setNavView('progress')}
            title="Progress"
            aria-label="Progress"
          >
            <Trophy size={14} />
            <span>{completedIds.length}/78</span>
          </button>
        </nav>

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

      {navView === 'cheatsheet' ? (
        <Suspense fallback={<div style={{ padding: 24 }}>Loading cheatsheet...</div>}>
          <CheatsheetView />
        </Suspense>
      ) : navView === 'practice' ? (
        <Suspense fallback={<div style={{ padding: 24 }}>Loading practice...</div>}>
          <PracticeQueriesView
          onTryQuery={(qSql) => {
            setSql(qSql);
            setNavView('editor');
            void handleRun(qSql);
          }}
        />
        </Suspense>
      ) : navView === 'progress' ? (
        <div className="cheatsheet-page">
          <div className="cheatsheet-header">
            <h2>Your Progress</h2>
            <p>
              Completed <strong>{completedIds.length}</strong> of <strong>78</strong> exercises
              across 26 MySQL 8.x modules.
            </p>
          </div>
          <div className="cheatsheet-grid">
            {SQL_SYLLABUS.flatMap((l) => l.modules).map((mod) => {
              const lesson = ALL_LESSONS[mod.id];
              const doneCount = lesson
                ? lesson.exercises.filter((e) => completedIds.includes(e.id)).length
                : 0;
              return (
                <button
                  key={mod.id}
                  type="button"
                  className="cheat-card"
                  style={{ textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => {
                    setActiveModuleId(mod.id);
                    setNavView('learn');
                  }}
                >
                  <h3>
                    {String(mod.number).padStart(2, '0')} · {mod.title}
                  </h3>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    {doneCount} / 3 exercises completed
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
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
            <button
              type="button"
              className="rail-tab"
              onClick={() => setRailOpen(false)}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              style={{ flex: '0 0 auto', padding: '0 8px', display: 'inline-flex', alignItems: 'center' }}
            >
              <PanelLeftClose size={15} />
            </button>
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
                            setActiveCommandId(null);
                          }}
                          aria-expanded={isActive}
                        >
                          <span className="rail-index">
                            {String(mod.number).padStart(2, '0')}
                          </span>
                          <span style={{ flex: 1, textAlign: 'left' }}>{mod.title}</span>
                          {isActive ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                        </button>
                        {isActive && (
                          <>
                            <ul className="syllabus-sections">
                              {mod.sections.map((sec) => {
                                const secOpen = activeSectionId === sec.id;
                                const scope = SECTION_SCOPES[sec.id] ?? null;
                                return (
                                  <li key={sec.id}>
                                    <button
                                      type="button"
                                      className={`syllabus-section-item ${secOpen ? 'active' : ''}`}
                                      aria-expanded={secOpen}
                                      onClick={() => {
                                        setActiveSectionId((curr) =>
                                          curr === sec.id ? null : sec.id,
                                        );
                                        setActiveCommandId(null);
                                      }}
                                    >
                                      <span className="mono syllabus-sec-id">{sec.id}</span>
                                      <span style={{ flex: 1, textAlign: 'left' }}>
                                        {sec.title}
                                      </span>
                                      {scope &&
                                        (secOpen ? (
                                          <ChevronDown size={12} />
                                        ) : (
                                          <ChevronRight size={12} />
                                        ))}
                                    </button>
                                    {secOpen && scope && (
                                      <ul className="syllabus-commands">
                                        {scope.commands.map((cmd) => (
                                          <li key={cmd.id}>
                                            <button
                                              type="button"
                                              className={`syllabus-command-item mono ${
                                                activeCommandId === cmd.id ? 'active' : ''
                                              }`}
                                              onClick={() => setActiveCommandId(cmd.id)}
                                            >
                                              {cmd.name}
                                            </button>
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                            {activeLesson && (
                              <>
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
                                activeSectionScope={
                                  activeSectionId ? SECTION_SCOPES[activeSectionId] ?? null : null
                                }
                                activeSubtopic={
                                  activeSectionId ? SUBTOPIC_CONTENT[activeSectionId] ?? null : null
                                }
                                activeCommand={
                                  activeSectionId && activeCommandId
                                    ? SECTION_SCOPES[activeSectionId]?.commands.find(
                                        (c) => c.id === activeCommandId,
                                      ) ?? null
                                    : null
                                }
                                onSelectCommand={(cmdId) => setActiveCommandId(cmdId)}
                                currentSql={sql}
                                completedIds={completedIds}
                                onLoadSql={(nextSql) => setSql(nextSql)}
                                onRunInCanvas={(nextSql) => {
                                  setSql(nextSql);
                                  setNavView('learn');
                                  void handleRun(nextSql);
                                }}
                                onToggleComplete={toggleComplete}
                              />
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '10px 0 4px' }}>
                                <button
                                  type="button"
                                  className="schema-insert-btn"
                                  disabled={!prevSection}
                                  onClick={() => {
                                    if (!prevSection) return;
                                    setActiveModuleId(prevSection.moduleId);
                                    setActiveSectionId(prevSection.id);
                                    setActiveCommandId(null);
                                  }}
                                >
                                  ← Prev Lesson
                                </button>
                                <button
                                  type="button"
                                  className="btn-primary"
                                  style={{ height: 28, padding: '0 12px', fontSize: 12 }}
                                  disabled={!nextSection}
                                  onClick={() => {
                                    if (!nextSection) return;
                                    setActiveModuleId(nextSection.moduleId);
                                    setActiveSectionId(nextSection.id);
                                    setActiveCommandId(null);
                                  }}
                                >
                                  Next Lesson →
                                </button>
                              </div>
                              </>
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
              onInsertTable={(tableName) => {
                const q = `SELECT *\nFROM ${tableName}\nLIMIT 30;`;
                setSql(q);
                void handleRun(q);
              }}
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

        <div
          className={`center-pane ${
            navView === 'editor' ? 'with-right-editor' : 'canvas-full'
          }`}
        >
          {activeVisual?.visual !== 'none' && (
          <section
            className={`visual-pane ${mobileTab === 'visual' ? 'mobile-active' : ''}`}
            aria-label="Query visualiser and results"
          >
            {activeVisual?.visual === 'concept' && activeVisual.conceptSteps ? (
              <ConceptScenePlayer
                lessonId={activeSectionId ?? ''}
                steps={activeVisual.conceptSteps}
              />
            ) : (
            <QueryVisualiser
              sql={sql}
              schema={schema}
              result={results[activeResultIndex] ?? null}
              runSeq={runSeq}
              onRunDemo={() => {
                const demoSql =
                  'SELECT emp_id, emp_name, job, salary\nFROM employees\nWHERE salary > 2500\nORDER BY salary DESC\nLIMIT 8;';
                setSql(demoSql);
                void handleRun(demoSql);
              }}
            />
            )}

            {error && (
              <div className="result-panel">
                <ResultGrid
                  results={results}
                  activeIndex={activeResultIndex}
                  onSelectIndex={setActiveResultIndex}
                  error={error}
                />
              </div>
            )}
          </section>
          )}

          {navView === 'editor' && (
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
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close editor panel"
                  title="Close editor"
                  onClick={() => setNavView('learn')}
                >
                  <X size={14} />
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
          )}
        </div>
      </main>
      )}
    </div>
  );
}
