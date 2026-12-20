/**
 * Monaco setup. We bundle Monaco ourselves rather than letting @monaco-editor/react fetch it
 * from a CDN at runtime: no third-party runtime dependency, works offline, and the content
 * security policy can stay strict. Only the core editor and one grammar are imported.
 */
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import './contributions.ts';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import { conf, language } from 'monaco-editor/languages/definitions/scheme/scheme.js';

self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

export const RACKET_LANGUAGE_ID = 'racket';

/** The bundled Monaco instance (the one actually running in the page). */
export { monaco };

/** HtDP teaching-language forms that Scheme's grammar doesn't know about. */
const HTDP_KEYWORDS = [
  'define-struct',
  'check-expect',
  'check-within',
  'check-error',
  'check-member-of',
  'check-range',
  'check-satisfied',
  'check-random',
  'local',
  'λ',
  'require',
];

monaco.languages.register({ id: RACKET_LANGUAGE_ID, extensions: ['.rkt'] });
monaco.languages.setLanguageConfiguration(RACKET_LANGUAGE_ID, conf);
monaco.languages.setMonarchTokensProvider(RACKET_LANGUAGE_ID, {
  ...language,
  keywords: [...language.keywords, ...HTDP_KEYWORDS],
});

loader.config({ monaco });
