import type { OfficeSnapshot } from "../domain/types";

export interface CycleScheduler {
  start(): void;
  stop(): void;
}

export function createCycleScheduler(
  runOnce: () => Promise<OfficeSnapshot>,
  intervalMs: number,
  onSnapshot: (snapshot: OfficeSnapshot) => void,
  onError?: (error: unknown) => void
): CycleScheduler {
  let timer: number | undefined;
  let isTicking = false;
  let generation = 0;

  async function tick(): Promise<void> {
    if (isTicking) {
      return;
    }

    isTicking = true;
    const tickGeneration = generation;

    try {
      const snapshot = await runOnce();
      if (timer !== undefined && tickGeneration === generation) {
        onSnapshot(snapshot);
      }
    } catch (error) {
      if (timer !== undefined && tickGeneration === generation) {
        onError?.(error);
      }
    } finally {
      isTicking = false;
    }
  }

  return {
    start() {
      if (timer !== undefined) {
        return;
      }

      timer = window.setInterval(() => {
        void tick();
      }, intervalMs);
    },
    stop() {
      if (timer === undefined) {
        return;
      }

      window.clearInterval(timer);
      timer = undefined;
      generation += 1;
    }
  };
}
