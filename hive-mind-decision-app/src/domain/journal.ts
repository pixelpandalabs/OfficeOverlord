import type { HiveRecommendation } from './types';

const JOURNAL_STORAGE_KEY = 'hive-mind-journal';
const MAX_JOURNAL_ENTRIES = 50;

const trimJournal = (entries: HiveRecommendation[]) => entries.slice(0, MAX_JOURNAL_ENTRIES);

export const loadJournal = (): HiveRecommendation[] => {
  try {
    const rawJournal = localStorage.getItem(JOURNAL_STORAGE_KEY);

    if (!rawJournal) {
      return [];
    }

    const entries = JSON.parse(rawJournal);
    return Array.isArray(entries) ? trimJournal(entries as HiveRecommendation[]) : [];
  } catch {
    return [];
  }
};

export const saveJournal = (entries: HiveRecommendation[]) => {
  const savedEntries = trimJournal(entries);
  localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(savedEntries));
  return savedEntries;
};

export const appendJournalEntry = (entry: HiveRecommendation) => saveJournal([entry, ...loadJournal()]);
