/**
 * The languages a problem can be written in. The four HtDP teaching languages come first, from
 * most to least restricted (each maps to a `#lang` line from the `htdp-lib` Racket package),
 * then C (C99) and C++ (C++20), which run in their own sandbox image.
 */
export const LANGUAGE_LEVELS = ['bsl', 'bsl+', 'isl', 'isl+', 'c', 'cpp'] as const;
export type LanguageLevel = (typeof LANGUAGE_LEVELS)[number];

/** The Racket teaching languages only, in order. */
export const RACKET_LEVELS = ['bsl', 'bsl+', 'isl', 'isl+'] as const satisfies LanguageLevel[];

export const LANGUAGE_LABELS: Record<LanguageLevel, string> = {
  bsl: 'Beginning Student',
  'bsl+': 'Beginning Student with List Abbreviations',
  isl: 'Intermediate Student',
  'isl+': 'Intermediate Student with lambda',
  c: 'C (C99)',
  cpp: 'C++ (C++20)',
};
