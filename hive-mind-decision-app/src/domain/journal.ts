import type { HiveRecommendation } from './types';

const JOURNAL_STORAGE_KEY = 'hive-mind-journal';
const MAX_JOURNAL_ENTRIES = 50;

const trimJournal = (entries: HiveRecommendation[]) => entries.slice(0, MAX_JOURNAL_ENTRIES);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isJournalEntry = (value: unknown): value is HiveRecommendation => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.createdAt === 'string' &&
    typeof value.contributionAmount === 'number' &&
    Number.isFinite(value.contributionAmount) &&
    (value.riskMode === 'conservative' || value.riskMode === 'balanced' || value.riskMode === 'aggressive') &&
    Array.isArray(value.lines) &&
    Array.isArray(value.agentOpinions) &&
    typeof value.masterSummary === 'string' &&
    typeof value.bearCase === 'string' &&
    typeof value.calmNote === 'string' &&
    typeof value.confidence === 'number' &&
    Number.isFinite(value.confidence)
  );
};

const storage = () => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return window.localStorage;
};

export const loadJournal = (): HiveRecommendation[] => {
  try {
    const localStorage = storage();

    if (!localStorage) {
      return [];
    }

    const rawJournal = localStorage.getItem(JOURNAL_STORAGE_KEY);

    if (!rawJournal) {
      return [];
    }

    const entries = JSON.parse(rawJournal);
    return Array.isArray(entries) ? trimJournal(entries.filter(isJournalEntry)) : [];
  } catch {
    return [];
  }
};

export const saveJournal = (entries: HiveRecommendation[]) => {
  const savedEntries = trimJournal(entries.filter(isJournalEntry));

  try {
    storage()?.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(savedEntries));
  } catch {
    return loadJournal();
  }

  return savedEntries;
};

export const appendJournalEntry = (entry: HiveRecommendation) => saveJournal([entry, ...loadJournal()]);
