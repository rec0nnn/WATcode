import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { COURSES, LANGUAGE_LABELS, type Course } from '@rp/shared';
import { useProblems } from '../hooks/useProblems.ts';
import { useTitle } from '../hooks/useTitle.ts';
import { courseProgress, type CourseProgress } from '../lib/problemList.ts';

const FAMILY_LABELS: Record<Course['family'], string> = {
  racket: 'Racket (HtDP languages)',
  c: LANGUAGE_LABELS.c,
  cpp: LANGUAGE_LABELS.cpp,
};

/** The front page: every course, its problems, and how far you've got. */
export function HomePage() {
  useTitle(null);
  const { problems, solved, user } = useProblems();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const progress = problems.data ? courseProgress(problems.data, solved) : null;

  return (
    <main className="page home-page">
      <div className="page-head">
        <h1>Practice for UW CS courses</h1>
        <p className="muted">
          Original problems for the five core CS courses, graded by real tests in a sandbox. Solve
          one to earn its points; hidden tests keep everyone honest.
        </p>
      </div>

      <form
        className="home-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const q = search.trim();
          void navigate(q ? `/problems?q=${encodeURIComponent(q)}` : '/problems');
        }}
      >
        <input
          type="search"
          className="search"
          placeholder="Search every course"
          aria-label="Search every course by problem title"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
          }}
        />
        <button type="submit" className="secondary">
          Search
        </button>
      </form>

      {problems.isError && (
        <div className="error-box" role="alert">
          Couldn’t load the courses.{' '}
          <button type="button" className="link" onClick={() => void problems.refetch()}>
            Try again
          </button>
        </div>
      )}

      <ul className="course-grid" aria-busy={problems.isPending}>
        {COURSES.map((course, i) => (
          <li key={course.id}>
            <CourseCard course={course} progress={progress?.[i] ?? null} signedIn={Boolean(user)} />
          </li>
        ))}
      </ul>

      {user === null && (
        <p className="muted home-signin">
          <Link to="/register">Create an account</Link> or <Link to="/login">sign in</Link> to track
          what you’ve solved and appear on the <Link to="/leaderboard">leaderboard</Link>.
        </p>
      )}
    </main>
  );
}

function CourseCard(props: { course: Course; progress: CourseProgress | null; signedIn: boolean }) {
  const { course, progress, signedIn } = props;
  const pct = progress && progress.problems > 0 ? (progress.solved / progress.problems) * 100 : 0;
  return (
    <Link to={`/courses/${course.id}`} className="course-card">
      <span className="course-code">{course.code}</span>
      <span className="course-title">{course.title}</span>
      <span className="muted course-language">{FAMILY_LABELS[course.family]}</span>
      {progress === null ? (
        <span className="muted course-count">
          <span className="spinner" aria-hidden="true" /> Loading…
        </span>
      ) : progress.problems === 0 ? (
        <span className="muted course-count">No problems yet</span>
      ) : signedIn ? (
        <>
          <span className="course-count">
            <strong>{progress.solved}</strong> / {progress.problems} solved ·{' '}
            <strong>{progress.earned}</strong> / {progress.points} pts
          </span>
          <span
            className="bar course-bar"
            role="progressbar"
            aria-label={`${course.code} problems solved`}
            aria-valuemin={0}
            aria-valuemax={progress.problems}
            aria-valuenow={progress.solved}
          >
            <span style={{ width: `${String(pct)}%` }} />
          </span>
        </>
      ) : (
        <span className="muted course-count">
          {progress.problems} problem{progress.problems === 1 ? '' : 's'} · {progress.points} pts
        </span>
      )}
    </Link>
  );
}
