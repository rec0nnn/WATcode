/**
 * Reads the problem bank from disk and validates it.
 *
 * Layout: problems/<course>/<slug>/{problem.md, starter.<ext>, solution.<ext>, tests.yaml}
 * where <ext> is rkt, c or cpp by the course's language family. C and C++ problems may also
 * have a support.h: given types, helpers and prototypes, shown to the student and included
 * before their file.
 *
 * The course and slug come from the folder names, so a problem can't claim to be somewhere it
 * isn't. Topics and points come from the front matter and are checked against the course.
 * Every error found is reported at once, with the file it came from, so a broken problem bank
 * is fixed in one pass rather than one error at a time.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  COURSE_IDS,
  COURSES,
  DIFFICULTIES,
  LANGUAGE_LEVELS,
  POINT_BANDS,
  courseById,
  isCourseId,
  isCourseTopic,
  languageFamily,
  outputTestSchema,
  pointsAllowed,
  problemTestSchema,
  topicIndex,
  type CourseId,
  type Difficulty,
  type LanguageFamily,
  type LanguageLevel,
  type ProblemTest,
} from '@rp/shared';

/** The repo's problems/ folder (also where the Docker image puts it: /app/problems). */
export const PROBLEMS_DIR = fileURLToPath(new URL('../../../problems', import.meta.url));

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface Problem {
  slug: string;
  course: CourseId;
  /** One to three topic ids from the course; the first is the primary topic. */
  topics: string[];
  title: string;
  difficulty: Difficulty;
  points: number;
  language: LanguageLevel;
  /** Position within the primary topic. */
  order: number;
  descriptionMd: string;
  starterCode: string;
  solutionCode: string;
  /** C and C++ only: the problem's support.h, or null if it has none. */
  supportCode: string | null;
  tests: ProblemTest[];
  /** The problem is about efficiency: a slow but correct approach must time out. */
  efficiency: boolean;
  /** Believable wrong solutions from wrong/, each of which a hidden test must catch. */
  wrongSolutions: WrongSolution[];
}

export interface WrongSolution {
  /** The file name inside wrong/, e.g. off-by-one.rkt. */
  file: string;
  code: string;
}

/** The extension of starter and solution files for each language family. */
export const SOURCE_EXTENSIONS: Record<LanguageFamily, string> = {
  racket: 'rkt',
  c: 'c',
  cpp: 'cpp',
};

/** Front matter, checked against the course the problem's folder is in. */
function frontMatterSchema(course: CourseId) {
  const { code, family } = courseById(course);
  return z
    .strictObject({
      title: z.string().min(1).max(100),
      difficulty: z.enum(DIFFICULTIES),
      language: z.enum(LANGUAGE_LEVELS).refine((l) => languageFamily(l) === family, {
        error: `${code} problems are written in ${family}`,
      }),
      topics: z
        .array(
          z.string().refine((topic) => isCourseTopic(course, topic), {
            error: (issue) => `${String(issue.input)} is not a ${code} topic`,
          }),
        )
        .min(1)
        .max(3)
        .refine((topics) => new Set(topics).size === topics.length, 'topics must be unique'),
      points: z.int(),
      order: z.int().positive(),
      efficiency: z.boolean().optional(),
    })
    .refine((front) => pointsAllowed(front.difficulty, front.points), {
      error: (issue) => {
        const { difficulty } = issue.input as { difficulty: Difficulty };
        const band = POINT_BANDS[difficulty];
        return `points for a ${difficulty} problem must be a multiple of 5 from ${band.min} to ${band.max}`;
      },
      path: ['points'],
    });
}

/**
 * Whether the brackets in a piece of Racket source balance, ignoring strings, comments and
 * character literals. Catches checks that YAML cut short: an unquoted " #" starts a comment.
 */
export function bracketsBalance(src: string): boolean {
  const closers: string[] = [];
  const pairs: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  for (let i = 0; i < src.length; i++) {
    const c = src[i] ?? '';
    if (c === '"') {
      for (i++; i < src.length && src[i] !== '"'; i++) if (src[i] === '\\') i++;
      if (i >= src.length) return false;
    } else if (c === ';') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '#' && src[i + 1] === '\\') {
      i += 2; // #\( is a character, not a bracket
    } else if (c in pairs) {
      closers.push(pairs[c] ?? '');
    } else if (c === ')' || c === ']' || c === '}') {
      if (closers.pop() !== c) return false;
    }
  }
  return closers.length === 0;
}

function testList<T extends z.ZodType<ProblemTest>>(test: T) {
  return z
    .array(test)
    .min(2)
    .refine((tests) => tests.some((t) => t.kind === 'public'), 'needs at least one public test')
    .refine((tests) => tests.some((t) => t.kind === 'hidden'), 'needs at least one hidden test')
    .refine(
      (tests) => new Set(tests.map((t) => t.name)).size === tests.length,
      'test names must be unique',
    );
}

const racketTestsSchema = z.strictObject({
  tests: testList(
    problemTestSchema.strict().refine((t) => bracketsBalance(t.check), {
      error: 'brackets in check do not balance (quote checks containing " #" in YAML)',
      path: ['check'],
    }),
  ),
});

/** C and C++ tests: `call` runs, and must print `expected` (always a quoted YAML string). */
const outputTestsSchema = z.strictObject({ tests: testList(outputTestSchema.strict()) });

/** tests.yaml for a problem in the given language family. */
export const testsFileSchema = (family: LanguageFamily) =>
  family === 'racket' ? racketTestsSchema : outputTestsSchema;

export class ProblemBankError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`The problem bank has ${problems.length} error(s):\n- ${problems.join('\n- ')}`);
    this.name = 'ProblemBankError';
    this.problems = problems;
  }
}

/** Split "---\n<yaml>\n---\n<markdown>" into its two parts. */
function splitFrontMatter(text: string): { yaml: string; body: string } | null {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) return null;
  return { yaml: match[1] ?? '', body: (match[2] ?? '').trim() };
}

async function readText(path: string): Promise<string> {
  // Normalise line endings so a checkout with CRLF loads the same as one with LF.
  return (await readFile(path, 'utf8')).replace(/\r\n/g, '\n');
}

async function subdirectories(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

async function loadOne(
  dir: string,
  course: CourseId,
  slug: string,
  errors: string[],
): Promise<Problem | null> {
  const where = `${course}/${slug}`;
  const errorCount = errors.length;
  const { family } = courseById(course);
  const ext = SOURCE_EXTENSIONS[family];
  const read = async (file: string, optional = false): Promise<string | null> => {
    try {
      return await readText(join(dir, file));
    } catch {
      if (!optional) errors.push(`${where}: missing ${file}`);
      return null;
    }
  };
  const [md, starter, solution, testsYaml, support] = await Promise.all([
    read('problem.md'),
    read(`starter.${ext}`),
    read(`solution.${ext}`),
    read('tests.yaml'),
    read('support.h', true),
  ]);

  if (support !== null) {
    if (family === 'racket') {
      errors.push(`${where}/support.h: only C and C++ problems have a support.h`);
    } else if (!/^#pragma once$/m.test(support)) {
      // The student's file includes it, and so does the driver: it must be safe to include twice.
      errors.push(`${where}/support.h: must contain #pragma once`);
    }
  }

  if (!SLUG_PATTERN.test(slug)) {
    errors.push(`${where}: folder name must be lower-case words joined by hyphens`);
  }

  let front: z.infer<ReturnType<typeof frontMatterSchema>> | null = null;
  let body = '';
  if (md !== null) {
    const parts = splitFrontMatter(md);
    if (!parts) {
      errors.push(`${where}/problem.md: must start with front matter between --- lines`);
    } else {
      body = parts.body;
      if (body === '') errors.push(`${where}/problem.md: the description is empty`);
      const parsed = frontMatterSchema(course).safeParse(safeYaml(parts.yaml));
      if (parsed.success) front = parsed.data;
      else errors.push(`${where}/problem.md: ${z.prettifyError(parsed.error)}`);
    }
  }

  let tests: ProblemTest[] = [];
  if (testsYaml !== null) {
    const parsed = testsFileSchema(family).safeParse(safeYaml(testsYaml));
    if (parsed.success) tests = parsed.data.tests;
    else errors.push(`${where}/tests.yaml: ${z.prettifyError(parsed.error)}`);
  }

  const wrongSolutions: WrongSolution[] = [];
  let wrongFiles: string[] = [];
  try {
    wrongFiles = (await readdir(join(dir, 'wrong'))).sort();
  } catch {
    // No wrong/ folder: problems:check reports it; loading still works.
  }
  for (const file of wrongFiles) {
    if (!file.endsWith(`.${ext}`) || !SLUG_PATTERN.test(file.slice(0, -ext.length - 1))) {
      errors.push(`${where}/wrong/${file}: expected lower-case-words.${ext}`);
      continue;
    }
    const code = await read(`wrong/${file}`);
    if (code !== null) wrongSolutions.push({ file, code });
  }

  if (errors.length > errorCount || !front || starter === null || solution === null) return null;
  const { efficiency = false, ...rest } = front;
  return {
    slug,
    course,
    ...rest,
    efficiency,
    wrongSolutions,
    descriptionMd: body,
    starterCode: starter,
    solutionCode: solution,
    supportCode: support,
    tests,
  };
}

function safeYaml(text: string): unknown {
  try {
    return parseYaml(text) as unknown;
  } catch (err) {
    return { __yamlError: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Load every problem under `root` (or those `include` picks), sorted by course, then primary topic (in teaching order),
 * then order, then slug.
 */
export async function loadProblems(
  root: string = PROBLEMS_DIR,
  options: { include?: (course: CourseId, slug: string) => boolean } = {},
): Promise<Problem[]> {
  const errors: string[] = [];
  const loaded: Problem[] = [];

  // Slugs are URLs (/problems/<slug>), so they must be unique across courses too. Checked on
  // folder names, so a clash is reported even when one of the two problems has other errors.
  const seen = new Map<string, string>();
  for (const courseDir of await subdirectories(root)) {
    if (!isCourseId(courseDir)) {
      errors.push(`${courseDir}: not a known course (expected one of ${COURSE_IDS.join(', ')})`);
      continue;
    }
    for (const slug of await subdirectories(join(root, courseDir))) {
      const other = seen.get(slug);
      if (other) errors.push(`${courseDir}/${slug}: slug already used in ${other}`);
      seen.set(slug, courseDir);
      // Only the chosen problems are loaded and validated, so a half-written problem elsewhere
      // (another author's work in progress) doesn't stop the checks on these.
      if (options.include && !options.include(courseDir, slug)) continue;
      const problem = await loadOne(join(root, courseDir, slug), courseDir, slug, errors);
      if (problem) loaded.push(problem);
    }
  }

  if (errors.length > 0) throw new ProblemBankError(errors);
  const courseIndex = (c: CourseId) => COURSES.findIndex((course) => course.id === c);
  const primary = (p: Problem) => topicIndex(p.course, p.topics[0] ?? '');
  return loaded.sort(
    (a, b) =>
      courseIndex(a.course) - courseIndex(b.course) ||
      primary(a) - primary(b) ||
      a.order - b.order ||
      a.slug.localeCompare(b.slug),
  );
}
