/**
 * What a student sees of a problem, and nothing more, for blind solving by problem-reviewer.
 *
 *   npm run problems:show -- --slug longest-run
 *     the statement, support.h, starter and public tests (no reference, wrong/ or hidden tests)
 *   npm run problems:try -- --slug longest-run --file /path/to/attempt.c
 *     grades the file like a submission: public tests in full, hidden tests as pass or fail
 */
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import Docker from 'dockerode';
import { runInSandbox } from '@rp/runner';
import { buildProfile, isOutputTest, isSolved } from '@rp/shared';
import { loadProblems } from '../src/index.ts';

const mode = process.argv[2];
const { values } = parseArgs({
  args: process.argv.slice(3),
  options: { slug: { type: 'string' }, file: { type: 'string' } },
});
const [problem] = await loadProblems(undefined, { include: (_, slug) => slug === values.slug });
if (!problem) throw new Error(`no problem with slug ${String(values.slug)}`);

if (mode === 'show') {
  console.log(
    `# ${problem.title} (${problem.course}, ${problem.difficulty}, ${problem.language})\n`,
  );
  console.log(problem.descriptionMd);
  if (problem.supportCode) console.log(`\n## support.h\n\n${problem.supportCode}`);
  console.log(`\n## Starter\n\n${problem.starterCode}`);
  console.log('## Public tests\n');
  for (const t of problem.tests.filter((x) => x.kind === 'public')) {
    if (isOutputTest(t)) {
      console.log(`- ${t.name}\n  call: ${t.call}`);
      if (t.stdin !== undefined) console.log(`  stdin: ${JSON.stringify(t.stdin)}`);
      console.log(`  expected: ${JSON.stringify(t.expected)}`);
    } else {
      console.log(`- ${t.name}: ${t.check}`);
    }
  }
  const hidden = problem.tests.filter((x) => x.kind === 'hidden').length;
  console.log(`\nPlus ${String(hidden)} hidden tests.`);
} else if (mode === 'try') {
  if (!values.file) throw new Error('--file is required');
  const code = await readFile(values.file, 'utf8');
  const result = await runInSandbox(
    {
      language: problem.language,
      code,
      tests: problem.tests,
      support: problem.supportCode,
      profile: buildProfile(problem.course),
    },
    {
      docker: new Docker(),
      image: process.env.SANDBOX_IMAGE ?? 'racket-practice-sandbox:dev',
      cImage: process.env.SANDBOX_C_IMAGE ?? 'racket-practice-sandbox-c:dev',
    },
  );
  console.log(`status: ${result.status}${result.error ? `\n${result.error}` : ''}`);
  if (result.output) console.log(`output:\n${result.output}`);
  // The sandbox already strips hidden tests to pass/fail; print only that, as the site does.
  for (const t of result.tests) {
    const mark = t.passed ? 'PASS' : 'FAIL';
    if (t.kind === 'hidden') console.log(`${mark} hidden: ${t.name}`);
    else {
      console.log(`${mark} ${t.kind}: ${t.name}`);
      if (!t.passed) {
        if (t.expected !== undefined) console.log(`  expected: ${t.expected}`);
        if (t.actual !== undefined) console.log(`  actual:   ${t.actual}`);
        if (t.error) console.log(`  error: ${t.error}`);
      }
    }
  }
  console.log(isSolved(result) ? 'SOLVED' : 'NOT SOLVED');
  process.exitCode = isSolved(result) ? 0 : 1;
} else {
  throw new Error('usage: student-view.ts show|try --slug <slug> [--file <path>]');
}
