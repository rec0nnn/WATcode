import { useCallback, useEffect, useState } from 'react';
import { LANGUAGE_LABELS, LANGUAGE_LEVELS, type LanguageLevel } from '@rp/shared';
import { CodeEditor } from '../components/CodeEditor.tsx';
import { RunPanel } from '../components/RunPanel.tsx';
import { useRun } from '../hooks/useRun.ts';
import { useTitle } from '../hooks/useTitle.ts';
import { loadDraft, saveDraft } from '../lib/storage.ts';

const STARTER = `;; The playground: run any program in any teaching language.
;; Press "Run" (or Ctrl+Enter) to run it.

(define (greet name)
  (string-append "Hello, " name "!"))

(greet "world")

(check-expect (greet "Racket") "Hello, Racket!")
`;

export function PlaygroundPage() {
  useTitle('Playground');
  const [code, setCode] = useState(() => loadDraft('playground') ?? STARTER);
  const [language, setLanguage] = useState<LanguageLevel>('bsl');
  const { phase, run, running } = useRun();

  useEffect(() => {
    const timer = setTimeout(() => {
      saveDraft('playground', code);
    }, 400);
    return () => {
      clearTimeout(timer);
    };
  }, [code]);

  const submit = useCallback(() => void run({ language, code }), [run, language, code]);

  return (
    <main className="workspace">
      <section className="editor-pane" aria-label="Code editor">
        <div className="toolbar">
          <label>
            Language{' '}
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as LanguageLevel);
              }}
            >
              {LANGUAGE_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {LANGUAGE_LABELS[l]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="primary"
            onClick={submit}
            disabled={running}
            aria-keyshortcuts="Control+Enter"
          >
            {running ? 'Running…' : 'Run ▸'}
          </button>
        </div>
        <CodeEditor value={code} onChange={setCode} onRun={submit} label="Playground program" />
      </section>
      <RunPanel phase={phase} graded={false} />
    </main>
  );
}
