import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { sql, MySQL } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import type { DatabaseSchema } from '../engine/types';

interface SqlEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun: (selectedOrAll: string) => void;
  theme: 'light' | 'dark';
  schema: DatabaseSchema | null;
}

function buildSchemaMap(schema: DatabaseSchema | null): Record<string, string[]> {
  if (!schema) return {};
  const map: Record<string, string[]> = {};
  for (const table of schema.tables) {
    map[table.name] = table.columns.map((c) => c.name);
  }
  return map;
}

export function SqlEditor({ value, onChange, onRun, theme, schema }: SqlEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeComp = useRef(new Compartment());
  const sqlComp = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);

  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  useEffect(() => {
    if (!containerRef.current) return;

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: (view) => {
          const sel = view.state.selection.main;
          const text = sel.empty
            ? view.state.doc.toString()
            : view.state.sliceDoc(sel.from, sel.to);
          onRunRef.current(text);
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup,
        runShortcut,
        sqlComp.current.of(
          sql({
            dialect: MySQL,
            schema: buildSchemaMap(schema),
            upperCaseKeywords: true,
          }),
        ),
        themeComp.current.of(theme === 'dark' ? oneDark : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': { height: '100%', fontSize: '14px', fontFamily: 'var(--font-mono)' },
          '.cm-scroller': { overflow: 'auto', fontFamily: 'var(--font-mono)' },
          '.cm-content': { padding: '10px 0' },
        }),
      ],
    });

    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeComp.current.reconfigure(theme === 'dark' ? oneDark : []),
    });
  }, [theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: sqlComp.current.reconfigure(
        sql({
          dialect: MySQL,
          schema: buildSchemaMap(schema),
          upperCaseKeywords: true,
        }),
      ),
    });
  }, [schema]);

  return <div ref={containerRef} className="cm-host" />;
}
