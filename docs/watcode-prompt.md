# WATcode: build prompt for Claude Code

This file is the brief. Do **one phase per session**, the one the user names. Read this whole file
and `README.md` first, then only the code that phase touches.

## Goal

Turn this repo (Racket Practice) into **WATcode**: LeetCode-style practice for University of
Waterloo CS courses.

- Five courses: CS 135, CS 136, CS 246, CS 240, CS 341.
- 60 problems per course (300 in total; 35 CS 135 problems already exist). Revised down from 150
  after the pilot: five or six problems per topic cover each idea without padding.
- Each problem has a difficulty (easy, medium, hard), one or more topics from its course, and points.
- A leaderboard ranks users by points.

Build on what is here. The API, queue, worker pool, sandbox, accounts, hidden tests, history and CI
work and are tested. Extend them; do not rewrite them or swap the stack.

## Rules for every phase

1. **Relevant problems, no course material.** Problems may resemble well-known LeetCode or online
   exercises, as long as they fit the course's topics; statements are written in our own words,
   never pasted. Never copy, paraphrase or lightly reskin UW course assignments, exams, slides,
   course notes or tutorials. Course pages are for topic names and scope only. Do not search for
   past assignments or solutions.
2. **Never weaken the sandbox** or edit a test to make it pass. A security test changes only when the
   design below calls for it, and the new test must be at least as strict.
3. **Hidden tests and reference solutions never reach the browser**, Redis, logs or error messages.
4. **Keep user data.** Existing accounts, submissions, solved marks, problem slugs and drafts survive.
   Do not rename these, because renaming orphans data: the compose project name `racket-practice`,
   its volumes, the `racket_practice` database, the `rp:` localStorage prefix. The `@rp/*` package
   scope and the sandbox label also stay; renaming them is churn.
5. **Match the code around you**: strict TypeScript, zod at the boundaries, pure functions with unit
   tests, comments that explain why, conventional commits (`feat(web): ...`).
6. **Done means shown.** Finish with the commands you ran and their real output. If something could
   not be run (for example, Docker is off), say so; do not claim it passed.
7. Work on a branch named after the phase, with small commits. Do not push, merge, deploy or change
   the GitHub repo's settings unless asked.
8. Decide small things yourself and list them at the end. Stop and ask only at a **STOP** line, or if
   a decision would lose data or change this design.

The standard check, called **the gate** below:

```sh
npm run lint && npm run format:check && npm run typecheck && npm test
npm run build --workspace=@rp/web
```

Store and pool tests skip silently without `TEST_DATABASE_URL` and `TEST_REDIS_URL`. Start the
throwaway containers from the README so that they really run.

## What gets in the way today

| Where                                    | Now                                                   | Problem                                        |
| ---------------------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| `packages/shared/src/problems.ts`        | One flat `TOPICS` list; one topic per problem         | Needs courses, and several topics per problem  |
| `packages/shared/src/languages.ts`       | Four Racket levels                                    | Needs C and C++                                |
| `packages/problems/src/load.ts`          | `problems/<topic>/<slug>/`, `.rkt` files only         | Needs course folders and per-language files    |
| `packages/db/src/schema.ts`              | CHECK constraints generated from those enums          | Every enum change needs a migration            |
| `sandbox/`                               | Racket-only image and harness                         | C and C++ need their own                       |
| `packages/runner/src/container-spec.ts`  | `/tmp` is `noexec`, and it is the only writable mount | A compiled binary cannot run there             |
| `packages/problems/test/integration/`    | Grades every problem, one at a time                   | 750 problems will not fit CI's 30-minute limit |
| `CodeEditor.tsx`, `apps/web/src/editor/` | Racket grammar, indenting and "never auto-close"      | Wrong for C and C++                            |
| `store.ts` `solvedProblemSlugs`          | Solved state is derived by scanning submissions       | A leaderboard needs a stored, once-only solve  |

## Design

### Courses, topics and points

Course and topic data lives in one typed module in `packages/shared`, so the API, loader and UI
agree. Topic ids are unique within a course. Each topic has an id, a label and a target count.

Problem layout: `problems/<course>/<slug>/`, where course is `cs135`, `cs136`, `cs246`, `cs240` or
`cs341`. Slugs stay unique across the whole bank because they are URLs. Front matter:

```yaml
title: Directions to a key
difficulty: hard
language: isl
topics: [binary-trees, local] # 1 to 3; the first is the primary topic
points: 60
order: 5
```

Points are per problem, in multiples of 5, inside the band for the difficulty. The loader rejects
anything else.

| Difficulty | Points | Meaning                                                            | Per course |
| ---------- | ------ | ------------------------------------------------------------------ | ---------- |
| easy       | 10-20  | One idea, applied directly. About 5 to 10 minutes                  | 50         |
| medium     | 25-45  | Two ideas, or one with real edge cases. About 15 to 30 minutes     | 65         |
| hard       | 50-100 | An insight, or several parts that must fit. About 40 to 90 minutes | 35         |

Within a band, more points mean more steps, more edge cases or a tighter efficiency requirement.

In the database, use a `problem_topics` join table (`problem_id`, `topic`, `position`), plus `course`
and `points` on `problems`.

### Solves and the leaderboard

- New table `solves`: primary key (`user_id`, `problem_id`), plus `solved_at`. Both keys cascade.
- `finishSubmission` updates the submission and inserts the solve (`ON CONFLICT DO NOTHING`) in one
  transaction. A retried job or a second correct answer never adds points.
- A score is `sum(problems.points)` over the user's solves, computed by query. Do not store totals.
  Rebalancing a problem's points then corrects every score at once.
- The migration backfills `solves` from existing passing submissions, using the earliest one.
- Order: points descending, then whoever reached that score first, then username.
- `GET /api/leaderboard?course=&page=`: overall by default, or one course. Return rank, username,
  points and solved count, 50 per page, plus the signed-in user's own row even when it is off the page.
- Usernames have been private until now. Add a "show me on the leaderboard" setting, on by default,
  and say on the sign-up page that usernames appear there. A hidden user can still see their own rank.
- Playground runs never score.

### C and C++ sandbox

Add a second image (`sandbox-c/`) and leave the Racket image and its container spec alone. New
languages are `c` (C99, `-Wall -Wextra`) and `cpp` (C++20). The worker picks the image and limits by
language.

**Test format.** For `c` and `cpp`, each entry in `tests.yaml` is a call plus its expected stdout:

```yaml
- name: 'removes the only node'
  kind: hidden
  call: |
    struct llnode *lst = cons(5, NULL);
    lst = remove_all(lst, 5);
    print_list(lst);
    destroy_list(lst);
  expected: '[]'
```

An optional `stdin` field covers I/O problems. An optional `support.h` in the problem folder holds
given types and helpers; the student can read it on the problem page. Racket tests keep `check`.

**Trusted supervisor.** One process in the image does what `runner.rkt` does for Racket: it reads the
request on stdin, compiles, runs and compares, then prints one `<nonce><json>` line that
`runResultSchema` accepts. The student's code is native code running as the same user, so assume it
reads anything it can reach:

- Expected output stays in the supervisor's memory. It is never compiled in, written to disk or
  passed to the student's process. The supervisor does the comparison, ignoring trailing whitespace.
- The nonce stays there too. Make the supervisor non-dumpable (`PR_SET_DUMPABLE` 0) so a child cannot
  read `/proc/<pid>/mem`, and close all of its descriptors in the child.
- Compile the student's file by itself first. That output is safe to show.
- Build and run the **public** tests, kill every leftover process, and only then write the **hidden**
  tests' driver to disk. Never return the compiler output, stdout or stderr of the hidden step.
- Run each test in its own process, so one crash fails one test. Translate signals and sanitizer
  reports into a plain sentence ("Memory leak: 24 bytes were never freed").
- Reject a student `main` with a clear message that points to the Playground. The Playground, by
  contrast, compiles and runs a whole program.

**Memory checks.** Use AddressSanitizer, LeakSanitizer and UBSan for CS 136, CS 246 and the
Playground, so a leak or use-after-free fails the test. Use plain `-O2` for CS 240 and CS 341, where
speed is the point. Check early that LeakSanitizer works with all capabilities dropped.

**Container spec.** Keep every existing control. The one difference is a second small tmpfs, such as
`/build`, that allows execution, in the C spec only; `/tmp` stays `noexec`. The compiler needs more
memory than the student's program does: measure it, set the limits from the measurement, and limit
the program separately. Use precompiled headers if they bring a typical run under about 3 seconds.

**Hostile tests**, against real containers, matching the Racket suite: infinite loop (in the program
and in the compiler, through templates), memory bomb, fork bomb, network, writes outside the allowed
mounts, output flood, forged result line, early `exit(0)`, reading the supervisor's memory, a
background process that waits for the hidden tests, and `#include` of files outside the build folder.

### Keeping 750 problems honest

Every problem must pass these automatic checks:

1. The front matter, files, topics and points are valid.
2. The reference solution passes every test in the real sandbox.
3. The starter runs or compiles, and fails at least one test.
4. Each file in `wrong/` (at least one, two for hard) fails at least one hidden test. These are
   believable mistakes: an off-by-one, a missing base case, a shallow copy, an O(n^2) approach where
   O(n log n) is required.
5. At least two public and four hidden tests, including the edge cases the statement implies.
6. For problems about efficiency, the tests are large enough that the slow approach times out and the
   reference uses at most a third of the time limit.

Commands to add at the root:

- `npm run problems:check -- [--course cs136] [--slug a,b] [--changed]`: runs the checks in parallel
  and prints one line per failure. CI uses `--changed` on pull requests and a nightly sharded job for
  the whole bank.
- `npm run problems:coverage`: actual against target counts by course, topic and difficulty. This is
  the progress tracker, so any later session can see where things stand.

## Topic plan

The counts below were the original targets for 150 problems per course. The live targets, scaled
to 60 per course (at least 3 per topic), are in `packages/shared/src/courses.ts`; they count each
problem's **primary** topic.

**CS 135** (Racket teaching languages). Checked against the
[course site](https://student.cs.uwaterloo.ca/~cs135) and a
[student's module list](https://www.jaidenratti.com/Notes/CS135).

| Topic id                 | Covers                                                            | Count |
| ------------------------ | ----------------------------------------------------------------- | ----- |
| `functions`              | Definitions, `cond`, booleans, symbols, strings, design recipe    | 12    |
| `lists`                  | Simple recursion on lists                                         | 16    |
| `natural-numbers`        | Counting down and up, intervals                                   | 12    |
| `nested-lists`           | Insertion sort, lists of lists, association lists, 2D data        | 14    |
| `recursion-patterns`     | Accumulators, several lists at once, avoiding exponential blow-up | 14    |
| `structures`             | `define-struct`, templates, mixed data                            | 12    |
| `binary-trees`           | Binary trees, BSTs, binary expression trees                       | 14    |
| `general-trees`          | Mutual recursion, trees with any number of children               | 12    |
| `local`                  | `local`, scope, naming intermediate results                       | 10    |
| `functional-abstraction` | Functions as values, `lambda`, `map`, `filter`, `foldr`, `foldl`  | 18    |
| `generative-recursion`   | GCD, quicksort, termination                                       | 9     |
| `graphs`                 | Adjacency lists, path finding, cycles                             | 7     |

Moving the existing 35: `recursion` to `natural-numbers`; `trees` to `binary-trees`, except `org-size`
to `general-trees`; `higher-order-functions` and `lambda` to `functional-abstraction`; `lists`,
`structures` and `local` keep their names. Correct any that clearly fit a better topic.

**CS 136** (C). Based on the [handbook](https://cs.uwaterloo.ca/current/courses/course_descriptions/cDescr/CS136)
and the [Fall 2024 outline](https://outline.uwaterloo.ca/view/nj482w).

| Topic id         | Covers                                                      | Count |
| ---------------- | ----------------------------------------------------------- | ----- |
| `c-basics`       | Functions, expressions, recursion in C, structs             | 14    |
| `imperative-c`   | Mutation, loops, reading and printing                       | 16    |
| `memory-model`   | Scope, storage, static data, integer limits, stack frames   | 8     |
| `pointers`       | Output parameters, aliasing, pointers to structs            | 14    |
| `modularization` | Implementing a given interface, hiding state, assertions    | 8     |
| `arrays`         | Traversal, searching, sorting, pointer arithmetic           | 20    |
| `efficiency`     | Improving a slow algorithm, binary search, counting work    | 12    |
| `strings`        | Null termination, scanning, building strings, string arrays | 14    |
| `dynamic-memory` | `malloc`, `realloc`, `free`, doubling, ownership            | 14    |
| `linked-lists`   | Insert, remove, reverse, wrappers, queues                   | 14    |
| `trees`          | BSTs in C, augmentation                                     | 8     |
| `adts`           | Stacks, queues, dictionaries, `void *`, function pointers   | 8     |

**CS 246** (C++20). Based on the
[Winter 2020 outline](https://www.student.cs.uwaterloo.ca/~cs246/current/W20_CS246_Outline.html) and
[Spring 2025 course slides](https://cs.uwaterloo.ca/~mdtpetri/cs246/Exceptions.pdf). Design diagrams,
make and git are part of the course but cannot be auto-graded, so they are left out. So is the shell,
which would need its own sandbox. Problems must not require C++20 modules.

| Topic id               | Covers                                                               | Count |
| ---------------------- | -------------------------------------------------------------------- | ----- |
| `cpp-basics`           | Streams, strings, references, `const`, overloading, defaults         | 16    |
| `classes`              | Constructors, initializer lists, `const` methods, static, invariants | 16    |
| `big-five`             | Destructor, copy and move operations                                 | 14    |
| `operator-overloading` | Arithmetic, comparison and stream operators                          | 10    |
| `encapsulation`        | Private nodes, iterators, friends                                    | 10    |
| `inheritance`          | Virtual and abstract methods, slicing, polymorphic containers        | 18    |
| `templates`            | Class and function templates                                         | 10    |
| `stl`                  | `vector`, `map`, iterators, algorithms, function objects             | 14    |
| `exceptions`           | Throwing, catching, safety guarantees                                | 10    |
| `raii`                 | `unique_ptr`, `shared_ptr`, ownership                                | 12    |
| `design-patterns`      | Observer, Decorator, Factory, Template Method, Visitor               | 14    |
| `coupling`             | pImpl, casts, coupling and cohesion                                  | 6     |

**CS 240** (C++20). Follows the modules on the
[Spring 2026 lecture page](https://student.cs.uwaterloo.ca/~cs240/s26/lectures.phtml).

| Topic id              | Covers                                                       | Count |
| --------------------- | ------------------------------------------------------------ | ----- |
| `asymptotic-analysis` | Meeting a stated bound, comparing growth, amortized counting | 8     |
| `priority-queues`     | Heaps, heapify, heapsort, k-th largest                       | 14    |
| `sorting-selection`   | Quickselect, quicksort, mergesort, counting and radix sort   | 20    |
| `bst-avl`             | BST operations, rotations, AVL insert and delete             | 18    |
| `skip-lists`          | Search, insert, delete; tower heights are given, not random  | 10    |
| `tries`               | Standard, pruned and compressed tries, prefix queries        | 14    |
| `hashing`             | Chaining, probing, double hashing, cuckoo hashing, rehashing | 16    |
| `range-search`        | Quadtrees, kd-trees, range trees                             | 14    |
| `string-matching`     | Karp-Rabin, KMP, Boyer-Moore, suffix structures              | 16    |
| `compression`         | Huffman, run-length, LZW, move-to-front, Burrows-Wheeler     | 14    |
| `external-memory`     | B-trees, multiway merging with counted block reads           | 6     |

**CS 341** (C++20). Follows the
[Fall 2026 lecture schedule](https://www.student.cs.uwaterloo.ca/~cs341). The course is largely
proofs; this site covers designing and implementing the algorithms, and says so on the course page.

| Topic id              | Covers                                                          | Count |
| --------------------- | --------------------------------------------------------------- | ----- |
| `recurrences`         | Evaluating recurrences, counting work, master theorem cases     | 8     |
| `divide-and-conquer`  | Inversions, maximum subarray, closest pair, fast multiplication | 20    |
| `graph-traversal`     | BFS, DFS, components, bipartite checks, cut vertices            | 18    |
| `directed-graphs`     | Topological order, strong components, DAG problems              | 14    |
| `greedy`              | Interval scheduling, lateness, exchange-argument problems       | 16    |
| `shortest-paths`      | Dijkstra and variations                                         | 14    |
| `spanning-trees`      | Kruskal, Prim, union-find                                       | 10    |
| `dynamic-programming` | Knapsack, subsequences, edit distance, interval DP              | 22    |
| `dp-trees-graphs`     | DP on trees, Bellman-Ford, Floyd-Warshall                       | 10    |
| `network-flow`        | Max flow, min cut, matching, modelling with flow                | 12    |
| `np-completeness`     | Writing verifiers, implementing reductions, small exact solvers | 6     |

## Phase 1: courses, topics, points and solves

Start in plan mode.

1. Write `CLAUDE.md`, under 100 lines: the commands, how to start the throwaway test services, the
   rules above that apply to all work, and a pointer to this file. Leave out what the code shows.
2. Before editing, record the current state: run the gate and the 35 existing problem gradings.
3. Add courses, topics and points to shared types, loader, schema, sync, store and API. Move the 35
   problems with `git mv`, keeping their slugs, and give each one points.
4. Add `solves` with its backfill, `finishSubmission` in a transaction, and the leaderboard query,
   route and visibility setting.
5. Test the migration on a database that already has users and submissions from `main`. Solved marks
   must be the same before and after.

Done when: the gate passes with Postgres and Redis tests running, all 35 problems still grade, and
there are tests for double solves, concurrent duplicate finishes, tie-breaking, backfill, hidden users
and per-course scores.

## Phase 2: the C and C++ sandbox

Start in plan mode. The first step is a throwaway spike that answers three questions with
measurements: does a compiled binary run under the planned container spec, does LeakSanitizer report
leaks there, and how much memory and time does a typical C++20 compile take? Adjust the plan if any
answer is a surprise. Then build the design above, including compose, CI and worker configuration.

Add three problems each in C and C++ to exercise it: one plain, one that catches a leak, and one that
reads stdin.

Done when: both sandbox suites pass, every hostile test above exists and passes, and a C problem and a
C++ problem can be solved through the running compose stack. Then have a fresh subagent, given only
the diff and the "Trusted supervisor" section, try to make a wrong solution pass or leak a hidden
test. Fix what it finds and add a test for each.

## Phase 3: WATcode in the browser

1. Rename the product to WATcode in the UI, page titles, favicon and README (see rule 4 for what
   stays). Add a footer line: an independent student project, not affiliated with or endorsed by the
   University of Waterloo. Do not use the university's logo or crest.
2. Home page: the five courses, each with its problem count and your progress.
3. Course page: the existing problem table, plus a points column and a multi-topic filter. Keep filters
   in the URL. It must stay quick with 150 rows, and search across all courses must work with 750.
4. Problem page: course, all topics, points, and examples in the right format per language. A first
   solve says how many points it earned.
5. Leaderboard page: overall and per course, with your own row highlighted or pinned.
6. Editor: C and C++ highlighting, brace indenting and bracket closing. Racket behaves as it does now.
   Add both languages to the Playground.

Keep the current visual style and CSS variables. Cover loading, empty, error and signed-out states,
keyboard use, and widths down to 380 px. Check each page in a real browser and save screenshots.

Done when: the gate passes, and you have shown a full pass in the running stack: sign up, solve a C
problem, see the points, appear on the leaderboard, solve it again, and see no change.

## Phase 4: the problem factory and a pilot

1. Build the checks and commands from "Keeping 750 problems honest".
2. Write a skill at `.claude/skills/write-problems/SKILL.md`: file formats, the difficulty and points
   rubric, statement style (short, concrete, one worked example, constraints stated), rule 1, and one
   finished example per language. Use the existing 35 as the standard for tone.
3. Write two subagents in `.claude/agents/`. `problem-author` can edit and run the checks.
   `problem-reviewer` is read-only apart from a scratch folder: given only the statement, starter and
   public tests, it solves the problem blind, then runs that solution against the hidden tests. If a
   fair solution fails, the statement or tests are wrong.
4. Write `problems/<course>/blueprint.yaml` for all five courses: 150 rows each with slug, title,
   topics, difficulty, points and a one-line idea. Match the topic and difficulty targets. The
   blueprint stops parallel authors from writing the same problem twice, so make the ideas distinct
   across the whole bank, not just within a course. Include the problems that already exist.
5. Write a pilot of 10 problems per course, spread over topics and difficulties. Blind-solve them all.

Done when: the pilot passes every check. Report the pass rate, what the reviewer caught, and the time
and tokens each problem took.

**STOP.** The user reviews the blueprints and the pilot before anything is mass-produced.
Also ask whether the GitHub repo is private. `solution.*`, `wrong/` and hidden tests live in it, so
while it is public anyone can read the answers and the leaderboard means little.

## Phase 5: write the bank, one course per session

Order: CS 135, CS 136, CS 246, CS 240, CS 341.

1. Run `problems:coverage` and take the unwritten **planned** rows (`plan: true`) from that
   course's blueprint. The other rows are spares.
2. Split them into batches of 10 to 12 on related topics. Run up to 3 `problem-author` subagents at
   once; Docker is the bottleneck, not writing. Each edits only its own problem folders.
3. After each batch, run `problems:check` on it. Then have `problem-reviewer` blind-solve every hard
   problem and at least one in five of the others. Two or more unfair problems in a batch means the
   whole batch is reviewed.
4. Commit each batch when it passes, so an interrupted session loses at most one batch.
5. If an idea turns out weak or a duplicate, swap in a spare row of the same topic and difficulty
   (move `plan: true`). Do not lower the bar to reach 60: report a shortfall honestly.

Done when: coverage shows 60 for the course, each topic meets its target, each difficulty is within
2 of its target (20 easy, 26 medium, 14 hard), and `problems:check --course` passes with no failures.

## Not in scope

Contests, discussion threads, streaks and badges, AI hints, uploads by users, Python or shell problems,
email accounts, and deployment. Mention ideas at the end if they matter; do not build them.
