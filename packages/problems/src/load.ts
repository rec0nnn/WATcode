/**
 * Reads the problem bank from disk and validates it.
 *
 * Layout: problems/<topic>/<slug>/{problem.md, starter.rkt, solution.rkt, tests.yaml}
 *
 * The topic and slug come from the folder names, so a problem can't claim to be somewhere it
 * isn't. Every error found is reported at once, with the file it came from, so a broken problem
 * bank is fixed in one pass rather than one error at a time.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  DIFFICULTIES,
  LANGUAGE_LEVELS,
  TOPICS,
  problemTestSchema,
  type Difficulty,
  type LanguageLevel,
  type ProblemTest,
  type Topic,
} from '@rp/shared';

/** The repo's problems/ folder (also where the Docker image puts it: /app/problems). */
export const PROBLEMS_DIR = fileURLToPath(new URL('../../../problems', import.meta.url));

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface Problem {
  slug: string;
  topic: Topic;
  title: string;
  difficulty: Difficulty;
  language: LanguageLevel;
  /** Position within the topic. */
  order: number;
  descriptionMd: string;
  starterCode: string;
  solutionCode: string;
  tests: ProblemTest[];
}

const frontMatterSchema = z.strictObject({
  title: z.string().min(1).max(100),
  difficulty: z.enum(DIFFICULTIES),
  language: z.enum(LANGUAGE_LEVELS),
  order: z.int().positive(),
});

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

const testsFileSchema = z.strictObject({
  tests: z
    .array(
      problemTestSchema.strict().refine((t) => bracketsBalance(t.check), {
        error: 'brackets in check do not balance (quote checks containing " #" in YAML)',
        path: ['check'],
      }),
    )
    .min(2)
    .refine((tests) => tests.some((t) => t.kind === 'public'), 'needs at least one public test')
    .refine((tests) => tests.some((t) => t.kind === 'hidden'), 'needs at least one hidden test')
    .refine(
      (tests) => new Set(tests.map((t) => t.name)).size === tests.length,
      'test names must be unique',
    ),
});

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
  topic: Topic,
  slug: string,
  errors: string[],
): Promise<Problem | null> {
  const where = `${topic}/${slug}`;
  const errorCount = errors.length;
  const read = async (file: string): Promise<string | null> => {
    try {
      return await readText(join(dir, file));
    } catch {
      errors.push(`${where}: missing ${file}`);
      return null;
    }
  };
  const [md, starter, solution, testsYaml] = await Promise.all([
    read('problem.md'),
    read('starter.rkt'),
    read('solution.rkt'),
    read('tests.yaml'),
  ]);

  if (!SLUG_PATTERN.test(slug)) {
    errors.push(`${where}: folder name must be lower-case words joined by hyphens`);
  }

  let front: z.infer<typeof frontMatterSchema> | null = null;
  let body = '';
  if (md !== null) {
    const parts = splitFrontMatter(md);
    if (!parts) {
      errors.push(`${where}/problem.md: must start with front matter between --- lines`);
    } else {
      body = parts.body;
      if (body === '') errors.push(`${where}/problem.md: the description is empty`);
      const parsed = frontMatterSchema.safeParse(safeYaml(parts.yaml));
      if (parsed.success) front = parsed.data;
      else errors.push(`${where}/problem.md: ${z.prettifyError(parsed.error)}`);
    }
  }

  let tests: ProblemTest[] = [];
  if (testsYaml !== null) {
    const parsed = testsFileSchema.safeParse(safeYaml(testsYaml));
    if (parsed.success) tests = parsed.data.tests;
    else errors.push(`${where}/tests.yaml: ${z.prettifyError(parsed.error)}`);
  }

  if (errors.length > errorCount || !front || starter === null || solution === null) return null;
  return {
    slug,
    topic,
    ...front,
    descriptionMd: body,
    starterCode: starter,
    solutionCode: solution,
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

/** Load every problem under `root`, sorted by topic (in teaching order), then order, then slug. */
export async function loadProblems(root: string = PROBLEMS_DIR): Promise<Problem[]> {
  const errors: string[] = [];
  const loaded: Problem[] = [];

  for (const topicDir of await subdirectories(root)) {
    if (!(TOPICS as readonly string[]).includes(topicDir)) {
      errors.push(`${topicDir}: not a known topic (expected one of ${TOPICS.join(', ')})`);
      continue;
    }
    const topic = topicDir as Topic;
    for (const slug of await subdirectories(join(root, topicDir))) {
      const problem = await loadOne(join(root, topicDir, slug), topic, slug, errors);
      if (problem) loaded.push(problem);
    }
  }

  // Slugs are URLs (/problems/<slug>), so they must be unique across topics too.
  const seen = new Map<string, string>();
  for (const p of loaded) {
    const other = seen.get(p.slug);
    if (other) errors.push(`${p.topic}/${p.slug}: slug already used in ${other}`);
    seen.set(p.slug, p.topic);
  }

  if (errors.length > 0) throw new ProblemBankError(errors);
  return loaded.sort(
    (a, b) =>
      TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) ||
      a.order - b.order ||
      a.slug.localeCompare(b.slug),
  );
}
