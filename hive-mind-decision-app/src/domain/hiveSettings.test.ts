import { beforeEach, describe, expect, it } from 'vitest';
import { loadHiveSettings, saveHiveSettings } from './hiveSettings';

describe('hiveSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and restores contribution mode, amount, and risk', () => {
    saveHiveSettings({
      amountInput: '250',
      contributionMode: 'extra',
      riskMode: 'aggressive',
    });

    expect(loadHiveSettings()).toEqual({
      amountInput: '250',
      contributionMode: 'extra',
      riskMode: 'aggressive',
    });
  });

  it('falls back to balanced paycheck defaults when saved data is invalid', () => {
    localStorage.setItem('hive-mind-settings', JSON.stringify({ contributionMode: 'chaos' }));

    expect(loadHiveSettings()).toEqual({
      amountInput: '100',
      contributionMode: 'paycheck',
      riskMode: 'balanced',
    });
  });
});
