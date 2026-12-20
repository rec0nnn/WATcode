/**
 * Small, failure-proof wrappers around localStorage: drafts survive a refresh, and the problem
 * list can show what you've solved on this device. Storage can be full or disabled (e.g. some
 * private-browsing modes), so every call is allowed to fail quietly.
 */
const PREFIX = 'rp:';

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, value);
  } catch {
    // Nothing useful to do: the draft just won't survive a refresh.
  }
}

export const loadDraft = (id: string) => read(`draft:${id}`);
export const saveDraft = (id: string, code: string) => {
  write(`draft:${id}`, code);
};
export const clearDraft = (id: string) => {
  write(`draft:${id}`, null);
};

export function solvedProblems(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(read('solved') ?? '[]');
    return new Set(Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markSolved(slug: string): void {
  const solved = solvedProblems();
  solved.add(slug);
  write('solved', JSON.stringify([...solved]));
}
