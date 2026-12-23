/**
 * Small, failure-proof wrappers around localStorage, so drafts survive a refresh. (What you've
 * solved lives on the server, with your account.) Storage can be full or disabled (e.g. some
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

/** Small preferences, such as the Playground's last language. */
export const loadSetting = (name: string) => read(`setting:${name}`);
export const saveSetting = (name: string, value: string) => {
  write(`setting:${name}`, value);
};
