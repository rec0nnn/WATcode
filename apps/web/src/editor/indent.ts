/**
 * Racket indentation, following DrRacket and the Racket style guide.
 *
 * A line's indentation depends on the innermost bracket that is still open before it:
 *
 *   (define (f x)          body forms (define, lambda, local, let, ...): bracket + 2
 *     (cond [(empty? x) 0]  cond-like forms: line up with the first clause if it's on the
 *           [else           head line, otherwise bracket + 2
 *            (+ 1 2)]))     a bracket whose head isn't a name (e.g. a cond clause): bracket + 1
 *
 *   (string-append "a"     any other form: line up with its first argument if that's on the
 *                  "b")    head line, otherwise bracket + 1
 *
 * Everything here is pure (text in, number out) so it can be unit tested without an editor.
 */

/** Forms whose remaining lines are a body, indented 2 from the open bracket. */
const BODY_FORMS = new Set([
  'define',
  'define-struct',
  'define-syntax',
  'lambda',
  'λ',
  'local',
  'let',
  'let*',
  'letrec',
  'when',
  'unless',
  'begin',
  'module',
  'for/list',
  'for/fold',
  'for',
]);

/** Forms made of clauses: align clauses with the first one, or indent 2 if none follow. */
const CLAUSE_FORMS = new Set(['cond', 'case', 'match']);

interface OpenBracket {
  /** Offset of the bracket in the text. */
  offset: number;
  /** Column (0-based) of the bracket on its line. */
  col: number;
  /** Offset where the bracket's line starts. */
  lineStart: number;
}

type ScanResult =
  | { context: 'code'; open: OpenBracket[] }
  /** The text ends inside a string or block comment, where indentation must not change. */
  | { context: 'string' | 'comment' };

const isSpace = (c: string | undefined) => c === ' ' || c === '\t';
const DELIMITERS = new Set([' ', '\t', '\n', '\r', '(', ')', '[', ']', '{', '}', '"', ';', "'"]);

/**
 * Walk the text tracking open brackets, skipping everything that isn't code: strings,
 * line comments (;), block comments (#| ... |#, which nest) and character literals such
 * as #\( that would otherwise look like brackets.
 */
function scan(text: string): ScanResult {
  const open: OpenBracket[] = [];
  let lineStart = 0;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '\n') {
      lineStart = i + 1;
      i++;
    } else if (c === '"') {
      i++;
      while (i < text.length && text[i] !== '"') {
        if (text[i] === '\\') i++;
        if (text[i] === '\n') lineStart = i + 1;
        i++;
      }
      if (i >= text.length) return { context: 'string' };
      i++; // closing quote
    } else if (c === ';') {
      while (i < text.length && text[i] !== '\n') i++;
    } else if (c === '#' && text[i + 1] === '|') {
      let depth = 1;
      i += 2;
      while (i < text.length && depth > 0) {
        if (text[i] === '|' && text[i + 1] === '#') {
          depth--;
          i += 2;
        } else if (text[i] === '#' && text[i + 1] === '|') {
          depth++;
          i += 2;
        } else {
          if (text[i] === '\n') lineStart = i + 1;
          i++;
        }
      }
      if (depth > 0) return { context: 'comment' };
    } else if (c === '#' && text[i + 1] === '\\') {
      // Character literal: #\a, #\(, #\space. Skip the first character unconditionally,
      // then any letters of a named character.
      i += 3;
      while (i < text.length && !DELIMITERS.has(text[i] ?? '')) i++;
    } else if (c === '(' || c === '[' || c === '{') {
      open.push({ offset: i, col: i - lineStart, lineStart });
      i++;
    } else if (c === ')' || c === ']' || c === '}') {
      open.pop();
      i++;
    } else {
      i++;
    }
  }
  return { context: 'code', open };
}

/** Column of the first non-space character after `from` on the same line, or null. */
function nextTokenCol(text: string, from: number, lineStart: number): number | null {
  let i = from;
  while (isSpace(text[i])) i++;
  const c = text[i];
  if (c === undefined || c === '\n' || c === '\r' || c === ';') return null;
  return i - lineStart;
}

/**
 * The indentation (in spaces) for a new line that starts right after `textBefore`.
 * Returns null inside a string or block comment, where the caller should leave it alone.
 */
export function indentFor(textBefore: string): number | null {
  const result = scan(textBefore);
  if (result.context !== 'code') return null;
  const bracket = result.open.at(-1);
  if (!bracket) return 0;

  const headStart = bracket.offset + 1;
  const headCol = nextTokenCol(textBefore, headStart, bracket.lineStart);
  // Nothing after the bracket on its line, e.g. "(" or "(  ; note".
  if (headCol === null) return bracket.col + 1;

  const headOffset = bracket.lineStart + headCol;
  // The head isn't a name (a nested list, a string, a number, a quote...): line up with it.
  if (
    DELIMITERS.has(textBefore[headOffset] ?? '') ||
    /[0-9#`,]/.test(textBefore[headOffset] ?? '')
  ) {
    return bracket.col + 1;
  }

  let end = headOffset;
  while (end < textBefore.length && !DELIMITERS.has(textBefore[end] ?? '')) end++;
  const head = textBefore.slice(headOffset, end);
  const firstArgCol = nextTokenCol(textBefore, end, bracket.lineStart);

  if (BODY_FORMS.has(head)) return bracket.col + 2;
  if (CLAUSE_FORMS.has(head)) return firstArgCol ?? bracket.col + 2;
  return firstArgCol ?? bracket.col + 1;
}

/**
 * Re-indent a whole program, line by line, with the same rules as pressing Enter.
 *
 * Only leading whitespace changes, so formatting can never change what a program means.
 * Lines that start inside a string or block comment are left exactly as they are, and
 * whitespace-only lines become empty.
 */
export function reindent(text: string): string {
  let out = '';
  text.split('\n').forEach((line, index) => {
    const indent = indentFor(out);
    if (index > 0) out += '\n';
    if (indent === null) {
      out += line;
      return;
    }
    const content = line.trimStart();
    out += content.trim() === '' ? '' : ' '.repeat(indent) + content;
  });
  return out;
}
