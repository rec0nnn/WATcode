import { useCallback, useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  LANGUAGE_LABELS,
  LANGUAGE_LEVELS,
  type LanguageLevel,
  type RunState,
  type RunView,
} from '@rp/shared';
import { runCode } from './api.ts';
import { ResultPanel } from './components/ResultPanel.tsx';
import { monaco, RACKET_LANGUAGE_ID } from './editor/monaco.ts';
import { installRacketEnter } from './editor/racket-editing.ts';

const STARTER = `;; Welcome to Racket Practice!
;; Press "Run" (or Ctrl+Enter) to run this program.

(define (greet name)
  (string-append "Hello, " name "!"))

(greet "world")

(check-expect (greet "Racket") "Hello, Racket!")
`;

type Phase =
  | { kind: 'idle' }
  | { kind: 'running'; state: RunState | 'submitting' }
  | { kind: 'done'; view: RunView }
  | { kind: 'error'; message: string };

const PHASE_TEXT: Record<RunState | 'submitting', string> = {
  submitting: 'Submitting…',
  queued: 'Waiting for a runner…',
  running: 'Running…',
  done: 'Done',
  failed: 'Failed',
};

export function App() {
  const [code, setCode] = useState(STARTER);
  const [language, setLanguage] = useState<LanguageLevel>('bsl');
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);
  const running = phase.kind === 'running';

  const run = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase({ kind: 'running', state: 'submitting' });
    try {
      const view = await runCode(
        { language, code },
        {
          signal: controller.signal,
          onState: (v) => {
            setPhase({ kind: 'running', state: v.state });
          },
        },
      );
      setPhase(
        view.state === 'done'
          ? { kind: 'done', view }
          : { kind: 'error', message: 'The run failed on our side. Please try again.' },
      );
    } catch (err) {
      if (controller.signal.aborted) return;
      setPhase({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Something went wrong.',
      });
    }
  }, [code, language]);

  // Keep the latest `run` reachable from the editor's keybinding, which is registered once.
  const runRef = useRef(run);
  useEffect(() => {
    runRef.current = run;
  }, [run]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const onMount: OnMount = (editor) => {
    installRacketEnter(editor);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      void runRef.current();
    });
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>
          <span className="logo" aria-hidden="true">
            (λ)
          </span>{' '}
          Racket Practice
        </h1>
      </header>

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
              onClick={() => void run()}
              disabled={running}
              aria-keyshortcuts="Control+Enter"
            >
              {running ? 'Running…' : 'Run ▸'}
            </button>
          </div>
          <div className="editor">
            <Editor
              language={RACKET_LANGUAGE_ID}
              value={code}
              onChange={(v) => {
                setCode(v ?? '');
              }}
              onMount={onMount}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                tabSize: 2,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                matchBrackets: 'always',
                // Like DrRacket: students type their own closing brackets and quotes. Auto-inserted
                // closers get carried onto new lines by Enter and then duplicated or skipped as
                // students type, which is confusing in bracket-heavy Racket code.
                autoClosingBrackets: 'never',
                autoClosingQuotes: 'never',
                bracketPairColorization: { enabled: true },
              }}
            />
          </div>
        </section>

        <section className="results-pane" aria-label="Results" aria-live="polite">
          <h2>Results</h2>
          {phase.kind === 'idle' && (
            <p className="muted">Run your program to see its output and test results here.</p>
          )}
          {phase.kind === 'running' && (
            <p className="pending">
              <span className="spinner" aria-hidden="true" /> {PHASE_TEXT[phase.state]}
            </p>
          )}
          {phase.kind === 'error' && <pre className="error-box">{phase.message}</pre>}
          {phase.kind === 'done' && phase.view.result && <ResultPanel result={phase.view.result} />}
        </section>
      </main>
    </div>
  );
}
