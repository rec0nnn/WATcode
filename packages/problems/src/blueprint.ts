/**
 * problems/<course>/blueprint.yaml: the plan for a course's 150 problems, one row each. It keeps
 * parallel authors from writing the same problem twice, and tells problems:coverage what's left.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  COURSE_IDS,
  COURSE_SIZE,
  courseById,
  DIFFICULTIES,
  DIFFICULTY_TARGETS,
  isCourseTopic,
  pointsAllowed,
  type CourseId,
  type Difficulty,
} from '@rp/shared';
import { PROBLEMS_DIR, SLUG_PATTERN, type Problem } from './load.ts';

export const blueprintRowSchema = z.strictObject({
  slug: z.string().regex(SLUG_PATTERN),
  title: z.string().min(1).max(100),
  topics: z.array(z.string()).min(1).max(3),
  difficulty: z.enum(DIFFICULTIES),
  points: z.int(),
  idea: z.string().min(10).max(300),
});
export type BlueprintRow = z.infer<typeof blueprintRowSchema>;

const blueprintSchema = z.strictObject({ problems: z.array(blueprintRowSchema) });

export interface Blueprint {
  course: CourseId;
  rows: BlueprintRow[];
}

/** Read one course's blueprint, or null if it has none yet. Throws if it doesn't parse. */
export async function loadBlueprint(
  course: CourseId,
  root: string = PROBLEMS_DIR,
): Promise<Blueprint | null> {
  let text: string;
  try {
    text = await readFile(join(root, course, 'blueprint.yaml'), 'utf8');
  } catch {
    return null;
  }
  const parsed = blueprintSchema.safeParse(parseYaml(text));
  if (!parsed.success) {
    throw new Error(`${course}/blueprint.yaml: ${z.prettifyError(parsed.error)}`);
  }
  return { course, rows: parsed.data.problems };
}

export async function loadBlueprints(root: string = PROBLEMS_DIR): Promise<Blueprint[]> {
  const all = await Promise.all(COURSE_IDS.map((c) => loadBlueprint(c, root)));
  return all.filter((b): b is Blueprint => b !== null);
}

/** Rows per primary topic and per difficulty. */
export function tally(rows: readonly { topics: readonly string[]; difficulty: Difficulty }[]) {
  const topics = new Map<string, number>();
  const difficulties: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
  for (const row of rows) {
    const primary = row.topics[0] ?? '';
    topics.set(primary, (topics.get(primary) ?? 0) + 1);
    difficulties[row.difficulty] += 1;
  }
  return { topics, difficulties };
}

/**
 * Everything wrong with a set of blueprints: each must have exactly 150 valid rows matching the
 * topic and difficulty targets; slugs and titles are unique across the whole bank; and every
 * problem that exists has a row in its course's blueprint with the same topics and difficulty.
 */
export function blueprintFindings(blueprints: Blueprint[], problems: Problem[]): string[] {
  const findings: string[] = [];
  const slugs = new Map<string, string>();
  const titles = new Map<string, string>();

  for (const { course, rows } of blueprints) {
    const info = courseById(course);
    if (rows.length !== COURSE_SIZE) {
      findings.push(`${course}: ${String(rows.length)} rows; expected ${String(COURSE_SIZE)}`);
    }
    for (const row of rows) {
      const where = `${course}/${row.slug}`;
      const otherSlug = slugs.get(row.slug);
      if (otherSlug) findings.push(`${where}: slug also planned in ${otherSlug}`);
      slugs.set(row.slug, course);
      const key = row.title.toLowerCase();
      const otherTitle = titles.get(key);
      if (otherTitle) findings.push(`${where}: title "${row.title}" also used by ${otherTitle}`);
      titles.set(key, where);
      for (const topic of row.topics) {
        if (!isCourseTopic(course, topic))
          findings.push(`${where}: ${topic} is not a ${info.code} topic`);
      }
      if (new Set(row.topics).size !== row.topics.length) findings.push(`${where}: repeated topic`);
      if (!pointsAllowed(row.difficulty, row.points)) {
        findings.push(
          `${where}: ${String(row.points)} points is outside the ${row.difficulty} band`,
        );
      }
    }
    const { topics, difficulties } = tally(rows);
    for (const topic of info.topics) {
      const n = topics.get(topic.id) ?? 0;
      if (n !== topic.target) {
        findings.push(
          `${course}: ${topic.id} has ${String(n)} rows; target ${String(topic.target)}`,
        );
      }
    }
    for (const d of DIFFICULTIES) {
      if (difficulties[d] !== DIFFICULTY_TARGETS[d]) {
        findings.push(
          `${course}: ${String(difficulties[d])} ${d} rows; target ${String(DIFFICULTY_TARGETS[d])}`,
        );
      }
    }
  }

  // Problems that exist must be planned, as they are.
  const byCourse = new Map(
    blueprints.map((b) => [b.course, new Map(b.rows.map((r) => [r.slug, r]))]),
  );
  for (const p of problems) {
    const rows = byCourse.get(p.course);
    if (!rows) continue;
    const row = rows.get(p.slug);
    if (!row) {
      findings.push(`${p.course}/${p.slug}: exists but has no row in the blueprint`);
    } else if (row.difficulty !== p.difficulty || row.topics.join() !== p.topics.join()) {
      findings.push(`${p.course}/${p.slug}: topics or difficulty differ from its blueprint row`);
    }
  }
  return findings;
}
