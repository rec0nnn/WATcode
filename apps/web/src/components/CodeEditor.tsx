import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { monaco, RACKET_LANGUAGE_ID } from '../editor/monaco.ts';
import { installRacketEnter } from '../editor/racket-editing.ts';

interface Props {
  value: string;
  onChange: (code: string) => void;
  /** Ctrl+Enter (Cmd+Enter on a Mac) runs the program. */
  onRun: () => void;
  label: string;
}

/**
 * Monaco set up for Racket. Importing this module pulls in Monaco, so pages that use it are
 * loaded lazily: the problem list never downloads the editor.
 */
export function CodeEditor({ value, onChange, onRun, label }: Props) {
  // Keep the latest onRun reachable from the keybinding, which is registered once.
  const onRunRef = useRef(onRun);
  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  const onMount: OnMount = (editor) => {
    installRacketEnter(editor);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current();
    });
  };

  return (
    <div className="editor">
      <Editor
        language={RACKET_LANGUAGE_ID}
        value={value}
        onChange={(v) => {
          onChange(v ?? '');
        }}
        onMount={onMount}
        loading={<p className="muted editor-loading">Loading editor…</p>}
        options={{
          ariaLabel: label,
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
          // Typing "(" over a selection would wrap it in brackets; the next keystroke then
          // replaces the selection and leaves a stray ")". Select-all-and-retype must just work.
          autoSurround: 'never',
          bracketPairColorization: { enabled: true },
        }}
      />
    </div>
  );
}
