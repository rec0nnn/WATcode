import { describe, expect, it } from 'vitest';
import { indentFor, reindent } from '../src/editor/indent.ts';

describe('indentFor (the indent of a new line after this text)', () => {
  it.each([
    ['top level', '(define x 1)', 0],
    ['empty program', '', 0],
    ['define body', '(define (f x)', 2],
    ['lambda body', '(map (lambda (x)', 7],
    ['local body', '(local [(define a 1)]', 2],
    ['cond with nothing after it', '(cond', 2],
    ['cond clauses line up with the first clause', '(define (f x)\n  (cond [(empty? x) 0]', 8],
    ['inside a cond clause', '(cond\n  [(empty? x)', 3],
    ['call: align with the first argument', '(string-append "a"', 15],
    ['call with no argument on its line', '(string-append', 1],
    ['continues an argument list', '(+ 1\n   2', 3],
    ['quoted list', "'(1 2", 2],
    ['nested call', '(f (g 1\n', 6],
  ])('%s', (_name, text, expected) => {
    expect(indentFor(text)).toBe(expected);
  });

  it('ignores brackets inside strings', () => {
    expect(indentFor('(f "(((("')).toBe(3);
    expect(indentFor('(f ")))")\n')).toBe(0);
  });

  it('ignores brackets inside comments', () => {
    expect(indentFor('(f ; (((')).toBe(1);
    expect(indentFor('#| ( |#\n(define x')).toBe(2);
    expect(indentFor('#| #| ( |# ) |#')).toBe(0);
  });

  it('ignores bracket characters such as #\\( and #\\)', () => {
    expect(indentFor('(list #\\( #\\)')).toBe(6);
    expect(indentFor('(list #\\) #\\space)')).toBe(0);
  });

  it('leaves indentation alone inside an unfinished string or block comment', () => {
    expect(indentFor('(f "abc')).toBeNull();
    expect(indentFor('#| a comment')).toBeNull();
  });

  it('copes with more closing brackets than opening ones', () => {
    expect(indentFor('))) (f 1')).toBe(7);
  });
});

describe('reindent (Format Document)', () => {
  it('re-indents a whole program', () => {
    const messy = [
      '(define (len l)',
      '(cond [(empty? l) 0]',
      '[else (+ 1',
      '(len (rest l)))]))',
      '',
      '   (check-expect (len empty) 0)',
    ].join('\n');
    expect(reindent(messy)).toBe(
      [
        '(define (len l)',
        '  (cond [(empty? l) 0]',
        '        [else (+ 1',
        '                 (len (rest l)))]))',
        '',
        '(check-expect (len empty) 0)',
      ].join('\n'),
    );
  });

  it('is stable: formatting formatted code changes nothing', () => {
    const code = '(define (f x)\n  (local [(define y 2)]\n    (* x y)))';
    expect(reindent(code)).toBe(code);
    expect(reindent(reindent(code))).toBe(code);
  });

  it('never changes the inside of a multi-line string', () => {
    const code = '(define s "line one\n      line two   ")\n(f s)';
    expect(reindent(code)).toBe(code);
  });

  it('empties whitespace-only lines', () => {
    expect(reindent('(define x\n    \n  1)')).toBe('(define x\n\n  1)');
  });
});
