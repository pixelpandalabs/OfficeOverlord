import type { RiskMode } from './types';

const HIVE_SETTINGS_STORAGE_KEY = 'hive-mind-settings';

export type ContributionMode = 'paycheck' | 'extra';

export interface HiveSettings {
  amountInput: string;
  contributionMode: ContributionMode;
  riskMode: RiskMode;
}

const defaultSettings: HiveSettings = {
  amountInput: '100',
  contributionMode: 'paycheck',
  riskMode: 'balanced',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isContributionMode = (value: unknown): value is ContributionMode => value === 'paycheck' || value === 'extra';

const isRiskMode = (value: unknown): value is RiskMode =>
  value === 'conservative' || value === 'balanced' || value === 'aggressive';

const isHiveSettings = (value: unknown): value is HiveSettings => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.amountInput === 'string' &&
    Number.isFinite(Number(value.amountInput)) &&
    isContributionMode(value.contributionMode) &&
    isRiskMode(value.riskMode)
  );
};

const storage = () => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return window.localStorage;
};

export const loadHiveSettings = (): HiveSettings => {
  try {
    const rawSettings = storage()?.getItem(HIVE_SETTINGS_STORAGE_KEY);

    if (!rawSettings) {
      return { ...defaultSettings };
    }

    const settings = JSON.parse(rawSettings);
    return isHiveSettings(settings) ? { ...settings } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
};

export const saveHiveSettings = (settings: HiveSettings) => {
  const nextSettings = isHiveSettings(settings) ? { ...settings } : { ...defaultSettings };

  try {
    storage()?.setItem(HIVE_SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings));
  } catch {
    return loadHiveSettings();
  }

  return nextSettings;
};
