# Problems

The plan is 60 problems for each of the five courses: Racket for CS 135, C99 for CS 136 and C++20
for the rest. Each Racket problem uses the teaching language it is about (no `lambda` before ISL+,
no list abbreviations in BSL). They practise the courses' topics but are never taken from any
course's assignments, exams or notes; some resemble well-known exercises from LeetCode and
elsewhere, written in our own words. The courses, their topics and the target counts live in one
typed module, `packages/shared/src/courses.ts`.

Problems are files in the repo, reviewed like code:

```
problems/<course>/<slug>/
  problem.md     front matter + the description
  starter.<ext>  what the student starts with (.rkt, .c or .cpp, by the course's language)
  solution.<ext> the reference solution: checked in CI, never sent to the browser
  support.h      C and C++ only, optional: given types, helpers and prototypes (shown to students)
  tests.yaml     named tests, each public (shows expected/actual) or hidden (pass/fail only)
  wrong/         believable wrong solutions that the hidden tests must catch
```

A Racket test is one check form. A C or C++ test is code to run and the output it must print
(trailing whitespace is ignored), with optional stdin:

```yaml
- name: removes from the front and the middle
  kind: public
  call: 'struct node *l = remove_all(list_of((int[]){5, 1, 5, 2}, 4), 5); print_list(l); free_list(l);'
  expected: '1 2'
```

CS 136 and CS 246 build with AddressSanitizer, LeakSanitizer and UBSan, so a leak, a double
free or a use after free fails the test with a plain sentence ("Memory leak: 24 bytes were
never freed."). CS 240 and CS 341 build with plain `-O2`.

The front matter of `problem.md`:

```yaml
title: Directions to a key
difficulty: hard
language: isl
topics: [binary-trees, local] # 1 to 3 topics of the course; the first is the primary one
points: 50
order: 4 # position within the primary topic
```

A problem about efficiency also sets `efficiency: true`: a correct but slow solution must time out.

Points are a multiple of 5 inside the band for the difficulty: **easy 10–20, medium 25–45,
hard 50–100**. More points within a band mean more steps, more edge cases, or a tighter
efficiency requirement.

The course and URL slug come from the folder names, and slugs are unique across all courses.
CI loads the whole bank and rejects malformed problems: missing files, unknown courses, topics
from another course, points outside the band, a language from the wrong course, duplicate
slugs or test names, no hidden tests, and checks whose brackets don't balance. CI also **grades
every problem in the real sandbox**. The reference solution must pass every test, and the
starter code must run but fail at least one, so no problem can be solved by just pressing Run.

## Adding a problem

Each course has a `problems/<course>/blueprint.yaml`: a pool of distinct problem ideas with their
topics, difficulty and points. The 60 rows marked `plan: true` are the course, and the rest are
spares. Every problem needs a planned row that matches its front matter; the unit tests check this.

1. Pick an unwritten planned row. `npm run problems:coverage` shows what is written against the
   targets, by course, topic and difficulty.
2. Copy an existing problem's folder and edit its files.
3. Run `npm run problems:check -- --slug <slug>` until it passes. It needs both sandbox images
   (see [Development](../README.md#development)).

The next `docker compose up --build` syncs the problem into the database.

`problems:check` is stricter than CI, which doesn't run it. On top of grading the reference
solution and the starter, it requires:

- at least two public and four hidden tests;
- at least one file in `wrong/` (two for a hard problem), each of which runs and is caught by a
  hidden test;
- for an `efficiency` problem, a correct but slow `wrong/slow*` solution, and a reference that
  still passes with a third of the time limit.

| Command                                               | What it does                                                      |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| `npm run problems:check -- --course cs136`            | Check one course; also `--slug a,b`, `--changed` and `--jobs 4`   |
| `npm run problems:coverage`                           | Written problems against the targets; also `--course cs136`       |
| `npm run problems:show -- --slug <slug>`              | Print only what a student sees, for solving a problem blind       |
| `npm run problems:try -- --slug <slug> --file <path>` | Grade an attempt like a submission; give the file's absolute path |

## Points and the leaderboard

The first time someone solves a problem, a row goes into `solves`, with one primary key per user
and problem. It is written in the same transaction that saves the result, with
`ON CONFLICT DO NOTHING`. A retried job, a second correct answer, or two finishes racing on
different connections still add the points once. Playground runs never score.

A score is the sum of the solved problems' points, computed by query and never stored, so
changing a problem's points corrects every score at once. Ties go to whoever reached the score
first, then to the username. `GET /api/leaderboard?course=&page=` returns the overall board or
one course's, 50 people per page. A signed-in viewer also gets their own row, even when it is
off the page.

![The leaderboard: overall and per-course tabs, with the signed-in user's own row highlighted](screenshots/leaderboard-page.png)

Usernames appear on the board by default, and the sign-up page says so. "On leaderboard" at the
top of the page hides yours (`PATCH /api/me/settings`). Hidden people never appear on anyone
else's board, but they can still see where they would rank.
