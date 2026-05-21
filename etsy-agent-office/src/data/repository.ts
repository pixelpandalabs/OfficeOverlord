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

function getBrowserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function createLocalStorageRepository(
  initialSnapshot: OfficeSnapshot = createInitialSnapshot(),
  storageKey = "etsy-agent-office:snapshot",
  storage: Storage | undefined = getBrowserStorage()
): OfficeRepository {
  const fallbackRepository = createMemoryRepository(initialSnapshot);
  let activeStorage = storage;

  function disableStorage(): void {
    activeStorage = undefined;
  }

  function readStoredSnapshot(): OfficeSnapshot | undefined {
    if (activeStorage === undefined) {
      return undefined;
    }

    let storedSnapshot: string | null;

    try {
      storedSnapshot = activeStorage.getItem(storageKey);
    } catch {
      disableStorage();
      return undefined;
    }

    if (storedSnapshot === null) {
      return undefined;
    }

    try {
      return cloneSnapshot(JSON.parse(storedSnapshot) as OfficeSnapshot);
    } catch {
      return undefined;
    }
  }

  function writeStoredSnapshot(snapshot: OfficeSnapshot): void {
    if (activeStorage === undefined) {
      return;
    }

    try {
      activeStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      disableStorage();
    }
  }

  return {
    async loadSnapshot() {
      const storedSnapshot = readStoredSnapshot();

      if (storedSnapshot !== undefined) {
        await fallbackRepository.saveSnapshot(storedSnapshot);
        return storedSnapshot;
      }

      const fallbackSnapshot = await fallbackRepository.loadSnapshot();
      writeStoredSnapshot(fallbackSnapshot);
      return fallbackSnapshot;
    },
    async saveSnapshot(snapshot) {
      const clonedSnapshot = cloneSnapshot(snapshot);
      await fallbackRepository.saveSnapshot(clonedSnapshot);
      writeStoredSnapshot(clonedSnapshot);
    }
  };
}
