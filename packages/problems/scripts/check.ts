/**
 * npm run problems:check -- [--course cs136] [--slug a,b] [--changed [--base origin/main]] [--jobs 4]
 *
 * Runs every honesty check on the chosen problems in the real sandbox, a few at a time, and
 * prints one line per failure. Exits 1 if anything failed. Needs both sandbox images.
 */
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import Docker from 'dockerode';
import { C_LIMITS, DEFAULT_LIMITS, runInSandbox } from '@rp/runner';
import { buildProfile, isCourseId } from '@rp/shared';
import { checkProblem, loadProblems, type Grader } from '../src/index.ts';

const { values } = parseArgs({
  options: {
    course: { type: 'string' },
    slug: { type: 'string' },
    changed: { type: 'boolean', default: false },
    base: { type: 'string', default: 'origin/main' },
    jobs: { type: 'string', default: '4' },
  },
});

const docker = new Docker();
const image = process.env.SANDBOX_IMAGE ?? 'racket-practice-sandbox:dev';
const cImage = process.env.SANDBOX_C_IMAGE ?? 'racket-practice-sandbox-c:dev';

const grade: Grader = (problem, code, options = {}) => {
  const fraction = options.timeFraction ?? 1;
  return runInSandbox(
    {
      language: problem.language,
      code,
      tests: problem.tests,
      support: problem.supportCode,
      profile: buildProfile(problem.course),
    },
    {
      docker,
      image,
      cImage,
      limits: { ...DEFAULT_LIMITS, timeMs: Math.round(DEFAULT_LIMITS.timeMs * fraction) },
      cLimits: { ...C_LIMITS, timeMs: Math.round(C_LIMITS.timeMs * fraction) },
    },
  );
};

/** Problem folders touched since `base` (committed, staged, unstaged or untracked). */
function changedProblems(base: string): Set<string> {
  const git = (...args: string[]) => {
    try {
      return execFileSync('git', args, { encoding: 'utf8' });
    } catch {
      return '';
    }
  };
  const mergeBase = git('merge-base', 'HEAD', base).trim() || 'HEAD';
  const files = [
    ...git('diff', '--name-only', mergeBase).split('\n'),
    ...git('ls-files', '--others', '--exclude-standard', 'problems').split('\n'),
  ];
  const keys = new Set<string>();
  for (const file of files) {
    const match = /^problems\/([^/]+)\/([^/]+)\//.exec(file.trim());
    if (match) keys.add(`${match[1] ?? ''}/${match[2] ?? ''}`);
  }
  return keys;
}

/** Which problem folders to load, from --course, --slug and --changed. */
function chooser(): (course: string, slug: string) => boolean {
  if (values.course !== undefined && !isCourseId(values.course)) {
    throw new Error(`unknown course: ${values.course}`);
  }
  const slugs =
    values.slug === undefined ? null : new Set(values.slug.split(',').map((s) => s.trim()));
  const changed = values.changed ? changedProblems(values.base) : null;
  return (course, slug) =>
    (values.course === undefined || course === values.course) &&
    (slugs === null || slugs.has(slug)) &&
    (changed === null || changed.has(`${course}/${slug}`));
}

const problems = await loadProblems(undefined, { include: chooser() });
if (values.slug !== undefined) {
  const unknown = values.slug
    .split(',')
    .map((s) => s.trim())
    .filter((s) => !problems.some((p) => p.slug === s));
  if (unknown.length > 0) throw new Error(`unknown slug(s): ${unknown.join(', ')}`);
}
const jobs = Math.max(1, Number(values.jobs) || 4);
const started = Date.now();
let failedProblems = 0;
let failures = 0;
let next = 0;

async function worker() {
  while (next < problems.length) {
    const problem = problems[next++];
    if (!problem) break;
    let findings: string[];
    try {
      findings = await checkProblem(problem, grade);
    } catch (err) {
      findings = [`could not be checked: ${err instanceof Error ? err.message : String(err)}`];
    }
    if (findings.length > 0) failedProblems++;
    failures += findings.length;
    for (const f of findings) console.log(`${problem.course}/${problem.slug}: ${f}`);
  }
}

await Promise.all(Array.from({ length: Math.min(jobs, problems.length) }, worker));
const seconds = ((Date.now() - started) / 1000).toFixed(0);
console.log(
  `${String(problems.length - failedProblems)}/${String(problems.length)} problems pass ` +
    `(${String(failures)} failure${failures === 1 ? '' : 's'}, ${seconds} s)`,
);
process.exitCode = failures > 0 ? 1 : 0;
