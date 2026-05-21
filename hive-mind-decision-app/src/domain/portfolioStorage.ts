import { sampleHoldings } from './sampleData';
import type { AssetType, Holding } from './types';

const HOLDINGS_STORAGE_KEY = 'hive-mind-holdings';
const assetTypes: AssetType[] = ['stock', 'etf', 'cash'];
const sleeves: Holding['sleeve'][] = ['core', 'aggressive', 'cash'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const cloneStarterHoldings = () => sampleHoldings.map((holding) => ({ ...holding }));

const isHolding = (value: unknown): value is Holding => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.ticker === 'string' &&
    value.ticker.trim().length > 0 &&
    typeof value.name === 'string' &&
    assetTypes.includes(value.type as AssetType) &&
    typeof value.shares === 'number' &&
    Number.isFinite(value.shares) &&
    typeof value.averageCost === 'number' &&
    Number.isFinite(value.averageCost) &&
    typeof value.currentPrice === 'number' &&
    Number.isFinite(value.currentPrice) &&
    typeof value.sector === 'string' &&
    sleeves.includes(value.sleeve as Holding['sleeve'])
  );
};

const storage = () => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return window.localStorage;
};

export const loadHoldings = (): Holding[] => {
  try {
    const rawHoldings = storage()?.getItem(HOLDINGS_STORAGE_KEY);

    if (!rawHoldings) {
      return cloneStarterHoldings();
    }

    const holdings = JSON.parse(rawHoldings);

    if (!Array.isArray(holdings) || holdings.length === 0 || !holdings.every(isHolding)) {
      return cloneStarterHoldings();
    }

    return holdings.map((holding) => ({ ...holding }));
  } catch {
    return cloneStarterHoldings();
  }
};

export const saveHoldings = (holdings: Holding[]) => {
  const validHoldings = holdings.filter(isHolding);
  const nextHoldings = validHoldings.length > 0 ? validHoldings.map((holding) => ({ ...holding })) : cloneStarterHoldings();

  try {
    storage()?.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(nextHoldings));
  } catch {
    return loadHoldings();
  }

  return nextHoldings;
};

export const resetHoldings = () => saveHoldings(cloneStarterHoldings());
