/**
 * Racket-aware editing for Monaco: Enter indents the new line the way DrRacket does, and
 * Format Document (Shift+Alt+F, or right-click) re-indents the whole program. The rules
 * themselves live in indent.ts.
 */
import type { editor as MonacoEditor } from 'monaco-editor';
import { monaco, RACKET_LANGUAGE_ID } from './monaco.ts';
import { indentFor, reindent } from './indent.ts';

monaco.languages.registerDocumentFormattingEditProvider(RACKET_LANGUAGE_ID, {
  displayName: 'Racket indentation',
  provideDocumentFormattingEdits(model) {
    const text = model.getValue(monaco.editor.EndOfLinePreference.LF);
    const formatted = reindent(text);
    return formatted === text ? [] : [{ range: model.getFullModelRange(), text: formatted }];
  },
});

/** Replace Enter in this editor with "new line, indented for Racket". */
export function installRacketEnter(editor: MonacoEditor.IStandaloneCodeEditor): void {
  editor.addAction({
    id: 'racket.newlineAndIndent',
    label: 'New Line with Racket Indentation',
    keybindings: [monaco.KeyCode.Enter],
    // Let Enter keep its usual meaning while a suggestion list or snippet is active.
    precondition: 'editorTextFocus && !editorReadonly && !suggestWidgetVisible && !inSnippetMode',
    run(ed) {
      const model = ed.getModel();
      const selections = ed.getSelections();
      if (!model || !selections) return;

      const edits = selections.map((sel) => {
        const before = model.getValueInRange(
          new monaco.Range(1, 1, sel.startLineNumber, sel.startColumn),
          monaco.editor.EndOfLinePreference.LF,
        );
        const indent = indentFor(before);

        // Drop spaces just before the cursor (no trailing whitespace) and just after it (so
        // the rest of the line lands exactly at the new indentation).
        const startLine = model.getLineContent(sel.startLineNumber);
        let startCol = sel.startColumn;
        while (startCol > 1 && /[ \t]/.test(startLine[startCol - 2] ?? '')) startCol--;
        const endLine = model.getLineContent(sel.endLineNumber);
        let endCol = sel.endColumn;
        while (/[ \t]/.test(endLine[endCol - 1] ?? '')) endCol++;
        // Inside a string or block comment, insert a bare newline: spaces added there would
        // become part of the string's value.
        if (indent === null) {
          startCol = sel.startColumn;
          endCol = sel.endColumn;
        }

        return {
          range: new monaco.Range(sel.startLineNumber, startCol, sel.endLineNumber, endCol),
          text: '\n' + ' '.repeat(indent ?? 0),
          forceMoveMarkers: true,
        };
      });

      ed.pushUndoStop();
      // Put each cursor at the end of the text it inserted.
      ed.executeEdits('racket-indent', edits, (inverse) =>
        inverse.map(
          ({ range }) =>
            new monaco.Selection(
              range.endLineNumber,
              range.endColumn,
              range.endLineNumber,
              range.endColumn,
            ),
        ),
      );
      ed.pushUndoStop();
    },
  });
}
