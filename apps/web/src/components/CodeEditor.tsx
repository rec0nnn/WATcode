import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { LanguageFamily } from '@rp/shared';
import { monaco, RACKET_LANGUAGE_ID } from '../editor/monaco.ts';
import { installRacketEnter } from '../editor/racket-editing.ts';

interface Props {
  value: string;
  onChange: (code: string) => void;
  /** Ctrl+Enter (Cmd+Enter on a Mac) runs the program. */
  onRun: () => void;
  label: string;
  family?: LanguageFamily;
}

const MONACO_LANGUAGE: Record<LanguageFamily, string> = {
  racket: RACKET_LANGUAGE_ID,
  c: 'c',
  cpp: 'cpp',
};

/**
 * Monaco set up for Racket, C or C++. Importing this module pulls in Monaco, so pages that use
 * it are loaded lazily: the problem list never downloads the editor.
 */
export function CodeEditor({ value, onChange, onRun, label, family = 'racket' }: Props) {
  // Keep the latest onRun reachable from the keybinding, which is registered once.
  const onRunRef = useRef(onRun);
  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);
  const racket = family === 'racket';

  const onMount: OnMount = (editor) => {
    // Racket's Enter indents by the enclosing form. C and C++ use Monaco's own bracket rules:
    // Enter after "{" indents, and Enter between "{" and "}" opens a block.
    if (racket) installRacketEnter(editor);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current();
    });
  };

  return (
    <div className="editor">
      <Editor
        language={MONACO_LANGUAGE[family]}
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
          tabSize: racket ? 2 : 4,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          matchBrackets: 'always',
          // Racket, like DrRacket: students type their own closing brackets and quotes.
          // Auto-inserted closers get carried onto new lines by Enter and then duplicated or
          // skipped as students type, which is confusing in bracket-heavy Racket code. In C and
          // C++ closing brackets and quotes are what every editor does, so they're on.
          autoClosingBrackets: racket ? 'never' : 'languageDefined',
          autoClosingQuotes: racket ? 'never' : 'languageDefined',
          // Typing "(" over a selection would wrap it in brackets; the next keystroke then
          // replaces the selection and leaves a stray ")". Select-all-and-retype must just work.
          autoSurround: 'never',
          autoIndent: racket ? 'advanced' : 'full',
          bracketPairColorization: { enabled: true },
        }}
      />
    </div>
  );
}
