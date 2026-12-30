import type {
  AuthUser,
  CourseId,
  Credentials,
  LeaderboardResponse,
  MeResponse,
  ProblemDetail,
  ProblemSummary,
  RunAccepted,
  RunRequest,
  RunView,
  Settings,
  SubmissionDetail,
  SubmissionSummary,
} from '@rp/shared';

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  // Only when there is a body: the API rejects an empty body that claims to be JSON.
  if (init?.body !== undefined) headers.set('Content-Type', 'application/json');
  // Same-origin requests send cookies by default; the session cookie rides along.
  const res = await fetch(path, { ...init, headers });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason as Error);
    });
  });

/**
 * Submit code and wait for its result.
 *
 * The API answers immediately with a run id; the run itself happens later on a worker. We poll
 * quickly at first (most runs take ~1-3 s), back off to 1 s, and give up after a deadline so
 * a lost job can never leave the page spinning forever.
 */
export async function runCode(
  run: RunRequest,
  opts: {
    signal?: AbortSignal;
    onAccepted?: (run: RunAccepted) => void;
    onState?: (view: RunView) => void;
  } = {},
): Promise<RunView> {
  const accepted = await request<RunAccepted>('/api/runs', {
    method: 'POST',
    body: JSON.stringify(run),
    ...(opts.signal ? { signal: opts.signal } : {}),
  });
  opts.onAccepted?.(accepted);

  // C and C++ runs may take up to a minute once they start, so allow for a queue as well.
  const deadline = Date.now() + 150_000;
  let delay = 250;
  while (Date.now() < deadline) {
    await sleep(delay, opts.signal);
    const view = await request<RunView>(`/api/runs/${accepted.id}`, {
      ...(opts.signal ? { signal: opts.signal } : {}),
    });
    opts.onState?.(view);
    if (view.state === 'done' || view.state === 'failed') return view;
    delay = Math.min(delay * 1.5, 1_000);
  }
  throw new ApiError(504, 'The run is taking too long. Please try again.');
}

export const getProblems = (signal?: AbortSignal) =>
  request<ProblemSummary[]>('/api/problems', signal ? { signal } : {});

export const getProblem = (slug: string, signal?: AbortSignal) =>
  request<ProblemDetail>(`/api/problems/${encodeURIComponent(slug)}`, signal ? { signal } : {});

const opts = (signal?: AbortSignal) => (signal ? { signal } : {});

export const getMe = (signal?: AbortSignal) => request<MeResponse>('/api/auth/me', opts(signal));

export const signIn = (mode: 'login' | 'register', credentials: Credentials) =>
  request<{ user: AuthUser }>(`/api/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

export const signOut = () => request<undefined>('/api/auth/logout', { method: 'POST' });

export const updateSettings = (settings: Settings) =>
  request<MeResponse>('/api/me/settings', { method: 'PATCH', body: JSON.stringify(settings) });

export const getSolved = (signal?: AbortSignal) =>
  request<{ slugs: string[] }>('/api/me/solved', opts(signal));

export function getLeaderboard(course: CourseId | null, page: number, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (course) params.set('course', course);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return request<LeaderboardResponse>(`/api/leaderboard${query ? `?${query}` : ''}`, opts(signal));
}

export const getHistory = (slug: string, signal?: AbortSignal) =>
  request<SubmissionSummary[]>(
    `/api/problems/${encodeURIComponent(slug)}/submissions`,
    opts(signal),
  );

export const getSubmission = (id: string, signal?: AbortSignal) =>
  request<SubmissionDetail>(`/api/submissions/${encodeURIComponent(id)}`, opts(signal));
