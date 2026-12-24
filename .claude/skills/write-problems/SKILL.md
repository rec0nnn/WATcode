---
name: write-problems
description: Write or fix WATcode practice problems (problems/<course>/<slug>/) in Racket, C or C++, following the bank's file formats, points rubric, statement style and honesty checks. Use when adding problems from a blueprint row, backfilling wrong/ solutions or tests, or fixing a problem that problems:check rejects.
---

# Writing WATcode problems

A problem is a folder `problems/<course>/<slug>/`. The slug is its URL, so it is unique across
the whole bank. Take slug, title, topics, difficulty, points and idea from the course's
`problems/<course>/blueprint.yaml` row. Only rows with `plan: true` are part of the course
(60 per course); the rest are spares. If a planned idea turns out weak or a duplicate, change the
row, or move `plan: true` to a spare row with the same primary topic and difficulty, and say so.

## Rule 1: original problems only

Never copy, paraphrase or reskin course assignments, exams, slides, notes, tutorials, textbook
exercises or LeetCode statements. Course pages give topic names and scope, nothing else. Invent
your own scenario and your own function names. If a problem reminds you of a specific known
exercise, change it until it doesn't. Classic algorithms (quicksort, Dijkstra, KMP) are fine to
ask for, but the framing, data and examples are yours. In particular, avoid the stock framings
of famous interview problems (share prices for "best time to buy and sell", "two sum", "valid
BST"): if the blueprint idea is one, give it a different setting and say so in your report.

## Files

```
problem.md      front matter, then the statement in Markdown
starter.<ext>   what the student starts with: runs, fails at least one test
solution.<ext>  the reference solution (never shown to students)
support.h       C and C++ only, optional: given types, helpers and prototypes (shown to students)
tests.yaml      at least 2 public and 4 hidden tests
wrong/*.<ext>   believable wrong solutions: at least 1, 2 for hard. Each must RUN and fail a hidden test
```

`<ext>` is `rkt` for CS 135, `c` for CS 136, `cpp` for CS 246, 240 and 341. Files in `wrong/`
are named for the mistake, in lower-case words: `off-by-one.c`, `missing-base-case.rkt`,
`shallow-copy.cpp`, `slow.cpp`.

Front matter:

```yaml
---
title: Count the divisors # sentence case, at most 100 characters
difficulty: easy
language: bsl # bsl, bsl+, isl, isl+ (CS 135), c (CS 136), cpp (the rest)
topics: [natural-numbers] # 1 to 3 topic ids of the course; the first is the primary topic
points: 15
order: 2 # position within the primary topic
efficiency: true # only for problems about efficiency (see check 6)
---
```

Topic ids, labels and targets: `packages/shared/src/courses.ts`. Racket problems use the
teaching language their topic needs: no `lambda` before `isl+`, no `local` before `isl`, no list
abbreviations (`list`, quote) in `bsl`.

## Difficulty and points

Points are a multiple of 5 inside the band. Within a band, more points mean more steps, more edge
cases or a tighter efficiency requirement.

| Difficulty | Points | Meaning                                                            |
| ---------- | ------ | ------------------------------------------------------------------ |
| easy       | 10-20  | One idea, applied directly. About 5 to 10 minutes                  |
| medium     | 25-45  | Two ideas, or one with real edge cases. About 15 to 30 minutes     |
| hard       | 50-100 | An insight, or several parts that must fit. About 40 to 90 minutes |

## Statement style

Match the existing problems (for example `cs135/count-divisors`, `cs136/remove-all`,
`cs246/closed-interval`):

- Short and concrete. Open with what to write: "Write `count-divisors`, which consumes...".
- Exactly one worked example in a code block, with the answer in a comment (`; =>` in Racket,
  `// =>` in C and C++).
- State every constraint the tests rely on: input ranges, empty input, ties, ordering, what to
  return when there is no answer, required complexity (with n's size) for efficiency problems.
- Easy and medium problems may end with a one-sentence hint (a helper, an accumulator). **Hard
  problems get no hint about the method**: the insight is what the points pay for. State the
  required complexity instead, and warn about a trap only through the worked example.
- Plain words, no fluff, no story longer than one sentence. Canadian spelling (neighbour).
- Never mention hidden tests or reveal their inputs.

## Tests

`tests.yaml` holds named tests, each `public` (the student sees expected and actual) or `hidden`
(pass or fail only). Names are unique, short and say what the case is ("a single element", "run
at the end"). Public tests show the main case and one edge. Hidden tests cover every edge case the
statement implies: empty, one element, all equal, negatives, duplicates, largest input, ties.
Put each mistake you write in `wrong/` under at least one hidden test.

**Racket**: each test is one check form. Quote it in single quotes, so YAML keeps `#` and `;`:

```yaml
tests:
  - name: 'twelve'
    kind: public
    check: '(check-expect (count-divisors 12) 6)'
```

Use `check-within` for inexact numbers. The solution must also contain at least one
`check-expect` of its own (the design recipe), and so should the starter.

**C and C++**: `call` is code run inside a function in the test driver; `expected` is what it
must print (trailing whitespace on each line is ignored). Always quote both. Optional `stdin`.
The driver includes `support.h` and the student's file. Test code in C can use `stdio.h` and
`stdlib.h`; in C++ also `iostream` (a precompiled header makes the common STL headers fast, but
the student's file must still include what it uses).

```yaml
tests:
  - name: contains includes both ends
    kind: public
    call: 'const Interval a{2, 6}; std::cout << a.contains(2) << a.contains(6) << a.contains(7) << "\n";'
    expected: '110'
  - name: reads to the end of input
    kind: hidden
    call: 'print_stats();'
    stdin: "3 1 4\n1 5\n"
    expected: 'count 5, min 1, max 5'
```

C and C++ rules:

- The student's file has no `main`, and may not define names that the C library or the
  sanitizers own (`malloc`, `free`, `__asan_*`). Put shared types, helpers the tests need
  (`list_of`, `print_list`, `free_list`) and the prototypes in `support.h`, with `#pragma once`.
  Helpers in `support.h` are `static inline` (C) or `inline` (C++).
- CS 136 and CS 246 build with AddressSanitizer, LeakSanitizer and UBSan: a leak, double free,
  use after free or signed overflow fails the test. Tests must free what they allocate, so the
  only possible leak is the student's.
- CS 240 and CS 341 build with plain `-O2` and a 2 s CPU limit per test. That is where efficiency
  problems live.
- The reference must compile with no warnings (`-Wall -Wextra`).
- The starter must compile. Stub returns are fine: `(void)arg; return 0;`.

## The checks

```sh
npm run problems:check -- --slug my-slug          # one or more problems (comma-separated)
npm run problems:check -- --course cs136          # a course
npm run problems:check -- --changed               # everything changed on this branch
npm run problems:coverage -- --course cs136       # written against the targets
```

Every problem must pass, in the real sandbox (both images must be built; see CLAUDE.md):

1. Front matter, files, topics and points are valid (the loader).
2. The reference passes every test (Racket: its own check-expects too; C/C++: no warnings).
3. The starter runs or compiles, and fails at least one test.
4. Each file in `wrong/` runs and fails at least one hidden test. These are believable mistakes:
   an off-by-one, a missing base case, a shallow copy, forgetting to free, a wrong tie-break, an
   O(n^2) approach where O(n log n) is required. Not typos, not syntax errors.
5. At least two public and four hidden tests, including the edge cases the statement implies.
6. With `efficiency: true`, `wrong/` has a correct but slow `slow*.<ext>`; the tests are large
   enough that it times out; and the reference still passes with a third of the time limit.
   Build large inputs inside the test call (a loop that fills an array), never as a huge literal.

Never edit a test just to make a solution pass: if the reference fails, decide which is wrong.

## Finished examples

Read these whole before writing; they are the standard for tone and size.

- Racket: `problems/cs135/count-divisors/` (easy), `problems/cs135/bst-path/` (hard).
- C: `problems/cs136/remove-all/` (support.h with list helpers, leak-checked).
- C++: `problems/cs246/closed-interval/` (a class declared in support.h) and
  `problems/cs246/word-tally/` (stdin).

A complete Racket problem, `cs135/count-divisors`:

````markdown
---
title: Count the divisors
difficulty: easy
language: bsl
topics: [natural-numbers]
points: 15
order: 2
---

Write `count-divisors`, which consumes a positive integer `n` and produces how many numbers
from 1 to `n` divide it evenly.

```racket
(count-divisors 12)   ; => 6, since 1, 2, 3, 4, 6 and 12 all divide 12
```

The recursion isn't on `n` itself: write a helper that counts the divisors of `n` from some
candidate `d` up to `n`, and recurse on `d`.
````

```racket
;; starter.rkt
;; (count-divisors n) produces how many of 1..n divide n.
;; count-divisors: Nat -> Nat
;; requires: n >= 1
(define (count-divisors n)
  1)

(check-expect (count-divisors 1) 1)
```

```racket
;; wrong/stops-before-n.rkt: forgets that n divides itself
(define (count-from d n)
  (cond [(>= d n) 0]
        [(= 0 (remainder n d)) (+ 1 (count-from (+ d 1) n))]
        [else (count-from (+ d 1) n)]))
(define (count-divisors n) (count-from 1 n))
(check-expect (count-divisors 1) 0)
```

Its tests: public `one` and `twelve`; hidden `a prime` (13), `a square` (36), `a power of two`
(64) and `two`.

## When you're done

Run `npm run problems:check -- --slug <your slugs>` and fix every line it prints. Then
`npm run format` (Prettier normalises YAML), and report each problem's slug, what its `wrong/`
files get wrong, and anything you changed in the blueprint.
