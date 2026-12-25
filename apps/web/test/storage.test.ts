import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adoptDrafts, clearDraft, loadDraft, saveDraft } from '../src/lib/storage.ts';

/** The parts of localStorage that storage.ts uses. */
function fakeLocalStorage() {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    key: (i: number) => [...items.keys()][i] ?? null,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

describe('drafts', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', fakeLocalStorage());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps each account's drafts apart, and from those of a signed-out visitor", () => {
    saveDraft('alice', 'two-sum', 'by alice');
    expect(loadDraft('bob', 'two-sum')).toBeNull();
    expect(loadDraft(null, 'two-sum')).toBeNull();

    saveDraft('bob', 'two-sum', 'by bob');
    clearDraft('bob', 'two-sum');
    expect(loadDraft('alice', 'two-sum')).toBe('by alice');
  });

  it('still finds drafts saved before drafts belonged to accounts', () => {
    localStorage.setItem('rp:draft:two-sum', 'old');
    localStorage.setItem('rp:draft:playground:c', 'old c');
    expect(loadDraft(null, 'two-sum')).toBe('old');

    adoptDrafts('alice');
    expect(loadDraft('alice', 'two-sum')).toBe('old');
    expect(loadDraft('alice', 'playground:c')).toBe('old c');
  });

  it('gives signed-out drafts to the first account that signs in, and to no other', () => {
    for (const id of ['a', 'b', 'c']) saveDraft(null, id, id);
    adoptDrafts('alice');
    adoptDrafts('bob');
    for (const id of ['a', 'b', 'c']) {
      expect(loadDraft('alice', id)).toBe(id);
      expect(loadDraft('bob', id)).toBeNull();
      expect(loadDraft(null, id)).toBeNull();
    }
  });

  it("never overwrites an account's own draft, or loses the signed-out one", () => {
    saveDraft('alice', 'two-sum', 'mine');
    saveDraft(null, 'two-sum', 'signed out');
    adoptDrafts('alice');
    expect(loadDraft('alice', 'two-sum')).toBe('mine');
    expect(loadDraft(null, 'two-sum')).toBe('signed out');
  });

  it('leaves settings alone', () => {
    localStorage.setItem('rp:setting:playground-language', 'c');
    adoptDrafts('alice');
    expect(localStorage.getItem('rp:setting:playground-language')).toBe('c');
  });

  it('keeps a signed-out draft when storage is too full to move it', () => {
    saveDraft(null, 'two-sum', 'code');
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    adoptDrafts('alice');
    expect(loadDraft(null, 'two-sum')).toBe('code');
  });

  it('fails quietly when storage is disabled', () => {
    vi.stubGlobal('localStorage', undefined);
    saveDraft('alice', 'two-sum', 'code');
    adoptDrafts('alice');
    expect(loadDraft('alice', 'two-sum')).toBeNull();
  });
});
