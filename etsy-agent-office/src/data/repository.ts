import { createInitialSnapshot } from "../domain/seed";
import type { OfficeSnapshot } from "../domain/types";

export interface OfficeRepository {
  loadSnapshot(): Promise<OfficeSnapshot>;
  saveSnapshot(snapshot: OfficeSnapshot): Promise<void>;
}

export function cloneSnapshot(snapshot: OfficeSnapshot): OfficeSnapshot {
  return structuredClone(snapshot);
}

export function createMemoryRepository(initialSnapshot: OfficeSnapshot): OfficeRepository {
  let currentSnapshot = cloneSnapshot(initialSnapshot);

  return {
    async loadSnapshot() {
      return cloneSnapshot(currentSnapshot);
    },
    async saveSnapshot(snapshot) {
      currentSnapshot = cloneSnapshot(snapshot);
    }
  };
}

export function createLocalStorageRepository(
  initialSnapshot: OfficeSnapshot = createInitialSnapshot(),
  storageKey = "etsy-agent-office:snapshot",
  storage: Storage | undefined = globalThis.localStorage
): OfficeRepository {
  const fallbackRepository = createMemoryRepository(initialSnapshot);

  if (storage === undefined) {
    return fallbackRepository;
  }

  return {
    async loadSnapshot() {
      const storedSnapshot = storage.getItem(storageKey);

      if (storedSnapshot === null) {
        const snapshot = await fallbackRepository.loadSnapshot();
        storage.setItem(storageKey, JSON.stringify(snapshot));
        return snapshot;
      }

      return cloneSnapshot(JSON.parse(storedSnapshot) as OfficeSnapshot);
    },
    async saveSnapshot(snapshot) {
      const clonedSnapshot = cloneSnapshot(snapshot);
      storage.setItem(storageKey, JSON.stringify(clonedSnapshot));
      await fallbackRepository.saveSnapshot(clonedSnapshot);
    }
  };
}
