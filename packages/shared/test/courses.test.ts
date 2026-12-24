import { describe, expect, it } from 'vitest';
import {
  buildProfile,
  COURSE_IDS,
  COURSE_SIZE,
  COURSES,
  DIFFICULTIES,
  isCourseTopic,
  LANGUAGE_LEVELS,
  languageFamily,
  leaderboardQuerySchema,
  POINT_BANDS,
  pointsAllowed,
  topicIndex,
  topicLabel,
} from '../src/index.ts';

describe('courses', () => {
  it('lists every course id once, in order', () => {
    expect(COURSES.map((c) => c.id)).toEqual([...COURSE_IDS]);
  });

  it.each(COURSES.map((c) => [c.id, c] as const))(
    '%s: topic targets add up to COURSE_SIZE and ids are unique',
    (_, course) => {
      expect(course.topics.reduce((sum, t) => sum + t.target, 0)).toBe(COURSE_SIZE);
      const ids = course.topics.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    },
  );

  it('looks topics up within their own course only', () => {
    expect(isCourseTopic('cs135', 'binary-trees')).toBe(true);
    expect(isCourseTopic('cs136', 'binary-trees')).toBe(false);
    expect(isCourseTopic('cs136', 'trees')).toBe(true);
    expect(topicLabel('cs135', 'local')).toBe('Local definitions');
    expect(topicLabel('cs135', 'nope')).toBe('nope');
    expect(topicIndex('cs135', 'functions')).toBe(0);
    expect(topicIndex('cs135', 'nope')).toBeGreaterThan(100);
  });
});

describe('points', () => {
  it('accepts multiples of 5 inside the band, at both ends', () => {
    for (const d of DIFFICULTIES) {
      const { min, max } = POINT_BANDS[d];
      expect(pointsAllowed(d, min)).toBe(true);
      expect(pointsAllowed(d, max)).toBe(true);
      expect(pointsAllowed(d, min - 5)).toBe(false);
      expect(pointsAllowed(d, max + 5)).toBe(false);
    }
  });

  it('refuses points that are not a multiple of 5 or not integers', () => {
    expect(pointsAllowed('easy', 12)).toBe(false);
    expect(pointsAllowed('medium', 27.5)).toBe(false);
    expect(pointsAllowed('hard', Number.NaN)).toBe(false);
  });

  it('keeps the bands apart, so points alone order difficulties', () => {
    expect(POINT_BANDS.easy.max).toBeLessThan(POINT_BANDS.medium.min);
    expect(POINT_BANDS.medium.max).toBeLessThan(POINT_BANDS.hard.min);
  });
});

describe('leaderboard query', () => {
  it('defaults to page 1 of the overall board', () => {
    expect(leaderboardQuerySchema.parse({})).toEqual({ page: 1 });
  });

  it('coerces the page from the query string', () => {
    expect(leaderboardQuerySchema.parse({ course: 'cs136', page: '3' })).toEqual({
      course: 'cs136',
      page: 3,
    });
  });

  it.each([{ course: 'cs999' }, { page: '0' }, { page: '1.5' }, { page: '1001' }, { x: '1' }])(
    'refuses %o',
    (query) => {
      expect(leaderboardQuerySchema.safeParse(query).success).toBe(false);
    },
  );
});

describe('languages and build profiles', () => {
  it('maps every language to its family', () => {
    expect(LANGUAGE_LEVELS.map(languageFamily)).toEqual([
      'racket',
      'racket',
      'racket',
      'racket',
      'c',
      'cpp',
    ]);
  });

  it('checks memory in CS 136, CS 246 and the Playground, and runs -O2 in CS 240 and CS 341', () => {
    expect(buildProfile('cs136')).toBe('checked');
    expect(buildProfile('cs246')).toBe('checked');
    expect(buildProfile(null)).toBe('checked');
    expect(buildProfile('cs240')).toBe('fast');
    expect(buildProfile('cs341')).toBe('fast');
  });

  it('gives each course a family that has languages', () => {
    for (const course of COURSES) {
      expect(LANGUAGE_LEVELS.some((l) => languageFamily(l) === course.family)).toBe(true);
    }
  });
});
