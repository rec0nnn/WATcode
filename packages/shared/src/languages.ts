/**
 * The HtDP teaching languages a problem can be written in, from most to least restricted.
 * Each maps to a `#lang` line provided by the `htdp-lib` Racket package.
 */
export const LANGUAGE_LEVELS = ['bsl', 'bsl+', 'isl', 'isl+'] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

export const LANGUAGE_LABELS: Record<LanguageLevel, string> = {
  bsl: 'Beginning Student',
  'bsl+': 'Beginning Student with List Abbreviations',
  isl: 'Intermediate Student',
  'isl+': 'Intermediate Student with lambda',
};
