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

/** Returns whether it worked. */
function write(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, value);
    return true;
  } catch {
    // Nothing useful to do: the draft just won't survive a refresh.
    return false;
  }
}

/** Every key of ours that starts with `start`, without the `rp:` prefix. */
function keysStartingWith(start: string): string[] {
  try {
    return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter((key) => key !== null)
      .filter((key) => key.startsWith(PREFIX + start))
      .map((key) => key.slice(PREFIX.length));
  } catch {
    return [];
  }
}

/** Whose draft: a username, or null for a visitor who isn't signed in. */
export type DraftOwner = string | null;

const SIGNED_OUT = 'draft:';
/**
 * Drafts are kept per account, so people sharing a browser never see each other's code.
 * Signed-out drafts have the key every draft had before that, so older ones are still found.
 */
const draftKey = (owner: DraftOwner, id: string) =>
  (owner === null ? SIGNED_OUT : `user:${owner}:draft:`) + id;

export const loadDraft = (owner: DraftOwner, id: string) => read(draftKey(owner, id));
export const saveDraft = (owner: DraftOwner, id: string, code: string) => {
  write(draftKey(owner, id), code);
};
export const clearDraft = (owner: DraftOwner, id: string) => {
  write(draftKey(owner, id), null);
};

/**
 * Hand the signed-out drafts to the account that is signed in, so code written before signing in
 * carries over. They are moved, not copied: the next account must not get them too. Where the
 * account already has a draft it keeps that one, and the signed-out draft stays where it is.
 */
export function adoptDrafts(username: string): void {
  for (const key of keysStartingWith(SIGNED_OUT)) {
    const own = draftKey(username, key.slice(SIGNED_OUT.length));
    const code = read(key);
    if (code === null || read(own) !== null) continue;
    if (write(own, code)) write(key, null);
  }
}

/** Small preferences, such as the Playground's last language. */
export const loadSetting = (name: string) => read(`setting:${name}`);
export const saveSetting = (name: string, value: string) => {
  write(`setting:${name}`, value);
};
