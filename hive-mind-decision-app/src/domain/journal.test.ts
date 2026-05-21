import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appendJournalEntry, loadJournal, saveJournal } from './journal';
import { createHiveRecommendation } from './recommendation';
import { marketFacts, sampleHoldings } from './sampleData';
import type { HiveRecommendation } from './types';

const makeEntry = (index = 0): HiveRecommendation =>
  createHiveRecommendation({
    contributionAmount: 100 + index,
    riskMode: 'balanced',
    holdings: sampleHoldings,
    candidates: marketFacts,
    createdAt: `2026-05-19T00:00:${String(index).padStart(2, '0')}.000Z`,
  });

describe('journal persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('returns an empty journal when storage is missing or malformed', () => {
    expect(loadJournal()).toEqual([]);

    window.localStorage.setItem('hive-mind-journal', 'not json');

    expect(loadJournal()).toEqual([]);
  });

  it('filters malformed entries before returning them', () => {
    const entry = makeEntry();
    window.localStorage.setItem('hive-mind-journal', JSON.stringify([null, { contributionAmount: 'bad' }, entry]));

    expect(loadJournal()).toEqual([entry]);
  });

  it('saves newest entries first and caps the journal at 50 entries', () => {
    const entries = Array.from({ length: 55 }, (_, index) => makeEntry(index));
    const savedEntries = saveJournal(entries);

    expect(savedEntries).toHaveLength(50);
    expect(loadJournal()).toHaveLength(50);
    expect(loadJournal()[0].createdAt).toBe(entries[0].createdAt);
  });

  it('appends a new entry ahead of existing entries', () => {
    const first = makeEntry(1);
    const second = makeEntry(2);

    saveJournal([first]);

    expect(appendJournalEntry(second).map((entry) => entry.createdAt)).toEqual([
      second.createdAt,
      first.createdAt,
    ]);
  });

  it('persists user action fields when present', () => {
    const entry: HiveRecommendation = {
      ...makeEntry(1),
      userAction: 'bought',
      userActionNote: 'User marked this recommendation as bought manually.',
    };

    saveJournal([entry]);

    expect(loadJournal()[0]).toMatchObject({
      userAction: 'bought',
      userActionNote: 'User marked this recommendation as bought manually.',
    });
  });

  it('returns the existing journal if saving throws', () => {
    const existing = makeEntry(1);
    saveJournal([existing]);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage disabled');
    });

    expect(saveJournal([makeEntry(2)])).toEqual([existing]);
  });
});
