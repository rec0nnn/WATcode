import { useCallback, useEffect, useState } from 'react';
import {
  LANGUAGE_LABELS,
  LANGUAGE_LEVELS,
  languageFamily,
  RACKET_LEVELS,
  type LanguageFamily,
  type LanguageLevel,
} from '@rp/shared';
import { CodeEditor } from '../components/CodeEditor.tsx';
import { GuestNote } from '../components/GuestNote.tsx';
import { RunPanel } from '../components/RunPanel.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { useRun } from '../hooks/useRun.ts';
import { useTitle } from '../hooks/useTitle.ts';
import { loadDraft, loadSetting, saveDraft, saveSetting, type DraftOwner } from '../lib/storage.ts';

const STARTERS: Record<LanguageFamily, string> = {
  racket: `;; The playground: run any program in any teaching language.
;; Press "Run" (or Ctrl+Enter) to run it.

(define (greet name)
  (string-append "Hello, " name "!"))

(greet "world")

(check-expect (greet "Racket") "Hello, Racket!")
`,
  c: `// The playground: a whole C99 program, built with the same memory checks as CS 136.
// Press "Run" (or Ctrl+Enter) to compile and run it.
#include <stdio.h>
#include <stdlib.h>

int main(void) {
  int *squares = malloc(5 * sizeof *squares);
  for (int i = 0; i < 5; i++) {
    squares[i] = i * i;
    printf("%d ", squares[i]);
  }
  printf("\\n");
  free(squares);  // delete this line to see a leak reported
  return 0;
}
`,
  cpp: `// The playground: a whole C++20 program, built with the same memory checks as CS 246.
// Press "Run" (or Ctrl+Enter) to compile and run it.
#include <iostream>
#include <map>
#include <string>

int main() {
  std::map<std::string, int> ages{{"Ada", 36}, {"Alan", 41}};
  for (const auto &[name, age] : ages) {
    std::cout << name << " is " << age << "\\n";
  }
}
`,
};

/** Each family keeps its own draft. Racket's key predates C and C++, so it stays as it was. */
const draftKey = (family: LanguageFamily) =>
  family === 'racket' ? 'playground' : `playground:${family}`;

const isLanguage = (value: string | null): value is LanguageLevel =>
  LANGUAGE_LEVELS.includes(value as LanguageLevel);

export function PlaygroundPage() {
  useTitle('Playground');
  const { user, loading } = useAuth();
  // Drafts belong to an account, so wait to hear whose to open.
  if (loading) {
    return (
      <p className="pending page-pending">
        <span className="spinner" aria-hidden="true" /> Loading…
      </p>
    );
  }
  const owner = user?.username ?? null;
  // Keyed by account, so signing in or out starts with the right code.
  return <Playground key={owner ?? ''} owner={owner} />;
}

function Playground({ owner }: { owner: DraftOwner }) {
  const [language, setLanguage] = useState<LanguageLevel>(() => {
    const saved = loadSetting('playground-language');
    return isLanguage(saved) ? saved : 'bsl';
  });
  const family = languageFamily(language);
  const [code, setCode] = useState(() => loadDraft(owner, draftKey(family)) ?? STARTERS[family]);
  const { phase, run, running, guestRunsLeft } = useRun();
  const { user } = useAuth();
  // The API's word comes first: a session can end while the page still shows someone signed in.
  const guest = user === null || guestRunsLeft !== null;

  useEffect(() => {
    const timer = setTimeout(() => {
      saveDraft(owner, draftKey(family), code);
    }, 400);
    return () => {
      clearTimeout(timer);
    };
  }, [code, family, owner]);

  const choose = (next: LanguageLevel) => {
    const nextFamily = languageFamily(next);
    if (nextFamily !== family) {
      // Switching between Racket, C and C++ swaps in that language's own program.
      saveDraft(owner, draftKey(family), code);
      setCode(loadDraft(owner, draftKey(nextFamily)) ?? STARTERS[nextFamily]);
    }
    setLanguage(next);
    saveSetting('playground-language', next);
  };

  const submit = useCallback(() => {
    // Undefined: we couldn't find out who is signed in. Null is a guest, who may run code too.
    if (user !== undefined) void run({ language, code });
  }, [user, run, language, code]);

  return (
    <main className="workspace">
      <section className="editor-pane" aria-label="Code editor">
        <div className="toolbar">
          <label>
            Language{' '}
            <select
              value={language}
              onChange={(e) => {
                choose(e.target.value as LanguageLevel);
              }}
            >
              <optgroup label="Racket">
                {RACKET_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {LANGUAGE_LABELS[l]}
                  </option>
                ))}
              </optgroup>
              <optgroup label="C and C++">
                <option value="c">{LANGUAGE_LABELS.c}</option>
                <option value="cpp">{LANGUAGE_LABELS.cpp}</option>
              </optgroup>
            </select>
          </label>
          <div className="actions">
            {guest && <GuestNote runsLeft={guestRunsLeft} />}
            <button
              type="button"
              className="primary"
              onClick={submit}
              disabled={running || user === undefined}
              aria-keyshortcuts="Control+Enter"
            >
              {running ? 'Running…' : 'Run ▸'}
            </button>
          </div>
        </div>
        {/* Keyed by family, so the editor switches grammar and editing rules cleanly. */}
        <CodeEditor
          key={family}
          value={code}
          onChange={setCode}
          onRun={submit}
          label="Playground program"
          family={family}
        />
      </section>
      <RunPanel phase={phase} graded={false} guest={guest} />
    </main>
  );
}
