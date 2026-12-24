/**
 * npm run problems:coverage -- [--course cs136]
 *
 * Written problems against the targets, by course, primary topic and difficulty, plus how much of
 * each blueprint is still unwritten. The progress tracker for writing the bank.
 */
import { parseArgs } from 'node:util';
import { COURSE_SIZE, COURSES, DIFFICULTIES, DIFFICULTY_TARGETS, isCourseId } from '@rp/shared';
import { loadBlueprints, loadProblems, plannedRows, tally } from '../src/index.ts';

const { values } = parseArgs({ options: { course: { type: 'string' } } });
if (values.course !== undefined && !isCourseId(values.course)) {
  throw new Error(`unknown course: ${values.course}`);
}

const problems = await loadProblems();
const blueprints = new Map((await loadBlueprints()).map((b) => [b.course, b]));
const pad = (s: string, n: number) => s.padEnd(n);
const cell = (have: number, want: number) => `${String(have)}/${String(want)}`.padStart(8);

for (const course of COURSES) {
  if (values.course !== undefined && course.id !== values.course) continue;
  const written = problems.filter((p) => p.course === course.id);
  const { topics, difficulties } = tally(written);
  console.log(`\n${course.code}: ${String(written.length)}/${String(COURSE_SIZE)} written`);
  for (const topic of course.topics) {
    console.log(`  ${pad(topic.id, 24)}${cell(topics.get(topic.id) ?? 0, topic.target)}`);
  }
  console.log(
    `  ${DIFFICULTIES.map((d) => `${d} ${cell(difficulties[d], DIFFICULTY_TARGETS[d]).trim()}`).join('   ')}`,
  );
  const blueprint = blueprints.get(course.id);
  if (!blueprint) {
    console.log('  no blueprint yet');
  } else {
    const slugs = new Set(written.map((p) => p.slug));
    const unwritten = plannedRows(blueprint).filter((r) => !slugs.has(r.slug));
    const offPlan = written.filter((p) => !blueprint.rows.some((r) => r.slug === p.slug));
    console.log(
      `  blueprint: ${String(unwritten.length)} of ${String(plannedRows(blueprint).length)} planned rows unwritten`,
    );
    if (offPlan.length > 0) {
      console.log(`  not in the blueprint: ${offPlan.map((p) => p.slug).join(', ')}`);
    }
  }
}
